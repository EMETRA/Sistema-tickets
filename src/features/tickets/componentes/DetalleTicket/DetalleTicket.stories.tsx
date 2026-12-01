import type { Meta } from "@storybook/nextjs-vite";
import { DetalleTicket } from "./index";

import { useState } from "react";
import { Boton } from "@/components/atoms/Boton";

const META: Meta<typeof DetalleTicket> = {
    title: "Organisms/DetalleTicket",
    component: DetalleTicket,
    tags: ["autodocs"],
};

export default META;

export const EjemploInteractivo = () => {
    const [v_estaAbierto, fn_asignarEstaAbierto] = useState(false);

    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                gap: "20px",
                padding: "20px",
            }}
        >
            <Boton onClick={() => fn_asignarEstaAbierto(true)}>Abrir ticket details</Boton>

            <DetalleTicket
                ticketId="123"
                isOpen={v_estaAbierto}
                onClose={() => fn_asignarEstaAbierto(false)}
            />
        </div>
    );
};
