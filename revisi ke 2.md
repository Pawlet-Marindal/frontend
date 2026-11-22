You are a Senior Frontend & UI/UX Engineer tasked with making this React + Vite + Tailwind CSS application ("Pawlet" / Marindal Petshop) **100% genuinely mobile-responsive down to 360px screen width** using a **Tailwind CSS Responsive Flexbox architecture**.

### STRICT RULES
1. **ZERO HORIZONTAL PAGE OR TABLE SCROLL ON MOBILE (360px–767px)**:
   - On mobile viewports (`< lg`), `document.documentElement.scrollWidth` MUST NEVER exceed `window.innerWidth`.
   - **DO NOT rely on `overflow-x-auto` wide tables on mobile.** Horizontal table scrolling is bad UX on phones and is explicitly forbidden for mobile data lists.
   - Instead, implement the **Desktop Table / Mobile Flex Card Pattern**: keep the existing `<table>` intact for desktop (`hidden lg:block`), and render a clean, vertical **Flexbox Card List** (`flex flex-col gap-3 lg:hidden`) on mobile/tablet so users can read every column and tap every action effortlessly without swiping sideways.
2. **PRESERVE DESKTOP UI 100%**:
   - Do NOT change the visual appearance, layout, spacing, color palette, typography (Nunito Sans), Framer Motion animations, or styling on desktop (`lg:` / `xl:`).
   - All newly added mobile Flex cards, stacked toolbars, drawers, and responsive wrappers MUST strictly inherit the exact existing design tokens, border radius, shadows, badges, and Bahasa Indonesia labels already in the project.
3. **USE TAILWIND RESPONSIVE FLEXBOX PRINCIPLES EVERYWHERE**:
   - Always apply `min-w-0` on `flex-1` containers and flex items so long text, Rupiah numbers, and charts never push past the viewport width.
   - Convert rigid horizontal rows into `flex flex-col sm:flex-row` or `flex flex-wrap` with proper `gap-*` so headers, filters, search bars, month pickers, and CTA buttons never clip or overlap.
   - Replace any unprefixed fixed widths (e.g., `w-[380px]`, `w-96`, `min-w-[500px]`) with mobile-safe widths (`w-full lg:w-[380px]`, `max-w-full`).
   - Ensure Rupiah amounts and KPI values scale smoothly (`text-lg sm:text-xl lg:text-2xl tabular-nums break-words`) so large figures never get cut off.

---

### STEP 0: FULL CODEBASE AUDIT FOR MOBILE BREAKAGES
Inspect ALL layout, page, and shared UI files before editing:
- Root & CSS: `src/index.css`, `src/layouts/AppLayout.jsx`, `src/layouts/Sidebar.jsx`, `src/layouts/Topbar.jsx`
- Shared Components: `src/components/PageHeader.jsx`, `src/components/Modal.jsx`, `src/components/Pagination.jsx`, `src/components/MonthSelect.jsx`, `src/components/TrendChart.jsx`, `src/components/ChatbotWidget.jsx`, `src/components/ProductThumb.jsx`
- All Pages: `src/pages/Login.jsx`, `src/pages/Dashboard.jsx`, `src/pages/Cashier.jsx`, `src/pages/Products.jsx`, `src/pages/History.jsx`, `src/pages/Report.jsx`, `src/pages/Users.jsx`, `src/pages/Settings.jsx`

Search specifically for hardcoded pixel widths (`w-[`, `min-w-[`), `whitespace-nowrap` causing overflow, side-by-side containers missing `flex-col lg:flex-row`, and `<table>` elements lacking a mobile Flex card alternative.

---

### STEP 1: GLOBAL SHELL & FLEXBOX FOUNDATION
1. **`src/index.css` & `src/layouts/AppLayout.jsx`**:
   - Ensure `html, body, #root` have `overflow-x-hidden max-w-full`.
   - Structure `AppLayout.jsx` with a rock-solid responsive flex shell: `flex min-h-dvh w-full overflow-x-hidden`, where the main content wrapper uses `flex-1 min-w-0 flex flex-col w-full` and mobile-friendly padding (`p-3 sm:p-5 lg:p-6`).
