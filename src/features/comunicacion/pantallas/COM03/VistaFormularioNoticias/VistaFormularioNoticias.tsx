"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { fn_desplazarArriba } from "@/compartido/utilidades/desplazarArriba";
import { fn_desplazarAPrimerError } from "@/compartido/utilidades/desplazarAPrimerError";
import { fn_crearClaveIdempotencia } from "@/compartido/utilidades/crearClaveIdempotencia";
import { useObtenerCategoriasNoticia } from "@/features/comunicacion/hooks/useObtenerCategoriasNoticia";
import { useObtenerEtiquetasNoticia } from "@/features/comunicacion/hooks/useObtenerEtiquetasNoticia";
import { useObtenerNoticia } from "@/features/comunicacion/hooks/useObtenerNoticia";
import { useGuardarNoticia } from "@/features/comunicacion/hooks/useGuardarNoticia";
import {
    AccionNoticia,
    type CategoriaNoticia,
    type EtiquetaNoticia,
    type DetalleResultadoGuardarNoticiaCms,
    type NoticiaDetalle,
} from "@/features/comunicacion/servicios/graphql/COM03/tipos";
import {
    fn_aNoticiaCmsError,
    type ErrorNoticiaCms,
} from "@/features/comunicacion/servicios/graphql/COM03/noticiaCmsError";
import { Boton } from "@/components/atoms/Boton";
import { Texto } from "@/components/atoms/Texto";
import { Titulo } from "@/components/atoms/Titulo";
import { ContenidoModal } from "@/components/molecules/ContenidoModal";
import { ModalCargando } from "@/components/molecules/ModalCargando";
import {
    FormularioNoticias,
    type OpcionesFormularioNoticias,
} from "@/features/comunicacion/componentes/FormularioNoticias";
import { VistaPreviaNoticias } from "@/features/comunicacion/componentes/VistaPreviaNoticias";
import { TarjetaResultadoNoticias } from "@/features/comunicacion/componentes/TarjetaResultadoNoticias";
import {
    fn_crearCacheRecursos,
    fn_prepararCargaGuardarNoticia,
} from "../utilidades/prepararCargaGuardarNoticia";
import {
    fn_obtenerClaveParaIntento,
    fn_obtenerContenidoDelIntento,
    type IntentoGuardado,
} from "../utilidades/claveIdempotente";
import {
    EXITO_PUBLICADA_NO_VISIBLE,
    MENSAJE_CONFLICTO_SLUG,
    fn_obtenerReferenciaError,
    fn_obtenerTextosError,
    fn_obtenerTextosFlujo,
} from "./textosFlujo";
import {
    OPCIONES_IDIOMA,
    TIPOS_ACEPTADOS_FORMULARIO_NOTICIAS,
    OPCION_SIN_SUBCATEGORIA,
    COLORES_CHIP_ETIQUETA,
    OPCIONES_VISIBILIDAD,
} from "../constantes";
import { useFormularioNoticias } from "../hooks/useFormularioNoticias";
import styles from "./VistaFormularioNoticias.module.scss";
import ActividadNoticias from "@/features/comunicacion/componentes/ActividadNoticias/ActividadNoticias";

interface PropsVistaFormularioNoticias {
    /** null = crear; con valor = editar */
    noticiaId: string | null;
    onBack: () => void;
    /**
     * false = sin "Publicar" en el formulario ni en la vista previa (sin VIVI_NOTICIAS_PUBLICAR).
     * @default true
     */
    canPublish?: boolean;
}

/**
 * Pantalla del formulario. Espera el detalle (en edición) y los catálogos antes de montar
 * el formulario, porque useNewsForm solo lee los valores iniciales al montarse.
 */
