import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Imagen } from "./index";

const META: Meta<typeof Imagen> = { title: "Atoms/Imagen", component: Imagen, tags: ["autodocs"] };
export default META;
export const Predeterminado: StoryObj<typeof Imagen> = {
    args: {
        src: "/images/image.png",
        alt: "Logo Emetra o Imagen de prueba",
        width: 150,
        height: 150,
        rounded: false,
    },
};
