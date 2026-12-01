import { redirect, notFound } from "next/navigation";
import { fn_obtenerAppPrincipal, fn_obtenerIdPrimeraSeccion } from "@/compartido/configuracion/apps-catalog";
import { fn_exigirCatalogoApp } from "@/compartido/configuracion/require-app-catalog";

type PropsPagina = {
    params: Promise<{ appId: string }>;
};

/**
 * Entrada a una app principal: redirige a la primera sección del catálogo del usuario.
 */
export default async function PaginaAppPrincipal({ params }: PropsPagina) {
    const { appId: v_idApp } = await params;
    const v_catalogo = await fn_exigirCatalogoApp(`/home/${v_idApp}`);
    const v_app = fn_obtenerAppPrincipal(v_idApp, v_catalogo);

    if (!v_app) redirect("/unauthorized");

    const v_idPrimeraSeccion = fn_obtenerIdPrimeraSeccion(v_idApp, v_catalogo);
    if (!v_idPrimeraSeccion) return notFound();

    redirect(`/home/${v_idApp}/${v_idPrimeraSeccion}`);
}
