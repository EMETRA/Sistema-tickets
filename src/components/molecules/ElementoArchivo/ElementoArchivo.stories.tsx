import { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ElementoArchivo } from ".";

const META = {
    title: "Molecules/ElementoArchivo",
    component: ElementoArchivo,
    tags: ["autodocs"],
} satisfies Meta<typeof ElementoArchivo>;

export default META;
type Historia = StoryObj<typeof META>;

export const Subido: Historia = {
    args: {
        name: "image.png",
        status: "done",
        onRemove: () => alert("remove"),
    },
};

export const Subiendo: Historia = {
    args: {
        name: "image.png",
        status: "uploading",
        progress: 50,
        onRemove: () => alert("remove"),
    },
};
