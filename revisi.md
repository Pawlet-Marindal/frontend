You are a Senior Frontend Engineer performing 3 targeted revisions on an existing React + Vite + Tailwind CSS application ("Pawlet" / Marindal Petshop Sales & Profit Recording Web App) based on team review feedback.

### CRITICAL RULE — DO NOT ALTER DESKTOP UI OR DESIGN SYSTEM
- Strictly preserve all existing desktop layouts (`lg:` / `xl:`), visual design, color tokens, typography (Nunito Sans), spacing, Framer Motion animations, Lucide icons, and Chart.js styling.
- Every newly added UI element (return/delete buttons, confirmation modal content, mobile navigation/layout adjustments) MUST strictly inherit the project's existing Tailwind classes, design tokens, button variants, and Bahasa Indonesia copywriting.

### STEP 0: INSPECT FIRST
Before making edits, read the relevant files to understand the exact existing data structures, styles, and state management:
- Layouts: `src/layouts/AppLayout.jsx`, `src/layouts/Sidebar.jsx`, `src/layouts/Topbar.jsx`
- Pages: `src/pages/Cashier.jsx`, `src/pages/Dashboard.jsx`, `src/pages/History.jsx`, `src/pages/Products.jsx`, `src/pages/Report.jsx`, `src/pages/Settings.jsx`, `src/pages/Users.jsx`, `src/pages/Login.jsx`
- Components: `src/components/ChatbotWidget.jsx`, `src/components/Modal.jsx`, `src/components/PageHeader.jsx`, `src/components/TrendChart.jsx`
- Services & Mocks: `src/services/transactionService.js`, `src/mocks/db.js`, `src/mocks/mockApi.js`
- Contract: `API_CONTRACT.md`

---

### REVISION 1: COMPREHENSIVE NON-DESTRUCTIVE MOBILE RESPONSIVENESS FIX (360px–430px)
Audit and fix mobile responsiveness across the entire app using mobile-first Tailwind utilities (`max-sm:`, `sm:`, `md:`) WITHOUT changing desktop (`lg:` and above) layouts:
1. **Eliminate Horizontal Page Overflow**:
   - Ensure root layout containers (`AppLayout.jsx`) prevent accidental horizontal page scroll (`overflow-x-hidden` / `min-w-0`), while data tables remain cleanly scrollable inside their own wrapper (`overflow-x-auto`).
2. **Mobile Navigation & Topbar**:
   - Verify `Sidebar.jsx` cleanly collapses into a smooth mobile slide-over drawer with a backdrop and close button on `< lg` screens, and `Topbar.jsx` + `PageHeader.jsx` stack cleanly (`flex-col sm:flex-row`) without squishing titles, month pickers, or action buttons.
3. **Page-by-Page Mobile Polish**:
   - `Cashier.jsx`: Ensure product grid, search/filter bar, quantity controls, and cart summary stack cleanly on mobile without overlapping or cutting off total calculation / save button.
   - `History.jsx`: Ensure the transaction list and the right-side transaction detail panel stack or open cleanly on mobile (never squeezed side-by-side on narrow screens).
   - `Products.jsx`, `Report.jsx`, `Users.jsx`, `Settings.jsx`: Ensure filter toolbars, action buttons, modals, and forms fit comfortably inside 360px width with readable touch targets.
   - `Dashboard.jsx`: Ensure KPI stat cards, Chart.js (`TrendChart.jsx`), and the Data Science Insights card resize cleanly without clipped labels or overflowing containers.

---

### REVISION 2: ADD TRANSACTION RETURN / DELETE SOLD ITEM FEATURE + MOCK & SERVICE WIRING
Implement a "Retur / Hapus Barang Terjual" feature in `History.jsx` (and wire it end-to-end through `transactionService.js` and `mockApi.js` / `db.js`) to handle real store customer returns:
1. **Service Layer (`src/services/transactionService.js`)**:
   - Add Axios service methods following `/api/v1/...` convention:
     - `deleteTransaction(transactionId, payload)` → `DELETE /api/v1/transactions/:id` (to void/return an entire transaction, optionally accepting `{ reason }`).
     - `returnTransactionItem(transactionId, itemId, payload)` → `DELETE /api/v1/transactions/:id/items/:itemId` (to remove/return a specific sold item from a transaction, optionally accepting `{ quantity, reason }` or removing the full item line; if it was the last remaining item in the transaction, remove/void the whole transaction cleanly).
   - Ensure both work seamlessly in mock mode (`VITE_USE_MOCK=true`) and real Axios mode (`VITE_USE_MOCK=false`).
