import { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CampoBusqueda } from ".";
import { useState } from "react";

const META = {
    title: "Molecules/CampoBusqueda",
    component: CampoBusqueda,
    tags: ["autodocs"],
} satisfies Meta<typeof CampoBusqueda>;

export default META;
type Historia = StoryObj<typeof META>;

export const Predeterminado: Historia = {
    args: {
        value: "",
        placeholder: "Buscar...",
        onChange: () => {},
        onSearch: () => {},
    },
    render: () => {
        const [v_valor, fn_asignarValor] = useState("");

        return (
            <CampoBusqueda
                value={v_valor}
                onChange={fn_asignarValor}
                onSearch={() => alert(v_valor)}
                placeholder="Buscar..."
            />
        );
    },
};
