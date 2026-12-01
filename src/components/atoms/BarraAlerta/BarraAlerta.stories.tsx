import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { BarraAlerta } from "./index";

const META: Meta<typeof BarraAlerta> = {
    title: "Atoms/BarraAlerta",
    component: BarraAlerta,
    tags: ["autodocs"],
    // Decorador para darle un ancho fijo en Storybook se vea como en la página
    decorators: [
        (Story) => (
            <div style={{ width: "300px", padding: "20px" }}>
                <Story />
            </div>
        ),
    ],
    argTypes: {
        color: { control: "color" },
        duration: { control: { type: "number", min: 0.5, max: 60, step: 0.5 } },
    },
};

export default META;
type Historia = StoryObj<typeof META>;

// Caso 1: Carga rápida por defecto
export const CargaRapida: Historia = {
    args: {
        duration: 2, // 2 segundos
    },
};

// Caso 2: Alerta de error (Rojo, más lento)
export const LimiteTiempoError: Historia = {
    args: {
        duration: 5,
        color: "#F44336", // Rojo alerta
    },
};

// Caso 3: Éxito (Verde, rápido)
export const ExitoRapido: Historia = {
    args: {
        duration: 1.5,
        color: "#4CAF50", // Verde éxito
    },
};
