# Implementation Plan — designSystem.json v2.0.0

**Target branch:** `feat/design-system-v2`  
**Base:** `main`  
**Scope:** frontend only; no backend/Supabase changes.

## Work packages
| ID | Work | Files | Verification |
|---|---|---|---|
| WP-01 | Finalize JSON v2.0.0 and align actual routes/layouts/navigation | `designSystem.json` | JSON parse; unique paths |
| WP-02 | Add typed runtime adapter and validation | `designSystemAdapter.ts` | TypeScript review; invalid-config cases |
| WP-03 | Connect router to centralized route registry | `App.tsx` | Hash routes, query and path params |
| WP-04 | Connect main/standalone layout flags | `App.tsx` | Header/nav visibility and scroll |
| WP-05 | Connect navigation entries and badges | `App.tsx` | Five destinations and live counts |
| WP-06 | Connect ProductCard ratio and ProductGrid settings | `App.tsx` | Standard/featured ratios; breakpoints |
| WP-07 | Regression audit | changed files | Build and smoke test |

## Sequence
1. Update JSON with v2.0.0 metadata, actual route inventory, five nav items, guest mode, and truthful checkout/PWA status.
2. Add adapter types, runtime validation, route resolver, and layout accessors.
3. Replace duplicated route parsing with adapter resolution.
4. Make layout, navigation, product media ratio, and grid read adapter configuration.
5. Preserve page components, store state, local storage keys, API endpoint, checkout handoff, and existing commerce behavior.
6. Review diff for scope leakage.
7. Run `npm run build`; run TypeScript checks and manual browser smoke tests where an execution environment is available.

## Regression checklist
- [ ] Home, Shop, Profile, Cart, Notification
- [ ] Product detail with encoded item_group_id
- [ ] Shop category query parameter
- [ ] Checkout and Order Success
- [ ] Unknown path fallback
- [ ] Main layout: header + content + bottom nav
- [ ] Standalone layout: header + content, no bottom nav
- [ ] Cart/unread badges use store counts
- [ ] Cart/wishlist persistence unchanged
- [ ] Product API and WhatsApp checkout unchanged
- [ ] Responsive grid at mobile/tablet/desktop
- [ ] No horizontal overflow
- [ ] No backend/Supabase changes

## Risks and controls
- Large, coupled `App.tsx`: make narrow edits.
- JSON module support depends on Vite configuration; verify production build.
- Registry must reference only existing page components.
- Do not claim backend validation or PWA support without evidence.
- If build execution is unavailable through GitHub tools, mark it pending rather than claiming success.

## Definition of done
Adapter is wired into the live UI, acceptance criteria pass, build verification succeeds, and branch changes remain within planned frontend/configuration files.
