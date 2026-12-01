export type UsuarioVivi = {
    id: string;
    nombres: string;
    apellidos: string;
    correo: string;
    telefono: string;
    activo: boolean;
    registradoEn: string;
    avisos: number;
    reportes: number;
};
export type DetalleUsuarioVivi = UsuarioVivi & {
    dpi: string | null;
    nit: string | null;
    fechaNacimiento: string | null;
    sexo: string | null;
    etnia: string | null;
    pais: string | null;
    departamento: number | null;
    municipio: number | null;
    zona: number | null;
    direccion: string | null;
    tipoPlacaDeclarada: string | null;
    placaDeclarada: string | null;
};
export type ActividadVivi = {
    id: string;
    tipo: "AVISO" | "REPORTE";
    usuarioId: string | null;
    usuario: string | null;
    codigoCaso: string | null;
    usoPlaca: string | null;
    placa: string | null;
    motivo: string;
    estado: string;
    registradoEn: string;
    fechaEvento: string | null;
};
export type ReporteUsuariosVivi = {
    resumen: {
        total: number;
        activos: number;
        inactivos: number;
        conActividad: number;
        sinActividad: number;
    };
    items: UsuarioVivi[];
    offset: number;
    limite: number;
    hayMas: boolean;
};
export type ReporteActividadVivi = {
    resumen: {
        total: number;
        avisos: number;
        reportes: number;
        estados: { tipo: string; estado: string; cantidad: number }[];
    };
    items: ActividadVivi[];
    offset: number;
    limite: number;
    hayMas: boolean;
};
export type FiltrosUsuariosVivi = {
    q: string;
    estado: string;
    actividad: string;
    desde: string;
    hasta: string;
};
export type FiltrosActividadVivi = {
    usuarioId: string;
    tipo: string;
    estado: string;
    desde: string;
    hasta: string;
};
export const USUARIOS_VIVI_VACIOS: FiltrosUsuariosVivi = {
    q: "",
    estado: "",
    actividad: "",
    desde: "",
    hasta: "",
};
export const ACTIVIDAD_VIVI_VACIA: FiltrosActividadVivi = {
    usuarioId: "",
    tipo: "",
    estado: "",
    desde: "",
    hasta: "",
};
export const ESTADOS_AVISO_VIVI = [
    "REGISTRADA",
    "PENDIENTE_CORREO",
    "NOTIFICADA",
    "DEFENSA_WEB",
    "EN_JUZGADO",
    "REMISION_EMITIDA",
    "ARCHIVADA",
];
export const ESTADOS_REPORTE_VIVI = ["PUBLICADO", "NO_PUBLICADO"];
const ETIQUETAS_ESTADO: Record<string, string> = {
    REGISTRADA: "Registrado",
    PENDIENTE_CORREO: "Pendiente de correo",
    NOTIFICADA: "Notificado",
    DEFENSA_WEB: "Defensa presentada",
    EN_JUZGADO: "En juzgado",
    REMISION_EMITIDA: "Remisión emitida",
    ARCHIVADA: "Archivado",
    PUBLICADO: "Publicado",
    NO_PUBLICADO: "No publicado",
};
export const fn_obtenerEtiquetaEstadoVivi = (state: string) => ETIQUETAS_ESTADO[state] || state;
export function fn_obtenerConsultaReporteVivi(
    kind: "users" | "activity",
    filters: FiltrosUsuariosVivi | FiltrosActividadVivi,
    offset = 0,
) {
    if (!Number.isInteger(offset) || offset < 0 || offset > 1000000) throw Error("Página inválida.");
    const v_parametros = new URLSearchParams();
    for (const [v_clave, v_valor] of Object.entries(filters)) {
        const v_texto = v_valor.trim();
        if (v_texto) v_parametros.set(v_clave, v_texto);
    }
    for (const v_clave of ["desde", "hasta"]) {
        const v_valor = v_parametros.get(v_clave);
        if (!v_valor) continue;
        const v_fecha = new Date(v_valor + "T00:00:00Z");
        if (
            !/^(19|20|21)\d{2}-\d{2}-\d{2}$/.test(v_valor) ||
            !Number.isFinite(v_fecha.getTime()) ||
            v_fecha.toISOString().slice(0, 10) !== v_valor
        )
            throw Error("Revisa las fechas del reporte.");
    }
    if (
        v_parametros.has("desde") &&
        v_parametros.has("hasta") &&
        v_parametros.get("desde")! > v_parametros.get("hasta")!
    )
        throw Error("Desde debe ser anterior o igual a Hasta.");
    if ((v_parametros.get("q") || "").length > 100) throw Error("La búsqueda admite hasta 100 caracteres.");
    if (v_parametros.has("usuarioId") && !/^[1-9][0-9]{0,18}$/.test(v_parametros.get("usuarioId")!))
        throw Error("El ID de usuario VIVI debe ser un número positivo.");
    v_parametros.set("offset", String(offset));
    return "/vivi-reports/" + kind + "?" + v_parametros;
}
export function fn_obtenerCsvReporteVivi(
    report: ReporteUsuariosVivi | ReporteActividadVivi,
    kind: "users" | "activity",
) {
    const fn_obtenerCelda = (value: unknown) => {
        const v_texto = String(value ?? "");
        const v_seguro = /^[\s\u0000-\u001f\u200b-\u200f]*[=+@-]/.test(v_texto) ? "'" + v_texto : v_texto;
        return '"' + v_seguro.replaceAll('"', '""') + '"';
    };
    const v_filas: unknown[][] =
        kind === "users"
            ? [
                  [
                      "Usuario VIVI ID",
                      "Nombres",
                      "Apellidos",
                      "Correo",
                      "Teléfono",
                      "Cuenta",
                      "Inscripción UTC",
                      "Avisos",
                      "Reportes",
                  ],
                  ...(report as ReporteUsuariosVivi).items.map((u) => [
                      u.id,
                      u.nombres,
                      u.apellidos,
                      u.correo,
                      u.telefono,
                      u.activo ? "Activa" : "Inactiva",
                      u.registradoEn,
                      u.avisos,
                      u.reportes,
                  ]),
              ]
            : [
                  [
                      "Tipo",
                      "ID",
                      "Usuario VIVI ID",
                      "Usuario",
                      "Caso",
                      "Uso de placa",
                      "Placa",
                      "Motivo",
                      "Estado",
                      "Registro UTC",
                  ],
                  ...(report as ReporteActividadVivi).items.map((e) => [
                      e.tipo,
                      e.id,
                      e.usuarioId,
                      e.usuario,
                      e.codigoCaso,
                      e.usoPlaca,
                      e.placa,
                      e.motivo,
                      fn_obtenerEtiquetaEstadoVivi(e.estado),
                      e.registradoEn,
                  ]),
              ];
    return "\ufeff" + v_filas.map((row) => row.map(fn_obtenerCelda).join(";")).join("\r\n") + "\r\n";
}
