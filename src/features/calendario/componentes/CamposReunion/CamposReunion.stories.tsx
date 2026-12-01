import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { RegistroPlataforma } from "@/compartido/plataforma/tipos";
import { CampoLugarReunion } from "./CamposReunion";
import { TarjetaReunion } from "./TarjetaReunion";

const META: Meta = {
    title: "Organisms/Calendario/Reunión virtual",
    tags: ["autodocs"],
    parameters: {
        docs: {
            description: {
                component:
                    "Modalidad de una actividad (presencial o virtual) y acceso «Unirse a la reunión». El enlace se guarda en el campo «lugar».",
            },
        },
    },
};
export default META;
type Historia = StoryObj;

function Campo({ initial }: { initial: string }) {
    const [v_valor, fn_asignarValor] = useState(initial);
    return (
        <div style={{ maxWidth: 620, display: "grid", gap: 12 }}>
            <CampoLugarReunion value={v_valor} onChange={fn_asignarValor} />
            <code style={{ fontSize: 12 }}>lugar = {JSON.stringify(v_valor)}</code>
        </div>
    );
}

export const Presencial: Historia = { render: () => <Campo initial="Sala de Informática" /> };
export const Virtual: Historia = {
    render: () => <Campo initial="https://teams.microsoft.com/l/meetup-join/ejemplo" />,
};
export const Mixta: Historia = {
    render: () => <Campo initial="Sala de juntas · https://meet.google.com/abc-defg-hij" />,
};

const fn_obtenerActividad = (lugar: string, fin: string) =>
    ({ id: "1", nombre: "Reunión con Financiero", datos: { lugar, fin } }) as unknown as RegistroPlataforma;

export const TarjetaUnirse: Historia = {
    render: () => (
        <TarjetaReunion
            activity={fn_obtenerActividad(
                "Sala de juntas · https://meet.google.com/abc-defg-hij",
                "2099-01-01T00:00:00Z",
            )}
        />
    ),
};
export const TarjetaTerminada: Historia = {
    render: () => (
        <TarjetaReunion activity={fn_obtenerActividad("https://zoom.us/j/123", "2020-01-01T00:00:00Z")} />
    ),
};
