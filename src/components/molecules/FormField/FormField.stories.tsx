import { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CampoFormulario } from ".";
import { Entrada } from "../../atoms/Input";

const META = {
    title: "Molecules/FormField",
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
