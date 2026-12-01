import { redirect } from "next/navigation";
import { fn_obtenerCatalogoApps } from "@/compartido/api/graphql/aplicaciones/obtenerCatalogoApps";
import { fn_puedeAccederRutaApp } from "@/compartido/configuracion/accesoApps";
import type { CatalogoApps } from "@/compartido/configuracion/catalogoApps";

/**
 * Catálogo del usuario autenticado para una ruta /home/{appId}/...
 * Si el nodo no está en ese catálogo, redirige a /unauthorized.
 */
export async function fn_exigirCatalogoApp(pathname: string): Promise<CatalogoApps> {
    const v_catalogo = await fn_obtenerCatalogoApps();

    if (!fn_puedeAccederRutaApp(pathname, v_catalogo)) {
        redirect("/unauthorized");
    }

    return v_catalogo;
}
