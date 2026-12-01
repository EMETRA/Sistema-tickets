'use client';

import { useCallback, useState } from 'react';
import { fn_consultarApi } from '@/compartido/api/graphql/cliente';
import { fn_descargarArchivoBase64 } from '@/compartido/utilidades/descargarArchivoBase64';
import type { ExportacionReporteRhExcel } from "@/features/rrhh/servicios/graphql/MOD05/tipos";

interface FiltrosExportacion {
  estatus: string;
  fechaIngresoDesde?: string;
  fechaIngresoHasta?: string;
  campos: string[];
}

interface RetornoObtenerExportacionReporteRhExcel {
  loading: boolean;
  error: Error | null;
  exportar: (filters: FiltrosExportacion) => Promise<ExportacionReporteRhExcel | null>;
}

export function useObtenerExportacionReporteRhExcel(): RetornoObtenerExportacionReporteRhExcel {
    const [v_estaCargando, fn_asignarEstaCargando] = useState(false);
    const [v_error, fn_asignarError] = useState<Error | null>(null);

    const fn_exportar = useCallback(async (filters: FiltrosExportacion): Promise<ExportacionReporteRhExcel | null> => {
        fn_asignarEstaCargando(true);
        fn_asignarError(null);

        try {
            const v_parametros = new URLSearchParams();
            v_parametros.set('estatus', filters.estatus);

            if (filters.fechaIngresoDesde) {
                v_parametros.set('fechaIngresoDesde', filters.fechaIngresoDesde);
            }

            if (filters.fechaIngresoHasta) {
                v_parametros.set('fechaIngresoHasta', filters.fechaIngresoHasta);
            }

            filters.campos.forEach((campo) => v_parametros.append('campos', campo));

            const v_respuesta = await fn_consultarApi<{ data: ExportacionReporteRhExcel }>(
                `/api/MOD05/reporteRhExportExcel?${v_parametros.toString()}`,
            );

            const v_datosExportacion = v_respuesta.data;

            if (!v_datosExportacion?.contentBase64 || !v_datosExportacion.filename || !v_datosExportacion.mimeType) {
                throw new Error('La respuesta del servidor no contiene datos de exportación válidos.');
            }

            fn_descargarArchivoBase64(v_datosExportacion.contentBase64, v_datosExportacion.filename, v_datosExportacion.mimeType);
            return v_datosExportacion;
        } catch (err) {
            const v_error = err instanceof Error ? err : new Error(String(err));
            fn_asignarError(v_error);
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
