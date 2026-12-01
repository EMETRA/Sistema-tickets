/** Fecha y hora legibles en hora de Guatemala («25 nov 2026, 3:00 p. m.»); «aaaa-mm-dd» → «dd/mm/aaaa». */
export function fn_obtenerFechaVisualizacion(value: unknown) {
    if (!value) return "No disponible";
    const v_texto = String(value);
    if (/^\d{4}-\d\d-\d\d$/.test(v_texto)) return v_texto.split("-").reverse().join("/");
    const v_d = new Date(v_texto);
    return Number.isFinite(+v_d)
        ? new Intl.DateTimeFormat("es-GT", {
              timeZone: "America/Guatemala",
              dateStyle: "medium",
              timeStyle: "short",
          }).format(v_d)
        : v_texto;
}
