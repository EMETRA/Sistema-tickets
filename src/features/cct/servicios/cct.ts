import { z } from "zod";
import { MENSAJES } from "@/compartido/plataforma/formularios";
export type FilaCct = Record<string, string | null>;
export type PaginaCct = {
    items: FilaCct[];
    total: number;
    offset: number;
    hayMas: boolean;
    monto?: string;
    fuente?: string;
    empalmes?: FilaCct[];
    cuenta?: FilaCct[];
    expedientes?: FilaCct[];
    historialExpedientes?: FilaCct[];
    grupos?: PaginaCct[];
    limitaciones?: string[];
};
export type ArranqueCct = {
    enabled: boolean;
    acciones: Record<string, boolean>;
    operador: boolean;
    escrituras: boolean;
    numeracionLista: boolean;
    disponibilidad: Record<string, { habilitado: boolean; motivo: string | null }>;
};
export type CepoCct = {
    datos: FilaCct;
    version: string;
    vehiculo: FilaCct | null;
    vehiculoPendiente: boolean;
    tarifas: { DANIO: string; ROBO: string; regla: string };
};
export const FUENTES_CCT = {
    TRANSITO: "Tránsito",
    EMPRESA: "Empresa",
    INSTITUCIONES: "Instituciones",
    CEPO: "Cepos",
};
export const ESTADOS_CCT: Record<string, string> = {
    C: "Colocado",
    P: "Pago registrado",
    L: "Liberado",
    D: "Dañado",
    R: "Robado",
    A: "Anulado",
    N: "No aplica",
    S: "Suspendido",
    G: "Gestión",
    T: "Traslado",
};
export const ETIQUETAS_CCT: Record<string, string> = {
    SERIE: "Serie",
    CONDICION_PAGO: "Situación del pago",
    PAGO_RESUMEN: "Pagos registrados",
    REGISTRADO_SERVICIO: "Registro de servicio",
    REGISTRO_SERVICIO: "Número de registro",
    REGISTRO: "Número de registro",
    SERVICIO: "Servicio",
    TIPO_VEHICULO_NOMBRE: "Tipo de vehículo",
    MOTIVO_NOMBRE: "Motivo",
    EMPLEADO: "Código de empleado",
    PUESTO: "Código de puesto",
    PUESTO_FUNCIONAL: "Puesto funcional",
    REMISION: "Remisión",
    FECHA: "Fecha",
    MONTO: "Importe",
    CONDUCTOR: "Conductor",
    NOMBRE_NOTIFICA: "Persona notificada",
    VECINO_NOTIFICA: "Persona notificada",
    FECHA_NOTIFICA: "Notificada el",
    DIAS: "Días",
    LUGAR: "Lugar",
    OBSERVACIONES: "Observaciones",
    OBSERVACION: "Observación",
    TPLACA: "Tipo de placa",
    NPLACA: "Placa",
    TIPO_PLACA: "Tipo de placa",
    PLACA: "Placa",
    NOMBRE_PROPIETARIO: "Propietario",
    NOMBRE_ASOCIACION: "Asociación",
    CODIGO_PILOTO: "Código de piloto",
    LICENCIA: "Licencia",
    PNOMBRE: "Primer nombre",
    SNOMBRE: "Segundo nombre",
    TNOMBRE: "Tercer nombre",
    PAPELLIDO: "Primer apellido",
    SAPELLIDO: "Segundo apellido",
    TAPELLIDO: "Apellido de casada",
    CHAPA: "Chapa",
    NOMBRE: "Nombre",
    TIPO_AGENTE: "Tipo de agente",
    ESTATUS: "Estado",
    AVISO: "Aviso",
    CEPO_FISICO: "Cepo físico",
    VEHICULO: "Vehículo",
    NUMERO_VEHICULO: "Número de vehículo",
    TIPO_VEHICULO: "Tipo de vehículo",
    CRUCERO: "Crucero",
    AGENTE: "Chapa del agente",
    FECHA_DEPOSITO: "Pago registrado el",
    MOTIVO: "Motivo",
    DELEGACION: "Delegación",
    ORIGEN_PAGO: "Origen de pago",
    BOLETA: "Boleta de pago",
    HORA_LIBERACION: "Liberación",
    LIBERO: "Chapa que libera",
    USUARIO_GRABA: "Registró",
    USUARIO_LIBERA: "Liberó",
    MARCA: "Marca",
    COLOR: "Color",
    MODELO: "Modelo",
    MODELO_MOTOR: "Modelo",
    FECPAGO: "Fecha de pago",
    RECEPTOR: "Receptor",
    RECIBO: "Recibo",
    ARTICULO: "Artículo",
    NUMERAL: "Numeral",
    ESPECIFICACION: "Infracción",
};
export function fn_obtenerEtiquetaCct(key: string) {
    return (
        ETIQUETAS_CCT[key] ||
        key
            .toLowerCase()
            .replaceAll("_", " ")
            .replace(/^./, (s) => s.toUpperCase())
    );
}
export function fn_obtenerConsultaCct(data: Record<string, string>) {
    const v_p = new URLSearchParams();
    for (const [v_k, v_v] of Object.entries(data)) if (v_v !== "") v_p.set(v_k, v_v);
    return v_p.toString();
}
export function fn_obtenerCsvCct(rows: FilaCct[]) {
    const v_claves = [...new Set(rows.flatMap((r) => Object.keys(r)))],
        fn_obtenerCelda = (v: unknown) => {
            let v_s = String(v ?? "");
            if (/^[\s]*[=+@-]/.test(v_s)) v_s = "'" + v_s;
            return '"' + v_s.replaceAll('"', '""') + '"';
        };
    return (
        "\ufeff" +
        [v_claves.map(fn_obtenerEtiquetaCct), ...rows.map((r) => v_claves.map((k) => r[k]))]
            .map((r) => r.map(fn_obtenerCelda).join(","))
            .join("\r\n")
    );
}
export function fn_obtenerCctCivilAhora() {
    return new Date(Date.now() - 6 * 3600000).toISOString().slice(0, 16);
}

