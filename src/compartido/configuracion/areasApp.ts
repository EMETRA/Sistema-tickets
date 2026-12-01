/**
 * Presentación de las áreas institucionales en el panel: nombre corto y un
 * acento propio para reconocerlas de un vistazo (siempre junto a su nombre).
 */
export function fn_obtenerNombreArea(title: string) {
    return title.replace(/^aplicaciones\s+(de\s+(la\s+|los\s+|las\s+)?)?/i, "") || title;
}

const ACENTOS: Record<string, string> = {
    informatica: "#4361ee",
    rrhh: "#c2541a",
    recaudacion: "#0f7a6c",
    financiero: "#2f7d32",
    juridico: "#7048c8",
    juzgado: "#a3324f",
    comunicacion: "#0b6fa8",
};

export function fn_obtenerAcentoArea(id: string) {
    return ACENTOS[id] || "#4361ee";
}
