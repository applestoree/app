# App Architecture Requirement

**Version:** 1.3.0  
**Status:** FINAL  
**Scope:** Frontend Architecture  
**Repository:** `applestoree/app`

---

## 1. Architecture Overview

Aplikasi menggunakan dua layout utama dan satu global overlay container:

1. **MainLayout** — layout halaman utama dengan navigasi.
2. **StandaloneLayout** — layout mandiri tanpa navigasi utama.
3. **Overlay** — container global untuk komponen overlay.

Pemilihan layout halaman ditentukan oleh route configuration. Global Overlay dapat ditampilkan di atas kedua layout tanpa mengubah dimensi layout utama.

## 2. App Structure Tree

```text
App
├── MainLayout
│   ├── Header
│   ├── MainContent
│   │   └── Pages
│   │       ├── Home
│   │       ├── Shop
│   │       └── Profile
│   └── BottomNav
│
├── StandaloneLayout
│   ├── Header
│   ├── MainContent
│   │   └── Pages
│   │       ├── ProductDetail
│   │       ├── Checkout
│   │       └── NotFound
│   └── BottomAction (Optional)
│
└── Overlay
    ├── BottomSheet
    └── RightSheet
        └── Cart
            ├── CartHeader
            ├── CartContent
            └── CartFooter
```

## 3. Component Responsibilities

| Component | Responsibility |
|---|---|
| `App` | Root aplikasi dan koordinasi layout |
| `MainLayout` | Layout utama |
| `StandaloneLayout` | Layout mandiri |
| `Header` | Area bagian atas layout |
| `MainContent` | Container halaman aktif |
| `Pages` | Kumpulan halaman berdasarkan layout |
| `Home` | Halaman utama |
| `Shop` | Katalog produk |
| `Profile` | Halaman profil |
| `ProductDetail` | Detail produk |
| `Checkout` | Halaman checkout |
| `NotFound` | Halaman route tidak ditemukan |
| `BottomNav` | Navigasi utama bagian bawah |
| `BottomAction` | Area aksi bawah opsional |
| `Overlay` | Container overlay global |
| `BottomSheet` | Panel overlay dari bawah |
| `RightSheet` | Panel overlay dari kanan |
| `Cart` | Konten keranjang belanja |
| `CartHeader` | Header keranjang |
| `CartContent` | Daftar item keranjang |
| `CartFooter` | Area aksi bawah keranjang |

## 4. Global Layout Rules

Root menjadi acuan dimensi dan perilaku layout. Seluruh tinggi layout menggunakan persentase (`100%`) berdasarkan parent chain yang memiliki tinggi terdefinisi. Unit viewport height tidak digunakan sebagai tinggi App atau layout.

### 4.1 Global Box Sizing

Seluruh elemen menggunakan `box-sizing: border-box`, termasuk pseudo-elements.

### 4.2 Root Dimensions

| Element | Property | Value |
|---|---|---|
| `html` | Width | `100%` |
| `html` | Height | `100%` |
| `body` | Width | `100%` |
| `body` | Height | `100%` |
| `#root` | Width | `100%` |
| `#root` | Height | `100%` |
| App | Width | `100%` |
| App | Height | `100%` |
| App | Max-width | `500px` |

Root dan App menggunakan flex column serta `overflow: hidden`. App dipusatkan secara horizontal dengan `margin-inline: auto`.

Body tidak menjadi area scrolling halaman. Scrolling halaman dilakukan pada MainContent.

### 4.3 Layout Inheritance

`MainLayout` dan `StandaloneLayout` wajib mengikuti aturan Root.

| Property | Root / App | MainLayout | StandaloneLayout |
|---|---:|---:|---:|
| Width | 100% | 100% | 100% |
| Height | 100% | 100% | 100% |
| Max-width | 500px | 500px | 500px |
| Display | flex | flex | flex |
| Flex direction | column | column | column |
| Min-height | 0 | 0 | 0 |
| Overflow | hidden | hidden | hidden |

Setiap parent dalam rantai tinggi (`html → body → #root → App → Layout`) wajib memiliki tinggi yang terdefinisi agar `height: 100%` dapat dihitung secara konsisten.

### 4.4 Flex Sizing

