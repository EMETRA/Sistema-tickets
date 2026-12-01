'use client';

import { useCallback, useState } from 'react';
import { fn_obtenerClienteSolicitudGraphql } from '@/compartido/api/graphql/cliente';
import type {
    EntradaConsultaVehiculoMuni,
    RespuestaConsultaVehiculoMuni,
    VehiculoMuni,
} from '@/features/vehiculos/servicios/graphql/tipos';
import { CONSULTA_VEHICULO_MUNI } from '../servicios/graphql/consultaVehiculoMuni';

export function useConsultaVehiculoMuni() {
    const [v_estaCargando, fn_asignarEstaCargando] = useState(false);
    const [v_error, fn_asignarError] = useState<Error | null>(null);

    const fn_consultarVehiculo = useCallback(
        async (input: EntradaConsultaVehiculoMuni): Promise<VehiculoMuni> => {
            fn_asignarEstaCargando(true);
            fn_asignarError(null);

            try {
                const v_resultado = await fn_obtenerClienteSolicitudGraphql<RespuestaConsultaVehiculoMuni>(
                    CONSULTA_VEHICULO_MUNI,
                    { variables: { input } }
                );
                fn_asignarEstaCargando(false);
                return v_resultado.consultaVehiculoMuni;
            } catch (err) {
                const v_error = err instanceof Error ? err : new Error(String(err));
                fn_asignarError(v_error);
                fn_asignarEstaCargando(false);
                throw v_error;
            }
        },
        []
    );

    return { consultarVehiculo: fn_consultarVehiculo, loading: v_estaCargando, error: v_error };
}
