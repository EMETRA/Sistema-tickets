"use client";

import React, { useMemo, useRef, useState } from "react";
import classNames from "classnames";
import { Boton } from "@/components/atoms/Boton";
import { Icono } from "@/components/atoms/Icono";
import { BotonIcono } from "@/components/atoms/BotonIcono";
import { Entrada } from "@/components/atoms/Entrada";
import { AreaTexto } from "@/components/atoms/AreaTexto";
import { Selector } from "@/components/atoms/Selector";
import { ChipEtiqueta } from "@/components/atoms/ChipEtiqueta";
import { Titulo } from "@/components/atoms/Titulo";
import { Texto } from "@/components/atoms/Texto";
import { CampoFormulario } from "@/components/molecules/CampoFormulario";
import { AccionesFormulario } from "@/components/molecules/AccionesFormulario";
import { ZonaArrastreArchivo } from "@/components/molecules/ZonaArrastreArchivo";
import { ElementoArchivo } from "@/components/molecules/ElementoArchivo";
import { GrupoChipEtiqueta } from "@/components/molecules/GrupoChipEtiqueta";
import { CampoEnlaceYoutube } from "@/components/molecules/CampoEnlaceYoutube";
import { SeccionContenidoNoticias } from "../SeccionContenidoNoticias";
import {
    fn_convertirFechaApiADdmmyyyy,
    fn_convertirDdmmyyyyAFechaIso,
    fn_enmascararEntradaFecha,
} from "@/compartido/utilidades/entradaFecha";
import {
    fn_obtenerDescripcionArchivo,
    fn_filtrarArchivosAceptados,
    fn_ajustarArchivosEnLimite,
    fn_obtenerBytesImagenesNuevas,
    fn_obtenerMensajeLimiteTamano,
} from "./utilidades";
import { fn_obtenerMiniaturaMedios } from "./obtenerMiniaturaMedios";
import type { PropsFormularioNoticias, CampoSeccionNoticias } from "./tipos";
import styles from "./FormularioNoticias.module.scss";

interface PropsBotonSelectorCalendario {
    /** Fecha actual del campo, dd/mm/aaaa */
    value: string;
    disabled: boolean;
    /** Fecha elegida, dd/mm/aaaa */
    onPick: (fecha: string) => void;
}

/**
 * Botón de calendario para el campo de fecha. Abre el selector nativo del navegador sobre un
 * input type="date" oculto (su valor siempre es YYYY-MM-DD) y devuelve la fecha en dd/mm/aaaa.
 */
function BotonSelectorCalendario({ value, disabled, onPick }: PropsBotonSelectorCalendario) {
    const v_refSelector = useRef<HTMLInputElement>(null);

    const fn_abrirSelector = () => {
        const v_selector = v_refSelector.current;
        if (!v_selector) return;
        try {
            v_selector.showPicker();
        } catch {
            // Navegadores sin showPicker: se intenta abrir con foco y clic.
            v_selector.focus();
            v_selector.click();
        }
    };

    return (
        <>
            <BotonIcono
                icon="calendar-regular"
                size={18}
                // Color explícito (mismo del texto del Input): sin él, el ícono toma el color del
                // botón y en modo oscuro (color-scheme: dark en globals.css) sale blanco.
                iconColor="#262626"
                borderless
                disabled={disabled}
                onClick={fn_abrirSelector}
                aria-label="Elegir fecha en el calendario"
            />
            <input
                ref={v_refSelector}
                type="date"
                tabIndex={-1}
                aria-hidden="true"
                className={styles.hiddenDatePicker}
                value={fn_convertirDdmmyyyyAFechaIso(value) ?? ""}
                onChange={(e) => {
                    if (e.target.value) onPick(fn_convertirFechaApiADdmmyyyy(e.target.value));
                }}
            />
        </>
    );
}

/**
 * Componente NewsForm - Formulario de creación / edición de noticias.
 * Solo presenta los datos: el estado y la validación viven en la vista (useNewsForm).
 */
