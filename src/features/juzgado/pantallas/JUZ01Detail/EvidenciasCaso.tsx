import { useEffect, useRef, useState } from "react";
import {
    fn_descargarArchivoJuzgado,
    fn_obtenerArchivoJuzgado,
} from "@/features/juzgado/servicios/graphql/juzgado";
import styles from "./JUZ01Detail.module.scss";
import { ErrorArchivoJuzgado } from "@/features/juzgado/servicios/graphql/juzgado-archivo";
type Archivo = { id: string; name: string; size: string; mime: string; capturadaEn?: string | null };
export function EvidenciasCaso({ archivos }: { archivos: Archivo[] }) {
    const [v_seleccion, fn_asignarSeleccion] = useState<{
        url: string;
        mime: string;
        nombre: string;
    } | null>(null);
    const [v_cargando, fn_asignarCargando] = useState<string | null>(null),
        [v_error, fn_asignarError] = useState<string | null>(null);
    const [v_esAmpliada, fn_asignarEsAmpliada] = useState(false);
    const v_dialogo = useRef<HTMLDialogElement>(null),
        v_peticion = useRef<AbortController | null>(null);
    const v_videoVistaPrevia = useRef<HTMLVideoElement>(null);
    useEffect(
        () => () => {
            v_peticion.current?.abort();
        },
        [],
    );
    useEffect(() => {
        if (!v_seleccion) return;
        return () => URL.revokeObjectURL(v_seleccion.url);
    }, [v_seleccion]);
    useEffect(() => {
        if (v_esAmpliada) v_dialogo.current?.showModal();
    }, [v_esAmpliada]);
    async function fn_abrir(a: Archivo) {
        v_peticion.current?.abort();
        const v_controlador = new AbortController();
        v_peticion.current = v_controlador;
        fn_asignarCargando(a.id);
        fn_asignarError(null);
        try {
            const v_blob = await fn_obtenerArchivoJuzgado("evidencias", a.id, v_controlador.signal);
            if (v_controlador.signal.aborted) return;
            if (v_blob.type.split(";")[0] !== a.mime || !v_blob.size)
                throw new Error("Formato no disponible");
            fn_asignarSeleccion({
                url: URL.createObjectURL(v_blob),
                mime: a.mime,
                nombre: `Evidencia ${a.id}`,
            });
        } catch (error) {
            if (!v_controlador.signal.aborted)
                fn_asignarError(
                    error instanceof ErrorArchivoJuzgado
                        ? error.message
                        : "No se pudo abrir la evidencia. Puedes reintentar o descargarla.",
                );
        } finally {
            if (!v_controlador.signal.aborted) fn_asignarCargando(null);
        }
    }
    return (
        <>
            {!archivos.length ? (
                <p className={styles.emptyState}>No hay archivos disponibles en esta sección.</p>
            ) : (
                <div className={styles.evidenceGrid}>
                    {archivos.map((a) => (
                        <article key={a.id} className={styles.evidenceCard}>
                            <div className={styles.fileKind} aria-hidden="true">
                                {a.mime.startsWith("video/") ? "▶" : a.mime.startsWith("image/") ? "▧" : "▤"}
                            </div>
                            <div>
                                <h3>Evidencia {a.id}</h3>
                                <p>
                                    {a.mime.startsWith("video/")
                                        ? "Video"
                                        : a.mime.startsWith("image/")
                                          ? "Fotografía"
                                          : "Documento"}{" "}
                                    ·{" "}
                                    {Number.isFinite(Number(a.size))
                                        ? `${(Number(a.size) / 1024 / 1024).toFixed(1)} MB`
                                        : "Tamaño no disponible"}
                                </p>
                                {!!a.capturadaEn && (
                                    <p>
                                        {new Date(a.capturadaEn).toLocaleString("es-GT", {
                                            timeZone: "America/Guatemala",
                                        })}
                                    </p>
                                )}
                            </div>
                            <div className={styles.fileActions}>
                                {/^(image\/(jpeg|png)|video\/(mp4|quicktime))$/.test(a.mime) && (
                                    <button
                                        type="button"
                                        onClick={() => void fn_abrir(a)}
                                        disabled={v_cargando === a.id}
                                    >
                                        {v_cargando === a.id ? "Abriendo…" : "Ver evidencia"}
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => {
                                        fn_asignarError(null);
                                        void fn_descargarArchivoJuzgado(
                                            "evidencias",
                                            a.id,
                                            `evidencia-${a.id}.${a.mime === "video/quicktime" ? "mov" : a.mime.startsWith("video/") ? "mp4" : a.mime === "image/png" ? "png" : a.mime === "application/pdf" ? "pdf" : "jpg"}`,
                                        ).catch((error) =>
                                            fn_asignarError(
                                                error instanceof ErrorArchivoJuzgado
                                                    ? error.message
                                                    : "No se pudo descargar la evidencia. Intenta nuevamente.",
                                            ),
                                        );
                                    }}
                                >
                                    Descargar
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}
            {v_error && (
                <p role="alert" className={styles.historyNotice}>
                    {v_error}
                </p>
            )}
            {v_seleccion && (
                <figure className={styles.evidencePreview} aria-label={`Vista de ${v_seleccion.nombre}`}>
                    <figcaption className={styles.dialogHeading}>
                        <strong>{v_seleccion.nombre}</strong>
                        <div className={styles.fileActions}>
                            <button
                                type="button"
                                onClick={() => {
                                    v_videoVistaPrevia.current?.pause();
                                    fn_asignarEsAmpliada(true);
                                }}
                            >
                                Ampliar
                            </button>
                            <button type="button" onClick={() => fn_asignarSeleccion(null)}>
                                Ocultar vista
                            </button>
                        </div>
                    </figcaption>
                    {v_seleccion.mime.startsWith("video/") ? (
                        <video ref={v_videoVistaPrevia} controls autoPlay={false} src={v_seleccion.url} />
                    ) : (
                        // eslint-disable-next-line @next/next/no-img-element -- vista previa de archivos locales (blob:), next/image no aplica
                        <img src={v_seleccion.url} alt={v_seleccion.nombre} />
                    )}
                </figure>
            )}
            {v_seleccion && v_esAmpliada && (
                <dialog
                    ref={v_dialogo}
                    className={styles.evidenceDialog}
                    onCancel={() => fn_asignarEsAmpliada(false)}
                    onClose={() => fn_asignarEsAmpliada(false)}
                    aria-label={v_seleccion.nombre}
                >
                    <div className={styles.dialogHeading}>
                        <h2>{v_seleccion.nombre}</h2>
                        <button type="button" onClick={() => fn_asignarEsAmpliada(false)}>
                            Cerrar
                        </button>
                    </div>
                    {v_seleccion.mime.startsWith("video/") ? (
                        <video controls autoPlay={false} src={v_seleccion.url} />
                    ) : (
                        // eslint-disable-next-line @next/next/no-img-element -- vista previa de archivos locales (blob:), next/image no aplica
                        <img src={v_seleccion.url} alt={v_seleccion.nombre} />
                    )}
                </dialog>
            )}
        </>
    );
}
