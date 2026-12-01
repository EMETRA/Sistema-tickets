import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Archivo } from "./index";

const META: Meta<typeof Archivo> = {
    title: "Atoms/Archivo",
    component: Archivo,
    tags: ["autodocs"],
};

export default META;
type Historia = StoryObj<typeof META>;

export const Predeterminado: Historia = {
    args: {
        name: "document.pdf",
        onClick: () => alert("File clicked!"),
    },
};

export const Delineado: Historia = {
    args: {
        name: "document.pdf",
        onClick: () => alert("File clicked!"),
        variant: "outlined",
    },
};

export const Descarga: Historia = {
    args: {
        name: "document.pdf",
        onClick: () => alert("File clicked!"),
        download: true,
    },
};
