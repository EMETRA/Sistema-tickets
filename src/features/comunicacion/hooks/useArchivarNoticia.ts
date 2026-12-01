'use client';

import { useCallback } from 'react';
import { fn_crearClaveIdempotencia } from '@/compartido/utilidades/crearClaveIdempotencia';
import { fn_obtenerEntradaCambioEstado } from "@/features/comunicacion/servicios/graphql/COM03/cambioEstado";
import { type ElementoListaNoticia } from "@/features/comunicacion/servicios/graphql/COM03/tipos";
import { useGuardarNoticia } from './useGuardarNoticia';

/**
 * Archiva una noticia publicada o programada: `guardarNoticiaCms` con estado "archivada"
 * (README "Noticias CMS", 2026-10-06). Deja de mostrarse en el Portal.
 * Cada confirmación es un intento nuevo: clave nueva. Si falla, lanza NoticiaCmsError.
 */
export function useArchivarNoticia() {
    const { guardarNoticia: fn_guardarNoticia, loading: v_estaCargando, error: v_error } = useGuardarNoticia();

    const fn_archivarNoticia = useCallback(
        (noticia: ElementoListaNoticia) => fn_guardarNoticia({
            input: fn_obtenerEntradaCambioEstado(noticia, 'archivada', fn_crearClaveIdempotencia()),
        }),
        [fn_guardarNoticia]
    );

    return { archivarNoticia: fn_archivarNoticia, loading: v_estaCargando, error: v_error };
}
