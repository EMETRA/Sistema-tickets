"use client";

import React, { forwardRef, useState, useMemo } from "react";
import classNames from "classnames";
import { Boton } from "../Boton";
import { BotonIcono } from "../BotonIcono";
import type { PropsBotonAlternar } from "./tipos";
import styles from "./BotonAlternar.module.scss";

export const BotonAlternar = forwardRef<HTMLDivElement, PropsBotonAlternar>(
    (
        { options, value, onChange, disabled = false, variant = "primary", maxVisibleOptions, className },
        ref,
    ) => {
        const [v_indiceInicio, fn_asignarIndiceInicio] = useState(0);

        // Determinar el color del botón según la variante
        const v_colorBotonSeleccionado = variant === "primary" ? "default" : "neutral-light";

        // Determinar si requiere navegación
        const v_necesitaNavegacion = maxVisibleOptions && maxVisibleOptions < options.length;

        // Opciones visibles actuales
        const v_opcionesVisibles = useMemo(() => {
            if (!v_necesitaNavegacion) {
                return options;
            }
            return options.slice(v_indiceInicio, v_indiceInicio + maxVisibleOptions);
        }, [options, v_indiceInicio, maxVisibleOptions, v_necesitaNavegacion]);

        // Manejar navegación
        const fn_manejarAnterior = () => {
            if (v_indiceInicio > 0) {
                fn_asignarIndiceInicio(v_indiceInicio - 1);
            }
        };

        const fn_manejarSiguiente = () => {
            if (maxVisibleOptions && v_indiceInicio + maxVisibleOptions < options.length) {
                fn_asignarIndiceInicio(v_indiceInicio + 1);
            }
        };

        const fn_manejarClic = (optionValue: string) => {
            if (!disabled && onChange) {
                onChange(optionValue);
            }
        };

        const v_puedeIrAnterior = v_indiceInicio > 0;
        const v_puedeIrSiguiente = maxVisibleOptions
            ? v_indiceInicio + maxVisibleOptions < options.length
            : false;

        return (
            <div
                ref={ref}
                className={classNames(
                    styles.ToggleButton,
                    {
                        [styles["ToggleButton--disabled"]]: disabled,
                        [styles["ToggleButton--withNavigation"]]: v_necesitaNavegacion,
                        [styles["ToggleButton--segmented"]]: variant === "segmented",
                    },
                    className,
                )}
            >
                {v_necesitaNavegacion && (
                    <BotonIcono
                        icon="angle-left-solid"
                        size={20}
                        disabled={!v_puedeIrAnterior || disabled}
                        onClick={fn_manejarAnterior}
                        borderless
                        className={styles.ToggleButton__navButton}
                    />
                )}

                <div key={v_indiceInicio} className={styles.ToggleButton__options}>
                    {v_opcionesVisibles.map((option) => {
                        const v_estaSeleccionado = option.value === value;

                        if (variant === "segmented") {
                            return (
                                <button
                                    key={option.value}
                                    type="button"
                                    className={classNames(styles.ToggleButton__segment, {
                                        [styles["ToggleButton__segment--selected"]]: v_estaSeleccionado,
                                    })}
                                    onClick={() => fn_manejarClic(option.value)}
                                    disabled={disabled}
                                    aria-pressed={v_estaSeleccionado}
                                >
                                    {option.label}
                                </button>
                            );
                        }

                        if (v_estaSeleccionado) {
                            return (
                                <Boton
                                    key={option.value}
                                    variant="contained"
                                    color={v_colorBotonSeleccionado}
                                    rounded
                                    onClick={() => fn_manejarClic(option.value)}
                                    state={disabled ? "disabled" : "default"}
                                >
                                    {option.label}
                                </Boton>
                            );
                        }

                        return (
                            <button
                                key={option.value}
                                type="button"
                                className={styles.ToggleButton__unselected}
                                onClick={() => fn_manejarClic(option.value)}
                                disabled={disabled}
                            >
                                {option.label}
                            </button>
                        );
                    })}
                </div>

                {v_necesitaNavegacion && (
                    <BotonIcono
                        icon="angle-right-solid"
                        size={20}
                        disabled={!v_puedeIrSiguiente || disabled}
                        onClick={fn_manejarSiguiente}
                        borderless
                        className={styles.ToggleButton__navButton}
                    />
                )}
            </div>
        );
    },
);

BotonAlternar.displayName = "ToggleButton";
