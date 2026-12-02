# Asset Export Manifest & Developer Token Inventory

> **Project:** Multi-Vendor Marketplace App (`Axlero - P1 Marketplace` & `gather.`)  
> **Sprint:** Week 4 — Developer Handoff & Asset Export Verification (2 December 2026)  
> **Compliance Reference:** Axlero PRD Section 1 (*Asset Management: Exporting SVG/PNG assets and design tokens*)

---

## 📦 1. Exported SVG Icon Library (`icons/`)

All UI icons follow a `24 × 24 px` viewBox, `2px` uniform stroke weight, `round` linecap/linejoin, and `currentColor` inheritance for instant theme binding.

| Icon Asset | File Path | Target Usage | Status |
| :--- | :--- | :--- | :---: |
| Home | `icons/home.svg` | Bottom navigation tab 1 | ✅ Exported |
| Search | `icons/search.svg` | Search bar & Explore tab 2 | ✅ Exported |
| Cart | `icons/cart.svg` | Header cart badge & Bottom nav tab 4 | ✅ Exported |
| Heart | `icons/heart.svg` | Wishlist / Saved tab 3 & Product card favorite | ✅ Exported |
| User | `icons/user.svg` | Account & Vendor switcher tab 5 | ✅ Exported |
| Bell | `icons/bell.svg` | Top bar notifications center | ✅ Exported |
| Arrow Left | `icons/arrow-left.svg` | Back navigation across Search, PDP, Checkout | ✅ Exported |
| Check | `icons/check.svg` | Order confirmed & verified artisan badges | ✅ Exported |
| Filter | `icons/filter.svg` | Category search filter drawer trigger | ✅ Exported |
| Star | `icons/star.svg` | Seller rating badge (`★ 4.8`) | ✅ Exported |
| Truck | `icons/truck.svg` | Consolidated delivery timeline indicator | ✅ Exported |
| Share | `icons/share.svg` | PDP & Maker profile share sheet | ✅ Exported |

---

## 🖼️ 2. Exported Screen & Component Renders (`screenshots/` & `figma-versions/`)

| Render File | Dimensions | Scope Covered |
| :--- | :---: | :--- |
| `figma-versions/01_Cover.svg` | Cover | Project cover & metadata |
| `figma-versions/02_IA_and_User_Flow.svg` | Diagram | Information Architecture & user flow tree |
| `screenshots/ShopVerse_Design_System_390x844.svg` | `390 × 844` | Palette, typography, and spacing tokens sheet |
| `screenshots/ShopVerse_Ready_Components_390x844.svg` | `390 × 844` | Reusable button, input, and card components |
| `screenshots/ShopVerse_PDP_Added_to_Cart_390x844.svg` | `390 × 844` | PDP Added-to-Cart interactive state |
| `screenshots/ShopVerse_PDP_Out_of_Stock_390x844.svg` | `390 × 844` | PDP Out-of-Stock disabled state |
| `screenshots/ShopVerse_HiFi_Home_390x844.svg` | `390 × 844` | Hi-Fi Consumer Home Feed |
| `screenshots/gather_HiFi_PDP_390x844.svg` | `390 × 844` | Hi-Fi Product Detail Page (with variants & vendor card) |
| `screenshots/ShopVerse_HiFi_Checkout_390x844.svg` | `390 × 844` | Hi-Fi Checkout Step 1/3 (Multi-vendor summary) |
| `screenshots/gather_HiFi_OrderConfirmed_390x844.svg` | `390 × 844` | Hi-Fi Checkout Step 3/3 (Order Confirmed) |
| `screenshots/ShopVerse_HiFi_VendorDashboard_390x844.svg` | `390 × 844` | Hi-Fi Vendor Sales Overview & KPIs |
| `screenshots/ShopVerse_HiFi_EmptyState_390x844.svg` | `390 × 844` | Hi-Fi Empty Cart recovery state |

---

## 🎨 3. Design Token Files (`design-tokens/`)

* `design-tokens/tokens.json` — Platform-agnostic JSON tokens (8pt grid, color palette, typography scale, border radii, component specs).
* `design-tokens/tokens.css` — Ready-to-import CSS custom properties (`:root`).
* `design-tokens/developer-handoff-spec.md` — Redlines, padding rules, and responsive breakpoints.
* `design-tokens/navigation-components.md` — Fixed header (`64px`) and bottom navigation (`80px`) specs.
