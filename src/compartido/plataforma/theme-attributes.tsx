"use client";
import { useLayoutEffect } from "react";
import { fn_aplicarPreferenciasAlmacenadas } from "./theme";

/**
 * React 19 reaplica los atributos de <html> al hidratar y puede quitar los que
 * puso el script de arranque (tema, tamaño del texto, contraste). Esto los
 * restituye antes del primer pintado y luego habilita las transiciones, para
 * que el modo oscuro o la letra grande no «destellen» al cargar.
 */
export function AtributosTema() {
    useLayoutEffect(() => {
        fn_aplicarPreferenciasAlmacenadas();
        const v_marco = requestAnimationFrame(() => {
            document.documentElement.dataset.ready = "true";
        });
        return () => cancelAnimationFrame(v_marco);
    }, []);
    return null;
}
