import { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CampoTextoEnriquecido } from ".";
import { useState } from "react";

const META = {
    title: "Molecules/CampoTextoEnriquecido",
    component: CampoTextoEnriquecido,
    tags: ["autodocs"],
} satisfies Meta<typeof CampoTextoEnriquecido>;

export default META;
type Historia = StoryObj<typeof META>;

export const Predeterminado: Historia = {
    args: {
        value: "",
        onChange: () => {},
    },
    render: () => {
        const [v_valor, fn_asignarValor] = useState("");

        return <CampoTextoEnriquecido value={v_valor} onChange={fn_asignarValor} />;
    },
};
