/**
 * Seed Hidden & Peri-Urban Kenyan Residential Areas, Trading Centres & Villages
 * Covers Rironi, Kamangu, Tilisi, Tigoni, Gikambura, Lusigetti, Ndenderu, Mai Mahiu, etc. across Kenya.
 */

const fs = require('fs');
const path = require('path');

const LOCATIONS_DATA_FILE = path.join(__dirname, '..', 'db', 'locations-data.json');
const MASTER_FILE = path.join(__dirname, '..', 'db', 'kenya-locations-master.json');

const rawLocs = JSON.parse(fs.readFileSync(LOCATIONS_DATA_FILE, 'utf8'));

const HIDDEN_AREAS = [
  // Kiambu / Limuru / Kikuyu / Kabete / Ruiru / Githunguri hidden residential areas
  { name: 'Rironi', county: 'Kiambu', subCounty: 'Limuru', type: 'town', lat: -1.1647, lon: 36.6436, aliases: ['Rironi Limuru', 'Rironi Shopping Centre', 'Rironi Junction'] },
  { name: 'Tilisi', county: 'Kiambu', subCounty: 'Limuru', type: 'estate', lat: -1.1583, lon: 36.6521, aliases: ['Tilisi Developments', 'Tilisi Limuru'] },
  { name: 'Tigoni', county: 'Kiambu', subCounty: 'Limuru', type: 'neighbourhood', lat: -1.1422, lon: 36.6914, aliases: ['Tigoni Limuru', 'Tigoni Tea Estates'] },
  { name: 'Kamangu', county: 'Kiambu', subCounty: 'Kikuyu', type: 'neighbourhood', lat: -1.2781, lon: 36.6258, aliases: ['Kamangu Kikuyu'] },
  { name: 'Gikambura', county: 'Kiambu', subCounty: 'Kikuyu', type: 'neighbourhood', lat: -1.2642, lon: 36.6419, aliases: ['Gikambura Kikuyu', 'Riu Nderi'] },
  { name: 'Lusigetti', county: 'Kiambu', subCounty: 'Kikuyu', type: 'neighbourhood', lat: -1.2894, lon: 36.6122, aliases: ['Lusigetti Kikuyu'] },
  { name: 'Nachu', county: 'Kiambu', subCounty: 'Kikuyu', type: 'village', lat: -1.3183, lon: 36.5653, aliases: ['Nachu Ward'] },
  { name: 'Muguga', county: 'Kiambu', subCounty: 'Kabete', type: 'neighbourhood', lat: -1.2194, lon: 36.6639, aliases: ['Muguga Green', 'KARI Muguga'] },
  { name: 'Kanjeru', county: 'Kiambu', subCounty: 'Kabete', type: 'neighbourhood', lat: -1.2442, lon: 36.6872, aliases: ['Kanjeru Kabete'] },
  { name: 'Mwimuto', county: 'Kiambu', subCounty: 'Kabete', type: 'neighbourhood', lat: -1.2244, lon: 36.7311, aliases: ['Mwimuto Wangige'] },
  { name: 'Muchatha', county: 'Kiambu', subCounty: 'Kiambaa', type: 'neighbourhood', lat: -1.1967, lon: 36.7525, aliases: ['Muchatha Banana'] },
  { name: 'Gachie', county: 'Kiambu', subCounty: 'Kiambaa', type: 'neighbourhood', lat: -1.2167, lon: 36.7500, aliases: ['Gachie Town', 'Gachie Riverside'] },
  { name: 'Kihara', county: 'Kiambu', subCounty: 'Kiambaa', type: 'neighbourhood', lat: -1.2094, lon: 36.7681, aliases: ['Kihara Gachie'] },
  { name: 'Cianda', county: 'Kiambu', subCounty: 'Kiambaa', type: 'neighbourhood', lat: -1.1683, lon: 36.7628, aliases: ['Cianda Ridge'] },
  { name: 'Ting\'ang\'a', county: 'Kiambu', subCounty: 'Kiambu Town', type: 'neighbourhood', lat: -1.1489, lon: 36.7981, aliases: ['Tinganga'] },
  { name: 'Ndumberi', county: 'Kiambu', subCounty: 'Kiambu Town', type: 'neighbourhood', lat: -1.1583, lon: 36.8194, aliases: ['Ndumberi Town'] },
  { name: 'Riabai', county: 'Kiambu', subCounty: 'Kiambu Town', type: 'neighbourhood', lat: -1.1617, lon: 36.8342, aliases: ['Riabai Kiambu'] },
  { name: 'Kirigiti', county: 'Kiambu', subCounty: 'Kiambu Town', type: 'neighbourhood', lat: -1.1742, lon: 36.8364, aliases: ['Kirigiti Stadium Area'] },
  { name: 'Mwihoko', county: 'Kiambu', subCounty: 'Ruiru', type: 'neighbourhood', lat: -1.1922, lon: 36.9358, aliases: ['Mwihoko Githurai'] },
  { name: 'Kamiti Corner', county: 'Kiambu', subCounty: 'Ruiru', type: 'neighbourhood', lat: -1.1753, lon: 36.8981, aliases: ['Kamiti'] },
  { name: 'Ndeiya', county: 'Kiambu', subCounty: 'Limuru', type: 'town', lat: -1.2192, lon: 36.5789, aliases: ['Ndeiya Limuru'] },
  { name: 'Kamirithu', county: 'Kiambu', subCounty: 'Limuru', type: 'neighbourhood', lat: -1.1233, lon: 36.6311, aliases: ['Kamirithu Limuru'] },
  { name: 'Ngecha', county: 'Kiambu', subCounty: 'Limuru', type: 'neighbourhood', lat: -1.1558, lon: 36.6889, aliases: ['Ngecha Limuru'] },
  { name: 'Bibirioni', county: 'Kiambu', subCounty: 'Limuru', type: 'neighbourhood', lat: -1.1067, lon: 36.6525, aliases: ['Bibirioni'] },
  { name: 'Kagwe', county: 'Kiambu', subCounty: 'Lari', type: 'town', lat: -0.9858, lon: 36.6881, aliases: ['Kagwe Lari'] },
  { name: 'Uplands', county: 'Kiambu', subCounty: 'Lari', type: 'town', lat: -1.0458, lon: 36.6631, aliases: ['Uplands Lari'] },
  { name: 'Kambaa', county: 'Kiambu', subCounty: 'Lari', type: 'town', lat: -1.0319, lon: 36.6975, aliases: ['Kambaa'] },
  { name: 'Kimende', county: 'Kiambu', subCounty: 'Lari', type: 'town', lat: -1.0156, lon: 36.6431, aliases: ['Kimende Escarpment'] },
  { name: 'Kirenga', county: 'Kiambu', subCounty: 'Lari', type: 'neighbourhood', lat: -1.0375, lon: 36.6319, aliases: ['Kirenga'] },

  // Nairobi Hidden / Micro Residential Pockets
  { name: 'Marurui', county: 'Nairobi', subCounty: 'Roysambu', type: 'neighbourhood', lat: -1.2153, lon: 36.8542, aliases: ['Marurui Thome', 'Thome Marurui'] },
  { name: 'Thome', county: 'Nairobi', subCounty: 'Roysambu', type: 'estate', lat: -1.2219, lon: 36.8639, aliases: ['Thome Estate', 'Thome 1', 'Thome 2'] },
  { name: 'Mirema', county: 'Nairobi', subCounty: 'Roysambu', type: 'neighbourhood', lat: -1.2094, lon: 36.8831, aliases: ['Mirema Drive', 'Mirema Springs'] },
  { name: 'Kiamumbi', county: 'Nairobi', subCounty: 'Roysambu', type: 'estate', lat: -1.1869, lon: 36.8903, aliases: ['Kiamumbi Estate'] },
  { name: 'Mutuini', county: 'Nairobi', subCounty: 'Dagoretti South', type: 'neighbourhood', lat: -1.3092, lon: 36.7042, aliases: ['Mutuini Dagoretti'] },
  { name: 'Uthiru', county: 'Nairobi', subCounty: 'Dagoretti North', type: 'neighbourhood', lat: -1.2586, lon: 36.7161, aliases: ['Uthiru 87', 'Uthiru Shopping Centre'] },
  { name: 'Kabiria', county: 'Nairobi', subCounty: 'Dagoretti South', type: 'neighbourhood', lat: -1.2889, lon: 36.7278, aliases: ['Kabiria Rd'] },
  { name: 'Ngando', county: 'Nairobi', subCounty: 'Dagoretti South', type: 'neighbourhood', lat: -1.3017, lon: 36.7531, aliases: ['Ngando Lenana'] },
  { name: 'Githogoro', county: 'Nairobi', subCounty: 'Westlands', type: 'neighbourhood', lat: -1.2194, lon: 36.8014, aliases: ['Githogoro Runda'] },
  { name: 'Kitisuru', county: 'Nairobi', subCounty: 'Westlands', type: 'estate', lat: -1.2392, lon: 36.7747, aliases: ['Old Kitisuru', 'New Kitisuru'] },
  { name: 'Kangemi', county: 'Nairobi', subCounty: 'Westlands', type: 'neighbourhood', lat: -1.2647, lon: 36.7469, aliases: ['Kangemi Market', 'Waruku'] },
  { name: 'Waruku', county: 'Nairobi', subCounty: 'Westlands', type: 'neighbourhood', lat: -1.2625, lon: 36.7564, aliases: ['Waruku Kangemi'] },
  { name: 'Kware', county: 'Nairobi', subCounty: 'Embakasi South', type: 'neighbourhood', lat: -1.3211, lon: 36.8981, aliases: ['Kware Pipeline'] },
  { name: 'Kwa Reuben', county: 'Nairobi', subCounty: 'Embakasi South', type: 'neighbourhood', lat: -1.3125, lon: 36.8742, aliases: ['Mukuru Kwa Reuben'] },
  { name: 'Kwa Njenga', county: 'Nairobi', subCounty: 'Embakasi South', type: 'neighbourhood', lat: -1.3189, lon: 36.8836, aliases: ['Mukuru Kwa Njenga'] },

  // Kajiado / Machakos Peri-Urban
  { name: 'Corner Baridi', county: 'Kajiado', subCounty: 'Kajiado North', type: 'neighbourhood', lat: -1.4342, lon: 36.6522, aliases: ['Kona Baridi'] },
  { name: 'Olekasasi', county: 'Kajiado', subCounty: 'Kajiado North', type: 'neighbourhood', lat: -1.3989, lon: 36.7719, aliases: ['Olekasasi Rongai'] },
  { name: 'Gataka', county: 'Kajiado', subCounty: 'Kajiado North', type: 'neighbourhood', lat: -1.3758, lon: 36.7322, aliases: ['Gataka Rongai'] },
  { name: 'Kipeto', county: 'Kajiado', subCounty: 'Kajiado West', type: 'village', lat: -1.5292, lon: 36.6881, aliases: ['Kipeto'] },
  { name: 'Joska', county: 'Machakos', subCounty: 'Kangundo', type: 'town', lat: -1.2781, lon: 37.0942, aliases: ['Joska Kangundo Rd'] },
  { name: 'Malaa', county: 'Machakos', subCounty: 'Kangundo', type: 'town', lat: -1.2764, lon: 37.1631, aliases: ['Malaa Town'] },
  { name: 'Kamulu', county: 'Nairobi', subCounty: 'Kasaran', type: 'town', lat: -1.2789, lon: 37.0542, aliases: ['Kamulu Kangundo Rd'] },
  { name: 'Katani', county: 'Machakos', subCounty: 'Mavoko', type: 'neighbourhood', lat: -1.3711, lon: 36.9689, aliases: ['Katani Syokimau'] },
  { name: 'Lukenya', county: 'Machakos', subCounty: 'Mavoko', type: 'neighbourhood', lat: -1.4647, lon: 37.0542, aliases: ['Lukenya Hills'] },
  { name: 'Kinanie', county: 'Machakos', subCounty: 'Mavoko', type: 'town', lat: -1.4189, lon: 37.0819, aliases: ['Kinanie Athi River'] },

  // Rift Valley / Nakuru / Naivasha / Eldoret Peri-Urban
  { name: 'Mai Mahiu', county: 'Nakuru', subCounty: 'Naivasha', type: 'town', lat: -0.9889, lon: 36.5889, aliases: ['Maai Mahiu'] },
  { name: 'Kinungi', county: 'Nakuru', subCounty: 'Naivasha', type: 'town', lat: -0.7853, lon: 36.4942, aliases: ['Kinungi Naivasha'] },
  { name: 'Karagita', county: 'Nakuru', subCounty: 'Naivasha', type: 'neighbourhood', lat: -0.7519, lon: 36.4439, aliases: ['Karagita Naivasha'] },
  { name: 'Kihoto', county: 'Nakuru', subCounty: 'Naivasha', type: 'neighbourhood', lat: -0.7222, lon: 36.4258, aliases: ['Kihoto Naivasha'] },
  { name: 'Salgaa', county: 'Nakuru', subCounty: 'Rongai', type: 'town', lat: -0.2008, lon: 35.8403, aliases: ['Salgaa Town'] },
  { name: 'Pipeline Nakuru', county: 'Nakuru', subCounty: 'Nakuru Town East', type: 'neighbourhood', lat: -0.3208, lon: 36.1353, aliases: ['Pipeline Nakuru'] },
  { name: 'Freehold', county: 'Nakuru', subCounty: 'Nakuru Town East', type: 'neighbourhood', lat: -0.2894, lon: 36.0792, aliases: ['Freehold Nakuru'] },
  { name: 'Barnabas', county: 'Nakuru', subCounty: 'Nakuru Town East', type: 'neighbourhood', lat: -0.3042, lon: 36.1158, aliases: ['Barnabas Nakuru'] },
  { name: 'Maili Nne', county: 'Uasin Gishu', subCounty: 'Soy', type: 'neighbourhood', lat: 0.5467, lon: 35.2428, aliases: ['Maili Nne Eldoret'] },
  { name: 'Cheptiret', county: 'Uasin Gishu', subCounty: 'Kesses', type: 'town', lat: 0.4192, lon: 35.3319, aliases: ['Cheptiret Eldoret'] },
  { name: 'Kapsaret', county: 'Uasin Gishu', subCounty: 'Kapseret', type: 'town', lat: 0.4572, lon: 35.2392, aliases: ['Kapseret'] },

  // Coast / Kilifi / Kwale Hidden Areas
  { name: 'Vipingo', county: 'Kilifi', subCounty: 'Kilifi South', type: 'town', lat: -3.8167, lon: 39.8000, aliases: ['Vipingo Ridge'] },
  { name: 'Kikambala', county: 'Kilifi', subCounty: 'Kilifi South', type: 'neighbourhood', lat: -3.8961, lon: 39.7719, aliases: ['Kikambala'] },
  { name: 'Takaungu', county: 'Kilifi', subCounty: 'Kilifi North', type: 'village', lat: -3.6833, lon: 39.8500, aliases: ['Takaungu Creek'] },
  { name: 'Tiwi', county: 'Kwale', subCounty: 'Matuga', type: 'neighbourhood', lat: -4.2361, lon: 39.5931, aliases: ['Tiwi Beach'] },
  { name: 'Kombani', county: 'Kwale', subCounty: 'Matuga', type: 'town', lat: -4.2058, lon: 39.5581, aliases: ['Kombani Junction'] },
  { name: 'Mazeras', county: 'Kilifi', subCounty: 'Rabai', type: 'town', lat: -3.9681, lon: 39.5525, aliases: ['Mazeras Mombasa Rd'] },

  // Central / Mt Kenya Hidden Areas
  { name: 'Kenol', county: 'Murang\'a', subCounty: 'Maragua', type: 'town', lat: -0.9419, lon: 37.1258, aliases: ['Kenol Town', 'Kenol Makuyu'] },
  { name: 'Kabati', county: 'Murang\'a', subCounty: 'Kandara', type: 'town', lat: -0.9781, lon: 37.1089, aliases: ['Kabati Kenol'] },
  { name: 'Sagana', county: 'Kirinyaga', subCounty: 'Kirinyaga West', type: 'town', lat: -0.6667, lon: 37.2000, aliases: ['Sagana Town'] },
  { name: 'Kagio', county: 'Kirinyaga', subCounty: 'Ndia', type: 'town', lat: -0.6167, lon: 37.2500, aliases: ['Kagio Town'] },
  { name: 'Kutus', county: 'Kirinyaga', subCounty: 'Kirinyaga Central', type: 'town', lat: -0.5667, lon: 37.3167, aliases: ['Kutus Town'] },
  { name: 'Naro Moru', county: 'Nyeri', subCounty: 'Kieni East', type: 'town', lat: -0.1667, lon: 37.0167, aliases: ['Naromoru'] },
  { name: 'Mweiga', county: 'Nyeri', subCounty: 'Kieni West', type: 'town', lat: -0.3333, lon: 36.9167, aliases: ['Mweiga Nyeri'] },
  { name: 'Chaka', county: 'Nyeri', subCounty: 'Kieni East', type: 'town', lat: -0.2667, lon: 37.0167, aliases: ['Chaka Town'] }
];

