import type { Meta } from "@storybook/nextjs-vite";
import { AlertaEnLinea } from "./index";
import { useState } from "react";
import { Boton } from "../../atoms/Boton";

const META: Meta<typeof AlertaEnLinea> = {
    title: "Molecules/AlertaEnLinea",
    component: AlertaEnLinea,
};

export default META;

export const AlertaReversion = () => {
    const [v_estaAbierto, fn_asignarEstaAbierto] = useState(false);

    return (
        <div style={{ height: "300px", padding: "20px" }}>
            <Boton onClick={() => fn_asignarEstaAbierto(true)}>Simular cancelación de ticket</Boton>

            <AlertaEnLinea
                isOpen={v_estaAbierto}
                onClose={() => fn_asignarEstaAbierto(false)}
                onAction={() => {
                    alert("Acción revertida con éxito");
                    fn_asignarEstaAbierto(false);
                }}
                title="Revertir cancelación"
                description="Cierra la alerta si no quieres revertirlo o espera a que se cierre"
                actionLabel="Revertir"
                duration={7}
            />
        </div>
    );
};
