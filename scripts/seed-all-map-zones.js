/**
 * Seed All Remaining Map Estates & Micro-Zones Across Nairobi & Commuter Corridors
 * Ensures all map zones (Jogoo Rd, Embakasi/Mombasa Rd, Langata/Rongai, Ngong Rd/Waiyaki Way, Thika Rd/Kiambu Rd)
 * exist in both db/locations-data.json and db/kenya-locations-master.json.
 */

const fs = require('fs');
const path = require('path');

const LOCATIONS_DATA_FILE = path.join(__dirname, '..', 'db', 'locations-data.json');
const MASTER_FILE = path.join(__dirname, '..', 'db', 'kenya-locations-master.json');

const rawLocs = JSON.parse(fs.readFileSync(LOCATIONS_DATA_FILE, 'utf8'));

function findParentId(candidates, fallback = 'ke-nairobi') {
  for (const name of candidates) {
    const match = rawLocs.find(l => (l.name || '').toLowerCase() === name.toLowerCase());
    if (match) return match.id;
  }
  return fallback;
}

const nairobiId = findParentId(['Nairobi', 'Nairobi City']);
const kiambuId = findParentId(['Kiambu'], nairobiId);
const kajiadoId = findParentId(['Kajiado'], nairobiId);
const embakasiId = findParentId(['Embakasi'], nairobiId);
const buruburuId = findParentId(['Buruburu'], nairobiId);
const langataId = findParentId(['Langata'], nairobiId);
const dagorettiId = findParentId(['Dagoretti', 'Kawangware'], nairobiId);
const kasaraniId = findParentId(['Kasarani'], nairobiId);
const ruakaId = findParentId(['Ruaka'], kiambuId);
const rongaiId = findParentId(['Ongata Rongai', 'Rongai'], kajiadoId);

