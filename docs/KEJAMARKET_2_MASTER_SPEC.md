# KejaMarket 2.0 — The Ultimate Product, Business and Competitive Strategy

> **Find a home. Trust the listing. Move with confidence.**

## 1. Core Product Principles
- **Tenants & Buyers**: 100% Free Forever (browsing, filters, photos/videos, GPS locations, WhatsApp/direct calls, booking ordinary viewings, alerts, basic AI Smart Match).
- **Landlords**: `KejaMarket Free` (KSh 0, up to 5 active listings + free basic verification); optional `Plus` (KSh 499/mo, 15 listings) and `Pro` (KSh 999/mo, 50 listings).
- **Agencies**: `Agency Free` (KSh 0, 5 listings), `Agency Growth` (KSh 1,999/mo, 100 listings), `Agency Business` (KSh 3,999/mo, 300 listings).
- **Verification Principle**: Earned through checks, never sold. Paid promotion improves visibility only and never overrides safety or availability verification.
- **3-Day Concierge House Hunt**: Optional KSh 2,000 service paid after the house is found to unlock exact GPS & landlord details (preserving the tenant request → admin approval → system detection → scout dispatch workflow).

## 2. Competitive Advantages & Implemented Endpoints
1. **KejaMarket Verified (2-Level + 7-Day Availability Cycle)**:
   - Level 1 (Advertiser phone & identity checked — Free)
   - Level 2 (Physical property inspection, representative & photos audited)
   - Endpoints: `POST /api/properties/:id/confirm-availability`, `POST /api/properties/:id/report-occupied`
   - UI: Property Passport card in `js/desk-detail-modal.js` & `js/mobile-layout.js`
2. **KejaMarket True Cost**:
   - Upfront move-in breakdown clearly distinguishing One-Time vs Recurring costs, Agency Fee (`KSh 0`), water, service charge, parking, pet policy & deposit refund terms.
3. **KejaMarket Smart Match (English / Kiswahili / Sheng)**:
   - Endpoint: `POST /api/ai-chat-assistant`
   - Calculates 25%–33% income affordability range, scores & ranks matches, explains matched criteria (`reasons`), and highlights missing requirements (`missingRequirements`).
4. **KejaMarket View**:
   - Endpoints: `POST /api/viewings/request`, `POST /api/viewings/:id/confirm`, `POST /api/viewings/:id/pay` (100% Free KSh 0 confirmation), `POST /api/viewings/:id/report-match`.
5. **KejaMarket Neighbourhood Intelligence**:
   - Endpoint: `GET /api/neighbourhoods/:slug` + `js/neighbourhood-guide.js` (dated area guides).
6. **KejaMarket Move-In Ecosystem**:
   - UI: `js/move-in-ecosystem.js` (7-step journey: Find → View → Secure → Mover → Cleaning → Internet → Furnish).
7. **Additional Innovations (`js/kejamarket-2-modules.js`)**:
   - **Price Intelligence & Rent Watch**: `GET /api/price-intelligence/:area`
   - **Tenant Passport** (private, consent-based): `GET / POST /api/tenant-passport`
   - **Land Check** (licensed title-search referral): `POST /api/land-check/request`
   - **Developer Hub**: `GET /api/developments`

## 3. Location Granularity
- `1,566` verified locations across Kenya (`db/locations-data.json`, `db/kenya-locations-master.json`), including Eastlands & all Nairobi constituencies (`Mowlem`, `Obama Estate`, `Nasra Estate`, `Umoja`, `Komarock`, `Kayole`, `Hamza`, `Tuala`, `Kitisuru`, `Greenspan`, etc.).
