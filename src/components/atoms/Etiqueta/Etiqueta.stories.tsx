import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Etiqueta } from "./Etiqueta";

const META: Meta<typeof Etiqueta> = {
    title: "Atoms/Etiqueta",
    component: Etiqueta,
    parameters: { layout: "centered" },
    tags: ["autodocs"],
};

export default META;
type Historia = StoryObj<typeof META>;

export const Predeterminado: Historia = {
    args: {
        children: "Usuario",
        htmlFor: "usuario-input",
    },
};
