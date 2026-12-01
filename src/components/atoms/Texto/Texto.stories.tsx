import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Texto } from "./index";

const META: Meta<typeof Texto> = {
    title: "Atoms/Texto",
    component: Texto,
    parameters: { layout: "centered" },
    tags: ["autodocs"],
};

export default META;
type Historia = StoryObj<typeof META>;

export const Cuerpo: Historia = { args: { variant: "body", children: "Texto estándar del portal." } };
export const Atenuado: Historia = {
    args: { variant: "muted", children: "Bienvenido ingresa tus credenciales para acceder" },
};
export const Leyenda: Historia = {
    args: { variant: "caption", children: "Última actualización: hace 5 minutos" },
};
export const Sobrelinea: Historia = { args: { variant: "overline", children: "CONFIG SISTEMA" } };
