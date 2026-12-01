import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Icono } from "./index";

const META: Meta<typeof Icono> = {
    title: "Atoms/Icono",
    component: Icono,
    tags: ["autodocs"],
};

export default META;
type Historia = StoryObj<typeof META>;

export const ElementoNavegacion: Historia = {
    parameters: {
        backgrounds: { default: "dark" },
    },
    args: {
        name: "home",
        variant: "navigation",
        active: false,
        size: 24,
    },
};

// Ejemplo de icono interactivo
export const AjustesAccion: Historia = {
    args: {
        name: "settings",
        variant: "action",
        size: 24,
    },
};

// Ejemplo de icono informativo en tablas
export const InfoEstado: Historia = {
    args: {
        name: "file",
        variant: "status",
        size: 20,
    },
};

export const InsigniaTicket: Historia = {
    args: {
        name: "ticket",
        size: 25,
        color: "#FFFFFF",
        backgroundColor: "#80B918",
    },
};
