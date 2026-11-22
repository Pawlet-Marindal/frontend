You are a Senior Frontend & UI/UX Engineer polishing an existing React + Vite + Tailwind CSS + Framer Motion application ("Pawlet" / Marindal Petshop). Execute all 8 bug fixes and UX refinements below with surgical precision while strictly preserving the existing visual identity, color tokens, typography (Nunito Sans), API services, and mobile responsive Flexbox Card layouts.

### STEP 0: INSPECT FIRST
Before editing, inspect the exact implementation in:
- `package.json`, `src/index.css`, `src/App.jsx`, `src/components/motion.js`
- `src/layouts/AppLayout.jsx`, `src/layouts/Sidebar.jsx`, `src/layouts/Topbar.jsx`
- `src/components/Modal.jsx`, `src/components/ChatbotWidget.jsx`
- `src/pages/Products.jsx`, `src/pages/History.jsx`, `src/pages/Users.jsx`, `src/pages/Dashboard.jsx`, `src/pages/Cashier.jsx`, `src/pages/Report.jsx`

---

### TASK 1: FIX PRODUCT PAGE FILTER MODAL BUG ON SMARTPHONE SCREENS (`Products.jsx` & `Modal.jsx`)
1. Inspect how the Filter modal/popover/drawer works on `src/pages/Products.jsx` at narrow smartphone viewports (`360px–430px`).
2. Fix any clipping, off-screen positioning, overlapping, z-index collision, or non-scrollable content bugs on mobile:
   - Render the filter interface on mobile using a clean, viewport-safe fixed modal or bottom sheet (`fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4`) with a backdrop overlay that closes on tap.
   - Ensure the modal container fits strictly inside the phone viewport (`w-full sm:max-w-md max-h-[85dvh] flex flex-col rounded-t-2xl sm:rounded-2xl`) with a fixed header, scrollable body (`overflow-y-auto flex-1 min-h-0` with `data-lenis-prevent`), and sticky footer containing clearly separated **"Reset"** and **"Terapkan Filter"** buttons.
   - Ensure touch targets, select dropdowns, and price/category filter inputs do not cause horizontal overflow or get hidden behind the mobile keyboard/bottom edges.

---

### TASK 2: FIX "SELECT ALL" & BULK CHECKBOX FUNCTIONALITY ON ALL TRANSACTIONS TABLE (`History.jsx`)
1. Inspect the checkbox state and handlers in `src/pages/History.jsx` (the "Semua Transaksi" table).
2. Fix the checkbox logic so it works 100% reliably:
   - Track selected transaction IDs in a clean state (e.g., `selectedIds` as a `Set` or array of unique IDs).
   - **Master / Select-All Checkbox** in the table header:
     - Checking it selects ALL currently visible/displayed transactions on the page/filtered list.
     - Unchecking it clears all currently visible selections.
     - Properly set the native DOM `indeterminate` property (`ref.indeterminate = someSelected && !allSelected`) when only some rows are checked.
   - **Individual Row Checkboxes**:
     - Stop event propagation (`e.stopPropagation()`) on the checkbox/cell click so toggling a checkbox does NOT accidentally trigger the row's "open transaction detail" click handler.
     - Keep checkbox visual state, click area, and hover style crisp and accessible.
   - **Make Selection Actually Useful**:
     - When `selectedIds.length > 0`, show a clean, smooth contextual bulk action bar above the table displaying: `"{N} transaksi dipilih"`, a **"Batal Pilih"** button, and working bulk actions (e.g., **"Export Terpilih (CSV)"** and/or **"Hapus / Retur Terpilih"** with confirmation modal using `transactionService`).
     - Ensure selections stay synced if items are deleted or filters change.

---

### TASK 3: REMOVE ALL CHECKBOXES ON "KELOLA PENGGUNA" & DASHBOARD "TRANSAKSI TERBARU"
1. **`src/pages/Users.jsx` (Kelola Pengguna)**:
   - Completely remove the header checkbox column (`<th>`), all row checkbox cells (`<td>`), any mobile card checkboxes, and all unused selection state/bulk-select handlers.
2. **`src/pages/Dashboard.jsx` (Transaksi Terbaru)**:
   - Completely remove all checkboxes (header and rows) from the "Transaksi Terbaru" table/list and clean up any unused checkbox state or props.

---

### TASK 4: FIX DESKTOP SIDEBAR NOT FOLLOWING SCROLL (`AppLayout.jsx`, `Sidebar.jsx`, `index.css`)
1. Diagnose why the desktop sidebar stays stuck at the top and scrolls away instead of staying fixed/sticky with the viewport when scrolling down.
2. **CRITICAL CSS FIX**: Check `html`, `body`, `#root`, and `AppLayout.jsx` for `overflow-x-hidden` or `overflow-hidden`. Remember that `overflow-x: hidden` on any ancestor breaks `position: sticky`!
   - Replace `overflow-x-hidden` on scroll ancestors with **`overflow-x-clip`** (which prevents horizontal scrollbars WITHOUT breaking `position: sticky`).
3. Configure the desktop sidebar in `Sidebar.jsx` / `AppLayout.jsx` to reliably follow the screen at all scroll depths:
   - On desktop (`lg:`), make the sidebar `lg:sticky lg:top-0 lg:h-dvh lg:shrink-0 flex flex-col` with its inner nav list using `flex-1 overflow-y-auto` and `data-lenis-prevent`.
   - Verify that scrolling all the way down on long pages (`Dashboard`, `Products`, `History`, `Report`) keeps the desktop sidebar cleanly pinned to the viewport from top to bottom while mobile slide-over drawer behavior (`< lg`) remains intact.

