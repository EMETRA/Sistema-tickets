import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PestanaBoton } from "./index";

const META: Meta<typeof PestanaBoton> = {
    title: "Atoms/PestanaBoton",
    component: PestanaBoton,
    tags: ["autodocs"],
};

export default META;
type Historia = StoryObj<typeof META>;

export const Predeterminado: Historia = {
    args: {
        value: "all",
        onChange: () => undefined,
        options: [
            { label: "Todos", value: "all", icon: "ticket-solid" },
            { label: "Asignados", value: "assigned", icon: "user-tag-solid" },
            { label: "General", value: "general" },
        ],
    },
};
