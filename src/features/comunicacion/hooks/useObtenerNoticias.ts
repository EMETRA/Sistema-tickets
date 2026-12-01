'use client';
import { useEffect, useState, useCallback, useRef } from 'react';
import { fn_consultarApi } from '@/compartido/api/graphql/cliente';
import type { ElementoListaNoticia, EntradaFiltroNoticias } from "@/features/comunicacion/servicios/graphql/COM03/tipos";

export function useObtenerNoticias(filters?: EntradaFiltroNoticias) {
    const [v_datos, fn_asignarDatos] = useState<ElementoListaNoticia[]>([]);
    const [v_total, fn_asignarTotal] = useState(0);
    const [v_estaCargando, fn_asignarEstaCargando] = useState(true);
    const [v_error, fn_asignarError] = useState<Error | null>(null);
    const v_refSecuencia = useRef(0);
    const v_estado = filters?.estado || '', v_busqueda = filters?.busqueda || '';
    const v_pagina = filters?.page || 1, v_limite = filters?.limit || 20;
    const fn_obtenerDatos = useCallback(async () => {
        const v_actual = ++v_refSecuencia.current;
        fn_asignarEstaCargando(true); fn_asignarError(null);
        try {
            const v_parametros = new URLSearchParams({ page: String(v_pagina), limit: String(v_limite) });
            if (v_estado) v_parametros.set('estado', v_estado);
            if (v_busqueda) v_parametros.set('busqueda', v_busqueda);
            const v_respuesta = await fn_consultarApi<{ data: ElementoListaNoticia[]; total: number }>(`/api/COM03/noticias?${v_parametros}`);
            if (v_actual !== v_refSecuencia.current) return;
            fn_asignarDatos(v_respuesta.data || []); fn_asignarTotal(v_respuesta.total);
        } catch (err) {
            if (v_actual !== v_refSecuencia.current) return;
            fn_asignarError(err instanceof Error ? err : new Error(String(err))); fn_asignarDatos([]); fn_asignarTotal(0);
        } finally { if (v_actual === v_refSecuencia.current) fn_asignarEstaCargando(false); }
    }, [v_estado, v_busqueda, v_pagina, v_limite]);
    useEffect(() => {
        void fn_obtenerDatos();
        // Invalida la respuesta en curso al cambiar los filtros o desmontar.
        const v_secuencia = v_refSecuencia;
        return () => {
            v_secuencia.current++;
        };
    }, [fn_obtenerDatos]);
    return { data: v_datos, total: v_total, loading: v_estaCargando, error: v_error, refetch: fn_obtenerDatos };
}
