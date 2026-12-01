"use client";

import React, { useState, useMemo } from "react";
import { Texto } from "@/components/atoms/Texto";
import { Icono } from "@/components/atoms/Icono";
import styles from "./MOD07.module.scss";
import { CampoBusqueda } from "@/components/molecules/CampoBusqueda";

import { useObtenerManualesCategorias } from "@/features/manuales/hooks/useObtenerManualesCategorias";
import { useObtenerManualesAgrupados } from "@/features/manuales/hooks/useObtenerManualesAgrupados";
import type { InfoManual } from "@/features/manuales/servicios/graphql/MOD07/tipos";
import { Esqueleto } from "@/components/atoms/Esqueleto";

const ICONOS_CATEGORIAS = {
    todos: "people-group-solid",
    SIAF: "layer-group-solid",
    EMETRA: "emetra-solid",
    PMT: "user-group-solid",
    VEHICULOS: "car-solid",
    FINANCIERO: "bank-solid",
    NORMAS: "papers-solid",
    OTROS: "id-badge-solid",
};

const MOD07: React.FC = () => {
    const {
        data: v_manualesCategorias,
        loading: v_estaCargandoCategorias,
        error: v_errorCategorias,
    } = useObtenerManualesCategorias();
    const {
        data: v_manualesAgrupados,
        loading: v_estaCargandoAgrupados,
        error: v_errorAgrupados,
    } = useObtenerManualesAgrupados();

    const [v_categoriaSeleccionada, fn_asignarCategoriaSeleccionada] = useState<string>("todos");
    const [v_manualSeleccionado, fn_asignarManualSeleccionado] = useState<InfoManual | null>(null);
    const [v_busqueda, fn_asignarBusqueda] = useState<string>("");

    const v_todosManuales: InfoManual[] = useMemo(() => {
        if (!v_manualesAgrupados) return [];
        return v_manualesAgrupados.flatMap((group) => group.manuales || []);
    }, [v_manualesAgrupados]);

    const v_manualesFiltrados = useMemo(() => {
        const v_busquedaMinusculas = v_busqueda.trim().toLowerCase();
        return v_todosManuales.filter((m) => {
            const v_coincideCategoria =
                v_categoriaSeleccionada === "todos" || String(m.categoria) === v_categoriaSeleccionada;
            const v_hay = (m.titulo || m.nombreArchivo || "").toLowerCase();
            const v_coincideBusqueda = !v_busquedaMinusculas || v_hay.includes(v_busquedaMinusculas);
            return v_coincideCategoria && v_coincideBusqueda;
        });
    }, [v_todosManuales, v_categoriaSeleccionada, v_busqueda]);

    return (
        <div className={styles.mainContainer}>
            <div className={styles.panelLayout}>
                {/* Left panel */}
                <div className={styles.leftPanel}>
                    <Texto className={styles.panelTitle}>Manuales disponibles</Texto>

                    {/* Search */}
                    <CampoBusqueda
                        value={v_busqueda}
                        placeholder="Buscar manual..."
                        onChange={fn_asignarBusqueda}
                        onSearch={() => {}}
                    />

                    {/* Categories */}
                    <div className={styles.categories}>
                        {v_estaCargandoCategorias && (
                            <Esqueleto variant="lines" rows={3} label="Cargando categorías…" />
                        )}
                        {v_errorCategorias && (
                            <Texto variant="caption" className={styles.errorText}>
                                {v_errorCategorias.message}
                            </Texto>
                        )}
                        {v_manualesCategorias.map((cat) => (
                            <button
                                key={cat.codigo}
                                className={`${styles.categoryItem} ${v_categoriaSeleccionada === cat.codigo ? styles.categoryActive : ""} ${v_categoriaSeleccionada && v_categoriaSeleccionada !== cat.codigo ? styles.categoryHidden : ""}`}
                                onClick={() =>
                                    fn_asignarCategoriaSeleccionada((prev) =>
                                        prev === cat.codigo ? "" : cat.codigo,
                                    )
                                }
                            >
                                <Icono
                                    name={ICONOS_CATEGORIAS[cat.codigo] || "folder-solid"}
                                    size={18}
                                    color="currentColor"
                                />
                                <Texto className={styles.categoryLabel}>{cat.etiqueta}</Texto>
                            </button>
                        ))}
                    </div>

                    {/* Manuals list */}
                    <div className={styles.manualsList}>
                        {v_estaCargandoAgrupados && (
                            <Esqueleto variant="list" rows={4} label="Cargando manuales…" />
                        )}
                        {v_errorAgrupados && (
                            <Texto variant="caption" className={styles.errorText}>
                                {v_errorAgrupados.message}
                            </Texto>
                        )}
                        {!v_estaCargandoAgrupados &&
                            !v_errorAgrupados &&
                            v_manualesFiltrados.length === 0 &&
                            v_categoriaSeleccionada !== "" && (
                                <Texto variant="caption">No se encontraron manuales.</Texto>
                            )}

                        {v_manualesFiltrados.map((manual) => (
                            <button
                                key={String(manual.id)}
                                className={`${styles.manualItem} ${v_manualSeleccionado?.id === manual.id ? styles.manualActive : ""}`}
                                onClick={() => fn_asignarManualSeleccionado(manual)}
                            >
                                <Icono name="file" size={14} color="currentColor" />
                                <Texto className={styles.manualName}>
                                    {manual.titulo || manual.nombreArchivo}
                                </Texto>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Right panel - PDF viewer */}
                <div className={styles.rightPanel}>
                    {v_manualSeleccionado ? (
                        <iframe
                            src={
                                v_manualSeleccionado.urlVisualizacionAbsoluta ||
                                v_manualSeleccionado.urlVisualizacion
                            }
                            className={styles.pdfViewer}
                            title={v_manualSeleccionado.titulo || v_manualSeleccionado.nombreArchivo}
                        />
                    ) : (
                        <div className={styles.emptyState}>
                            <Texto className={styles.emptyTitle}>
                                Seleccione un manual del panel izquierdo
                            </Texto>
                            <Texto className={styles.emptySubtitle}>
                                Los manuales se mostrarán directamente en la pantalla
                            </Texto>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MOD07;
