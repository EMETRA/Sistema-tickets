"use client";

import React, { forwardRef, useImperativeHandle, useRef } from "react";
import classNames from "classnames";
import styles from "./AreaTexto.module.scss";
import { PropsAreaTexto } from "./tipos";

/**
 * Componente de área de texto reutilizable con diferentes estados.
 *
 * @param {TextAreaProps} props - Las propiedades del componente de textarea.
 * @returns {JSX.Element} El componente de textarea renderizado.
 */
const AreaTexto = forwardRef<HTMLTextAreaElement, PropsAreaTexto>(
    ({ className, state = "default", errorMessage, ...props }, ref) => {
        // Referencia interna al textarea
        const v_refAreaTexto = useRef<HTMLTextAreaElement>(null);

        // Combina la referencia interna con la referencia pasada
        useImperativeHandle(ref, () => v_refAreaTexto.current as HTMLTextAreaElement, []);

        // Construir las clases CSS dinámicamente usando classnames
        const v_clasesAreaTexto = classNames(
            styles.TextArea,
            {
                [styles.TextAreaError]: state === "error",
            },
            className,
        );

        return (
            <>
                <textarea
                    ref={v_refAreaTexto}
                    className={v_clasesAreaTexto}
                    disabled={state === "disabled"}
                    {...props}
                />
                {state === "error" && errorMessage && (
                    <span className={styles.ErrorMessage}>{errorMessage}</span>
                )}
            </>
        );
    },
);

AreaTexto.displayName = "TextArea";

export default AreaTexto;
