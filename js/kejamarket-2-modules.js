/**
 * KejaMarket 2.0 Modules:
 * - Tenant Passport (Private, Consent-Based Reusable Rental Application)
 * - Price Intelligence & Rent Watch (Observed Asking Rents)
 * - Land Check (Licensed Title & Registry Verification Referral)
 * - Developer Hub (New Residential Projects Showcase)
 */
(function () {
  'use strict';

  function ensureModal() {
    let modal = document.getElementById('modal-km2-hub');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'modal-km2-hub';
      modal.className = 'modal-backdrop';
      modal.style.cssText = 'display:none;align-items:center;justify-content:center;z-index:2960;background:rgba(15,23,42,0.72);backdrop-filter:blur(6px);';
      modal.innerHTML = `
        <div class="modal-dialog" style="max-width:600px;width:95%;max-height:88vh;display:flex;flex-direction:column;border-radius:20px;overflow:hidden;background:#fff;box-shadow:0 25px 60px rgba(0,0,0,0.3);">
          <div style="background:linear-gradient(135deg,#0f172a,#006818);color:#fff;padding:16px 20px;display:flex;align-items:center;justify-content:space-between;">
            <div>
              <h3 id="km2-title" style="margin:0;font-size:1.08rem;font-weight:800;color:#fff;">KejaMarket 2.0</h3>
              <div id="km2-sub" style="font-size:0.75rem;color:#bbf7d0;margin-top:2px;"></div>
            </div>
            <button type="button" onclick="KejaModules.close()" style="width:34px;height:34px;border-radius:10px;background:rgba(255,255,255,0.14);border:none;color:#fff;font-size:1.25rem;cursor:pointer;">&times;</button>
          </div>
          <div id="km2-body" style="padding:18px 20px;overflow-y:auto;flex:1;background:#f8fafc;"></div>
        </div>
      `;
      document.body.appendChild(modal);
    }
    return modal;
  }

  function showModal(title, subtitle, html) {
    const modal = ensureModal();
    document.getElementById('km2-title').textContent = title;
    document.getElementById('km2-sub').textContent = subtitle;
    document.getElementById('km2-body').innerHTML = html;
    if (window.app && typeof window.app.openModal === 'function') {
      window.app.openModal('modal-km2-hub');
    } else {
      modal.style.display = 'flex';
    }
  }

  window.KejaModules = {
    close() {
      const m = document.getElementById('modal-km2-hub');
      if (window.app && typeof window.app.closeModal === 'function') window.app.closeModal('modal-km2-hub');
      else if (m) m.style.display = 'none';
    },

    async reportOccupied(propertyId) {
      try {
        const res = await fetch(`/api/properties/${encodeURIComponent(propertyId)}/report-occupied`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reason: 'Reported occupied from property details' })
        });
        const data = await res.json();
        if (window.app && app.showToast) app.showToast(data.message || 'Reported occupied.', data.success ? 'success' : 'error');
      } catch (e) {
        if (window.app && app.showToast) app.showToast('Could not submit report.', 'error');
      }
    },

    async openPriceIntelligence(area = 'Nairobi') {
      showModal('Price Intelligence & Rent Watch', `Observed Asking Rents in ${area}`, '<div style="text-align:center;padding:30px;color:#64748b;"><i class="fas fa-spinner fa-spin"></i> Loading market intelligence...</div>');
      try {
        const res = await fetch(`/api/price-intelligence/${encodeURIComponent(area)}`);
        const data = await res.json();
        const rows = (data.stats || []).map(s => `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:#fff;border:1px solid #e2e8f0;border-radius:10px;">
            <div>
              <div style="font-weight:800;font-size:0.86rem;color:#0f172a;">${s.type}</div>
              <div style="font-size:0.74rem;color:#64748b;">${s.count} observed listings · Range KSh ${Number(s.minKes).toLocaleString()} – ${Number(s.maxKes).toLocaleString()}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-weight:900;color:#059669;font-size:0.95rem;">Avg KSh ${Number(s.avgKes).toLocaleString()}</div>
            </div>
          </div>
        `).join('') || '<div style="padding:16px;text-align:center;color:#64748b;">No active sample listings in this area yet.</div>';

        document.getElementById('km2-body').innerHTML = `
          <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:10px 12px;font-size:0.78rem;color:#1e40af;margin-bottom:12px;">
            <i class="fas fa-info-circle"></i> ${data.dataNote} (Updated: ${data.updatedAt})
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">${rows}</div>
        `;
      } catch (err) {
        document.getElementById('km2-body').innerHTML = `<div style="color:#dc2626;">Error: ${err.message}</div>`;
      }
    },

    async openTenantPassport() {
      const token = localStorage.getItem('keja_token') || sessionStorage.getItem('keja_token') || '';
      if (!token) {
        if (window.kejaAuth && kejaAuth.requireTenantAuth) kejaAuth.requireTenantAuth(() => this.openTenantPassport());
        else if (window.app && app.showToast) app.showToast('Please sign in to manage your private Tenant Passport.', 'info');
        return;
      }
      showModal('KejaMarket Tenant Passport', 'Private, Consent-Based Rental Profile', '<div style="text-align:center;padding:24px;">Loading...</div>');
      let existing = {};
      try {
        const res = await fetch('/api/tenant-passport', { headers: { 'Authorization': `Bearer ${token}` } });
        const d = await res.json();
        if (d.passport) existing = d.passport;
      } catch (e) {}

      document.getElementById('km2-body').innerHTML = `
        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:10px 12px;font-size:0.78rem;color:#166534;margin-bottom:12px;">
          <i class="fas fa-lock"></i> Your Tenant Passport is private and consent-based. It is never a public credit or character score.
        </div>
        <form onsubmit="KejaModules.saveTenantPassport(event)" style="display:flex;flex-direction:column;gap:10px;">
          <input id="tp-name" type="text" placeholder="Full Name" value="${existing.fullName || ''}" required style="padding:10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.86rem;">
          <input id="tp-occ" type="text" placeholder="Occupation / Employer" value="${existing.occupation || ''}" style="padding:10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.86rem;">
          <input id="tp-inc" type="number" placeholder="Monthly Income (KSh)" value="${existing.monthlyIncomeKes || ''}" style="padding:10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.86rem;">
          <input id="tp-areas" type="text" placeholder="Preferred Areas (e.g. Ruaka, Westlands)" value="${existing.preferredAreas || ''}" style="padding:10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.86rem;">
          <label style="font-size:0.8rem;display:flex;align-items:center;gap:8px;color:#334155;">
            <input id="tp-consent" type="checkbox" ${existing.consentToShareWithLandlords ? 'checked' : ''}> Share only with landlords when I book a viewing
          </label>
          <button type="submit" style="background:#006818;color:#fff;border:none;border-radius:10px;padding:11px;font-weight:800;cursor:pointer;">Save Private Passport</button>
        </form>
      `;
    },

    async saveTenantPassport(e) {
      e.preventDefault();
      const token = localStorage.getItem('keja_token') || sessionStorage.getItem('keja_token') || '';
      const payload = {
        fullName: document.getElementById('tp-name').value,
        occupation: document.getElementById('tp-occ').value,
        monthlyIncomeKes: Number(document.getElementById('tp-inc').value || 0),
        preferredAreas: document.getElementById('tp-areas').value,
        consentToShareWithLandlords: document.getElementById('tp-consent').checked
      };
      const res = await fetch('/api/tenant-passport', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (window.app && app.showToast) app.showToast(data.message || 'Saved!', data.success ? 'success' : 'error');
      if (data.success) this.close();
    },

    openLandCheck() {
      showModal('KejaMarket Land Check', 'Official Title Search & Legal Verification Referral', `
        <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:10px 12px;font-size:0.78rem;color:#92400e;margin-bottom:12px;">
          <i class="fas fa-balance-scale"></i> Title searches and due diligence are conducted through licensed Kenyan legal/conveyancing partners using official Ministry/Ardhisasa records.
        </div>
        <form onsubmit="KejaModules.submitLandCheck(event)" style="display:flex;flex-direction:column;gap:10px;">
          <input id="lc-parcel" type="text" placeholder="Title / Parcel Number (Optional)" style="padding:10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.86rem;">
          <input id="lc-loc" type="text" placeholder="Land Location / County" required style="padding:10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.86rem;">
          <input id="lc-name" type="text" placeholder="Your Full Name" required style="padding:10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.86rem;">
          <input id="lc-phone" type="tel" placeholder="Phone Number (e.g. 0712345678)" required style="padding:10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.86rem;">
          <button type="submit" style="background:#0f172a;color:#fff;border:none;border-radius:10px;padding:11px;font-weight:800;cursor:pointer;">Request Official Land Check</button>
        </form>
      `);
    },

    async submitLandCheck(e) {
      e.preventDefault();
      const res = await fetch('/api/land-check/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          parcelNumber: document.getElementById('lc-parcel').value,
          location: document.getElementById('lc-loc').value,
          buyerName: document.getElementById('lc-name').value,
          phone: document.getElementById('lc-phone').value
        })
      });
      const data = await res.json();
      if (window.app && app.showToast) app.showToast(data.message || 'Submitted!', data.success ? 'success' : 'error');
      if (data.success) this.close();
    },

    async openDeveloperHub() {
      showModal('KejaMarket Developer Hub', 'Verified New Residential Developments', '<div style="text-align:center;padding:24px;">Loading projects...</div>');
      try {
        const res = await fetch('/api/developments');
        const data = await res.json();
        document.getElementById('km2-body').innerHTML = (data.developments || []).map(d => `
          <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:14px;margin-bottom:10px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong style="font-size:0.95rem;color:#0f172a;">${d.name}</strong>
              <span style="background:#dcfce7;color:#166534;font-size:0.7rem;font-weight:800;padding:2px 8px;border-radius:999px;">${d.status}</span>
            </div>
            <div style="font-size:0.8rem;color:#64748b;margin-top:3px;">${d.developer} &bull; ${d.area}</div>
            <div style="font-size:0.84rem;font-weight:800;color:#059669;margin-top:6px;">From KSh ${Number(d.startingKes).toLocaleString()} &bull; ${d.unitTypes}</div>
          </div>
        `).join('');
      } catch (err) {
        document.getElementById('km2-body').innerHTML = `<div style="color:#dc2626;">Error: ${err.message}</div>`;
      }
    },

    async openAffiliateProgram() {
      const token = localStorage.getItem('keja_token') || sessionStorage.getItem('keja_token') || '';
      if (!token) {
        if (window.kejaAuth && kejaAuth.requireTenantAuth) kejaAuth.requireTenantAuth(() => this.openAffiliateProgram());
        else if (window.app && app.showToast) app.showToast('Please sign in to access your KejaMarket Earn referral link.', 'info');
        return;
      }
      showModal('KejaMarket Earn — Affiliate Program', 'Refer landlords, agencies & services and earn', '<div style="text-align:center;padding:24px;">Loading your referral stats...</div>');
      try {
        const res = await fetch('/api/affiliates/my', { headers: { 'Authorization': `Bearer ${token}` } });
        const data = await res.json();
        const aff = data.affiliate || {};
        document.getElementById('km2-body').innerHTML = `
          <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:12px;margin-bottom:12px;">
            <div style="font-size:0.78rem;color:#166534;font-weight:700;">Your Unique Referral Link</div>
            <div style="display:flex;gap:8px;margin-top:6px;">
              <input id="km-aff-link" type="text" readonly value="${data.referralLink || ''}" style="flex:1;padding:8px;border:1px solid #86efac;border-radius:8px;font-size:0.8rem;background:#fff;">
              <button type="button" onclick="navigator.clipboard && navigator.clipboard.writeText(document.getElementById('km-aff-link').value); window.app && app.showToast && app.showToast('Referral link copied!', 'success');" style="background:#006818;color:#fff;border:none;border-radius:8px;padding:8px 12px;font-weight:700;cursor:pointer;">Copy</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;">
            <div style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:10px;">
              <div style="font-size:1.1rem;font-weight:900;color:#0f172a;">${aff.referralsCount || 0}</div>
              <div style="font-size:0.72rem;color:#64748b;">Referrals</div>
            </div>
            <div style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:10px;">
              <div style="font-size:1.1rem;font-weight:900;color:#059669;">${aff.conversionsCount || 0}</div>
              <div style="font-size:0.72rem;color:#64748b;">Conversions</div>
            </div>
            <div style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:10px;">
              <div style="font-size:1.1rem;font-weight:900;color:#059669;">KSh ${Number(aff.earnedKes || 0).toLocaleString()}</div>
              <div style="font-size:0.72rem;color:#64748b;">Earned</div>
            </div>
          </div>
        `;
      } catch (err) {
        document.getElementById('km2-body').innerHTML = `<div style="color:#dc2626;">Error: ${err.message}</div>`;
      }
    }
  };
})();
