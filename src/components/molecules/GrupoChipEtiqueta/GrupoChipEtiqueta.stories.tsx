import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { GrupoChipEtiqueta } from "./index";
import type { OpcionEtiqueta } from "./tipos";

const META: Meta<typeof GrupoChipEtiqueta> = {
    title: "Molecules/GrupoChipEtiqueta",
    component: GrupoChipEtiqueta,
    tags: ["autodocs"],
};

export default META;
type Historia = StoryObj<typeof META>;

const TODAS_OPCIONES: OpcionEtiqueta[] = [
    { value: "bug", label: "Bug", color: "#ffffff", backgroundColor: "#e53935" },
    { value: "maintenance", label: "Mantenimiento", color: "#ffffff", backgroundColor: "#FB8C00" },
    { value: "feature", label: "Feature", color: "#ffffff", backgroundColor: "#43A047" },
    { value: "urgent", label: "Urgente", color: "#ffffff", backgroundColor: "#E53935" },
];

const ETIQUETAS_INICIALES: OpcionEtiqueta[] = [
    { value: "bug", label: "Bug", color: "#ffffff", backgroundColor: "#e53935" },
    { value: "maintenance", label: "Mantenimiento", color: "#ffffff", backgroundColor: "#FB8C00" },
];

export const UsuarioSoloLectura: Historia = {
    args: {
        role: "USUARIO",
        labels: ETIQUETAS_INICIALES,
        availableOptions: TODAS_OPCIONES,
    },
};

export const UsuarioVacioSoloLectura: Historia = {
    args: {
        role: "USUARIO",
        labels: [],
        availableOptions: TODAS_OPCIONES,
    },
};

export const TecnicoEditable: Historia = {
    render: () => {
        const [v_etiquetas, fn_asignarEtiquetas] = useState<OpcionEtiqueta[]>(ETIQUETAS_INICIALES);
        return (
            <GrupoChipEtiqueta
                role="TECNICO"
                labels={v_etiquetas}
                availableOptions={TODAS_OPCIONES}
                onChange={fn_asignarEtiquetas}
            />
        );
    },
};

export const TecnicoVacioEditable: Historia = {
    render: () => {
        const [v_etiquetas, fn_asignarEtiquetas] = useState<OpcionEtiqueta[]>([]);
        return (
            <GrupoChipEtiqueta
                role="TECNICO"
                labels={v_etiquetas}
                availableOptions={TODAS_OPCIONES}
                onChange={fn_asignarEtiquetas}
            />
        );
    },
};

export const AdministradorEditable: Historia = {
    render: () => {
        const [v_etiquetas, fn_asignarEtiquetas] = useState<OpcionEtiqueta[]>(ETIQUETAS_INICIALES);
        return (
            <GrupoChipEtiqueta
                role="ADMINISTRADOR"
                labels={v_etiquetas}
                availableOptions={TODAS_OPCIONES}
                onChange={fn_asignarEtiquetas}
            />
        );
    },
};

export const TodasEtiquetasSeleccionadas: Historia = {
    render: () => {
        const [v_etiquetas, fn_asignarEtiquetas] = useState<OpcionEtiqueta[]>(TODAS_OPCIONES);
        return (
            <GrupoChipEtiqueta
                role="TECNICO"
                labels={v_etiquetas}
                availableOptions={TODAS_OPCIONES}
                onChange={fn_asignarEtiquetas}
            />
        );
    },
};
