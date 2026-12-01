import {
    CatalogoApps,
    fn_resolverRutaApp,
    fn_esRutaAppConocida,
} from "@/compartido/configuracion/apps-catalog";

/**
 * Gate de autorización para rutas bajo /home/{appId}/...
 * El catálogo del usuario es la allowlist: el path tiene que existir en él.
 * Paths fuera de ese contexto → true (los cubre canAccessPath por rol).
 * Sin catálogo, las rutas de app se niegan (fallo cerrado).
 */
export function fn_puedeAccederRutaApp(pathname: string, catalog?: CatalogoApps | null): boolean {
    const v_resuelto = fn_resolverRutaApp(pathname);

    if (!v_resuelto) return true;

    if (!catalog) return false;

    return fn_esRutaAppConocida(pathname, catalog);
}
