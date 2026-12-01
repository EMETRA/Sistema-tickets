import { fn_obtenerCatalogoAppsPublico, type CatalogoApps } from "@/compartido/configuracion/catalogoApps";
import { NOMBRE_COOKIE_AUTENTICACION } from "@/compartido/autenticacion/constantes";
import { CATALOGO_FICTICIO_APPS } from "./catalogoApps.ficticio";
import { fn_obtenerEndpointGraphql } from "@/compartido/api/config/entorno";
import { headers, cookies } from "next/headers";

export class ErrorCatalogoApps extends Error {
    constructor(readonly status: number) {
        super(
            status === 401
                ? "Inicia sesión para consultar tus aplicaciones."
                : "No se pudo consultar el catálogo de aplicaciones.",
        );
    }
}

export async function fn_obtenerCatalogoApps(): Promise<CatalogoApps> {
    if (process.env.TICKETS_PLATFORM_ENABLED !== "true")
        return fn_obtenerCatalogoAppsPublico(CATALOGO_FICTICIO_APPS);
    const v_entrante = await headers();
    // Una navegación RSC lleva cookie; el BFF recibe Authorization. El API valida
    // el token en ambos casos. Una cabecera inválida nunca se sustituye por otra identidad.
    const v_explicito = v_entrante.get("authorization");
    const v_cookie =
        v_explicito === null ? (await cookies()).get(NOMBRE_COOKIE_AUTENTICACION)?.value : undefined;
    const v_autorizacion = v_explicito ?? (v_cookie ? "Bearer " + v_cookie : "");
    if (!/^Bearer [^\s]{1,8192}$/.test(v_autorizacion)) throw new ErrorCatalogoApps(401);
    try {
        const v_origen = new URL(fn_obtenerEndpointGraphql());
        v_origen.pathname = v_origen.pathname.replace(/\/graphql\/?$/, "") + "/platform/catalog";
        v_origen.search = "";
        v_origen.hash = "";
        const v_respuesta = await fetch(v_origen, {
            headers: { Authorization: v_autorizacion },
            cache: "no-store",
            redirect: "error",
            signal: AbortSignal.timeout(15000),
        });
        if (!v_respuesta.ok)
            throw new ErrorCatalogoApps(
                v_respuesta.status === 401 ? 401 : v_respuesta.status === 403 ? 403 : 503,
            );
        if (!v_respuesta.headers.get("content-type")?.includes("application/json"))
            throw new ErrorCatalogoApps(502);
        const v_catalogo = await v_respuesta.json();
        if (!v_catalogo || typeof v_catalogo !== "object" || Array.isArray(v_catalogo))
            throw new ErrorCatalogoApps(502);
        return fn_obtenerCatalogoAppsPublico(v_catalogo);
    } catch (error) {
        if (error instanceof ErrorCatalogoApps) throw error;
        throw new ErrorCatalogoApps(503);
    }
}