---

### TASK 5: OPTIMIZE & POLISH ANIMATIONS FOR SILKY-SMOOTH PERFORMANCE (`motion.js` & Components)
1. Audit `src/components/motion.js` and all Framer Motion usages across pages, modals, sidebar drawer, cards, and chatbot widget.
2. Upgrade transitions to feel ultra-smooth, crisp, and lag-free (Framer/Linear quality):
   - Wrap the app in `<MotionConfig reducedMotion="user">` so accessibility is respected.
   - Standardize easing to a silky expo-out curve (`ease: [0.22, 1, 0.36, 1]`, duration `0.25–0.4s`) and refined springs (`type: "spring", stiffness: 380, damping: 32, mass: 0.8`) for interactive elements (modals, drawers, tabs, buttons).
   - Animate GPU-composited properties only (`opacity`, `transform` / `x`, `y`, `scale`) — remove any layout-thrashing animations (`height`, `width`, `top`, `left` transitions on large lists).
   - Use subtle, fast stagger (`staggerChildren: 0.03–0.04`) on card grids/lists so transitions feel snappy rather than sluggish.
   - Ensure `AnimatePresence mode="wait"` or clean mount/unmount transitions prevent visual flashes or double-rendered elements when switching modals, tabs, or opening/closing the chatbot.

---

### TASK 6: IMPLEMENT FRAMER-LIKE SMOOTH SCROLLING (`lenis`)
1. Install `lenis` (`npm install lenis`) — the standard inertia smooth-scroll engine used on Framer websites.
2. Create a clean custom hook or provider (e.g., `src/hooks/useSmoothScroll.js` or inside `AppLayout.jsx`) that initializes `Lenis` with silky Framer-style physics:
   - Recommended tuned config: `duration: 1.1`, `easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))`, `smoothWheel: true`, `touchMultiplier: 1.5`, `wheelMultiplier: 0.95`.
   - Respect `window.matchMedia('(prefers-reduced-motion: reduce)').matches` (skip Lenis if reduced motion is enabled).
   - Cleanly cancel `requestAnimationFrame` and destroy the Lenis instance on unmount.
   - Scroll back to top smoothly (`lenis.scrollTo(0, { immediate: true })`) on route navigation changes.
   - **Prevent Nested Scroll Conflicts**: Add `data-lenis-prevent` to all independently scrollable containers (Sidebar nav list, Modal scrollable bodies, Chatbot message list, Cashier cart item list) and pause/stop Lenis (`lenis.stop()` / `lenis.start()`) when full-screen overlays or modals are open so scrolling inside modals/chat works effortlessly.

---

### TASK 7: CHANGE "SIMPAN TRANSAKSI" ICON (REMOVE DOLLAR SIGN) (`Cashier.jsx`)
1. Locate the **"Simpan Transaksi"** button (and any nearby checkout action button) in `src/pages/Cashier.jsx`.
2. Remove the dollar sign icon (`DollarSign`, `CircleDollarSign`, `BadgeDollarSign`, etc.) completely — this is an Indonesian Rupiah UMKM app, so a `$` symbol is out of place.
3. Replace it with a clean, intuitive Lucide icon representing completing/saving a sales transaction, such as **`CheckCircle2`** or **`ReceiptText`** (keeping the same icon size, stroke width, and loading spinner state when submitting).

---

### TASK 8: OPTIMIZE TABLE CELL SPACING, ALIGNMENT & READABILITY
1. Audit ALL desktop data tables across `Products.jsx`, `History.jsx`, `Dashboard.jsx` (Transaksi Terbaru), `Report.jsx`, and `Users.jsx`.
2. Standardize generous, balanced spacing and visual hierarchy so every table looks airy, scannable, and executive-grade:
   - Table headers (`<thead> th`): `px-4 lg:px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider` with crisp bottom border.
   - Table cells (`<tbody> td`): `px-4 lg:px-5 py-3.5 lg:py-4 align-middle` with clean horizontal row dividers (`divide-y`) and subtle row hover highlight.
   - **Column Alignment**:
     - Left-align text columns (Nama Produk, Karyawan, Item Terjual, Nama Pengguna, Email).
     - Right-align (or clean consistent left-align with `tabular-nums`) all monetary/numeric columns (**Harga Modal**, **Harga Jual**, **Total Penjualan**, **Keuntungan**, **Stok**) using `tabular-nums whitespace-nowrap` so Rupiah digits line up neatly vertically.
     - Center-align or right-align **Aksi** columns cleanly with well-spaced icon/text buttons (`gap-1.5` or `gap-2`).
   - Prevent cramped text or awkward multi-line wrapping on IDs, dates, and Rupiah values while ensuring desktop tables fit cleanly inside `1280px+` screens without looking squished.
   - Keep the mobile Flexbox Card views (`lg:hidden`) intact and unaffected.

---

### STEP 9: VERIFICATION & PRODUCTION BUILD
1. Run `npm run build` and ensure zero errors or unresolved imports (including `lenis`).
2. Verify in your final summary:
   - Filter modal on `Products.jsx` is fixed on 360px smartphones.
   - Checkboxes on `History.jsx` select-all, individual toggle, indeterminate state, and bulk actions all work properly.
   - All checkboxes are completely removed from `Users.jsx` and `Dashboard.jsx` (Transaksi Terbaru).
   - Desktop sidebar stays smoothly pinned while scrolling down (`overflow-x