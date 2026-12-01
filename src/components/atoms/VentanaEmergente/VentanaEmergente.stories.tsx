import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { VentanaEmergente } from "./index";

const META: Meta<typeof VentanaEmergente> = {
    title: "Atoms/VentanaEmergente",
    component: VentanaEmergente,
    argTypes: {
        position: {
            control: { type: "select" },
            options: [
                "center",
                "top",
                "bottom",
                "left",
                "right",
                "top-left",
                "top-right",
                "bottom-left",
                "bottom-right",
            ],
        },
    },
};

export default META;

export const PosicionDinamica: StoryObj<typeof VentanaEmergente> = {
    args: {
        isOpen: true,
        position: "center",
        children: (
            <div style={{ fontFamily: "Gadugi", padding: "20px" }}>
                <h3 style={{ marginTop: "15px", marginBottom: "-6px", fontWeight: 700 }}>Asignar Usuario</h3>
                <p style={{ fontSize: "14px" }}>Contenido flexible dentro del esqueleto.</p>
            </div>
        ),
    },
};
