/**
 * KejaMarket Move-In Ecosystem (7-Step Complete Move-In Journey)
 */
(function () {
  'use strict';

  function ensureModal() {
    let modal = document.getElementById('modal-move-in-ecosystem');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'modal-move-in-ecosystem';
      modal.className = 'modal-backdrop';
      modal.style.cssText = 'display:none;align-items:center;justify-content:center;z-index:2950;background:rgba(15,23,42,0.72);backdrop-filter:blur(6px);';
      modal.innerHTML = `
        <div class="modal-dialog" style="max-width:560px;width:95%;max-height:88vh;display:flex;flex-direction:column;border-radius:20px;overflow:hidden;background:#fff;box-shadow:0 25px 60px rgba(0,0,0,0.3);">
          <div style="background:linear-gradient(135deg,#0f172a,#006818);color:#fff;padding:16px 20px;display:flex;align-items:center;justify-content:space-between;">
            <div>
              <h3 style="margin:0;font-size:1.1rem;font-weight:800;color:#fff;"><i class="fas fa-truck-moving"></i> Your Complete Move-In Journey</h3>
              <div style="font-size:0.75rem;color:#bbf7d0;margin-top:2px;">Everything you need from house search to settling in</div>
            </div>
            <button type="button" onclick="KejaMoveIn.close()" style="width:34px;height:34px;border-radius:10px;background:rgba(255,255,255,0.14);border:none;color:#fff;font-size:1.25rem;cursor:pointer;">&times;</button>
          </div>
          <div id="move-in-body" style="padding:18px 20px;overflow-y:auto;flex:1;background:#f8fafc;"></div>
        </div>
      `;
      document.body.appendChild(modal);
    }
    return modal;
  }

  window.KejaMoveIn = {
    open(propertyId = null) {
      const modal = ensureModal();
      const body = document.getElementById('move-in-body');

      const steps = [
        { num: 1, title: 'Find a house', desc: 'Discover and compare verified properties.', icon: 'fa-search', actionLabel: 'Smart Match', fn: () => { this.close(); if (window.app && app.openSmartHuntAI) app.openSmartHuntAI(); } },
        { num: 2, title: 'Arrange viewing', desc: 'Book a free slot and inspect the property.', icon: 'fa-calendar-check', actionLabel: 'Book Free Viewing', fn: () => { this.close(); if (propertyId && window.KejaViewing) KejaViewing.openBookingModal(propertyId, 'physical'); else if (window.app && app.showToast) app.showToast('Open any property to book a free viewing slot.', 'info'); } },
        { num: 3, title: 'Secure the home', desc: 'Deal directly with the verified landlord or caretaker.', icon: 'fa-shield-alt', actionLabel: 'Safety Tips', fn: () => { if (window.app && app.showToast) app.showToast('Always inspect the unit in person before paying deposit.', 'success'); } },
        { num: 4, title: 'Book a mover', desc: 'Compare quotations from verified moving companies.', icon: 'fa-truck', actionLabel: 'Get Quotes', fn: () => { this.close(); if (window.app && app.openModal) app.openModal('modal-lead-movers'); } },
        { num: 5, title: 'Arrange cleaning', desc: 'Book a verified pre-move-in cleaner.', icon: 'fa-broom', actionLabel: 'Browse Cleaners', fn: () => { this.close(); if (window.MobileApp && MobileApp.openCleaning) MobileApp.openCleaning(); else if (window.app && app.switchMainTab) app.switchMainTab('services'); } },
        { num: 6, title: 'Connect internet', desc: 'Check fibre coverage and arrange installation.', icon: 'fa-wifi', actionLabel: 'Check Fibre', fn: () => { this.close(); if (window.app && app.openModal) app.openModal('modal-lead-internet'); else if (window.app && app.switchMainTab) app.switchMainTab('services'); } },
        { num: 7, title: 'Furnish your home', desc: 'Discover furniture and appliances from local sellers.', icon: 'fa-couch', actionLabel: 'Shop Items', fn: () => { this.close(); if (window.app && app.switchMainTab) app.switchMainTab('useditems'); } }
      ];

      this._stepHandlers = steps.map(s => s.fn);

      body.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${steps.map((s, idx) => `
            <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;gap:12px;">
              <div style="display:flex;align-items:center;gap:12px;">
                <div style="width:34px;height:34px;border-radius:10px;background:#ecfdf5;color:#059669;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:0.85rem;flex-shrink:0;">
                  ${s.num}
                </div>
                <div>
                  <div style="font-weight:800;font-size:0.88rem;color:#0f172a;"><i class="fas ${s.icon}" style="color:#059669;margin-right:4px;"></i> ${s.title}</div>
                  <div style="font-size:0.76rem;color:#64748b;">${s.desc}</div>
                </div>
              </div>
              <button type="button" onclick="KejaMoveIn._runStep(${idx})" style="background:#0f172a;color:#fff;border:none;border-radius:8px;padding:7px 12px;font-size:0.75rem;font-weight:700;cursor:pointer;white-space:nowrap;">${s.actionLabel}</button>
            </div>
          `).join('')}
        </div>
      `;

      if (window.app && typeof window.app.openModal === 'function') {
        window.app.openModal('modal-move-in-ecosystem');
      } else {
        modal.style.display = 'flex';
      }
    },

    _runStep(idx) {
      if (this._stepHandlers && typeof this._stepHandlers[idx] === 'function') {
        this._stepHandlers[idx]();
      }
    },

    close() {
      const modal = document.getElementById('modal-move-in-ecosystem');
      if (window.app && typeof window.app.closeModal === 'function') {
        window.app.closeModal('modal-move-in-ecosystem');
      } else if (modal) {
        modal.style.display = 'none';
      }
    }
  };
})();
