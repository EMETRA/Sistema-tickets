'use client';

import { useCallback, useState } from 'react';
import { fn_obtenerClienteSolicitudGraphql } from '@/compartido/api/graphql/cliente';
import { MUTACION_GUARDAR_NOTICIA_CMS } from "@/features/comunicacion/servicios/graphql/COM03/mutations";
import { fn_aNoticiaCmsError, type ErrorNoticiaCms } from "@/features/comunicacion/servicios/graphql/COM03/noticiaCmsError";
import { type RespuestaGuardarNoticiaCms, type DetalleResultadoGuardarNoticiaCms, type VariablesGuardarNoticiaCms } from "@/features/comunicacion/servicios/graphql/COM03/tipos";

/**
 * Crea o actualiza una noticia con `guardarNoticiaCms` (README "Noticias CMS", 2026-10-06).
 * Devuelve el resultado ("guardada" | "publicada", idempotente). Si falla, lanza NoticiaCmsError
 * con el código o el estado del README.
 * Las respuestas y errores siempre provienen de la API real.
 */
export function useGuardarNoticia() {
    const [v_estaCargando, fn_asignarEstaCargando] = useState(false);
    const [v_error, fn_asignarError] = useState<ErrorNoticiaCms | null>(null);

    const fn_guardarNoticia = useCallback(
        async (variables: VariablesGuardarNoticiaCms): Promise<DetalleResultadoGuardarNoticiaCms> => {
            fn_asignarEstaCargando(true);
            fn_asignarError(null);

            try {
                const v_resultado = await fn_obtenerClienteSolicitudGraphql<RespuestaGuardarNoticiaCms>(
                        MUTACION_GUARDAR_NOTICIA_CMS,
                        { variables: { input: {
                            ...variables.input,
                            estado: variables.input.estado.toUpperCase(),
                            visibilidad: variables.input.visibilidad.toUpperCase(),
                        } } }
                    );
                v_resultado.guardarNoticiaCms.noticia.estado = v_resultado.guardarNoticiaCms.noticia.estado.toLowerCase() as typeof variables.input.estado;
                v_resultado.guardarNoticiaCms.noticia.visibilidad = v_resultado.guardarNoticiaCms.noticia.visibilidad.toLowerCase() as typeof variables.input.visibilidad;
                fn_asignarEstaCargando(false);
                return v_resultado.guardarNoticiaCms;
            } catch (err) {
                const v_errorCms = fn_aNoticiaCmsError(err);
                fn_asignarError(v_errorCms);
                fn_asignarEstaCargando(false);
                throw v_errorCms;
            }
        },
        []
    );

    return { guardarNoticia: fn_guardarNoticia, loading: v_estaCargando, error: v_error };
}
