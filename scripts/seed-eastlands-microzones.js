/**
 * Seed Eastlands & Kangundo Road Micro-Zones (Mowlem, Obama, Nasra, Mama Lucy, Umoja 3, Komarock Infill, etc.)
 * Updates both db/locations-data.json and db/kenya-locations-master.json
 */

const fs = require('fs');
const path = require('path');

const LOCATIONS_DATA_FILE = path.join(__dirname, '..', 'db', 'locations-data.json');
const MASTER_FILE = path.join(__dirname, '..', 'db', 'kenya-locations-master.json');

const rawLocs = JSON.parse(fs.readFileSync(LOCATIONS_DATA_FILE, 'utf8'));

function findParentId(candidates) {
  for (const name of candidates) {
    const match = rawLocs.find(l => (l.name || '').toLowerCase() === name.toLowerCase());
    if (match) return match.id;
  }
  return 'ke-nairobi';
}

const nairobiId = findParentId(['Nairobi', 'Nairobi City']);
const komarockId = findParentId(['Komarock']) || nairobiId;
const kayoleId = findParentId(['Kayole']) || nairobiId;
const umojaId = findParentId(['Umoja', 'Umoja I', 'Umoja 1']) || nairobiId;
const njiruId = findParentId(['Njiru']) || nairobiId;

const eastlandsZones = [
  { name: 'Mowlem', slug: 'mowlem', type: 'neighbourhood', parentId: komarockId, county: 'Nairobi', subCounty: 'Embakasi West', ward: 'Mowlem', aliases: ['Mowlem Estate', 'Mowlem Stage', 'Mowlem Kangundo Rd'], lat: -1.2755, lon: 36.8988 },
  { name: 'Mowlem Heights', slug: 'mowlem-heights', type: 'neighbourhood', parentId: komarockId, county: 'Nairobi', subCounty: 'Embakasi West', ward: 'Mowlem', aliases: ['Mowlem Heights Estate'], lat: -1.2748, lon: 36.8996 },
  { name: 'Mama Lucy / Bee Centre', slug: 'mama-lucy-bee-centre', type: 'neighbourhood', parentId: komarockId, county: 'Nairobi', subCounty: 'Embakasi West', ward: 'Mowlem', aliases: ['Mama Lucy', 'Bee Centre', 'Mama Lucy Hospital Area'], lat: -1.2736, lon: 36.9022 },
  { name: 'Obama Estate', slug: 'obama-estate', type: 'neighbourhood', parentId: komarockId, county: 'Nairobi', subCounty: 'Embakasi Central', ward: 'Komarock', aliases: ['Obama', 'Obama Kangundo Rd'], lat: -1.2738, lon: 36.9068 },
  { name: 'Nasra Estate', slug: 'nasra-estate', type: 'neighbourhood', parentId: kayoleId, county: 'Nairobi', subCounty: 'Embakasi Central', ward: 'Komarock', aliases: ['Nasra', 'Nasra Gardens', 'Nasra Spine Rd'], lat: -1.2804, lon: 36.9012 },
  { name: 'Umoja 3', slug: 'umoja-3', type: 'neighbourhood', parentId: umojaId, county: 'Nairobi', subCounty: 'Embakasi West', ward: 'Umoja II', aliases: ['Umoja III', 'Umoja Three'], lat: -1.2775, lon: 36.9010 },
  { name: 'Komarock Infill', slug: 'komarock-infill', type: 'estate_phase', parentId: komarockId, county: 'Nairobi', subCounty: 'Embakasi Central', ward: 'Komarock', aliases: ['Komarock Phase 5', 'Komarock Infill A', 'Komarock Infill B'], lat: -1.2695, lon: 36.9145 },
  { name: 'K-Mall Komarock', slug: 'k-mall-komarock', type: 'neighbourhood', parentId: komarockId, county: 'Nairobi', subCounty: 'Embakasi Central', ward: 'Komarock', aliases: ['K-Mall', 'Komarock Junction'], lat: -1.2718, lon: 36.9098 },
  { name: 'Kayole Junction', slug: 'kayole-junction', type: 'neighbourhood', parentId: kayoleId, county: 'Nairobi', subCounty: 'Embakasi Central', ward: 'Kayole Central', aliases: ['Kayole Junction Stage', 'Spine Rd Junction'], lat: -1.2732, lon: 36.9079 },
  { name: 'Kayole Masimba', slug: 'kayole-masimba', type: 'neighbourhood', parentId: kayoleId, county: 'Nairobi', subCounty: 'Embakasi Central', ward: 'Kayole South', aliases: ['Masimba', 'Masimba Stage'], lat: -1.2812, lon: 36.9142 },
  { name: 'Kayole Saba Saba', slug: 'kayole-saba-saba', type: 'neighbourhood', parentId: kayoleId, county: 'Nairobi', subCounty: 'Embakasi Central', ward: 'Kayole North', aliases: ['Saba Saba', 'Sabasaba Kayole'], lat: -1.2708, lon: 36.9165 },
  { name: 'Kayole Corner Mbaya', slug: 'kayole-corner-mbaya', type: 'neighbourhood', parentId: kayoleId, county: 'Nairobi', subCounty: 'Embakasi Central', ward: 'Kayole Central', aliases: ['Corner Mbaya'], lat: -1.2762, lon: 36.9130 },
  { name: 'Kayole Tushauriane', slug: 'kayole-tushauriane', type: 'neighbourhood', parentId: kayoleId, county: 'Nairobi', subCounty: 'Embakasi Central', ward: 'Kayole South', aliases: ['Tushauriane'], lat: -1.2795, lon: 36.9175 },
  { name: 'Matopeni / Spring Valley', slug: 'matopeni-spring-valley', type: 'neighbourhood', parentId: kayoleId, county: 'Nairobi', subCounty: 'Embakasi Central', ward: 'Matopeni/Spring Valley', aliases: ['Matopeni', 'Spring Valley Kayole'], lat: -1.2788, lon: 36.9212 },
  { name: 'Njiru Mwiki Link', slug: 'njiru-mwiki-link', type: 'neighbourhood', parentId: njiruId, county: 'Nairobi', subCounty: 'Kasarani', ward: 'Njiru', aliases: ['Njiru Stage', 'Kangundo Rd Njiru'], lat: -1.2585, lon: 36.9240 }
];

