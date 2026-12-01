"use client";

import React, { forwardRef } from "react";
import classNames from "classnames";
import styles from "./Button.module.scss";
import { PropsBoton } from "./types";
import { Icono } from "../Icon";

/**
 * Componente de botón reutilizable con diferentes variantes, colores y estados.
 *
 * @param {ButtonProps} props - Las propiedades del componente de botón.
 * @returns {JSX.Element} El componente de botón renderizado.
 */
const Boton = forwardRef<HTMLButtonElement, PropsBoton>(
    (
        {
            variant = "contained",
            color = "default",
            rounded = false,
            fullWidth = false,
            state = "default",
            className,
            children,
            loadingText = "Cargando...",
            icon,
            left = false,
            ...props
        },
        ref,
    ) => {
        // Determinar si el botón está deshabilitado
        const v_estaDeshabilitado = state === "disabled" || state === "loading";

        // Construir las clases CSS dinámicamente usando classnames
        const v_clasesBoton = classNames(
            styles.Button,
            styles[`Button--${variant}`],
            styles[`Button--${color}`],
            {
                [styles["Button--rounded"]]: rounded && (variant === "contained" || variant === "outlined"),
                [styles["Button--fullWidth"]]: fullWidth,
                [styles["Button--disabled"]]: state === "disabled",
                [styles["Button--loading"]]: state === "loading",
            },
            className,
        );

        return (
            <button ref={ref} className={v_clasesBoton} disabled={v_estaDeshabilitado} {...props}>
                {state === "loading" ? (
                    loadingText
                ) : (
                    <>
                        {icon && left && <Icono name={icon} variant="status" size={20} />}
                        {children}
                        {icon && !left && <Icono name={icon} variant="status" size={20} />}
                    </>
                )}
            </button>
        );
    },
);

Boton.displayName = "Button";

export default Boton;
