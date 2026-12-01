/**
 * Fechas escritas por la persona como dd/mm/aaaa y convertidas al formato de la API
 * (ISO 8601, p. ej. "2026-09-30T06:00:00.000Z").
 */

const YYYY_MM_DD = /^(\d{2})\/(\d{2})\/(\d{4})$/;
const DD_MM_YYYY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Guatemala está en UTC-6 todo el año (no tiene horario de verano). */
const ZONA_HORA_GUATEMALA = "America/Guatemala";
const MEDIANOCHE_GUATEMALA_UTC = "T06:00:00.000Z";

const fn_esAnioBisiesto = (year: number) => (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

const fn_obtenerDiasEnMes = (year: number, month: number) =>
    [31, fn_esAnioBisiesto(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];

/**
 * Máscara mientras se escribe: deja solo dígitos (máximo 8) y agrega las barras.
 * "21092026" → "21/09/2026"; "2109" → "21/09".
 */
export function fn_enmascararEntradaFecha(raw: string): string {
    const v_digitos = raw.replace(/\D/g, "").slice(0, 8);
    if (v_digitos.length <= 2) return v_digitos;
    if (v_digitos.length <= 4) return `${v_digitos.slice(0, 2)}/${v_digitos.slice(2)}`;
    return `${v_digitos.slice(0, 2)}/${v_digitos.slice(2, 4)}/${v_digitos.slice(4)}`;
}

/**
 * "21/09/2026" → "2026-09-21" si es una fecha que existe (p. ej. rechaza 31/02/2026).
 * Devuelve null si el formato no es dd/mm/aaaa o la fecha no es válida.
 */
export function fn_convertirDdmmyyyyAFechaIso(value: string): string | null {
    const v_coincidencia = YYYY_MM_DD.exec(value.trim());
    if (!v_coincidencia) return null;
    const [, v_dd, v_mm, v_yyyy] = v_coincidencia;
    const v_dia = Number(v_dd);
    const v_mes = Number(v_mm);
    const v_anio = Number(v_yyyy);
    if (v_anio < 1900 || v_mes < 1 || v_mes > 12 || v_dia < 1 || v_dia > fn_obtenerDiasEnMes(v_anio, v_mes)) {
        return null;
    }
    return `${v_yyyy}-${v_mm}-${v_dd}`;
}

/**
 * Valor que se envía a la API: 00:00 de ese día en hora de Guatemala, en ISO 8601.
 * "30/09/2026" → "2026-09-30T06:00:00.000Z". Devuelve null si la fecha no es válida.
 */
export function fn_convertirDdmmyyyyAHoraFechaApi(value: string): string | null {
    const v_fechaIso = fn_convertirDdmmyyyyAFechaIso(value);
    return v_fechaIso ? `${v_fechaIso}${MEDIANOCHE_GUATEMALA_UTC}` : null;
}

/**
 * Fecha que llega de la API ("2026-09-30" o ISO con hora) → "30/09/2026", en hora de Guatemala.
 * Devuelve "" si no hay fecha o no es válida.
 */
export function fn_convertirFechaApiADdmmyyyy(value: string | null | undefined): string {
    if (!value) return "";

    const v_soloFecha = DD_MM_YYYY.exec(value);
    if (v_soloFecha) {
        const [, v_yyyy, v_mm, v_dd] = v_soloFecha;
        return `${v_dd}/${v_mm}/${v_yyyy}`;
    }

    const v_fecha = new Date(value);
    if (Number.isNaN(v_fecha.getTime())) return "";
    const v_partes = new Intl.DateTimeFormat("es-GT", {
        timeZone: ZONA_HORA_GUATEMALA,
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    }).formatToParts(v_fecha);
    const fn_obtenerParte = (type: Intl.DateTimeFormatPartTypes) =>
        v_partes.find((p) => p.type === type)?.value ?? "";
    return `${fn_obtenerParte("day")}/${fn_obtenerParte("month")}/${fn_obtenerParte("year")}`;
}

/** Hoy en Guatemala como "YYYY-MM-DD" (para comparar con ddMmYyyyToIsoDate). */
export function fn_obtenerFechaIsoHoyGuatemala(now: Date = new Date()): string {
    const v_partes = new Intl.DateTimeFormat("en-CA", {
        timeZone: ZONA_HORA_GUATEMALA,
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    }).formatToParts(now);
    const fn_obtenerParte = (type: Intl.DateTimeFormatPartTypes) =>
        v_partes.find((p) => p.type === type)?.value ?? "";
    return `${fn_obtenerParte("year")}-${fn_obtenerParte("month")}-${fn_obtenerParte("day")}`;
}
