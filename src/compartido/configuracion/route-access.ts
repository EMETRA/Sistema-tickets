import { RolUsuario } from "@/compartido/tipos/roles";
import { CONFIGURACION_PAGINAS, PLANTILLAS_ROL } from "@/compartido/configuracion/navigation";

/**
 * Paths base permitidos por rol, derivados de ROLE_LAYOUTS + PAGES_CONFIG.
 * Las rutas del espacio requieren sesión; su alcance se verifica con permisos del API.
 */
function fn_obtenerRutasPermitidasParaRol(role: RolUsuario): string[] {
    const v_plantilla = PLANTILLAS_ROL[role] ?? PLANTILLAS_ROL.USUARIO;

    return v_plantilla
        .map((pageId) => CONFIGURACION_PAGINAS[pageId]?.path)
        .filter((path): path is string => Boolean(path));
}

/**
 * Indica si un rol puede acceder a un pathname.
 * Match por igualdad o prefijo (p.ej. /home → /home/informatica/..., /equipo → /equipo/123).
 * Rutas no listadas en ROLE_LAYOUTS se deniegan.
 */
export function fn_puedeAccederRuta(role: RolUsuario | null | undefined, pathname: string): boolean {
    if (!role) return false;
    if (
        pathname.startsWith("/espacio/") ||
        pathname === "/ayuda" ||
        pathname === "/mi-perfil" ||
        pathname === "/notificaciones" ||
        pathname === "/ajustes"
    )
        return true;

    const v_rutasPermitidas = fn_obtenerRutasPermitidasParaRol(role);

    return v_rutasPermitidas.some((basePath) => {
        if (pathname === basePath) return true;
        if (pathname.startsWith(`${basePath}/`)) return true;
        return false;
    });
}
