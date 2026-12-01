import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Skeleton } from "./index";

const meta: Meta<typeof Skeleton> = {
    title: "Atoms/Skeleton",
    component: Skeleton,
    args: { label: "Cargando…" },
};
export default meta;
type Story = StoryObj<typeof Skeleton>;

export const Lineas: Story = { args: { variant: "lines", rows: 3 } };
export const Tabla: Story = { args: { variant: "table", rows: 5, label: "Cargando tickets…" } };
export const Tarjetas: Story = { args: { variant: "cards", rows: 3, label: "Cargando aplicaciones…" } };
export const Lista: Story = { args: { variant: "list", rows: 4, label: "Cargando personas…" } };
export const Ficha: Story = { args: { variant: "detail", label: "Cargando ficha…" } };
export const Bloque: Story = { args: { variant: "block", label: "Cargando gráfica…" } };
