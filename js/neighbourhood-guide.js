/**
 * KejaMarket Neighbourhood Intelligence (Dated & Verified Guides)
 */
(function () {
  'use strict';

  function ensureModal() {
    let modal = document.getElementById('modal-neighbourhood-guide');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'modal-neighbourhood-guide';
      modal.className = 'modal-backdrop';
      modal.style.cssText = 'display:none;align-items:center;justify-content:center;z-index:2950;background:rgba(15,23,42,0.72);backdrop-filter:blur(6px);';
      modal.innerHTML = `
        <div class="modal-dialog" style="max-width:620px;width:95%;max-height:88vh;display:flex;flex-direction:column;border-radius:20px;overflow:hidden;background:#fff;box-shadow:0 25px 60px rgba(0,0,0,0.3);">
          <div style="background:linear-gradient(135deg,#0f172a,#065f46);color:#fff;padding:16px 20px;display:flex;align-items:center;justify-content:space-between;">
            <div>
              <h3 id="ng-title" style="margin:0;font-size:1.12rem;font-weight:800;color:#fff;">Neighbourhood Intelligence</h3>
              <div id="ng-verified" style="font-size:0.75rem;color:#a7f3d0;margin-top:2px;">Verified Local Data</div>
            </div>
            <button type="button" onclick="KejaNeighbourhood.close()" style="width:34px;height:34px;border-radius:10px;background:rgba(255,255,255,0.14);border:none;color:#fff;font-size:1.25rem;cursor:pointer;">&times;</button>
          </div>
          <div id="ng-body" style="padding:18px 20px;overflow-y:auto;flex:1;background:#f8fafc;"></div>
        </div>
      `;
      document.body.appendChild(modal);
    }
    return modal;
  }

  window.KejaNeighbourhood = {
    async open(areaName = 'Ruaka') {
      const modal = ensureModal();
      const body = document.getElementById('ng-body');
      const titleEl = document.getElementById('ng-title');
      const verEl = document.getElementById('ng-verified');

      if (titleEl) titleEl.textContent = `${areaName} Neighbourhood Guide`;
      if (body) body.innerHTML = '<div style="text-align:center;padding:30px;color:#64748b;"><i class="fas fa-spinner fa-spin"></i> Loading verified area intelligence...</div>';

      if (window.app && typeof window.app.openModal === 'function') {
        window.app.openModal('modal-neighbourhood-guide');
      } else {
        modal.style.display = 'flex';
      }

      try {
        const res = await fetch(`/api/neighbourhoods/${encodeURIComponent(areaName)}`);
        const data = await res.json();
        const g = data.guide;
        if (!g) throw new Error('Guide unavailable');

        if (titleEl) titleEl.textContent = `${g.name} (${g.county}) — Neighbourhood Guide`;
        if (verEl) verEl.innerHTML = `<i class="fas fa-check-circle"></i> Verified & Updated: ${g.verifiedAt}`;

        const rentRows = Object.entries(g.avgRentByType || {}).map(([type, range]) =>
          `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #f1f5f9;font-size:0.84rem;">
            <span style="font-weight:700;color:#334155;">${type}</span>
            <span style="font-weight:800;color:#059669;">${range}</span>
          </div>`
        ).join('');

        const services = (g.homeServices || []).map(s =>
          `<span style="background:#dcfce7;color:#166534;font-size:0.75rem;font-weight:700;padding:4px 10px;border-radius:999px;">${s}</span>`
        ).join('');

        body.innerHTML = `
          <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:14px;margin-bottom:12px;">
            <p style="margin:0;font-size:0.86rem;color:#334155;line-height:1.5;">${g.summary}</p>
          </div>

          <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:14px;margin-bottom:12px;">
            <div style="font-weight:800;font-size:0.9rem;color:#0f172a;margin-bottom:8px;"><i class="fas fa-tags" style="color:#059669;"></i> Average Advertised Rent</div>
            ${rentRows}
            <div style="font-size:0.76rem;color:#64748b;margin-top:8px;"><strong>Common Sizes:</strong> ${g.commonSizes}</div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin-bottom:12px;">
            <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:12px;font-size:0.8rem;">
              <div style="font-weight:800;color:#0f172a;margin-bottom:4px;"><i class="fas fa-bus" style="color:#0284c7;"></i> Public Transport & Commute</div>
              <div style="color:#334155;">${g.publicTransport}</div>
              <div style="color:#059669;font-weight:700;margin-top:4px;">${g.commuteCosts}</div>
            </div>
            <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:12px;font-size:0.8rem;">
              <div style="font-weight:800;color:#0f172a;margin-bottom:4px;"><i class="fas fa-tint" style="color:#0ea5e9;"></i> Water & Internet</div>
              <div style="color:#334155;"><strong>Water:</strong> ${g.waterReliability}</div>
              <div style="color:#334155;margin-top:4px;"><strong>Internet:</strong> ${g.internetCoverage}</div>
            </div>
            <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:12px;font-size:0.8rem;">
              <div style="font-weight:800;color:#0f172a;margin-bottom:4px;"><i class="fas fa-shopping-bag" style="color:#f59e0b;"></i> Shopping & Amenities</div>
              <div style="color:#334155;">${g.shoppingCentres}</div>
            </div>
            <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:12px;font-size:0.8rem;">
              <div style="font-weight:800;color:#0f172a;margin-bottom:4px;"><i class="fas fa-hospital" style="color:#ef4444;"></i> Schools & Hospitals</div>
              <div style="color:#334155;">${g.schoolsAndHospitals}</div>
            </div>
          </div>

          <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:14px;">
            <div style="font-weight:800;font-size:0.85rem;color:#0f172a;margin-bottom:8px;">Available Home Services in ${g.name}</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">${services}</div>
          </div>
        `;
      } catch (err) {
        body.innerHTML = `<div style="padding:20px;color:#ef4444;text-align:center;">Could not load guide: ${err.message}</div>`;
      }
    },

    close() {
      const modal = document.getElementById('modal-neighbourhood-guide');
      if (window.app && typeof window.app.closeModal === 'function') {
        window.app.closeModal('modal-neighbourhood-guide');
      } else if (modal) {
        modal.style.display = 'none';
      }
    }
  };
})();
