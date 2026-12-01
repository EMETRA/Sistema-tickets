"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useArchivarNoticia } from "@/features/comunicacion/hooks/useArchivarNoticia";
import { useObtenerNoticias } from "@/features/comunicacion/hooks/useObtenerNoticias";
import { useRestaurarNoticia } from "@/features/comunicacion/hooks/useRestaurarNoticia";
import { EstadoNoticia, type FilaListaNoticia } from "@/features/comunicacion/servicios/graphql/COM03/tipos";
import { Texto } from "@/components/atoms/Texto";
import { Boton } from "@/components/atoms/Boton";
import { ContenidoModal } from "@/components/molecules/ContenidoModal";
import { ModalCargando } from "@/components/molecules/ModalCargando";
import { PanelTablaNoticias } from "@/features/comunicacion/componentes/PanelTablaNoticias";
import type { FiltroNoticias } from "../tipos";
import styles from "./VistaListaNoticias.module.scss";

interface PropsVistaListaNoticias {
    onCreate: () => void;
    onEdit: (id: string) => void;
    /**
     * false = solo lectura: sin "Crear noticia" ni acciones por fila (sin VIVI_NOTICIAS_EDITAR).
     * @default true
     */
    canEdit?: boolean;
}

/** No hay "eliminar": el Panel archiva, no borra (README "Noticias CMS" sección 3). */
type AccionLista = "archivar" | "restaurar";

/** El listado REST incluye el estado real del push de cada publicación. */
const MOSTRAR_NOTIFICACIONES = true;

/**
 * Explicación de archivar según el estado de la noticia.
 * El título viene del diseño; las descripciones de programada y borrador, el aviso del push y
 * Restaurar no están en el Figma (TODO [COM03-FLUJO]: textos propuestos, los valida diseño).
 * README sección 3: archivar o restaurar no deshace un push ya enviado.
 */
const ARCHIVAR_DESCRIPCION: Record<EstadoNoticia, string> = {
    [EstadoNoticia.PUBLICADA]:
        "Dejará de mostrarse en el Portal. La notificación push que ya se envió a VIVI no se puede deshacer.",
    [EstadoNoticia.PROGRAMADA]: "Ya no se publicará en la fecha programada. Podrás restaurarla después.",
    [EstadoNoticia.BORRADOR]: "Saldrá de borradores. Podrás restaurarla después.",
    [EstadoNoticia.ARCHIVADA]: "",
};

/** Los textos de carga no están en el diseño (siguen el estilo de "Programando tu noticia"). */
function fn_obtenerTextosAccion(type: AccionLista, noticia: FilaListaNoticia) {
    if (type === "archivar") {
        return {
            title: "¿Archivar esta noticia?",
            description: ARCHIVAR_DESCRIPCION[noticia.estado],
            loadingTitle: "Archivando la noticia",
            error: "No fue posible archivar la noticia. Intenta nuevamente.",
        };
    }
    return {
        title: "¿Restaurar esta noticia?",
        description: "Volverá a borradores. Podrás editarla y publicarla de nuevo.",
        loadingTitle: "Restaurando la noticia",
        error: "No fue posible restaurar la noticia. Intenta nuevamente.",
    };
}

const DESCRIPCION_CARGANDO = "Esto tomará unos segundos";

