const MESES = [
    "enero",
    "febrero",
    "marzo",
    "abril",
    "mayo",
    "junio",
    "julio",
    "agosto",
    "septiembre",
    "octubre",
    "noviembre",
    "diciembre",
];

/**
 * "2026-09-21" → "21 de septiembre del 2026".
 * Lee la fecha como texto para no desfasarla por zona horaria. Devuelve null si el formato no es válido.
 */
export function fn_formatearFechaLarga(isoDate: string): string | null {
    const v_coincidencia = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
    if (!v_coincidencia) return null;
    const [, v_anio, v_mes, v_dia] = v_coincidencia;
    return `${Number(v_dia)} de ${MESES[Number(v_mes) - 1]} del ${v_anio}`;
}
