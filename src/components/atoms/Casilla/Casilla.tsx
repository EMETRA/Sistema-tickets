"use client";

import React, { forwardRef, useImperativeHandle, useRef } from "react";
import classNames from "classnames";
import styles from "./Casilla.module.scss";
import { PropsCasilla } from "./tipos";
import { Icono } from "../Icono";

/**
 * Componente de checkbox reutilizable con diferentes estados.
 *
 * @param {CheckboxProps} props - Las propiedades del componente de checkbox.
 * @returns {JSX.Element} El componente de checkbox renderizado.
 */
const Casilla = forwardRef<HTMLInputElement, PropsCasilla>(
    ({ className, state = "default", errorMessage, label, id, size = 16, ...props }, ref) => {
        // Referencia interna al checkbox
        const v_refCasilla = useRef<HTMLInputElement>(null);

        // Combina la referencia interna con la referencia pasada
        useImperativeHandle(ref, () => v_refCasilla.current as HTMLInputElement, []);

        // Generar un ID único si no se proporciona
        const v_idCasilla = id || `checkbox-${label}`;

        // Construir las clases CSS dinámicamente usando classnames
        const v_clasesContenedor = classNames(
            styles.Container,
            {
                [styles.ContainerError]: state === "error",
                [styles.ContainerDisabled]: state === "disabled",
            },
            className,
        );

        return (
            <div className={styles.Wrapper}>
                <label htmlFor={v_idCasilla} className={v_clasesContenedor}>
                    <input
                        ref={v_refCasilla}
                        type="checkbox"
                        id={v_idCasilla}
                        className={styles.HiddenCheckbox}
                        disabled={state === "disabled"}
                        {...props}
                    />
                    <div
                        className={styles.CheckboxButton}
                        style={{
                            width: size,
                            height: size,
                            minWidth: size,
                            minHeight: size,
                        }}
                    >
                        <Icono name="check-solid" size={size * 0.7} className={styles.CheckIcon} />
                    </div>
                    {label && <span className={styles.Label}>{label}</span>}
                </label>
                {state === "error" && errorMessage && (
                    <span className={styles.ErrorMessage}>{errorMessage}</span>
                )}
            </div>
        );
    },
);

Casilla.displayName = "Checkbox";

export default Casilla;
