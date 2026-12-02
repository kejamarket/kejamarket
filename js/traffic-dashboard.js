/**
 * KejaMarket Live Traffic Analytics & Location Detector UI
 * Provides site owners and admins real-time insight into:
 * - Real-time visitor counts & daily pageviews
 * - Device breakdown (Mobile vs Desktop)
 * - Popular pages & referrers
 * - Auto-detected missing search queries & auto-added locations
 * - Map Geocoding location adder
 */

(function(window) {
  'use strict';

  class KejaTrafficManager {
    constructor() {
      this.modalId = 'modal-traffic-analytics';
      this.isOpen = false;
      this.pollInterval = null;
      this.init();
    }

    init() {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => this.injectModalHtml());
      } else {
        this.injectModalHtml();
      }
    }

    injectModalHtml() {
      if (document.getElementById(this.modalId)) return;

      const html = `
        <div id="${this.modalId}" class="km-traffic-modal-backdrop" style="display:none; position:fixed; inset:0; background:rgba(15,23,42,0.75); backdrop-filter:blur(4px); z-index:99999; align-items:center; justify-content:center; padding:16px;">
          <div class="km-traffic-modal-content" style="background:#ffffff; border-radius:18px; width:100%; max-width:880px; max-height:90vh; display:flex; flex-direction:column; box-shadow:0 25px 50px -12px rgba(0,0,0,0.35); overflow:hidden; font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;">
            
            <!-- Header -->
            <div style="background:#0f172a; color:#ffffff; padding:18px 24px; display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid #1e293b;">
              <div style="display:flex; align-items:center; gap:12px;">
                <div style="width:38px; height:38px; border-radius:10px; background:linear-gradient(135deg, #16a34a, #059669); display:flex; align-items:center; justify-content:center; color:#fff; font-size:18px;">
                  <i class="fas fa-chart-line"></i>
                </div>
                <div>
                  <h3 style="margin:0; font-size:17px; font-weight:800; display:flex; align-items:center; gap:8px;">
                    KejaMarket Traffic &amp; Location Engine
                    <span style="font-size:11px; font-weight:700; background:#22c55e; color:#052e16; padding:2px 8px; border-radius:12px; display:inline-flex; align-items:center; gap:4px;">
                      <span style="width:6px; height:6px; border-radius:50%; background:#052e16; animation:pulse 1.5s infinite;"></span> LIVE
                    </span>
                  </h3>
                  <p style="margin:2px 0 0; font-size:12px; color:#94a3b8;">Real-time visitor analytics, search queries &amp; missing location auto-harvester</p>
                </div>
              </div>
              <button onclick="KejaTraffic.closeTrafficModal()" style="background:transparent; border:none; color:#94a3b8; font-size:22px; cursor:pointer; padding:4px 8px; border-radius:6px; line-height:1;">&times;</button>
            </div>

            <!-- Tab Navigation -->
            <div style="display:flex; background:#f8fafc; border-bottom:1px solid #e2e8f0; padding:0 16px;">
              <button class="km-traf-tab active" onclick="KejaTraffic.switchTab('overview', this)" style="padding:12px 18px; border:none; background:none; font-size:13.5px; font-weight:700; color:#0f172a; border-bottom:3px solid #16a34a; cursor:pointer;">
                📊 Traffic Overview
              </button>
              <button class="km-traf-tab" onclick="KejaTraffic.switchTab('detector', this)" style="padding:12px 18px; border:none; background:none; font-size:13.5px; font-weight:700; color:#64748b; border-bottom:3px solid transparent; cursor:pointer;">
                🚨 Location Search Detector &amp; Auto-Add
              </button>
              <button class="km-traf-tab" onclick="KejaTraffic.switchTab('map-adder', this)" style="padding:12px 18px; border:none; background:none; font-size:13.5px; font-weight:700; color:#64748b; border-bottom:3px solid transparent; cursor:pointer;">
                🗺️ Geocode &amp; Add Any Kenya Area
              </button>
            </div>

            <!-- Body (Scrollable) -->
            <div style="flex:1; overflow-y:auto; padding:20px 24px;">
              
              <!-- TAB 1: OVERVIEW -->
              <div id="km-traf-pane-overview">
                <!-- Metrics Grid -->
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:14px; margin-bottom:20px;">
                  <div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:12px; padding:16px;">
                    <div style="font-size:11px; font-weight:800; color:#166534; text-transform:uppercase;">Active Right Now</div>
                    <div style="font-size:28px; font-weight:900; color:#14532d; margin-top:4px;" id="traf-active-now">1</div>
                    <div style="font-size:11px; color:#15803d; margin-top:2px;">🟢 Visitors browsing currently</div>
                  </div>
                  <div style="background:#eff6ff; border:1px solid #bfdbfe; border-radius:12px; padding:16px;">
                    <div style="font-size:11px; font-weight:800; color:#1e40af; text-transform:uppercase;">Today's Pageviews</div>
                    <div style="font-size:28px; font-weight:900; color:#1e3a8a; margin-top:4px;" id="traf-views-today">--</div>
                    <div style="font-size:11px; color:#2563eb; margin-top:2px;" id="traf-uniques-today">-- unique visitors</div>
                  </div>
                  <div style="background:#faf5ff; border:1px solid #e9d5ff; border-radius:12px; padding:16px;">
                    <div style="font-size:11px; font-weight:800; color:#6b21a8; text-transform:uppercase;">Last 7 Days Views</div>
                    <div style="font-size:28px; font-weight:900; color:#581c87; margin-top:4px;" id="traf-views-7d">--</div>
                    <div style="font-size:11px; color:#7e22ce; margin-top:2px;" id="traf-uniques-7d">-- weekly visitors</div>
                  </div>
                  <div style="background:#fffbeb; border:1px solid #fde68a; border-radius:12px; padding:16px;">
                    <div style="font-size:11px; font-weight:800; color:#92400e; text-transform:uppercase;">All-Time Pageviews</div>
                    <div style="font-size:28px; font-weight:900; color:#78350f; margin-top:4px;" id="traf-views-alltime">--</div>
                    <div style="font-size:11px; color:#b45309; margin-top:2px;">Total platform interactions</div>
                  </div>
                </div>

                <!-- Device & Popular Content Grid -->
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:18px; margin-bottom:20px;">
                  <!-- Device Distribution -->
                  <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:14px; padding:16px;">
                    <h4 style="margin:0 0 12px; font-size:14px; font-weight:800; color:#0f172a; display:flex; align-items:center; gap:6px;">
                      <i class="fas fa-mobile-alt" style="color:#16a34a;"></i> Visitor Device Types
                    </h4>
                    <div style="margin-bottom:8px;">
                      <div style="display:flex; justify-content:space-between; font-size:12px; font-weight:700; margin-bottom:4px;">
                        <span>📱 Mobile Phones</span>
                        <span id="traf-pct-mobile">--%</span>
                      </div>
                      <div style="height:8px; background:#e2e8f0; border-radius:4px; overflow:hidden;">
                        <div id="traf-bar-mobile" style="height:100%; width:70%; background:#16a34a; border-radius:4px;"></div>
                      </div>
                    </div>
                    <div>
                      <div style="display:flex; justify-content:space-between; font-size:12px; font-weight:700; margin-bottom:4px;">
                        <span>💻 Desktop &amp; Laptops</span>
                        <span id="traf-pct-desktop">--%</span>
                      </div>
                      <div style="height:8px; background:#e2e8f0; border-radius:4px; overflow:hidden;">
                        <div id="traf-bar-desktop" style="height:100%; width:30%; background:#0284c7; border-radius:4px;"></div>
                      </div>
                    </div>
                  </div>

                  <!-- Popular Pages -->
                  <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:14px; padding:16px;">
                    <h4 style="margin:0 0 12px; font-size:14px; font-weight:800; color:#0f172a; display:flex; align-items:center; gap:6px;">
                      <i class="fas fa-file-alt" style="color:#0284c7;"></i> Top Visited Sections
                    </h4>
                    <div id="traf-top-pages-list" style="font-size:12.5px; color:#334155;">
                      Loading pages...
                    </div>
                  </div>
                </div>

                <!-- Top Searches -->
                <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:14px; padding:16px;">
                  <h4 style="margin:0 0 12px; font-size:14px; font-weight:800; color:#0f172a; display:flex; align-items:center; gap:6px;">
                    <i class="fas fa-search" style="color:#ea580c;"></i> Popular Location Searches
                  </h4>
                  <div id="traf-top-searches-list" style="display:flex; flex-wrap:wrap; gap:8px;">
                    Loading searches...
                  </div>
                </div>
              </div>

              <!-- TAB 2: MISSING LOCATION DETECTOR -->
              <div id="km-traf-pane-detector" style="display:none;">
                <div style="background:#eff6ff; border:1px solid #bfdbfe; border-radius:12px; padding:14px 16px; margin-bottom:18px;">
                  <div style="display:flex; align-items:center; gap:8px; font-weight:800; color:#1e40af; font-size:13px;">
                    <i class="fas fa-robot"></i> Automatic Missing Search Query Harvester
                  </div>
                  <p style="margin:4px 0 0; font-size:12px; color:#3b82f6;">
                    When visitors type area names that return 0 results, the system automatically detects them, logs search volume, and queues or auto-adds them into the Kenya master database!
                  </p>
                </div>

                <div id="km-detector-table-wrapper">
                  <table style="width:100%; border-collapse:collapse; font-size:13px; text-align:left;">
                    <thead>
                      <tr style="border-bottom:2px solid #e2e8f0; color:#64748b; font-size:11.5px; text-transform:uppercase;">
                        <th style="padding:10px 8px;">Searched Location</th>
                        <th style="padding:10px 8px;">Times Searched</th>
                        <th style="padding:10px 8px;">Suggested County</th>
                        <th style="padding:10px 8px;">Status</th>
                        <th style="padding:10px 8px; text-align:right;">Action</th>
                      </tr>
                    </thead>
                    <tbody id="km-detector-tbody">
                      <tr><td colspan="5" style="padding:20px; text-align:center; color:#94a3b8;">Loading missing locations...</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <!-- TAB 3: GEOCODE & ADD ANY KENYA AREA -->
              <div id="km-traf-pane-map-adder" style="display:none;">
                <div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:12px; padding:14px 16px; margin-bottom:18px;">
                  <div style="display:flex; align-items:center; gap:8px; font-weight:800; color:#166534; font-size:13px;">
                    <i class="fas fa-map-marked-alt"></i> Kenya Map Geocoder &amp; Residential Location Creator
                  </div>
                  <p style="margin:4px 0 0; font-size:12px; color:#15803d;">
                    Type any Kenyan residential area, estate, court, phase, or village. The system will query the geocoder for exact coordinates and register it in KejaMarket immediately.
                  </p>
                </div>

                <form onsubmit="KejaTraffic.submitNewLocation(event)" style="display:flex; flex-direction:column; gap:14px; max-width:640px;">
                  <div>
                    <label style="display:block; font-size:13px; font-weight:800; color:#0f172a; margin-bottom:6px;">Location / Estate Name *</label>
                    <input type="text" id="add-loc-name" placeholder="e.g. Umoja 1 Sector B, Kahawa Sukari 3rd South Ave, Yukos Kitengela" required style="width:100%; height:44px; padding:0 14px; border:1.5px solid #cbd5e1; border-radius:10px; font-size:14px; box-sizing:border-box;">
                  </div>

                  <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px;">
                    <div>
                      <label style="display:block; font-size:13px; font-weight:800; color:#0f172a; margin-bottom:6px;">County *</label>
                      <select id="add-loc-county" style="width:100%; height:44px; padding:0 12px; border:1.5px solid #cbd5e1; border-radius:10px; font-size:13.5px; background:#fff; box-sizing:border-box;">
                        <option value="Nairobi" selected>Nairobi City</option>
                        <option value="Kiambu">Kiambu</option>
                        <option value="Machakos">Machakos</option>
                        <option value="Kajiado">Kajiado</option>
                        <option value="Mombasa">Mombasa</option>
                        <option value="Nakuru">Nakuru</option>
                        <option value="Uasin Gishu">Uasin Gishu (Eldoret)</option>
                        <option value="Kisumu">Kisumu</option>
                        <option value="Kilifi">Kilifi</option>
                        <option value="Nyeri">Nyeri</option>
                        <option value="Kakamega">Kakamega</option>
                        <option value="Meru">Meru</option>
                      </select>
                    </div>

                    <div>
                      <label style="display:block; font-size:13px; font-weight:800; color:#0f172a; margin-bottom:6px;">Classification Type</label>
                      <select id="add-loc-type" style="width:100%; height:44px; padding:0 12px; border:1.5px solid #cbd5e1; border-radius:10px; font-size:13.5px; background:#fff; box-sizing:border-box;">
                        <option value="section" selected>Section / Sector / Block</option>
                        <option value="estate_phase">Estate Phase</option>
                        <option value="neighbourhood">Neighbourhood / Suburb</option>
                        <option value="court">Residential Court / Complex</option>
                        <option value="town">Town / Locality</option>
                      </select>
                    </div>
                  </div>

                  <button type="submit" id="btn-add-loc-submit" style="height:46px; background:#16a34a; color:#fff; border:none; border-radius:10px; font-size:14.5px; font-weight:800; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:8px; margin-top:8px;">
                    <i class="fas fa-plus-circle"></i> Geocode with Map &amp; Add Location
                  </button>
                  <div id="add-loc-result-msg" style="font-size:13px; margin-top:6px; display:none;"></div>
                </form>
              </div>

            </div>

            <!-- Footer -->
            <div style="background:#f8fafc; border-top:1px solid #e2e8f0; padding:12px 24px; display:flex; align-items:center; justify-content:space-between; font-size:12px; color:#64748b;">
              <div>Auto-refreshes every 30 seconds &bull; Powered by KejaMarket Geo Engine</div>
              <button onclick="KejaTraffic.fetchTrafficData()" style="background:#e2e8f0; border:none; padding:6px 12px; border-radius:6px; font-weight:700; color:#334155; cursor:pointer;">
                <i class="fas fa-sync-alt"></i> Refresh Now
              </button>
            </div>

          </div>
        </div>
      `;

      document.body.insertAdjacentHTML('beforeend', html);
    }

    openTrafficModal() {
      this.injectModalHtml();
      const modal = document.getElementById(this.modalId);
      if (modal) {
        modal.style.display = 'flex';
        this.isOpen = true;
        this.fetchTrafficData();
        this.fetchMissingLocations();
        if (!this.pollInterval) {
          this.pollInterval = setInterval(() => {
            if (this.isOpen) {
              this.fetchTrafficData();
            }
          }, 30000);
        }
      }
    }

    closeTrafficModal() {
      const modal = document.getElementById(this.modalId);
      if (modal) modal.style.display = 'none';
      this.isOpen = false;
      if (this.pollInterval) {
        clearInterval(this.pollInterval);
        this.pollInterval = null;
      }
    }

    switchTab(tabId, btn) {
      document.querySelectorAll('.km-traf-tab').forEach(b => {
        b.classList.remove('active');
        b.style.color = '#64748b';
        b.style.borderBottomColor = 'transparent';
      });
      if (btn) {
        btn.classList.add('active');
        btn.style.color = '#0f172a';
        btn.style.borderBottomColor = '#16a34a';
      }

      ['overview', 'detector', 'map-adder'].forEach(id => {
        const pane = document.getElementById(`km-traf-pane-${id}`);
        if (pane) pane.style.display = id === tabId ? 'block' : 'none';
      });

      if (tabId === 'detector') this.fetchMissingLocations();
    }

    async fetchTrafficData() {
      try {
        const res = await fetch('/api/traffic/overview');
        if (!res.ok) return;
        const data = await res.json();
        if (!data.success) return;

        // Active now
        const actEl = document.getElementById('traf-active-now');
        if (actEl) actEl.textContent = data.activeVisitorsNow || 1;

        // Today
        const viewsTodayEl = document.getElementById('traf-views-today');
        if (viewsTodayEl) viewsTodayEl.textContent = (data.today.pageviews || 0).toLocaleString();

        const uniqTodayEl = document.getElementById('traf-uniques-today');
        if (uniqTodayEl) uniqTodayEl.textContent = `${data.today.uniqueVisitors || 1} unique visitors`;

        // 7 days
        const views7dEl = document.getElementById('traf-views-7d');
        if (views7dEl) views7dEl.textContent = (data.last7Days.pageviews || 0).toLocaleString();

        const uniq7dEl = document.getElementById('traf-uniques-7d');
        if (uniq7dEl) uniq7dEl.textContent = `${data.last7Days.uniqueVisitors || 1} weekly visitors`;

        // All time
        const allTimeEl = document.getElementById('traf-views-alltime');
        if (allTimeEl) allTimeEl.textContent = (data.allTimePageviews || 0).toLocaleString();

        // Devices
        const dev = data.today.devices || { mobile: 0, desktop: 0 };
        const totalDev = (dev.mobile || 0) + (dev.desktop || 0) || 1;
        const mobPct = Math.round(((dev.mobile || 0) / totalDev) * 100);
        const deskPct = 100 - mobPct;

        const mobPctEl = document.getElementById('traf-pct-mobile');
        if (mobPctEl) mobPctEl.textContent = `${mobPct}% (${dev.mobile || 0})`;
        const deskPctEl = document.getElementById('traf-pct-desktop');
        if (deskPctEl) deskPctEl.textContent = `${deskPct}% (${dev.desktop || 0})`;

        const barMob = document.getElementById('traf-bar-mobile');
        if (barMob) barMob.style.width = `${mobPct}%`;
        const barDesk = document.getElementById('traf-bar-desktop');
        if (barDesk) barDesk.style.width = `${deskPct}%`;

        // Top pages
        const pagesList = document.getElementById('traf-top-pages-list');
        if (pagesList && data.today.topPages) {
          if (data.today.topPages.length === 0) {
            pagesList.innerHTML = '<span style="color:#94a3b8;">No visits recorded today yet.</span>';
          } else {
            pagesList.innerHTML = data.today.topPages.map(p => `
              <div style="display:flex; justify-content:space-between; padding:4px 0; border-bottom:1px solid #f1f5f9;">
                <span style="font-weight:600;">${p.page}</span>
                <span style="font-weight:800; color:#16a34a;">${p.views} views</span>
              </div>
            `).join('');
          }
        }

        // Top searches
        const searchesList = document.getElementById('traf-top-searches-list');
        if (searchesList && data.searchAnalytics && data.searchAnalytics.topSearches) {
          if (data.searchAnalytics.topSearches.length === 0) {
            searchesList.innerHTML = '<span style="color:#94a3b8; font-size:12.5px;">No location searches recorded yet.</span>';
          } else {
            searchesList.innerHTML = data.searchAnalytics.topSearches.map(s => `
              <span style="background:#e2e8f0; color:#1e293b; padding:4px 10px; border-radius:14px; font-size:12px; font-weight:700;">
                🔍 ${s.query} <span style="color:#64748b; font-size:11px;">(${s.count})</span>
              </span>
            `).join('');
          }
        }

      } catch (e) {
        console.warn('[KejaTraffic] Error loading traffic data:', e.message);
      }
    }

    async fetchMissingLocations() {
      try {
        const res = await fetch('/api/admin/missing-locations');
        if (!res.ok) return;
        const data = await res.json();
        const tbody = document.getElementById('km-detector-tbody');
        if (!tbody) return;

        if (!data.missingLocations || data.missingLocations.length === 0) {
          tbody.innerHTML = `<tr><td colspan="5" style="padding:24px; text-align:center; color:#64748b; font-size:13px;">No unfulfilled location searches detected yet. When users search for unlisted areas, they appear here automatically.</td></tr>`;
          return;
        }

        tbody.innerHTML = data.missingLocations.map(m => `
          <tr style="border-bottom:1px solid #f1f5f9;">
            <td style="padding:10px 8px; font-weight:800; color:#0f172a;">${m.query}</td>
            <td style="padding:10px 8px; font-weight:700; color:#ea580c;">${m.searchCount}x</td>
            <td style="padding:10px 8px; color:#475569;">${m.suggestedCounty || 'Nairobi'}</td>
            <td style="padding:10px 8px;">
              <span style="background:${m.autoAdded ? '#dcfce7' : '#fef3c7'}; color:${m.autoAdded ? '#166534' : '#92400e'}; padding:2px 8px; border-radius:10px; font-size:11px; font-weight:800;">
                ${m.autoAdded ? '✓ Auto-Added' : 'Pending'}
              </span>
            </td>
            <td style="padding:10px 8px; text-align:right;">
              <button onclick="KejaTraffic.quickAddLocation('${m.query.replace(/'/g, "\\'")}', '${m.suggestedCounty || 'Nairobi'}')" style="background:#16a34a; color:#fff; border:none; padding:4px 10px; border-radius:6px; font-size:12px; font-weight:700; cursor:pointer;">
                Geocode &amp; Verify
              </button>
            </td>
          </tr>
        `).join('');

      } catch (e) {
        console.warn('[KejaTraffic] Error fetching missing locations:', e.message);
      }
    }

    async quickAddLocation(name, county) {
      const btn = event ? event.target : null;
      if (btn) btn.textContent = 'Adding...';
      try {
        const res = await fetch('/api/locations/auto-detect-add', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, county, type: 'neighbourhood' })
        });
        const data = await res.json();
        if (data.success) {
          alert(`✅ ${data.message}`);
          this.fetchMissingLocations();
        } else {
          alert(`❌ ${data.message}`);
        }
      } catch (e) {
        alert('Network error adding location.');
      } finally {
        if (btn) btn.textContent = 'Geocode & Verify';
      }
    }

    async submitNewLocation(e) {
      e.preventDefault();
      const name = document.getElementById('add-loc-name').value;
      const county = document.getElementById('add-loc-county').value;
      const type = document.getElementById('add-loc-type').value;
      const msgEl = document.getElementById('add-loc-result-msg');
      const submitBtn = document.getElementById('btn-add-loc-submit');

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Geocoding on Map...';

      try {
        const res = await fetch('/api/locations/auto-detect-add', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, county, type })
        });
        const data = await res.json();
        msgEl.style.display = 'block';
        if (data.success) {
          msgEl.style.color = '#166534';
          msgEl.innerHTML = `<strong>✅ Success!</strong> ${data.message}`;
          document.getElementById('add-loc-name').value = '';
        } else {
          msgEl.style.color = '#991b1b';
          msgEl.innerHTML = `<strong>❌ Error:</strong> ${data.message}`;
        }
      } catch (err) {
        msgEl.style.display = 'block';
        msgEl.style.color = '#991b1b';
        msgEl.innerHTML = `<strong>❌ Network Error:</strong> ${err.message}`;
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-plus-circle"></i> Geocode with Map &amp; Add Location';
      }
    }
  }

  window.KejaTraffic = new KejaTrafficManager();
})(window);
