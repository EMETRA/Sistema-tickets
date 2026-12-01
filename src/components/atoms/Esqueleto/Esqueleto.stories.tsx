import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Esqueleto } from "./index";

const META: Meta<typeof Esqueleto> = {
    title: "Atoms/Esqueleto",
    component: Esqueleto,
    args: { label: "Cargando…" },
};
export default META;
type Historia = StoryObj<typeof Esqueleto>;

export const Lineas: Historia = { args: { variant: "lines", rows: 3 } };
export const Tabla: Historia = { args: { variant: "table", rows: 5, label: "Cargando tickets…" } };
export const Tarjetas: Historia = { args: { variant: "cards", rows: 3, label: "Cargando aplicaciones…" } };
export const Lista: Historia = { args: { variant: "list", rows: 4, label: "Cargando personas…" } };
export const Ficha: Historia = { args: { variant: "detail", label: "Cargando ficha…" } };
export const Bloque: Historia = { args: { variant: "block", label: "Cargando gráfica…" } };
