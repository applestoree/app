# Technical Specification — designSystem.json v2.0.0

## Status and scope
- Repository: `applestoree/app`; target branch `feat/design-system-v2`.
- Frontend-only: React 19, Vite 6, TypeScript 5.8, Tailwind CSS 4.
- No Supabase schema, Edge Function, API contract, or backend changes.
- `designSystem.json` is the runtime configuration source; `designSystemAdapter.ts` provides typed access and fail-fast validation.
- Existing commerce behavior and page components must be preserved.

## Architecture
1. JSON is imported by a TypeScript adapter.
2. Adapter validates version, required route fields, and unique route paths at module initialization.
3. Components consume adapter exports rather than duplicating route, layout, navigation, and component configuration.
4. JSON contains declarative data only; React retains rendering and interaction behavior.
5. Invalid configuration throws a descriptive error.

## Runtime contract
- Version: `2.0.0`; strategy: hybrid (JSON + TypeScript adapter).
- Mobile-first viewport: minimum 320px, maximum application width 500px, dynamic viewport height.
- Neutral light theme; Plus Jakarta Sans with configured system fallbacks.
- Main layout: Header + Content + BottomNavigation.
- Standalone layout: Header + Content + optional BottomAction; no BottomNavigation.
- Bottom navigation: Home, Shop, Cart, Notification, Profile; Cart and Notification badges bind to existing store counts.
- Navigation remains static in document flow (not fixed, sticky, or overlay).
- Header: 56px default and 72px spacious.
- ProductCard media: standard 1:1; featured 16:10.
- ProductGrid: 2 mobile, 3 tablet, 4 desktop columns; 12px gap.

## Central route registry
| Path | Name | Page | Layout |
|---|---|---|---|
| / | home | HomePage | main |
| /shop | shop | ShopPage | main |
| /profile | profile | ProfilePage | main |
| /cart | cart | CartPage | main |
| /notification | notification | NotificationPage | main |
| /product/:id | product | ProductDetailPage | standalone |
| /checkout | checkout | CheckoutPage | standalone |
| /order-success | order-success | OrderSuccessPage | standalone |
| * | not-found | NotFoundPage | standalone |

Shop category remains a query parameter; product ID remains a path parameter; existing hash routing is retained.

## Commerce and authentication
- Guest mode; Supabase Auth disabled.
- Existing local cart/wishlist persistence is unchanged.
- Product API remains the product source of truth.
- Checkout retains the current WhatsApp handoff.
- Price display is client-side; shipping/discount backend validation is explicitly unverified.
- No backend behavior is added or inferred.

## PWA
Installability, manifest, service worker, and offline fallback are marked not verified and disabled in this runtime contract until implemented and tested.

## Adapter API
- `designSystem`: validated typed configuration.
- `designTokens`: theme configuration.
- `routeRegistry`: route definitions.
- `resolveAppRoute(path)`: resolves static routes, shop query, product ID, and fallback.
- `getRouteDefinition(name)`: returns route metadata or throws.
- `getLayoutDefinition(name)`: returns main/standalone layout metadata.

## Acceptance criteria
1. JSON is imported through the adapter.
2. Invalid version, duplicate paths, or malformed route definitions fail validation.
3. All current routes resolve to existing page components.
4. Layout behavior matches the contract.
5. Five navigation entries and live badges are JSON-driven.
6. Product media ratio and grid settings are JSON-driven.
7. Guest mode and current cart, wishlist, product, and checkout behavior remain intact.
8. No backend files or remote Supabase resources are modified.
9. Production build succeeds and manual route/responsive checks pass.

## Verification limitations
Source edits through GitHub do not prove browser rendering. Build and browser checks must run in CI or a checked-out environment. PWA and backend validation remain out of scope.
