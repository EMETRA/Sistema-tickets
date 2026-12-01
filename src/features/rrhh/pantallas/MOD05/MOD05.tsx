"use client";

import React, { useState } from "react";
import { Titulo } from "../../../../components/atoms/Titulo";
import { CampoFormulario } from "../../../../components/molecules/CampoFormulario";
import { Casilla } from "../../../../components/atoms/Casilla";
import { Entrada } from "../../../../components/atoms/Entrada";
import { Selector } from "../../../../components/atoms/Selector";
import { Boton } from "../../../../components/atoms/Boton";
import { Texto } from "../../../../components/atoms/Texto";

import { ContenidoModal } from "@/components/molecules/ContenidoModal";

import styles from "./MOD05.module.scss";

import { useObtenerReporteRhEstatusOpciones } from "@/features/rrhh/hooks/useObtenerReporteRhEstatusOpciones";
import { useObtenerReporteRhCamposDisponibles } from "@/features/rrhh/hooks/useObtenerReporteRhCamposDisponibles";
import { useObtenerExportacionReporteRhExcel } from "@/features/rrhh/hooks/useObtenerExportacionReporteRhExcel";
import { Esqueleto } from "@/components/atoms/Esqueleto";

const MOD05: React.FC = () => {
    const [v_estado, fn_asignarEstado] = useState<string>("");
    const [v_fechaInicio, fn_asignarFechaInicio] = useState<string>("");
    const [v_fechaFin, fn_asignarFechaFin] = useState<string>("");
    const [v_camposSeleccionados, fn_asignarCamposSeleccionados] = useState<Set<string>>(new Set());

    const [v_validacion, fn_asignarValidacion] = useState("");
    const [v_estaModalAbierto, fn_asignarEstaModalAbierto] = useState<boolean>(false);

    // Hooks para obtener datos del servidor
    const {
        data: v_estatusOpciones,
        loading: v_estaCargandoEstatus,
        error: v_errorEstatus,
        refetch: fn_recargarEstatus,
    } = useObtenerReporteRhEstatusOpciones();

    const {
        data: v_camposDisponibles,
        loading: v_estaCargandoCampos,
        error: v_errorCampos,
        refetch: fn_recargarCampos,
    } = useObtenerReporteRhCamposDisponibles();

    const {
        loading: v_estaCargandoExportacion,
        error: v_errorExportacion,
        exportar: fn_exportar,
    } = useObtenerExportacionReporteRhExcel();

    const fn_manejarAlternanciaCampo = (value: string) => {
        fn_asignarCamposSeleccionados((prevState) => {
            const v_nuevoConjunto = new Set(prevState);
            if (v_nuevoConjunto.has(value)) {
                v_nuevoConjunto.delete(value);
            } else {
                v_nuevoConjunto.add(value);
            }
            return v_nuevoConjunto;
        });
    };

    const fn_manejarEjecucion = async () => {
        if (v_estaCargandoExportacion) return;
        fn_asignarValidacion("");
        if (!v_estado) {
            fn_asignarValidacion("Por favor, selecciona un estatus antes de ejecutar el proceso.");
            return;
        }

        if (Boolean(v_fechaInicio) !== Boolean(v_fechaFin)) {
            fn_asignarValidacion("Por favor, completa ambas fechas antes de ejecutar el proceso.");
            return;
        }

        if (v_camposSeleccionados.size === 0) {
            fn_asignarValidacion("Por favor, selecciona al menos un campo para mostrar.");
            return;
        }

        if (new Date(v_fechaInicio) > new Date(v_fechaFin)) {
            fn_asignarValidacion("La fecha de inicio no puede ser posterior a la fecha de fin.");
            return;
        }

        const v_arregloCamposSeleccionados = Array.from(v_camposSeleccionados);

        const v_resultado = await fn_exportar({
            estatus: v_estado,
            fechaIngresoDesde: v_fechaInicio,
            fechaIngresoHasta: v_fechaFin,
            campos: v_arregloCamposSeleccionados,
        });

        if (v_resultado) {
            fn_asignarEstaModalAbierto(true);
        }
    };

    return (
        <div className={styles.mainContainer}>
            <div className={styles.formContainer}>
                <Titulo variant="mid" tag="h3" className={styles.title}>
                    Filtros del reporte
                </Titulo>
                {v_validacion && <p role="alert">{v_validacion}</p>}
                {(v_errorEstatus || v_errorCampos) && (
                    <p role="alert">
                        No se pudieron cargar los catálogos.{" "}
                        <button onClick={() => void Promise.all([fn_recargarEstatus(), fn_recargarCampos()])}>
                            Reintentar catálogos
                        </button>
                    </p>
                )}
                <div className={styles.completedTasksFilters}>
                    {/* Estatus */}
                    <CampoFormulario label="Estatus" htmlFor="status" required className={styles.fieldStatus}>
                        {v_errorEstatus && (
                            <Texto variant="caption" className={styles.errorText}>
                                No se pudo cargar el catálogo de estatus.
                            </Texto>
                        )}
                        <Selector
                            id="status"
                            value={v_estado}
                            onChange={(e) => fn_asignarEstado(e.target.value)}
                            options={v_estatusOpciones.map((opt) => ({
                                label: opt.etiqueta,
                                value: opt.codigo,
                            }))}
                            placeholder="Selecciona un estatus"
                            disabled={v_estaCargandoEstatus}
                            required
                        />
                    </CampoFormulario>

                    {/* Fecha ingreso desde */}
                    <CampoFormulario
                        label="Fecha ingreso desde (opcional)"
                        htmlFor="startDate"
                        className={styles.fieldStartDate}
                    >
                        <Entrada
                            id="startDate"
                            type="date"
                            value={v_fechaInicio}
                            onChange={(e) => fn_asignarFechaInicio(e.target.value)}
                            placeholder="Ingresa la fecha de inicio"
                        />
                    </CampoFormulario>

                    {/* Fecha ingreso hasta */}
                    <CampoFormulario
                        label="Fecha ingreso hasta (opcional)"
                        htmlFor="endDate"
                        className={styles.fieldEndDate}
                    >
                        <Entrada
                            id="endDate"
                            type="date"
                            value={v_fechaFin}
                            onChange={(e) => fn_asignarFechaFin(e.target.value)}
                            placeholder="Ingresa la fecha de fin"
                        />
                    </CampoFormulario>
                </div>

                <Titulo variant="mid" tag="h3" className={styles.title}>
                    Seleccione los campos a mostrar
                </Titulo>
                {v_errorCampos && (
                    <Texto variant="caption" className={styles.errorText}>
                        No se pudo cargar el catálogo de campos.
                    </Texto>
                )}
                {v_estaCargandoCampos && (
                    <Esqueleto variant="lines" rows={4} label="Cargando campos disponibles…" />
                )}
                <div className={styles.fieldsSelection}>
                    {v_camposDisponibles.map((campo) => (
                        <Casilla
                            key={campo.codigo}
                            id={campo.codigo}
                            label={campo.etiqueta}
                            checked={v_camposSeleccionados.has(campo.codigo)}
                            onChange={() => fn_manejarAlternanciaCampo(campo.codigo)}
                        />
                    ))}
                </div>

                <Boton
                    variant="contained"
                    color="success"
                    onClick={fn_manejarEjecucion}
                    className={styles.executeButton}
                    state={v_estaCargandoExportacion ? "loading" : "default"}
                >
                    {v_estaCargandoExportacion ? "Generando Excel..." : "Generar Excel"}
                </Boton>

                {v_errorExportacion && (
                    <Texto variant="caption" className={styles.errorText}>
                        {v_errorExportacion.message}
                    </Texto>
                )}
            </div>
            <ContenidoModal
                isOpen={v_estaModalAbierto}
                onClose={() => {
                    fn_asignarEstaModalAbierto(false);
                }}
                title="Excel generado correctamente"
                description="El excel ha sido generado correctamente"
                tone="success"
            />
        </div>
    );
};

export default MOD05;