const allMapZones = [
  // Jogoo Rd / Makadara / Eastlands Inner
  { name: 'Hamza', slug: 'hamza', parentId: buruburuId, county: 'Nairobi', subCounty: 'Makadara', lat: -1.2875, lon: 36.8705, aliases: ['Hamza Jogoo Rd', 'Harambee Hamza'] },
  { name: 'Maringo', slug: 'maringo', parentId: buruburuId, county: 'Nairobi', subCounty: 'Makadara', lat: -1.2862, lon: 36.8665, aliases: ['Maringo Estate'] },
  { name: 'Jericho', slug: 'jericho', parentId: buruburuId, county: 'Nairobi', subCounty: 'Makadara', lat: -1.2898, lon: 36.8722, aliases: ['Jericho Estate', 'Lumumba Jericho'] },
  { name: 'Lumumba Estate', slug: 'lumumba-estate', parentId: buruburuId, county: 'Nairobi', subCounty: 'Makadara', lat: -1.2890, lon: 36.8748, aliases: ['Lumumba Makadara'] },
  { name: 'Bahati', slug: 'bahati', parentId: nairobiId, county: 'Nairobi', subCounty: 'Makadara', lat: -1.2852, lon: 36.8595, aliases: ['Bahati Estate Jogoo Rd'] },
  { name: 'Makongeni Nairobi', slug: 'makongeni-nairobi', parentId: nairobiId, county: 'Nairobi', subCounty: 'Makadara', lat: -1.2925, lon: 36.8615, aliases: ['Makongeni Jogoo Rd'] },
  { name: 'Kaloleni', slug: 'kaloleni', parentId: nairobiId, county: 'Nairobi', subCounty: 'Makadara', lat: -1.2892, lon: 36.8512, aliases: ['Kaloleni Estate'] },
  { name: 'Shauri Moyo', slug: 'shauri-moyo', parentId: nairobiId, county: 'Nairobi', subCounty: 'Kamukunji', lat: -1.2858, lon: 36.8495, aliases: ['Shauri Moyo'] },
  { name: 'Biafra Estate', slug: 'biafra-estate', parentId: nairobiId, county: 'Nairobi', subCounty: 'Kamukunji', lat: -1.2782, lon: 36.8538, aliases: ['Biafra Eastleigh'] },

  // Embakasi / Mombasa Rd / Pipeline
  { name: 'Villa Franca', slug: 'villa-franca', parentId: embakasiId, county: 'Nairobi', subCounty: 'Embakasi South', lat: -1.3248, lon: 36.8855, aliases: ['Villa Franca Imara Daima'] },
  { name: 'Avenue Park', slug: 'avenue-park', parentId: embakasiId, county: 'Nairobi', subCounty: 'Embakasi East', lat: -1.3095, lon: 36.9015, aliases: ['Avenue Park Phase 1', 'Avenue Park Phase 2'] },
  { name: 'Cabanas / Airport North', slug: 'cabanas-airport-north', parentId: embakasiId, county: 'Nairobi', subCounty: 'Embakasi South', lat: -1.3285, lon: 36.8985, aliases: ['Cabanas', 'Taj Mall Area', 'Airport North Rd'] },
  { name: 'Pipeline Plot 10', slug: 'pipeline-plot-10', parentId: embakasiId, county: 'Nairobi', subCounty: 'Embakasi South', lat: -1.3182, lon: 36.8945, aliases: ['Plot 10 Pipeline'] },
  { name: 'Pipeline Kware', slug: 'pipeline-kware', parentId: embakasiId, county: 'Nairobi', subCounty: 'Embakasi South', lat: -1.3208, lon: 36.8920, aliases: ['Kware Pipeline'] },
  { name: 'Pipeline Tumaini', slug: 'pipeline-tumaini', parentId: embakasiId, county: 'Nairobi', subCounty: 'Embakasi South', lat: -1.3155, lon: 36.8965, aliases: ['Tumaini Pipeline'] },

  // Langata / Karen / Rongai
  { name: 'Otiende Estate', slug: 'otiende-estate', parentId: langataId, county: 'Nairobi', subCounty: 'Langata', lat: -1.3278, lon: 36.7915, aliases: ['Otiende', 'Onyonka Otiende'] },
  { name: 'Ngei Estate', slug: 'ngei-estate', parentId: langataId, county: 'Nairobi', subCounty: 'Langata', lat: -1.3242, lon: 36.7955, aliases: ['Ngei Langata'] },
  { name: 'Rubia Estate', slug: 'rubia-estate', parentId: langataId, county: 'Nairobi', subCounty: 'Langata', lat: -1.3315, lon: 36.7885, aliases: ['Rubia Langata'] },
  { name: 'Tuala', slug: 'tuala-rongai', parentId: rongaiId, county: 'Kajiado', subCounty: 'Kajiado North', lat: -1.4165, lon: 36.7745, aliases: ['Tuala Rongai', 'Nazarene Tuala'] },
  { name: 'Gataka', slug: 'gataka-rongai', parentId: rongaiId, county: 'Kajiado', subCounty: 'Kajiado North', lat: -1.3845, lon: 36.7315, aliases: ['Gataka Rd Rongai'] },
  { name: 'Olekasasi', slug: 'olekasasi', parentId: rongaiId, county: 'Kajiado', subCounty: 'Kajiado North', lat: -1.4025, lon: 36.7645, aliases: ['Olekasasi Rongai'] },
  { name: 'Laiser Hill', slug: 'laiser-hill', parentId: rongaiId, county: 'Kajiado', subCounty: 'Kajiado North', lat: -1.3915, lon: 36.7485, aliases: ['Laiser Hill Rongai'] },

  // West / Ngong Rd / Waiyaki Way
  { name: 'Kabiria', slug: 'kabiria', parentId: dagorettiId, county: 'Nairobi', subCounty: 'Dagoretti South', lat: -1.2885, lon: 36.7265, aliases: ['Kabiria Waithaka'] },
  { name: 'Riruta Satellite', slug: 'riruta-satellite', parentId: dagorettiId, county: 'Nairobi', subCounty: 'Dagoretti South', lat: -1.2868, lon: 36.7365, aliases: ['Riruta', 'Satellite Dagoretti'] },
  { name: 'Uthiru 87', slug: 'uthiru-87', parentId: dagorettiId, county: 'Nairobi', subCounty: 'Kabete', lat: -1.2615, lon: 36.7165, aliases: ['87 Stage', 'Uthiru Stage 87'] },
  { name: 'Ndumbuini', slug: 'ndumbuini', parentId: dagorettiId, county: 'Nairobi', subCounty: 'Kabete', lat: -1.2585, lon: 36.7235, aliases: ['Ndumbuini Market'] },

  // Thika Rd / Kiambu Rd / Ruaka
  { name: 'Runda', slug: 'runda', parentId: nairobiId, county: 'Nairobi', subCounty: 'Westlands', lat: -1.2165, lon: 36.8145, aliases: ['Old Runda', 'New Runda', 'Runda Mimosa'] },
  { name: 'Fourways Junction', slug: 'fourways-junction', parentId: kiambuId, county: 'Kiambu', subCounty: 'Kiambu', lat: -1.2125, lon: 36.8355, aliases: ['Fourways Kiambu Rd'] },
  { name: 'Kiamumbi', slug: 'kiamumbi', parentId: kasaraniId, county: 'Kiambu', subCounty: 'Kiambu', lat: -1.1985, lon: 36.8765, aliases: ['Kiamumbi Kamiti Rd'] },
  { name: 'Marurui', slug: 'marurui', parentId: kasaraniId, county: 'Nairobi', subCounty: 'Roysambu', lat: -1.2175, lon: 36.8545, aliases: ['Marurui Thome'] },
  { name: 'Ndenderu', slug: 'ndenderu', parentId: ruakaId, county: 'Kiambu', subCounty: 'Kiambaa', lat: -1.1965, lon: 36.7685, aliases: ['Ndenderu Town', 'Ndenderu Limuru Rd'] },
  { name: 'Gacharage', slug: 'gacharage-ruaka', parentId: ruakaId, county: 'Kiambu', subCounty: 'Kiambaa', lat: -1.2045, lon: 36.7745, aliases: ['Gacharage Ruaka'] }
];

