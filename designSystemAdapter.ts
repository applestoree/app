import Ajv2020 from 'ajv/dist/2020.js';
import designSystemSchema from './schemas/designSystem.schema.json';
import rawDesignSystem from './designSystem.json';

export type LayoutName = 'main' | 'standalone';
export type RouteName = 'home' | 'shop' | 'profile' | 'cart' | 'notification' | 'product' | 'checkout' | 'order-success' | 'not-found';
export type AppRoute =
  | { name: 'home' | 'profile' | 'cart' | 'notification' | 'checkout' | 'order-success' }
  | { name: 'shop'; category?: string }
  | { name: 'product'; id: string }
  | { name: 'not-found'; path: string };

export interface RouteDefinition {
  path: string;
  name: RouteName;
  page: string;
  layout: LayoutName;
  navigation: boolean;
  queryParams?: string[];
}
type RecordValue = Record<string, any>;
export interface DesignSystemConfig extends RecordValue {
  designSystem: { name: string; version: string; runtime: { strategy: string; source: string; adapter: string } };
  viewport: { minWidth: string; maxWidth: string; width: string; height: string };
  theme: { color: Record<string, string>; typography: { fontFamily: string; fallback: string[]; scale: Record<string, string> }; radius: Record<string, string>; spacing: Record<string, string>; shadow: Record<string, string> };
  layout: RecordValue;
  navigation: { bottomNavigation: { enabled: boolean; maxWidth: string; items: Array<{ id: string; label: string; icon: string; route: string; badge?: string }> } };
  components: RecordValue;
  routes: RouteDefinition[];
  overlay: RecordValue;
  rightSheet: RecordValue;
  cart: RecordValue;
}

