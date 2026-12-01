import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PanelCreacionTicket } from "./PanelCreacionTicket";
import { OpcionSelector } from "@/components/atoms/Selector/tipos";
import type { DatosFormularioTicket } from "./tipos";
import { useState } from "react";

const META: Meta<typeof PanelCreacionTicket> = {
    title: "Organisms/PanelCreacionTicket",
    component: PanelCreacionTicket,
    parameters: {
        layout: "padded",
    },
};

export default META;
type Historia = StoryObj<typeof META>;

// Departamentos de ejemplo
const DEPARTAMENTOS_MUESTRA: OpcionSelector[] = [
    { value: "1", label: "Recursos Humanos" },
    { value: "2", label: "Informática" },
    { value: "3", label: "Jurídico" },
    { value: "4", label: "Contabilidad" },
    { value: "5", label: "Administración" },
    { value: "6", label: "Ventas" },
];

/**
 * Vista básica del formulario
 */
export const Predeterminado: Historia = {
    args: {
        departments: DEPARTAMENTOS_MUESTRA,
        onSubmit: (data) => console.log("Formulario enviado:", data),
        onCancel: () => console.log("Cancelado"),
    },
};

/**
 * Con valores iniciales
 */
export const ConValoresIniciales: Historia = {
    args: {
        departments: DEPARTAMENTOS_MUESTRA,
        onSubmit: (data) => console.log("Formulario enviado:", data),
        onCancel: () => console.log("Cancelado"),
        initialValues: {
            subject: "Problema con la computadora",
            departmentId: "2",
            description: "La computadora no enciende correctamente",
            files: [],
        },
    },
};

/**
 * En estado de carga
 */
export const Cargando: Historia = {
    args: {
        departments: DEPARTAMENTOS_MUESTRA,
        onSubmit: (data) => console.log("Formulario enviado:", data),
        onCancel: () => console.log("Cancelado"),
        loading: true,
    },
};

/**
 * Vista interactiva completa
 */
export const Interactivo: Historia = {
    render: () => {
        const [v_estaEnviando, fn_asignarEstaEnviando] = useState(false);

        const fn_manejarEnvio = (data: DatosFormularioTicket) => {
            console.log("Datos del formulario:", data);
            fn_asignarEstaEnviando(true);

            // Simular envío al servidor
            setTimeout(() => {
                fn_asignarEstaEnviando(false);
                alert("Ticket creado exitosamente!");
            }, 2000);
        };

        const fn_manejarCancelacion = () => {
            console.log("Formulario cancelado");
            if (confirm("¿Estás seguro de cancelar? Se perderán los cambios.")) {
                // Aquí podrías hacer algo como limpiar el formulario o redirigir
                alert("Formulario cancelado");
            }
        };

        return (
            <PanelCreacionTicket
                departments={DEPARTAMENTOS_MUESTRA}
                onSubmit={fn_manejarEnvio}
                onCancel={fn_manejarCancelacion}
                loading={v_estaEnviando}
            />
        );
    },
};

/**
 * Solo con departamentos limitados
 */
export const DepartamentosLimitados: Historia = {
    args: {
        departments: [
            { value: "2", label: "Informática" },
            { value: "3", label: "Jurídico" },
        ],
        onSubmit: (data) => console.log("Formulario enviado:", data),
        onCancel: () => console.log("Cancelado"),
    },
};
