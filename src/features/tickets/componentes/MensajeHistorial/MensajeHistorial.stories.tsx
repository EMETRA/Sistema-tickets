import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { MensajeHistorial } from "./index";

const META: Meta<typeof MensajeHistorial> = {
    title: "Molecules/MensajeHistorial",
    component: MensajeHistorial,
    tags: ["autodocs"],
};

export default META;
type Historia = StoryObj<typeof META>;

export const Predeterminado: Historia = {
    args: {
        ticketId: "12345",
    },
};
