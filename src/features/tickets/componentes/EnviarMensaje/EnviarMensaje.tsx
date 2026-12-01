"use client";
import { useId, useRef, useState, type ChangeEvent, type KeyboardEvent } from "react";
import classNames from "classnames";
import { Icono } from "../../../../components/atoms/Icono";
import { PropsEnviarMensaje } from "./tipos";
import styles from "./EnviarMensaje.module.scss";
import { CambioAdministrativoCancelado } from "@/compartido/api/confirmacionAdministrativa";

export const EnviarMensaje = ({
    onSend,
    placeholder = "Escribe una respuesta…",
    disabled = false,
    className,
}: PropsEnviarMensaje) => {
    const [v_mensaje, fn_asignarMensaje] = useState("");
    const [v_archivos, fn_asignarArchivos] = useState<File[]>([]);
    const [v_estaEnviando, fn_asignarEstaEnviando] = useState(false);
    const [v_error, fn_asignarError] = useState("");
    const v_refEntradaArchivo = useRef<HTMLInputElement>(null);
    const v_id = useId();
    const v_estaDeshabilitado = disabled || v_estaEnviando;
    const fn_manejarEnvio = async () => {
        if (!v_mensaje.trim() || v_estaDeshabilitado) return;
        fn_asignarEstaEnviando(true);
        fn_asignarError("");
        try {
            await onSend(v_mensaje.trim(), v_archivos);
            fn_asignarMensaje("");
            fn_asignarArchivos([]);
        } catch (error) {
            if (!(error instanceof CambioAdministrativoCancelado))
                fn_asignarError(
                    "No se pudo enviar el comentario. Conservamos el texto y los archivos para que reintentes.",
                );
        } finally {
            fn_asignarEstaEnviando(false);
        }
    };
    const fn_manejarTeclaPresionada = (event: KeyboardEvent<HTMLTextAreaElement>) => {
        if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            void fn_manejarEnvio();
        }
    };
    const fn_manejarCambioArchivo = (event: ChangeEvent<HTMLInputElement>) => {
        const v_seleccionado = Array.from(event.currentTarget.files || []);
        if (v_seleccionado.length) fn_asignarArchivos((current) => [...current, ...v_seleccionado]);
        event.currentTarget.value = "";
    };
    return (
        <div className={classNames(styles.wrapper, className)}>
            <label htmlFor={v_id} className={styles.label}>
                Comentario
            </label>
            <textarea
                id={v_id}
                rows={3}
                className={styles.input}
                placeholder={placeholder}
                value={v_mensaje}
                onChange={(event) => fn_asignarMensaje(event.target.value)}
                onKeyDown={fn_manejarTeclaPresionada}
                disabled={v_estaDeshabilitado}
            />
            {v_archivos.length > 0 && (
                <div className={styles.filePreview}>
                    {v_archivos.map((file, index) => (
                        <span key={index} className={styles.fileChip}>
                            <span>{file.name}</span>
                            <button
                                type="button"
                                disabled={v_estaDeshabilitado}
                                aria-label={"Eliminar archivo " + file.name}
                                onClick={() =>
                                    fn_asignarArchivos((current) => current.filter((_, i) => i !== index))
                                }
                            >
                                ×
                            </button>
                        </span>
                    ))}
                </div>
            )}
            {v_error && (
                <p role="alert" className={styles.error}>
                    {v_error}
                </p>
            )}
            <div className={styles.actions}>
                <button
                    type="button"
                    className={styles.attach}
                    disabled={v_estaDeshabilitado}
                    onClick={() => v_refEntradaArchivo.current?.click()}
                >
                    <Icono name="paperclip" size={17} />
                    Adjuntar archivo
                </button>
                <button
                    type="button"
                    className={styles.send}
                    disabled={v_estaDeshabilitado || !v_mensaje.trim()}
                    onClick={() => void fn_manejarEnvio()}
                >
                    {v_estaEnviando ? "Enviando…" : "Enviar comentario"}
                </button>
            </div>
            <input
                ref={v_refEntradaArchivo}
                type="file"
                multiple
                className={styles.fileInput}
                onChange={fn_manejarCambioArchivo}
                aria-hidden="true"
                tabIndex={-1}
                disabled={v_estaDeshabilitado}
            />
        </div>
    );
};
export default EnviarMensaje;
