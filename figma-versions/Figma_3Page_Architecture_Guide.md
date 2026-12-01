# Figma Starter Plan (3-Page Limit) Architecture Guide

> **Workspaces:** `Axlero - P1 Marketplace` (**Bazaar**) & `gather.`  
> **Structure:** 3 Consolidated Pages housing all 7 Axlero PRD Deliverables.

---

## 🗺️ 1. `Axlero - P1 Marketplace` (Bazaar) — Exact Canvas Inventory

File Link: [Axlero - P1 Marketplace](https://www.figma.com/design/heSsWnpBLEQYwlNRyqAW5t/Axlero---P1-Marketplace?node-id=0-1&t=cUYFj1lIYUfqiZT0-1)

### Page 1: `01-04 · Foundations`
| Axlero PRD Section | Canvas Frame / Layer Name | Contents Verified |
| :--- | :--- | :--- |
| **01_Cover** | `01_Cover` | "Multi-Vendor Marketplace App" cover thumbnail |
| **02_Research & Flows** | `IA and User Flow`, `Section: Research` | Information Architecture diagram, User Flow, `Persona - Priya Sharma` (The Shopper), `Persona - Rahul Verma` (The Vendor), `Journey map` |
| **03_Wireframes** | `03_Wireframes` | 5 grayscale screens: `Home`, `Category Search`, `Product Detail`, `Cart`, `Checkout` |
| **04_Design System** | `04_Design System`, `Image assets` | Components (`Button`, `Input Field`, `Product Card`, `Bottom Nav`, `Top Bar`), `Color swatches` & semantic tokens, `Typography` (`Display/28`, `H1 24`, `H2 20`, `H3 16`, `Body/Large 16`, `Body/Medium 14`, `Body/Label 14`, `Caption/12`), `Spacing: 8pt grid`, Effect style (`Shadow`), and AI-generated product assets (`kurta`, `wallet`, `mug`, `speaker`, `banner`) |

### Page 2: `05 · High-Fidelity UI` (`Bazaar`)
- **Consumer Flow (6 Screens):**
  - **`Home`**: `Bazaar` brand header, search bar, promotional banner (*"Up to 40% off from local makers"*), category pills (`All`, `Fashion`, `Home`, `Gadgets`), Featured products (`Cotton Kurta Rs. 799`, `Leather Wallet Rs. 549`).
  - **`Category Search`**: Filter chips (`All`, `Sort`, `Price`, `Rating 4+`), 2×2 grid (`Cotton Kurta`, `Leather Wallet`, `Ceramic Mug Set Rs. 899`, `Bluetooth Speaker Rs. 1,499`).
  - **`Product Detail`**: `Cotton Kurta` (`Rs. 799`), seller tag (`Jaipur Textiles`), size selector (`S / M / L / XL`), `Add to Cart` CTA.
  - **`Cart`**: 3 items, promo code input, breakdown (`Subtotal Rs. 2,247`, `Delivery Free`, `Total Rs. 2,247`), `Proceed to Checkout`.
  - **`Checkout`**: Delivery address (`Priya Nair`, Indiranagar, Bengaluru 560038), Payment methods (`UPI`, `Credit / Debit card`, `Cash on delivery`), `Order total Rs. 2,247`, `Place Order`.
  - **`Order Confirmed`**: Confirmation state (*"Order confirmed!"*), `Track order` & `Continue shopping` actions.
- **Vendor Flow (2 Screens):**
  - **`Vendor - Sales Analytics`**: `Today / 7 days / 30 days` filter, KPIs (`Rs. 48,200` Total sales, `124` Orders, `3,420`, `3.7%`), weekly sales bar chart, and Top selling products (`Cotton Kurta Rs. 30,240`, `Leather Wallet Rs. 17,960`).
  - **`Vendor - Add Product`**: Photo uploader, `Product name`, `Price (Rs.)`, `Stock quantity`, `Category` dropdown, `Save product` & `Save as Draft` actions.

### Page 3: `06-07 · Prototype & Handoff`
- **`Overlay - Added to cart`**: Modal overlay with `Checkout` & `Continue shopping` triggers.
- **`06 · Prototype`**: Full linked click-through flow (`Proto - Home` ➔ `Proto - Category Search` ➔ `Proto - Product Detail` ➔ `Proto - Cart` ➔ `Proto - Checkout` ➔ `Proto - Order Confirmed`).
- **`07 · Developer Handoff`**: 6 structured engineering sections:
  1. Grid and spacing (`8pt` system)
  2. Component specs
  3. Typography (`Inter`)
  4. Interactive behavior
  5. Accessibility — contrast check (WCAG AA `4.5:1` for text)
  6. Assets and tokens to export

---

## 🗺️ 2. `gather.` — Companion Canvas Mapping

File Link: [gather.](https://www.figma.com/design/mzxRxVZF9eTfuu8vupSgu7/Untitled?node-id=2-7&t=B5VtsuspRAc58pje-1)

| Official Axlero PRD Requirement | Figma Page Name | Canvas Frame / Layer Name | Status |
| :--- | :--- | :--- | :---: |
| **01_Cover – 04_Design System** | `01-04 · Foundations` | `01_Cover · Gather marketplace`, `02_Research & Flows`, `03_Wireframes`, `04_Design System · Gather UI kit` | ✅ Complete |
| **05_High-Fidelity UI** | `05 · High-Fidelity UI` | `Home`, `Search · Home & living`, `Product · Everyday mug`, `Cart`, `Checkout`, `Order confirmed`, `Vendor · Sales overview`, `Vendor · Add product` | ✅ Complete |
| **06_Prototype & 07_Developer Handoff** | `06-07 · Prototype & Handoff` | `06_Prototype`, `07_Developer Handoff · Specifications` | ✅ Complete |