Header, BottomNav, dan BottomAction menggunakan `flex-shrink: 0`. MainContent menggunakan `min-height: 0` agar dapat menyusut di dalam flex column dan menjadi area scrolling tanpa memaksa layout melampaui tinggi parent.

### 4.5 Viewport and Overlay Compatibility

1. App dan layout menggunakan tinggi `100%` dari parent, bukan unit viewport height.
2. Overlay tetap menggunakan `position: fixed` dan mencakup viewport sesuai Overlay Architecture v1.1.
3. Ancestor Overlay tidak boleh menerapkan transform, filter, atau containment yang mengubah containing block fixed-position sehingga Overlay tidak lagi mengacu pada viewport.
4. Perubahan tinggi viewport tidak boleh menghasilkan scrolling pada body atau layout utama.

## 5. MainLayout

### Structure

```text
MainLayout
├── Header
├── MainContent
└── BottomNav
```

### Used by

- Home
- Shop
- Profile

### Rules

1. Header berada di bagian atas.
2. MainContent mengisi ruang vertikal yang tersisa.
3. BottomNav berada di bagian bawah.
4. Header dan BottomNav tidak ikut scrolling MainContent.

## 6. StandaloneLayout

### Structure

```text
StandaloneLayout
├── Header
├── MainContent
└── BottomAction (Optional)
```

### Used by

- ProductDetail
- Checkout
- NotFound

### Rules

1. Header berada di bagian atas.
2. MainContent mengisi ruang vertikal yang tersisa.
3. BottomAction berada di bagian bawah.
4. BottomAction bersifat opsional.
5. BottomNav tidak digunakan pada layout ini.

## 7. MainContent Rules

Berlaku untuk MainLayout dan StandaloneLayout.

| Property | Value |
|---|---|
| Flex | `1` |
| Min-height | `0` |
| Overflow-x | `hidden` |
| Overflow-y | `auto` |

Rules:

- MainContent menjadi area scrollable halaman.
- Scrolling dilakukan secara vertikal.
- Header dan komponen bagian bawah tidak ikut scroll.
- Root dan layout tidak memiliki scrolling konten.

## 8. Global Overlay Architecture

Overlay merupakan global container milik App yang berada di atas MainLayout maupun StandaloneLayout. Overlay tidak menjadi bagian dari layout halaman dan tidak memengaruhi dimensi layout utama.

### 8.1 Structure

```text
Overlay
├── BottomSheet
│   ├── Backdrop
│   └── Panel
│
└── RightSheet
    ├── Backdrop
    └── Panel
        └── Cart
            ├── CartHeader
            ├── CartContent
            └── CartFooter
```

Rules:
1. Overlay berada langsung di bawah App.
2. BottomSheet dan RightSheet merupakan komponen overlay terpisah.
3. Setiap Sheet memiliki Backdrop dan Panel.
4. Cart berada di dalam Panel milik RightSheet.
5. Overlay menggunakan posisi fixed terhadap viewport.
6. Overlay ditampilkan berdasarkan global overlay state.
7. Overlay tidak mengubah dimensi layout utama.
8. Overlay tidak ikut scrolling MainContent.

### 8.2 Overlay State Management

Gunakan satu state utama untuk menentukan overlay yang aktif.

```ts
type OverlayType = "bottom-sheet" | "right-sheet" | null;

interface OverlayState {
  activeOverlay: OverlayType;
}
```

State behavior:

| activeOverlay | Behavior |
|---|---|
| `null` | Semua overlay tertutup |
| `bottom-sheet` | BottomSheet terbuka |
| `right-sheet` | RightSheet terbuka |

Concurrency policy: **Exclusive**.

Rules:
1. Hanya satu overlay dapat aktif dalam satu waktu.
2. Membuka overlay baru menutup atau menggantikan overlay yang sebelumnya aktif.
3. Menutup overlay mengembalikan activeOverlay menjadi `null`.
4. Perubahan route menutup overlay yang sedang aktif.
5. Overlay tidak mengubah route secara otomatis.

### 8.3 Backdrop and Panel

**Backdrop**

| Property | Requirement |
|---|---|
| Position | Fixed |
| Inset | 0 |
| Coverage | Full viewport |
| Background | Semi-transparent dark |
| Interaction | Click to dismiss |
| Visibility | Mengikuti Sheet aktif |

