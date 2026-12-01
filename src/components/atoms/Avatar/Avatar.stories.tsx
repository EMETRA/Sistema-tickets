import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Avatar } from "./index";

const META: Meta<typeof Avatar> = {
    title: "Atoms/Avatar", // Jerarquía de tu proyecto
    component: Avatar,
    parameters: {
        layout: "centered",
    },
    tags: ["autodocs"],
    argTypes: {
        size: {
            control: { type: "select" },
            options: ["sm", "md", "lg"],
        },
        status: {
            control: { type: "select" },
            options: ["online", "offline", "busy"],
        },
    },
};

export default META;
type Historia = StoryObj<typeof META>;

export const Iniciales: Historia = {
    args: {
        initials: "G",
        size: "lg",
        ringed: true,
    },
};

export const ConImagen: Historia = {
    args: {
        src: "/images/image.png",
        size: "lg",
        ringed: false,
    },
};

export const ConEstado: Historia = {
    args: {
        initials: "F",
        size: "md",
        status: "online",
        ringed: true,
    },
};

export const Pequeno: Historia = {
    args: {
        initials: "M",
        size: "sm",
        status: "busy",
    },
};

export const GildderCompleto: Historia = {
    args: {
        src: "/images/image.png",
        size: "lg",
        ringed: true,
        status: "online",
    },
};
