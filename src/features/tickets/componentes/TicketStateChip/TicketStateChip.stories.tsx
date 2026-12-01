import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ChipEstadoTicket } from "./TicketStateChip";

const META: Meta<typeof ChipEstadoTicket> = {
    title: "Atoms/TicketStateChip",
    component: ChipEstadoTicket,
    tags: ["autodocs"],
};

export default META;
type Historia = StoryObj<typeof META>;

export const Ingresado: Historia = {
    args: { label: "Ingresado", state: "ingresado" },
};

export const Asignado: Historia = {
    args: { label: "Asignado", state: "asignado" },
};

export const EnTrabajo: Historia = {
    args: { label: "En trabajo", state: "en_trabajo" },
};

export const Resuelto: Historia = {
    args: { label: "Resuelto", state: "completado" },
};

export const Cancelado: Historia = {
    args: { label: "Cancelado", state: "cancelado" },
};

export const OpcionFiltro: Historia = {
    args: { label: "Cancelado", variant: "outlined", state: "cancelado" },
};

export const FiltroSeleccionado: Historia = {
    args: { label: "En trabajo", variant: "outlined", state: "en_trabajo" },
};