**Panel**

| Property | Requirement |
|---|---|
| Position | Fixed |
| Interaction | Menerima pointer events |
| Visibility | Mengikuti Sheet aktif |
| Accessibility | Dialog semantics |
| Scrolling | Mengikuti spesifikasi masing-masing Sheet |

Pointer event rules:
1. Overlay container menggunakan `pointer-events: none`.
2. Backdrop dan Panel aktif menggunakan `pointer-events: auto`.
3. Klik di dalam Panel tidak dianggap sebagai klik Backdrop.
4. Overlay yang tertutup tidak boleh menghalangi interaksi halaman.

### 8.4 Z-index Layer

| Layer | Z-index |
|---|---:|
| Main content | Default |
| Layout header / navigation | 10 |
| Overlay backdrop | 1000 |
| Overlay panel | 1001 |

Rules:
1. Overlay berada di atas seluruh layout.
2. Panel berada di atas Backdrop.
3. Z-index overlay dikelola secara terpusat.
4. Tidak boleh ada komponen layout yang menutupi overlay.

### 8.5 Dismissal Rules

| Trigger | Behavior |
|---|---|
| Backdrop click | Menutup overlay aktif |
| Close button | Menutup overlay aktif |
| Escape | Menutup overlay aktif |
| Route change | Menutup overlay aktif |
| Click pada Panel | Tidak menutup overlay |

### 8.6 Body Scroll Lock

Ketika overlay terbuka:
1. Body scrolling dikunci.
2. Scroll position halaman dipertahankan.
3. Panel tetap dapat melakukan scrolling internal sesuai spesifikasinya.
4. Setelah overlay ditutup, scrolling halaman dipulihkan.
5. Scroll lock tidak boleh menyebabkan perubahan posisi halaman secara tidak sengaja.

MainContent tetap mempertahankan aturan scrolling pada arsitektur utama.

### 8.7 Accessibility Rules

Overlay wajib memenuhi ketentuan berikut:
1. Panel menggunakan semantik dialog yang sesuai.
2. Dialog modal menggunakan `aria-modal="true"`.
3. Panel memiliki accessible name.
4. Focus dipindahkan ke dalam Panel ketika overlay dibuka.
5. Keyboard focus tidak keluar dari dialog selama modal aktif.
6. Escape menutup overlay aktif.
7. Focus dikembalikan ke elemen pemicu setelah overlay ditutup.
8. Backdrop tidak menjadi elemen fokus yang tidak perlu.
9. Animasi menghormati `prefers-reduced-motion`.

### 8.8 Animation Rules

| Behavior | Requirement |
|---|---|
| BottomSheet | Muncul dari bawah |
| RightSheet | Muncul dari kanan |
| Backdrop | Fade transition |
| Close | Reverse transition |
| Reduced Motion | Mengurangi atau menonaktifkan gerakan |

Durasi dan easing belum ditetapkan. Detail tersebut dapat ditentukan dalam Design System atau Technical Specification.

### 8.9 Overlay CSS Reference

CSS berikut merupakan referensi arsitektur, bukan implementasi final.

```css
.overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  pointer-events: none;
}

.overlay-backdrop {
  position: fixed;
  inset: 0;
  pointer-events: auto;
}

.overlay-panel {
  position: fixed;
  z-index: 1001;
  pointer-events: auto;
}

.overlay[hidden] {
  display: none;
}

body.overlay-open {
  overflow: hidden;
}

@media (prefers-reduced-motion: reduce) {
  .overlay *,
  .overlay *::before,
  .overlay *::after {
    animation-duration: 0.01ms;
    transition-duration: 0.01ms;
  }
}
```

## 9. RightSheet Specification

RightSheet digunakan sebagai container untuk Cart.

### 9.1 Responsive Dimensions

**Breakpoint:** `768px`

| Property | Desktop (≥768px) | Mobile (<768px) |
|---|---|---|
| Width | `400px` | `100%` |
| Height | `100dvh` | `100dvh` |
| Position | `fixed` | `fixed` |
| Horizontal position | Right | Right |
| Animation | Slide from right | Slide from right |

### 9.2 Cart Structure

