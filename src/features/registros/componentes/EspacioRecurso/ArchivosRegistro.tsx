"use client";
import { useEffect, useRef, useState } from "react";
import { fn_obtenerMensajeErrorConsulta, useConsultaPlataforma } from "@/compartido/plataforma/consulta";
import Image from "next/image";
import { Boton } from "@/components/atoms/Boton";
import {
    fn_descargarPlataforma,
    fn_ejecutarComandoPlataforma,
    fn_consultarPlataforma,
} from "@/compartido/plataforma/cliente";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import type { RegistroPlataforma } from "@/compartido/plataforma/tipos";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
type InfoArchivo = {
    id: string;
    nombre: string;
    mime: string;
    bytes: number;
    creadoEn: string;
};
export function ArchivosRegistro({
    type,
    record,
    readOnly = false,
}: {
    type: string;
    record: RegistroPlataforma;
    readOnly?: boolean;
}) {
    const { data: v_datos } = usePlataforma(),
        v_definicion = v_datos!.definitions[type],
        v_entrada = useRef<HTMLInputElement>(null),
        [v_estaCargando, fn_asignarEstaCargando] = useState(false),
        [v_error, fn_asignarError] = useState(""),
        [v_vistaPrevia, fn_asignarVistaPrevia] = useState<string | null>(null);
    const v_consultaArchivos = useConsultaPlataforma<InfoArchivo[]>(
        "/records/" + type + "/" + record.id + "/files",
    );
    const v_archivos = v_consultaArchivos.data ?? [];
    const v_errorCarga = fn_obtenerMensajeErrorConsulta(v_consultaArchivos.error);
    useEffect(
        () => () => {
            if (v_vistaPrevia) URL.revokeObjectURL(v_vistaPrevia);
        },
        [v_vistaPrevia],
    );
    async function fn_subir(file: File) {
        fn_asignarEstaCargando(true);
        fn_asignarError("");
        try {
            if (file.size > 20 * 1024 * 1024) throw Error("El archivo debe pesar como máximo 20 MB.");
            const v_bufer = await file.arrayBuffer(),
                v_hash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", v_bufer)))
                    .map((x) => x.toString(16).padStart(2, "0"))
                    .join("");
            const v_formulario = new FormData();
            v_formulario.set("file", file);
            await fn_ejecutarComandoPlataforma(
                "/records/" + type + "/" + record.id + "/files",
                "POST",
                {
                    version: record.version,
                    data: {
                        nombre: file.name,
                        mime: file.type === "image/jpg" ? "image/jpeg" : file.type,
                        bytes: file.size,
                        hash: v_hash,
                    },
                },
                v_datos!.actor.admin,
                "Adjuntar documento a " + record.nombre,
                v_formulario,
            );
            void v_consultaArchivos.refetch();
        } catch (e) {
            fn_asignarError(e instanceof Error ? e.message : "No se pudo adjuntar el archivo.");
        } finally {
            fn_asignarEstaCargando(false);
            if (v_entrada.current) v_entrada.current.value = "";
        }
    }
    async function fn_mostrar(file: InfoArchivo) {
        fn_asignarError("");
        try {
            const v_blob = await fn_consultarPlataforma<Blob>("/files/" + file.id);
            fn_asignarVistaPrevia(URL.createObjectURL(v_blob));
        } catch (e) {
            fn_asignarError(e instanceof Error ? e.message : "No se pudo abrir la imagen.");
        }
    }
    return (
        <section className={styles.card}>
            <div className={styles.toolbar}>
                <h3>Documentos y planos</h3>
                {!readOnly &&
                    (v_definicion.actions.EDITAR ||
                        (v_definicion.immutable && v_definicion.actions.INSERTAR)) && (
                        <>
                            <Boton
                                type="button"
                                variant="outlined"
                                state={v_estaCargando ? "loading" : "default"}
                                onClick={() => v_entrada.current?.click()}
                            >
                                Adjuntar archivo
                            </Boton>
                            <input
                                ref={v_entrada}
                                type="file"
                                accept="image/jpeg,image/png,application/pdf"
                                hidden
                                onChange={(e) => {
                                    if (e.target.files?.[0]) void fn_subir(e.target.files[0]);
                                }}
                            />
                        </>
                    )}
            </div>
            <p className={styles.muted}>
                PDF, JPEG o PNG · Hasta 20 MB por archivo. El acceso conserva los permisos del registro.
            </p>
            {(v_error || v_errorCarga) && (
                <p role="alert" className={styles.error}>
                    {v_error || v_errorCarga}
                </p>
            )}
            <ul className={styles.timeline}>
                {v_archivos.map((file) => (
                    <li key={file.id}>
                        <strong>{file.nombre}</strong>
                        <p className={styles.muted}>{Math.round(file.bytes / 1024)} KB</p>
                        <div className={styles.actions}>
                            {file.mime.startsWith("image/") && (
                                <button className={styles.link} onClick={() => void fn_mostrar(file)}>
                                    Ver imagen
                                </button>
                            )}
                            <button
                                className={styles.link}
                                onClick={() =>
                                    void fn_descargarPlataforma("/files/" + file.id, file.nombre).catch((e) =>
                                        fn_asignarError(e.message),
                                    )
                                }
                            >
                                Descargar
                            </button>
                        </div>
                    </li>
                ))}
            </ul>
            {!v_archivos.length && <p className={styles.muted}>Todavía no hay archivos adjuntos.</p>}
            {v_vistaPrevia && (
                <div>
                    <Boton variant="outlined" onClick={() => fn_asignarVistaPrevia(null)}>
                        Cerrar imagen
                    </Boton>
                    <Image
                        src={v_vistaPrevia}
                        alt="Imagen adjunta al registro"
                        width={1000}
                        height={700}
                        unoptimized
                        style={{
                            width: "100%",
                            height: "auto",
                            maxHeight: 600,
                            objectFit: "contain",
                        }}
                    />
                </div>
            )}
        </section>
    );
}