export default function VistaListaNoticias({ onCreate, onEdit, canEdit = true }: PropsVistaListaNoticias) {
    const [v_filtro, fn_asignarFiltro] = useState<FiltroNoticias>("all");
    const [v_busqueda, fn_asignarBusqueda] = useState("");
    const [v_busquedaAplicada, fn_asignarBusquedaAplicada] = useState("");
    const [v_pagina, fn_asignarPagina] = useState(1);
    useEffect(() => {
        if (v_busqueda === v_busquedaAplicada) return;
        const v_temporizador = setTimeout(() => {
            fn_asignarBusquedaAplicada(v_busqueda);
            fn_asignarPagina(1);
        }, 300);
        return () => clearTimeout(v_temporizador);
    }, [v_busqueda, v_busquedaAplicada]);
    const {
        data: v_noticias,
        total: v_total,
        loading: v_estaCargando,
        error: v_error,
        refetch: fn_recargar,
    } = useObtenerNoticias({
        estado: v_filtro === "all" ? null : (v_filtro as EstadoNoticia),
        busqueda: v_busquedaAplicada,
        page: v_pagina,
        limit: 20,
    });
    const v_paginas = Math.max(1, Math.ceil(v_total / 20));
    useEffect(() => {
        if (!v_estaCargando && v_pagina > v_paginas) fn_asignarPagina(v_paginas);
    }, [v_estaCargando, v_pagina, v_paginas]);
    const { archivarNoticia: fn_archivarNoticia } = useArchivarNoticia();
    const { restaurarNoticia: fn_restaurarNoticia } = useRestaurarNoticia();
    // Acción en curso: primero se confirma y luego se procesa con el modal de carga.
    const [v_accionPendiente, fn_asignarAccionPendiente] = useState<{
        type: AccionLista;
        noticia: FilaListaNoticia;
    } | null>(null);
    const [v_estaProcesando, fn_asignarEstaProcesando] = useState(false);
    const v_refProcesando = useRef(false);
    const [v_errorAccion, fn_asignarErrorAccion] = useState<string | null>(null);

    const v_filas: FilaListaNoticia[] = useMemo(
        () =>
            v_noticias.map((noticia) => ({
                ...noticia,
                estadoNotificacion: noticia.estadoNotificacion ?? null,
            })),
        [v_noticias],
    );

    const v_estaVacio =
        !v_estaCargando && !v_error && v_noticias.length === 0 && v_filtro === "all" && !v_busquedaAplicada;
    const v_estadoError = (v_error as (Error & { statusCode?: number }) | null)?.statusCode;
    const v_mensajeError =
        v_estadoError === 403
            ? "Tu sesión no tiene permiso para consultar las noticias."
            : v_estadoError === 404
              ? "La ruta del servicio de noticias no está disponible. Solicita revisar la conexión del Panel."
              : "El servicio no respondió correctamente. Puedes reintentar sin crear otra publicación.";

    // Archivar y restaurar necesitan la fila completa (slug, idioma, visibilidad) para guardarNoticiaCms.
    const fn_abrirAccion = (type: AccionLista, id: string) => {
        const v_noticia = v_filas.find((row) => row.id === id);
        if (!v_noticia) return;
        fn_asignarErrorAccion(null);
        fn_asignarAccionPendiente({ type, noticia: v_noticia });
    };

    const v_manejadoresAccion: Record<AccionLista, (noticia: FilaListaNoticia) => Promise<unknown>> = {
        archivar: fn_archivarNoticia,
        restaurar: fn_restaurarNoticia,
    };

    const fn_confirmarAccion = async () => {
        // processingRef bloquea el doble clic antes de que React vuelva a pintar.
        if (!v_accionPendiente || v_refProcesando.current) return;
        v_refProcesando.current = true;
        // Se cierra la confirmación y se muestra el modal de carga mientras se procesa.
        fn_asignarEstaProcesando(true);
        try {
            await v_manejadoresAccion[v_accionPendiente.type](v_accionPendiente.noticia);
            await fn_recargar();
        } catch {
            fn_asignarErrorAccion(
                fn_obtenerTextosAccion(v_accionPendiente.type, v_accionPendiente.noticia).error,
            );
        } finally {
            v_refProcesando.current = false;
            fn_asignarEstaProcesando(false);
            fn_asignarAccionPendiente(null);
        }
    };

    const v_textosPendientes = v_accionPendiente
        ? fn_obtenerTextosAccion(v_accionPendiente.type, v_accionPendiente.noticia)
        : null;

    return (
        <>
            <header className={styles.header}>
                <div>
                    <span className={styles.eyebrow}>Comunicación</span>
                    <h1 className={styles.title}>Noticias</h1>
                    <p className={styles.subtitle}>
                        Gestiona las publicaciones del Portal y sus notificaciones a VIVI.
                    </p>
                </div>
                <div className={styles.headerActions}>
                    <Boton
                        variant="outlined"
                        state={v_estaCargando ? "disabled" : "default"}
                        onClick={() => void fn_recargar()}
                    >
                        Actualizar listado
                    </Boton>
                    {canEdit && (
                        <Boton rounded onClick={onCreate}>
                            Crear noticia
                        </Boton>
                    )}
                </div>
            </header>
            <div className={styles.listSummary} aria-live="polite">
                <span>
                    {v_estaCargando
                        ? "Consultando noticias…"
                        : v_error
                          ? "Consulta no disponible"
                          : `${v_total} noticia${v_total === 1 ? "" : "s"} en el filtro actual`}
                </span>
                <span>Publicación y notificación se muestran por separado.</span>
            </div>

            {v_errorAccion && (
                <Texto variant="caption" className={styles.errorText}>
                    {v_errorAccion}
                </Texto>
            )}

            <PanelTablaNoticias
                errorMessage={v_error ? v_mensajeError : undefined}
                onRetry={() => void fn_recargar()}
                noticias={v_filas}
                loading={v_estaCargando}
                showNotifications={MOSTRAR_NOTIFICACIONES}
                canEdit={canEdit}
                isEmpty={v_estaVacio}
                filter={v_filtro}
                onFilterChange={(value) => {
                    fn_asignarPagina(1);
                    fn_asignarFiltro(value);
                }}
                search={v_busqueda}
                onSearchChange={fn_asignarBusqueda}
                onCreate={onCreate}
                onEdit={onEdit}
                onArchive={(id) => fn_abrirAccion("archivar", id)}
                onRestore={(id) => fn_abrirAccion("restaurar", id)}
            />

            {!v_error && v_total > 0 && (
                <nav className={styles.pagination} aria-label="Páginas de noticias">
                    <Boton
                        variant="outlined"
                        state={v_estaCargando || v_pagina <= 1 ? "disabled" : "default"}
                        onClick={() => fn_asignarPagina((p) => p - 1)}
                    >
                        Anterior
                    </Boton>
                    <Texto variant="caption">
                        Página {v_pagina} de {v_paginas} · {v_total} noticias
                    </Texto>
                    <Boton
                        variant="outlined"
                        state={v_estaCargando || v_pagina >= v_paginas ? "disabled" : "default"}
                        onClick={() => fn_asignarPagina((p) => p + 1)}
                    >
                        Siguiente
                    </Boton>
                </nav>
            )}

            {v_textosPendientes && (
                <>
                    <ContenidoModal
                        variant="compact"
                        isOpen={!v_estaProcesando}
                        title={v_textosPendientes.title}
                        description={v_textosPendientes.description}
                        onClose={() => fn_asignarAccionPendiente(null)}
                        onConfirm={fn_confirmarAccion}
                    />
                    <ModalCargando
                        isOpen={v_estaProcesando}
                        title={v_textosPendientes.loadingTitle}
                        description={DESCRIPCION_CARGANDO}
                    />
                </>
            )}
        </>
    );
}