```text
RightSheet
└── Cart
    ├── CartHeader
    ├── CartContent
    └── CartFooter
```

**CartHeader**
- Berada di bagian atas.
- Menampilkan identitas dan kontrol penutupan Cart.

**CartContent**
- Menampilkan daftar produk dalam keranjang.
- Menjadi area scrollable.

**CartFooter**
- Berada di bagian bawah.
- Tetap terlihat ketika CartContent di-scroll.

### 9.3 Interaction Rules

1. RightSheet muncul dari sisi kanan.
2. Animasi menggunakan slide transition.
3. Backdrop gelap ditampilkan ketika RightSheet terbuka.
4. Klik backdrop menutup RightSheet.
5. Tombol Close menutup RightSheet.
6. CartContent dapat di-scroll secara vertikal.
7. CartHeader dan CartFooter tidak ikut scroll.
8. Body scrolling dikunci selama RightSheet terbuka.

## 10. BottomSheet Specification

BottomSheet merupakan komponen overlay global untuk menampilkan panel dari bagian bawah layar.

### Rules

1. Berada di dalam Overlay.
2. Tidak memengaruhi dimensi layout utama.
3. Ditampilkan berdasarkan state visibilitas.
4. Berada di atas layout utama.

Detail konten, ukuran, animasi, dan interaksi khusus BottomSheet belum ditetapkan dalam requirement ini.

## 11. Route Mapping

| Path | Page | Layout | Type |
|---|---|---|---|
| `/` | Home | MainLayout | Static |
| `/shop` | Shop | MainLayout | Static |
| `/profile` | Profile | MainLayout | Static |
| `/product/:id` | ProductDetail | StandaloneLayout | Dynamic |
| `/checkout` | Checkout | StandaloneLayout | Static |
| `*` | NotFound | StandaloneLayout | Fallback |

## 12. Route Configuration

```ts
type LayoutType = "main" | "standalone";

interface RouteConfig {
  path: string;
  page: string;
  layout: LayoutType;
}

export const routes: RouteConfig[] = [
  { path: "/", page: "Home", layout: "main" },
  { path: "/shop", page: "Shop", layout: "main" },
  { path: "/profile", page: "Profile", layout: "main" },
  {
    path: "/product/:id",
    page: "ProductDetail",
    layout: "standalone",
  },
  {
    path: "/checkout",
    page: "Checkout",
    layout: "standalone",
  },
  {
    path: "*",
    page: "NotFound",
    layout: "standalone",
  },
];
```

## 13. ProductDetail URL Specification

**Final URL format:** `/product/:id`

Examples:

- `/product/123`
- `/product/iphone-17-pro`

Rules:

1. `id` merupakan identifier produk.
2. ProductDetail menerima parameter `id` dari URL.
3. ProductDetail menggunakan StandaloneLayout.
4. Parameter `id` digunakan untuk pengambilan data produk.

## 14. Navigation Mapping

| Source | Action | Destination |
|---|---|---|
| BottomNav | Home | `/` |
| BottomNav | Shop | `/shop` |
| BottomNav | Profile | `/profile` |
| Shop | Select Product | `/product/:id` |
| ProductDetail | Checkout | `/checkout` |

## 15. CSS Reference

CSS berikut merupakan referensi arsitektur, bukan implementasi final seluruh komponen.

```css
*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body,
#root {
  width: 100%;
  height: 100%;
  margin: 0;
}

body {
  overflow: hidden;
}

#root,
.app,
.main-layout,
.standalone-layout {
  width: 100%;
  height: 100%;
  max-width: 500px;
  margin-inline: auto;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.header,
.bottom-nav,
.bottom-action {
  flex-shrink: 0;
}

.main-content {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  pointer-events: none;
}

.right-sheet {
  position: fixed;
  z-index: 1001;
  top: 0;
  right: 0;
  width: 400px;
  height: 100dvh;
}

@media (max-width: 767px) {
  .right-sheet {
    width: 100%;
  }
}

.cart {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.cart-content {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}
```

## 16. Architecture Rules

