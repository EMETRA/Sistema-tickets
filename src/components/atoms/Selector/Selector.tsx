"use client";

import React, { forwardRef, useImperativeHandle, useRef } from "react";
import classNames from "classnames";
import styles from "./Selector.module.scss";
import { PropsSelector, OpcionSelector, GrupoOpcionesSelector } from "./tipos";

/**
 * Componente de select reutilizable con diferentes estados.
 *
 * @param {SelectProps} props - Las propiedades del componente de select.
 * @returns {JSX.Element} El componente de select renderizado.
 */
const Selector = forwardRef<HTMLSelectElement, PropsSelector>(
    ({ className, state = "default", errorMessage, placeholder, options, ...props }, ref) => {
        // Referencia interna al select
        const v_refSeleccion = useRef<HTMLSelectElement>(null);

        // Combina la referencia interna con la referencia pasada
        useImperativeHandle(ref, () => v_refSeleccion.current as HTMLSelectElement, []);

        // Construir las clases CSS dinámicamente usando classnames
        const v_clasesSeleccion = classNames(
            styles.Select,
            {
                [styles.SelectError]: state === "error",
                [styles.SelectDisabled]: state === "disabled",
            },
            className,
        );

        // Verificar si options tiene grupos
        const v_esAgrupado = options.length > 0 && "options" in options[0];

        // Renderizar las opciones
        const fn_dibujarOpciones = () => {
            if (v_esAgrupado) {
                // Opciones agrupadas
                return (options as GrupoOpcionesSelector[]).map((group, groupIndex) => (
                    <optgroup key={groupIndex} label={group.label}>
                        {group.options.map((option) => (
                            <option
                                className={styles.option}
                                key={option.value}
                                value={option.value}
                                disabled={option.disabled}
                            >
                                {option.label}
                            </option>
                        ))}
                    </optgroup>
                ));
            } else {
                // Opciones simples
                return (options as OpcionSelector[]).map((option) => (
                    <option
                        className={styles.option}
                        key={option.value}
                        value={option.value}
                        disabled={option.disabled}
                    >
                        {option.label}
                    </option>
                ));
            }
        };

        return (
            <div className={styles.Wrapper}>
                <div className={styles.SelectContainer}>
                    <select
                        ref={v_refSeleccion}
                        className={v_clasesSeleccion}
                        disabled={state === "disabled"}
                        {...props}
                    >
                        {placeholder && (
                            <option className={styles.option} value="" disabled hidden>
                                {placeholder}
                            </option>
                        )}
                        {fn_dibujarOpciones()}
                    </select>
                </div>
                {state === "error" && errorMessage && (
                    <span className={styles.ErrorMessage}>{errorMessage}</span>
                )}
            </div>
        );
    },
);

Selector.displayName = "Select";

export default Selector;
