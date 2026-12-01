import { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ZonaArrastreArchivo } from ".";

const META = {
    title: "Molecules/ZonaArrastreArchivo",
    component: ZonaArrastreArchivo,
    tags: ["autodocs"],
} satisfies Meta<typeof ZonaArrastreArchivo>;

export default META;
type Historia = StoryObj<typeof META>;

export const Predeterminado: Historia = {
    args: {
        onFiles: (files) => alert(files.length),
    },
};