1. App merupakan root aplikasi.
2. MainLayout dan StandaloneLayout mengikuti standar Root.
3. Setiap halaman hanya menggunakan satu layout.
4. Layout dipilih berdasarkan route.
5. MainContent menjadi area scrollable halaman.
6. BottomNav hanya tersedia pada MainLayout.
7. BottomAction hanya tersedia pada StandaloneLayout dan bersifat opsional.
8. Overlay berada di atas kedua layout.
9. BottomSheet dan RightSheet merupakan komponen overlay terpisah.
10. Cart berada di dalam RightSheet.
11. RightSheet menggunakan ukuran responsif.
12. CartContent menjadi area scrollable Cart.
13. CartHeader dan CartFooter tidak ikut scroll.
14. Overlay tidak mengubah dimensi layout utama.
15. ProductDetail menggunakan route `/product/:id`.
16. Unknown route menampilkan NotFound.
17. Setiap route harus mendukung direct URL access.

## 17. Acceptance Criteria

### 17.1 Root and Layout

- [ ] Seluruh elemen menggunakan `box-sizing: border-box`.
- [ ] `html`, `body`, dan `#root` memiliki width dan height 100%.
- [ ] App memiliki width dan height 100% dari parent.
- [ ] App menggunakan flex column dan max-width 500px.
- [ ] Tinggi App dan layout menggunakan 100% parent, bukan unit viewport height.
- [ ] Body tidak menjadi area scrolling halaman.
- [ ] MainLayout mengikuti standar Root.
- [ ] StandaloneLayout mengikuti standar Root.
- [ ] Parent chain memiliki tinggi terdefinisi.
- [ ] Header, BottomNav, dan BottomAction tidak menyusut.
- [ ] MainContent memiliki min-height 0 dan min-width 0.

### 17.2 MainContent

- [ ] MainContent menggunakan `flex: 1`.
- [ ] MainContent memiliki `min-height: 0`.
- [ ] MainContent dapat scroll vertikal.
- [ ] MainContent menggunakan `overscroll-behavior: contain`.
- [ ] Header dan komponen bawah tidak ikut scroll.

### 17.3 Routing

- [ ] `/` menampilkan Home.
- [ ] `/shop` menampilkan Shop.
- [ ] `/profile` menampilkan Profile.
- [ ] `/product/:id` menampilkan ProductDetail.
- [ ] `/checkout` menampilkan Checkout.
- [ ] Unknown route menampilkan NotFound.
- [ ] Setiap route menggunakan layout yang benar.

### 17.4 Overlay

- [ ] Overlay berada di atas kedua layout.
- [ ] Overlay tidak mengubah dimensi layout.
- [ ] BottomSheet dapat ditampilkan sebagai overlay.
- [ ] RightSheet dapat ditampilkan sebagai overlay.
- [ ] Body scrolling dikunci ketika overlay terbuka.
- [ ] Hanya satu overlay aktif dalam satu waktu.
- [ ] Setiap Sheet memiliki Backdrop dan Panel.
- [ ] Backdrop click, Close button, dan Escape menutup overlay aktif.
- [ ] Klik pada Panel tidak menutup overlay.
- [ ] Route change menutup overlay aktif.
- [ ] Panel berada di atas Backdrop.
- [ ] Scroll position dipulihkan setelah overlay ditutup.
- [ ] Focus dipindahkan ke Panel dan dikembalikan setelah ditutup.
- [ ] Reduced-motion preference didukung.

### 17.5 RightSheet Cart

- [ ] Desktop menggunakan lebar 400px.
- [ ] Mobile menggunakan lebar 100%.
- [ ] RightSheet muncul dari kanan.
- [ ] Backdrop dapat menutup RightSheet.
- [ ] Tombol Close dapat menutup RightSheet.
- [ ] CartContent dapat di-scroll.
- [ ] CartHeader tetap berada di atas.
- [ ] CartFooter tetap berada di bawah.

## 18. Scope Boundary

### Included

- App component hierarchy.
- MainLayout dan StandaloneLayout.
- Global layout rules, including 100% height inheritance and border-box sizing.
- MainContent scrolling and overscroll containment.
- Route registry.
- Page-to-layout mapping.
- Navigation mapping.
- Global Overlay.
- Global overlay state and exclusive concurrency policy.
- Backdrop and Panel structure.
- Dismissal, z-index, and pointer-events rules.
- Body scroll lock and restoration.
- Accessibility and reduced-motion rules.
- BottomSheet container.
- RightSheet.
- Cart structure.
- Responsive RightSheet behavior.

