'use client';

import { useCallback, useState } from 'react';
import { fn_obtenerClienteSolicitudGraphql } from '@/compartido/api/graphql/cliente';
import { MUTACION_ENVIAR_MENSAJE_TICKET } from '@/features/tickets/servicios/graphql/enviarMensajeTicket';
import {
    type EntradaEnviarMensajeTicket,
    type RespuestaEnviarMensajeTicket,
    type MensajeChatTicket
} from '@/features/tickets/servicios/graphql/tipos';

export function useEnviarMensajeTicket() {
    const [v_estaCargando, fn_asignarEstaCargando] = useState(false);
    const [v_error, fn_asignarError] = useState<Error | null>(null);

    const fn_enviarMensaje = useCallback(
        async (input: EntradaEnviarMensajeTicket, files?: File[]): Promise<MensajeChatTicket> => {
            fn_asignarEstaCargando(true);
            fn_asignarError(null);

            try {
                const v_resultado = await fn_obtenerClienteSolicitudGraphql<Record<string, unknown>>(
                    MUTACION_ENVIAR_MENSAJE_TICKET,
                    {
                        variables: { 
                            input, 
                            files: files && files.length > 0 ? files.map(() => null) : undefined 
                        },
                        files: files && files.length > 0 ? files : undefined,
                    }
                );

                const v_resultadoTipado = v_resultado as unknown as RespuestaEnviarMensajeTicket;
                fn_asignarEstaCargando(false);
                return v_resultadoTipado.sendTicketMessage;
            } catch (err) {
                const v_error = err instanceof Error ? err : new Error(String(err));
                fn_asignarError(v_error);
                fn_asignarEstaCargando(false);
                throw v_error;
            }
        },
        []
    );

    return { sendMessage: fn_enviarMensaje, loading: v_estaCargando, error: v_error };
}