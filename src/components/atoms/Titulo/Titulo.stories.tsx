import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Titulo } from "./index";

const META: Meta<typeof Titulo> = {
    title: "Atoms/Titulo",
    component: Titulo,
    parameters: { layout: "centered" },
    tags: ["autodocs"],
    argTypes: {
        variant: {
            control: { type: "select" },
            options: ["xlarge", "large", "mid"],
        },
    },
};

export default META;
type Historia = StoryObj<typeof META>;

export const GrandeX: Historia = {
    args: { variant: "xlarge", children: "Sistema de tickets EMETRA", tag: "h1" },
};
export const Grande: Historia = { args: { variant: "large", children: "Iniciar Sesión", tag: "h2" } };
export const Medio: Historia = { args: { variant: "mid", children: "Reporte de rendimiento", tag: "h3" } };