function isRecord(value: unknown): value is RecordValue {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function requireRecord(parent: RecordValue, key: string, path: string): RecordValue {
  const value = parent[key];
  if (!isRecord(value)) throw new Error(`Invalid designSystem.json: ${path} must be an object.`);
  return value;
}
function requireString(parent: RecordValue, key: string, path: string): string {
  const value = parent[key];
  if (typeof value !== 'string' || value.trim() === '') throw new Error(`Invalid designSystem.json: ${path} must be a non-empty string.`);
  return value;
}
const schemaValidator = new Ajv2020({ allErrors: true, strict: false }).compile(designSystemSchema);

function validateDesignSystem(value: unknown): asserts value is DesignSystemConfig {
  if (!schemaValidator(value)) {
    const details = (schemaValidator.errors || []).map((error) => `${error.instancePath || '/'} ${error.message || 'is invalid'}`).join('; ');
    throw new Error(`Invalid designSystem.json: JSON Schema validation failed: ${details}`);
  }
  if (!isRecord(value)) throw new Error('Invalid designSystem.json: root must be an object.');
  const meta = requireRecord(value, 'designSystem', 'designSystem');
  if (meta.version !== '2.1.0') throw new Error('Invalid designSystem.json: expected version 2.1.0.');
  const viewport = requireRecord(value, 'viewport', 'viewport');
  for (const key of ['width', 'height', 'maxWidth']) requireString(viewport, key, `viewport.${key}`);
  if (viewport.height !== '100%') throw new Error('Invalid designSystem.json: viewport.height must be 100%.');
  if (viewport.maxWidth !== '500px') throw new Error('Invalid designSystem.json: viewport.maxWidth must be 500px.');
  const theme = requireRecord(value, 'theme', 'theme');
  const colors = requireRecord(theme, 'color', 'theme.color');
  for (const key of ['primary', 'background', 'surface', 'foreground', 'border', 'muted']) requireString(colors, key, `theme.color.${key}`);
  const typography = requireRecord(theme, 'typography', 'theme.typography');
  requireString(typography, 'fontFamily', 'theme.typography.fontFamily');
  if (!Array.isArray(typography.fallback)) throw new Error('Invalid designSystem.json: typography.fallback must be an array.');
  const layout = requireRecord(value, 'layout', 'layout');
  const root = requireRecord(layout, 'root', 'layout.root');
  if (root.height !== '100%' || root.width !== '100%') throw new Error('Invalid designSystem.json: layout.root must use 100% width and height.');
  const main = requireRecord(layout, 'mainLayout', 'layout.mainLayout');
  const standalone = requireRecord(layout, 'standaloneLayout', 'layout.standaloneLayout');
  if (main.height !== '100%' || standalone.height !== '100%') throw new Error('Invalid designSystem.json: layouts must use height 100%.');
  const mainContent = requireRecord(layout, 'mainContent', 'layout.mainContent');
  if (mainContent.minHeight !== 0 || mainContent.overflowY !== 'auto') throw new Error('Invalid designSystem.json: mainContent scrolling contract is invalid.');
  const body = requireRecord(layout, 'body', 'layout.body');
  const appLayout = requireRecord(layout, 'app', 'layout.app');
  if (body.height !== '100%' || appLayout.height !== '100%' || appLayout.maxWidth !== '500px') throw new Error('Invalid designSystem.json: body/App height or max-width contract is invalid.');
  const routes = value.routes;
  if (!Array.isArray(routes) || routes.length !== 9) throw new Error('Invalid designSystem.json: exactly nine route definitions are required.');
  const paths = routes.map((route) => isRecord(route) ? route.path : undefined);
  if (paths.some((path) => typeof path !== 'string') || new Set(paths).size !== paths.length) throw new Error('Invalid designSystem.json: route paths must be unique strings.');
  const requiredRoutes = ['/', '/shop', '/profile', '/cart', '/notification', '/product/:id', '/checkout', '/order-success', '*'];
  for (const path of requiredRoutes) if (!paths.includes(path)) throw new Error(`Invalid designSystem.json: missing route ${path}.`);
  for (const route of routes) {
    if (!isRecord(route) || typeof route.name !== 'string' || typeof route.page !== 'string' || (route.layout !== 'main' && route.layout !== 'standalone') || typeof route.navigation !== 'boolean') {
      throw new Error('Invalid designSystem.json: every route requires name, page, layout and navigation.');
    }
  }
  const navigation = requireRecord(value, 'navigation', 'navigation');
  const bottomNavigation = requireRecord(navigation, 'bottomNavigation', 'navigation.bottomNavigation');
  if (!Array.isArray(bottomNavigation.items) || bottomNavigation.items.length !== 5) throw new Error('Invalid designSystem.json: bottom navigation must have five items.');
  for (const item of bottomNavigation.items) {
    if (!isRecord(item) || typeof item.route !== 'string' || !routes.some((route) => route.path === item.route)) {
      throw new Error('Invalid designSystem.json: every navigation item must reference a registered route.');
    }
  }
  const overlay = requireRecord(value, 'overlay', 'overlay');
  if (overlay.architecture !== 'react-portal' || overlay.portalTarget !== 'document.body' || overlay.concurrency !== 'exclusive') throw new Error('Invalid designSystem.json: overlay architecture contract is invalid.');
  const z = requireRecord(overlay, 'zIndex', 'overlay.zIndex');
  if (typeof z.backdrop !== 'number' || typeof z.panel !== 'number' || z.panel <= z.backdrop) throw new Error('Invalid designSystem.json: overlay z-index ordering is invalid.');
  const rightSheet = requireRecord(value, 'rightSheet', 'rightSheet');
  if (rightSheet.height !== '100%' || rightSheet.width?.desktop !== '400px' || rightSheet.width?.mobile !== '100%') throw new Error('Invalid designSystem.json: RightSheet dimensions are invalid.');
  const sheetCart = requireRecord(rightSheet, 'cart', 'rightSheet.cart');
  const sheetContent = requireRecord(sheetCart, 'content', 'rightSheet.cart.content');
  if (sheetCart.header?.flexShrink !== 0 || sheetCart.footer?.flexShrink !== 0 || sheetContent.minHeight !== 0 || sheetContent.overflowY !== 'auto') throw new Error('Invalid designSystem.json: RightSheet cart scrolling contract is invalid.');
  if (overlay.dismiss?.backdropClick !== true || overlay.dismiss?.escapeKey !== true || overlay.dismiss?.routeChange !== true || overlay.dismiss?.panelClick !== false) throw new Error('Invalid designSystem.json: overlay dismissal contract is invalid.');
  const cart = requireRecord(value, 'cart', 'cart');
  const identity = cart.itemIdentity;
  if (JSON.stringify(identity) !== JSON.stringify(['product_id', 'selected_color', 'selected_size'])) throw new Error('Invalid designSystem.json: cart identity contract is invalid.');
  if (cart.storage?.key !== 'trx_cart' || cart.state?.sourceOfTruth !== 'shared-cart-state') throw new Error('Invalid designSystem.json: cart persistence or shared state contract is invalid.');
  const product = requireRecord(value, 'product', 'product');
  if (product.endpoint !== 'https://axednjikcambzbkxyqpp.supabase.co/functions/v1/app-get-products') throw new Error('Invalid designSystem.json: product API endpoint changed.');
  const uiKit = requireRecord(value, 'uiKit', 'uiKit');
  if (uiKit.framework !== 'react' || uiKit.styling !== 'tailwindcss' || uiKit.componentFoundation !== 'shadcn-ui' || uiKit.interactionPrimitives !== 'radix-ui' || uiKit.icons !== 'lucide-react') throw new Error('Invalid designSystem.json: UI Kit contract is invalid.');
  const accessibility = requireRecord(value, 'accessibility', 'accessibility');
  if (accessibility.minimumTouchTarget !== '44px' || accessibility.reducedMotion !== true) throw new Error('Invalid designSystem.json: accessibility contract is invalid.');
  const interaction = requireRecord(value, 'interaction', 'interaction');
  const motion = requireRecord(interaction, 'motion', 'interaction.motion');
  if (motion.defaultDuration !== '180ms' || motion.emphasizedDuration !== '240ms' || motion.respectReducedMotion !== true) throw new Error('Invalid designSystem.json: motion contract is invalid.');
  const components = requireRecord(value, 'components', 'components');
  const button = requireRecord(components, 'Button', 'components.Button');
  if (button.primaryColor !== colors.foreground) throw new Error('Invalid designSystem.json: Button.primaryColor must match theme.color.foreground.');
  const grid = requireRecord(components, 'ProductGrid', 'components.ProductGrid');
  if (grid.columns?.mobile !== 2 || grid.columns?.tablet !== 2 || grid.columns?.desktop !== 2) throw new Error('Invalid designSystem.json: ProductGrid must use two columns at all breakpoints.');
}
validateDesignSystem(rawDesignSystem);
export const designSystem = rawDesignSystem as DesignSystemConfig;
export const designTokens = designSystem.theme;
export const routeRegistry = designSystem.routes;
export function resolveAppRoute(rawPath: string): AppRoute {
  const cleaned = rawPath.replace(/^#/, '') || '/';
  const [pathname, search = ''] = cleaned.split('?');
  const params = new URLSearchParams(search);
  if (pathname.startsWith('/product/')) {
    const id = decodeURIComponent(pathname.slice('/product/'.length));
    if (id) return { name: 'product', id };
  }
  const match = routeRegistry.find((route) => route.path === pathname);
  if (match?.name === 'shop') return { name: 'shop', category: params.get('category') || undefined };
  if (match && match.name !== 'not-found') return { name: match.name } as AppRoute;
  return { name: 'not-found', path: pathname };
}
export function getRouteDefinition(name: RouteName): RouteDefinition {
  const route = routeRegistry.find((item) => item.name === name);
  if (!route) throw new Error(`Route "${name}" is missing from designSystem.json.`);
  return route;
}
export function getLayoutDefinition(layout: 'main'): DesignSystemConfig['layout']['mainLayout'];
export function getLayoutDefinition(layout: 'standalone'): DesignSystemConfig['layout']['standaloneLayout'];
export function getLayoutDefinition(layout: LayoutName) {
  return layout === 'main' ? designSystem.layout.mainLayout : designSystem.layout.standaloneLayout;
}

export function applyDesignSystemTokens(target: HTMLElement = document.documentElement): void {
  const { color, typography, radius, spacing, shadow } = designSystem.theme;
  const variables: Record<string, string> = {
    '--ds-color-primary': color.primary,
    '--ds-color-primary-foreground': color.primaryForeground,
    '--ds-color-background': color.background,
    '--ds-color-surface': color.surface,
    '--ds-color-surface-secondary': color.surfaceSecondary,
    '--ds-color-foreground': color.foreground,
    '--ds-color-border': color.border,
    '--ds-color-muted': color.muted,
    '--ds-color-secondary-foreground': color.secondaryForeground,
    '--ds-color-success': color.success,
    '--ds-color-warning': color.warning,
    '--ds-color-danger': color.danger,
    '--ds-color-disabled': color.disabled,
    '--ds-font-family': [typography.fontFamily, ...typography.fallback].join(', '),
    '--ds-font-size-xs': typography.scale.xs,
    '--ds-font-size-sm': typography.scale.sm,
    '--ds-font-size-base': typography.scale.base,
    '--ds-font-size-lg': typography.scale.lg,
    '--ds-font-size-xl': typography.scale.xl,
    '--ds-font-size-2xl': typography.scale['2xl'],
    '--ds-font-size-3xl': typography.scale['3xl'],
    '--ds-radius-sm': radius.sm,
    '--ds-radius-md': radius.md,
    '--ds-radius-lg': radius.lg,
    '--ds-radius-xl': radius.xl,
    '--ds-spacing-xs': spacing.xs,
    '--ds-spacing-sm': spacing.sm,
    '--ds-spacing-md': spacing.md,
    '--ds-spacing-lg': spacing.lg,
    '--ds-shadow-sm': shadow.sm,
    '--ds-shadow-md': shadow.md,
    '--ds-shadow-lg': shadow.lg,
    '--ds-motion-default': designSystem.interaction.motion.defaultDuration,
    '--ds-motion-emphasized': designSystem.interaction.motion.emphasizedDuration,
    '--ds-motion-easing': designSystem.interaction.motion.easing
  };
  for (const [name, value] of Object.entries(variables)) {
    if (typeof value === 'string' && value) target.style.setProperty(name, value);
  }
}
