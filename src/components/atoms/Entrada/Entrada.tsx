"use client";

import React, { useRef, useState, forwardRef, useImperativeHandle } from "react";
import classNames from "classnames";
import styles from "./Entrada.module.scss";
import { PropsEntrada } from "./tipos";
import { Icono } from "../Icono";
import { BotonIcono } from "../BotonIcono";

/**
 * Componente de entrada reutilizable que admite tipos text, password y file.
 *
 * @param {InputProps} props - Las propiedades del componente de entrada.
 * @returns {JSX.Element} El componente de entrada renderizado.
 */
const Entrada = forwardRef<HTMLInputElement, PropsEntrada>(
    (
        { type = "text", className, state = "default", errorMessage, icon, showIconLeft = false, ...props },
        ref,
    ) => {
        // Estado para controlar la visibilidad de la contraseña
        const [v_mostrarClave, fn_asignarMostrarClave] = useState(false);

        // Referencia interna al input
        const v_refEntrada = useRef<HTMLInputElement>(null);

        // Combina la referencia interna con la referencia pasada
        useImperativeHandle(ref, () => v_refEntrada.current as HTMLInputElement, []);

        /**
         * Alternar la visibilidad de la contraseña
         */
        const fn_alternarVisibilidadClave = () => fn_asignarMostrarClave(!v_mostrarClave);

        /**
         * Manejar el clic en el input de tipo file
         */
        const fn_manejarClicArchivo = () => {
            if (v_refEntrada.current) {
                v_refEntrada.current.click();
            }
        };

        // Construir las clases CSS dinámicamente usando classnames
        const v_clasesEntrada = classNames(
            styles.Input,
            {
                [styles.InputText]: type === "text" && icon,
                [styles.InputError]: state === "error",
            },
            className,
        );

        const v_clasesContenedor = classNames(styles.Container, {
            [styles.ContainerFile]: type === "file",
            [styles.ContainerText]: type === "text" && icon,
            [styles.IconLeft]: icon && showIconLeft,
            [styles.IconRight]: icon && !showIconLeft,
            [styles.ContainerPassword]: type === "password",
            [styles.ContainerFileDisabled]: type === "file" && state === "disabled",
        });

        // Renderizado según el tipo de input
        if (type === "password") {
            return (
                <>
                    <div className={v_clasesContenedor}>
                        <input
                            ref={v_refEntrada}
                            type={v_mostrarClave ? "text" : "password"}
                            className={v_clasesEntrada}
                            disabled={state === "disabled"}
                            {...props}
                        />
                        <BotonIcono
                            icon={v_mostrarClave ? "eye-off" : "eye"}
                            size={20}
                            onClick={fn_alternarVisibilidadClave}
                            disabled={state === "disabled"}
                            borderless={true}
                            iconColor={props.iconcolor || undefined}
                            className={styles.IconButton}
                        />
                    </div>
                    {state === "error" && errorMessage && (
                        <span className={styles.ErrorMessage}>{errorMessage}</span>
                    )}
                </>
            );
        }

        if (type === "file") {
            return (
                <>
                    <div
                        className={v_clasesContenedor}
                        onClick={fn_manejarClicArchivo}
                        role="button"
                        tabIndex={state === "disabled" ? -1 : 0}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                                fn_manejarClicArchivo();
                            }
                        }}
                    >
                        <input
                            ref={v_refEntrada}
                            type="file"
                            className={styles.HiddenFileInput}
                            disabled={state === "disabled"}
                            {...props}
                        />
                        <Icono
                            name="file-arrow-up-solid-full"
                            variant="status"
                            size={40}
                            className={styles.Icon}
                        />
                        <div className={styles.FileContent}>
                            <p className={styles.FileMainText}>Arrastra tu archivo aquí o</p>
                            <p className={styles.FileLinkText}>da click aquí</p>
                            <p className={styles.FileSizeText}>900 MB tamaño máximo del archivo</p>
                        </div>
                    </div>
                    {state === "error" && errorMessage && (
                        <span className={styles.ErrorMessage}>{errorMessage}</span>
                    )}
                </>
            );
        }

        // Input tipo text (default)
        if (icon) {
            return (
                <>
                    <div className={v_clasesContenedor}>
                        {showIconLeft && (
                            <div
                                className={classNames(styles.IconButtonLeft, {
                                    [styles.IconContainerDisabled]: state === "disabled",
                                })}
                            >
                                {icon}
                            </div>
                        )}
                        <input
                            ref={v_refEntrada}
                            type={type}
                            className={v_clasesEntrada}
                            disabled={state === "disabled"}
                            {...props}
                        />
                        {!showIconLeft && (
                            <div
                                className={classNames(styles.IconButtonRight, {
                                    [styles.IconContainerDisabled]: state === "disabled",
                                })}
                            >
                                {icon}
                            </div>
                        )}
                    </div>
                    {state === "error" && errorMessage && (
                        <span className={styles.ErrorMessage}>{errorMessage}</span>
                    )}
                </>
            );
        }

        return (
            <>
                <input
                    ref={v_refEntrada}
                    type={type}
                    className={v_clasesEntrada}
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

Entrada.displayName = "Input";

export default Entrada;
