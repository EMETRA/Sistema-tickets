'use client';

import { useCallback } from 'react';
import { fn_crearClaveIdempotencia } from '@/compartido/utilidades/crearClaveIdempotencia';
import { fn_obtenerEntradaCambioEstado } from "@/features/comunicacion/servicios/graphql/COM03/cambioEstado";
import { type ElementoListaNoticia } from "@/features/comunicacion/servicios/graphql/COM03/tipos";
import { useGuardarNoticia } from './useGuardarNoticia';

/**
 * Restaura una noticia archivada: `guardarNoticiaCms` con estado "borrador" (decisión del front:
 * así se puede editar y volver a publicar). README sección 3: no deshace un push ya enviado.
 * Cada confirmación es un intento nuevo: clave nueva. Si falla, lanza NoticiaCmsError.
 */
export function useRestaurarNoticia() {
    const { guardarNoticia: fn_guardarNoticia, loading: v_estaCargando, error: v_error } = useGuardarNoticia();

    const fn_restaurarNoticia = useCallback(
        (noticia: ElementoListaNoticia) => fn_guardarNoticia({
            input: fn_obtenerEntradaCambioEstado(noticia, 'borrador', fn_crearClaveIdempotencia()),
        }),
        [fn_guardarNoticia]
    );

    return { restaurarNoticia: fn_restaurarNoticia, loading: v_estaCargando, error: v_error };
}
