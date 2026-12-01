/**
 * Hook para exportar reportes anulados a Excel
 *
 * Comportamiento:
 * - NO auto-fetch (patrón manual)
 * - Retorna función `exportar(input)` para llamar a demanda
 * - Maneja la descarga del archivo desde base64
 * - Retorna: { exportar, loading, error }
 *
 * Uso:
 * const { exportar, loading, error } = useGetReporteAnuladosExcel();
 * 
 * const handleExport = async () => {
 *   await exportar({
 *     fechaInicio: "2026-05-01",
 *     fechaFin: "2026-05-29",
 *     tipoReporte: "RECIBOS_PAGO"
 *   });
 * };
 * 
 * <button onClick={handleExport} disabled={loading}>
 *   {loading ? 'Exportando...' : 'Descargar Excel'}
 * </button>
 * {error && <p style={{ color: 'red' }}>{error.message}</p>}
 */

'use client';

import { fn_consultarApi } from '@/compartido/api/graphql/cliente';
import { useCallback, useState } from 'react';
import { fn_descargarArchivoBase64 } from '@/compartido/utilidades/descargarArchivoBase64';
import type { EntradaReporteAnulados, ExportacionReporteAnuladosExcel } from "@/features/financiero/servicios/graphql/MOD08/tipos";

interface RetornoObtenerReporteAnuladosExcel {
  exportar: (input: EntradaReporteAnulados) => Promise<boolean>;
  loading: boolean;
  error: Error | null;
}

export function useObtenerReporteAnuladosExcel(): RetornoObtenerReporteAnuladosExcel {
    const [v_estaCargando, fn_asignarEstaCargando] = useState(false);
    const [v_error, fn_asignarError] = useState<Error | null>(null);

    const fn_exportar = useCallback(
        async (input: EntradaReporteAnulados) => {
            fn_asignarEstaCargando(true);
            fn_asignarError(null);

            try {
                const v_parametros = new URLSearchParams();
                v_parametros.set('fechaInicio', input.fechaInicio);
                v_parametros.set('fechaFin', input.fechaFin);
                v_parametros.set('tipoReporte', input.tipoReporte);

                const v_resultado = await fn_consultarApi<{ data: ExportacionReporteAnuladosExcel }>(`/api/MOD08/reporteAnuladosExcel?${v_parametros.toString()}`);
                const v_datosExportacion = v_resultado.data;

                if (!v_datosExportacion?.contentBase64 || !v_datosExportacion?.filename || !v_datosExportacion?.mimeType) {
                    throw new Error('La respuesta del servidor no contiene datos válidos para la exportación.');
                }

                fn_descargarArchivoBase64(v_datosExportacion.contentBase64, v_datosExportacion.filename, v_datosExportacion.mimeType);
                return true;
            } catch (err) {
                const v_error = err instanceof Error ? err : new Error('Error desconocido');
                fn_asignarError(v_error);
                return false;
            } finally {
                fn_asignarEstaCargando(false);
            }
        },
        [],
    );

    return {
        exportar: fn_exportar,
        loading: v_estaCargando,
        error: v_error,
    };
}
