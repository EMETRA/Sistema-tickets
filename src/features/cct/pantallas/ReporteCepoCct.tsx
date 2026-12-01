"use client";
import { useEffect, useRef, useState } from "react";
import { Boton } from "@/components/atoms/Boton";
import { fn_consultarPlataforma } from "@/compartido/plataforma/cliente";
import {
    ETIQUETAS_FECHA_REPORTE_CCT,
    ESTADOS_CCT,
    fn_obtenerCctCivilAhora,
    fn_obtenerCsvCct,
    fn_obtenerBlobPdfCct,
    fn_obtenerConsultaCct,
    type ReporteCepoCct as Report,
    type FiltrosReporteCepoCct,
} from "@/features/cct/servicios/cct";
import { PaginadorCct, TablaCct, SelectorCct, fn_obtenerErrorCct } from "./PartesCct";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import local from "./EspacioCct.module.scss";
const fn_obtenerDia = (s: string) => s.slice(8, 10) + "/" + s.slice(5, 7) + "/" + s.slice(0, 4);
function fn_obtenerPredeterminados(): FiltrosReporteCepoCct {
    const v_hasta = fn_obtenerCctCivilAhora().slice(0, 10),
        v_desde = new Date(Date.parse(v_hasta + "T00:00:00Z") - 29 * 86400000).toISOString().slice(0, 10);
    return {
        desde: v_desde,
        hasta: v_hasta,
        fechaBase: "COLOCACION",
        estado: "",
        tipoAgente: "",
        agente: "",
        tipoVehiculo: "",
        motivo: "",
    };
}
export function ReporteCepoCct() {
    const [v_formulario, fn_asignarFormulario] = useState<FiltrosReporteCepoCct>(fn_obtenerPredeterminados),
        [v_resultado, fn_asignarResultado] = useState<Report | null>(null),
        [v_aplicado, fn_asignarAplicado] = useState<FiltrosReporteCepoCct | null>(null),
        [v_estaOcupado, fn_asignarEstaOcupado] = useState(false),
        [v_estaExportando, fn_asignarEstaExportando] = useState(false),
        [v_error, fn_asignarError] = useState(""),
        [v_pdf, fn_asignarPdf] = useState("");
    const v_solicitud = useRef<AbortController | null>(null),
        v_solicitudExportacion = useRef<AbortController | null>(null),
        v_dialogo = useRef<HTMLDialogElement>(null),
        v_urlPdf = useRef("");
    useEffect(
        () => () => {
            v_solicitud.current?.abort();
            v_solicitudExportacion.current?.abort();
            if (v_urlPdf.current) URL.revokeObjectURL(v_urlPdf.current);
        },
        [],
    );
    const fn_asignar = (key: keyof FiltrosReporteCepoCct, value: string) =>
        fn_asignarFormulario((previous) => ({ ...previous, [key]: value }));
    async function fn_buscar(q = v_formulario, offset = 0) {
        v_solicitud.current?.abort();
        v_solicitudExportacion.current?.abort();
        const v_ctl = new AbortController();
        v_solicitud.current = v_ctl;
        fn_asignarEstaOcupado(true);
        fn_asignarEstaExportando(false);
        fn_asignarError("");
        try {
            const v_datos = await fn_consultarPlataforma<Report>(
                "/cct/reportes/cepos?" + fn_obtenerConsultaCct({ ...q, offset: String(offset) }),
                { signal: v_ctl.signal },
            );
            if (v_ctl.signal.aborted) return;
            fn_asignarResultado(v_datos);
            fn_asignarAplicado({ ...q });
        } catch (e) {
            if (!v_ctl.signal.aborted) fn_asignarError(fn_obtenerErrorCct(e));
        } finally {
            if (!v_ctl.signal.aborted) fn_asignarEstaOcupado(false);
        }
    }
    async function fn_exportarReporte(kind: "pdf" | "csv") {
        if (!v_aplicado) return;
        v_solicitudExportacion.current?.abort();
        const v_ctl = new AbortController();
        v_solicitudExportacion.current = v_ctl;
        fn_asignarEstaExportando(true);
        fn_asignarError("");
        try {
            if (kind === "pdf") {
                const v_blob = await fn_obtenerBlobPdfCct(
                    await fn_consultarPlataforma<Blob>(
                        "/cct/reportes/cepos/pdf?" + fn_obtenerConsultaCct(v_aplicado),
                        {
                            signal: v_ctl.signal,
                        },
                    ),
                );
                if (v_ctl.signal.aborted) return;
                if (v_urlPdf.current) URL.revokeObjectURL(v_urlPdf.current);
                const v_url = URL.createObjectURL(v_blob);
                v_urlPdf.current = v_url;
                fn_asignarPdf(v_url);
                v_dialogo.current?.showModal();
            } else {
                const v_datos = await fn_consultarPlataforma<Report>(
                    "/cct/reportes/cepos/exportar?" + fn_obtenerConsultaCct(v_aplicado),
                    { signal: v_ctl.signal },
                );
                if (v_ctl.signal.aborted) return;
                const v_url = URL.createObjectURL(
                        new Blob([fn_obtenerCsvCct(v_datos.items)], {
                            type: "text/csv;charset=utf-8",
                        }),
                    ),
                    v_a = document.createElement("a");
                v_a.href = v_url;
                v_a.download = "CCT-cepos-" + v_aplicado.desde + "-" + v_aplicado.hasta + ".csv";
                v_a.click();
                setTimeout(() => URL.revokeObjectURL(v_url), 10000);
            }
        } catch (e) {
            if (!v_ctl.signal.aborted) fn_asignarError(fn_obtenerErrorCct(e));
        } finally {
            if (!v_ctl.signal.aborted) fn_asignarEstaExportando(false);
        }
    }
    function fn_cerrarPdf() {
        if (v_urlPdf.current) URL.revokeObjectURL(v_urlPdf.current);
        v_urlPdf.current = "";
        fn_asignarPdf("");
    }
    return (
        <>
            <section className={styles.card} aria-label="Filtros del reporte de cepos">
                <h2>Reporte operativo de cepos</h2>
                <p className={local.hint}>
                    Revisa avisos registrados por período, estado y agente, con sus comprobantes de pago y
                    fechas de liberación.
                </p>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        void fn_buscar();
                    }}
                >
                    <div className={local.form}>
                        <div>
                            <label htmlFor="cct-report-fechaBase">Fecha a considerar</label>
                            <select
                                id="cct-report-fechaBase"
                                className={styles.control}
                                value={v_formulario.fechaBase}
                                onChange={(e) => fn_asignar("fechaBase", e.target.value)}
                            >
                                {Object.entries(ETIQUETAS_FECHA_REPORTE_CCT).map(([value, label]) => (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="cct-report-desde">Desde *</label>
                            <input
                                id="cct-report-desde"
                                className={styles.control}
                                type="date"
                                required
                                value={v_formulario.desde}
                                onChange={(e) => fn_asignar("desde", e.target.value)}
                            />
                        </div>
                        <div>
                            <label htmlFor="cct-report-hasta">Hasta *</label>
                            <input
                                id="cct-report-hasta"
                                className={styles.control}
                                type="date"
                                required
                                min={v_formulario.desde}
                                value={v_formulario.hasta}
                                onChange={(e) => fn_asignar("hasta", e.target.value)}
                            />
                        </div>
                        <div>
                            <label htmlFor="cct-report-estado">Estado actual</label>
                            <select
                                id="cct-report-estado"
                                className={styles.control}
                                value={v_formulario.estado}
                                onChange={(e) => fn_asignar("estado", e.target.value)}
                            >
                                <option value="">Todos los estados</option>
                                {Object.entries(ESTADOS_CCT).map(([value, label]) => (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <SelectorCct
                            id="cct-report-tipoAgente"
                            kind="agentes"
                            label="Tipo de agente"
                            optional
                            module="cct-reportes"
                            value={v_formulario.tipoAgente}
                            onChange={(v) => fn_asignar("tipoAgente", v)}
                        />
                        <div>
                            <label htmlFor="cct-report-agente">Chapa del agente colocador (opcional)</label>
                            <input
                                id="cct-report-agente"
                                className={styles.control}
                                inputMode="numeric"
                                pattern="[1-9][0-9]{0,17}"
                                maxLength={18}
                                value={v_formulario.agente}
                                onChange={(e) => fn_asignar("agente", e.target.value)}
                            />
                        </div>
                        <SelectorCct
                            id="cct-report-tipoVehiculo"
                            kind="tipos"
                            label="Tipo de vehículo"
                            optional
                            module="cct-reportes"
                            value={v_formulario.tipoVehiculo || ""}
                            onChange={(v) => fn_asignar("tipoVehiculo", v)}
                        />
                        <SelectorCct
                            id="cct-report-motivo"
                            kind="motivos"
                            label="Motivo del cepo"
                            optional
                            module="cct-reportes"
                            value={v_formulario.motivo || ""}
                            onChange={(v) => fn_asignar("motivo", v)}
                        />
                    </div>
                    <Boton type="submit" state={v_estaOcupado ? "disabled" : "default"}>
                        {v_estaOcupado ? "Preparando…" : "Generar reporte de cepos"}
                    </Boton>
                    <p className={local.hint}>
                        El período usa la fecha elegida y la hora de Guatemala. El estado corresponde al
                        registro actual del aviso. Sin un tipo de agente, la chapa incluye todos los tipos.
                    </p>
                </form>
            </section>
            {v_error && (
                <p className={styles.error} role="alert">
                    {v_error}
                </p>
            )}
            {v_resultado && v_aplicado && (
                <section className={styles.card} aria-label="Resultados del reporte de cepos">
                    <div className={styles.toolbar}>
                        <h2>Avisos del período</h2>
                        <div className={local.buttons}>
                            <Boton
                                variant="outlined"
                                state={v_estaOcupado || v_estaExportando ? "disabled" : "default"}
                                onClick={() => void fn_exportarReporte("pdf")}
                            >
                                Ver PDF de cepos
                            </Boton>
                            <Boton
                                variant="outlined"
                                state={v_estaOcupado || v_estaExportando ? "disabled" : "default"}
                                onClick={() => void fn_exportarReporte("csv")}
                            >
                                Exportar reporte CSV
                            </Boton>
                        </div>
                    </div>
                    <p className={local.hint}>
                        {ETIQUETAS_FECHA_REPORTE_CCT[v_aplicado.fechaBase]} ·{" "}
                        {fn_obtenerDia(v_aplicado.desde)} al {fn_obtenerDia(v_aplicado.hasta)} ·{" "}
                        {ESTADOS_CCT[v_aplicado.estado] || "Todos los estados"} · Tipo de agente:{" "}
                        {v_aplicado.tipoAgente || "Todos"} · Chapa: {v_aplicado.agente || "Todas"} · Tipo
                        vehículo: {v_aplicado.tipoVehiculo || "Todos"} · Motivo:{" "}
                        {v_aplicado.motivo || "Todos"}
                    </p>
                    <div className={local.summary} aria-label="Resumen del período">
                        <div>
                            Avisos<strong>{v_resultado.resumen.total}</strong>
                        </div>
                        {[
                            ["C", "Colocados"],
                            ["P", "Pago registrado"],
                            ["L", "Liberados"],
                            ["D", "Dañados"],
                            ["R", "Robados"],
                        ].map(([code, label]) => (
                            <div key={code}>
                                {label}
                                <strong>{v_resultado.resumen.estados[code] || 0}</strong>
                            </div>
                        ))}
                    </div>
                    <p className={local.hint}>
                        Resumen de todos los resultados filtrados. Las exportaciones incluyen el reporte
                        completo hasta 2000 avisos; si se supera ese límite, se solicitará delimitarlo.
                        Desplaza la tabla horizontalmente para consultar todas las columnas.
                    </p>
                    {Boolean(v_resultado.resumen.distribucion?.length) && (
                        <details className={local.distribution}>
                            <summary>Distribución por tipo de vehículo y motivo</summary>
                            <TablaCct
                                items={v_resultado.resumen.distribucion!}
                                columns={[
                                    "TIPO_VEHICULO",
                                    "TIPO_VEHICULO_NOMBRE",
                                    "MOTIVO",
                                    "MOTIVO_NOMBRE",
                                    "TOTAL",
                                ]}
                                label="Distribución de cepos"
                            />
                        </details>
                    )}
                    <TablaCct
                        wide
                        label="Cepos por período"
                        items={v_resultado.items.map((row) => ({
                            ...row,
                            TIPO_VEHICULO_NOMBRE:
                                row.TIPO_VEHICULO_NOMBRE ||
                                (row.TIPO_VEHICULO ? "Tipo " + row.TIPO_VEHICULO : null),
                            MOTIVO_NOMBRE: row.MOTIVO_NOMBRE || (row.MOTIVO ? "Motivo " + row.MOTIVO : null),
                        }))}
                        columns={[
                            "AVISO",
                            "FECHA",
                            "TPLACA",
                            "NPLACA",
                            "CEPO_FISICO",
                            "TIPO_VEHICULO_NOMBRE",
                            "MOTIVO_NOMBRE",
                            "ESTATUS",
                            "TIPO_AGENTE",
                            "AGENTE",
                            "LUGAR",
                            "ORIGEN_PAGO",
                            "BOLETA",
                            "FECHA_DEPOSITO",
                            "HORA_LIBERACION",
                        ]}
                    />
                    <PaginadorCct
                        data={v_resultado}
                        disabled={v_estaOcupado}
                        onPage={(offset) => void fn_buscar(v_aplicado, offset)}
                    />
                </section>
            )}
            <dialog
                ref={v_dialogo}
                className={local.dialog}
                aria-label="Reporte operativo de cepos en PDF"
                onClose={fn_cerrarPdf}
            >
                <header>
                    <strong>Reporte operativo de cepos</strong>
                    <div className={local.buttons}>
                        {v_pdf && (
                            <a href={v_pdf} download="CCT-reporte-cepos.pdf">
                                Descargar PDF
                            </a>
                        )}
                        <Boton variant="outlined" onClick={() => v_dialogo.current?.close()}>
                            Cerrar
                        </Boton>
                    </div>
                </header>
                {v_pdf && <iframe src={v_pdf} title="Reporte operativo de cepos en PDF" />}
            </dialog>
        </>
    );
}
