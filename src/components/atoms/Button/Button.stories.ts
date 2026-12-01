import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Boton } from ".";

const META = {
    title: "Atoms/Button",
    component: Boton,
    parameters: {
        layout: "centered",
    },
    tags: ["autodocs"],
    argTypes: {
        variant: {
            control: "select",
            options: ["contained", "outlined", "text"],
            description: "Variante visual del botón",
        },
        color: {
            control: "select",
            options: ["success", "danger", "default", "cancel", "neutral-light"],
            description: "Color del botón",
        },
        rounded: {
            control: "boolean",
            description: "Si el botón tiene bordes redondeados completos (solo para contained y outlined)",
        },
        state: {
            control: "select",
            options: ["default", "disabled", "loading"],
            description: "Estado del botón",
        },
        loadingText: {
            control: "text",
            description: "Texto mostrado durante el estado loading",
        },
        icon: {
            control: "text",
            description: "Nombre del icono a mostrar (opcional)",
        },
        left: {
            control: "boolean",
            description: "Si el icono se muestra a la izquierda del texto",
        },
    },
} satisfies Meta<typeof Boton>;

export default META;
type Historia = StoryObj<typeof META>;

// ============================================
// CONTAINED BUTTONS
// ============================================

export const ExitoContenido: Historia = {
    args: {
        variant: "contained",
        color: "success",
        children: "Button Success",
    },
};

export const PeligroContenido: Historia = {
    args: {
        variant: "contained",
        color: "danger",
        children: "Button Danger",
    },
};

export const CancelacionContenida: Historia = {
    args: {
        variant: "contained",
        color: "cancel",
        children: "Button Cancel",
    },
};

export const ContenidoNeutralClaro: Historia = {
    args: {
        variant: "contained",
        color: "neutral-light",
        children: "Button Neutral Light",
    },
};

export const PredeterminadoContenido: Historia = {
    args: {
        variant: "contained",
        color: "default",
        children: "Button Default",
    },
};

export const ContenidoRedondeado: Historia = {
    args: {
        variant: "contained",
        color: "default",
        rounded: true,
        children: "Rounded Button",
    },
};

export const ContenidoDeshabilitado: Historia = {
    args: {
        variant: "contained",
        color: "default",
        state: "disabled",
        children: "Disabled Button",
    },
};

export const ContenidoCargando: Historia = {
    args: {
        variant: "contained",
        color: "default",
        state: "loading",
        children: "Submit",
        loadingText: "Cargando...",
    },
};

// ============================================
// OUTLINED BUTTONS
// ============================================

export const ExitoDelineado: Historia = {
    args: {
        variant: "outlined",
        color: "success",
        children: "Button Success",
    },
};

export const PeligroDelineado: Historia = {
    args: {
        variant: "outlined",
        color: "danger",
        children: "Button Danger",
    },
};

export const CancelacionDelineada: Historia = {
    args: {
        variant: "outlined",
        color: "cancel",
        children: "Button Cancel",
    },
};

export const DelineadoNeutralClaro: Historia = {
    args: {
        variant: "outlined",
        color: "neutral-light",
        children: "Button Neutral Light",
    },
};

export const PredeterminadoDelineado: Historia = {
    args: {
        variant: "outlined",
        color: "default",
        children: "Button Default",
    },
};

export const DelineadoRedondeado: Historia = {
    args: {
        variant: "outlined",
        color: "default",
        rounded: true,
        children: "Rounded Button",
    },
};

export const DelineadoDeshabilitado: Historia = {
    args: {
        variant: "outlined",
        color: "default",
        state: "disabled",
        children: "Disabled Button",
    },
};

export const DelineadoCargando: Historia = {
    args: {
        variant: "outlined",
        color: "default",
        state: "loading",
        children: "Submit",
        loadingText: "Procesando...",
    },
};

// ============================================
// TEXT BUTTONS
// ============================================

export const ExitoTexto: Historia = {
    args: {
        variant: "text",
        color: "success",
        children: "Button Success",
    },
};

export const PeligroTexto: Historia = {
    args: {
        variant: "text",
        color: "danger",
        children: "Button Danger",
    },
};

export const CancelacionTexto: Historia = {
    args: {
        variant: "text",
        color: "cancel",
        children: "Button Cancel",
    },
};

export const TextoClaroNeutral: Historia = {
    args: {
        variant: "text",
        color: "neutral-light",
        children: "Button Neutral Light",
    },
};

export const PredeterminadoTexto: Historia = {
    args: {
        variant: "text",
        color: "default",
        children: "Button Default",
    },
};

export const TextoDeshabilitado: Historia = {
    args: {
        variant: "text",
        color: "default",
        state: "disabled",
        children: "Disabled Button",
    },
};

export const TextoCargando: Historia = {
    args: {
        variant: "text",
        color: "default",
        state: "loading",
        children: "Submit",
        loadingText: "Cargando...",
    },
};

// ============================================
// BUTTONS WITH ICONS
// ============================================

export const ContenidoConIconoDerecho: Historia = {
    args: {
        variant: "contained",
        color: "success",
        children: "Guardar",
        icon: "arrow-right-solid",
    },
};

export const ContenidoConIconoIzquierdo: Historia = {
    args: {
        variant: "contained",
        color: "default",
        children: "Agregar",
        icon: "hashtag-solid",
        left: true,
    },
};

export const DelineadoConIconoDerecho: Historia = {
    args: {
        variant: "outlined",
        color: "danger",
        children: "Eliminar",
        icon: "trash-solid-full",
        left: true,
    },
};

export const DelineadoConIconoIzquierdo: Historia = {
    args: {
        variant: "outlined",
        color: "default",
        children: "Descargar",
        icon: "clipboard-solid",
        left: true,
    },
};

export const TextoConIconoDerecho: Historia = {
    args: {
        variant: "text",
        color: "default",
        children: "Ver más",
        icon: "arrow-right-solid",
    },
};

export const TextoConIconoIzquierdo: Historia = {
    args: {
        variant: "text",
        color: "default",
        children: "Regresar",
        icon: "arrows-rotate-solid-full",
        left: true,
    },
};
