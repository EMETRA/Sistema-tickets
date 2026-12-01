'use client';

import { useCallback, useState } from 'react';
import { fn_obtenerClienteSolicitudGraphql } from '@/compartido/api/graphql/client';
import { MUTACION_CREAR_TICKET } from '@/features/tickets/servicios/graphql/createTicket';
import {
    type EntradaCrearTicket,
    type RespuestaCrearTicket,
} from '@/features/tickets/servicios/graphql/types';

export function useCrearTicket() {
    const [v_estaCargando, fn_asignarEstaCargando] = useState(false);
    const [v_error, fn_asignarError] = useState<Error | null>(null);
    const [v_progresoSubida, fn_asignarProgresoSubida] = useState(0);

    const fn_crearTicket = useCallback(
        async (input: EntradaCrearTicket, files?: File[]) => {
            fn_asignarEstaCargando(true);
            fn_asignarError(null);
            fn_asignarProgresoSubida(0);

            try {
                const v_resultado = await fn_obtenerClienteSolicitudGraphql<RespuestaCrearTicket>(
                    MUTACION_CREAR_TICKET,
                    {
                        variables: { input },
                        files: files ?? [],
                        onProgress: (percent) => fn_asignarProgresoSubida(percent),
                    }
                );
                fn_asignarEstaCargando(false);
                return v_resultado.createTicket;
            } catch (err) {
                const v_error = err instanceof Error ? err : new Error(String(err));
                fn_asignarError(v_error);
                fn_asignarEstaCargando(false);
                throw v_error;
            }
        },
        []
    );

    return { createTicket: fn_crearTicket, loading: v_estaCargando, error: v_error, uploadProgress: v_progresoSubida };
}