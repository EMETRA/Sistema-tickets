/** Soporte de APP REM: tipos y consultas de la bitácora (api-tickets `/platform/apprem-soporte`). */
export type ResultadoAppRem = "OK" | "RECHAZO" | "ERROR";
export type AgenteAppRem = {
    agente: string;
    usuario: string | null;
    idEmpleado: number | null;
    total: number;
    rechazos: number;
    errores: number;
    ultimaActividad: string;
    appVersion: string | null;
    dispositivo: string | null;
};
export type ListaAgentesAppRem = {
    items: AgenteAppRem[];
    offset: number;
    limite: number;
    hayMas: boolean;
};
export type EventoAppRem = {
    id: string;
    fecha: string;
    solicitud: string;
    origen: "API" | "APP";
    tipo: string;
    operacion: string;
    resultado: ResultadoAppRem;
    agente: string | null;
    usuario: string | null;
    idEmpleado: number | null;
    duracionMs: number | null;
    error: string | null;
    appVersion: string | null;
    dispositivo: string | null;
};
export type ListaEventosAppRem = {
    resumen: {
        total: number;
        ok: number;
        rechazos: number;
        errores: number;
        operaciones: { operacion: string; cantidad: number; fallos: number }[];
    };
    items: EventoAppRem[];
    offset: number;
    limite: number;
    hayMas: boolean;
};
export type DetalleEventoAppRem = Omit<EventoAppRem, "error"> & {
    ip: string | null;
    entrada: unknown;
    respuesta: unknown;
    error: string | null;
    detalle: string | null;
    relacionados: {
        id: string;
        origen: string;
        operacion: string;
        resultado: ResultadoAppRem;
        fecha: string;
    }[];
};
export type FiltrosAgentesAppRem = { q: string; conFallos: string; desde: string; hasta: string };
export type FiltrosEventosAppRem = {
    agente: string;
    resultado: string;
    operacion: string;
    origen: string;
    solicitud: string;
    texto: string;
    desde: string;
    hasta: string;
};
export const AGENTES_APPREM_VACIOS: FiltrosAgentesAppRem = { q: "", conFallos: "", desde: "", hasta: "" };
export const EVENTOS_APPREM_VACIOS: FiltrosEventosAppRem = {
    agente: "",
    resultado: "",
    operacion: "",
    origen: "",
    solicitud: "",
    texto: "",
    desde: "",
    hasta: "",
};
const ETIQUETAS_RESULTADO: Record<string, string> = {
    OK: "Correcto",
    RECHAZO: "Rechazado",
    ERROR: "Error",
    FALLOS: "Con fallo",
};
export const fn_obtenerEtiquetaResultadoAppRem = (valor: string) => ETIQUETAS_RESULTADO[valor] || valor;

function fn_validarFechas(v_parametros: URLSearchParams) {
    for (const v_clave of ["desde", "hasta"]) {
        const v_valor = v_parametros.get(v_clave);
        if (!v_valor) continue;
        const v_fecha = new Date(v_valor + "T00:00:00Z");
        if (
            !/^(19|20|21)\d{2}-\d{2}-\d{2}$/.test(v_valor) ||
            !Number.isFinite(v_fecha.getTime()) ||
            v_fecha.toISOString().slice(0, 10) !== v_valor
        )
            throw Error("Revisa las fechas de la consulta.");
    }
    if (
        v_parametros.has("desde") &&
        v_parametros.has("hasta") &&
        v_parametros.get("desde")! > v_parametros.get("hasta")!
    )
        throw Error("Desde debe ser anterior o igual a Hasta.");
}
function fn_obtenerParametros(filtros: Record<string, string>, offset: number) {
    if (!Number.isInteger(offset) || offset < 0 || offset > 1000000) throw Error("Página inválida.");
    const v_parametros = new URLSearchParams();
    for (const [v_clave, v_valor] of Object.entries(filtros)) {
        const v_texto = v_valor.trim();
        if (v_texto) v_parametros.set(v_clave, v_texto);
    }
    fn_validarFechas(v_parametros);
    v_parametros.set("offset", String(offset));
    return v_parametros;
}
export function fn_obtenerConsultaAgentesAppRem(filtros: FiltrosAgentesAppRem, offset = 0) {
    const v_parametros = fn_obtenerParametros(filtros, offset);
    if ((v_parametros.get("q") || "").length > 50) throw Error("La búsqueda admite hasta 50 caracteres.");
    return "/apprem-soporte/agentes?" + v_parametros;
}
export function fn_obtenerConsultaEventosAppRem(filtros: FiltrosEventosAppRem, offset = 0) {
    const v_parametros = fn_obtenerParametros(filtros, offset);
    const v_agente = v_parametros.get("agente");
    if (v_agente && !/^[0-9A-Za-z-]{1,20}$/.test(v_agente)) throw Error("Revisa la chapa del agente.");
    const v_operacion = v_parametros.get("operacion");
    if (v_operacion && !/^[A-Za-z][A-Za-z0-9_,]{0,199}$/.test(v_operacion))
        throw Error("La operación solo admite letras y números (por ejemplo payment).");
    const v_solicitud = v_parametros.get("solicitud");
    if (v_solicitud && !/^[0-9A-Za-z-]{1,64}$/.test(v_solicitud))
        throw Error("Revisa el identificador de la solicitud.");
    const v_texto = v_parametros.get("texto");
    if (v_texto && (v_texto.length < 3 || v_texto.length > 40))
        throw Error("El texto a buscar debe tener de 3 a 40 caracteres.");
    return "/apprem-soporte/eventos?" + v_parametros;
}
export function fn_obtenerRutaEventoAppRem(id: string) {
    if (!/^[1-9][0-9]{0,18}$/.test(id)) throw Error("Identificador de evento inválido.");
    return "/apprem-soporte/eventos/" + id;
}
/** JSON legible para mostrar lo que se intentó grabar o lo que respondió la API. */
export function fn_formatearJsonAppRem(valor: unknown): string {
    if (valor === null || valor === undefined) return "";
    if (typeof valor === "string") return valor;
    try {
        return JSON.stringify(valor, null, 2);
    } catch {
        return String(valor);
    }
}
