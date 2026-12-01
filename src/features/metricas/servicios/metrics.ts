export type SeleccionMetricas = { from: string; to: string; team: string };
function fn_obtenerDia(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw Error("Selecciona fechas válidas.");
    const v_fecha = new Date(value + "T00:00:00Z");
    if (!Number.isFinite(+v_fecha) || v_fecha.toISOString().slice(0, 10) !== value)
        throw Error("Selecciona fechas válidas.");
    return v_fecha;
}
export function fn_obtenerConsultaMetricas(selection: SeleccionMetricas, offset = 0) {
    const v_inicio = fn_obtenerDia(selection.from),
        v_fin = fn_obtenerDia(selection.to);
    if (+v_fin < +v_inicio) throw Error("La fecha Hasta debe ser igual o posterior a Desde.");
    if (+v_fin - +v_inicio >= 366 * 86400000) throw Error("Consulta un periodo de hasta 366 días.");
    if (!Number.isSafeInteger(offset) || offset < 0) throw Error("Página inválida.");
    v_fin.setUTCDate(v_fin.getUTCDate() + 1);
    const v_consulta = new URLSearchParams({
        desde: new Date(selection.from + "T00:00:00-06:00").toISOString(),
        hasta: new Date(v_fin.toISOString().slice(0, 10) + "T00:00:00-06:00").toISOString(),
        offset: String(offset),
    });
    if (selection.team) v_consulta.set("equipoId", selection.team);
    return "/metrics?" + v_consulta;
}
const ETIQUETAS: Record<string, string> = {
    VEHICULO_SAT_CONSULTADO: "Consulta de vehículo SAT",
    REPORTE_VISA_NOMINA_GENERADO: "Reporte de visa nómina generado",
    REPORTE_RRHH_GENERADO: "Reporte de RRHH generado",
    REPORTE_RRHH_CONSULTADO: "Reporte de RRHH consultado",
    REPORTE_ANULADOS_GENERADO: "Reporte de anulados generado",
    REPORTE_ANULADOS_CONSULTADO: "Reporte de anulados consultado",
    REPORTE_SEMANAL_GENERADO: "Reporte semanal generado",
    REPORTE_SEMANAL_GUARDADO: "Reporte semanal guardado",
    FUNCIONES_CORPORATIVAS_CONSULTADAS: "Consulta de funciones corporativas",
    FUNCIONES_CORPORATIVAS_GUARDADAS: "Funciones corporativas guardadas",
    FUNCIONES_CORPORATIVAS_COPIADAS: "Funciones corporativas copiadas",
};
export const fn_obtenerOperacionMetrica = (code: string) => ETIQUETAS[code] || code.replaceAll("_", " ");
