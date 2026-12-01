import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AreaTexto } from ".";

const META = {
    title: "Atoms/TextArea",
    component: AreaTexto,
    parameters: {
        layout: "centered",
    },
    tags: ["autodocs"],
    argTypes: {
        state: {
            control: "select",
            options: ["default", "focus", "error", "disabled"],
            description: "Estado visual del textarea",
        },
        placeholder: {
            control: "text",
            description: "Texto placeholder",
        },
        errorMessage: {
            control: "text",
            description: "Mensaje de error (solo visible cuando state='error')",
        },
        rows: {
            control: "number",
            description: "Número de filas visibles",
        },
    },
} satisfies Meta<typeof AreaTexto>;

export default META;
type Historia = StoryObj<typeof META>;

// TextArea default
export const Predeterminado: Historia = {
    args: {
        placeholder: "Escribe tu mensaje aquí...",
        state: "default",
        rows: 4,
    },
};

// TextArea con contenido
export const ConContenido: Historia = {
    args: {
        placeholder: "Escribe tu mensaje aquí...",
        state: "default",
        rows: 4,
        defaultValue: "Este es un ejemplo de texto\ncon múltiples líneas\nen el textarea.",
    },
};

// TextArea con error
export const ConError: Historia = {
    args: {
        placeholder: "Escribe tu mensaje aquí...",
        state: "error",
        errorMessage: "Este campo es requerido",
        rows: 4,
    },
};

// TextArea deshabilitado
export const Deshabilitado: Historia = {
    args: {
        placeholder: "TextArea deshabilitado",
        state: "disabled",
        rows: 4,
        defaultValue: "Este textarea está deshabilitado",
    },
};

// TextArea con muchas filas
export const AreaTextoGrande: Historia = {
    args: {
        placeholder: "Escribe un texto largo...",
        state: "default",
        rows: 10,
    },
};
