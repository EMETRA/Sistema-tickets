"use client";

import React, { useState } from "react";
import classNames from "classnames";
import { Boton } from "../../atoms/Boton";
import { Entrada } from "../../atoms/Entrada";
import { fn_interpretarIdYoutube, fn_convertirAUrlYoutube } from "@/compartido/utilidades/youtube";
import type { PropsCampoEnlaceYoutube } from "./tipos";
import styles from "./CampoEnlaceYoutube.module.scss";

export const ERROR_ENLACE_YOUTUBE =
    "Ingresa un enlace válido de un video de YouTube. No se aceptan Shorts ni transmisiones en vivo.";

/**
 * Campo para agregar un video de YouTube por enlace (los videos no se suben como archivo).
 * Acepta solo videos normales (helpers/youtube.ts). Se agrega con el botón o con Enter.
 */
const CampoEnlaceYoutube: React.FC<PropsCampoEnlaceYoutube> = ({
    id,
    label = "¿Es un video? Pega el enlace de YouTube",
    buttonLabel = "Agregar video",
    disabled = false,
    onAdd,
    className,
}) => {
    const [v_valor, fn_asignarValor] = useState("");
    const [v_error, fn_asignarError] = useState<string | null>(null);

    const fn_agregar = () => {
        const v_idYoutube = fn_interpretarIdYoutube(v_valor);
        if (!v_idYoutube) {
            fn_asignarError(ERROR_ENLACE_YOUTUBE);
            return;
        }
        onAdd(fn_convertirAUrlYoutube(v_idYoutube), v_idYoutube);
        fn_asignarValor("");
        fn_asignarError(null);
    };

    return (
        <div className={classNames(styles.YouTubeLinkField, className)}>
            <label htmlFor={id} className={styles.label}>
                {label}
            </label>
            <div className={styles.row}>
                <div className={styles.input}>
                    <Entrada
                        id={id}
                        type="url"
                        inputMode="url"
                        autoComplete="off"
                        placeholder="https://www.youtube.com/watch?v=..."
                        value={v_valor}
                        state={disabled ? "disabled" : v_error ? "error" : "default"}
                        errorMessage={v_error ?? undefined}
                        aria-invalid={Boolean(v_error)}
                        onChange={(e) => {
                            fn_asignarValor(e.target.value);
                            if (v_error) fn_asignarError(null);
                        }}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                e.preventDefault();
                                fn_agregar();
                            }
                        }}
                    />
                </div>
                <Boton
                    type="button"
                    variant="outlined"
                    rounded
                    onClick={fn_agregar}
                    state={disabled || v_valor.trim() === "" ? "disabled" : "default"}
                    className={styles.button}
                >
                    {buttonLabel}
                </Boton>
            </div>
        </div>
    );
};

export default CampoEnlaceYoutube;