export default function VistaFormularioNoticias({
    noticiaId,
    onBack,
    canPublish = true,
}: PropsVistaFormularioNoticias) {
    const {
        data: v_noticia,
        loading: v_estaCargandoNoticia,
        error: v_noticiaError,
        refetch: fn_reintentarNoticia,
    } = useObtenerNoticia(noticiaId);
    const {
        data: v_categorias,
        loading: v_estaCargandoCategorias,
        error: v_categoriasError,
        refetch: fn_reintentarCategorias,
    } = useObtenerCategoriasNoticia();
    const {
        data: v_etiquetas,
        loading: v_estaCargandoEtiquetas,
        error: v_etiquetasError,
        refetch: fn_reintentarEtiquetas,
    } = useObtenerEtiquetasNoticia();

    const v_estaCargando =
        v_estaCargandoCategorias || v_estaCargandoEtiquetas || (Boolean(noticiaId) && v_estaCargandoNoticia);
    const v_tieneError = Boolean(
        v_categoriasError || v_etiquetasError || (noticiaId && (v_noticiaError || !v_noticia)),
    );

    if (v_estaCargando) {
        return (
            <Texto variant="caption" className={styles.status}>
                {noticiaId ? "Cargando noticia..." : "Cargando formulario..."}
            </Texto>
        );
    }

    if (v_tieneError) {
        return (
            <div className={styles.statusBlock}>
                <Texto variant="caption" className={styles.error}>
                    {noticiaId
                        ? "No fue posible cargar la noticia. Intenta nuevamente."
                        : "No fue posible cargar el formulario. Intenta nuevamente."}
                </Texto>
                <Boton
                    onClick={() => {
                        void Promise.all([
                            fn_reintentarNoticia(),
                            fn_reintentarCategorias(),
                            fn_reintentarEtiquetas(),
                        ]);
                    }}
                >
                    Reintentar formulario
                </Boton>
                <Boton variant="outlined" rounded onClick={onBack}>
                    Ver listado de noticias
                </Boton>
            </div>
        );
    }

    return (
        <ContenidoFormularioNoticias
            key={v_noticia?.id ?? "nueva"}
            initial={v_noticia}
            categorias={v_categorias}
            etiquetas={v_etiquetas}
            onBack={onBack}
            canPublish={canPublish}
        />
    );
}

interface PropsContenidoFormularioNoticias {
    initial: NoticiaDetalle | null;
    categorias: CategoriaNoticia[];
    etiquetas: EtiquetaNoticia[];
    onBack: () => void;
    canPublish: boolean;
}

