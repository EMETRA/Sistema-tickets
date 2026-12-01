import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PlantillaSistema } from "./index";
import { EncabezadoPerfil } from "../../../features/personas/componentes/EncabezadoPerfil";

const META: Meta<typeof PlantillaSistema> = {
    title: "Templates/PlantillaSistema",
    component: PlantillaSistema,
    parameters: {
        layout: "fullscreen",
        nextjs: {
            appDirectory: true,
            navigation: {
                pathname: "/dashboard",
            },
        },
    },
};

export default META;

export const PaginaPlantilla: StoryObj<typeof PlantillaSistema> = {
    args: {
        // sidebarProps: {
        //     role: "admin",
        //     activePath: "/perfil",
        //     onNavigate: (path) => console.log(path),
        // },
        // topBarProps: {
        //     title: "Perfil",
        //     iconName: "user-solid",
        //     userName: "Gildder Caceres",
        //     userRole: "Administrador",
        //     userStatus: "online",
        // },
        children: (
            <>
                <div
                    style={{
                        width: "100%",
                        height: "100%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    Hola
                </div>
            </>
        ),
    },
};

export const PaginaEjemplo: StoryObj<typeof PlantillaSistema> = {
    args: {
        // sidebarProps: {
        //     role: "admin",
        //     activePath: "/perfil",
        //     onNavigate: (path) => console.log(path),
        // },
        // topBarProps: {
        //     title: "Perfil",
        //     iconName: "user-solid",
        //     userName: "Gildder Caceres",
        //     userRole: "Administrador",
        //     userStatus: "online",
        // },
        children: (
            <>
                <EncabezadoPerfil
                    bannerSrc="/images/city.png"
                    initials="G"
                    name="Gildder Alberto Caceres Urizar"
                    role="Administrador"
                    switchOptions={[{ label: "Perfil", value: "perfil" }]}
                    switchValue="perfil"
                    onSwitchChange={() => {}}
                />
            </>
        ),
    },
};
