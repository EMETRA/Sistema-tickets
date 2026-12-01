import { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AccionesFormulario } from ".";
import { Boton } from "../../atoms/Button";

const META = {
    title: "Molecules/FormActions",
    component: AccionesFormulario,
    tags: ["autodocs"],
} satisfies Meta<typeof AccionesFormulario>;

export default META;
type Historia = StoryObj<typeof META>;

export const Predeterminado: Historia = {
    args: {
        children: (
            <>
                <Boton variant="text">Cancel</Boton>
                <Boton color="success">Save</Boton>
            </>
        ),
    },
};

export const Izquierdo: Historia = {
    args: {
        align: "left",
        children: (
            <>
                <Boton variant="text">Cancel</Boton>
                <Boton color="success">Save</Boton>
            </>
        ),
    },
};

export const Centro: Historia = {
    args: {
        align: "center",
        children: (
            <>
                <Boton variant="text">Cancel</Boton>
                <Boton color="success">Save</Boton>
            </>
        ),
    },
};