let addedCount = 0;
for (const item of HIDDEN_AREAS) {
  const exists = rawLocs.some(l => (l.name || '').toLowerCase() === item.name.toLowerCase());
  if (!exists) {
    const slug = `${item.county}-${item.name}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    rawLocs.push({
      id: 'ke-hidden-' + slug,
      parentId: null,
      name: item.name,
      slug,
      type: item.type || 'neighbourhood',
      county: item.county,
      subCounty: item.subCounty,
      ward: null,
      fullPath: [item.county, item.subCounty, item.name].filter(Boolean).join(' → '),
      aliases: item.aliases || [],
      isVerified: true,
      isActive: true,
      verificationSource: 'Kenya National Gazetteer & Map Survey',
      latitude: item.lat,
      longitude: item.lon,
      sortOrder: 50,
      propertyCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    addedCount++;
  }
}

fs.writeFileSync(LOCATIONS_DATA_FILE, JSON.stringify(rawLocs, null, 2), 'utf8');

if (fs.existsSync(MASTER_FILE)) {
  const master = JSON.parse(fs.readFileSync(MASTER_FILE, 'utf8'));
  const existingIds = new Set(master.map(m => m.id));
  for (const loc of rawLocs) {
    if (!existingIds.has(loc.id)) {
      master.push(loc);
      existingIds.add(loc.id);
    }
  }
  fs.writeFileSync(MASTER_FILE, JSON.stringify(master, null, 2), 'utf8');
}

console.log(`✅ Successfully seeded ${addedCount} hidden & peri-urban Kenyan residential areas (including Rironi, Tilisi, Tigoni, Kamangu, etc.). Total active locations: ${rawLocs.length}`);
