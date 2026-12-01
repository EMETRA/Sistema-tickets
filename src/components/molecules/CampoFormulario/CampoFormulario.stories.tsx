import { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CampoFormulario } from ".";
import { Entrada } from "../../atoms/Entrada";

const META = {
    title: "Molecules/CampoFormulario",
    component: CampoFormulario,
    tags: ["autodocs"],
} satisfies Meta<typeof CampoFormulario>;

export default META;

type Historia = StoryObj<typeof META>;

export const Predeterminado: Historia = {
    args: {
        label: "Email",
        htmlFor: "email",
        required: true,
        children: <Entrada id="email" placeholder="email@ejemplo.com" />,
    },
};
