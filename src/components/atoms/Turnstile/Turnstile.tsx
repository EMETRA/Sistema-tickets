"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import styles from "./Turnstile.module.scss";

/**
 * Props para el componente Turnstile
 */
export interface PropsTurnstile {
    /** Callback cuando el captcha se valida exitosamente */
    onSuccess: (token: string) => void;
    /** Callback cuando hay error */
    onError?: (error: string) => void;
    /** Callback cuando el token expira */
    onExpire?: () => void;
    /** Si el componente está deshabilitado */
    disabled?: boolean;
    /** Clase personalizada */
    className?: string;
}

type MensajeTurnstileRemoto = {
    type: "turnstile-token";
    token: string;
};

const LONGITUD_MIN_TOKEN = 20;
const MENSAJE_ERROR_CARGA_TURNSTILE = "No se pudo cargar el captcha. Por favor, intenta de nuevo.";

function fn_interpretarMensajeRemoto(data: unknown): MensajeTurnstileRemoto | null {
    let v_carga: unknown = data;

    if (typeof data === "string") {
        try {
            v_carga = JSON.parse(data);
        } catch {
            return null;
        }
    }

    if (!v_carga || typeof v_carga !== "object") return null;

    const v_datosMensaje = v_carga as Record<string, unknown>;
    if (v_datosMensaje.type !== "turnstile-token") return null;
    if (typeof v_datosMensaje.token !== "string" || v_datosMensaje.token.length < LONGITUD_MIN_TOKEN) {
        return null;
    }

    return { type: "turnstile-token", token: v_datosMensaje.token };
}

/** Turnstile de panel-emetra (mismo valor en todos los ambientes). */
const URL_INCRUSTADO_TURNSTILE = "https://panel-emetra.muniguate.com/app/turnstile";

function fn_resolverOrigenIncrustado(embedUrl: string): string | null {
    try {
        return new URL(embedUrl).origin;
    } catch {
        return null;
    }
}

function fn_construirOrigenIframe(embedUrl: string, parentOrigin: string): string {
    try {
        const v_url = new URL(embedUrl);
        v_url.searchParams.set("parentOrigin", parentOrigin);
        return v_url.toString();
    } catch {
        return embedUrl;
    }
}

/**
 * Turnstile remoto embebido vía iframe (panel-emetra).
 * El token se recibe por postMessage con el contrato `{ type: "turnstile-token", token }`.
 */
export const Turnstile: React.FC<PropsTurnstile> = ({ onSuccess, onError, disabled = false, className }) => {
    const v_urlIncrustado = URL_INCRUSTADO_TURNSTILE;
    const v_origenIncrustado = useMemo(() => fn_resolverOrigenIncrustado(v_urlIncrustado), [v_urlIncrustado]);

    const v_refIframe = useRef<HTMLIFrameElement>(null);
    const v_refDeshabilitada = useRef(disabled);
    const v_refManejadorError = useRef(onError);

    const [v_esErrorCarga, fn_asignarEsErrorCarga] = useState(false);
    // El origen de la página solo existe en el navegador (null al renderizar en el servidor).
    const v_origenPadre = useSyncExternalStore(
        () => () => {},
        () => window.location.origin,
        () => null,
    );
    const v_origenIframe =
        v_origenIncrustado && v_origenPadre ? fn_construirOrigenIframe(v_urlIncrustado, v_origenPadre) : null;

    useEffect(() => {
        v_refDeshabilitada.current = disabled;
        v_refManejadorError.current = onError;
    }, [disabled, onError]);

    useEffect(() => {
        if (!v_origenIncrustado) v_refManejadorError.current?.(MENSAJE_ERROR_CARGA_TURNSTILE);
    }, [v_origenIncrustado]);

    const fn_manejarMensaje = useCallback(
        (event: MessageEvent) => {
            if (!v_origenIncrustado || event.origin !== v_origenIncrustado) return;
            if (event.source !== v_refIframe.current?.contentWindow) return;
            if (v_refDeshabilitada.current) return;

            const v_mensaje = fn_interpretarMensajeRemoto(event.data);
            if (!v_mensaje) return;

            onSuccess(v_mensaje.token);
        },
        [v_origenIncrustado, onSuccess],
    );

    useEffect(() => {
        window.addEventListener("message", fn_manejarMensaje);
        return () => window.removeEventListener("message", fn_manejarMensaje);
    }, [fn_manejarMensaje]);

    const fn_manejarErrorIframe = useCallback(() => {
        fn_asignarEsErrorCarga(true);
        v_refManejadorError.current?.(MENSAJE_ERROR_CARGA_TURNSTILE);
    }, []);

    if (!v_origenIncrustado || !v_origenIframe) {
        return (
            <div className={`${styles.turnstile} ${className || ""}`}>
                <p className={styles.loadError} role="alert">
                    {MENSAJE_ERROR_CARGA_TURNSTILE}
                </p>
            </div>
        );
    }

    return (
        <div className={`${styles.turnstile} ${disabled ? styles.disabled : ""} ${className || ""}`}>
            {v_esErrorCarga && (
                <p className={styles.loadError} role="alert">
                    {MENSAJE_ERROR_CARGA_TURNSTILE}
                </p>
            )}
            <iframe
                ref={v_refIframe}
                className={styles.iframe}
                src={v_origenIframe}
                title="Verificación de seguridad Turnstile"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                onLoad={() => fn_asignarEsErrorCarga(false)}
                onError={fn_manejarErrorIframe}
            />
            {disabled && <div className={styles.overlay} aria-hidden />}
        </div>
    );
};

export default Turnstile;
