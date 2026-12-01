import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ChipAsignado } from "./ChipAsignado";

const META = {
    title: "Molecules/ChipAsignado",
    component: ChipAsignado,
    parameters: {
        layout: "padded",
    },
    tags: ["autodocs"],
    argTypes: {
        assigned: {
            control: "boolean",
            description: "Indica si está asignado a un usuario",
        },
        userName: {
            control: "text",
            description: "Nombre del usuario asignado",
        },
        avatarSrc: {
            control: "text",
            description: "URL de la imagen del avatar",
        },
        avatarInitials: {
            control: "text",
            description: "Iniciales del usuario",
        },
    },
} satisfies Meta<typeof ChipAsignado>;

export default META;
type Historia = StoryObj<typeof META>;

/**
 * Estado sin asignación - muestra avatar genérico y texto "Sin Asignacion"
 */
export const SinAsignar: Historia = {
    args: {
        assigned: false,
    },
};

/**
 * Usuario asignado con iniciales
 */
export const AsignadoConIniciales: Historia = {
    args: {
        assigned: true,
        userName: "Miguel Hernández",
        avatarInitials: "M",
    },
};

/**
 * Usuario asignado con imagen
 */
export const AsignadoConImagen: Historia = {
    args: {
        assigned: true,
        userName: "Ana García",
        avatarSrc: "https://i.pravatar.cc/150?img=5",
    },
};

/**
 * Usuario asignado con iniciales personalizadas
 */
export const InicialesPersonalizadasAsignadas: Historia = {
    args: {
        assigned: true,
        userName: "Carlos Ramírez López",
        avatarInitials: "CRL",
    },
};

/**
 * Usuario con nombre corto
 */
export const NombreCortoAsignado: Historia = {
    args: {
        assigned: true,
        userName: "Juan Pérez",
        avatarInitials: "JP",
    },
};

/**
 * Comparación de ambos estados
 */
export const Comparacion = {
    render: () => (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <ChipAsignado assigned={false} />
            <ChipAsignado assigned={true} userName="Miguel Hernández" avatarInitials="M" />
            <ChipAsignado assigned={true} userName="Ana García" avatarSrc="https://i.pravatar.cc/150?img=5" />
        </div>
    ),
};
