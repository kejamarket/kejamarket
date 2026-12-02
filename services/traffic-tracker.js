/**
 * KejaMarket Traffic Tracker & Missing Location Detector
 * 
 * Features:
 * 1. Real-time visitor & pageview analytics (unique visitors, page hits, device types, referrers, active now).
 * 2. Missing Location Search Detector & Auto-Harvester:
 *    Captures any area/estate/suburb users search for that returns 0 results,
 *    logs frequency and timestamp, and automatically geocodes & adds it to the location database.
 * 3. Kenya Geocoding & OpenStreetMap / Google Geocoder resolver.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const https = require('https');

const TRAFFIC_FILE = path.join(__dirname, '..', 'db', 'traffic-stats.json');
const MISSING_LOC_FILE = path.join(__dirname, '..', 'db', 'missing-location-searches.json');
const LOCATIONS_DATA_FILE = path.join(__dirname, '..', 'db', 'locations-data.json');

class TrafficTracker {
  constructor() {
    this.activeVisitors = new Map(); // ipHash -> lastSeen timestamp
    this.stats = {
      allTimePageviews: 0,
      dailyStats: {}, // 'YYYY-MM-DD' -> { pageviews: 0, uniqueVisitors: Set, devices: {}, pages: {}, referrers: {} }
      recentSearches: [] // { query, count, lastSearched, resultCount, autoAdded }
    };
    this.missingLocations = [];
    this.loadState();

    // Clean up active visitors periodically (older than 15 minutes)
    setInterval(() => this.cleanupActiveVisitors(), 60 * 1000);
    // Persist stats periodically
    setInterval(() => this.saveState(), 5 * 60 * 1000);
  }

  loadState() {
    try {
      if (fs.existsSync(TRAFFIC_FILE)) {
        const raw = fs.readFileSync(TRAFFIC_FILE, 'utf8');
        const parsed = JSON.parse(raw);
        this.stats.allTimePageviews = parsed.allTimePageviews || 0;
        this.stats.dailyStats = parsed.dailyStats || {};
        this.stats.recentSearches = parsed.recentSearches || [];
      }
    } catch (e) {
      console.warn('[TrafficTracker] Failed to read traffic stats:', e.message);
    }

    try {
      if (fs.existsSync(MISSING_LOC_FILE)) {
        const raw = fs.readFileSync(MISSING_LOC_FILE, 'utf8');
        this.missingLocations = JSON.parse(raw);
      }
    } catch (e) {
      this.missingLocations = [];
    }
  }

  saveState() {
    try {
      const serializableDaily = {};
      for (const [date, data] of Object.entries(this.stats.dailyStats)) {
        serializableDaily[date] = {
          pageviews: data.pageviews || 0,
          uniqueVisitorsCount: Array.isArray(data.uniqueIps) ? data.uniqueIps.length : (data.uniqueVisitorsCount || 0),
          uniqueIps: Array.isArray(data.uniqueIps) ? data.uniqueIps : [],
          devices: data.devices || {},
          pages: data.pages || {},
          referrers: data.referrers || {}
        };
      }

      const payload = {
        updatedAt: new Date().toISOString(),
        allTimePageviews: this.stats.allTimePageviews,
        dailyStats: serializableDaily,
        recentSearches: this.stats.recentSearches.slice(-200)
      };

      fs.writeFileSync(TRAFFIC_FILE, JSON.stringify(payload, null, 2), 'utf8');
      fs.writeFileSync(MISSING_LOC_FILE, JSON.stringify(this.missingLocations, null, 2), 'utf8');
    } catch (e) {
      console.error('[TrafficTracker] Save state error:', e.message);
    }
  }

  hashIp(ip) {
    return crypto.createHash('sha256').update((ip || '127.0.0.1') + '_keja_salt_2026').digest('hex').substring(0, 16);
  }

  cleanupActiveVisitors() {
    const cutoff = Date.now() - 15 * 60 * 1000; // 15 mins
    for (const [ipHash, ts] of this.activeVisitors.entries()) {
      if (ts < cutoff) {
        this.activeVisitors.delete(ipHash);
      }
    }
  }

  /**
   * Express middleware to track incoming visits
   */
  middleware() {
    return (req, res, next) => {
      // Ignore static assets, health, and internal webhooks
      const p = req.path;
      if (
        p.startsWith('/css/') ||
        p.startsWith('/js/') ||
        p.startsWith('/icons/') ||
        p.startsWith('/images/') ||
        p.startsWith('/uploads/') ||
        p.endsWith('.png') ||
        p.endsWith('.jpg') ||
        p.endsWith('.svg') ||
        p.endsWith('.ico') ||
        p.endsWith('.woff2') ||
        p.endsWith('.css') ||
        p.endsWith('.js') ||
        p === '/api/health'
      ) {
        return next();
      }

      try {
        const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
        const ipHash = this.hashIp(ip.split(',')[0].trim());
        const now = Date.now();
        const today = new Date().toISOString().split('T')[0];

        // Active visitor tracker
        this.activeVisitors.set(ipHash, now);

        // Daily bucket
        if (!this.stats.dailyStats[today]) {
          this.stats.dailyStats[today] = {
            pageviews: 0,
            uniqueIps: [],
            devices: { mobile: 0, desktop: 0, tablet: 0 },
            pages: {},
            referrers: {}
          };
        }

        const dayBucket = this.stats.dailyStats[today];
        dayBucket.pageviews++;
        this.stats.allTimePageviews++;

        if (!dayBucket.uniqueIps.includes(ipHash)) {
          dayBucket.uniqueIps.push(ipHash);
        }

        // Detect device
        const ua = (req.headers['user-agent'] || '').toLowerCase();
        let device = 'desktop';
        if (/mobile|android|iphone|ipod/i.test(ua)) {
          device = 'mobile';
        } else if (/ipad|tablet/i.test(ua)) {
          device = 'tablet';
        }
        dayBucket.devices[device] = (dayBucket.devices[device] || 0) + 1;

        // Path / page categorization
        let cleanPath = p;
        if (cleanPath === '/') {
          cleanPath = req.query.view === 'mobile' ? 'Mobile Home' : 'Desktop Home';
        } else if (cleanPath.startsWith('/property/')) {
          cleanPath = 'Property Detail';
        } else if (cleanPath.startsWith('/api/')) {
          cleanPath = 'API: ' + cleanPath.replace('/api/', '');
        }
        dayBucket.pages[cleanPath] = (dayBucket.pages[cleanPath] || 0) + 1;

        // Referrer
        const ref = req.headers['referer'] || req.headers['referrer'];
        if (ref) {
          try {
            const host = new URL(ref).hostname;
            dayBucket.referrers[host] = (dayBucket.referrers[host] || 0) + 1;
          } catch (_) {
            dayBucket.referrers['Direct / App'] = (dayBucket.referrers['Direct / App'] || 0) + 1;
          }
        } else {
          dayBucket.referrers['Direct / Bookmark'] = (dayBucket.referrers['Direct / Bookmark'] || 0) + 1;
        }
      } catch (err) {
        console.warn('[TrafficTracker] Error tracking visit:', err.message);
      }

      next();
    };
  }

  /**
   * Log search queries and automatically detect missing locations
   */
  async recordSearch(query, resultCount = 0, meta = {}) {
    if (!query || typeof query !== 'string' || query.trim().length < 2) return;
    const cleanQ = query.trim();
    const now = new Date().toISOString();

    // Check if query exists in recent searches
    let existing = this.stats.recentSearches.find(s => s.query.toLowerCase() === cleanQ.toLowerCase());
    if (existing) {
      existing.count++;
      existing.lastSearched = now;
      existing.resultCount = resultCount;
    } else {
      existing = {
        query: cleanQ,
        count: 1,
        firstSearched: now,
        lastSearched: now,
        resultCount: resultCount,
        autoAdded: false
      };
      this.stats.recentSearches.unshift(existing);
    }

    // MISSING LOCATION DETECTOR:
    // If the search returned 0 results, record it as a missing location candidate and trigger auto-addition!
    if (resultCount === 0) {
      let missingItem = this.missingLocations.find(m => m.query.toLowerCase() === cleanQ.toLowerCase());
      if (missingItem) {
        missingItem.searchCount++;
        missingItem.lastSearched = now;
      } else {
        missingItem = {
          id: 'miss-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5),
          query: cleanQ,
          searchCount: 1,
          firstSearched: now,
          lastSearched: now,
          status: 'pending_auto_add',
          autoAdded: false,
          suggestedCounty: this.guessCounty(cleanQ)
        };
        this.missingLocations.unshift(missingItem);
      }

      // Automatically auto-add to location database if eligible
      this.autoAddMissingLocation(cleanQ, missingItem);
      this.saveState();
    }
  }

  /**
   * Attempt to infer Kenya county from common landmarks, town suffixes or keywords
   */
  guessCounty(query) {
    const q = query.toLowerCase();
    if (q.includes('ruiru') || q.includes('juja') || q.includes('thika') || q.includes('ruaka') || q.includes('kikuyu') || q.includes('limuru') || q.includes('banana')) return 'Kiambu';
    if (q.includes('syokimau') || q.includes('athi river') || q.includes('mlolongo') || q.includes('machakos') || q.includes('joska') || q.includes('malaa')) return 'Machakos';
    if (q.includes('kitengela') || q.includes('rongai') || q.includes('ngong') || q.includes('kiserian') || q.includes('kajiado')) return 'Kajiado';
    if (q.includes('nyali') || q.includes('bamburi') || q.includes('shanzu') || q.includes('mombasa') || q.includes('kisauni') || q.includes('likoni')) return 'Mombasa';
    if (q.includes('mtwapa') || q.includes('malindi') || q.includes('watamu') || q.includes('kilifi')) return 'Kilifi';
    if (q.includes('diani') || q.includes('ukunda') || q.includes('kwale')) return 'Kwale';
    if (q.includes('nakuru') || q.includes('naivasha') || q.includes('njoro') || q.includes('gilgil')) return 'Nakuru';
    if (q.includes('eldoret') || q.includes('pioneer') || q.includes('kapsabet') || q.includes('uasin')) return 'Uasin Gishu';
    if (q.includes('kisumu') || q.includes('milimani') || q.includes('riat') || q.includes('kondele')) return 'Kisumu';
    if (q.includes('nyeri') || q.includes('karatina') || q.includes('othaya')) return 'Nyeri';
    return 'Nairobi'; // Default to Nairobi for urban estates
  }

  /**
   * Automatically resolve and add the missing location to db/locations-data.json
   */
  async autoAddMissingLocation(query, missingItem) {
    try {
      // Don't auto-add single numbers or garbage queries
      if (query.length < 3 || /^\d+$/.test(query)) return;

      const county = missingItem.suggestedCounty || 'Nairobi';
      const cleanName = query.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
      const slug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

      // Check if already in locations-data.json
      let locations = [];
      if (fs.existsSync(LOCATIONS_DATA_FILE)) {
        locations = JSON.parse(fs.readFileSync(LOCATIONS_DATA_FILE, 'utf8'));
      }

      const existingIndex = locations.findIndex(l => (l.name || '').toLowerCase() === cleanName.toLowerCase() || (l.slug || '') === slug);
      if (existingIndex >= 0) {
        missingItem.autoAdded = true;
        missingItem.status = 'already_exists';
        return;
      }

      // Create new record
      const newLoc = {
        id: 'auto-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6),
        name: cleanName,
        slug: slug,
        type: 'neighbourhood',
        county: county,
        subCounty: null,
        ward: null,
        parentId: null,
        fullPath: `${county} → ${cleanName}`,
        aliases: [query],
        isVerified: false,
        isActive: true,
        verificationSource: 'Auto-Detected User Search',
        latitude: -1.286389, // Default Kenya centroid if unresolved
        longitude: 36.817223,
        sortOrder: 999,
        propertyCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Try geocoding via OpenStreetMap Nominatim Kenya with timeout
      this.geocodeLocationKenya(cleanName, county).then(geo => {
        if (geo) {
          newLoc.latitude = geo.lat;
          newLoc.longitude = geo.lon;
          newLoc.geocoded = true;
          newLoc.osmDisplayName = geo.displayName;
        }
        locations.push(newLoc);
        fs.writeFileSync(LOCATIONS_DATA_FILE, JSON.stringify(locations, null, 2), 'utf8');
        missingItem.autoAdded = true;
        missingItem.status = 'auto_added';
        missingItem.locationId = newLoc.id;
        this.saveState();
        console.log(`[TrafficTracker] 📍 Auto-detected and added missing location: "${cleanName}" (${county})`);
      }).catch(err => {
        // Still save record even without remote geocoding
        locations.push(newLoc);
        fs.writeFileSync(LOCATIONS_DATA_FILE, JSON.stringify(locations, null, 2), 'utf8');
        missingItem.autoAdded = true;
        missingItem.status = 'auto_added_approx';
        missingItem.locationId = newLoc.id;
        this.saveState();
        console.log(`[TrafficTracker] 📍 Auto-detected location added with approx coordinates: "${cleanName}"`);
      });

    } catch (err) {
      console.warn('[TrafficTracker] Failed to auto-add location:', err.message);
    }
  }

  /**
   * Remote geocoder with Kenya boundary constraint
   */
  geocodeLocationKenya(placeName, countyHint = '') {
    return new Promise((resolve) => {
      const q = encodeURIComponent(countyHint ? `${placeName}, ${countyHint}, Kenya` : `${placeName}, Kenya`);
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${q}&countrycodes=ke&addressdetails=1&limit=1`;
      
      const req = https.get(url, {
        headers: {
          'User-Agent': 'KejaMarket-Property-Location-Engine/2.0'
        },
        timeout: 4000
      }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            if (parsed && parsed.length > 0) {
              const addr = parsed[0].address || {};
              return resolve({
                lat: parseFloat(parsed[0].lat),
                lon: parseFloat(parsed[0].lon),
                displayName: parsed[0].display_name,
                county: (addr.county || addr.state || countyHint || 'Nairobi').replace(' County', ''),
                subCounty: addr.town || addr.suburb || addr.city_district || null
              });
            }
          } catch (_) {}
          resolve(null);
        });
      });

      req.on('error', () => resolve(null));
      req.on('timeout', () => { req.destroy(); resolve(null); });
    });
  }

  /**
   * Live Kenya map search using Photon + Nominatim for hidden villages/estates (e.g. Rironi, Kamangu, Tilisi)
   */
  searchLiveKenyaPlaces(query) {
    return new Promise((resolve) => {
      const cleanQ = (query || '').trim();
      if (cleanQ.length < 3) return resolve([]);

      const qEnc = encodeURIComponent(cleanQ);
      // Photon API biased to Kenya center, filtered by Kenya countrycode or bounding box
      const photonUrl = `https://photon.komoot.io/api/?q=${qEnc}&lat=-1.286389&lon=36.817223&limit=6`;

      const req = https.get(photonUrl, {
        headers: { 'User-Agent': 'KejaMarket-Property-Location-Engine/2.0' },
        timeout: 3500
      }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            if (parsed && Array.isArray(parsed.features)) {
              const keResults = [];
              for (const f of parsed.features) {
                const props = f.properties || {};
                const coords = (f.geometry && f.geometry.coordinates) || [];
                const lon = coords[0];
                const lat = coords[1];

                // Ensure inside Kenya bounding box and country matches Kenya
                const isKenya = (props.countrycode === 'KE' || (props.country && props.country.toLowerCase() === 'kenya')) ||
                  (lat >= -4.9 && lat <= 5.5 && lon >= 33.8 && lon <= 42.0);
                if (!isKenya || !props.name) continue;

                const countyRaw = (props.county || props.state || this.guessCounty(cleanQ)).replace(' County', '');
                const subCountyRaw = props.city || props.town || props.district || null;
                keResults.push({
                  name: props.name,
                  county: countyRaw,
                  subCounty: subCountyRaw,
                  type: props.osm_value === 'village' ? 'village' : (props.osm_value === 'town' ? 'town' : 'neighbourhood'),
                  latitude: lat,
                  longitude: lon,
                  displayName: [props.name, subCountyRaw, countyRaw, 'Kenya'].filter(Boolean).join(', ')
                });
              }
              return resolve(keResults);
            }
          } catch (_) {}
          resolve([]);
        });
      });

      req.on('error', () => resolve([]));
      req.on('timeout', () => { req.destroy(); resolve([]); });
    });
  }

  /**
   * Compile comprehensive traffic metrics for the Admin Dashboard
   */
  getTrafficOverview() {
    const today = new Date().toISOString().split('T')[0];
    const todayData = this.stats.dailyStats[today] || {
      pageviews: 0,
      uniqueIps: [],
      devices: { mobile: 0, desktop: 0, tablet: 0 },
      pages: {},
      referrers: {}
    };

    // Calculate last 7 days metrics
    let last7DaysPageviews = 0;
    let last7DaysUniqueSet = new Set();
    const last7DaysChart = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateKey = d.toISOString().split('T')[0];
      const dayObj = this.stats.dailyStats[dateKey] || { pageviews: 0, uniqueIps: [] };
      
      last7DaysPageviews += dayObj.pageviews || 0;
      (dayObj.uniqueIps || []).forEach(ip => last7DaysUniqueSet.add(ip));

      last7DaysChart.push({
        date: dateKey,
        dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
        pageviews: dayObj.pageviews || 0,
        uniques: (dayObj.uniqueIps || []).length
      });
    }

    return {
      activeVisitorsNow: this.activeVisitors.size,
      today: {
        date: today,
        pageviews: todayData.pageviews || 0,
        uniqueVisitors: (todayData.uniqueIps || []).length,
        devices: todayData.devices || { mobile: 0, desktop: 0, tablet: 0 },
        topPages: Object.entries(todayData.pages || {})
          .sort((a, b) => b[1] - a[1])
          .slice(0, 8)
          .map(([page, views]) => ({ page, views })),
        topReferrers: Object.entries(todayData.referrers || {})
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([source, count]) => ({ source, count }))
      },
      last7Days: {
        pageviews: last7DaysPageviews,
        uniqueVisitors: last7DaysUniqueSet.size,
        chart: last7DaysChart
      },
      allTimePageviews: this.stats.allTimePageviews,
      searchAnalytics: {
        totalSearches: this.stats.recentSearches.reduce((acc, s) => acc + s.count, 0),
        topSearches: this.stats.recentSearches.slice(0, 10),
        missingLocationsDetected: this.missingLocations.length,
        recentMissingLocations: this.missingLocations.slice(0, 15)
      }
    };
  }
}

// Singleton instance
const trafficTracker = new TrafficTracker();
module.exports = trafficTracker;
