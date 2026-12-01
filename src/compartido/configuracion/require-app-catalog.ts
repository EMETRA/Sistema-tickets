import { redirect } from "next/navigation";
import { getAppsCatalog } from "@/compartido/api/graphql/aplicaciones/getAppsCatalog";
import { canAccessAppPath } from "@/compartido/configuracion/apps-access";
import type { AppsCatalog } from "@/compartido/configuracion/apps-catalog";

/**
 * Catálogo del usuario autenticado para una ruta /home/{appId}/...
 * Si el nodo no está en ese catálogo, redirige a /unauthorized.
 */
export async function requireAppCatalog(pathname: string): Promise<AppsCatalog> {
    const catalog = await getAppsCatalog();

    if (!canAccessAppPath(pathname, catalog)) {
        redirect("/unauthorized");
    }

    return catalog;
}