let addedData = 0;
for (const item of eastlandsZones) {
  const exists = rawLocs.some(l => (l.slug || '').toLowerCase() === item.slug || (l.name || '').toLowerCase() === item.name.toLowerCase());
  if (!exists) {
    const parent = rawLocs.find(p => p.id === item.parentId);
    const parentPath = parent ? (parent.fullPath || parent.name) : item.county;
    rawLocs.push({
      id: 'sub-' + item.slug,
      parentId: item.parentId,
      name: item.name,
      slug: item.slug,
      type: item.type,
      county: item.county,
      subCounty: item.subCounty,
      ward: item.ward,
      fullPath: `${parentPath} → ${item.name}`,
      aliases: item.aliases || [],
      isVerified: true,
      isActive: true,
      verificationSource: 'Google Maps Eastlands Micro-Zone Sync',
      latitude: item.lat,
      longitude: item.lon,
      sortOrder: 1,
      propertyCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    addedData++;
  }
}

fs.writeFileSync(LOCATIONS_DATA_FILE, JSON.stringify(rawLocs, null, 2), 'utf8');

let addedMaster = 0;
if (fs.existsSync(MASTER_FILE)) {
  const master = JSON.parse(fs.readFileSync(MASTER_FILE, 'utf8'));
  for (const item of eastlandsZones) {
    if (!master.some(m => (m.slug || '').toLowerCase() === item.slug || (m.name || '').toLowerCase() === item.name.toLowerCase())) {
      const parent = master.find(p => p.id === item.parentId);
      const parentPath = parent ? (parent.fullPath || parent.name) : item.county;
      master.push({
        id: 'sub-' + item.slug,
        parentId: item.parentId,
        name: item.name,
        slug: item.slug,
        type: item.type,
        county: item.county,
        subCounty: item.subCounty,
        ward: item.ward,
        fullPath: `${parentPath} → ${item.name}`,
        aliases: item.aliases || [],
        isVerified: true,
        isActive: true,
        verificationSource: 'Google Maps Eastlands Micro-Zone Sync',
        latitude: item.lat,
        longitude: item.lon,
        sortOrder: 1,
        propertyCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      addedMaster++;
    }
  }
  fs.writeFileSync(MASTER_FILE, JSON.stringify(master, null, 2), 'utf8');
}

console.log(`✅ Eastlands micro-zones synced: +${addedData} in locations-data.json, +${addedMaster} in kenya-locations-master.json`);
