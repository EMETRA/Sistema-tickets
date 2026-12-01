"use client";

import classNames from "classnames";
import styles from "./ZonaArrastreArchivo.module.scss";
import { PropsZonaArrastreArchivo } from "./tipos";
import { ChangeEvent, DragEvent, MouseEvent, useRef, useState } from "react";
import { Icono } from "../../atoms/Icono";
import { Boton } from "../../atoms/Boton";

const ZonaArrastreArchivo: React.FC<PropsZonaArrastreArchivo> = ({
    onFiles,
    className,
    rejectedFiles,
    variant = "default",
    title = "Arrastra tu archivo o da click aquí",
    subtitle = "900MB tamaño máximo del archivo",
    buttonLabel = "Seleccionar archivo",
    multiple = true,
    accept,
    hasError = false,
}) => {
    const v_refEntrada = useRef<HTMLInputElement>(null);
    const [v_estaArrastrando, fn_asignarEstaArrastrando] = useState(false);
    const v_esCompacto = variant === "compact";

    const fn_manejarSoltado = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        fn_asignarEstaArrastrando(false);
        const v_archivos = Array.from(e.dataTransfer.files);
        onFiles(multiple ? v_archivos : v_archivos.slice(0, 1));
    };

    const fn_manejarArrastreSobre = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    const fn_manejarArrastreEntrada = () => fn_asignarEstaArrastrando(true);
    const fn_manejarArrastreSalida = () => fn_asignarEstaArrastrando(false);

    const fn_manejarClic = () => {
        v_refEntrada.current?.click();
    };

    const fn_manejarClicBoton = (e: MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        v_refEntrada.current?.click();
    };

    const fn_manejarCambio = (e: ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files) return;

        onFiles(Array.from(e.target.files));
        e.target.value = "";
    };

    return (
        <div
            className={classNames(
                styles.Dropzone,
                {
                    [styles.dragging]: v_estaArrastrando,
                    [styles.compact]: v_esCompacto,
                    [styles.error]: hasError,
                },
                className,
            )}
            onDrop={fn_manejarSoltado}
            onDragOver={fn_manejarArrastreSobre}
            onDragEnter={fn_manejarArrastreEntrada}
            onDragLeave={fn_manejarArrastreSalida}
            onClick={fn_manejarClic}
            onKeyDown={(event) => {
                if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
                    event.preventDefault();
                    fn_manejarClic();
                }
            }}
            role="button"
            tabIndex={0}
        >
            <input
                ref={v_refEntrada}
                type="file"
                multiple={multiple}
                accept={accept}
                className={styles.input}
                onChange={fn_manejarCambio}
            />
            <div className={styles.content}>
                {!v_esCompacto && (
                    <Icono
                        className={styles.icon}
                        name="file-arrow-up-solid-full"
                        size={32}
                        color="var(--tickets-primary)"
                    />
                )}

                <p className={styles.title}>{title}</p>
                <p className={styles.subtitle}>{subtitle}</p>

                {v_esCompacto && (
                    <Boton
                        type="button"
                        variant="outlined"
                        rounded
                        onClick={fn_manejarClicBoton}
                        className={styles.button}
                    >
                        {buttonLabel}
                    </Boton>
                )}

                {rejectedFiles &&
                    rejectedFiles.length > 0 && ( // 👈
                        <p className={styles.rejected}>
                            {rejectedFiles.length === 1
                                ? `"${rejectedFiles[0]}" no está permitido`
                                : `${rejectedFiles.length} archivos no están permitidos: ${rejectedFiles.join(", ")}`}
                        </p>
                    )}
            </div>
        </div>
    );
};

export default ZonaArrastreArchivo;
