import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SelectorPersonas, type BusquedaPersonas } from "./index";

const PERSONAS = [
    { id: 1, nombre: "Ana Lucía Morales" },
    { id: 2, nombre: "Carlos Estrada" },
    { id: 3, nombre: "Rosa María Pérez" },
    { id: 4, nombre: "Julio Ajú" },
    { id: 5, nombre: "Marta Chávez" },
];
const fn_buscar: BusquedaPersonas = async (q) =>
    PERSONAS.filter((p) => p.nombre.toLowerCase().includes(q.toLowerCase()));

const META: Meta<typeof SelectorPersonas> = {
    title: "Molecules/SelectorPersonas",
    component: SelectorPersonas,
    tags: ["autodocs"],
    parameters: {
        docs: {
            description: {
                component:
                    "Selector de participantes: escribir, tocar para agregar y × para quitar. Sustituye la lista múltiple con Ctrl/Cmd. La búsqueda se inyecta con `search`.",
            },
        },
    },
};
export default META;
type Historia = StoryObj<typeof META>;

function Controlado({ initial = [] as number[], disabled = false }) {
    const [v_valor, fn_asignarValor] = useState<number[]>(initial);
    return (
        <div style={{ maxWidth: 520 }}>
            <SelectorPersonas
                label="Participantes"
                value={v_valor}
                onChange={fn_asignarValor}
                search={fn_buscar}
                disabled={disabled}
            />
        </div>
    );
}

export const Vacio: Historia = { render: () => <Controlado /> };
export const ConParticipantes: Historia = { render: () => <Controlado initial={[1, 3]} /> };
export const Deshabilitado: Historia = { render: () => <Controlado initial={[2]} disabled /> };
