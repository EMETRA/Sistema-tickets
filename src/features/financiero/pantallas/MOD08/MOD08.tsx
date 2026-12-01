"use client";

import React, { useState } from "react";
import { Title } from "../../../../components/atoms/Title";
import { FormField } from "../../../../components/molecules/FormField";
import { Input } from "../../../../components/atoms/Input";
import { Button } from "../../../../components/atoms/Button";
import { Select } from "../../../../components/atoms/Select";
import { Text } from "../../../../components/atoms/Text";

import { ModalContent } from "@/components/molecules/ModalContent";
import { useGetReporteAnuladosExcel } from "@/features/financiero/hooks/useGetReporteAnuladosExcel";

import styles from "./MOD08.module.scss";

import type { TipoReporteAnulado } from "@/features/financiero/servicios/graphql/MOD08/types";

const reportTypes = [
    { label: "Recibos de Pago", value: "RECIBOS_PAGO" },
    { label: "Ticket Parqueos", value: "TICKET_PARQUEOS" },
    { label: "Paralelo Formas", value: "PARALELO_FORMAS" },
];

const MOD08: React.FC = () => {
    const [startDate, setStartDate] = useState<string>("");
    const [endDate, setEndDate] = useState<string>("");
    const [selectedReportType, setSelectedReportType] = useState<TipoReporteAnulado | "">("");

    const [validation, setValidation] = useState("");
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const { exportar, loading, error } = useGetReporteAnuladosExcel();

    const handleExecute = async () => {
        if (loading) return;
        setValidation("");
        if (startDate === "" || endDate === "" || selectedReportType === "") {
            setValidation("Por favor, complete todos los campos antes de ejecutar el proceso.");
            return;
        }

        if (startDate > endDate) {
            setValidation("La fecha de inicio no puede ser posterior a la fecha de fin.");
            return;
        }
        const success = await exportar({
            fechaInicio: startDate,
            fechaFin: endDate,
            tipoReporte: selectedReportType as TipoReporteAnulado,
        });

        if (success) {
            setIsModalOpen(true);
        }
    };

    return (
        <div className={styles.mainContainer}>
            <div className={styles.formContainer}>
                <Title variant="mid" tag="h3" className={styles.title}>
                    Parámetros de exportación
                </Title>
                {validation && <p role="alert">{validation}</p>}

                {/* Fecha de inicio */}
                <FormField
                    label="Fecha de inicio"
                    htmlFor="startDate"
                    required
                    className={styles.fieldStartDate}
                >
                    <Input
                        id="startDate"
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        placeholder="Ingresa la fecha de inicio"
                        // state={loading ? "disabled" : "default"}
                        required
                    />
                </FormField>

                {/* Fecha de fin */}
                <FormField label="Fecha de fin" htmlFor="endDate" required className={styles.fieldEndDate}>
                    <Input
                        id="endDate"
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        placeholder="Ingresa la fecha de fin"
                        // state={loading ? "disabled" : "default"}
                        required
                    />
                </FormField>

                <FormField
                    label="Tipo de Reporte"
                    htmlFor="reportType"
                    required
                    className={styles.fieldReportType}
                >
                    <Select
                        id="reportType"
                        value={selectedReportType}
                        onChange={(e) => setSelectedReportType(e.target.value as TipoReporteAnulado)}
                        options={reportTypes}
                        placeholder="Seleccionar tipo de reporte"
                    />
                </FormField>

                <Button
                    variant="contained"
                    color="default"
                    onClick={handleExecute}
                    className={styles.executeButton}
                    state={loading ? "loading" : "default"}
                >
                    {loading ? "Generando..." : "Generar Reporte en Excel"}
                </Button>

                {error && (
                    <Text variant="caption" className={styles.errorText}>
                        {error.message}
                    </Text>
                )}

                <Text variant="caption" className={styles.footerText}>
                    Dirección de Informática · Municipalidad de Guatemala
                </Text>
            </div>
            <ModalContent
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Excel generado correctamente"
                description="El excel ha sido generado correctamente"
                tone="success"
            />
        </div>
    );
};

export default MOD08;
