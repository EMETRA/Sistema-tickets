import React from "react";
import classNames from "classnames";
import {
    EstadoNoticia,
    EstadoNotificacion,
    type FilaListaNoticia,
} from "@/features/comunicacion/servicios/graphql/COM03/tipos";
import { BotonAlternar } from "@/components/atoms/BotonAlternar";
import type { OpcionBotonAlternar } from "@/components/atoms/BotonAlternar";
import { ChipEtiqueta } from "@/components/atoms/ChipEtiqueta";
import { Boton } from "@/components/atoms/Boton";
import { Icono } from "@/components/atoms/Icono";
import { CampoBusqueda } from "@/components/molecules/CampoBusqueda";
import type { FiltroNoticias, PropsPanelTablaNoticias } from "./tipos";
import styles from "./PanelTablaNoticias.module.scss";
import ActividadNoticias from "../ActividadNoticias/ActividadNoticias";

type ClaveColumna = "titulo" | "estado" | "notificacion" | "autor" | "responsables" | "fecha" | "acciones";

/** Columnas de la tabla, en orden. Notificación y Acciones se pueden ocultar por props. */
const COLUMNAS: { key: ClaveColumna; label: string }[] = [
    { key: "titulo", label: "Título" },
    { key: "estado", label: "Estado" },
    { key: "notificacion", label: "Notificación" },
    { key: "autor", label: "Autor editorial" },
    { key: "responsables", label: "Registro y edición" },
    { key: "fecha", label: "Fecha" },
    { key: "acciones", label: "Acciones" },
];
const OPCIONES_FILTRO: OpcionBotonAlternar[] = [
    { label: "Todas", value: "all" },
    { label: "Publicadas", value: EstadoNoticia.PUBLICADA },
    { label: "Borradores", value: EstadoNoticia.BORRADOR },
    { label: "Programadas", value: EstadoNoticia.PROGRAMADA },
    { label: "Archivadas", value: EstadoNoticia.ARCHIVADA },
];

const ETIQUETA_ESTADO_NOTICIA: Record<EstadoNoticia, string> = {
    [EstadoNoticia.PROGRAMADA]: "Programada",
    [EstadoNoticia.PUBLICADA]: "Publicada",
    [EstadoNoticia.BORRADOR]: "Borrador",
    [EstadoNoticia.ARCHIVADA]: "Archivada",
};

const ETIQUETA_ESTADO_NOTIFICACION: Record<EstadoNotificacion, string> = {
    [EstadoNotificacion.ENVIADO]: "Enviada al proveedor",
    [EstadoNotificacion.PENDIENTE]: "Pendiente",
    [EstadoNotificacion.ERROR]: "Error",
    [EstadoNotificacion.PARCIAL]: "Envío parcial",
    [EstadoNotificacion.INCIERTA]: "Envío incierto",
    [EstadoNotificacion.SIN_DESTINATARIOS]: "Sin dispositivos",
    [EstadoNotificacion.SIN_PUBLICACION]: "Sin publicación",
    [EstadoNotificacion.NO_DISPONIBLE]: "Sin dato disponible",
};

const CLASE_PASTILLA: Record<EstadoNoticia | EstadoNotificacion, string> = {
    [EstadoNoticia.PROGRAMADA]: styles["pill--warning"],
    [EstadoNoticia.PUBLICADA]: styles["pill--success"],
    [EstadoNoticia.BORRADOR]: styles["pill--neutral"],
    [EstadoNoticia.ARCHIVADA]: styles["pill--info"],
    [EstadoNotificacion.ENVIADO]: styles["pill--success"],
    [EstadoNotificacion.PENDIENTE]: styles["pill--warning"],
    [EstadoNotificacion.ERROR]: styles["pill--danger"],
    [EstadoNotificacion.PARCIAL]: styles["pill--warning"],
    [EstadoNotificacion.INCIERTA]: styles["pill--warning"],
    [EstadoNotificacion.SIN_DESTINATARIOS]: styles["pill--neutral"],
    [EstadoNotificacion.SIN_PUBLICACION]: styles["pill--neutral"],
    [EstadoNotificacion.NO_DISPONIBLE]: styles["pill--neutral"],
};

const VALOR_VACIO = "—";

const FORMATEADOR_FECHA = new Intl.DateTimeFormat("es-GT", {
    timeZone: "America/Guatemala",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
});

function fn_formatearFecha(fecha: string | null): string {
    if (!fecha) return VALOR_VACIO;
    const v_fecha = new Date(fecha);
    return Number.isNaN(v_fecha.getTime()) ? VALOR_VACIO : FORMATEADOR_FECHA.format(v_fecha);
}

/**
 * Componente NewsTablePanel - Listado de noticias con tabs, buscador,
 * estado de carga (skeleton) y estado vacío.
 */
