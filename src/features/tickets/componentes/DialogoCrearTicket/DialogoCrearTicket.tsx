"use client";
import { useEffect, useState } from "react";
import { VentanaEmergente } from "@/components/atoms/VentanaEmergente";
import { PanelCreacionTicket } from "@/features/tickets/componentes/PanelCreacionTicket";
import { DetalleTicket } from "@/features/tickets/componentes/DetalleTicket";
import type { DatosFormularioTicket } from "@/features/tickets/componentes/PanelCreacionTicket/tipos";
import { ManejadorError } from "@/compartido/api/graphql/errores";
import { useDialogoCrearTicket } from "@/compartido/estado/useDialogoCrearTicket";
import {
    DEPARTAMENTOS_TICKET,
    useEnviarTicket,
} from "@/features/tickets/pantallas/CreacionTickets/useEnviarTicket";
import styles from "./DialogoCrearTicket.module.scss";

type Creado = { id: string; label: string };

/** Ventana global de "Crear ticket"; se monta una vez en el layout. */
export function DialogoCrearTicket() {
    const {
        open: v_estaAbierto,
        initialValues: v_valoresIniciales,
        openedVersion: v_versionApertura,
        hide: fn_ocultar,
        notifyCreated: fn_notificarCreado,
    } = useDialogoCrearTicket();
    const {
        submit: fn_enviar,
        loading: v_estaCargando,
        error: v_error,
        uploadProgress: v_progresoSubida,
    } = useEnviarTicket();
    const [v_claveFormulario, fn_asignarClaveFormulario] = useState(0);
    const [v_creado, fn_asignarCreado] = useState<Creado | null>(null);
    const [v_viendo, fn_asignarViendo] = useState<string | null>(null);

    useEffect(() => {
        if (!v_creado) return;
        const v_temporizador = setTimeout(() => fn_asignarCreado(null), 8000);
        return () => clearTimeout(v_temporizador);
    }, [v_creado]);

    const fn_cerrar = () => {
        if (v_estaCargando) return;
        fn_ocultar();
        fn_asignarClaveFormulario((k) => k + 1);
    };

    const fn_manejarEnvio = async (data: DatosFormularioTicket) => {
        try {
            const v_ticket = await fn_enviar(data);
            if (!v_ticket) return;
            fn_asignarCreado({
                id: String(v_ticket.id),
                label: v_ticket.codigo || "#" + v_ticket.id,
            });
            fn_notificarCreado();
            fn_ocultar();
            fn_asignarClaveFormulario((k) => k + 1);
        } catch (err) {
            console.error("Error al crear el ticket:", err);
        }
    };

    return (
        <>
            <VentanaEmergente
                isOpen={v_estaAbierto}
                onClose={fn_cerrar}
                position="center"
                ariaLabel="Nuevo ticket"
                className={styles.dialog}
            >
                <header className={styles.header}>
                    <div>
                        <h2>Nuevo ticket</h2>
                        <p>Describe la solicitud; el área elegida la recibirá en su bandeja.</p>
                    </div>
                    <button
                        type="button"
                        className={styles.close}
                        onClick={fn_cerrar}
                        aria-label="Cerrar ventana de nuevo ticket"
                    >
                        <span aria-hidden="true">×</span>
                    </button>
                </header>
                {v_error && (
                    <p role="alert" className={styles.error}>
                        {ManejadorError.getUserMessage(v_error)}
                    </p>
                )}
                <PanelCreacionTicket
                    key={`${v_claveFormulario}-${v_versionApertura}`}
                    variant="dialog"
                    initialValues={v_valoresIniciales ?? undefined}
                    departments={DEPARTAMENTOS_TICKET}
                    onSubmit={fn_manejarEnvio}
                    onCancel={fn_cerrar}
                    loading={v_estaCargando}
                    uploadProgress={v_progresoSubida}
                />
            </VentanaEmergente>
            <VentanaEmergente
                isOpen={!!v_creado}
                onClose={() => fn_asignarCreado(null)}
                withOverlay={false}
                position="bottom-right"
                ariaLabel="Ticket creado"
                className={styles.toast}
            >
                <div role="status" className={styles.toastBody}>
                    <span className={styles.toastIcon} aria-hidden="true">
                        ✓
                    </span>
                    <div>
                        <strong>Ticket {v_creado?.label} creado</strong>
                        <p>Puedes seguirlo desde Mis tickets.</p>
                    </div>
                    <button
                        type="button"
                        className={styles.toastAction}
                        onClick={() => {
                            fn_asignarViendo(v_creado?.id || null);
                            fn_asignarCreado(null);
                        }}
                    >
                        Ver ticket
                    </button>
                    <button
                        type="button"
                        className={styles.close}
                        onClick={() => fn_asignarCreado(null)}
                        aria-label="Cerrar aviso"
                    >
                        <span aria-hidden="true">×</span>
                    </button>
                </div>
            </VentanaEmergente>
            <DetalleTicket
                isOpen={!!v_viendo}
                ticketId={v_viendo || ""}
                onClose={() => fn_asignarViendo(null)}
            />
        </>
    );
}
export default DialogoCrearTicket;
