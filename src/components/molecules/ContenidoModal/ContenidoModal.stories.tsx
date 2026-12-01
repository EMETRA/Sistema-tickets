import type { Meta } from "@storybook/nextjs-vite";
import { ContenidoModal } from "./index";
import { useState } from "react";
import { Boton } from "../../atoms/Boton";

const META: Meta<typeof ContenidoModal> = {
    title: "Molecules/ContenidoModal",
    component: ContenidoModal,
};

export default META;

export const EjemploInteractivo = () => {
    const [v_estaAbierto, fn_asignarEstaAbierto] = useState(false);

    return (
        <>
            <Boton onClick={() => fn_asignarEstaAbierto(true)}>Abrir modal</Boton>

            <ContenidoModal
                isOpen={v_estaAbierto}
                onClose={() => fn_asignarEstaAbierto(false)}
                onConfirm={() => {
                    alert("Ticket Cancelado");
                    fn_asignarEstaAbierto(false);
                }}
                title="Cancelar"
                description="Estas seguro de cancelar este ticket, este ticket lo encontraras en el apartado de cancelados"
                confirmLabel="Confirmar"
                cancelLabel="Cancelar"
            />
        </>
    );
};

/** Sin onConfirm: solo informa un resultado y ofrece «Cerrar». */
export const Informativo = () => {
    const [v_estaAbierto, fn_asignarEstaAbierto] = useState(false);
    return (
        <>
            <Boton onClick={() => fn_asignarEstaAbierto(true)}>Abrir aviso</Boton>
            <ContenidoModal
                isOpen={v_estaAbierto}
                onClose={() => fn_asignarEstaAbierto(false)}
                tone="success"
                title="Excel generado correctamente"
                description="El archivo se descargó en tu equipo."
            />
        </>
    );
};

/** Compacta: Cancelar y Confirmar a la derecha, sin ícono. */
export const Compacta = () => {
    const [v_estaAbierto, fn_asignarEstaAbierto] = useState(false);
    return (
        <>
            <Boton onClick={() => fn_asignarEstaAbierto(true)}>Abrir confirmación</Boton>
            <ContenidoModal
                isOpen={v_estaAbierto}
                variant="compact"
                onClose={() => fn_asignarEstaAbierto(false)}
                onConfirm={() => fn_asignarEstaAbierto(false)}
                title="Confirmar recepción"
                description={"Se abrirá el expediente.\n\nNota: el caso pasará a revisión."}
            />
        </>
    );
};
