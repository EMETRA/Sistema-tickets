import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { TituloPagina } from "./TituloPagina";
const META = {
    title: "Molecules/TituloPagina",
    component: TituloPagina,
    parameters: { layout: "padded" },
    args: {
        title: "Solicitudes registradas",
        description: "Consulta el estado y da seguimiento a tus solicitudes.",
    },
} satisfies Meta<typeof TituloPagina>;
export default META;
export const Predeterminado: StoryObj<typeof META> = {};
