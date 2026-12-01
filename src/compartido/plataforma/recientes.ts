"use client";
import { useMemo, useSyncExternalStore } from "react";

/** Módulos de aplicaciones visitados recientemente (solo en este navegador). */
export type ModuloReciente = { path: string; title: string; area: string; at: number };
const CLAVE_RECIENTES = "panel-recientes";

export function fn_leerRecientes(): ModuloReciente[] {
    try {
        const v_crudo = JSON.parse(localStorage.getItem(CLAVE_RECIENTES) || "[]");
        return Array.isArray(v_crudo) ? v_crudo.slice(0, 8) : [];
    } catch {
        return [];
    }
}

export function fn_recordarModulo(entry: Omit<ModuloReciente, "at">) {
    try {
        const v_siguiente = [
            { ...entry, at: Date.now() },
            ...fn_leerRecientes().filter((r) => r.path !== entry.path),
        ].slice(0, 8);
        localStorage.setItem(CLAVE_RECIENTES, JSON.stringify(v_siguiente));
        window.dispatchEvent(new Event(CLAVE_RECIENTES));
    } catch {
        /* almacenamiento no disponible: se omite sin afectar la navegación */
    }
}

const fn_obtenerInstantanea = () => {
    try {
        return localStorage.getItem(CLAVE_RECIENTES) || "[]";
    } catch {
        return "[]";
    }
};
const fn_suscribir = (notify: () => void) => {
    window.addEventListener(CLAVE_RECIENTES, notify);
    window.addEventListener("storage", notify);
    return () => {
        window.removeEventListener(CLAVE_RECIENTES, notify);
        window.removeEventListener("storage", notify);
    };
};

/** Recientes como estado de React (se actualizan al abrir módulos, también en otras pestañas). */
export function useRecientes(): ModuloReciente[] {
    const v_crudo = useSyncExternalStore(fn_suscribir, fn_obtenerInstantanea, () => "[]");
    return useMemo(() => {
        try {
            const v_interpretado = JSON.parse(v_crudo);
            return Array.isArray(v_interpretado) ? v_interpretado.slice(0, 8) : [];
        } catch {
            return [];
        }
    }, [v_crudo]);
}
