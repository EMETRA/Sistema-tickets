import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { TarjetaInterruptor } from "./index";
import { useState } from "react";

const META: Meta<typeof TarjetaInterruptor> = {
    title: "Molecules/TarjetaInterruptor",
    component: TarjetaInterruptor,
    tags: ["autodocs"],
    decorators: [
        (Story) => (
            <div style={{ padding: "2rem", display: "flex", justifyContent: "center" }}>
                <Story />
            </div>
        ),
    ],
};

export default META;
type Historia = StoryObj<typeof META>;

// Creamos un Template base que maneje el estado para todas las historias
const TarjetaInterruptorConEstado = (args: React.ComponentProps<typeof TarjetaInterruptor>) => {
    // Inicializamos con el valor que venga en los args o el primero de la lista
    const [v_seleccionado, fn_asignarSeleccionado] = useState(args.value || args.options[0].value);

    return (
        <TarjetaInterruptor
            {...args}
            value={v_seleccionado}
            onChange={(val) => {
                fn_asignarSeleccionado(val);
                args.onChange(val);
            }}
        />
    );
};

export const DosOpciones: Historia = {
    render: (args) => <TarjetaInterruptorConEstado {...args} />,
    args: {
        options: [
            { label: "Perfil", value: "perfil" },
            { label: "Mantenimiento", value: "mantenimiento" },
        ],
    },
};

export const OpcionesMultiples: Historia = {
    render: (args) => <TarjetaInterruptorConEstado {...args} />,
    args: {
        options: [
            { label: "Vista 1", value: "view1" },
            { label: "Vista 2", value: "view2" },
            { label: "Vista 3", value: "view3" },
            { label: "Vista 4", value: "view4" },
            { label: "Vista 5", value: "view5" },
        ],
    },
};
