import type { Meta } from "@storybook/nextjs-vite";
import { ModalContent } from "./index";
import { useState } from "react";
import { Button } from "../../atoms/Button";

const meta: Meta<typeof ModalContent> = {
    title: "Molecules/ModalContent",
    component: ModalContent,
};

export default meta;

export const InteractiveExample = () => {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button onClick={() => setOpen(true)}>Abrir modal</Button>

            <ModalContent
                isOpen={open}
                onClose={() => setOpen(false)}
                onConfirm={() => {
                    alert("Ticket Cancelado");
                    setOpen(false);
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
    const [open, setOpen] = useState(false);
    return (
        <>
            <Button onClick={() => setOpen(true)}>Abrir aviso</Button>
            <ModalContent
                isOpen={open}
                onClose={() => setOpen(false)}
                tone="success"
                title="Excel generado correctamente"
                description="El archivo se descargó en tu equipo."
            />
        </>
    );
};

/** Compacta: Cancelar y Confirmar a la derecha, sin ícono. */
export const Compacta = () => {
    const [open, setOpen] = useState(false);
    return (
        <>
            <Button onClick={() => setOpen(true)}>Abrir confirmación</Button>
            <ModalContent
                isOpen={open}
                variant="compact"
                onClose={() => setOpen(false)}
                onConfirm={() => setOpen(false)}
                title="Confirmar recepción"
                description={"Se abrirá el expediente.\n\nNota: el caso pasará a revisión."}
            />
        </>
    );
};
