// tenant-portal.js – UI for tenant request & payment views
// This module replaces placeholder alerts with modest modal dialogs.
// It assumes the global `app` object (from the main KejaMarket UI) provides
// `openModal(modalId)` and `closeModal(modalId)` methods. If `app` is not
// available, it falls back to a simple `alert()`.

(function(){
  // Helper to create a modal container if it does not exist
  function ensureModal(id, title){
    let modal = document.getElementById(id);
    if (!modal){
      modal = document.createElement('div');
      modal.id = id;
      modal.className = 'km-modal'; // reuse KejaMarket modal styling
      modal.innerHTML = `
        <div class="km-modal-content">
          <span class="km-modal-close" onclick="${id}_close()">&times;</span>
          <h2 class="km-modal-title">${title}</h2>
          <div class="km-modal-body" id="${id}-body"></div>
        </div>`;
      document.body.appendChild(modal);
    }
    return modal;
  }

  // Close helpers used by the close button inline
  window.modalTenantRequests_close = function(){
    const m = document.getElementById('modal-tenant-requests');
    if (m) m.style.display = 'none';
  };
  window.modalTenantPayments_close = function(){
    const m = document.getElementById('modal-tenant-payments');
    if (m) m.style.display = 'none';
  };

  function openRequests(){
    const modal = ensureModal('modal-tenant-requests', 'My Rental Requests');
    const body = document.getElementById('modal-tenant-requests-body');
    // Placeholder list – in a real app this would be fetched from /api/tenant/requests
    const sample = [
      {id: 'REQ-001', property: '2‑bedroom flat, Kilimani', status: 'Pending'},
      {id: 'REQ-002', property: 'Studio, Westlands', status: 'Approved'},
      {id: 'REQ-003', property: '3‑bedroom house, Karen', status: 'Rejected'}
    ];
    let html = '<ul class="tenant-req-list">';
    sample.forEach(r => {
      html += `<li><strong>${r.id}</strong> – ${r.property} <span class="status-${r.status.toLowerCase()}">${r.status}</span></li>`;
    });
    html += '</ul>';
    body.innerHTML = html;
    // Show via the existing app modal system if available
    if (window.app && typeof window.app.openModal === 'function') {
      window.app.openModal('modal-tenant-requests');
    } else {
      modal.style.display = 'block';
    }
  }

  function openPayments(){
    const modal = ensureModal('modal-tenant-payments', 'My Payments');
    const body = document.getElementById('modal-tenant-payments-body');
    // Placeholder payment history – replace with real API call later
    const payments = [
      {date: '2026-09-12', amount: 'Ksh 15,000', purpose: 'July rent'},
      {date: '2026-08-10', amount: 'Ksh 15,000', purpose: 'June rent'},
      {date: '2026-07-08', amount: 'Ksh 15,000', purpose: 'May rent'}
    ];
    let html = '<table class="tenant-payments-table"><thead><tr><th>Date</th><th>Amount</th><th>Purpose</th></tr></thead><tbody>';
    payments.forEach(p => {
      html += `<tr><td>${p.date}</td><td>${p.amount}</td><td>${p.purpose}</td></tr>`;
    });
    html += '</tbody></table>';
    body.innerHTML = html;
    if (window.app && typeof window.app.openModal === 'function') {
      window.app.openModal('modal-tenant-payments');
    } else {
      modal.style.display = 'block';
    }
  }

  // Export to global scope for profile.js to call
  window.tenantPortal = {openRequests, openPayments};
})();