2. **Mock Database & Recalculation (`src/mocks/db.js` & `src/mocks/mockApi.js`)**:
   - Implement matching mock handlers for both endpoints with realistic simulated delay.
   - When an item is returned or a transaction is deleted:
     - Recalculate the transaction's `total_penjualan`, `total_modal`, and `keuntungan_bersih` accurately (or remove the transaction completely if deleted / no items remain).
     - Restore the returned item's quantity back to product stock in `db.js` (if product stock is tracked in `db.js`).
     - Ensure `Dashboard` and `Report` summaries automatically reflect the updated totals after recalculation.
3. **UI & UX in `History.jsx` (Reusing Existing `Modal.jsx` & Design System)**:
   - Inside the transaction detail view (and/or transaction row action), add:
     - A clear subtle action button on each sold item line to return/remove that specific item (e.g., tooltip/label `"Retur / Hapus Item"`).
     - A danger action button to delete/void the entire transaction (`"Hapus / Retur Transaksi"`).
   - Clicking either action opens the existing `Modal.jsx` with a clear Bahasa Indonesia confirmation prompt:
     - Displays the item/transaction name and nominal amount to be removed.
     - Optional short reason input (default placeholder: `"Contoh: Pembeli retur barang / salah input"`).
     - Clear note explaining that omzet, modal, dan keuntungan di dasbor akan otomatis dihitung ulang.
   - Include all mandatory UX states:
     - Disable confirm button with loading spinner during request (prevent double submit).
     - Clear Indonesian success toast upon completion and refresh the history list/detail cleanly.
     - Clear Indonesian error toast/banner if the request fails.

---

### REVISION 3: FIX CHATBOT WIDGET POSITIONING (NETLIFY BADGE & MOBILE SAFE AREA)
Inspect and update `src/components/ChatbotWidget.jsx`:
1. Raise the floating launcher button position so it is never obscured by hosting preview badges (such as Netlify's bottom-right drawer/badge) or mobile bottom bars — e.g., adjust bottom spacing to `bottom-20 right-4 sm:bottom-20 sm:right-6` with a clean high `z-index` (e.g., `z-40`, kept below modal overlays).
2. Ensure the expanded chat window is fully responsive on 360px mobile screens (`w-[calc(100vw-2rem)] sm:w-96`, safe `max-h-[70vh]`, and positioned cleanly above the launcher button without overflowing off-screen).

---

### REVISION 4: UPDATE `API_CONTRACT.md`
Update `API_CONTRACT.md` in clear Bahasa Indonesia + JSON code blocks to document the new Return / Delete Transaction endpoints so the Backend (Express + Joi + MySQL) team can align seamlessly:
- Document `DELETE /api/v1/transactions/:id` (Hapus / Retur seluruh transaksi) and `DELETE /api/v1/transactions/:id/items/:itemId` (Hapus / Retur item tertentu dalam transaksi).
- Specify Auth header (`Authorization: Bearer <token>`), allowed roles, path params, optional request body (`reason`), exact success response envelope (`{ success: true, data, message }`), and error responses (`400`, `401`, `403`, `404`, `422`).
- Explicitly note the Backend business rules:
  1. Recalculate transaction totals (`total_penjualan`, `total_modal`, `keuntungan_bersih`) using the stored item snapshot `harga_modal`.
  2. Automatically void/delete the parent transaction if its last item is removed.
  3. Restore product stock if stock tracking is enabled, and ensure Dashboard/Report aggregations automatically reflect the change.

---

### STEP 5: VERIFICATION
1. Verify `public/_redirects` exists with `/* /index.html 200` (do not delete if already present).
2. Run `npm run build` and resolve any build warnings or errors until the production build passes 100% cleanly.
3. Provide a concise summary listing:
   - Mobile responsiveness fixes made per page/component (confirming desktop layout is unchanged).
   - How the Transaction Return / Delete feature works across UI, Axios services, and Mock API.
   - `ChatbotWidget.jsx` positioning update.
   - New endpoints added to `API_CONTRACT.md`.
   - Confirmation that `npm run build` succeeded.