import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { BarraSuperior } from "./BarraSuperior";

const META: Meta<typeof BarraSuperior> = {
    title: "Organisms/BarraSuperior",
    component: BarraSuperior,
};

export default META;

export const PaginaPrincipal: StoryObj<typeof BarraSuperior> = {
    args: {
        title: "Pagina Principal",
        iconName: "house-solid",
        userName: "Gildder Caceres",
        userRole: "Administrador",
        userStatus: "online",
        onSearch: () => {},
    },
};

export const VistaEquipo: StoryObj<typeof BarraSuperior> = {
    args: {
        title: "Equipo",
        iconName: "users-solid",
        userName: "Gildder Caceres",
        userRole: "Administrador",
        userStatus: "online",
        onSearch: () => {},
    },
};
