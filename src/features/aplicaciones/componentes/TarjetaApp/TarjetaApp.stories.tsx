import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { TarjetaApp } from "./TarjetaApp";

const META: Meta<typeof TarjetaApp> = {
    title: "Molecules/TarjetaApp",
    component: TarjetaApp,
    parameters: {
        layout: "centered",
    },
    tags: ["autodocs"],
    argTypes: {
        icon: {
            control: "text",
            description: "Nombre del icono para el AppIcon",
        },
        iconLabel: {
            control: "text",
            description: "Label del icono",
        },
        title: {
            control: "text",
            description: "Título principal de la card",
        },
        // bookmarked: {
        //     control: "boolean",
        //     description: "Si el bookmark está activo (color amarillo)",
        // },
        iconColor: {
            control: "color",
            description: "Color del icono (opcional)",
        },
    },
};

export default META;
type Historia = StoryObj<typeof TarjetaApp>;

export const Predeterminado: Historia = {
    args: {
        icon: "ticket-solid",
        iconLabel: "Emetra",
        iconColor: "#AACC00",
        title: "Sistema de tickets",
        // bookmarked: false,
    },
};

export const Marcado: Historia = {
    args: {
        icon: "ticket-solid",
        iconLabel: "Emetra",
        iconColor: "#AACC00",
        title: "Sistema de tickets",
        // bookmarked: true,
    },
};

export const AppPanel: Historia = {
    args: {
        icon: "home",
        iconLabel: "Dashboard",
        title: "Panel de control",
        // bookmarked: false,
    },
};
