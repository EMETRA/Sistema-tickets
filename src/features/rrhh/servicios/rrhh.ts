export type CampoRrhh = {
    codigo: string;
    etiqueta: string;
    grupo: string;
    tipo: "texto" | "numero" | "fecha" | "archivo" | "coleccion";
    maximo: number;
    permiteNulo: boolean;
    editable: boolean;
};
export type SeleccionRrhh = {
    codigo: string;
    modo: "EDITAR" | "CONFIRMAR";
    obligatorio: boolean;
};
export type RespuestaRrhh = {
    valor?: string | null;
    confirmacion?: "CORRECTO" | "CORREGIR";
    observacion?: string;
};
export type CampanaRrhh = {
    id: string;
    nombre: string;
    descripcion: string;
    modo: "CON_REVISION" | "AL_ENVIAR";
    inicio: string;
    fin: string;
    ventana: "ABIERTA" | "PROGRAMADA" | "CERRADA";
    campos: SeleccionRrhh[];
    version: number;
};
export type AvisoRrhh = Omit<CampanaRrhh, "campos"> & {
    estado: string;
    pendiente: boolean;
};
export type PerfilRrhh = {
    vinculado: boolean;
    motivo: string | null;
    mensaje: string | null;
    empresa: number | null;
    empleado: number | null;
    campos: CampoRrhh[];
    datos: Record<string, string | null>;
    huella: string | null;
    campanas: AvisoRrhh[];
    habilitado: boolean;
};
export type EntregaRrhh = {
    id: string;
    revision: number;
    empresa: number;
    empleado: number;
    original: Record<string, string | null>;
    respuestas: Record<string, RespuestaRrhh>;
    observacion: string;
    revisiones: {
        decision: string;
        observacion: string;
        actorId: number;
        actor: string;
        fecha: string;
    }[];
    enviadoEn: string;
    aplicadoEn: string | null;
    revisadoEn: string | null;
    revisadoPor: number | null;
};
export type PropioRrhh = {
    campana: CampanaRrhh;
    estado: string;
    version: number;
    perfil: PerfilRrhh;
    entrega: EntregaRrhh | null;
};
export function fn_obtenerBorradorRrhh(
    data: PropioRrhh,
    prior: Record<string, RespuestaRrhh> = {},
): Record<string, RespuestaRrhh> {
    const v_devuelto = data.estado === "DEVUELTA" ? data.entrega?.respuestas : null;
    return Object.fromEntries(
        data.campana.campos.map((field) => {
            const v_local = prior[field.codigo];
            const v_anterior = v_devuelto?.[field.codigo];
            if (field.modo === "CONFIRMAR")
                return [
                    field.codigo,
                    {
                        observacion: v_local?.observacion ?? v_anterior?.observacion ?? "",
                    },
                ];
            const v_fuente =
                v_local && Object.hasOwn(v_local, "valor")
                    ? v_local
                    : v_anterior && Object.hasOwn(v_anterior, "valor")
                      ? v_anterior
                      : { valor: data.perfil.datos[field.codigo] };
            return [field.codigo, { valor: v_fuente.valor ?? "" }];
        }),
    );
}
export type RevisionRrhh = {
    contacto?: { telefono: string | null; correo: string | null } | null;
    campana: CampanaRrhh;
    estado: string;
    version: number;
    usuarioId: number;
    nombre: string;
    entrega: EntregaRrhh | null;
    campos: CampoRrhh[];
};
export type ReporteRrhh = {
    campana: CampanaRrhh;
    resumen: {
        total: number;
        enviadas: number;
        porcentaje: number;
        aplicadas: number;
        revisadas: number;
        contacto: number;
        devueltas: number;
        pendientes: number;
    };
    items: {
        usuarioId: number;
        nombre: string;
        empresa: number | null;
        empleado: number | null;
        estado: string;
        version: number;
        revision: number;
        enviadoEn: string | null;
    }[];
    offset: number;
    hayMas: boolean;
};
export const ESTADOS_RRHH: Record<string, string> = {
    PENDIENTE: "Pendiente de envío",
    DEVUELTA: "Correcciones solicitadas",
    ENVIADA: "Pendiente de aprobación",
    APLICADA: "Aplicada al enviar",
    CONTACTO: "RRHH debe contactar",
    REVISADA: "Revisada por RRHH",
    ANTERIOR: "Envío anterior",
};
export const fn_obtenerFechaRrhh = (value: string | null) =>
    value
        ? new Intl.DateTimeFormat("es-GT", {
              timeZone: "America/Guatemala",
              dateStyle: "medium",
              timeStyle: "short",
          }).format(new Date(value))
        : "Sin fecha";
export function fn_obtenerIsoLocalRrhh(value: string) {
    if (
        !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(value) ||
        !Number.isFinite(Date.parse(value + "-06:00")) ||
        new Date(value.slice(0, 10) + "T00:00:00Z").toISOString().slice(0, 10) !== value.slice(0, 10)
    )
        throw Error("Revisa la fecha y hora de Guatemala.");
    return new Date(value + "-06:00").toISOString();
}
export function fn_obtenerEntradaLocalRrhh(date: Date) {
    return new Date(date.getTime() - 6 * 3600000).toISOString().slice(0, 16);
}
export function fn_obtenerVencimientoRrhh(start: Date, period: string) {
    const v_resultado = new Date(start.getTime() - (period === "mes" ? 6 * 3600000 : 0));
    if (period === "mes") {
        const v_dia = v_resultado.getUTCDate();
        v_resultado.setUTCDate(1);
        v_resultado.setUTCMonth(v_resultado.getUTCMonth() + 1);
        const v_ultimo = new Date(
            Date.UTC(v_resultado.getUTCFullYear(), v_resultado.getUTCMonth() + 1, 0),
        ).getUTCDate();
        v_resultado.setUTCDate(Math.min(v_dia, v_ultimo));
    } else {
        if (!["1", "3", "7"].includes(period)) throw Error("Periodo inválido.");
        v_resultado.setUTCDate(v_resultado.getUTCDate() + Number(period));
    }
    return period === "mes" ? new Date(v_resultado.getTime() + 6 * 3600000) : v_resultado;
}
