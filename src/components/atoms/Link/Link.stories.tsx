import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Enlace } from "./Link";

const META: Meta<typeof Enlace> = {
    title: "Atoms/Link",
    component: Enlace,
    parameters: { layout: "centered" },
    tags: ["autodocs"],
};

export default META;
type Historia = StoryObj<typeof META>;

export const EnlaceInicioSesion: Historia = {
    args: {
        children: "¿Olvidaste tu contraseña?",
        href: "/forgot-password",
    },
};

export const EnlaceRegistro: Historia = {
    args: {
        children: "Regístrate",
        href: "/register",
    },
};
