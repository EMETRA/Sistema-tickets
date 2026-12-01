import type { DatosContextoPlataforma } from "./types";
let v_actual: DatosContextoPlataforma | null = null;
export function fn_asignarEntornoPlataforma(value: DatosContextoPlataforma | null) {
    v_actual = value;
}
export function fn_obtenerEntornoPlataforma() {
    return v_actual;
}
