import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ChipEtiqueta } from "./index";

const META: Meta<typeof ChipEtiqueta> = {
    title: "Atoms/ChipEtiqueta",
    component: ChipEtiqueta,
    tags: ["autodocs"],
    argTypes: {
        onRemove: { action: "removed" },
    },
};

export default META;
type Historia = StoryObj<typeof META>;

export const Predeterminado: Historia = {
    args: {
        label: "Bug",
        color: "#ffffff",
        backgroundColor: "#e53935",
    },
};

export const ConEliminacion: Historia = {
    args: {
        label: "Bug",
        color: "#ffffff",
        backgroundColor: "#e53935",
        onRemove: (label) => console.log("Removed:", label),
    },
};

export const Mantenimiento: Historia = {
    args: {
        label: "Mantenimiento",
        color: "#ffffff",
        backgroundColor: "#FB8C00",
        onRemove: (label) => console.log("Removed:", label),
    },
};

export const Funcionalidad: Historia = {
    args: {
        label: "Feature",
        color: "#ffffff",
        backgroundColor: "#43A047",
        onRemove: (label) => console.log("Removed:", label),
    },
};

export const Urgente: Historia = {
    args: {
        label: "Urgente",
        color: "#ffffff",
        backgroundColor: "#E53935",
        onRemove: (label) => console.log("Removed:", label),
    },
};

export const ColorPersonalizado: Historia = {
    args: {
        label: "Custom",
        color: "#ffffff",
        backgroundColor: "#80B918",
        onRemove: (label) => console.log("Removed:", label),
    },
};

export const SoloLectura: Historia = {
    args: {
        label: "Bug",
        color: "#ffffff",
        backgroundColor: "#e53935",
    },
};
