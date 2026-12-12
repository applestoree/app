# Implementation Plan — Design System v2.1.0

**Repository:** applestoree/app  
**Base and target:** main  
**Recovery source:** feat/design-system-v2  
**Implementation branch:** feat/design-system-v2.1.0  
**Status:** Approved; implementation in progress

## Phase 0 — Audit
Refresh branch heads, compare changes, inspect source files, dependencies, routes, cart storage, Vite, and Actions. Record recovery matrix and conflicts.

## Phase 1 — Selective Recovery
Restore only required runtime files from feat/design-system-v2. Do not merge the feature branch wholesale or remove main's architecture history.

## Phase 2 — Configuration and Schema
Add designSystem.json v2.1.0 and JSON Schema. Preserve existing runtime key compatibility where practical. Ensure 100% layout height, Portal overlay, RightSheet, routes, cart identity, and token contracts.

## Phase 3 — Adapter
Implement typed config, fail-fast validation, cross-section checks, route resolution, layout access, and CSS custom-property application.

## Phase 4 — Runtime and Layout
Restore App.tsx, Vite entry, CSS, package manifest, TypeScript config, and GitHub Pages setup. Apply 100% parent height chain, 500px App max-width, and MainContent-only scrolling.

## Phase 5 — Overlay
Implement shared exclusive overlay state, React Portal to document.body, backdrop dismissal, Escape handling, body scroll lock, focus trap, focus restoration, and route-change dismissal.

## Phase 6 — RightSheet Cart
Add quick access from header. Use 100% panel height, 400px desktop width, 100% mobile width, fixed header/footer, and scrollable CartContent.

## Phase 7 — Cart Migration
Retain trx_cart. Normalize legacy cart records into product_id + selected_color + selected_size identity. Preserve variantId as API reference. Ensure Cart Page and RightSheet use the same provider state.

## Phase 8 — UI Integration
Configure shadcn conventions, Tailwind token bridge, Lucide icon usage, two-column ProductGrid, and minimum 44px touch targets. Do not add unnecessary component frameworks.

## Phase 9 — Regression
Verify all nine routes, product API loading, variant selection, cart operations, wishlist, checkout handoff, and order summary. Do not change Supabase.

## Phase 10 — CI Verification
Run TypeScript typecheck and Vite production build through the repository CI workflow. Fix failures and rerun.

## Phase 11 — Final Review
Review the diff, test evidence, branch status, and GAP closure. Open a PR targeting main. Do not merge or deploy without separate authorization.

## Rollback
Keep changes on feat/design-system-v2.1.0 until review. Use phase-scoped commits. Preserve the original main branch and feature recovery source. Never force-push.

## Authorization Boundary
Implementation and PR preparation are authorized. Merge to main, production deployment, and Supabase changes are not authorized by this plan.