2. **`src/layouts/Sidebar.jsx` & `src/layouts/Topbar.jsx`**:
   - On `< lg`, `Sidebar.jsx` MUST act as a clean fixed slide-over drawer (`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw]`) with a dark backdrop and close button; clicking any navigation link auto-closes the drawer on mobile.
   - `Topbar.jsx` MUST use `flex items-center justify-between gap-2 w-full min-w-0` with hamburger menu button visible on `< lg`, compact title/breadcrumb (`truncate min-w-0`), and notification/user controls that never overflow 360px.
3. **`src/components/PageHeader.jsx`, `MonthSelect.jsx`, `Pagination.jsx`, `Modal.jsx`**:
   - `PageHeader.jsx`: Use `flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between w-full min-w-0`. Action buttons and filter controls should use `flex flex-wrap items-center gap-2 w-full sm:w-auto`.
   - `Pagination.jsx`: Use `flex flex-col sm:flex-row items-center justify-between gap-2 w-full` with wrap-safe page buttons so it never clips on 360px.
   - `Modal.jsx`: Ensure every modal fits safely inside small phone screens (`w-[calc(100vw-1.5rem)] max-w-lg max-h-[90dvh] flex flex-col`) with a sticky header, scrollable body (`overflow-y-auto flex-1 min-h-0`), and full-width stacked or balanced flex footer buttons on mobile (`flex flex-col-reverse sm:flex-row sm:justify-end gap-2`).

---

### STEP 2: PAGE-BY-PAGE RESPONSIVE FLEXBOX OVERHAUL (NO HORIZONTAL SCROLL!)

1. **`src/pages/Products.jsx` (Daftar Produk)**:
   - Filter/search toolbar: `flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 w-full`.
   - Desktop (`hidden lg:block`): Keep the exact original table.
   - Mobile (`flex flex-col gap-3 lg:hidden`): Render each product as a clean Flex card matching the existing card design:
     - Top row (`flex items-start justify-between gap-3`): `ProductThumb` + Product Name & Category/ID (`flex-1 min-w-0 break-words`) + Stock badge.
     - Middle row (`flex flex-wrap items-center justify-between gap-2 pt-2 border-t`): Clear labeled flex items for **Harga Modal**, **Harga Jual**, and **Margin/Laba**.
     - Bottom row (`flex items-center justify-end gap-2 pt-2 border-t`): Full-clarity touch-friendly **Edit** and **Hapus** buttons (`min-h-[40px]`).

2. **`src/pages/Cashier.jsx` (Catat Transaksi / Kasir)**:
   - Main container: `flex flex-col lg:flex-row gap-4 lg:gap-6 items-start w-full min-w-0`.
   - Product catalog section (`w-full lg:flex-1 min-w-0`): Responsive Flex/Grid cards where each product card fits cleanly inside 360px (`flex flex-col` or 2-col on `sm:`) with readable name, price, and easy-to-tap `+` / `-` quantity controls (`min-h-[40px] min-w-[40px]`).
   - Cart / Ringkasan Pesanan panel:
     - On desktop (`lg:`), keep the exact original right-hand sticky summary panel.
     - On mobile (`< lg`), stack the Cart panel cleanly (`w-full`) AND/OR provide a compact sticky bottom summary bar (`fixed bottom-0 inset-x-0 z-30 lg:hidden`) showing total item count + Total Penjualan + button `"Lihat Keranjang / Simpan"` that scrolls smoothly to or opens the cart sheet (add `pb-24 lg:pb-0` to the page container so nothing is hidden behind the sticky bar).
   - Ensure the real-time breakdown (**Total Penjualan**, **Total Modal**, **Keuntungan Bersih**) uses `flex items-center justify-between gap-2` with `tabular-nums` so numbers never clip.

