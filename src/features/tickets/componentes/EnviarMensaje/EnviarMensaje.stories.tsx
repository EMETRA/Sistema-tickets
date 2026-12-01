import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { EnviarMensaje } from "./index";

const META: Meta<typeof EnviarMensaje> = {
    title: "Molecules/EnviarMensaje",
    component: EnviarMensaje,
    tags: ["autodocs"],
};

export default META;
type Historia = StoryObj<typeof META>;

// Default — empty input ready to type
export const Predeterminado: Historia = {
    args: {
        placeholder: "Escribe aquí",
        onSend: async (message, files) => {
            console.log("Sent:", { message, files });
        },
    },
};

// Disabled — e.g. while ticket is closed
export const Deshabilitado: Historia = {
    args: {
        placeholder: "Escribe aquí",
        disabled: true,
        onSend: async () => {},
    },
};

// Custom placeholder
export const MarcadorPersonalizado: Historia = {
    args: {
        placeholder: "Escribe tu respuesta...",
        onSend: async (message, files) => {
            console.log("Sent:", { message, files });
        },
    },
};
