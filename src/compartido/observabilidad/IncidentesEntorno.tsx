"use client";
import { useEffect } from "react";
import { useAlmacenAutenticacion } from "@/compartido/estado/useAlmacenAutenticacion";
const CLAVE = "tickets-runtime-pending";
const CODIGOS = ["JS_RUNTIME_ERROR", "JS_REJECTION", "REACT_RENDER_ERROR"];
type Evento = { referencia: string; codigo: string; operacion: string };
function fn_obtenerPendiente(): Evento[] {
    try {
        const v_datos: unknown = JSON.parse(localStorage.getItem(CLAVE) || "[]");
        if (!Array.isArray(v_datos)) return [];
        return v_datos
            .filter((value: unknown): value is Evento => {
                if (!value || typeof value !== "object") return false;
                const v_evento = value as Record<string, unknown>;
                return (
                    typeof v_evento.codigo === "string" &&
                    CODIGOS.includes(v_evento.codigo) &&
                    typeof v_evento.referencia === "string" &&
                    /^[a-f0-9-]{36}$/.test(v_evento.referencia) &&
                    typeof v_evento.operacion === "string" &&
                    /^(home|mis-tickets|aplicaciones|espacio|mod04|mod05|mod06)$/.test(v_evento.operacion)
                );
            })
            .slice(-50);
    } catch {
        return [];
    }
}

let v_estaVaciando = false;
async function fn_vaciar() {
    const v_token = useAlmacenAutenticacion.getState().token;
    if (!v_token || v_estaVaciando) return;
    v_estaVaciando = true;
    try {
        for (const v_evento of fn_obtenerPendiente()) {
            const v_respuesta = await fetch("/api/platform/client-errors", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: "Bearer " + v_token,
                },
                body: JSON.stringify(v_evento),
                signal: AbortSignal.timeout(5000),
            });
            if (!v_respuesta.ok) break;
            const v_resultado = (await v_respuesta.json()) as { encolada?: boolean };
            if (!v_resultado.encolada) break;
            localStorage.setItem(
                CLAVE,
                JSON.stringify(fn_obtenerPendiente().filter((e) => e.referencia !== v_evento.referencia)),
            );
        }
    } catch {
        /* Se reintenta con la sesión vigente; nunca se guarda el token. */
    } finally {
        v_estaVaciando = false;
    }
}
export function fn_reportarIncidenteEntorno(codigo: string) {
    if (typeof window === "undefined" || !CODIGOS.includes(codigo)) return;
    const v_ruta = window.location.pathname;
    const v_idModulo = v_ruta.match(/\/(mod04|mod05|mod06)(?:\/|$)/)?.[1];
    const v_raiz = v_ruta.split("/")[1];
    const v_operacion =
        v_idModulo || (["home", "mis-tickets", "aplicaciones", "espacio"].includes(v_raiz) ? v_raiz : "home");
    try {
        const v_eventos = fn_obtenerPendiente();
        if (!v_eventos.some((e) => e.codigo === codigo && e.operacion === v_operacion))
            localStorage.setItem(
                CLAVE,
                JSON.stringify(
                    [...v_eventos, { referencia: crypto.randomUUID(), codigo, operacion: v_operacion }].slice(
                        -50,
                    ),
                ),
            );
    } catch {
        return;
    }
    void fn_vaciar();
}
export function IncidentesEntorno() {
    const v_token = useAlmacenAutenticacion((s) => s.token);
    useEffect(() => {
        const fn_obtenerError = () => fn_reportarIncidenteEntorno("JS_RUNTIME_ERROR");
        const fn_obtenerRechazo = () => fn_reportarIncidenteEntorno("JS_REJECTION");
        window.addEventListener("error", fn_obtenerError);
        window.addEventListener("unhandledrejection", fn_obtenerRechazo);
        window.addEventListener("online", fn_vaciar);
        const v_temporizador = window.setInterval(() => void fn_vaciar(), 30000);
        void fn_vaciar();
        return () => {
            window.removeEventListener("error", fn_obtenerError);
            window.removeEventListener("unhandledrejection", fn_obtenerRechazo);
            window.removeEventListener("online", fn_vaciar);
            window.clearInterval(v_temporizador);
        };
    }, [v_token]);
    return null;
}
