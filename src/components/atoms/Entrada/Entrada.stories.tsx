import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Entrada } from ".";
import { Icono } from "../Icono";

const META = {
    title: "Atoms/Entrada",
    component: Entrada,
    parameters: {
        layout: "centered",
    },
    tags: ["autodocs"],
    argTypes: {
        type: {
            control: "select",
            options: ["text", "password", "file"],
            description: "Tipo de input",
        },
        state: {
            control: "select",
            options: ["default", "focus", "error", "disabled"],
            description: "Estado visual del input",
        },
        placeholder: {
            control: "text",
            description: "Texto placeholder",
        },
        errorMessage: {
            control: "text",
            description: "Mensaje de error (solo visible cuando state='error')",
        },
    },
} satisfies Meta<typeof Entrada>;

export default META;
type Historia = StoryObj<typeof META>;

// Input tipo Text
export const Texto: Historia = {
    args: {
        type: "text",
        placeholder: "Escribe algo...",
        state: "default",
    },
};

export const TextoConError: Historia = {
    args: {
        type: "text",
        placeholder: "Escribe algo...",
        state: "error",
        errorMessage: "Este campo es requerido",
    },
};

export const TextoDeshabilitado: Historia = {
    args: {
        type: "text",
        placeholder: "Input deshabilitado",
        state: "disabled",
    },
};

// Input tipo Password
export const Clave: Historia = {
    args: {
        type: "password",
        placeholder: "Ingresa tu contraseña",
        state: "default",
    },
};

export const ClaveConError: Historia = {
    args: {
        type: "password",
        placeholder: "Ingresa tu contraseña",
        state: "error",
        errorMessage: "La contraseña debe tener al menos 8 caracteres",
    },
};

export const ClaveDeshabilitada: Historia = {
    args: {
        type: "password",
        placeholder: "Contraseña deshabilitada",
        state: "disabled",
    },
};

// Input tipo File
export const Archivo: Historia = {
    args: {
        type: "file",
        state: "default",
    },
};

export const ArchivoConError: Historia = {
    args: {
        type: "file",
        state: "error",
        errorMessage: "El archivo es demasiado grande",
    },
};

export const ArchivoDeshabilitado: Historia = {
    args: {
        type: "file",
        state: "disabled",
    },
};

// ============================================
// INPUT CON ICONOS PERSONALIZADOS
// ============================================

export const TextoConIconoDerecho: Historia = {
    args: {
        type: "text",
        placeholder: "Buscar usuario...",
        state: "default",
        icon: <Icono name="users" variant="action" size={20} />,
    },
};

export const TextoConIconoIzquierdo: Historia = {
    args: {
        type: "text",
        placeholder: "Página de inicio...",
        state: "default",
        icon: <Icono name="home" variant="action" size={20} />,
        showIconLeft: true,
    },
};

export const TextoConErrorIcono: Historia = {
    args: {
        type: "text",
        placeholder: "Buscar tickets...",
        state: "error",
        errorMessage: "No se encontraron tickets",
        icon: <Icono name="ticket" variant="action" size={20} />,
    },
};

export const TextoConIconoDeshabilitado: Historia = {
    args: {
        type: "text",
        placeholder: "Deshabilitado con icono",
        state: "disabled",
        icon: <Icono name="settings" variant="action" size={20} />,
    },
};

export const Fecha: Historia = {
    args: {
        type: "date",
        placeholder: "Selecciona una fecha...",
        state: "default",
    },
};
