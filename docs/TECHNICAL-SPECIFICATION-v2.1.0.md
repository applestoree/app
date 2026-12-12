# Technical Specification — Design System v2.1.0

**Repository:** applestoree/app  
**Target:** main  
**Status:** Approved; implementation in progress  
**Configuration source:** designSystem.json

## Objective
Restore the application runtime selectively from feat/design-system-v2 and implement the v2.1.0 configuration, typed adapter, global layout, Portal overlays, RightSheet Cart, and backward-compatible cart identity migration. Preserve existing commerce behavior and do not modify Supabase.

## Architecture
- designSystem.json is the single source of truth for design and runtime configuration.
- designSystemAdapter.ts provides typed access, runtime validation, and CSS token application.
- React + TypeScript + Vite + Tailwind CSS.
- shadcn/ui component conventions, Radix UI interaction primitive policy, Lucide React icons.
- Existing hash routing, product API, LocalStorage persistence, and GitHub Pages build remain.

## Viewport and Layout
- html, body, #root, and App root use width/height 100%.
- App max-width 500px, centered.
- Body does not scroll.
- MainContent uses flex: 1 1 auto; min-width: 0; min-height: 0; overflow-y: auto; overscroll-behavior: contain.
- Header, BottomNavigation, and BottomAction remain in normal flex flow.
- No viewport height units for App or primary layout height.

## Overlay
- React createPortal to document.body.
- Exclusive concurrency: one active overlay.
- Backdrop and panel z-index: 1000 and 1001.
- Backdrop click, close button, Escape, and route changes dismiss.
- Panel click does not dismiss.
- Lock and restore body scroll.
- Dialog semantics, focus movement, focus trap, and focus restoration.

## RightSheet
- Fixed full-screen overlay; panel height 100%.
- Desktop width 400px; mobile width 100%; breakpoint 768px.
- CartHeader and CartFooter are fixed within the panel flex layout.
- CartContent is the only scrollable panel region.
- Checkout available from the sheet and /cart page.

## Routes
Retain nine routes: /, /shop, /profile, /cart, /notification, /product/:id, /checkout, /order-success, and *.

## Cart
- Shared cart state for CartPage and RightSheet.
- Existing LocalStorage key trx_cart retained.
- Canonical identity: product_id + selected_color + selected_size.
- variantId remains a variant reference, not the sole identity.
- Migrate legacy records without inventing missing color or size values.
- Preserve valid quantities, product data, and existing cart contents.

## Product API
Keep the existing GET endpoint: https://axednjikcambzbkxyqpp.supabase.co/functions/v1/app-get-products

No mock products, API replacement, database changes, Edge Function changes, or Supabase configuration changes.

## UI Kit and Tokens
Minimal Premium Commerce; neutral surfaces, restrained shadows, consistent geometry, high-contrast text, and comfortable density. Minimum touch target 44px. Motion 180ms default / 240ms emphasized, ease-out, with reduced-motion support. ProductGrid remains two columns at all breakpoints within the 500px app container.

## Validation
Adapter validates version, viewport, theme, layout, routes, navigation references, overlay placement and z-index, RightSheet dimensions, cart identity and persistence, product endpoint, and component grid configuration. Invalid configuration must fail with actionable errors.

## Non-goals
No new commerce features, no authentication, no marketplace, no live chat, no backend work, no production deployment, and no merge to main without separate authorization.

## Definition of Done
- JSON and schema are valid.
- Adapter compiles and validates the full required contract.
- Layout and Portal overlay behavior match specifications.
- Cart migration and shared state pass tests.
- All nine routes remain available.
- Product API remains unchanged and no mock products are introduced.
- Typecheck and production build pass.
- No backend or Supabase changes.
