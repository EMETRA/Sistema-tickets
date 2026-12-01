import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { TarjetaMetrica } from "./TarjetaMetrica";
const META = {
    title: "Molecules/TarjetaMetrica",
    component: TarjetaMetrica,
    parameters: { layout: "padded" },
    args: {
        label: "Tickets creados",
        value: 12,
        caption: "Datos de ejemplo de Storybook",
    },
} satisfies Meta<typeof TarjetaMetrica>;
export default META;
type Historia = StoryObj<typeof META>;
export const ConDato: Historia = {};
export const SinDatoDisponible: Historia = {
    args: { value: undefined, caption: "Sin un valor confirmado" },
};
export const CeroConfirmado: Historia = { args: { value: 0 } };
