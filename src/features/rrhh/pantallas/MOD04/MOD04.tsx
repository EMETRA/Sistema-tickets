"use client";

import React, { useState } from "react";
import { Titulo } from "../../../../components/atoms/Titulo";
import { CampoFormulario } from "../../../../components/molecules/CampoFormulario";
import { Entrada } from "../../../../components/atoms/Entrada";
import { Boton } from "../../../../components/atoms/Boton";
import { Texto } from "../../../../components/atoms/Texto";

import { ContenidoModal } from "@/components/molecules/ContenidoModal";

import { useObtenerExportacionVisaNominaExcel } from "@/features/rrhh/hooks/useObtenerExportacionVisaNominaExcel";

import styles from "./MOD04.module.scss";

const MOD04: React.FC = () => {
    const {
        exportar: fn_exportar,
        loading: v_estaCargandoExportacion,
        error: v_errorExportacion,
    } = useObtenerExportacionVisaNominaExcel();

    const [v_empresa, fn_asignarEmpresa] = useState<string>("97");
    const [v_tipoBoletaPago, fn_asignarTipoBoletaPago] = useState<string>("");
    const [v_gestorPlayroll, fn_asignarGestorPlayroll] = useState<string>("");
    const [v_tipoPago, fn_asignarTipoPago] = useState<string>("");
    const [v_unidadPresupuesto, fn_asignarUnidadPresupuesto] = useState<string>("");

    const [v_validacion, fn_asignarValidacion] = useState("");
    const [v_estaModalAbierto, fn_asignarEstaModalAbierto] = useState<boolean>(false);

    const fn_manejarEjecucion = async () => {
        if (v_estaCargandoExportacion) return;
        fn_asignarValidacion("");
        if (
            v_empresa.trim() === "" ||
            v_tipoBoletaPago === "" ||
            v_gestorPlayroll === "" ||
            v_tipoPago === "" ||
            v_unidadPresupuesto === ""
        ) {
            fn_asignarValidacion("Completa todos los parámetros de la consulta.");
            return;
        }

        const v_resultado = await fn_exportar({
            empresa: v_empresa,
            tipoNomina: v_tipoBoletaPago,
            maestroNomina: v_gestorPlayroll,
            tipoPago: v_tipoPago,
            unidadPresupuestaria: v_unidadPresupuesto,
        });

        if (v_resultado?.totalEmpleados === 0)
            fn_asignarValidacion(
                "No se encontraron empleados con estos filtros. Revisa los códigos de empresa, nómina, maestro y unidad presupuestaria.",
            );
        else if (v_resultado) {
            fn_asignarEstaModalAbierto(true);
        }
    };

    return (
        <div className={styles.mainContainer}>
            <div className={styles.formContainer}>
                <Titulo variant="mid" tag="h3" className={styles.title}>
                    Parámetros de consulta
                </Titulo>
                {v_validacion && <p role="alert">{v_validacion}</p>}

                {/* Empresa */}
                <CampoFormulario label="Empresa" htmlFor="company" required className={styles.fieldCompany}>
                    <Entrada
                        id="company"
                        type="text"
                        value={v_empresa}
                        onChange={(e) => fn_asignarEmpresa(e.target.value)}
                        placeholder="Código de empresa (ej. 97)"
                        // state={loading ? "disabled" : "default"}
                        required
                    />
                </CampoFormulario>

                {/* Tipo de nómina */}
                <CampoFormulario
                    label="Tipo de nómina"
                    htmlFor="paystubType"
                    required
                    className={styles.fieldPaystubType}
                >
                    <Entrada
                        id="paystubType"
                        type="text"
                        value={v_tipoBoletaPago}
                        onChange={(e) => fn_asignarTipoBoletaPago(e.target.value)}
                        placeholder="Ingresa el tipo de nómina"
                        // state={loading ? "disabled" : "default"}
                        required
                    />
                </CampoFormulario>

                {/* Maestro de Nómina */}
                <CampoFormulario
                    label="Maestro de Nómina"
                    htmlFor="payrollManager"
                    required
                    className={styles.fieldPayrollManager}
                >
                    <Entrada
                        id="payrollManager"
                        type="text"
                        value={v_gestorPlayroll}
                        onChange={(e) => fn_asignarGestorPlayroll(e.target.value)}
                        placeholder="Código del maestro de nómina"
                        // state={loading ? "disabled" : "default"}
                        required
                    />
                </CampoFormulario>

                {/* Tipo de pago (Ej. % o 01%) */}
                <CampoFormulario
                    label="Tipo de Pago (Ej. % o 01%)"
                    htmlFor="paymentType"
                    required
                    className={styles.fieldPaymentType}
                >
                    <Entrada
                        id="paymentType"
                        type="text"
                        value={v_tipoPago}
                        onChange={(e) => fn_asignarTipoPago(e.target.value)}
                        placeholder="Ingresa el tipo de pago"
                        // state={loading ? "disabled" : "default"}
                        required
                    />
                </CampoFormulario>

                {/* Unidad presupuestaria */}
                <CampoFormulario
                    label="Unidad Presupuestaria (Ej. 12% o %)"
                    htmlFor="budgetUnit"
                    required
                    className={styles.fieldBudgetUnit}
                >
                    <Entrada
                        id="budgetUnit"
                        type="text"
                        value={v_unidadPresupuesto}
                        onChange={(e) => fn_asignarUnidadPresupuesto(e.target.value)}
                        placeholder="Ingresa el nombre de la unidad presupuestaria"
                        // state={loading ? "disabled" : "default"}
                        required
                    />
                </CampoFormulario>

                <Boton
                    variant="contained"
                    color="default"
                    onClick={fn_manejarEjecucion}
                    className={styles.executeButton}
                    state={v_estaCargandoExportacion ? "loading" : "default"}
                >
                    {v_estaCargandoExportacion ? "Generando Excel..." : "Generar Reporte en Excel"}
                </Boton>

                {v_errorExportacion && (
                    <p role="alert" className={styles.errorText}>
                        {v_errorExportacion.message}
                    </p>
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

export default MOD04;
