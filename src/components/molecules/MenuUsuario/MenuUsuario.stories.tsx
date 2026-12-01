import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { MenuUsuario } from "./index";

const META: Meta<typeof MenuUsuario> = {
    title: "Molecules/MenuUsuario",
    component: MenuUsuario,
    tags: ["autodocs"],
};

export default META;
type Historia = StoryObj<typeof META>;

export const Administrador: Historia = {
    args: {
        name: "Gildder Caceres",
        role: "Administrador",
        status: "online",
    },
};

export const UsuarioConImagen: Historia = {
    args: {
        name: "Gildder Caceres",
        role: "Administrador",
        status: "online",
        avatarUrl: "/images/image.png",
    },
};

export const AnilladoFalso: Historia = {
    args: {
        name: "Gildder Caceres",
        role: "Administrador",
    },
};
