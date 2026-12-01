"use client";

import React, { useState } from "react";
import { Titulo } from "../../../../components/atoms/Titulo";
import { CampoFormulario } from "../../../../components/molecules/CampoFormulario";
import { Entrada } from "../../../../components/atoms/Entrada";
import { Boton } from "../../../../components/atoms/Boton";
import { Selector } from "../../../../components/atoms/Selector";
import { Texto } from "../../../../components/atoms/Texto";

import { ContenidoModal } from "@/components/molecules/ContenidoModal";
import { useObtenerReporteAnuladosExcel } from "@/features/financiero/hooks/useObtenerReporteAnuladosExcel";

import styles from "./MOD08.module.scss";

import type { TipoReporteAnulado } from "@/features/financiero/servicios/graphql/MOD08/tipos";

const TIPOS_REPORTE = [
    { label: "Recibos de Pago", value: "RECIBOS_PAGO" },
    { label: "Ticket Parqueos", value: "TICKET_PARQUEOS" },
    { label: "Paralelo Formas", value: "PARALELO_FORMAS" },
];

const MOD08: React.FC = () => {
    const [v_fechaInicio, fn_asignarFechaInicio] = useState<string>("");
    const [v_fechaFin, fn_asignarFechaFin] = useState<string>("");
    const [v_tipoReporteSeleccionado, fn_asignarTipoReporteSeleccionado] = useState<TipoReporteAnulado | "">(
        "",
    );

    const [v_validacion, fn_asignarValidacion] = useState("");
    const [v_estaModalAbierto, fn_asignarEstaModalAbierto] = useState<boolean>(false);
    const {
        exportar: fn_exportar,
        loading: v_estaCargando,
        error: v_error,
    } = useObtenerReporteAnuladosExcel();

    const fn_manejarEjecucion = async () => {
        if (v_estaCargando) return;
        fn_asignarValidacion("");
        if (v_fechaInicio === "" || v_fechaFin === "" || v_tipoReporteSeleccionado === "") {
            fn_asignarValidacion("Por favor, complete todos los campos antes de ejecutar el proceso.");
            return;
        }

        if (v_fechaInicio > v_fechaFin) {
            fn_asignarValidacion("La fecha de inicio no puede ser posterior a la fecha de fin.");
            return;
        }
        const v_esExito = await fn_exportar({
            fechaInicio: v_fechaInicio,
            fechaFin: v_fechaFin,
            tipoReporte: v_tipoReporteSeleccionado as TipoReporteAnulado,
        });

        if (v_esExito) {
            fn_asignarEstaModalAbierto(true);
        }
    };

    return (
        <div className={styles.mainContainer}>
            <div className={styles.formContainer}>
                <Titulo variant="mid" tag="h3" className={styles.title}>
                    Parámetros de exportación
                </Titulo>
                {v_validacion && <p role="alert">{v_validacion}</p>}

                {/* Fecha de inicio */}
                <CampoFormulario
                    label="Fecha de inicio"
                    htmlFor="startDate"
                    required
                    className={styles.fieldStartDate}
                >
                    <Entrada
                        id="startDate"
                        type="date"
                        value={v_fechaInicio}
                        onChange={(e) => fn_asignarFechaInicio(e.target.value)}
                        placeholder="Ingresa la fecha de inicio"
                        // state={loading ? "disabled" : "default"}
                        required
                    />
                </CampoFormulario>

                {/* Fecha de fin */}
                <CampoFormulario
                    label="Fecha de fin"
                    htmlFor="endDate"
                    required
                    className={styles.fieldEndDate}
                >
                    <Entrada
                        id="endDate"
                        type="date"
                        value={v_fechaFin}
                        onChange={(e) => fn_asignarFechaFin(e.target.value)}
                        placeholder="Ingresa la fecha de fin"
                        // state={loading ? "disabled" : "default"}
                        required
                    />
                </CampoFormulario>

                <CampoFormulario
                    label="Tipo de Reporte"
                    htmlFor="reportType"
                    required
                    className={styles.fieldReportType}
                >
                    <Selector
                        id="reportType"
                        value={v_tipoReporteSeleccionado}
                        onChange={(e) =>
                            fn_asignarTipoReporteSeleccionado(e.target.value as TipoReporteAnulado)
                        }
                        options={TIPOS_REPORTE}
                        placeholder="Seleccionar tipo de reporte"
                    />
                </CampoFormulario>

                <Boton
                    variant="contained"
                    color="default"
                    onClick={fn_manejarEjecucion}
                    className={styles.executeButton}
                    state={v_estaCargando ? "loading" : "default"}
                >
                    {v_estaCargando ? "Generando..." : "Generar Reporte en Excel"}
                </Boton>

                {v_error && (
                    <Texto variant="caption" className={styles.errorText}>
                        {v_error.message}
                    </Texto>
                )}

                <Texto variant="caption" className={styles.footerText}>
                    Dirección de Informática · Municipalidad de Guatemala
                </Texto>
            </div>
            <ContenidoModal
                isOpen={v_estaModalAbierto}
                onClose={() => fn_asignarEstaModalAbierto(false)}
                title="Excel generado correctamente"
                description="El excel ha sido generado correctamente"
                tone="success"
            />
        </div>
    );
};

export default MOD08;
