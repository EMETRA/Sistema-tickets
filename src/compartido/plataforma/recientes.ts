"use client";
import { useCallback, useMemo, useSyncExternalStore } from "react";
import type { CatalogoApps } from "@/compartido/configuracion/catalogoApps";
import { useAlmacenAutenticacion } from "@/compartido/estado/useAlmacenAutenticacion";

/**
 * Módulos de aplicaciones visitados recientemente. Se guardan en este navegador y por cuenta: si
 * dos personas usan el mismo equipo, cada una ve solo los suyos.
 */
export type ModuloReciente = { path: string; title: string; area: string; at: number };
const EVENTO_RECIENTES = "panel-recientes";
/** Clave anterior, compartida por todas las cuentas del navegador; se borra al leer. */
const CLAVE_SIN_CUENTA = "panel-recientes";

type IdUsuario = string | number | null | undefined;

const fn_obtenerClave = (v_idUsuario: IdUsuario) =>
    v_idUsuario == null || v_idUsuario === "" ? null : `panel-recientes:${v_idUsuario}`;

function fn_interpretar(v_crudo: string): ModuloReciente[] {
    try {
        const v_interpretado = JSON.parse(v_crudo);
        return Array.isArray(v_interpretado) ? v_interpretado.slice(0, 8) : [];
    } catch {
        return [];
    }
}

function fn_leerCrudo(v_clave: string | null): string {
    if (!v_clave) return "[]";
    try {
        localStorage.removeItem(CLAVE_SIN_CUENTA);
        return localStorage.getItem(v_clave) || "[]";
    } catch {
        return "[]";
    }
}

const fn_idUsuarioActual = () => useAlmacenAutenticacion.getState().getUserId();

/** Recientes de la cuenta con sesión; sin sesión no hay recientes. */
export function fn_leerRecientes(): ModuloReciente[] {
    return fn_interpretar(fn_leerCrudo(fn_obtenerClave(fn_idUsuarioActual())));
}

export function fn_recordarModulo(entry: Omit<ModuloReciente, "at">) {
    const v_clave = fn_obtenerClave(fn_idUsuarioActual());
    if (!v_clave) return;
    try {
        const v_siguiente = [
            { ...entry, at: Date.now() },
            ...fn_leerRecientes().filter((r) => r.path !== entry.path),
        ].slice(0, 8);
        localStorage.setItem(v_clave, JSON.stringify(v_siguiente));
        window.dispatchEvent(new Event(EVENTO_RECIENTES));
    } catch {
        /* almacenamiento no disponible: se omite sin afectar la navegación */
    }
}

/**
 * Solo los recientes que siguen en el catálogo de la cuenta: un acceso retirado no se ofrece. Las
 * rutas tienen la forma /home/<aplicación>/<sección>/<módulo>.
 */
export function fn_filtrarRecientesDelCatalogo(
    v_recientes: ModuloReciente[],
    v_catalogo: CatalogoApps | null | undefined,
): ModuloReciente[] {
    if (!v_catalogo) return [];
    return v_recientes.filter((r) => {
        const [, v_inicio, v_app, v_seccion, v_modulo] = String(r.path).split("/");
        return (
            v_inicio === "home" &&
            !!v_catalogo[v_app]?.sections[v_seccion]?.modules.some((m) => m.id === v_modulo)
        );
    });
}

const fn_suscribir = (notify: () => void) => {
    window.addEventListener(EVENTO_RECIENTES, notify);
    window.addEventListener("storage", notify);
    return () => {
        window.removeEventListener(EVENTO_RECIENTES, notify);
        window.removeEventListener("storage", notify);
    };
};

/** Recientes de la cuenta con sesión (se actualizan al abrir módulos, también en otras pestañas). */
export function useRecientes(): ModuloReciente[] {
    const v_clave = fn_obtenerClave(useAlmacenAutenticacion((s) => s.userId));
    const fn_obtenerInstantanea = useCallback(() => fn_leerCrudo(v_clave), [v_clave]);
    const v_crudo = useSyncExternalStore(fn_suscribir, fn_obtenerInstantanea, () => "[]");
    return useMemo(() => fn_interpretar(v_crudo), [v_crudo]);
}
