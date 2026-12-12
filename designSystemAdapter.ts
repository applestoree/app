import rawDesignSystem from './designSystem.json';

type LayoutName = 'main' | 'standalone';
export type RouteName = 'home' | 'shop' | 'profile' | 'cart' | 'notification' | 'product' | 'checkout' | 'order-success' | 'not-found';
export type AppRoute =
 | { name: 'home' | 'profile' | 'cart' | 'notification' | 'checkout' | 'order-success' }
 | { name: 'shop'; category?: string }
 | { name: 'product'; id: string }
 | { name: 'not-found'; path: string };
interface RouteDefinition { path: string; name: RouteName; page: string; layout: LayoutName; navigation: boolean; }
interface DesignSystemConfig {
 designSystem: { name: string; version: string; runtime: { strategy: string; source: string; adapter: string } };
 viewport: { minWidth: string; maxWidth: string; width: string; minHeight: string };
 theme: { color: Record<string,string>; typography: { fontFamily: string; fallback: string[] }; radius: Record<string,string>; spacing: Record<string,string> };
 layout: { mainLayout: { header: boolean; content: boolean; bottomNavigation: boolean }; standaloneLayout: { header: boolean; content: boolean; bottomNavigation: boolean; bottomAction: boolean | 'optional' } };
 navigation: { bottomNavigation: { enabled: boolean; maxWidth: string; items: Array<{ id: string; label: string; icon: string; route: string; badge?: string }> } };
 components: { Header: { defaultHeight: string; spaciousHeight: string }; BottomNavigation: { iconSize: string; labelSize: string }; ProductCard: { variants: Record<string,{imageAspectRatio:string}> }; ProductGrid: { columns: {mobile:number;tablet:number;desktop:number}; breakpoints: {tablet:string;desktop:string}; gap:string } };
 routes: RouteDefinition[];
}
function isRecord(value: unknown): value is Record<string,unknown> { return typeof value === 'object' && value !== null && !Array.isArray(value); }
function validateDesignSystem(value: unknown): asserts value is DesignSystemConfig {
 if (!isRecord(value) || !isRecord(value.designSystem) || value.designSystem.version !== '2.0.0') throw new Error('Invalid designSystem.json: expected designSystem.version 2.0.0.');
 if (!Array.isArray(value.routes) || value.routes.length === 0) throw new Error('Invalid designSystem.json: routes must be a non-empty array.');
 const paths=value.routes.map(route=>isRecord(route)?route.path:undefined);
 if(paths.some(path=>typeof path!=='string') || new Set(paths).size!==paths.length) throw new Error('Invalid designSystem.json: route paths must be strings and unique.');
 for(const route of value.routes) if(!isRecord(route)||typeof route.name!=='string'||typeof route.page!=='string'||(route.layout!=='main'&&route.layout!=='standalone')||typeof route.navigation!=='boolean') throw new Error('Invalid designSystem.json: each route requires name, page, layout and navigation.');
}
validateDesignSystem(rawDesignSystem);
export const designSystem=rawDesignSystem as DesignSystemConfig;
export const designTokens=designSystem.theme;
export const routeRegistry=designSystem.routes;
export function resolveAppRoute(rawPath:string):AppRoute {
 const cleaned=rawPath.replace(/^#/,'')||'/'; const [pathname,search='']=cleaned.split('?'); const params=new URLSearchParams(search);
 if(routeRegistry.some(route=>route.name==='product')&&pathname.startsWith('/product/')) { const id=decodeURIComponent(pathname.slice('/product/'.length)); if(id)return {name:'product',id}; }
 const match=routeRegistry.find(route=>route.path===pathname);
 if(match?.name==='shop')return {name:'shop',category:params.get('category')||undefined};
 if(match)return {name:match.name} as AppRoute;
 return {name:'not-found',path:pathname};
}
export function getRouteDefinition(name:RouteName):RouteDefinition { const route=routeRegistry.find(item=>item.name===name); if(!route)throw new Error(`Route "${name}" is missing from designSystem.json.`); return route; }
export function getLayoutDefinition(layout: 'main'): DesignSystemConfig['layout']['mainLayout'];
export function getLayoutDefinition(layout: 'standalone'): DesignSystemConfig['layout']['standaloneLayout'];
export function getLayoutDefinition(layout: LayoutName) {
 return layout === 'main' ? designSystem.layout.mainLayout : designSystem.layout.standaloneLayout;
}
