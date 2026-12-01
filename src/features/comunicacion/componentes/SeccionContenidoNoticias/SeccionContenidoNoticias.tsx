"use client";

import React, { useState } from "react";
import classNames from "classnames";
import { Boton } from "@/components/atoms/Boton";
import { Entrada } from "@/components/atoms/Entrada";
import { AreaTexto } from "@/components/atoms/AreaTexto";
import { CampoFormulario } from "@/components/molecules/CampoFormulario";
import { ZonaArrastreArchivo } from "@/components/molecules/ZonaArrastreArchivo";
import { ElementoArchivo } from "@/components/molecules/ElementoArchivo";
import { CampoEnlaceYoutube } from "@/components/molecules/CampoEnlaceYoutube";
import {
    fn_obtenerDescripcionArchivo,
    fn_filtrarArchivosAceptados,
    fn_ajustarArchivosEnLimite,
    fn_obtenerMensajeLimiteTamano,
} from "../FormularioNoticias/utilidades";
import { fn_obtenerMiniaturaMedios } from "../FormularioNoticias/obtenerMiniaturaMedios";
import type { PropsSeccionContenidoNoticias } from "./tipos";
import styles from "./SeccionContenidoNoticias.module.scss";

/**
 * Componente NewsContentSection - Bloque editable de una sección de contenido
 * (encabezado, contenido, imagen opcional, reordenar y eliminar).
 */
const SeccionContenidoNoticias: React.FC<PropsSeccionContenidoNoticias> = ({
    index,
    section,
    errors = {},
    accept,
    canMoveUp,
    canMoveDown,
    canRemove,
    onChange,
    onImageChange,
    onVideoAdd,
    imageLimit,
    onMoveUp,
    onMoveDown,
    onRemove,
    className,
}) => {
    const [v_archivosRechazados, fn_asignarArchivosRechazados] = useState<string[]>([]);
    // Imagen que no se agregó por superar el límite total de la noticia
    const [v_errorTamano, fn_asignarErrorTamano] = useState<string | null>(null);
    const v_idTitulo = `seccion-${section.id}-encabezado`;
    const v_idContenido = `seccion-${section.id}-contenido`;

    const fn_manejarArchivos = (files: File[]) => {
        const { accepted: v_aceptado, rejected: v_rechazado } = fn_filtrarArchivosAceptados(files, accept);
        fn_asignarArchivosRechazados(v_rechazado);
        const v_usado = imageLimit?.usedBytes ?? 0;
        const { fitting: v_ajustado, tooLarge: v_demasiadoGrande } = fn_ajustarArchivosEnLimite(
            v_aceptado.slice(0, 1),
            v_usado,
            imageLimit?.maxBytes,
        );
        fn_asignarErrorTamano(
            v_demasiadoGrande.length > 0 && imageLimit
                ? fn_obtenerMensajeLimiteTamano(v_demasiadoGrande, v_usado, imageLimit.maxBytes)
                : null,
        );
        if (v_ajustado.length > 0) onImageChange(v_ajustado[0]);
    };

    return (
        <div className={classNames(styles.NewsContentSection, className)}>
            <div className={styles.header}>
                <span className={styles.label}>Sección {index + 1}</span>

                <div className={styles.controls}>
                    <Boton
                        type="button"
                        variant="outlined"
                        color="neutral-light"
                        className={styles.moveButton}
                        onClick={onMoveUp}
                        state={canMoveUp ? "default" : "disabled"}
                        aria-label={`Subir sección ${index + 1}`}
                    >
                        ↑
                    </Boton>
                    <Boton
                        type="button"
                        variant="outlined"
                        color="neutral-light"
                        className={styles.moveButton}
                        onClick={onMoveDown}
                        state={canMoveDown ? "default" : "disabled"}
                        aria-label={`Bajar sección ${index + 1}`}
                    >
                        ↓
                    </Boton>
                    <Boton
                        type="button"
                        variant="outlined"
                        color="danger"
                        className={styles.removeButton}
                        onClick={onRemove}
                        state={canRemove ? "default" : "disabled"}
                    >
                        Eliminar
                    </Boton>
                </div>
            </div>

            <CampoFormulario label="Encabezado" htmlFor={v_idTitulo} required>
                <Entrada
                    id={v_idTitulo}
                    value={section.encabezado}
                    onChange={(e) => onChange("encabezado", e.target.value)}
                    state={errors.encabezado ? "error" : "default"}
                    errorMessage={errors.encabezado}
                    aria-invalid={Boolean(errors.encabezado)}
                />
            </CampoFormulario>

            <CampoFormulario label="Contenido" htmlFor={v_idContenido} required>
                <AreaTexto
                    id={v_idContenido}
                    rows={4}
                    value={section.contenido}
                    onChange={(e) => onChange("contenido", e.target.value)}
                    state={errors.contenido ? "error" : "default"}
                    errorMessage={errors.contenido}
                    aria-invalid={Boolean(errors.contenido)}
                />
            </CampoFormulario>

            {section.imagen ? (
                <ElementoArchivo
                    name={section.imagen.name}
                    status={section.imagen.file ? "ready" : "done"}
                    description={fn_obtenerDescripcionArchivo(section.imagen)}
                    thumbnail={fn_obtenerMiniaturaMedios(section.imagen)}
                    onRemove={() => onImageChange(null)}
                />
            ) : (
                <div className={styles.media}>
                    <ZonaArrastreArchivo
                        variant="compact"
                        multiple={false}
                        accept={accept}
                        title={
                            onVideoAdd
                                ? "Imagen o video de esta sección (opcional)"
                                : "Imagen de esta sección (opcional)"
                        }
                        subtitle={
                            onVideoAdd
                                ? "Arrastra una imagen o pega abajo el enlace de un video. Puedes dejarla vacía."
                                : "Puedes dejarla vacía."
                        }
                        onFiles={fn_manejarArchivos}
                        rejectedFiles={v_archivosRechazados}
                    />
                    {v_errorTamano && (
                        <span className={styles.error} role="alert">
                            {v_errorTamano}
                        </span>
                    )}
                    {onVideoAdd && (
                        <CampoEnlaceYoutube id={`seccion-${section.id}-video`} onAdd={onVideoAdd} />
                    )}
                </div>
            )}
        </div>
    );
};

export default SeccionContenidoNoticias;
