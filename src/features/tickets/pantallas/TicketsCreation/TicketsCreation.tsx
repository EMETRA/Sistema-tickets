"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { PanelCreacionTicket } from "@/features/tickets/componentes/TicketCreationPanel";
import { DatosFormularioTicket } from "@/features/tickets/componentes/TicketCreationPanel/types";
import styles from "./TicketsCreation.module.scss";
import { ManejadorError } from "@/compartido/api/graphql/errors";
import { useDialogoCrearTicket } from "@/compartido/estado/useCreateTicketDialog";
import { DEPARTAMENTOS_TICKET, useEnviarTicket } from "./useSubmitTicket";

/** Página directa (enlaces compartidos); el flujo habitual abre la ventana. */
export default function PaginaCrearTicket() {
    const v_enrutador = useRouter();
    const {
        submit: fn_enviar,
        loading: v_estaCargando,
        error: v_error,
        uploadProgress: v_progresoSubida,
    } = useEnviarTicket();
    const fn_notificarCreado = useDialogoCrearTicket((s) => s.notifyCreated);
    const [v_claveFormulario, fn_asignarClaveFormulario] = useState(0);
    const [v_exito, fn_asignarExito] = useState("");

    const fn_manejarEnvioTicket = async (data: DatosFormularioTicket) => {
        fn_asignarExito("");
        try {
            const v_ticket = await fn_enviar(data);
            if (!v_ticket) return;
            fn_asignarExito(`Ticket ${v_ticket.codigo || v_ticket.id} creado correctamente.`);
            fn_asignarClaveFormulario((prev) => prev + 1);
            fn_notificarCreado();
        } catch (err) {
            console.error("Error al crear el ticket:", err);
        }
    };

    return (
        <div className={styles.pageContainer}>
            {v_exito && (
                <p role="status" className={styles.successMessage}>
                    {v_exito}
                </p>
            )}
            {v_error && <p className={styles.errorMessage}>{ManejadorError.getUserMessage(v_error)}</p>}

            <PanelCreacionTicket
                key={v_claveFormulario}
                departments={DEPARTAMENTOS_TICKET}
                onSubmit={fn_manejarEnvioTicket}
                onCancel={() => v_enrutador.push("/mis-tickets")}
                loading={v_estaCargando}
                uploadProgress={v_progresoSubida}
                className={styles.formWrapper}
            />
        </div>
    );
}
