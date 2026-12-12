# App Architecture Requirement

**Version:** 1.1.0  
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
    └── RightSidebar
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
| `RightSidebar` | Panel overlay dari kanan |
| `Cart` | Konten keranjang belanja |
| `CartHeader` | Header keranjang |
| `CartContent` | Daftar item keranjang |
| `CartFooter` | Area aksi bawah keranjang |

## 4. Global Layout Rules

Root menjadi acuan dimensi dan perilaku layout.

| Property | Value |
|---|---|
| Width | `100%` |
| Height | `100%` |
| Max-width | `500px` |
| Display | `flex` |
| Flex direction | `column` |
| Overflow | `hidden` |
| Horizontal alignment | `center` |

### 4.1 Layout Inheritance

`MainLayout` dan `StandaloneLayout` wajib mengikuti aturan Root.

| Property | Root | MainLayout | StandaloneLayout |
|---|---:|---:|---:|
| Width | 100% | 100% | 100% |
| Height | 100% | 100% | 100% |
| Max-width | 500px | 500px | 500px |
| Display | flex | flex | flex |
| Flex direction | column | column | column |
| Overflow | hidden | hidden | hidden |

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

Overlay merupakan bagian global dari App dan berada di atas MainLayout maupun StandaloneLayout.

### Structure

```text
Overlay
├── BottomSheet
└── RightSidebar
    └── Cart
```

### Rules

1. Overlay tidak memengaruhi dimensi layout utama.
2. Overlay menggunakan posisi fixed.
3. Overlay ditampilkan berdasarkan state visibilitas.
4. Overlay berada di atas konten halaman.
5. Overlay tidak ikut scrolling MainContent.
6. Body scrolling dikunci ketika overlay terbuka.
7. BottomSheet dan RightSidebar merupakan komponen overlay terpisah.

## 9. RightSidebar Specification

RightSidebar digunakan sebagai container untuk Cart.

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
RightSidebar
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

1. Sidebar muncul dari sisi kanan.
2. Animasi menggunakan slide transition.
3. Backdrop gelap ditampilkan ketika sidebar terbuka.
4. Klik backdrop menutup sidebar.
5. Tombol Close menutup sidebar.
6. CartContent dapat di-scroll secara vertikal.
7. CartHeader dan CartFooter tidak ikut scroll.
8. Body scrolling dikunci selama sidebar terbuka.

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
html,
body,
#root {
  width: 100%;
  height: 100%;
  margin: 0;
}

#root,
.main-layout,
.standalone-layout {
  width: 100%;
  height: 100%;
  max-width: 500px;
  margin-inline: auto;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.main-content {
  flex: 1;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
}

.overlay {
  position: fixed;
  inset: 0;
  pointer-events: none;
}

.right-sidebar {
  position: fixed;
  top: 0;
  right: 0;
  width: 400px;
  height: 100dvh;
}

@media (max-width: 767px) {
  .right-sidebar {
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
9. BottomSheet dan RightSidebar merupakan komponen overlay terpisah.
10. Cart berada di dalam RightSidebar.
11. RightSidebar menggunakan ukuran responsif.
12. CartContent menjadi area scrollable Cart.
13. CartHeader dan CartFooter tidak ikut scroll.
14. Overlay tidak mengubah dimensi layout utama.
15. ProductDetail menggunakan route `/product/:id`.
16. Unknown route menampilkan NotFound.
17. Setiap route harus mendukung direct URL access.

## 17. Acceptance Criteria

### 17.1 Root and Layout

- [ ] Root memiliki tinggi 100%.
- [ ] Root menggunakan flex column.
- [ ] Lebar maksimum 500px.
- [ ] MainLayout mengikuti standar Root.
- [ ] StandaloneLayout mengikuti standar Root.

### 17.2 MainContent

- [ ] MainContent menggunakan `flex: 1`.
- [ ] MainContent memiliki `min-height: 0`.
- [ ] MainContent dapat scroll vertikal.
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
- [ ] RightSidebar dapat ditampilkan sebagai overlay.
- [ ] Body scrolling dikunci ketika overlay terbuka.

### 17.5 RightSidebar Cart

- [ ] Desktop menggunakan lebar 400px.
- [ ] Mobile menggunakan lebar 100%.
- [ ] Sidebar muncul dari kanan.
- [ ] Backdrop dapat menutup sidebar.
- [ ] Tombol Close dapat menutup sidebar.
- [ ] CartContent dapat di-scroll.
- [ ] CartHeader tetap berada di atas.
- [ ] CartFooter tetap berada di bawah.

## 18. Scope Boundary

### Included

- App component hierarchy.
- MainLayout dan StandaloneLayout.
- Global layout rules.
- MainContent scrolling.
- Route registry.
- Page-to-layout mapping.
- Navigation mapping.
- Global Overlay.
- BottomSheet container.
- RightSidebar.
- Cart structure.
- Responsive sidebar behavior.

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
| Global Layout Rules | v1.1 | Finalized |
| Route Mapping | v1.0 | Finalized |
| ProductDetail URL | v1.0 | Finalized |
| Overlay Architecture | v1.0 | Finalized |
| RightSidebar Cart | v1.0 | Finalized |
| App Architecture Requirement | v1.1.0 | FINAL |

### Final Architecture Decision

App menggunakan dua layout utama (`MainLayout` dan `StandaloneLayout`) serta satu Global Overlay container (`Overlay`) yang menampung `BottomSheet` dan `RightSidebar` dengan `Cart`.

**Implementation Status:** Belum diimplementasikan. Dokumen ini menjadi acuan requirement untuk tahap Technical Specification dan Implementation Plan.
