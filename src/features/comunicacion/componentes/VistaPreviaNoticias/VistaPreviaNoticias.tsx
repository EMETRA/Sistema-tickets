"use client";

import React, { useState } from "react";
import NextImage from "next/image";
import classNames from "classnames";
import { Boton } from "@/components/atoms/Boton";
import { Icono } from "@/components/atoms/Icono";
import { ChipEtiqueta } from "@/components/atoms/ChipEtiqueta";
import { InsigniaReproduccion } from "@/components/atoms/InsigniaReproduccion";
import { Titulo } from "@/components/atoms/Titulo";
import { AccionesFormulario } from "@/components/molecules/AccionesFormulario";
import type { ArchivoFormularioNoticias } from "../FormularioNoticias/tipos";
import { fn_convertirTextoAHtml } from "@/compartido/utilidades/textoHtml";
import { fn_formatearFechaLarga } from "@/compartido/utilidades/formatearFechaLarga";
import { fn_convertirDdmmyyyyAFechaIso } from "@/compartido/utilidades/entradaFecha";
import { useUrlObjeto } from "./useUrlObjeto";
import type { PropsVistaPreviaNoticias } from "./tipos";
import styles from "./VistaPreviaNoticias.module.scss";

interface PropsVistaPreviaYoutube {
    youtubeId: string;
    /** true = se reproduce al hacer clic; false = solo la miniatura (galería) */
    interactive: boolean;
    className?: string;
}

/**
 * Video de YouTube como en el Portal: recuadro oscuro con ▶ y, al hacer clic, el reproductor de
 * youtube-nocookie.com, que arranca de una vez. No se carga nada de YouTube antes del clic.
 */
