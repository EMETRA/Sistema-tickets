import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Casilla } from ".";

const META = {
    title: "Atoms/Checkbox",
    component: Casilla,
    parameters: {
        layout: "centered",
    },
    tags: ["autodocs"],
    argTypes: {
        state: {
            control: "select",
            options: ["default", "error", "disabled"],
            description: "Estado visual del checkbox",
        },
        label: {
            control: "text",
            description: "Texto del label",
        },
        checked: {
            control: "boolean",
            description: "Si el checkbox está marcado",
        },
        errorMessage: {
            control: "text",
            description: "Mensaje de error (solo visible cuando state='error')",
        },
        size: {
            control: { type: "number", min: 16, max: 48 },
            description: "Tamaño del checkbox en píxeles",
        },
    },
} satisfies Meta<typeof Casilla>;

export default META;
type Historia = StoryObj<typeof META>;

// Checkbox default sin marcar
export const Predeterminado: Historia = {
    args: {
        label: "Acepto los términos y condiciones",
        state: "default",
    },
};

// Checkbox marcado
export const Marcado: Historia = {
    args: {
        label: "Acepto los términos y condiciones",
        state: "default",
        defaultChecked: true,
    },
};

// Checkbox sin label
export const SinEtiqueta: Historia = {
    args: {
        state: "default",
    },
};

// Checkbox sin label marcado
export const SinEtiquetaMarcada: Historia = {
    args: {
        state: "default",
        defaultChecked: true,
    },
};

// Checkbox con error
export const ConError: Historia = {
    args: {
        label: "Debes aceptar los términos",
        state: "error",
        errorMessage: "Este campo es requerido",
    },
};

// Checkbox con error marcado
export const ConErrorMarcado: Historia = {
    args: {
        label: "Debes aceptar los términos",
        state: "error",
        errorMessage: "Este campo es requerido",
        defaultChecked: true,
    },
};

// Checkbox deshabilitado
export const Deshabilitado: Historia = {
    args: {
        label: "Opción deshabilitada",
        state: "disabled",
    },
};

// Checkbox deshabilitado y marcado
export const DeshabilitadoMarcado: Historia = {
    args: {
        label: "Opción deshabilitada",
        state: "disabled",
        defaultChecked: true,
    },
};

// Checkbox con label largo
export const EtiquetaLarga: Historia = {
    args: {
        label: "Acepto los términos y condiciones de uso, la política de privacidad y el tratamiento de datos personales",
        state: "default",
    },
};

// Checkbox pequeño
export const Pequeno: Historia = {
    args: {
        label: "Checkbox pequeño (default)",
        state: "default",
    },
};

// Checkbox mediano (default)
export const Mediano: Historia = {
    args: {
        label: "Checkbox mediano",
        state: "default",
        size: 24,
    },
};

// Checkbox grande
export const Grande: Historia = {
    args: {
        label: "Checkbox grande",
        state: "default",
        size: 32,
    },
};