function ContenidoFormularioNoticias({
    initial,
    categorias,
    etiquetas,
    onBack,
    canPublish,
}: PropsContenidoFormularioNoticias) {
    const v_formulario = useFormularioNoticias(initial);
    // La vista previa es un modo de esta pantalla (no otra URL) para no perder el estado ni los archivos.
    const [v_esVistaPrevia, fn_asignarEsVistaPrevia] = useState(false);
    const v_refPantalla = useRef<HTMLDivElement>(null);
    // Cuenta los intentos con errores; cada cambio lleva al primer error ya pintado.
    const [v_intentosFallidos, fn_asignarIntentosFallidos] = useState(0);

    useEffect(() => {
        if (v_intentosFallidos === 0) return;
        fn_desplazarAPrimerError(v_refPantalla.current);
    }, [v_intentosFallidos]);
    const v_tieneErrores = Object.keys(v_formulario.errors).length > 0;
    const {
        categoriaId: v_categoriaId,
        subcategoriaId: v_subcategoriaId,
        etiquetaIds: v_etiquetaIds,
    } = v_formulario.values;

    const v_opciones: OpcionesFormularioNoticias = useMemo(
        () => ({
            // Árbol TB_CATEGORIA: raíces en Categoría, hijas de la elegida en Subcategoría.
            categorias: categorias
                .filter((categoria) => categoria.categoriaPadreId === null)
                .map((categoria) => ({ value: categoria.id, label: categoria.nombre })),
            subcategorias: [
                OPCION_SIN_SUBCATEGORIA,
                ...categorias
                    .filter(
                        (categoria) => v_categoriaId !== "" && categoria.categoriaPadreId === v_categoriaId,
                    )
                    .map((categoria) => ({
                        value: categoria.id,
                        label: categoria.nombre,
                    })),
            ],
            idiomas: OPCIONES_IDIOMA,
            visibilidades: OPCIONES_VISIBILIDAD,
            etiquetas: etiquetas.map((etiqueta) => ({
                value: etiqueta.id,
                label: etiqueta.nombre,
                ...COLORES_CHIP_ETIQUETA,
            })),
        }),
        [categorias, etiquetas, v_categoriaId],
    );

    // Nombres para los chips de la vista previa
    const v_etiquetasCategoria = useMemo(
        () =>
            [v_categoriaId, v_subcategoriaId]
                .filter(Boolean)
                .map((id) => categorias.find((categoria) => categoria.id === id)?.nombre)
                .filter((nombre): nombre is string => Boolean(nombre)),
        [categorias, v_categoriaId, v_subcategoriaId],
    );
    const v_etiquetasEtiqueta = useMemo(
        () =>
            v_etiquetaIds
                .map((id) => etiquetas.find((etiqueta) => etiqueta.id === id)?.nombre)
                .filter((nombre): nombre is string => Boolean(nombre)),
        [etiquetas, v_etiquetaIds],
    );

    // Valida y, si hay errores, pide llevar al primero.
    const fn_validar = (mode: "publicar" | "borrador") => {
        const v_esValido = v_formulario.validate(mode);
        if (!v_esValido) fn_asignarIntentosFallidos((count) => count + 1);
        return v_esValido;
    };

    // Flujo de guardado: confirmar → guardando → éxito / error
    const { guardarNoticia: fn_guardarNoticia } = useGuardarNoticia();
    const [v_accion, fn_asignarAccion] = useState<AccionNoticia | null>(null);
    const [v_paso, fn_asignarPaso] = useState<"idle" | "confirm" | "saving" | "success" | "error">("idle");
    const v_textos = v_accion
        ? fn_obtenerTextosFlujo(v_accion, v_formulario.values.fechaPublicacion, initial?.estado ?? null)
        : null;
    // Último resultado o error de guardarNoticiaCms (README).
    const [v_resultado, fn_asignarResultado] = useState<DetalleResultadoGuardarNoticiaCms | null>(null);
    const [v_errorGuardado, fn_asignarErrorGuardado] = useState<ErrorNoticiaCms | null>(null);

    // Evita envíos repetidos:
    // - savingRef bloquea cualquier clic mientras hay un envío en curso (doble clic, Reintentar).
    // - La clave idempotente depende del contenido (claveParaIntento): si se reenvía lo mismo
    //   (reintento por red o timeout) va la misma clave y backend no duplica; si cambió cualquier
    //   dato, va una clave nueva (reusarla con otro contenido daría 409 IDEMPOTENCY_CONFLICT).
    const v_refGuardando = useRef(false);
    const v_intentoRef = useRef<IntentoGuardado | null>(null);
    const v_recursosRef = useRef(fn_crearCacheRecursos());

    // Mientras se envía, el navegador pide confirmación antes de refrescar o cerrar la pestaña.
    useEffect(() => {
        if (v_paso !== "saving") return;
        const fn_manejarDescargaPrevia = (event: BeforeUnloadEvent) => {
            event.preventDefault();
        };
        window.addEventListener("beforeunload", fn_manejarDescargaPrevia);
        return () => window.removeEventListener("beforeunload", fn_manejarDescargaPrevia);
    }, [v_paso]);

    const fn_preguntarConfirmacion = (nextAccion: AccionNoticia) => {
        fn_asignarAccion(nextAccion);
        fn_asignarPaso("confirm");
    };

    const fn_guardar = async () => {
        if (!v_accion || v_refGuardando.current) return;
        v_refGuardando.current = true;
        fn_asignarPaso("saving");
        let v_estaExitoso = false;
        let v_errorCms: ErrorNoticiaCms | null = null;
        try {
            const { variables: v_variables } = await fn_prepararCargaGuardarNoticia(
                v_formulario.values,
                initial,
                v_accion,
                v_recursosRef.current,
            );
            const v_intento = fn_obtenerClaveParaIntento(
                v_intentoRef.current,
                fn_obtenerContenidoDelIntento(v_variables.input),
                fn_crearClaveIdempotencia,
            );
            v_intentoRef.current = v_intento;
            v_variables.input.claveIdempotente = v_intento.clave;
            // "guardada", "publicada" e `idempotente: true` son éxito (README).
            fn_asignarResultado(await fn_guardarNoticia(v_variables));
            fn_asignarErrorGuardado(null);
            v_estaExitoso = true;
        } catch (err) {
            v_errorCms = fn_aNoticiaCmsError(err);
            fn_asignarErrorGuardado(v_errorCms);
            v_estaExitoso = false;
        } finally {
            v_refGuardando.current = false;
        }

        // Conflicto de clave (misma clave con otro contenido): el siguiente intento usa una nueva.
        if (v_errorCms?.codigo === "IDEMPOTENCY_CONFLICT") v_intentoRef.current = null;

        // Slug repetido: se corrige en el formulario, no en una pantalla de error. Se vuelve al
        // formulario con el campo marcado y se lleva hasta él. Al cambiar el slug cambia el
        // contenido, así que el siguiente envío ya lleva otra clave.
        if (v_errorCms?.codigo === "SLUG_IDIOMA_CONFLICT") {
            fn_asignarPaso("idle");
            fn_asignarEsVistaPrevia(false);
            v_formulario.setFieldError("slug", MENSAJE_CONFLICTO_SLUG);
            fn_asignarIntentosFallidos((count) => count + 1);
            return;
        }
        // La pantalla de resultado reemplaza al formulario: se muestra desde arriba.
        fn_desplazarArriba(v_refPantalla.current);
        fn_asignarPaso(v_estaExitoso ? "success" : "error");
    };

    const fn_manejarGuardadoBorrador = () => {
        if (!fn_validar("borrador")) return;
        fn_preguntarConfirmacion(AccionNoticia.BORRADOR);
    };

    // Al cambiar entre formulario y vista previa se sube al inicio de la pantalla.
    const fn_mostrarVistaPrevia = (value: boolean) => {
        fn_desplazarArriba(v_refPantalla.current);
        fn_asignarEsVistaPrevia(value);
    };

    const fn_manejarVistaPrevia = () => {
        if (!fn_validar("publicar")) return;
        fn_mostrarVistaPrevia(true);
    };

    const fn_manejarPublicacion = () => {
        if (!canPublish || !fn_validar("publicar")) return;
        fn_preguntarConfirmacion(
            v_formulario.publishIntent === "programar" ? AccionNoticia.PROGRAMAR : AccionNoticia.PUBLICAR,
        );
    };

    const v_textosError = fn_obtenerTextosError(v_errorGuardado);

    const fn_manejarRegresoAFormulario = () => {
        // La clave no se toca aquí: si la persona corrige algo, el contenido cambia y el siguiente
        // envío lleva otra clave; si reenvía lo mismo, se reusa (claveParaIntento).
        fn_asignarPaso("idle");
        fn_mostrarVistaPrevia(false);
    };

    if (v_textos && v_paso === "success") {
        // "Publicar" una noticia privada: backend la guarda como publicada pero no la hace visible.
        const v_exito =
            v_accion === AccionNoticia.PUBLICAR && v_resultado?.resultado === "guardada"
                ? EXITO_PUBLICADA_NO_VISIBLE
                : v_textos.success;
        return (
            <div ref={v_refPantalla} className={styles.screen}>
                <Titulo variant="mid" tag="h1" className={styles.resultHeading}>
                    Comunicación
                </Titulo>
                <TarjetaResultadoNoticias
                    status="success"
                    title={v_exito.title}
                    description={v_exito.description}
                    badge={v_exito.badge}
                    note={v_exito.note}
                    primaryAction={{ label: "Ver listado de noticias", onClick: onBack }}
                />
            </div>
        );
    }

    if (v_textos && v_paso === "error") {
        const v_noExisteNoticia = v_errorGuardado?.codigo === "NEWS_NOT_FOUND";
        return (
            <div ref={v_refPantalla} className={styles.screen}>
                <Titulo variant="mid" tag="h1" className={styles.resultHeading}>
                    Comunicación
                </Titulo>
                <TarjetaResultadoNoticias
                    status="error"
                    title={v_textos.errorTitle}
                    description={v_textosError.description}
                    reference={fn_obtenerReferenciaError(v_errorGuardado)}
                    primaryAction={
                        v_textosError.retryable
                            ? { label: "Reintentar", onClick: fn_guardar }
                            : v_noExisteNoticia
                              ? { label: "Ver listado de noticias", onClick: onBack }
                              : { label: "Volver al formulario", onClick: fn_manejarRegresoAFormulario }
                    }
                    secondaryAction={
                        v_textosError.retryable
                            ? { label: "Volver al formulario", onClick: fn_manejarRegresoAFormulario }
                            : undefined
                    }
                />
            </div>
        );
    }

    const v_modalesFlujo = v_textos && (
        <>
            <ContenidoModal
                variant="compact"
                align={v_textos.confirm.align}
                isOpen={v_paso === "confirm"}
                title={v_textos.confirm.title}
                description={v_textos.confirm.description}
                onClose={() => fn_asignarPaso("idle")}
                onConfirm={fn_guardar}
            />
            <ModalCargando
                isOpen={v_paso === "saving"}
                title={v_textos.loading.title}
                description={v_textos.loading.description}
            />
        </>
    );

    if (v_esVistaPrevia) {
        return (
            <div ref={v_refPantalla} className={styles.screen}>
                <VistaPreviaNoticias
                    values={v_formulario.values}
                    categoryLabels={v_etiquetasCategoria}
                    tagLabels={v_etiquetasEtiqueta}
                    onBack={() => fn_mostrarVistaPrevia(false)}
                    onPublish={fn_manejarPublicacion}
                    canPublish={canPublish}
                />
                {v_modalesFlujo}
            </div>
        );
    }

    return (
        <div ref={v_refPantalla} className={styles.screen}>
            {v_tieneErrores && (
                <Texto variant="caption" className={styles.errorSummary}>
                    Revisa los campos marcados antes de continuar.
                </Texto>
            )}

            {initial && <ActividadNoticias activity={initial.actividadEditorial} />}

            <FormularioNoticias
                heading={initial ? "Editar noticia" : "Crear noticia"}
                values={v_formulario.values}
                errors={v_formulario.errors}
                options={v_opciones}
                accept={TIPOS_ACEPTADOS_FORMULARIO_NOTICIAS}
                onTitleChange={v_formulario.setTitle}
                onSlugChange={v_formulario.setSlug}
                onFieldChange={v_formulario.setField}
                onTagsChange={v_formulario.setTags}
                onMainFileChange={v_formulario.setMainFile}
                onAddSection={v_formulario.addSection}
                onSectionChange={v_formulario.updateSection}
                onSectionImageChange={v_formulario.setSectionImage}
                onMoveSection={v_formulario.moveSection}
                onRemoveSection={v_formulario.removeSection}
                onAddGalleryFiles={v_formulario.addGalleryFiles}
                onRemoveGalleryFile={v_formulario.removeGalleryFile}
                onMainVideoAdd={v_formulario.setMainVideo}
                onSectionVideoAdd={v_formulario.setSectionVideo}
                onAddGalleryVideo={v_formulario.addGalleryVideo}
                onCancel={onBack}
                onSaveDraft={fn_manejarGuardadoBorrador}
                onPreview={fn_manejarVistaPrevia}
                onPublish={fn_manejarPublicacion}
                // El contrato admite noticias sin imagen principal.
                mainFileRequired={false}
                canPublish={canPublish}
            />
            {v_modalesFlujo}
        </div>
    );
}