### Excluded

- Detail desain visual setiap halaman.
- Implementasi UI lengkap setiap halaman.
- Backend dan database.
- Authentication.
- Cart data management dan sinkronisasi backend.
- Product data model.
- Checkout payment integration.
- Detail internal BottomSheet.
- Detail animasi dan visual design system.

## 19. Final Status

| Document Component | Version | Status |
|---|---:|---|
| App Structure Tree | v1.2 | Finalized |
| Global Layout Rules | v1.2 | Finalized |
| Route Mapping | v1.0 | Finalized |
| ProductDetail URL | v1.0 | Finalized |
| Overlay Architecture | v1.1 | Finalized |
| Overlay State Management | v1.0 | Finalized |
| Backdrop and Panel | v1.0 | Finalized |
| Overlay Accessibility | v1.0 | Finalized |
| RightSheet Cart | v1.0 | Finalized |
| App Architecture Requirement | v1.3.0 | FINAL |

### Final Architecture Decision

App menggunakan dua layout utama (`MainLayout` dan `StandaloneLayout`) serta satu Global Overlay container (`Overlay`) yang menampung `BottomSheet` dan `RightSheet` dengan `Cart`.

**Implementation Status:** Belum diimplementasikan. Overlay Architecture v1.1 dan Global Layout Rules v1.2 telah difinalisasi sebagai requirement. Dokumen ini menjadi acuan untuk tahap Technical Specification dan Implementation Plan.


---

# Architecture Addendum — Design System v2.1.0

**Version:** 1.4.0  
**Status:** Approved implementation baseline  
**Precedence:** This addendum supersedes conflicting viewport and overlay placement statements in earlier sections.

## 1. Viewport and Global Layout

The application height contract is 100%, not 100dvh. html, body, #root, and App root use width: 100% and height: 100%. The parent height chain must be complete. App maximum width is 500px, centered horizontally. Body is not the page scrolling region. MainContent is the primary scrolling region and uses flex: 1 1 auto, min-width: 0, min-height: 0, overflow-y: auto, and overscroll-behavior: contain. Header, BottomNavigation, and BottomAction remain in normal flex flow. Do not use viewport height units for App or primary layout height.

## 2. Overlay DOM Placement

The approved placement is React Portal to document.body. Overlay is logically managed by App but rendered outside #root, avoiding clipping and width constraints from the application container.

```text
document
└── body
    ├── #root
    │   └── App
    │       └── AppContent
    └── OverlayPortal
        └── Overlay
            ├── Backdrop
            └── Panel
                ├── BottomSheet
                └── RightSheet
                    └── Cart
```

## 3. Overlay Concurrency

Only one overlay may be active at a time (exclusive policy). Opening another overlay replaces the active overlay. Route changes close the active overlay. Backdrop click, close control, and Escape dismiss the overlay. Clicking the panel does not dismiss it. Body scroll is locked while open and restored when closed.

## 4. RightSheet

RightSheet height is 100% of the full-screen Overlay. Desktop width is 400px; mobile width is 100%; breakpoint is 768px. CartHeader and CartFooter are non-scrolling. CartContent is the only internal scrolling region. No viewport height unit is used for RightSheet height.

## 5. Cart Access and Identity

Cart remains available through both the /cart route and RightSheet quick access. Both views use one shared cart state and the existing trx_cart LocalStorage key. Canonical item identity is the tuple product_id, selected_color, and selected_size. Legacy data is migrated backward-compatibly. Existing variant IDs may remain as API references but are not the sole identity key.

## 6. Design System Source of Truth

designSystem.json v2.1.0 is the source of truth for design tokens, viewport, layout, navigation, routes, overlay, RightSheet, cart contract, component dimensions, accessibility, motion, UI Kit policy, and runtime validation. designSystemAdapter.ts provides typed runtime access and validates required configuration and cross-section invariants.

## 7. Integration Boundary

The approved implementation target is main using selective recovery from feat/design-system-v2. The feature branch must not be merged wholesale. Backend and Supabase resources remain unchanged. Production deployment and merge to main require separate authorization.