const FormularioNoticias: React.FC<PropsFormularioNoticias> = ({
    heading,
    values,
    errors,
    options,
    accept,
    disabled = false,
    onTitleChange,
    onSlugChange,
    onFieldChange,
    onTagsChange,
    onMainFileChange,
    onAddSection,
    onSectionChange,
    onSectionImageChange,
    onMoveSection,
    onRemoveSection,
    onAddGalleryFiles,
    onRemoveGalleryFile,
    onMainVideoAdd,
    onSectionVideoAdd,
    onAddGalleryVideo,
    onCancel,
    onSaveDraft,
    onPreview,
    onPublish,
    mainFileRequired = true,
    notice,
    canPublish = true,
    className,
}) => {
    const [v_rechazadoPrincipal, fn_asignarRechazadoPrincipal] = useState<string[]>([]);
    const [v_galeriaRechazada, fn_asignarGaleriaRechazada] = useState<string[]>([]);
    // Imágenes que no se agregaron por superar el límite total (accept.maxTotalBytes)
    const [v_errorPrincipalTamano, fn_asignarErrorPrincipalTamano] = useState<string | null>(null);
    const [v_galeriaErrorTamano, fn_asignarGaleriaErrorTamano] = useState<string | null>(null);

    // Props de error de un campo. aria-invalid también permite ubicar el primer error para hacer scroll.
    const fn_obtenerPropsError = (path: string) => ({
        state: errors[path] ? ("error" as const) : ("default" as const),
        errorMessage: errors[path],
        "aria-invalid": Boolean(errors[path]),
    });

    const fn_obtenerErroresSeccion = (index: number): Partial<Record<CampoSeccionNoticias, string>> => ({
        encabezado: errors[`secciones.${index}.encabezado`],
        contenido: errors[`secciones.${index}.contenido`],
    });

    // Etiquetas seleccionadas, en el orden en que se agregaron
    const v_etiquetasSeleccionadas = useMemo(
        () =>
            values.etiquetaIds
                .map((id) => options.etiquetas.find((option) => option.value === id))
                .filter((option): option is NonNullable<typeof option> => Boolean(option)),
        [values.etiquetaIds, options.etiquetas],
    );

    const fn_manejarArchivosPrincipales = (files: File[]) => {
        const { accepted: v_aceptado, rejected: v_rechazado } = fn_filtrarArchivosAceptados(
            files,
            accept.principal,
        );
        fn_asignarRechazadoPrincipal(v_rechazado);
        // La imagen principal reemplaza a la anterior: la anterior no cuenta para el límite.
        const v_usado = fn_obtenerBytesImagenesNuevas(values, values.archivoPrincipal);
        const { fitting: v_ajustado, tooLarge: v_demasiadoGrande } = fn_ajustarArchivosEnLimite(
            v_aceptado.slice(0, 1),
            v_usado,
            accept.maxTotalBytes,
        );
        fn_asignarErrorPrincipalTamano(
            v_demasiadoGrande.length > 0 && accept.maxTotalBytes
                ? fn_obtenerMensajeLimiteTamano(v_demasiadoGrande, v_usado, accept.maxTotalBytes)
                : null,
        );
        if (v_ajustado.length > 0) onMainFileChange(v_ajustado[0]);
    };

    const fn_manejarArchivosGaleria = (files: File[]) => {
        const { accepted: v_aceptado, rejected: v_rechazado } = fn_filtrarArchivosAceptados(
            files,
            accept.galeria,
        );
        fn_asignarGaleriaRechazada(v_rechazado);
        const v_usado = fn_obtenerBytesImagenesNuevas(values);
        const { fitting: v_ajustado, tooLarge: v_demasiadoGrande } = fn_ajustarArchivosEnLimite(
            v_aceptado,
            v_usado,
            accept.maxTotalBytes,
        );
        const v_usadoPosterior = v_usado + v_ajustado.reduce((total, file) => total + file.size, 0);
        fn_asignarGaleriaErrorTamano(
            v_demasiadoGrande.length > 0 && accept.maxTotalBytes
                ? fn_obtenerMensajeLimiteTamano(v_demasiadoGrande, v_usadoPosterior, accept.maxTotalBytes)
                : null,
        );
        if (v_ajustado.length > 0) onAddGalleryFiles(v_ajustado);
    };

    /** Bytes que puede usar la imagen de una sección (su imagen actual no cuenta: se reemplaza). */
    const fn_obtenerLimiteImagenSeccion = (index: number) => {
        if (accept.maxTotalBytes === undefined) return undefined;
        const v_usado = fn_obtenerBytesImagenesNuevas(values, values.secciones[index]?.imagen);
        return { usedBytes: v_usado, maxBytes: accept.maxTotalBytes };
    };

    return (
        <div className={classNames(styles.NewsForm, className)}>
            <div className={styles.pageHeader}>
                <Titulo variant="mid" tag="h1" className={styles.heading}>
                    {heading}
                </Titulo>
                <Texto variant="caption" className={styles.hint}>
                    Los campos con * son obligatorios. Los marcados como automáticos no se editan aquí.
                </Texto>
            </div>

            <div className={styles.editorGrid}>
                <div className={styles.bodyColumn}>
                    <section className={styles.card}>
                        <h2 className={styles.cardTitle}>Información general</h2>

                        <CampoFormulario label="Título" htmlFor="noticia-titulo" required>
                            <Entrada
                                id="noticia-titulo"
                                value={values.titulo}
                                onChange={(e) => onTitleChange(e.target.value)}
                                {...fn_obtenerPropsError("titulo")}
                            />
                        </CampoFormulario>

                        <CampoFormulario label="Resumen" htmlFor="noticia-resumen" required>
                            <AreaTexto
                                id="noticia-resumen"
                                rows={2}
                                value={values.resumen}
                                onChange={(e) => onFieldChange("resumen", e.target.value)}
                                {...fn_obtenerPropsError("resumen")}
                            />
                        </CampoFormulario>

                        <CampoFormulario label="Autor" htmlFor="noticia-autor" required>
                            <Entrada
                                id="noticia-autor"
                                value={values.autor}
                                onChange={(e) => onFieldChange("autor", e.target.value)}
                                {...fn_obtenerPropsError("autor")}
                            />
                        </CampoFormulario>

                        <div className={styles.row}>
                            <CampoFormulario label="Categoría" htmlFor="noticia-categoria" required>
                                <Selector
                                    id="noticia-categoria"
                                    placeholder="Selecciona una categoría"
                                    options={options.categorias}
                                    value={values.categoriaId}
                                    onChange={(e) => onFieldChange("categoriaId", e.target.value)}
                                    {...fn_obtenerPropsError("categoriaId")}
                                />
                            </CampoFormulario>

                            <CampoFormulario label="Subcategoría" htmlFor="noticia-subcategoria">
                                <Selector
                                    id="noticia-subcategoria"
                                    options={options.subcategorias}
                                    value={values.subcategoriaId}
                                    onChange={(e) => onFieldChange("subcategoriaId", e.target.value)}
                                    state={options.subcategorias.length <= 1 ? "disabled" : "default"}
                                />
                            </CampoFormulario>
                        </div>

                        <div className={styles.tagsField}>
                            <span className={styles.fieldLabel}>Etiquetas</span>
                            <GrupoChipEtiqueta
                                editable
                                labels={v_etiquetasSeleccionadas}
                                availableOptions={options.etiquetas}
                                onChange={(labels) => onTagsChange(labels.map((label) => label.value))}
                            />
                        </div>

                        <div className={styles.row}>
                            <CampoFormulario label="Idioma" htmlFor="noticia-idioma" required>
                                <Selector
                                    id="noticia-idioma"
                                    placeholder="Selecciona un idioma"
                                    options={options.idiomas}
                                    value={values.idioma}
                                    onChange={(e) => onFieldChange("idioma", e.target.value)}
                                    {...fn_obtenerPropsError("idioma")}
                                />
                            </CampoFormulario>

                            <CampoFormulario label="Visibilidad" htmlFor="noticia-visibilidad" required>
                                <Selector
                                    id="noticia-visibilidad"
                                    placeholder="Selecciona la visibilidad"
                                    options={options.visibilidades}
                                    value={values.visibilidad}
                                    onChange={(e) => onFieldChange("visibilidad", e.target.value)}
                                    {...fn_obtenerPropsError("visibilidad")}
                                />
                            </CampoFormulario>
                        </div>

                        <div className={styles.row}>
                            <CampoFormulario label="Ubicación de la noticia" htmlFor="noticia-ubicacion">
                                <Entrada
                                    disabled={disabled}
                                    id="noticia-ubicacion"
                                    value={values.ubicacion || ""}
                                    maxLength={350}
                                    placeholder="Ej. 1 Calle y 5 Avenida, zona 5"
                                    onChange={(e) => onFieldChange("ubicacion", e.target.value)}
                                    {...fn_obtenerPropsError("ubicacion")}
                                />
                            </CampoFormulario>
                        </div>
                        <div className={styles.row}>
                            <CampoFormulario label="Latitud" htmlFor="noticia-latitud">
                                <Entrada
                                    state={disabled ? "disabled" : "default"}
                                    id="noticia-latitud"
                                    value={values.latitud || ""}
                                    placeholder="14.6"
                                    onChange={(e) => onFieldChange("latitud", e.target.value)}
                                />
                            </CampoFormulario>
                            <CampoFormulario label="Longitud" htmlFor="noticia-longitud">
                                <Entrada
                                    state={disabled ? "disabled" : "default"}
                                    id="noticia-longitud"
                                    value={values.longitud || ""}
                                    placeholder="-90.5"
                                    onChange={(e) => onFieldChange("longitud", e.target.value)}
                                />
                            </CampoFormulario>
                        </div>
                        <div className={styles.row}>
                            <CampoFormulario label="Fecha de publicación" htmlFor="noticia-fecha" required>
                                {/* Se escribe dd/mm/aaaa (no type="date": su formato depende del navegador)
                            o se elige en el calendario del botón. */}
                                <Entrada
                                    id="noticia-fecha"
                                    type="text"
                                    inputMode="numeric"
                                    autoComplete="off"
                                    placeholder="dd/mm/aaaa"
                                    maxLength={10}
                                    value={values.fechaPublicacion}
                                    onChange={(e) =>
                                        onFieldChange(
                                            "fechaPublicacion",
                                            fn_enmascararEntradaFecha(e.target.value),
                                        )
                                    }
                                    icon={
                                        <BotonSelectorCalendario
                                            value={values.fechaPublicacion}
                                            disabled={disabled}
                                            onPick={(fecha) => onFieldChange("fechaPublicacion", fecha)}
                                        />
                                    }
                                    {...fn_obtenerPropsError("fechaPublicacion")}
                                />
                            </CampoFormulario>

                            <CampoFormulario label="URL (slug)" htmlFor="noticia-slug" required>
                                <Entrada
                                    id="noticia-slug"
                                    value={values.slug}
                                    onChange={(e) => onSlugChange(e.target.value)}
                                    {...fn_obtenerPropsError("slug")}
                                />
                                <span className={styles.helper}>
                                    Sugerido a partir del título. Puedes editarlo; el valor que quede aquí es
                                    el que se guarda.
                                </span>
                            </CampoFormulario>
                        </div>

                        <div className={styles.row}>
                            <CampoFormulario label="Tiempo de lectura (minutos)" htmlFor="noticia-tiempo">
                                <Entrada
                                    id="noticia-tiempo"
                                    type="number"
                                    min={1}
                                    placeholder="Ej. 4"
                                    value={values.tiempoLectura}
                                    onChange={(e) => onFieldChange("tiempoLectura", e.target.value)}
                                    {...fn_obtenerPropsError("tiempoLectura")}
                                />
                                <span className={styles.helper}>Puede dejarse vacío.</span>
                            </CampoFormulario>
                        </div>
                    </section>
                    <section className={styles.card}>
                        <div className={styles.cardHeader}>
                            <h2 className={styles.cardTitle}>Contenido</h2>
                            <ChipEtiqueta label="Varias secciones" className={styles.badge} />
                        </div>

                        <div className={styles.sections}>
                            {values.secciones.map((section, index) => (
                                <SeccionContenidoNoticias
                                    key={section.id}
                                    index={index}
                                    section={section}
                                    errors={fn_obtenerErroresSeccion(index)}
                                    accept={accept.seccion}
                                    canMoveUp={index > 0}
                                    canMoveDown={index < values.secciones.length - 1}
                                    canRemove={values.secciones.length > 1}
                                    onChange={(field, value) => onSectionChange(section.id, field, value)}
                                    onImageChange={(file) => onSectionImageChange(section.id, file)}
                                    imageLimit={fn_obtenerLimiteImagenSeccion(index)}
                                    onVideoAdd={
                                        onSectionVideoAdd
                                            ? (url, youtubeId) =>
                                                  onSectionVideoAdd(section.id, url, youtubeId)
                                            : undefined
                                    }
                                    onMoveUp={() => onMoveSection(section.id, "up")}
                                    onMoveDown={() => onMoveSection(section.id, "down")}
                                    onRemove={() => onRemoveSection(section.id)}
                                />
                            ))}
                        </div>
                        {errors.secciones && (
                            <span className={styles.error} data-error="true">
                                {errors.secciones}
                            </span>
                        )}

                        <div className={styles.addSection}>
                            <Boton
                                type="button"
                                variant="outlined"
                                rounded
                                onClick={onAddSection}
                                className={styles.addSectionButton}
                            >
                                + Agregar sección
                            </Boton>
                        </div>
                    </section>
                </div>
                <aside className={styles.mediaColumn} aria-label="Archivos de la noticia">
                    <section className={styles.card}>
                        <div className={styles.cardHeader}>
                            <h2 className={styles.cardTitle}>Imagen o video principal</h2>
                            <ChipEtiqueta
                                label={mainFileRequired ? "Único, obligatorio" : "Único, opcional"}
                                className={styles.badge}
                            />
                        </div>

                        {values.archivoPrincipal ? (
                            <ElementoArchivo
                                name={values.archivoPrincipal.name}
                                status={values.archivoPrincipal.file ? "ready" : "done"}
                                description={fn_obtenerDescripcionArchivo(values.archivoPrincipal)}
                                thumbnail={fn_obtenerMiniaturaMedios(values.archivoPrincipal)}
                                onRemove={() => onMainFileChange(null)}
                            />
                        ) : (
                            <div className={styles.mediaPicker}>
                                <ZonaArrastreArchivo
                                    variant="compact"
                                    multiple={false}
                                    accept={accept.principal}
                                    title="Arrastra la imagen principal aquí"
                                    subtitle={`Se usa como portada en el listado y en el detalle. ${mainFileRequired ? "Obligatorio." : "Opcional."}`}
                                    onFiles={fn_manejarArchivosPrincipales}
                                    rejectedFiles={v_rechazadoPrincipal}
                                    hasError={Boolean(errors.archivoPrincipal)}
                                />
                                {v_errorPrincipalTamano && (
                                    <span className={styles.error} role="alert">
                                        {v_errorPrincipalTamano}
                                    </span>
                                )}
                                {onMainVideoAdd && (
                                    <CampoEnlaceYoutube
                                        id="noticia-principal-video"
                                        disabled={disabled}
                                        onAdd={onMainVideoAdd}
                                    />
                                )}
                            </div>
                        )}
                        {errors.archivoPrincipal && (
                            <span className={styles.error} data-error="true">
                                {errors.archivoPrincipal}
                            </span>
                        )}
                    </section>
                    <section className={styles.card}>
                        <div className={styles.cardHeader}>
                            <h2 className={styles.cardTitle}>Galería y adjuntos</h2>
                            <ChipEtiqueta label="Varios, opcional" className={styles.badge} />
                        </div>

                        <div className={styles.mediaPicker}>
                            <ZonaArrastreArchivo
                                variant="compact"
                                accept={accept.galeria}
                                title="Arrastra imágenes adicionales aquí"
                                subtitle={`Opcional. ${accept.formatsLabel}`}
                                onFiles={fn_manejarArchivosGaleria}
                                rejectedFiles={v_galeriaRechazada}
                            />
                            {v_galeriaErrorTamano && (
                                <span className={styles.error} role="alert">
                                    {v_galeriaErrorTamano}
                                </span>
                            )}
                            {onAddGalleryVideo && (
                                <CampoEnlaceYoutube
                                    id="noticia-galeria-video"
                                    label="¿Quieres agregar un video? Pega el enlace de YouTube"
                                    disabled={disabled}
                                    onAdd={onAddGalleryVideo}
                                />
                            )}
                        </div>

                        {values.galeria.length > 0 && (
                            <div className={styles.fileList}>
                                {values.galeria.map((file) => (
                                    <ElementoArchivo
                                        key={file.id}
                                        name={file.name}
                                        status={file.file ? "ready" : "done"}
                                        description={fn_obtenerDescripcionArchivo(file)}
                                        thumbnail={fn_obtenerMiniaturaMedios(file)}
                                        onRemove={() => onRemoveGalleryFile(file.id)}
                                    />
                                ))}
                            </div>
                        )}
                    </section>
                </aside>
            </div>

            {notice && (
                <div className={styles.notice} role="status">
                    <Icono
                        name="circle-exclamation-solid"
                        size={18}
                        color="var(--tickets-warning)"
                        className={styles.noticeIcon}
                    />
                    <Texto variant="caption" className={styles.noticeText}>
                        {notice}
                    </Texto>
                </div>
            )}

            {/* ============ Acciones ============ */}
            <AccionesFormulario align="space-between" className={styles.actions}>
                <Boton
                    type="button"
                    variant="outlined"
                    color="neutral-light"
                    rounded
                    onClick={onCancel}
                    state={disabled ? "disabled" : "default"}
                >
                    Cancelar
                </Boton>

                <div className={styles.actionsRight}>
                    <Boton
                        type="button"
                        variant="outlined"
                        color="neutral-light"
                        rounded
                        onClick={onSaveDraft}
                        state={disabled ? "disabled" : "default"}
                    >
                        Guardar borrador
                    </Boton>
                    <Boton
                        type="button"
                        rounded
                        onClick={onPreview}
                        className={styles.previewButton}
                        state={disabled ? "disabled" : "default"}
                    >
                        Vista previa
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
                </div>
            </AccionesFormulario>
        </div>
    );
};

export default FormularioNoticias;
