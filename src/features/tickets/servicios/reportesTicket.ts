import { fn_obtenerConsultaMetricas } from "../../metricas/servicios/metricas";
export type SeleccionReporteTicket = {
    from: string;
    to: string;
    tecnicoId: string;
    etiqueta: string;
};
export type ReporteEtiquetaTicket = {
    desde: string;
    hasta: string;
    tecnicoId: number | null;
    etiqueta: string | null;
    criterio: string;
    resumen: {
        tickets: number;
        tecnicos: number;
        sinClasificacionHistorica: number;
    };
    grupos: {
        tecnicoId: number | null;
        tecnico: string;
        etiquetaId: string;
        etiqueta: string;
        tickets: number;
    }[];
    opciones: {
        tecnicos: { id: number; nombre: string }[];
        etiquetas: { id: string; nombre: string }[];
    };
    items: {
        id: number;
        codigo: string | null;
        titulo: string;
        resueltoEn: string;
        tecnicoId: number | null;
        tecnico: string;
        etiquetas: string;
    }[];
    total: number;
    offset: number;
    limit: number;
};
export function fn_obtenerConsultaReporteTicket(selection: SeleccionReporteTicket, offset = 0) {
    const v_parametros = new URLSearchParams(
        fn_obtenerConsultaMetricas({ from: selection.from, to: selection.to, team: "" }, offset).split(
            "?",
        )[1],
    );
    if (selection.tecnicoId) {
        if (!/^[1-9]\d*$/.test(selection.tecnicoId)) throw Error("Selecciona un técnico válido.");
        v_parametros.set("tecnicoId", selection.tecnicoId);
    }
    if (selection.etiqueta) {
        if (!/^(?:[1-9]\d*|sin-historico|sin-etiquetas)$/.test(selection.etiqueta))
            throw Error("Selecciona una etiqueta válida.");
        v_parametros.set("etiqueta", selection.etiqueta);
    }
    return "/tickets/reports/labels?" + v_parametros;
}
export function fn_obtenerCsvReporteTicket(report: ReporteEtiquetaTicket, applied: SeleccionReporteTicket) {
    const fn_obtenerCelda = (value: string | number | null) => {
        const v_texto = String(value ?? "");
        const v_seguro = /^[\s\u0000-\u001f\u200b-\u200f]*[=+@-]/.test(v_texto) ? "'" + v_texto : v_texto;
        return '"' + v_seguro.replaceAll('"', '""') + '"';
    };
    const v_filas: (string | number | null)[][] = [
        ["Desde", "Hasta", "Técnico ID", "Técnico", "Etiqueta ID", "Etiqueta", "Tickets resueltos"],
    ];
    for (const v_grupo of report.grupos)
        v_filas.push([
            applied.from,
            applied.to,
            v_grupo.tecnicoId,
            v_grupo.tecnico,
            v_grupo.etiquetaId,
            v_grupo.etiqueta,
            v_grupo.tickets,
        ]);
    return "\ufeff" + v_filas.map((row) => row.map(fn_obtenerCelda).join(";")).join("\r\n") + "\r\n";
}
