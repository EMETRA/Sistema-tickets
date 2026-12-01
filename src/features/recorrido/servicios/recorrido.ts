"use client";
import { useSyncExternalStore } from "react";
import { VERSION_RECORRIDO } from "@/compartido/configuracion/recorridoGuiado";

/** Estado del recorrido guiado: se recuerda por navegador, como el tema. */
const CLAVE = "panel-recorrido";
const OYENTES = new Set<() => void>();
let v_estaAbierto = false;

const fn_emitir = () => OYENTES.forEach((l) => l());

export function fn_esRecorridoVisto() {
    try {
        return (localStorage.getItem(CLAVE) || "").startsWith(VERSION_RECORRIDO + ":");
    } catch {
        return true;
    }
}

export function fn_iniciarRecorrido() {
    v_estaAbierto = true;
    fn_emitir();
}

export function fn_cerrarRecorrido(result: "completado" | "omitido") {
    v_estaAbierto = false;
    try {
        localStorage.setItem(CLAVE, `${VERSION_RECORRIDO}:${result}`);
    } catch {
        /* sin almacenamiento: se volverá a ofrecer la próxima vez */
    }
    fn_emitir();
}

export function useRecorridoAbierto() {
    return useSyncExternalStore(
        (notify) => {
            OYENTES.add(notify);
            return () => OYENTES.delete(notify);
        },
        () => v_estaAbierto,
        () => false,
    );
}
