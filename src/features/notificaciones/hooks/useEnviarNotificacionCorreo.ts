'use client';

import { useCallback, useState } from 'react';
import { fn_obtenerClienteSolicitudGraphql } from '@/compartido/api/graphql/cliente';
import { MUTACION_ENVIAR_NOTIFICACION_CORREO } from '@/features/notificaciones/servicios/graphql/enviarNotificacionCorreo';
import type {
    EntradaEnviarNotificacionCorreo,
    RespuestaEnviarNotificacionCorreo,
} from '@/features/vehiculos/servicios/graphql/tipos';

export function useEnviarNotificacionCorreo() {
    const [v_estaCargando, fn_asignarEstaCargando] = useState(false);
    const [v_error, fn_asignarError] = useState<Error | null>(null);
    const [v_progresoSubida, fn_asignarProgresoSubida] = useState(0);

    const fn_enviarNotificacion = useCallback(
        async (input: EntradaEnviarNotificacionCorreo, pdf: File) => {
            fn_asignarEstaCargando(true);
            fn_asignarError(null);
            fn_asignarProgresoSubida(0);

            try {
                const v_resultado = await fn_obtenerClienteSolicitudGraphql<RespuestaEnviarNotificacionCorreo>(
                    MUTACION_ENVIAR_NOTIFICACION_CORREO,
                    {
                        variables: { input, pdf: null },
                        files: [pdf],
                        fileMap: { "0": ["variables.pdf"] },
                        onProgress: (percent) => fn_asignarProgresoSubida(percent),
                    }
                );
                fn_asignarEstaCargando(false);
                return v_resultado.enviarNotificacionCorreo;
            } catch (err) {
                const v_error = err instanceof Error ? err : new Error(String(err));
                fn_asignarError(v_error);
                fn_asignarEstaCargando(false);
                throw v_error;
            }
        },
        []
    );

    return { sendNotification: fn_enviarNotificacion, loading: v_estaCargando, error: v_error, uploadProgress: v_progresoSubida };
}