export type FiltrosReporteCepoCct = {
    desde: string;
    hasta: string;
    fechaBase: string;
    estado: string;
    tipoAgente: string;
    agente: string;
    tipoVehiculo?: string;
    motivo?: string;
};
export type ReporteCepoCct = PaginaCct & {
    filtros: FiltrosReporteCepoCct;
    resumen: {
        total: number;
        estados: Record<string, number>;
        distribucion?: FilaCct[];
    };
};
export const ETIQUETAS_FECHA_REPORTE_CCT: Record<string, string> = {
    COLOCACION: "Fecha de colocación",
    PAGO: "Fecha del pago registrado",
    LIBERACION: "Fecha de liberación",
};
export async function fn_obtenerBlobPdfCct(blob: Blob) {
    if (!blob.type.includes("application/pdf") || (await blob.slice(0, 5).text()) !== "%PDF-")
        throw new Error("No se recibió un PDF válido. Conserva los filtros y reintenta.");
    return blob;
}

/** Reglas de `cct/contract.ts` del API (id, civil, text) para los formularios de colocación. */
const ID_CCT = /^[1-9][0-9]{0,17}$/;
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/;
export const fn_obtenerIdCct = (label: string) =>
    z
        .string()
        .trim()
        .min(1, MENSAJES.requerido(label))
        .regex(ID_CCT, `«${label}» lleva solo números, sin ceros al inicio (hasta 18 dígitos).`);
export const fn_obtenerCctFecha = (label: string) =>
    z
        .string()
        .min(1, MENSAJES.requerido(label))
        .regex(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/, `Revisa «${label}».`)
        .refine((v) => Number(v.slice(0, 4)) >= 1900, `Revisa «${label}».`)
        .refine(
            (v) => v <= fn_obtenerCctCivilAhora(),
            `«${label}» no puede ser posterior a la hora actual de Guatemala.`,
        );
export const fn_obtenerCctTexto = (label: string, max: number) =>
    z
        .string()
        .max(max, MENSAJES.maximo(label, max))
        .refine((v) => !CONTROL.test(v), `«${label}» tiene caracteres no permitidos.`);
export const ESQUEMA_EDICION_CCT = z.object({
    crucero: fn_obtenerIdCct("Crucero"),
    tipoAgente: fn_obtenerIdCct("Tipo de agente"),
    agente: fn_obtenerIdCct("Chapa del agente"),
    delegacion: fn_obtenerIdCct("Delegación"),
    motivo: fn_obtenerIdCct("Motivo"),
    cepoFisico: fn_obtenerIdCct("Número de cepo físico"),
    fecha: fn_obtenerCctFecha("Fecha de colocación"),
    observaciones: fn_obtenerCctTexto("Observaciones", 300),
});
export type ValoresEdicionCct = z.infer<typeof ESQUEMA_EDICION_CCT>;