const PanelTablaNoticias: React.FC<PropsPanelTablaNoticias> = ({
    noticias,
    loading = false,
    notificationsLoading = false,
    isEmpty = false,
    filter,
    onFilterChange,
    search,
    onSearchChange,
    onEdit,
    onArchive,
    onRestore,
    showNotifications = true,
    canEdit = true,
    errorMessage,
    onRetry,
    className,
}) => {
    const fn_dibujarNotificacion = (noticia: FilaListaNoticia) => {
        if (notificationsLoading) {
            return (
                <span
                    className={classNames(styles.skeleton, styles["skeleton--short"])}
                    aria-label="Cargando"
                />
            );
        }
        if (!noticia.estadoNotificacion) {
            return <span className={styles.muted}>{VALOR_VACIO}</span>;
        }
        return (
            <ChipEtiqueta
                label={ETIQUETA_ESTADO_NOTIFICACION[noticia.estadoNotificacion]}
                className={classNames(styles.pill, CLASE_PASTILLA[noticia.estadoNotificacion])}
            />
        );
    };

    const fn_dibujarAcciones = (noticia: FilaListaNoticia) => {
        if (noticia.estado === EstadoNoticia.ARCHIVADA) {
            return (
                <Boton
                    rounded
                    color="success"
                    className={styles.actionButton}
                    onClick={() => onRestore?.(noticia.id)}
                >
                    Restaurar
                </Boton>
            );
        }

        // No hay borrado (README "Noticias CMS" sección 3): todas, incluidos los borradores, se archivan.
        return (
            <>
                <Boton
                    rounded
                    variant="outlined"
                    color="neutral-light"
                    className={styles.actionButton}
                    onClick={() => onEdit?.(noticia.id)}
                >
                    Editar
                </Boton>
                <Boton rounded className={styles.actionButton} onClick={() => onArchive?.(noticia.id)}>
                    Archivar
                </Boton>
            </>
        );
    };

    const v_columnasVisibles = COLUMNAS.filter(
        (column) =>
            (column.key !== "notificacion" || showNotifications) && (column.key !== "acciones" || canEdit),
    );

    const fn_dibujarCelda = (key: ClaveColumna, noticia: FilaListaNoticia) => {
        switch (key) {
            case "titulo":
                return <span className={styles.title}>{noticia.titulo}</span>;
            case "estado":
                return (
                    <ChipEtiqueta
                        label={ETIQUETA_ESTADO_NOTICIA[noticia.estado]}
                        className={classNames(styles.pill, CLASE_PASTILLA[noticia.estado])}
                    />
                );
            case "notificacion":
                return fn_dibujarNotificacion(noticia);
            case "autor":
                return <span className={styles.text}>{noticia.autor}</span>;
            case "responsables":
                return <ActividadNoticias compact activity={noticia.actividadEditorial} />;
            case "fecha":
                return <span className={styles.text}>{fn_formatearFecha(noticia.fecha)}</span>;
            case "acciones":
                return <div className={styles.actions}>{fn_dibujarAcciones(noticia)}</div>;
        }
    };

    const fn_dibujarCuerpo = () => {
        if (errorMessage)
            return (
                <div className={styles.errorState} role="alert">
                    <h2>No fue posible cargar las noticias</h2>
                    <p>{errorMessage}</p>
                    <Boton variant="outlined" onClick={onRetry}>
                        Reintentar noticias
                    </Boton>
                </div>
            );
        if (loading)
            return (
                <div className={styles.loadingState} role="status" aria-label="Cargando noticias">
                    {[1, 2, 3].map((n) => (
                        <span key={n} className={styles.skeleton} />
                    ))}
                </div>
            );
        if (!noticias.length)
            return (
                <div className={styles.emptyState}>
                    <Icono name="file-lines-regular" size={24} />
                    <h2>
                        {isEmpty ? "Aún no hay noticias" : "No hay noticias que coincidan con el filtro."}
                    </h2>
                    <p>
                        {isEmpty
                            ? "Las noticias que registres aparecerán en este listado."
                            : "Prueba con otro título o restablece los filtros."}
                    </p>
                    {!isEmpty && (
                        <Boton
                            variant="outlined"
                            onClick={() => {
                                onFilterChange("all");
                                onSearchChange("");
                            }}
                        >
                            Limpiar filtros
                        </Boton>
                    )}
                </div>
            );
        return (
            <div className={styles.tableScroll} role="region" aria-label="Listado de noticias" tabIndex={0}>
                <table className={styles.table}>
                    <caption>Noticias del filtro seleccionado</caption>
                    <thead>
                        <tr>
                            {v_columnasVisibles.map((c) => (
                                <th key={c.key} scope="col">
                                    {c.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {noticias.map((n) => (
                            <tr key={n.id}>
                                {v_columnasVisibles.map((c) => (
                                    <td key={c.key} data-column={c.key}>
                                        {fn_dibujarCelda(c.key, n)}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    };

    return (
        <div className={classNames(styles.NewsTablePanel, className)}>
            <div className={styles.toolbar}>
                <BotonAlternar
                    variant="segmented"
                    options={OPCIONES_FILTRO}
                    value={filter}
                    onChange={(value) => onFilterChange(value as FiltroNoticias)}
                    disabled={loading}
                />

                <CampoBusqueda
                    value={search}
                    placeholder="Buscar noticia"
                    onChange={onSearchChange}
                    onSearch={() => onSearchChange(search)}
                    className={styles.search}
                />
            </div>

            {fn_dibujarCuerpo()}
        </div>
    );
};

export default PanelTablaNoticias;
