"use client";
import { useEffect, useSyncExternalStore } from "react";

/** Preferencia de apariencia del panel (se guarda en este navegador). */
export type PreferenciaTema = "light" | "dark" | "system";
export const CLAVE_TEMA = "panel-tema";

const OYENTES = new Set<() => void>();
const fn_obtenerMedios = () =>
    typeof window !== "undefined" ? window.matchMedia("(prefers-color-scheme: dark)") : null;

export function fn_leerTema(): PreferenciaTema {
    try {
        const v_valor = localStorage.getItem(CLAVE_TEMA);
        return v_valor === "dark" || v_valor === "system" ? v_valor : "light";
    } catch {
        return "light";
    }
}

/** Tema efectivo: resuelve «Según el sistema» con la preferencia del equipo. */
export function fn_resolverTema(preference: PreferenciaTema): "light" | "dark" {
    if (preference === "system") return fn_obtenerMedios()?.matches ? "dark" : "light";
    return preference;
}

export function fn_aplicarTema(preference: PreferenciaTema) {
    const v_raiz = document.documentElement;
    v_raiz.dataset.theme = fn_resolverTema(preference);
    v_raiz.dataset.themePreference = preference;
}

export function fn_asignarTema(preference: PreferenciaTema) {
    try {
        localStorage.setItem(CLAVE_TEMA, preference);
    } catch {
        /* sin almacenamiento: se aplica solo en esta sesión */
    }
    fn_aplicarTema(preference);
    OYENTES.forEach((l) => l());
}

export function usePreferenciaTema(): PreferenciaTema {
    return useSyncExternalStore(
        (notify) => {
            OYENTES.add(notify);
            return () => OYENTES.delete(notify);
        },
        fn_leerTema,
        () => "light",
    );
}

/** Mantiene «Según el sistema» sincronizado si el equipo cambia de claro a oscuro. */
export function useSincronizarTema() {
    const v_preferencia = usePreferenciaTema();
    useEffect(() => {
        // Lee lo guardado, no el valor del render: al hidratar, el hook aún entrega el valor del
        // servidor («light») y aplicarlo hacía parpadear el modo oscuro.
        fn_aplicarTema(fn_leerTema());
        if (v_preferencia !== "system") return;
        const v_consulta = fn_obtenerMedios();
        const fn_actualizar = () => fn_aplicarTema("system");
        v_consulta?.addEventListener("change", fn_actualizar);
        return () => v_consulta?.removeEventListener("change", fn_actualizar);
    }, [v_preferencia]);
}

/* ── Accesibilidad: tamaño del texto, contraste y animaciones ────────────
   Se guardan en este navegador y se aplican como atributos de <html>
   (data-text-size, data-contrast, data-motion); los estilos viven en
   theme/accessibility.css. */
export type TamanoTexto = "normal" | "large" | "xlarge";
export type PreferenciaContraste = "normal" | "more";
export type PreferenciaMovimiento = "system" | "reduce";
export type PreferenciasAccesibilidad = {
    textSize: TamanoTexto;
    contrast: PreferenciaContraste;
    motion: PreferenciaMovimiento;
};

const CLAVES_ACCESIBILIDAD: {
    [K in keyof PreferenciasAccesibilidad]: {
        key: string;
        attr: string;
        values: readonly PreferenciasAccesibilidad[K][];
    };
} = {
    textSize: { key: "panel-texto", attr: "textSize", values: ["normal", "large", "xlarge"] },
    contrast: { key: "panel-contraste", attr: "contrast", values: ["normal", "more"] },
    motion: { key: "panel-animaciones", attr: "motion", values: ["system", "reduce"] },
};

function fn_leerPreferencia<K extends keyof PreferenciasAccesibilidad>(
    name: K,
): PreferenciasAccesibilidad[K] {
    const { key: v_clave, values: v_valores } = CLAVES_ACCESIBILIDAD[name];
    try {
        const v_valor = localStorage.getItem(v_clave) as PreferenciasAccesibilidad[K] | null;
        return v_valor && v_valores.includes(v_valor) ? v_valor : v_valores[0];
    } catch {
        return v_valores[0];
    }
}

let v_instantaneaAccesibilidad: PreferenciasAccesibilidad | null = null;
const PREDETERMINADOS_ACCESIBILIDAD: PreferenciasAccesibilidad = {
    textSize: "normal",
    contrast: "normal",
    motion: "system",
};

export function fn_leerAccesibilidad(): PreferenciasAccesibilidad {
    const v_siguiente = {
        textSize: fn_leerPreferencia("textSize"),
        contrast: fn_leerPreferencia("contrast"),
        motion: fn_leerPreferencia("motion"),
    };
    if (
        !v_instantaneaAccesibilidad ||
        v_instantaneaAccesibilidad.textSize !== v_siguiente.textSize ||
        v_instantaneaAccesibilidad.contrast !== v_siguiente.contrast ||
        v_instantaneaAccesibilidad.motion !== v_siguiente.motion
    )
        v_instantaneaAccesibilidad = v_siguiente;
    return v_instantaneaAccesibilidad;
}

