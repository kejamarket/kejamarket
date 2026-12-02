/**
 * KejaMarket Desktop Detail Modal - PWA Parity
 * v116 - Renders the full PWA-style property detail inside the desktop modal
 */
(function(global) {
  'use strict';

  function fmt(n) {
    return Number(n || 0).toLocaleString();
  }

  function getBadge(p) {
    var c = (p.category || '').toLowerCase();
    var t = (p.title || '').toLowerCase();
    var beds = Number(p.bedrooms || 1);
    if (c.includes('single') || t.includes('single room')) return {label:'Single Room', icon:'fa-door-open', color:'#0284c7'};
    if (c.includes('double') || t.includes('double room')) return {label:'Double Room', icon:'fa-person-booth', color:'#ea580c'};
    if (c.includes('bedsit') || t.includes('bedsit')) return {label:'Bedsitter', icon:'fa-bed', color:'#10b981'};
    if (c.includes('studio') || t.includes('studio')) return {label:'Studio', icon:'fa-couch', color:'#06b6d4'};
    if (beds === 1 || c.includes('1 bed') || t.includes('1 bed')) return {label:'1 Bedroom', icon:'fa-door-open', color:'#059669'};
    if (beds === 2 || c.includes('2 bed') || t.includes('2 bed')) return {label:'2 Bedrooms', icon:'fa-door-closed', color:'#ef4444'};
    if (beds === 3 || c.includes('3 bed') || t.includes('3 bed')) return {label:'3 Bedrooms', icon:'fa-home', color:'#2563eb'};
    if (beds >= 4 || c.includes('4 bed') || t.includes('4 bed')) return {label:'4+ Bedrooms', icon:'fa-star', color:'#6366f1'};
    if (c.includes('maisonette') || t.includes('maisonette')) return {label:'Maisonette', icon:'fa-building', color:'#db2777'};
    if (c.includes('villa') || t.includes('villa')) return {label:'Villa', icon:'fa-tree', color:'#006818'};
    if (c.includes('bnb') || c.includes('airbnb') || p.isBnb) return {label:'BnB / Stay', icon:'fa-umbrella-beach', color:'#8b5cf6'};
    if (c.includes('commercial') || t.includes('shop') || t.includes('office')) return {label:'Commercial', icon:'fa-store', color:'#475569'};
    if (c.includes('land') || c.includes('plot')) return {label:'Land & Plots', icon:'fa-map-marked-alt', color:'#854d0e'};
    return {label:'Apartment', icon:'fa-city', color:'#ec4899'};
  }

  function e(str) {
    // HTML-encode for attributes
    return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  global.KMDeskDetail = {
    _map: null,

    build: function(p, coords, propsArr, openChatFn, requestViewingFn) {
      var isBnb = p.isBnb || (p.category||'').includes('BnB') || p.rentPeriod === 'night';
      var landlordName = (p.landlord && p.landlord.name) || p.landlordName || p.owner_name || 'Verified Landlord';
      var landlordInitials = landlordName.split(' ').map(function(n){return n.charAt(0);}).filter(Boolean).slice(0,2).join('').toUpperCase() || 'VL';
      var phone = (p.landlord && p.landlord.phone) || p.phone || p.contactPhone || '+254112377651';
      var wa = (p.landlord && p.landlord.whatsapp) || p.whatsapp || phone;
      var cleanWa = wa.replace(/[^0-9]/g, '');
      var period = p.rentPeriod || (isBnb ? 'night' : 'mo');
      var rent = Number(p.rentKes || p.price || 0);
      var deposit = Number(p.depositKes || p.deposit || rent);
      var totalMoveIn = isBnb ? rent : (rent + deposit);
      var badge = getBadge(p);
      var areaStr = p.estateSuburb || p.county || 'Nairobi';

      var media = (p.media && p.media.length) ? p.media : [{url: p.thumbnail || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=900&q=80', caption: p.title}];

      var depositLabel = p.depositKes ? ('KSh ' + fmt(p.depositKes)) : '1 Month';
      var depositStr = isBnb ? 'KSh 0 (No Deposit)' : 'KSh ' + fmt(deposit);
      var sizeStr = (p.sizeSqft || p.sizeSqm || 25) + ' sqm';
      var waterStr = p.waterSupplyType || 'Borehole';
      var elecStr = p.electricityMeterType || 'Tokens';
      var descStr = e(p.description || 'Spacious, well-ventilated property in a secure gated estate. Includes token electricity meter, ample parking, borehole water backup, and perimeter electric fence.');
      var schedText = isBnb ? 'Free to request &middot; 60s Host SLA &middot; Daily &amp; Hourly Bookings'
        : 'Free to request &middot; 60s Caretaker SLA &middot; 100% Free Viewing Request &middot; Instant Confirmation';

      // WhatsApp text
      var waText = 'Hi ' + landlordName + ', I saw your ' + p.title + ' in ' + (p.estateSuburb || 'Nairobi') + ' (KSh ' + fmt(rent) + ') on KejaMarket. Is it available for viewing?';
      var waLink = 'https://wa.me/' + cleanWa + '?text=' + encodeURIComponent(waText);
      var gMapsLink = 'https://www.google.com/maps/dir/?api=1&destination=' + coords.lat + ',' + coords.lng;

      // Amenity chips
      var am = p.amenities || {};
      var chips = [];
      if (am.hasInternet || isBnb) chips.push('<span class="km-amenity-chip"><i class="fas fa-wifi"></i> WiFi Ready</span>');
      if (am.hasParking) chips.push('<span class="km-amenity-chip"><i class="fas fa-parking"></i> Dedicated Parking</span>');
      if (am.hasCctv) chips.push('<span class="km-amenity-chip"><i class="fas fa-video"></i> CCTV &amp; Guards</span>');
      if (am.hasBalcony) chips.push('<span class="km-amenity-chip"><i class="fas fa-seedling"></i> Private Balcony</span>');
      if (am.isMasterEnsuite) chips.push('<span class="km-amenity-chip"><i class="fas fa-bath"></i> Ensuite</span>');
      if (am.hasGym) chips.push('<span class="km-amenity-chip"><i class="fas fa-dumbbell"></i> Gym</span>');
      if (am.hasSwimmingPool) chips.push('<span class="km-amenity-chip"><i class="fas fa-swimming-pool"></i> Pool</span>');
      chips.push('<span class="km-amenity-chip"><i class="fas fa-tint"></i> Borehole Water 24/7</span>');
      chips.push('<span class="km-amenity-chip"><i class="fas fa-door-closed"></i> Gated Community</span>');

      // Similar listings (use data-id, wire clicks after render)
      var similar = (propsArr || []).filter(function(x){return x.id !== p.id && (x.estateSuburb === p.estateSuburb || x.category === p.category);}).slice(0,4);
      if (!similar.length) similar = (propsArr || []).filter(function(x){return x.id !== p.id;}).slice(0,4);
      var simHtml = similar.map(function(rel) {
        var thumb = (rel.media && rel.media[0] && rel.media[0].url) || rel.thumbnail || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=400&q=80';
        var price2 = Number(rel.rentKes || rel.price || 0);
        return [
          '<div class="km-similar-card" data-propid="', e(rel.id), '" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;cursor:pointer;">',
          '<img src="', e(thumb), '" alt="', e(rel.title), '" style="width:100%;height:100px;object-fit:cover;">',
          '<div style="padding:8px;">',
          '<div style="font-size:0.9rem;font-weight:800;color:#006818;">KSh ', fmt(price2), '/mo</div>',
          '<div style="font-size:0.8rem;font-weight:700;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">', e(rel.title), '</div>',
          '<div style="font-size:0.72rem;color:#64748b;"><i class="fas fa-map-marker-alt"></i> ', e(rel.estateSuburb || rel.county || 'Nairobi'), '</div>',
          '</div></div>'
        ].join('');
      }).join('');

      // Thumbnail strip (use data-url, data-idx, wire clicks after render)
      var thumbsHtml = media.map(function(m, idx) {
        return '<img src="' + e(m.url) + '" class="km-detail-thumb ' + (idx===0?'active':'') + '" data-url="' + e(m.url) + '" data-idx="' + (idx+1) + '" data-total="' + media.length + '">';
      }).join('');

      var html = [
        '<div class="km-detail-screen km-desk-detail-screen">',

        // CAROUSEL
        '<div class="km-detail-carousel" id="km-desk-carousel-box" style="position:relative;overflow:hidden;border-radius:12px 12px 0 0;max-height:340px;user-select:none;">',
        '<img id="km-desk-hero-img" src="', e(media[0].url), '" alt="', e(p.title), '" draggable="false" style="width:100%;height:340px;object-fit:cover;display:block;transition:opacity 0.2s ease;">',
        '<span style="position:absolute;top:12px;left:12px;z-index:4;background:', badge.color, ';color:#fff;font-weight:800;font-size:11px;padding:4px 10px;border-radius:6px;box-shadow:0 2px 6px rgba(0,0,0,0.3);display:inline-flex;align-items:center;gap:5px;"><i class="fas ', badge.icon, '"></i> ', badge.label, '</span>',
        '<div style="position:absolute;top:12px;right:12px;z-index:4;background:rgba(0,0,0,0.65);color:#fff;border-radius:20px;padding:4px 10px;font-size:12px;font-weight:700;display:flex;align-items:center;gap:5px;"><i class="fas fa-camera"></i> <span id="km-desk-photo-cur">1</span> / ', media.length, '</div>',
        media.length > 1 ? '<button type="button" id="km-desk-prev-btn" aria-label="Previous photo" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);z-index:5;width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,0.35);background:rgba(15,23,42,0.65);backdrop-filter:blur(4px);color:#fff;font-size:15px;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.28);"><i class="fas fa-chevron-left"></i></button>' : '',
        media.length > 1 ? '<button type="button" id="km-desk-next-btn" aria-label="Next photo" style="position:absolute;right:12px;top:50%;transform:translateY(-50%);z-index:5;width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,0.35);background:rgba(15,23,42,0.65);backdrop-filter:blur(4px);color:#fff;font-size:15px;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.28);"><i class="fas fa-chevron-right"></i></button>' : '',
        '</div>',

        // THUMBNAILS
        '<div class="km-detail-thumbs" id="km-desk-thumbs-strip" style="display:flex;gap:6px;padding:8px 0 4px;overflow-x:auto;">', thumbsHtml, '</div>',

        // CONTENT
        '<div class="km-detail-content" style="padding:14px 16px 100px;">',

        // Price row
        '<div class="km-detail-price-row">',
        '<div class="km-detail-price">KSh ', fmt(rent), '<span style="font-size:13px;font-weight:600;color:#64748b;">/', period, '</span></div>',
        '<span style="background:', badge.color, ';color:#fff;font-weight:800;font-size:11.5px;padding:3px 10px;border-radius:12px;display:inline-flex;align-items:center;gap:5px;"><i class="fas ', badge.icon, '"></i> ', badge.label, '</span>',
        '</div>',

        '<h1 class="km-detail-title" style="font-size:1.15rem;font-weight:900;color:#0f172a;margin:6px 0 4px;">', e(p.title), '</h1>',
        '<div class="km-detail-location" style="font-size:13px;color:#334155;margin-bottom:12px;"><i class="fas fa-map-marker-alt" style="color:#006818;"></i> ', e(areaStr), ' &bull; 100% Verified Location</div>',

        // VIEWING SCHEDULE BANNER
        '<div style="background:#f0fdf4;border:1.5px solid #86efac;border-radius:12px;padding:12px 14px;margin-bottom:12px;">',
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">',
        '<div><div style="font-size:11px;font-weight:800;color:#166534;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:4px;"><span style="background:#006818;color:#fff;padding:2px 7px;border-radius:4px;font-size:9.5px;">VERIFIED VIEWING</span> Schedule an In-Person Viewing</div>',
        '<div style="font-size:11px;color:#166534;">', schedText, '</div></div>',
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">',
        '<button type="button" class="km-desk-walkin-btn" style="background:#006818;color:#fff;border:none;border-radius:8px;padding:8px 14px;font-size:12px;font-weight:800;cursor:pointer;display:flex;align-items:center;gap:5px;"><i class="fas fa-walking"></i> Walk-In</button>',
        '<button type="button" class="km-desk-video-btn" style="background:#25D366;color:#fff;border:none;border-radius:8px;padding:8px 14px;font-size:12px;font-weight:800;cursor:pointer;display:flex;align-items:center;gap:5px;"><i class="fas fa-video"></i> Video Tour</button>',
        '</div></div></div>',

        // KEJAMARKET 2-LEVEL VERIFICATION & PROPERTY PASSPORT
        '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:12px;padding:12px 14px;margin-bottom:14px;">',
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;flex-wrap:wrap;">',
        '<div style="font-size:12.5px;font-weight:800;color:#0f172a;display:flex;align-items:center;gap:6px;"><i class="fas fa-passport" style="color:#006818;"></i> KejaMarket Property Passport</div>',
        '<span style="background:', ((Date.now() - new Date(p.availabilityCheckedAt || p.verifiedAt || p.updatedAt || p.createdAt || Date.now()).getTime()) <= 7*86400000 ? '#dcfce7' : '#fef3c7'), ';color:', ((Date.now() - new Date(p.availabilityCheckedAt || p.verifiedAt || p.updatedAt || p.createdAt || Date.now()).getTime()) <= 7*86400000 ? '#166534' : '#92400e'), ';font-size:10.5px;font-weight:800;padding:3px 9px;border-radius:999px;"><i class="fas fa-clock"></i> ', ((Date.now() - new Date(p.availabilityCheckedAt || p.verifiedAt || p.updatedAt || p.createdAt || Date.now()).getTime()) <= 7*86400000 ? 'Availability Confirmed (' + new Date(p.availabilityCheckedAt || p.verifiedAt || p.updatedAt || p.createdAt || Date.now()).toLocaleDateString() + ')' : '7-Day Reconfirmation Due'), '</span>',
        '</div>',
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:11.5px;">',
        '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:8px 10px;"><strong style="color:#006818;">Level 1: Advertiser</strong><div style="color:#475569;margin-top:2px;">Phone &amp; Identity Checked (Free)</div></div>',
        '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:8px 10px;"><strong style="color:#006818;">Level 2: Property</strong><div style="color:#475569;margin-top:2px;">Location, Rep &amp; Photos Audited</div></div>',
        '</div>',
        '<div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#64748b;">',
        '<span>7-day vacancy verification cycle active</span>',
        '<button type="button" onclick="window.KejaModules ? KejaModules.reportOccupied(\'', e(p.id), '\') : (window.app && app.showToast && app.showToast(\'Reported occupied.\', \'info\'))" style="background:none;border:none;color:#dc2626;font-weight:700;cursor:pointer;padding:0;font-size:11px;"><i class="fas fa-flag"></i> Report Occupied</button>',
        '</div></div>',

        // ZERO FEE CARD
        '<div class="km-zero-viewing-fee-card">',
        '<div class="km-zero-fee-icon"><i class="fas fa-shield-alt"></i></div>',
        '<div class="km-zero-fee-content"><div class="km-zero-fee-title"><i class="fas fa-check-circle" style="color:#006818;"></i> 100% Free Viewings Guaranteed</div>',
        '<div class="km-zero-fee-sub">KejaMarket strictly bans all viewing fees. Never send money to an agent or broker just to view this house.</div>',
        '<div style="font-size:10.5px;color:#166534;margin-top:4px;font-weight:700;"><i class="fas fa-check-double" style="color:#006818;"></i> Physical Inspection Verified &bull; Tap Water Pressure &amp; Token Meter Tested</div>',
        '</div></div>',

        // 6-CARD SPECS
        '<div class="km-specs-grid">',
        '<div class="km-spec-card"><div class="km-spec-card-icon"><i class="fas fa-bed"></i></div><div class="km-spec-card-value">', (p.bedrooms||1), ' Bed</div><div class="km-spec-card-label">Bedrooms</div></div>',
        '<div class="km-spec-card"><div class="km-spec-card-icon"><i class="fas fa-bath"></i></div><div class="km-spec-card-value">', (p.bathrooms||1), ' Bath</div><div class="km-spec-card-label">Bathrooms</div></div>',
        '<div class="km-spec-card"><div class="km-spec-card-icon"><i class="fas fa-ruler-combined"></i></div><div class="km-spec-card-value">', sizeStr, '</div><div class="km-spec-card-label">Floor Area</div></div>',
        '<div class="km-spec-card"><div class="km-spec-card-icon"><i class="fas fa-money-bill-wave"></i></div><div class="km-spec-card-value">', depositLabel, '</div><div class="km-spec-card-label">Deposit</div></div>',
        '<div class="km-spec-card"><div class="km-spec-card-icon"><i class="fas fa-tint"></i></div><div class="km-spec-card-value">', e(waterStr), '</div><div class="km-spec-card-label">Water Supply</div></div>',
        '<div class="km-spec-card"><div class="km-spec-card-icon"><i class="fas fa-bolt"></i></div><div class="km-spec-card-value">', e(elecStr), '</div><div class="km-spec-card-label">Electricity</div></div>',
        '</div>',

        // MOVE-IN BREAKDOWN (True Cost: One-Time vs Recurring)
        '<div class="km-move-in-breakdown-card">',
        '<div class="km-breakdown-header"><h4><i class="fas fa-calculator" style="color:#006818;"></i> KejaMarket True Cost</h4><span class="km-breakdown-badge">No Hidden Fees</span></div>',
        '<div class="km-breakdown-rows">',
        '<div class="km-breakdown-row"><span>1st Month Rent <small style="color:#64748b;">(Recurring)</small></span><strong>KSh ', fmt(rent), '</strong></div>',
        '<div class="km-breakdown-row"><span>Security Deposit <small style="color:#64748b;">(One-Time, Refundable)</small></span><strong>', depositStr, '</strong></div>',
        '<div class="km-breakdown-row"><span>Agency / Viewing Fee <small style="color:#64748b;">(One-Time)</small></span><span class="km-row-highlight">KSh 0</span></div>',
        '<div class="km-breakdown-row"><span>Water Connection / Meter</span><span class="km-row-highlight">', e(p.waterConnectionFee ? 'KSh ' + fmt(p.waterConnectionFee) + ' (One-Time)' : 'Metered / KSh 0'), '</span></div>',
        '<div class="km-breakdown-row"><span>Service Charge <small style="color:#64748b;">(Recurring)</small></span><span class="km-row-highlight">', e(p.serviceCharge ? 'KSh ' + fmt(p.serviceCharge) + '/mo' : 'Included'), '</span></div>',
        '<div class="km-breakdown-row"><span>Parking &amp; Pet Policy</span><span style="color:#334155;font-weight:600;font-size:11.5px;">', e(p.parkingNote || 'Confirm slot at viewing'), ' &bull; ', e(p.petPolicy || 'Ask caretaker'), '</span></div>',
        '<div class="km-breakdown-divider"></div>',
        '<div class="km-breakdown-row km-breakdown-total"><span>Estimated Move-In Total</span><span class="km-total-amount">KSh ', fmt(totalMoveIn + Number(p.waterConnectionFee || 0)), '</span></div>',
        '<div style="font-size:10.5px;color:#64748b;margin-top:6px;"><i class="fas fa-info-circle"></i> Refund terms: Deposit refundable upon handover inspection minus unpaid utility bills.</div>',
        '</div></div>',

        // UTILITIES CHECKLIST
        '<div class="km-utility-card">',
        '<h4><i class="fas fa-check-double" style="color:#006818;"></i> Verified Living Quality &amp; Utilities</h4>',
        '<div class="km-utility-grid">',
        '<div class="km-util-item"><i class="fas fa-tint" style="color:#0284c7;"></i> <div><strong>24/7 Water Supply</strong><span>Borehole + Council backup</span></div></div>',
        '<div class="km-util-item"><i class="fas fa-bolt" style="color:#f59e0b;"></i> <div><strong>Private KPLC Token</strong><span>Direct paybill, private meter</span></div></div>',
        '<div class="km-util-item"><i class="fas fa-wifi" style="color:#8b5cf6;"></i> <div><strong>High-Speed Fibre</strong><span>Safaricom &amp; Faiba ready</span></div></div>',
        '<div class="km-util-item"><i class="fas fa-car" style="color:#10b981;"></i> <div><strong>Secure Parking</strong><span>Free dedicated slot inside gate</span></div></div>',
        '<div class="km-util-item"><i class="fas fa-shield-alt" style="color:#006818;"></i> <div><strong>Estate Security</strong><span>CCTV + Electric perimeter</span></div></div>',
        '<div class="km-util-item"><i class="fas fa-trash-alt" style="color:#64748b;"></i> <div><strong>Garbage Collection</strong><span>Included in service charge</span></div></div>',
        '</div></div>',

        // AMENITIES
        '<div class="km-amenities-section"><h4>Features &amp; Amenities</h4><div class="km-amenities-chips-wrap">', chips.join(''), '</div></div>',

        // DESCRIPTION
        '<div class="km-detail-description"><h4>Description</h4><p>', descStr, '</p></div>',

        // MAP
        '<div class="km-detail-map-box">',
        '<div class="km-detail-map-header">',
        '<div><div class="km-map-title"><i class="fas fa-map-marked-alt" style="color:#006818;"></i> Location &amp; Neighborhood Map</div>',
        '<div class="km-map-sub">', e(areaStr), ' &bull; Verified Direct Location</div></div>',
        '<a href="', gMapsLink, '" target="_blank" rel="noopener noreferrer" class="km-map-dir-btn"><i class="fas fa-directions"></i> Directions</a>',
        '</div>',
        '<div id="km-desk-detail-map" style="height:220px;border-radius:10px;overflow:hidden;"></div>',
        '<div style="color:#006818;font-weight:700;font-size:11.5px;display:flex;align-items:center;gap:6px;margin-top:6px;"><i class="fas fa-check-circle" style="color:#006818;"></i> 100% Verified Location &amp; Direct Directions</div>',
        '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">',
        '<button type="button" onclick="window.KejaNeighbourhood && KejaNeighbourhood.open(\'', e(areaStr.replace(/'/g, '')), '\')" style="flex:1;min-width:140px;background:#f0fdf4;color:#065f46;border:1px solid #86efac;border-radius:8px;padding:8px 10px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;"><i class="fas fa-city"></i> ', e(areaStr), ' Guide</button>',
        '<button type="button" onclick="window.KejaModules && KejaModules.openPriceIntelligence(\'', e(areaStr.replace(/'/g, '')), '\')" style="flex:1;min-width:140px;background:#fefce8;color:#854d0e;border:1px solid #fde047;border-radius:8px;padding:8px 10px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;"><i class="fas fa-chart-line"></i> Rent Watch</button>',
        '<button type="button" onclick="window.KejaMoveIn && KejaMoveIn.open(\'', e(p.id), '\')" style="flex:1;min-width:140px;background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe;border-radius:8px;padding:8px 10px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;"><i class="fas fa-truck-moving"></i> Move-In Journey</button>',
        '<button type="button" onclick="window.KejaModules && KejaModules.openTenantPassport()" style="flex:1;min-width:140px;background:#f8fafc;color:#0f172a;border:1px solid #cbd5e1;border-radius:8px;padding:8px 10px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;"><i class="fas fa-id-card"></i> Tenant Passport</button>',
        '</div>',
        '</div>',

        // LANDLORD CARD (WhatsApp Live Presence + Jiji Clarity + KejaMarket Hub)
        '<div class="km-landlord-card" style="display:block !important;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:18px;box-shadow:0 2px 12px rgba(15,23,42,0.05);margin-bottom:16px;">',
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding-bottom:14px;border-bottom:1px solid #f1f5f9;">',
        '<div style="display:flex;align-items:center;gap:12px;min-width:0;">',
        '<div class="km-landlord-avatar" style="position:relative;width:50px;height:50px;border-radius:50%;background:linear-gradient(135deg,#075e54,#128c7e);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:17px;flex-shrink:0;box-shadow:0 2px 8px rgba(7,94,84,0.25);">', landlordInitials,
        '<span style="position:absolute;bottom:1px;right:1px;width:13px;height:13px;border-radius:50%;background:#25d366;border:2.5px solid #fff;display:block;"></span></div>',
        '<div style="min-width:0;">',
        '<div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">',
        '<span class="km-landlord-name" style="font-weight:800;font-size:15.5px;color:#0f172a;">', e(landlordName), '</span>',
        '<span style="background:#dcfce7;color:#15803d;font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;display:inline-flex;align-items:center;gap:4px;"><i class="fas fa-shield-check"></i> Verified ID</span>',
        '<span style="background:#f1f5f9;color:#475569;font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;">Direct Landlord</span>',
        '</div>',
        '<div style="font-size:12.5px;margin-top:3px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">',
        '<span style="color:#16a34a;font-weight:700;display:inline-flex;align-items:center;gap:4px;"><span style="width:7px;height:7px;border-radius:50%;background:#22c55e;display:inline-block;"></span>',
        (p.landlord && p.landlord.lastSeen ? 'last seen ' + e(p.landlord.lastSeen) : 'online'),
        '</span>',
        '<span style="color:#94a3b8;">&bull;</span>',
        '<span style="color:#64748b;font-weight:500;">Replies within 5 mins</span>',
        '</div></div></div>',
        '<button type="button" class="km-desk-share-hub-btn" style="background:#f8fafc;border:1px solid #e2e8f0;color:#475569;border-radius:10px;padding:8px 12px;font-weight:700;font-size:12px;display:inline-flex;align-items:center;gap:6px;cursor:pointer;flex-shrink:0;white-space:nowrap;" title="Share Listing"><i class="fas fa-share-alt"></i><span>Share</span></button>',
        '</div>',
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px;">',
        '<a href="tel:', phone, '" class="km-comm-hub-btn" style="background:#006818;color:#ffffff;border:none;border-radius:10px;padding:11px 14px;font-weight:700;font-size:13.5px;display:flex;align-items:center;justify-content:center;gap:8px;text-decoration:none;white-space:nowrap;"><i class="fas fa-phone-alt"></i><span>Call ', e(phone), '</span></a>',
        '<button type="button" class="km-comm-hub-btn km-desk-chat-btn" style="background:#e7fce3;color:#075e54;border:1.5px solid #86efac;border-radius:10px;padding:11px 14px;font-weight:700;font-size:13.5px;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;white-space:nowrap;"><i class="fas fa-comment-dots"></i><span>Start In-App Chat</span></button>',
        '<a href="', waLink, '" target="_blank" rel="noopener noreferrer" class="km-comm-hub-btn" style="background:#25d366;color:#ffffff;border:none;border-radius:10px;padding:10px 14px;font-weight:700;font-size:13px;display:flex;align-items:center;justify-content:center;gap:8px;text-decoration:none;white-space:nowrap;"><i class="fab fa-whatsapp"></i><span>WhatsApp Chat</span></a>',
        '<button type="button" class="km-comm-hub-btn km-desk-inapp-call-btn" style="background:#f8fafc;color:#0f172a;border:1px solid #cbd5e1;border-radius:10px;padding:10px 14px;font-weight:700;font-size:13px;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;white-space:nowrap;" title="HD In-App Voice Call"><i class="fas fa-headset" style="color:#00a884;"></i><span>HD In-App Call</span></button>',
        '</div>',
        '<button type="button" class="km-comm-hub-btn km-desk-walkin-btn2" style="width:100%;margin-top:10px;background:#0f172a;color:#ffffff;border:none;border-radius:10px;padding:11px 14px;font-weight:700;font-size:13.5px;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;"><i class="fas fa-calendar-check"></i><span>Book Free In-Person Viewing</span></button>',
        '</div>',

        // SAFETY TIPS
        '<div class="km-safety-tips-card">',
        '<h4><i class="fas fa-shield-alt"></i> KejaMarket Verified Safety Tips</h4>',
        '<ul><li>Do not pay any viewing fee or deposit before visiting the property in person.</li>',
        '<li>Always meet the caretaker or landlord inside the physical unit.</li>',
        '<li>Confirm tap water pressure and electricity token meters before making payment.</li></ul>',
        '</div>',

        // SIMILAR LISTINGS
        simHtml ? [
          '<div style="margin-top:22px;padding-top:16px;border-top:1px solid #e2e8f0;">',
          '<h4 style="font-size:15px;font-weight:800;color:#0f172a;margin:0 0 4px;display:flex;align-items:center;gap:6px;"><i class="fas fa-home" style="color:#006818;"></i> Other Related Houses</h4>',
          '<div style="font-size:11.5px;color:#64748b;margin-bottom:10px;">Similar verified vacancies in ', e(areaStr), '</div>',
          '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;">', simHtml, '</div>',
          '</div>'
        ].join('') : '',

        '</div>', // km-detail-content
        '</div>', // km-detail-screen

        // STICKY FOOTER
        '<div style="position:sticky;bottom:0;left:0;right:0;background:#fff;border-top:1px solid #e2e8f0;padding:10px 16px;display:flex;align-items:center;justify-content:space-between;gap:10px;z-index:100;box-shadow:0 -2px 10px rgba(0,0,0,0.08);">',
        '<div><div style="font-size:1.1rem;font-weight:900;color:#006818;">KSh ', fmt(rent), '/', period, '</div>',
        '<div style="font-size:11px;color:#64748b;">', e(areaStr), ' &middot; ', e(p.title), '</div></div>',
        '<div style="display:flex;gap:8px;flex-shrink:0;">',
        '<button type="button" class="km-desk-walkin-btn" style="background:#006818;color:#fff;border:none;border-radius:8px;padding:9px 16px;font-size:13px;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;"><i class="fas fa-walking"></i> Walk-In</button>',
        '<button type="button" class="km-desk-video-btn" style="background:#25D366;color:#fff;border:none;border-radius:8px;padding:9px 16px;font-size:13px;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;"><i class="fas fa-video"></i> Video Tour</button>',
        '</div></div>'
      ].join('');

      return html;
    },

    // Wire event listeners after HTML is injected
    wireEvents: function(modalEl, p, openChatFn, requestViewingFn) {
      var thumbs = Array.prototype.slice.call(modalEl.querySelectorAll('#km-desk-thumbs-strip .km-detail-thumb'));
      var currentIdx = 0;

      function showPhotoAt(index) {
        if (!thumbs.length) return;
        currentIdx = (index + thumbs.length) % thumbs.length;
        var target = thumbs[currentIdx];
        var hero = document.getElementById('km-desk-hero-img');
        if (hero && target.dataset.url) hero.src = target.dataset.url;
        var counter = document.getElementById('km-desk-photo-cur');
        if (counter) counter.textContent = String(currentIdx + 1);
        thumbs.forEach(function(t) { t.classList.remove('active'); });
        target.classList.add('active');
        try { target.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' }); } catch (e) {}
      }

      // Thumbnail clicks
      thumbs.forEach(function(img, i) {
        img.addEventListener('click', function() {
          showPhotoAt(i);
        });
      });

      // Prev / Next arrow buttons
      var prevBtn = modalEl.querySelector('#km-desk-prev-btn');
      var nextBtn = modalEl.querySelector('#km-desk-next-btn');
      if (prevBtn) prevBtn.addEventListener('click', function(e) { e.stopPropagation(); showPhotoAt(currentIdx - 1); });
      if (nextBtn) nextBtn.addEventListener('click', function(e) { e.stopPropagation(); showPhotoAt(currentIdx + 1); });

      // Touch & mouse swipe on desktop carousel
      var carouselBox = modalEl.querySelector('#km-desk-carousel-box');
      if (carouselBox && thumbs.length > 1) {
        var dragStartX = null;
        carouselBox.addEventListener('touchstart', function(e) {
          if (e.touches && e.touches[0]) dragStartX = e.touches[0].clientX;
        }, { passive: true });
        carouselBox.addEventListener('touchend', function(e) {
          if (dragStartX === null || !e.changedTouches || !e.changedTouches[0]) return;
          var diff = e.changedTouches[0].clientX - dragStartX;
          dragStartX = null;
          if (Math.abs(diff) > 30) {
            showPhotoAt(diff > 0 ? currentIdx - 1 : currentIdx + 1);
          }
        }, { passive: true });
        carouselBox.addEventListener('mousedown', function(e) { dragStartX = e.clientX; });
        carouselBox.addEventListener('mouseup', function(e) {
          if (dragStartX === null) return;
          var diff = e.clientX - dragStartX;
          dragStartX = null;
          if (Math.abs(diff) > 35) {
            showPhotoAt(diff > 0 ? currentIdx - 1 : currentIdx + 1);
          }
        });
      }

      // Keyboard ArrowLeft / ArrowRight when modal is open
      if (window._kmDeskKeyHandler) {
        document.removeEventListener('keydown', window._kmDeskKeyHandler);
      }
      window._kmDeskKeyHandler = function(e) {
        var detailModal = document.getElementById('modal-property-detail');
        if (!detailModal || detailModal.style.display === 'none' || !detailModal.classList.contains('open') && getComputedStyle(detailModal).display === 'none') return;
        var activeTag = document.activeElement && document.activeElement.tagName;
        if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          showPhotoAt(currentIdx - 1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          showPhotoAt(currentIdx + 1);
        }
      };
      document.addEventListener('keydown', window._kmDeskKeyHandler);

      // Walk-In buttons
      modalEl.querySelectorAll('.km-desk-walkin-btn, .km-desk-walkin-btn2').forEach(function(btn) {
        btn.addEventListener('click', function() {
          if (typeof requestViewingFn === 'function') requestViewingFn(p.id, 'walkin');
        });
      });

      // Video Tour buttons
      modalEl.querySelectorAll('.km-desk-video-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
          if (typeof requestViewingFn === 'function') requestViewingFn(p.id, 'video');
        });
      });

      // Chat button
      var chatBtn = modalEl.querySelector('.km-desk-chat-btn');
      if (chatBtn && typeof openChatFn === 'function') {
        chatBtn.addEventListener('click', openChatFn);
      }

      // Share button in comm hub
      var shareHubBtn = modalEl.querySelector('.km-desk-share-hub-btn');
      if (shareHubBtn) {
        shareHubBtn.addEventListener('click', function() {
          if (window.KMShareCard) window.KMShareCard.open(p);
        });
      }

      // In-App Call button
      var inAppCallBtn = modalEl.querySelector('.km-desk-inapp-call-btn');
      if (inAppCallBtn) {
        inAppCallBtn.addEventListener('click', function() {
          var lName = (p.landlord && p.landlord.name) || p.landlordName || 'Verified Landlord';
          var lPhone = (p.landlord && p.landlord.phone) || p.phone || '+254792409540';
          if (window.KMInAppCall) {
            window.KMInAppCall.start(lName, lPhone, p.title || 'KejaMarket Property Inquiry');
          } else {
            window.location.href = 'tel:' + lPhone.replace(/[^0-9+]/g, '');
          }
        });
      }

      // Similar card clicks
      modalEl.querySelectorAll('.km-similar-card').forEach(function(card) {
        card.addEventListener('click', function() {
          var pid = this.dataset.propid;
          if (pid && window.app && typeof window.app.openPropertyDetail === 'function') {
            window.app.openPropertyDetail(pid);
          }
        });
      });
    },

    // Init Leaflet map
    initMap: function(property, coords, retryCount) {
      retryCount = retryCount || 0;
      var mapEl = document.getElementById('km-desk-detail-map');
      if (!mapEl) return;
      if (typeof L === 'undefined') {
        if (retryCount < 15) {
          setTimeout(function(){KMDeskDetail.initMap(property, coords, retryCount+1);}, 200);
        }
        return;
      }
      if (this._map) {
        try { this._map.remove(); } catch(e) {}
        this._map = null;
      }
      if (mapEl._leaflet_id) { delete mapEl._leaflet_id; mapEl.innerHTML = ''; }

      var rentText = Number(property.rentKes || property.price || 0);
      this._map = L.map('km-desk-detail-map', {
        attributionControl: false, zoomControl: true, scrollWheelZoom: false
      }).setView([coords.lat, coords.lng], 15);

            L.tileLayer('https://mt{s}.google.com/vt/lyrs=m&hl=en&x={x}&y={y}&z={z}', {
        subdomains: ['0', '1', '2', '3'],
        maxZoom: 20,
        attribution: '&copy; Google Maps'
      }).addTo(this._map);

      var pinIcon = L.divIcon({
        className: 'km-leaflet-pin',
        html: '<div style="background:#006818;color:white;width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 8px rgba(0,0,0,0.35);border:2.5px solid white;font-size:14px;"><i class="fas fa-home"></i></div>',
        iconSize: [34,34], iconAnchor: [17,17]
      });

      L.marker([coords.lat, coords.lng], {icon: pinIcon}).addTo(this._map)
        .bindPopup('<b>' + (property.title||'') + '</b><br><span style="color:#006818;font-weight:800;">KSh ' + rentText.toLocaleString() + '/mo</span><br><small>' + (property.estateSuburb || coords.areaName || '') + '</small>')
        .openPopup();

      L.circle([coords.lat, coords.lng], {
        radius: 250, color: '#006818', fillColor: '#1db010', fillOpacity: 0.16, weight: 2
      }).addTo(this._map);

      var currentMap = this._map;
      [50, 150, 300, 600, 1200].forEach(function(delay) {
        setTimeout(function() {
          if (currentMap) {
            try { currentMap.invalidateSize(); } catch(e) {}
          }
        }, delay);
      });
    }
  };

})(window);
