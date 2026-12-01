import type { DetalleJuzgado, EvidenciaJuzgado } from "./juzgado";
export function fn_obtenerEstadoCasoJuzgado(estado: string): string {
    const v_estados: Record<string, string> = {
        REGISTRADA: "Registrada",
        PENDIENTE_CORREO: "Pendiente de correo",
        NOTIFICADA: "Notificada",
        DEFENSA_WEB: "Defensa presentada",
        EN_JUZGADO: "En juzgado",
        REMISION_EMITIDA: "Remisión emitida",
        ARCHIVADA: "Archivada",
    };
    return v_estados[estado] || estado.replaceAll("_", " ");
}
function fn_obtenerFechaGuatemala(value: string) {
    const v_fecha = new Date(value);
    return /T.*Z$/.test(value) && Number.isFinite(v_fecha.getTime())
        ? new Intl.DateTimeFormat("es-GT", {
              timeZone: "America/Guatemala",
              dateStyle: "short",
              timeStyle: "short",
          }).format(v_fecha)
        : value;
}
export function fn_mapearCasoJuzgado(detalle: DetalleJuzgado) {
    const { caso: v_caso, expediente: v_expediente } = detalle;
    const fn_obtenerArchivo = (e: EvidenciaJuzgado) => ({
        id: e.id,
        name: `Evidencia ${e.id}`,
        sourceUrl: "",
        size: e.tamanoBytes,
        mime: e.mime,
    });
    const v_documento = v_expediente?.documentos
        .filter((d) => d.tipoDocumento === "RESOLUCION")
        .sort((a, b) => Number(b.numeroVersion) - Number(a.numeroVersion))[0];
    return {
        caseNumber: detalle.codigoCaso,
        status: detalle.estadoCaso,
        caseDate: fn_obtenerFechaGuatemala(v_caso.registradaEn),
        place: v_expediente?.nombreJuzgado || "Sin recepción presencial",
        title: `Regla ${v_caso.regla}`,
        placa: `${v_caso.usoPlaca}-${v_caso.placa}`,
        tags: [
            { id: "caso", nombre: detalle.estadoCaso },
            ...(v_expediente ? [{ id: "expediente", nombre: v_expediente.estado }] : []),
        ],
        denuncia: {
            descripción: v_caso.observaciones || "Sin observaciones registradas",
            evidencias: v_caso.evidenciasDenuncia
                .filter((e) => e.estado === "DISPONIBLE")
                .map(fn_obtenerArchivo),
        },
        defensa: v_caso.defensa
            ? {
                  ...v_caso.defensa,
                  evidencias: v_caso.defensa.evidencias
                      .filter((e) => e.estado === "DISPONIBLE")
                      .map(fn_obtenerArchivo),
              }
            : null,
        logs:
            v_expediente?.gestiones.map((g) => ({
                userName: `Actor ${g.idActor}`,
                email: "No disponible",
                action: g.tipoGestion,
                date: fn_obtenerFechaGuatemala(g.ocurridaEn),
                note: g.observacion || "—",
            })) || [],
        resolucion: v_expediente?.resolucion
            ? {
                  id: v_expediente.resolucion.id,
                  fecha: fn_obtenerFechaGuatemala(v_expediente.resolucion.resueltaEn),
                  comentario: v_expediente.resolucion.fundamento,
                  plantilla: v_expediente.resolucion.versionPlantilla,
                  file: v_documento
                      ? { id: v_documento.id, name: `resolucion-${detalle.codigoCaso}.pdf` }
                      : null,
              }
            : null,
        multa: v_expediente?.remision
            ? { ...v_expediente.remision, placa: `${v_caso.usoPlaca}-${v_caso.placa}` }
            : null,
    };
}