let addedData = 0;
for (const item of allMapZones) {
  const exists = rawLocs.some(l => (l.slug || '').toLowerCase() === item.slug || (l.name || '').toLowerCase() === item.name.toLowerCase());
  if (!exists) {
    const parent = rawLocs.find(p => p.id === item.parentId);
    const parentPath = parent ? (parent.fullPath || parent.name) : item.county;
    rawLocs.push({
      id: 'sub-' + item.slug,
      parentId: item.parentId,
      name: item.name,
      slug: item.slug,
      type: 'neighbourhood',
      county: item.county,
      subCounty: item.subCounty,
      ward: item.name,
      fullPath: `${parentPath} → ${item.name}`,
      aliases: item.aliases || [],
      isVerified: true,
      isActive: true,
      verificationSource: 'Google Maps Full Zone Sync',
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
  for (const item of allMapZones) {
    if (!master.some(m => (m.slug || '').toLowerCase() === item.slug || (m.name || '').toLowerCase() === item.name.toLowerCase())) {
      const parent = master.find(p => p.id === item.parentId);
      const parentPath = parent ? (parent.fullPath || parent.name) : item.county;
      master.push({
        id: 'sub-' + item.slug,
        parentId: item.parentId,
        name: item.name,
        slug: item.slug,
        type: 'neighbourhood',
        county: item.county,
        subCounty: item.subCounty,
        ward: item.name,
        fullPath: `${parentPath} → ${item.name}`,
        aliases: item.aliases || [],
        isVerified: true,
        isActive: true,
        verificationSource: 'Google Maps Full Zone Sync',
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

console.log(`✅ All map zones synced: +${addedData} in locations-data.json, +${addedMaster} in kenya-locations-master.json`);
