import { fn_obtenerDiaGuatemala } from "@/compartido/plataforma/fechas";
import type { RegistroPlataforma } from "@/compartido/plataforma/tipos";

/** Días entre hoy (Guatemala) y una fecha AAAA-MM-DD o ISO. Negativo = pasado. */
export function fn_obtenerDiasDesdeHoy(value: unknown) {
    const v_texto = String(value || "");
    const v_dia = /^\d{4}-\d{2}-\d{2}$/.test(v_texto)
        ? v_texto
        : v_texto
          ? fn_obtenerDiaGuatemala(new Date(v_texto))
          : "";
    if (!v_dia) return null;
    const v_diferencia =
        Date.parse(v_dia + "T12:00:00Z") - Date.parse(fn_obtenerDiaGuatemala() + "T12:00:00Z");
    return Math.round(v_diferencia / 86400000);
}

export function fn_obtenerDiasRelativos(days: number | null) {
    if (days === null) return "Sin fecha";
    if (days === 0) return "Hoy";
    if (days === 1) return "Mañana";
    if (days === -1) return "Ayer";
    return days > 0 ? `En ${days} días` : `Hace ${-days} días`;
}

/** Último mantenimiento de cada activo: su próxima revisión es la que cuenta. */
export function fn_obtenerUltimoPorActivo(rows: RegistroPlataforma[]) {
    const v_ultimo = new Map<string, RegistroPlataforma>();
    for (const v_fila of rows) {
        const v_clave = String(v_fila.datos.activoId || v_fila.id);
        const v_actual = v_ultimo.get(v_clave);
        if (!v_actual || String(v_fila.datos.fecha) > String(v_actual.datos.fecha))
            v_ultimo.set(v_clave, v_fila);
    }
    return [...v_ultimo.values()];
}
