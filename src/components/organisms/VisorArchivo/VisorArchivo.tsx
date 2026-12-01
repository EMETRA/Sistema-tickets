"use client";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fn_obtenerClavePlataforma, useConsultaPlataforma } from "@/compartido/plataforma/consulta";
import { Boton } from "@/components/atoms/Boton";
import { fn_consultarPlataforma, ErrorPlataforma } from "@/compartido/plataforma/cliente";
import styles from "./VisorArchivo.module.scss";
import { VistaPreviaOficina, type DocumentoOficina } from "./VistaPreviaOficina";
import { Esqueleto } from "@/components/atoms/Esqueleto";
export type ArchivoVisto = { id: string; name: string };
type VistaPrevia = { url: string; mime: string; text?: string };
function VistaPreviaArchivo({
    preview,
    name,
    onError,
}: {
    preview: VistaPrevia;
    name: string;
    onError: () => void;
}) {
    if (["image/png", "image/jpeg", "image/gif", "image/webp"].includes(preview.mime)) {
        // eslint-disable-next-line @next/next/no-img-element
        return <img src={preview.url} alt={name} onError={onError} />;
    }
    if (preview.mime === "application/pdf") return <iframe src={preview.url} title={"PDF: " + name} />;
    if (preview.text !== undefined) return <pre>{preview.text}</pre>;
    return (
        <div className={styles.empty}>
            <h3>Vista previa no disponible para este formato</h3>
            <p>Descarga el archivo para abrirlo con su aplicación.</p>
        </div>
    );
}
export function VisorArchivo({
    ticketId,
    file,
    onClose,
}: {
    ticketId: string;
    file: ArchivoVisto;
    onClose: () => void;
}) {
    const v_dialogo = useRef<HTMLDialogElement>(null),
        v_idTitulo = useId();
    const [v_errorMedios, fn_asignarErrorMedios] = useState("");
    const v_esArchivoOficina = /\.(docx?|xlsx?)$/i.test(file.name);
    useEffect(() => {
        const v_nodo = v_dialogo.current;
        v_nodo?.showModal();
        return () => {
            if (v_nodo?.open) v_nodo.close();
        };
    }, []);
    const v_rutaArchivo = `/tickets/${encodeURIComponent(ticketId)}/files/${encodeURIComponent(file.id)}`;
    // Archivo original: en caché solo mientras el visor está abierto (gcTime 0); al reabrirlo se
    // consulta de nuevo, así un acceso retirado se respeta de inmediato.
    const v_consultaArchivo = useQuery({
        queryKey: [...fn_obtenerClavePlataforma(v_rutaArchivo), "contenido"],
        staleTime: Infinity,
        gcTime: 0,
        queryFn: async ({ signal }) => {
            const v_blob = await fn_consultarPlataforma<Blob>(v_rutaArchivo, { signal });
            const v_mime = v_blob.type.split(";")[0];
            const v_texto =
                v_mime === "text/plain"
                    ? (await v_blob.slice(0, 1024 * 1024).text()) +
                      (v_blob.size > 1024 * 1024
                          ? "\n… Vista previa limitada a 1 MB. Descarga el archivo para verlo completo."
                          : "")
                    : undefined;
            return { blob: v_blob, mime: v_mime, text: v_texto };
        },
    });
    const v_url = useMemo(
        () => (v_consultaArchivo.data ? URL.createObjectURL(v_consultaArchivo.data.blob) : undefined),
        [v_consultaArchivo.data],
    );
    useEffect(() => () => void (v_url && URL.revokeObjectURL(v_url)), [v_url]);
    const v_vistaPrevia: VistaPrevia | null =
        v_consultaArchivo.data && v_url
            ? { url: v_url, mime: v_consultaArchivo.data.mime, text: v_consultaArchivo.data.text }
            : null;
    // Word y Excel: vista previa convertida en el servidor, después de tener el original.
    const v_consultaOficina = useConsultaPlataforma<DocumentoOficina>(
        v_esArchivoOficina && v_consultaArchivo.data ? v_rutaArchivo + "/preview" : null,
        { staleTime: Infinity, gcTime: 0 },
    );
    const v_oficina = v_consultaOficina.data ?? null;
    const v_fallo = v_consultaArchivo.error;
    const v_error =
        v_errorMedios ||
        (v_fallo
            ? v_fallo instanceof ErrorPlataforma && v_fallo.status === 404
                ? "El archivo no está disponible. Solicita que lo revisen y reintenta."
                : v_fallo instanceof ErrorPlataforma && v_fallo.status === 403
                  ? "No tienes acceso a este archivo del ticket."
                  : "No se pudo abrir el archivo. Revisa tu acceso al ticket o reintenta."
            : "");
    const v_errorOficina = v_consultaOficina.error
        ? v_consultaOficina.error instanceof ErrorPlataforma
            ? v_consultaOficina.error.message
            : "No se pudo preparar la vista previa. Puedes descargar el original o reintentar."
        : "";
    const v_referencia = [v_fallo, v_consultaOficina.error].find(
        (e) => e instanceof ErrorPlataforma,
    )?.reference;
    const v_estaCargando = v_consultaArchivo.isFetching;
    const v_estaCargandoOficina = v_consultaOficina.isFetching;
    function fn_reintentar() {
        fn_asignarErrorMedios("");
        void v_consultaArchivo.refetch();
        if (v_esArchivoOficina) void v_consultaOficina.refetch();
    }
    function fn_cerrar() {
        v_dialogo.current?.close();
        onClose();
    }
    return (
        <dialog
            ref={v_dialogo}
            className={styles.dialog}
            aria-labelledby={v_idTitulo}
            onCancel={(event) => {
                event.preventDefault();
                event.stopPropagation();
                fn_cerrar();
            }}
        >
            <header className={styles.header}>
                <div>
                    <p>Archivo del ticket</p>
                    <h2 id={v_idTitulo}>{file.name}</h2>
                </div>
                <div className={styles.actions}>
                    {v_vistaPrevia && (
                        <a href={v_vistaPrevia.url} download={file.name} className={styles.download}>
                            Descargar archivo
                        </a>
                    )}
                    <Boton variant="outlined" onClick={fn_cerrar} aria-label="Cerrar visor de archivos">
                        Cerrar
                    </Boton>
                </div>
            </header>
            <section
                className={styles.content}
                aria-label="Vista previa del archivo"
                aria-busy={v_estaCargando || v_estaCargandoOficina}
            >
                {v_estaCargando && <Esqueleto variant="block" label="Cargando archivo…" />}
                {!v_estaCargando && v_error && (
                    <div role="alert">
                        <p>{v_error}</p>
                        {v_referencia && <p>Referencia: {v_referencia}</p>}
                        <Boton variant="outlined" onClick={fn_reintentar}>
                            Reintentar archivo
                        </Boton>
                    </div>
                )}
                {!v_estaCargando && !v_error && v_estaCargandoOficina && (
                    <Esqueleto variant="block" label="Preparando vista previa…" />
                )}
                {!v_estaCargando && !v_error && v_errorOficina && (
                    <div role="alert">
                        <p>{v_errorOficina}</p>
                        {v_referencia && <p>Referencia: {v_referencia}</p>}
                        <p>El original está disponible en «Descargar archivo».</p>
                        <Boton variant="outlined" onClick={fn_reintentar}>
                            Reintentar vista previa
                        </Boton>
                    </div>
                )}
                {!v_estaCargando && !v_error && v_oficina && (
                    <VistaPreviaOficina
                        key={file.id + ":" + v_consultaOficina.dataUpdatedAt}
                        document={v_oficina}
                        name={file.name}
                    />
                )}
                {!v_estaCargando && !v_error && !v_esArchivoOficina && v_vistaPrevia && (
                    <VistaPreviaArchivo
                        preview={v_vistaPrevia}
                        name={file.name}
                        onError={() =>
                            fn_asignarErrorMedios("No se pudo mostrar la imagen. Reintenta abrir el archivo.")
                        }
                    />
                )}
            </section>
        </dialog>
    );
}
