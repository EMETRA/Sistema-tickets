import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { BotonIcono } from ".";

const META = {
    title: "Atoms/BotonIcono",
    component: BotonIcono,
    parameters: {
        layout: "centered",
    },
    tags: ["autodocs"],
    argTypes: {
        icon: {
            control: "select",
            options: [
                "home",
                "users",
                "ticket",
                "settings",
                "bell-regular",
                "user-lock-solid",
                "eye",
                "eye-off",
                "file",
            ],
            description: "Nombre del icono a mostrar (debe coincidir con el SVG en /public/svgs)",
        },
        size: {
            control: { type: "number", min: 16, max: 64, step: 4 },
            description: "Tamaño del icono en píxeles",
        },
        disabled: {
            control: "boolean",
            description: "Estado deshabilitado del botón",
        },
        loading: {
            control: "boolean",
            description: "Estado de carga del botón",
        },
        onClick: {
            description: "Función a ejecutar al hacer clic",
        },
    },
} satisfies Meta<typeof BotonIcono>;

export default META;
type Historia = StoryObj<typeof META>;

/**
 * Estado por defecto del IconButton
 */
export const Predeterminado: Historia = {
    args: {
        icon: "settings",
        size: 24,
    },
};

/**
 * IconButton con icono de home
 */
export const Inicio: Historia = {
    args: {
        icon: "home",
        size: 24,
    },
};

/**
 * IconButton con icono de usuarios
 */
export const Usuarios: Historia = {
    args: {
        icon: "users",
        size: 24,
    },
};

/**
 * IconButton con icono de ticket
 */
export const Ticket: Historia = {
    args: {
        icon: "ticket",
        size: 24,
    },
};

/**
 * IconButton con icono de campana
 */
export const Campana: Historia = {
    args: {
        icon: "bell-regular",
        size: 24,
    },
};

/**
 * IconButton con icono de bloqueo de usuario
 */
export const BloqueoUsuario: Historia = {
    args: {
        icon: "user-lock-solid",
        size: 24,
    },
};

/**
 * IconButton con tamaño pequeño (16px)
 */
export const Pequeno: Historia = {
    args: {
        icon: "settings",
        size: 16,
    },
};

/**
 * IconButton con tamaño grande (32px)
 */
export const Grande: Historia = {
    args: {
        icon: "settings",
        size: 32,
    },
};

/**
 * IconButton con tamaño extra grande (48px)
 */
export const ExtraGrande: Historia = {
    args: {
        icon: "settings",
        size: 48,
    },
};

/**
 * IconButton en estado deshabilitado
 */
export const Deshabilitado: Historia = {
    args: {
        icon: "settings",
        size: 24,
        disabled: true,
    },
};

export const SinBorde: Historia = {
    args: {
        icon: "settings",
        size: 24,
        borderless: true,
    },
};