const VistaPreviaYoutube: React.FC<PropsVistaPreviaYoutube> = ({ youtubeId, interactive, className }) => {
    const [v_estaReproduciendo, fn_asignarEstaReproduciendo] = useState(false);
    const v_claseRaiz = classNames(styles.media, styles.videoBox, className);

    if (v_estaReproduciendo) {
        return (
            <div className={v_claseRaiz}>
                <iframe
                    className={styles.videoFrame}
                    src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`}
                    title="Video de YouTube"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                />
            </div>
        );
    }

    if (!interactive) {
        return (
            <div className={v_claseRaiz}>
                <InsigniaReproduccion />
            </div>
        );
    }

    return (
        <button
            type="button"
            className={classNames(v_claseRaiz, styles.videoButton)}
            onClick={() => fn_asignarEstaReproduciendo(true)}
            aria-label="Reproducir video de YouTube"
        >
            <InsigniaReproduccion />
        </button>
    );
};

interface PropsVistaPreviaMedios {
    media: ArchivoFormularioNoticias;
    placeholder: string;
    /** Solo videos: se pueden reproducir en la vista previa. Por defecto true. */
    interactive?: boolean;
    className?: string;
}

/**
 * Imagen o video de YouTube de la vista previa. Las imágenes nuevas se muestran con una URL
 * temporal; las guardadas, con su URL. Si no hay fuente o no carga, se muestra el recuadro del
 * diseño.
 */
const VistaPreviaMedios: React.FC<PropsVistaPreviaMedios> = ({
    media,
    placeholder,
    interactive = true,
    className,
}) => {
    const v_urlObjeto = useUrlObjeto(media.file);
    const [v_origenFallido, fn_asignarOrigenFallido] = useState<string | null>(null);
    const v_origen = v_urlObjeto ?? media.url ?? null;

    if (media.youtubeId) {
        return (
            <VistaPreviaYoutube youtubeId={media.youtubeId} interactive={interactive} className={className} />
        );
    }

    if (!v_origen || v_origenFallido === v_origen) {
        return (
            <div className={classNames(styles.media, styles.mediaPlaceholder, className)}>
                <span>{placeholder}</span>
            </div>
        );
    }

    return (
        <div className={classNames(styles.media, className)}>
            <NextImage
                className={styles.mediaContent}
                src={v_origen}
                alt={media.name}
                fill
                unoptimized
                onError={() => fn_asignarOrigenFallido(v_origen)}
            />
        </div>
    );
};

/**
 * Componente NewsPreview - Muestra la noticia como se verá en el Portal
 * a partir de los valores del formulario (sin guardarla).
 */
const VistaPreviaNoticias: React.FC<PropsVistaPreviaNoticias> = ({
    values,
    categoryLabels,
    tagLabels,
    disabled = false,
    onBack,
    onPublish,
    canPublish = true,
    className,
}) => {
    const v_fechaIso = fn_convertirDdmmyyyyAFechaIso(values.fechaPublicacion);
    const v_fecha = v_fechaIso ? fn_formatearFechaLarga(v_fechaIso) : null;
    const v_chips = [...categoryLabels, ...tagLabels];

    return (
        <div className={classNames(styles.NewsPreview, className)}>
            <Titulo variant="mid" tag="h1" className={styles.heading}>
                Vista previa
            </Titulo>

            <div className={styles.notice}>
                <ChipEtiqueta label="Vista previa" className={styles.noticeBadge} />
                <span>
                    Así se ve la noticia en el Portal: <strong>listado y detalle</strong> comparten este mismo
                    título, autor, fecha y secciones de contenido.
                </span>
            </div>

            <article className={styles.card}>
                {values.archivoPrincipal && (
                    <VistaPreviaMedios
                        media={values.archivoPrincipal}
                        placeholder="Imagen o video principal"
                        className={styles.mainMedia}
                    />
                )}

                <div className={styles.titleRow}>
                    <h2 className={styles.title}>{values.titulo}</h2>
                    <span className={styles.titleLine} aria-hidden="true" />
                </div>

                <div className={styles.meta}>
                    <span className={styles.metaItem}>
                        <Icono name="user-regular" size={12} />
                        Por {values.autor}
                    </span>
                    {v_fecha && (
                        <span className={styles.metaItem}>
                            <Icono name="calendar-regular" size={12} />
                            {v_fecha}
                        </span>
                    )}
                    {values.tiempoLectura && (
                        <span className={styles.metaItem}>
                            <Icono name="clock-rotate-left-solid" size={12} />
                            {values.tiempoLectura} min de lectura
                        </span>
                    )}
                </div>

                {v_chips.length > 0 && (
                    <div className={styles.chips}>
                        {v_chips.map((chip, index) => (
                            <ChipEtiqueta key={`${chip}-${index}`} label={chip} className={styles.chip} />
                        ))}
                    </div>
                )}

                <hr className={styles.divider} />

                {values.secciones.map((section) => (
                    <section key={section.id} className={styles.section}>
                        <h3 className={styles.sectionHeading}>{section.encabezado}</h3>
                        {/* textToHtml escapa el texto: es el mismo HTML seguro que se guardará */}
                        <div
                            className={styles.sectionContent}
                            dangerouslySetInnerHTML={{ __html: fn_convertirTextoAHtml(section.contenido) }}
                        />
                        {section.imagen && (
                            <VistaPreviaMedios
                                media={section.imagen}
                                placeholder="Imagen de esta sección"
                                className={classNames(
                                    styles.sectionMedia,
                                    section.imagen.youtubeId && styles.sectionVideo,
                                )}
                            />
                        )}
                    </section>
                ))}

                {values.galeria.length > 0 && (
                    <section className={styles.section}>
                        <h3 className={styles.sectionHeading}>Galería y adjuntos</h3>
                        <div className={styles.gallery}>
                            {values.galeria.map((media) => (
                                <VistaPreviaMedios
                                    key={media.id}
                                    media={media}
                                    placeholder={media.name}
                                    interactive={false}
                                    className={styles.galleryItem}
                                />
                            ))}
                        </div>
                    </section>
                )}
            </article>

            <AccionesFormulario align="right" className={styles.actions}>
                <Boton
                    type="button"
                    variant="outlined"
                    color="neutral-light"
                    rounded
                    onClick={onBack}
                    state={disabled ? "disabled" : "default"}
                >
                    Volver a editar
                </Boton>
                {canPublish && (
                    <Boton
                        type="button"
                        rounded
                        onClick={onPublish}
                        state={disabled ? "disabled" : "default"}
                    >
                        Publicar
                    </Boton>
                )}
            </AccionesFormulario>
        </div>
    );
};

export default VistaPreviaNoticias;
