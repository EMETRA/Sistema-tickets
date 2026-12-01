import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Boton } from "@/components/atoms/Button";
import { AvisoEstado } from "./index";

const META: Meta<typeof AvisoEstado> = {
    title: "Molecules/StateNotice",
    component: AvisoEstado,
    tags: ["autodocs"],
    parameters: {
        docs: {
            description: {
                component:
                    "Aviso de estado común. Siempre dice qué pasó y qué hacer; con `helpTopic` ofrece «Avisarle a Informática».",
            },
        },
    },
    args: {
        tone: "error",
        title: "No se pudieron consultar los permisos",
        description: "Intenta consultar de nuevo para continuar.",
        helpTopic: "comunicacion",
        actions: <Boton>Reintentar</Boton>,
    },
};
export default META;
type Historia = StoryObj<typeof META>;

export const ConError: Historia = {};
export const ConReferencia: Historia = { args: { reference: "13783032-8507-41e1-8f59-5e91c0522eb6" } };
export const SinAcceso: Historia = {
    args: {
        tone: "forbidden",
        title: "Sin acceso a este formulario",
        description: "Tu cuenta no tiene los permisos necesarios. Puedes solicitar acceso a Informática.",
        helpTopic: undefined,
        actions: <Boton variant="outlined">Volver a aplicaciones</Boton>,
    },
};
export const Vacio: Historia = {
    args: {
        tone: "empty",
        title: "Aún no hay noticias",
        description: "Cuando publiques una, aparecerá aquí.",
        helpTopic: undefined,
        actions: undefined,
    },
};
export const Exito: Historia = {
    args: {
        tone: "success",
        title: "Noticia publicada",
        description: "Ya está visible para todo el personal.",
        helpTopic: undefined,
    },
};
export const Compacto: Historia = { args: { compact: true } };
