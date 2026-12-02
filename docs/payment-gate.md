# 3-Day House Hunt Payment Gate

## Overview
For the **3-Day House Hunt** (`3_day_hunt` / `house_hunt` / `concierge_hunt`), tenants can submit a request, have the admin approve it, and view matched/found listings—but **exact GPS coordinates and landlord contact numbers remain locked** until the KSh 2,000 viewing fee is paid.

## Event Flow
1. `MonetizationEngine.completePaymentSuccess(receiptCode)` in `js/monetization.js` dispatches a `huntPaymentSuccess` `CustomEvent` with `{ receipt, targetPropertyId }`.
2. `js/app.js` (`renderHuntTracker`) gates GPS & landlord details when `!hunt.isPaid` using `.hidden-details[data-property-id="..."]` and a **Pay KSh 2,000 to Unlock** button.
3. Both `js/app.js` and `js/mobile-layout.js` listen for `huntPaymentSuccess` to unlock the details and refresh the hunt tracker.
