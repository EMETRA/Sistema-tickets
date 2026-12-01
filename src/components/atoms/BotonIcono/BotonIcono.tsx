"use client";

import React, { forwardRef } from "react";
import classNames from "classnames";
import styles from "./BotonIcono.module.scss";
import { PropsBotonIcono } from "./tipos";
import { Icono } from "../Icono";

/**
 * Componente de botón con icono que admite estados default, hover, disabled y loading.
 *
 * @param {IconButtonProps} props - Las propiedades del componente IconButton.
 * @returns {JSX.Element} El componente IconButton renderizado.
 */
export const BotonIcono = forwardRef<HTMLButtonElement, PropsBotonIcono>(
    (
        {
            icon,
            size = 24,
            disabled = false,
            loading = false,
            onClick,
            borderless = false,
            squared_borded,
            className,
            iconColor,
            ...props
        },
        ref,
    ) => {
        // El botón está deshabilitado si disabled=true O loading=true
        const v_estaDeshabilitado = disabled || loading;

        /**
         * Manejar el clic del botón
         */
        const fn_manejarClic = () => {
            if (!v_estaDeshabilitado && onClick) {
                onClick();
            }
        };

        // Construir las clases CSS dinámicamente
        const v_clasesBoton = classNames(
            styles.IconButton,
            {
                [styles.Loading]: loading,
                [styles.Disabled]: v_estaDeshabilitado,
                [styles.Borderless]: borderless,
                [styles.SquaredBordered]: squared_borded,
            },
            className,
        );
        return (
            <button
                ref={ref}
                type="button"
                onClick={fn_manejarClic}
                disabled={v_estaDeshabilitado}
                className={v_clasesBoton}
                {...props}
            >
                <Icono name={icon} variant="action" size={size} color={iconColor} />
            </button>
        );
    },
);

BotonIcono.displayName = "IconButton";

export default BotonIcono;
