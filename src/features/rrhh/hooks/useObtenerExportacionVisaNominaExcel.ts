'use client';

import { useCallback, useState } from 'react';
import { fn_consultarApi } from '@/compartido/api/graphql/cliente';
import { fn_descargarArchivoBase64 } from '@/compartido/utilidades/descargarArchivoBase64';
import type { ExportacionVisaNominaExcel } from "@/features/rrhh/servicios/graphql/MOD04/tipos";

interface FiltrosExportacionVisaNomina {
  empresa: string;
  tipoNomina: string;
  maestroNomina: string;
  tipoPago: string;
  unidadPresupuestaria: string;
}

interface RetornoObtenerExportacionVisaNominaExcel {
  loading: boolean;
  error: Error | null;
  exportar: (filters: FiltrosExportacionVisaNomina) => Promise<ExportacionVisaNominaExcel | null>;
}

export function useObtenerExportacionVisaNominaExcel(): RetornoObtenerExportacionVisaNominaExcel {
    const [v_estaCargando, fn_asignarEstaCargando] = useState(false);
    const [v_error, fn_asignarError] = useState<Error | null>(null);

    const fn_exportar = useCallback(async (filters: FiltrosExportacionVisaNomina): Promise<ExportacionVisaNominaExcel | null> => {
        fn_asignarEstaCargando(true);
        fn_asignarError(null);

        try {
            const v_parametros = new URLSearchParams();
            v_parametros.set('empresa', filters.empresa);
            v_parametros.set('tipoNomina', filters.tipoNomina);
            v_parametros.set('maestroNomina', filters.maestroNomina);
            v_parametros.set('tipoPago', filters.tipoPago);
            v_parametros.set('unidadPresupuestaria', filters.unidadPresupuestaria);

            const v_respuesta = await fn_consultarApi<{ data: ExportacionVisaNominaExcel }>(
                `/api/MOD04/visaNominaExportExcel?${v_parametros.toString()}`,
            );

            const v_datosExportacion = v_respuesta.data;

            if (!v_datosExportacion?.contentBase64 || !v_datosExportacion.filename || !v_datosExportacion.mimeType) {
                throw new Error('La respuesta del servidor no contiene los datos necesarios para descargar el archivo.');
            }

            if (v_datosExportacion.totalEmpleados > 0) fn_descargarArchivoBase64(v_datosExportacion.contentBase64, v_datosExportacion.filename, v_datosExportacion.mimeType);
            return v_datosExportacion;
        } catch (err) {
            const v_valorError = err instanceof Error ? err : new Error(String(err));
            fn_asignarError(v_valorError);
            return null;
        } finally {
            fn_asignarEstaCargando(false);
        }
    }, []);

    return {
        loading: v_estaCargando,
        error: v_error,
        exportar: fn_exportar,
    };
}