/**
 * Factor real con el que el navegador escala la interfaz (1 sin zoom).
 * Sirve para convertir medidas de getBoundingClientRect a px de CSS y para
 * saber si vh/vw se multiplican con el zoom (Chrome y Firefox sí).
 */
export function fn_medirEscalaUi() {
    if (typeof document === "undefined") return { scale: 1, viewport: 1 };
    const v_sonda = document.createElement("div");
    v_sonda.style.cssText =
        "position:fixed;left:0;top:0;width:100px;height:100vh;visibility:hidden;pointer-events:none";
    document.body.appendChild(v_sonda);
    const v_rectangulo = v_sonda.getBoundingClientRect();
    v_sonda.remove();
    return {
        scale: v_rectangulo.width / 100 || 1,
        viewport: window.innerHeight ? v_rectangulo.height / window.innerHeight : 1,
    };
}

function fn_sincronizarAmpliacionVentana() {
    const v_raiz = document.documentElement;
    v_raiz.style.removeProperty("--vp-zoom");
    const { viewport: v_ventana } = fn_medirEscalaUi();
    const v_esperado = parseFloat(getComputedStyle(v_raiz).getPropertyValue("--vp-zoom")) || 1;
    if (Math.abs(v_ventana - v_esperado) > 0.01) v_raiz.style.setProperty("--vp-zoom", v_ventana.toFixed(4));
}

function fn_aplicarAccesibilidad(prefs: PreferenciasAccesibilidad) {
    const v_raiz = document.documentElement;
    for (const v_nombre of Object.keys(CLAVES_ACCESIBILIDAD) as (keyof PreferenciasAccesibilidad)[])
        v_raiz.dataset[CLAVES_ACCESIBILIDAD[v_nombre].attr] = prefs[v_nombre];
    fn_sincronizarAmpliacionVentana();
}

export function fn_asignarAccesibilidad<K extends keyof PreferenciasAccesibilidad>(
    name: K,
    value: PreferenciasAccesibilidad[K],
) {
    try {
        localStorage.setItem(CLAVES_ACCESIBILIDAD[name].key, value);
    } catch {
        /* sin almacenamiento: se aplica solo en esta sesión */
    }
    fn_aplicarAccesibilidad({ ...fn_leerAccesibilidad(), [name]: value });
    OYENTES.forEach((l) => l());
}

export function useAccesibilidad(): PreferenciasAccesibilidad {
    return useSyncExternalStore(
        (notify) => {
            OYENTES.add(notify);
            return () => OYENTES.delete(notify);
        },
        fn_leerAccesibilidad,
        () => PREDETERMINADOS_ACCESIBILIDAD,
    );
}

/** Aplica el tema y las preferencias guardadas (al hidratar y al cambiar de pestaña). */
export function fn_aplicarPreferenciasAlmacenadas() {
    fn_aplicarTema(fn_leerTema());
    fn_aplicarAccesibilidad(fn_leerAccesibilidad());
}

/** Reaplica las preferencias de accesibilidad (p. ej. tras cambiarlas en otra pestaña). */
export function useSincronizarAccesibilidad() {
    const v_preferencias = useAccesibilidad();
    useEffect(() => {
        fn_aplicarAccesibilidad(fn_leerAccesibilidad()); // lo guardado, no el valor por defecto de la hidratación

        const fn_manejarAlmacenamiento = (e: StorageEvent) => {
            if (
                e.key &&
                [CLAVE_TEMA, ...Object.values(CLAVES_ACCESIBILIDAD).map((k) => k.key)].includes(e.key)
            ) {
                fn_aplicarTema(fn_leerTema());
                OYENTES.forEach((l) => l());
            }
        };
        window.addEventListener("storage", fn_manejarAlmacenamiento);
        // El zoom móvil cambia con el ancho (media query): volver a medir.
        window.addEventListener("resize", fn_sincronizarAmpliacionVentana);
        return () => {
            window.removeEventListener("storage", fn_manejarAlmacenamiento);
            window.removeEventListener("resize", fn_sincronizarAmpliacionVentana);
        };
    }, [v_preferencias]);
}

const ARRANQUE_ACCESIBILIDAD = Object.values(CLAVES_ACCESIBILIDAD)
    .map(
        ({ key, attr, values }) =>
            `v=localStorage.getItem("${key}");r.dataset.${attr}=${JSON.stringify(values)}.indexOf(v)>=0?v:"${values[0]}";`,
    )
    .join("");

/** Script previo al pintado: evita el destello claro (y saltos de tamaño) al cargar. */
export const SCRIPT_ARRANQUE_TEMA = `(function(){try{var r=document.documentElement,v;var p=localStorage.getItem("${CLAVE_TEMA}")||"light";var d=p==="dark"||(p==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);r.dataset.theme=d?"dark":"light";r.dataset.themePreference=p;${ARRANQUE_ACCESIBILIDAD}}catch(e){}})();`;