3. **`src/pages/History.jsx` (Riwayat Transaksi & Fitur Retur)**:
   - Master-Detail layout: Keep the side-by-side list + right detail sidebar ONLY on desktop (`lg:flex-row`).
   - Desktop (`hidden lg:block`): Keep the exact original transaction table and right detail panel.
   - Mobile (`< lg`):
     - Render transaction list as vertical **Flex Cards** (`flex flex-col gap-3 lg:hidden`):
       - Top flex row: Transaction ID + Date/Time + Employee badge (`flex items-center justify-between flex-wrap gap-1`).
       - Middle flex row: Summary of sold items (`line-clamp-2`) + Total Penjualan, Total Modal, Keuntungan Bersih displayed cleanly in a 3-column flex strip (`flex flex-wrap justify-between gap-2`).
       - Bottom flex row: Clear `"Lihat Detail"` button (and quick `"Retur / Hapus"` action).
     - When a user taps a transaction card on mobile (`< lg`), open the full **Transaction Detail** (including per-item `"Retur / Hapus Item"` buttons and `"Hapus / Retur Transaksi"` button) inside a clean full-screen or bottom-sheet modal overlay (`fixed inset-0 z-50 lg:hidden flex flex-col`) with a sticky back/close header so the user NEVER has to scroll past the entire list or deal with a squished sidebar.

4. **`src/pages/Dashboard.jsx` & `src/components/TrendChart.jsx`**:
   - KPI summary cards: Use responsive flex-wrap (`flex flex-col sm:flex-row flex-wrap gap-3 lg:gap-4`) where each card has `w-full sm:w-[calc(50%-0.5rem)] xl:flex-1 min-w-0`.
   - `TrendChart.jsx`: Wrap the `<canvas>` inside `relative w-full min-w-0 h-56 sm:h-64 lg:h-72` with Chart.js `responsive: true, maintainAspectRatio: false` so the chart shrinks smoothly on 360px without ever forcing horizontal scroll.
   - Data Science Insights card & recent transactions widget: Use `flex flex-col gap-3 min-w-0` so insight badges, text, and recommendation lists wrap naturally without clipping. If Dashboard contains a mini recent-transactions table, convert it to compact Flex rows on `< md`.

5. **`src/pages/Report.jsx`, `src/pages/Users.jsx`, `src/pages/Settings.jsx`, `src/pages/Login.jsx`**:
   - `Report.jsx`: Stack month selector, export/print buttons, KPI cards, and replace any report table on mobile (`< lg`) with clean Flex cards (`flex flex-col gap-3 lg:hidden`).
   - `Users.jsx`: Replace user table on mobile (`< lg`) with clean Flex cards showing Avatar/Initial, Name, Email (`break-all`), Role badge, Status, and Edit/Delete actions.
   - `Settings.jsx`: Stack form sections vertically (`flex flex-col gap-4 w-full`), ensure every input/select/toggle is `w-full` with readable labels and full-width save button on mobile (`w-full sm:w-auto`).
   - `Login.jsx`: Ensure centered card fits comfortably on 360px (`w-full max-w-md mx-auto px-4 py-6`) with zero clipping and clean demo account hint layout.

6. **`src/components/ChatbotWidget.jsx`**:
   - Keep the floating button cleanly positioned (`fixed bottom-20 right-4 lg:bottom-20 lg:right-6 z-40`) so it never collides with Netlify badge or mobile sticky cart bar (if on Cashier mobile, place above sticky bar or keep accessible).
   - Expanded chat window on mobile (`< sm`): Use `fixed inset-x-3 bottom-3 top-16 sm:inset-auto sm:bottom-20 sm:right-6 sm:w-96 sm:h-[520px] sm:max-h-[75vh] z-50 flex flex-col` so typing and reading chat messages on a small phone feels native and never clips off-screen.

---

### STEP 3: VERIFICATION & BUILD CHECK
1. Perform a final grep/audit across `src/` to verify there are no remaining unprefixed large `min-w-[` or `w-[` classes or mobile-visible `<table>` elements that can overflow a `360px` viewport.
2. Run `npm run build` and ensure it compiles with **0 errors**.
3. Provide a clear summary listing every file updated, confirming that:
   - Desktop (`lg:`) UI remains completely unchanged.
   - Every table (`Products`, `History`, `Report`, `Users`, `Dashboard`) now uses a zero-horizontal-scroll Flexbox Card view on mobile.
   - Every page is overflow-free at `360px` width.