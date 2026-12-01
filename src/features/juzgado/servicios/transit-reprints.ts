export type ReglaTransito = {
    regla: string;
    articulo: string;
    numeral: string;
    descripcion: string;
    monto: number;
    descuento1: number;
    descuento2: number;
    total1: number;
    total2: number;
};
export type BoletaTransito = {
    ciudad: 1;
    serie: "N";
    numero: string;
    fecha: string;
    tipoPlaca: string;
    placa: string;
    marca: string;
    color: string;
    modelo: string;
    chasis: string;
    vin: string;
    nombres: string;
    apellidos: string;
    tipoLicencia: string;
    licencia: string;
    lugar: string;
    observaciones: string;
    chapa: string;
    agente: string;
    saldoActual: number | null;
    reglas: ReglaTransito[];
    montoOriginal: number;
    fechaDescuento1: string;
    fechaDescuento2: string;
    consultaUrl: string;
};
export function fn_obtenerNumeroBoletaTransito(value: string): string {
    const v_coincidencia = /^(?:N[\s-]*)?([1-9]\d{0,14})$/i.exec(value.trim());
    if (!v_coincidencia) throw Error("Ingresa el número de una boleta serie N, por ejemplo N-1234567.");
    return v_coincidencia[1];
}
export function fn_obtenerRutaBoletaTransito(value: string, pdf = false) {
    return "/transit-reprints/N/" + fn_obtenerNumeroBoletaTransito(value) + (pdf ? "/pdf" : "");
}
export function fn_esBoletaTransitoValida(value: unknown): value is BoletaTransito {
    if (!value || typeof value !== "object") return false;
    const v_d = value as BoletaTransito;
    const v_textos = [
        "numero",
        "fecha",
        "tipoPlaca",
        "placa",
        "marca",
        "color",
        "modelo",
        "chasis",
        "vin",
        "nombres",
        "apellidos",
        "tipoLicencia",
        "licencia",
        "lugar",
        "observaciones",
        "chapa",
        "agente",
        "fechaDescuento1",
        "fechaDescuento2",
        "consultaUrl",
    ] as const;
    return (
        v_d.ciudad === 1 &&
        v_d.serie === "N" &&
        v_textos.every((key) => typeof v_d[key] === "string") &&
        /^[1-9]\d{0,14}$/.test(v_d.numero) &&
        (v_d.saldoActual === null ||
            (typeof v_d.saldoActual === "number" && Number.isFinite(v_d.saldoActual))) &&
        typeof v_d.montoOriginal === "number" &&
        Number.isFinite(v_d.montoOriginal) &&
        v_d.montoOriginal >= 0 &&
        Array.isArray(v_d.reglas) &&
        v_d.reglas.length > 0 &&
        v_d.reglas.every(
            (r) =>
                r &&
                ["regla", "articulo", "numeral", "descripcion"].every(
                    (key) => typeof r[key as keyof ReglaTransito] === "string",
                ) &&
                ["monto", "descuento1", "descuento2", "total1", "total2"].every(
                    (key) =>
                        typeof r[key as keyof ReglaTransito] === "number" &&
                        Number.isFinite(r[key as keyof ReglaTransito]) &&
                        Number(r[key as keyof ReglaTransito]) >= 0,
                ),
        )
    );
}
