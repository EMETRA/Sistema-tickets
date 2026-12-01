import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ChipUsuario } from "./ChipUsuario";

const META = {
    title: "Atoms/ChipUsuario",
    component: ChipUsuario,
    parameters: {
        layout: "padded",
    },
    tags: ["autodocs"],
    argTypes: {
        userName: {
            control: "text",
            description: "Nombre del usuario asignado",
        },
        avatarProps: {
            avatarSrc: {
                control: "text",
                description: "URL de la imagen del avatar",
            },
            avatarInitials: {
                control: "text",
                description: "Iniciales del usuario",
            },
        },
    },
} satisfies Meta<typeof ChipUsuario>;

export default META;
type Historia = StoryObj<typeof META>;

/**
 * Usuario con iniciales
 */
export const ConIniciales: Historia = {
    args: {
        userName: "Miguel Hernández",
        avatarProps: {
            initials: "M",
        },
    },
};

/**
 * Usuario con imagen
 */
export const ConImagen: Historia = {
    args: {
        userName: "Ana García",
        avatarProps: {
            src: "https://i.pravatar.cc/150?img=5",
        },
    },
};
