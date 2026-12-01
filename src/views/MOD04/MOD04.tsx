"use client";

import React, { useState } from "react";
import { Title } from "../../components/client/atoms/Title";
import { FormField } from "../../components/client/molecules/FormField";
import { Input } from "../../components/client/atoms/Input";
import { Button } from "../../components/client/atoms/Button";
import { Text } from "../../components/client/atoms/Text";

import { ModalContent } from "@/components/client/molecules/ModalContent";

import { useGetVisaNominaExportExcel } from "@/api/hooks/useGetVisaNominaExportExcel";

import styles from "./MOD04.module.scss";

const MOD04: React.FC = () => {
    const { exportar, loading: exportLoading, error: exportError } = useGetVisaNominaExportExcel();

    const [company, setCompany] = useState<string>("97");
    const [paystubType, setPaystubType] = useState<string>("");
    const [playrollManager, setPlayrollManager] = useState<string>("");
    const [paymentType, setPaymentType] = useState<string>("");
    const [budgetUnit, setBudgetUnit] = useState<string>("");

    const [validation, setValidation] = useState("");
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

    const handleExecute = async () => {
        if (exportLoading) return;
        setValidation("");
        if (
            company.trim() === "" ||
            paystubType === "" ||
            playrollManager === "" ||
            paymentType === "" ||
            budgetUnit === ""
        ) {
            setValidation("Completa todos los parámetros de la consulta.");
            return;
        }

        const result = await exportar({
            empresa: company,
            tipoNomina: paystubType,
            maestroNomina: playrollManager,
            tipoPago: paymentType,
            unidadPresupuestaria: budgetUnit,
        });

        if (result?.totalEmpleados === 0)
            setValidation(
                "No se encontraron empleados con estos filtros. Revisa los códigos de empresa, nómina, maestro y unidad presupuestaria.",
            );
        else if (result) {
            setIsModalOpen(true);
        }
    };

    return (
        <div className={styles.mainContainer}>
            <div className={styles.formContainer}>
                <Title variant="mid" tag="h3" className={styles.title}>
                    Parámetros de consulta
                </Title>
                {validation && <p role="alert">{validation}</p>}

                {/* Empresa */}
                <FormField label="Empresa" htmlFor="company" required className={styles.fieldCompany}>
                    <Input
                        id="company"
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Código de empresa (ej. 97)"
                        // state={loading ? "disabled" : "default"}
                        required
                    />
                </FormField>

                {/* Tipo de nómina */}
                <FormField
                    label="Tipo de nómina"
                    htmlFor="paystubType"
                    required
                    className={styles.fieldPaystubType}
                >
                    <Input
                        id="paystubType"
                        type="text"
                        value={paystubType}
                        onChange={(e) => setPaystubType(e.target.value)}
                        placeholder="Ingresa el tipo de nómina"
                        // state={loading ? "disabled" : "default"}
                        required
                    />
                </FormField>

                {/* Maestro de Nómina */}
                <FormField
                    label="Maestro de Nómina"
                    htmlFor="payrollManager"
                    required
                    className={styles.fieldPayrollManager}
                >
                    <Input
                        id="payrollManager"
                        type="text"
                        value={playrollManager}
                        onChange={(e) => setPlayrollManager(e.target.value)}
                        placeholder="Código del maestro de nómina"
                        // state={loading ? "disabled" : "default"}
                        required
                    />
                </FormField>

                {/* Tipo de pago (Ej. % o 01%) */}
                <FormField
                    label="Tipo de Pago (Ej. % o 01%)"
                    htmlFor="paymentType"
                    required
                    className={styles.fieldPaymentType}
                >
                    <Input
                        id="paymentType"
                        type="text"
                        value={paymentType}
                        onChange={(e) => setPaymentType(e.target.value)}
                        placeholder="Ingresa el tipo de pago"
                        // state={loading ? "disabled" : "default"}
                        required
                    />
                </FormField>

                {/* Unidad presupuestaria */}
                <FormField
                    label="Unidad Presupuestaria (Ej. 12% o %)"
                    htmlFor="budgetUnit"
                    required
                    className={styles.fieldBudgetUnit}
                >
                    <Input
                        id="budgetUnit"
                        type="text"
                        value={budgetUnit}
                        onChange={(e) => setBudgetUnit(e.target.value)}
                        placeholder="Ingresa el nombre de la unidad presupuestaria"
                        // state={loading ? "disabled" : "default"}
                        required
                    />
                </FormField>

                <Button
                    variant="contained"
                    color="default"
                    onClick={handleExecute}
                    className={styles.executeButton}
                    state={exportLoading ? "loading" : "default"}
                >
                    {exportLoading ? "Generando Excel..." : "Generar Reporte en Excel"}
                </Button>

                {exportError && (
                    <p role="alert" className={styles.errorText}>
                        {exportError.message}
                    </p>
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

export default MOD04;
