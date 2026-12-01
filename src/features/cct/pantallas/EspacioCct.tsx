"use client";
import { useConsultaPlataforma } from "@/compartido/plataforma/consulta";
import { AsignacionesAgenteCct } from "./AsignacionesAgenteCct";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Boton } from "@/components/atoms/Boton";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import { fn_consultarPlataforma, fn_ejecutarComandoPlataforma } from "@/compartido/plataforma/cliente";
import {
    FUENTES_CCT,
    fn_obtenerCsvCct,
    fn_obtenerConsultaCct,
    fn_obtenerBlobPdfCct,
    type ArranqueCct,
    type PaginaCct,
    type FilaCct,
} from "@/features/cct/servicios/cct";
import { DatosCct, PaginadorCct, TablaCct, fn_obtenerErrorCct } from "./PartesCct";
import { CeposCct } from "./CctCepos";
import { ReporteCepoCct } from "./ReporteCepoCct";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import local from "./EspacioCct.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";
function fn_descargarCsv(rows: FilaCct[]) {
    const v_url = URL.createObjectURL(new Blob([fn_obtenerCsvCct(rows)], { type: "text/csv;charset=utf-8" })),
        v_a = document.createElement("a");
    v_a.href = v_url;
    v_a.download = "CCT-pagina.csv";
    v_a.click();
    setTimeout(() => URL.revokeObjectURL(v_url), 10000);
}
function Notificacion({
    row,
    source,
    bootstrap,
    onDone,
    admin,
    plate,
}: {
    row: FilaCct;
    source: string;
    bootstrap: ArranqueCct;
    onDone: () => void;
    admin: boolean;
    plate?: Record<string, string>;
}) {
    const [v_nombre, fn_asignarNombre] = useState(""),
        [v_esAceptado, fn_asignarEsAceptado] = useState(false),
        [v_estaOcupado, fn_asignarEstaOcupado] = useState(false),
        [v_error, fn_asignarError] = useState(""),
        [v_listo, fn_asignarListo] = useState(""),
        [v_vistaPrevia, fn_asignarVistaPrevia] = useState<{
            items: FilaCct[];
            total: number;
            version: string;
        } | null>(null);
    const v_enCurso = useRef(false),
        v_activo = useRef(true);
    useEffect(() => {
        v_activo.current = true;
        return () => {
            v_activo.current = false;
        };
    }, []);
    const v_disponibilidad = bootstrap.disponibilidad.notificar;
    if (source === "CEPO" || !bootstrap.acciones.notificar) return null;
    async function fn_preparar() {
        fn_asignarError("");
        fn_asignarEstaOcupado(true);
        try {
            fn_asignarVistaPrevia(
                await fn_consultarPlataforma(
                    "/cct/notificaciones/preview?" +
                        fn_obtenerConsultaCct({
                            fuente: source,
                            tipoPlaca: plate!.tipoPlaca,
                            placa: plate!.placa,
                        }),
                ),
            );
            fn_asignarEsAceptado(false);
        } catch (e) {
            fn_asignarError(fn_obtenerErrorCct(e));
        } finally {
            fn_asignarEstaOcupado(false);
        }
    }
    async function fn_enviar(e: React.FormEvent) {
        e.preventDefault();
        if (v_enCurso.current || !v_esAceptado) return;
        v_enCurso.current = true;
        fn_asignarError("");
        fn_asignarEstaOcupado(true);
        try {
            const v_carga = v_vistaPrevia
                ? {
                      version: v_vistaPrevia.version,
                      data: {
                          fuente: source,
                          tipoPlaca: plate!.tipoPlaca,
                          placa: plate!.placa,
                          nombre: v_nombre,
                      },
                  }
                : {
                      data: {
                          fuente: source,
                          serie: row.SERIE,
                          numero: row.REMISION,
                          nombre: v_nombre,
                      },
                  };
            await fn_ejecutarComandoPlataforma(
                "/cct/notificaciones" + (v_vistaPrevia ? "/placa" : ""),
                "POST",
                v_carga,
                admin,
                v_vistaPrevia
                    ? "Registrar notificación de " + v_vistaPrevia.total + " remisiones"
                    : "Registrar persona notificada",
            );
            if (v_activo.current) {
                fn_asignarListo("Notificación registrada.");
                onDone();
            }
        } catch (e) {
            fn_asignarError(fn_obtenerErrorCct(e));
        } finally {
            v_enCurso.current = false;
            fn_asignarEstaOcupado(false);
        }
    }
    return (
        <section className={local.review} aria-label="Registrar notificación">
            <h3>Persona notificada</h3>
            {!v_disponibilidad.habilitado ? (
                <p>{v_disponibilidad.motivo}</p>
            ) : v_listo ? (
                <p role="status" className={local.success}>
                    {v_listo}
                </p>
            ) : (
                <>
                    <p className={local.hint}>
                        Registra la persona y la fecha de notificación. Los registros que ya tienen
                        notificación se conservan.
                    </p>
                    {plate && !v_vistaPrevia && (
                        <Boton
                            variant="outlined"
                            state={v_estaOcupado ? "disabled" : "default"}
                            onClick={() => void fn_preparar()}
                        >
                            Preparar notificación de la placa
                        </Boton>
                    )}
                    {v_vistaPrevia && (
                        <>
                            <p>
                                {v_vistaPrevia.total} remisiones sin notificar en esta fuente para{" "}
                                {plate!.tipoPlaca} {plate!.placa}.
                            </p>
                            <TablaCct label="Remisiones que se notificarán" items={v_vistaPrevia.items} />
                            <Boton variant="outlined" onClick={() => void fn_preparar()}>
                                Actualizar vista previa
                            </Boton>
                        </>
                    )}
                    <form onSubmit={fn_enviar}>
                        <div className={styles.field}>
                            <label htmlFor="cct-notificado">Nombre de la persona notificada *</label>
                            <input
                                id="cct-notificado"
                                className={styles.control}
                                value={v_nombre}
                                onChange={(e) => {
                                    fn_asignarNombre(e.target.value);
                                    fn_asignarEsAceptado(false);
                                }}
                                maxLength={250}
                                required
                                disabled={v_estaOcupado}
                            />
                        </div>
                        <label className={local.check}>
                            <input
                                type="checkbox"
                                checked={v_esAceptado}
                                onChange={(e) => fn_asignarEsAceptado(e.target.checked)}
                                required
                                disabled={v_estaOcupado}
                            />
                            {v_vistaPrevia
                                ? "Confirmo la persona y las remisiones de la vista previa."
                                : "Confirmo la persona y la remisión seleccionada."}
                        </label>
                        <Boton
                            type="submit"
                            state={
                                v_estaOcupado || !v_esAceptado || v_vistaPrevia?.total === 0
                                    ? "disabled"
                                    : "default"
                            }
                        >
                            {v_estaOcupado
                                ? "Registrando…"
                                : v_vistaPrevia
                                  ? "Notificar las remisiones revisadas"
                                  : "Registrar notificación individual"}
                        </Boton>
                    </form>
                </>
            )}
            {v_error && (
                <p className={styles.error} role="alert">
                    {v_error} Conservamos los datos para reintentar.
                </p>
            )}
        </section>
    );
}
function Remisiones({ bootstrap, report = false }: { bootstrap: ArranqueCct; report?: boolean }) {
    const { data: v_entorno } = usePlataforma();
    const [v_formulario, fn_asignarFormulario] = useState({
            tipo: "placa",
            tipoPlaca: "P",
            placa: "",
            serie: "",
            numero: "",
            agente: "",
            tipoLicencia: "",
            licencia: "",
            fuente: "TODAS",
            estado: "PENDIENTES",
        }),
        [v_resultado, fn_asignarResultado] = useState<PaginaCct | null>(null),
        [v_aplicado, fn_asignarAplicado] = useState<Record<string, string> | null>(null),
        [v_estaOcupado, fn_asignarEstaOcupado] = useState(false),
        [v_error, fn_asignarError] = useState(""),
        [v_seleccionado, fn_asignarSeleccionado] = useState<FilaCct | null>(null),
        [v_detalle, fn_asignarDetalle] = useState<Record<string, unknown> | null>(null),
        [v_errorDetalle, fn_asignarErrorDetalle] = useState(""),
        [v_estaDetalleOcupado, fn_asignarEstaDetalleOcupado] = useState(false),
        [v_pdf, fn_asignarPdf] = useState("");
    const v_solicitud = useRef<AbortController | null>(null),
        v_solicitudDetalle = useRef<AbortController | null>(null),
        v_dialogo = useRef<HTMLDialogElement>(null),
        v_urlPdf = useRef("");
    useEffect(
        () => () => {
            v_solicitud.current?.abort();
            v_solicitudDetalle.current?.abort();
            if (v_urlPdf.current) URL.revokeObjectURL(v_urlPdf.current);
        },
        [],
    );
    const fn_asignar = (k: keyof typeof v_formulario, v: string) =>
        fn_asignarFormulario((f) => ({
            ...f,
            [k]: v,
            ...(k === "tipo"
                ? {
                      estado: ["agente", "licencia"].includes(v) ? "HISTORIAL" : "PENDIENTES",
                      fuente: "TODAS",
                  }
                : {}),
        }));
    function fn_obtenerActual() {
        const v_parametrosConsulta: Record<string, string> = {
            tipo: v_formulario.tipo,
            fuente: v_formulario.fuente,
            estado: v_formulario.estado,
        };
        if (v_formulario.tipo === "placa")
            Object.assign(v_parametrosConsulta, {
                tipoPlaca: v_formulario.tipoPlaca,
                placa: v_formulario.placa,
            });
        else if (v_formulario.tipo === "boleta")
            Object.assign(v_parametrosConsulta, { serie: v_formulario.serie, numero: v_formulario.numero });
        else if (v_formulario.tipo === "licencia")
            Object.assign(v_parametrosConsulta, {
                tipoLicencia: v_formulario.tipoLicencia,
                licencia: v_formulario.licencia,
            });
        else v_parametrosConsulta.agente = v_formulario.agente;
        return v_parametrosConsulta;
    }
    async function fn_buscar(q: Record<string, string> = fn_obtenerActual(), offset = 0) {
        v_solicitud.current?.abort();
        const v_ctl = new AbortController();
        v_solicitud.current = v_ctl;
        fn_asignarEstaOcupado(true);
        fn_asignarError("");
        try {
            const v_r = await fn_consultarPlataforma<PaginaCct>(
                "/cct/" +
                    (report ? "reportes" : "remisiones") +
                    "?" +
                    fn_obtenerConsultaCct({ ...q, offset: String(offset) }),
                { signal: v_ctl.signal },
            );
            if (v_ctl.signal.aborted) return;
            fn_asignarResultado(v_r);
            fn_asignarAplicado({ ...q });
            fn_asignarSeleccionado(null);
            fn_asignarDetalle(null);
        } catch (e) {
            if (!v_ctl.signal.aborted) fn_asignarError(fn_obtenerErrorCct(e));
        } finally {
            if (!v_ctl.signal.aborted) fn_asignarEstaOcupado(false);
        }
    }
    async function fn_abrir(row: FilaCct, source = row.FUENTE || v_resultado?.fuente || v_aplicado!.fuente) {
        v_solicitudDetalle.current?.abort();
        const v_ctl = new AbortController();
        v_solicitudDetalle.current = v_ctl;
        fn_asignarSeleccionado({ ...row, FUENTE: source });
        fn_asignarDetalle(null);
        fn_asignarEstaDetalleOcupado(true);
        fn_asignarErrorDetalle("");
        try {
            fn_asignarDetalle(
                await fn_consultarPlataforma(
                    "/cct/remisiones/detalle?" +
                        fn_obtenerConsultaCct({
                            fuente: source,
                            serie: row.SERIE!,
                            numero: row.REMISION!,
                        }),
                    { signal: v_ctl.signal },
                ),
            );
        } catch (e) {
            if (!v_ctl.signal.aborted) fn_asignarErrorDetalle(fn_obtenerErrorCct(e));
        } finally {
            if (!v_ctl.signal.aborted) fn_asignarEstaDetalleOcupado(false);
        }
    }
    async function fn_mostrarPdf() {
        if (!v_aplicado) return;
        fn_asignarEstaOcupado(true);
        fn_asignarError("");
        try {
            const v_blob = await fn_consultarPlataforma<Blob>(
                "/cct/reportes/pdf?" + fn_obtenerConsultaCct(v_aplicado),
            );
            await fn_obtenerBlobPdfCct(v_blob);
            if (v_urlPdf.current) URL.revokeObjectURL(v_urlPdf.current);
            const v_url = URL.createObjectURL(v_blob);
            v_urlPdf.current = v_url;
            fn_asignarPdf(v_url);
            v_dialogo.current?.showModal();
        } catch (e) {
            fn_asignarError(fn_obtenerErrorCct(e));
        } finally {
            fn_asignarEstaOcupado(false);
        }
    }
    const v_campos =
        v_formulario.tipo === "placa"
            ? [
                  ["tipoPlaca", "Tipo de placa", 3],
                  ["placa", "Placa", 20],
              ]
            : v_formulario.tipo === "boleta"
              ? [
                    ["serie", "Serie", 3],
                    ["numero", v_formulario.fuente === "CEPO" ? "Número de aviso" : "Número de remisión", 18],
                ]
              : v_formulario.tipo === "licencia"
                ? [
                      ["tipoLicencia", "Tipo de licencia", 1],
                      ["licencia", "Número de licencia", 18],
                  ]
                : [["agente", "Chapa del agente", 18]];
    return (
        <>
            <section className={styles.card}>
                <h2>{report ? "Estado de cuenta por placa" : "Solvencia"}</h2>
                <p className={local.hint}>
                    {report
                        ? "Prepara un documento por placa, con el resumen de las fuentes seleccionadas para revisar, descargar e imprimir."
                        : "Consulta todas las infracciones y cepos. Por placa se muestran pendientes; por agente o licencia, el historial completo con sus pagos registrados."}
                </p>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        void fn_buscar();
                    }}
                >
                    <div className={local.form}>
                        {!report && (
                            <div>
                                <label htmlFor="cct-busqueda">Buscar por</label>
                                <select
                                    id="cct-busqueda"
                                    className={styles.control}
                                    value={v_formulario.tipo}
                                    onChange={(e) => fn_asignar("tipo", e.target.value)}
                                >
                                    <option value="placa">Placa</option>
                                    <option value="boleta">Boleta / aviso</option>
                                    <option value="agente">Agente</option>
                                    <option value="licencia">Licencia del conductor</option>
                                </select>
                            </div>
                        )}
                        {v_campos.map(([k, label, max]) => (
                            <div key={k}>
                                <label htmlFor={"cct-" + k}>
                                    {label}
                                    {k === "tipoLicencia" ? " (opcional)" : " *"}
                                </label>
                                {k === "tipoLicencia" ? (
                                    <select
                                        id="cct-tipoLicencia"
                                        className={styles.control}
                                        value={v_formulario.tipoLicencia}
                                        onChange={(e) => fn_asignar("tipoLicencia", e.target.value)}
                                    >
                                        <option value="">Todos los tipos</option>
                                        {["A", "B", "C", "M", "E"].map((type) => (
                                            <option key={type} value={type}>
                                                {type}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <input
                                        id={"cct-" + k}
                                        className={styles.control}
                                        value={v_formulario[k as keyof typeof v_formulario]}
                                        onChange={(e) =>
                                            fn_asignar(
                                                k as keyof typeof v_formulario,
                                                e.target.value.toUpperCase(),
                                            )
                                        }
                                        maxLength={Number(max)}
                                        required
                                    />
                                )}
                            </div>
                        ))}
                        <div>
                            <label htmlFor="cct-fuente">Fuente</label>
                            <select
                                id="cct-fuente"
                                className={styles.control}
                                value={v_formulario.fuente}
                                onChange={(e) => fn_asignar("fuente", e.target.value)}
                            >
                                {(!report || v_formulario.tipo === "placa") && (
                                    <option value="TODAS">Todas las fuentes</option>
                                )}
                                {Object.entries(FUENTES_CCT)
                                    .filter(([k]) =>
                                        v_formulario.tipo === "licencia"
                                            ? ["TRANSITO", "INSTITUCIONES"].includes(k)
                                            : v_formulario.tipo !== "agente" || k !== "EMPRESA",
                                    )
                                    .map(([k, label]) => (
                                        <option key={k} value={k}>
                                            {label}
                                        </option>
                                    ))}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="cct-alcance">Alcance</label>
                            <select
                                id="cct-alcance"
                                className={styles.control}
                                value={v_formulario.estado}
                                disabled={["agente", "licencia"].includes(v_formulario.tipo)}
                                onChange={(e) => fn_asignar("estado", e.target.value)}
                            >
                                <option value="PENDIENTES">Pendientes</option>
                                <option value="HISTORIAL">Historial completo: pendiente y pagado</option>
                            </select>
                        </div>
                    </div>
                    <Boton type="submit" state={v_estaOcupado ? "disabled" : "default"}>
                        {v_estaOcupado
                            ? "Consultando…"
                            : report
                              ? "Preparar estado de cuenta"
                              : "Consultar remisiones"}
                    </Boton>
                </form>
            </section>
            {v_error && (
                <p role="alert" className={styles.error}>
                    {v_error}
                </p>
            )}
            {v_resultado && (
                <section className={styles.card} aria-label="Resultados de remisiones">
                    <div className={styles.toolbar}>
                        <h2>{report ? "Resumen del estado de cuenta" : "Resultados de la consulta"}</h2>
                        <div className={local.buttons}>
                            {report && (
                                <Boton
                                    variant="outlined"
                                    state={v_estaOcupado ? "disabled" : "default"}
                                    onClick={() => void fn_mostrarPdf()}
                                >
                                    Ver PDF del reporte completo
                                </Boton>
                            )}
                            <Boton
                                variant="outlined"
                                onClick={() =>
                                    fn_descargarCsv(
                                        v_resultado.grupos
                                            ? v_resultado.grupos.flatMap((g) =>
                                                  g.items.map((r) => ({
                                                      ...r,
                                                      FUENTE: g.fuente!,
                                                  })),
                                              )
                                            : v_resultado.items,
                                    )
                                }
                            >
                                Exportar página CSV
                            </Boton>
                        </div>
                    </div>
                    <p className={local.hint}>
                        {v_aplicado?.tipo === "placa"
                            ? "Placa " + v_aplicado.tipoPlaca + " " + v_aplicado.placa
                            : v_aplicado?.tipo === "agente"
                              ? "Agente " + v_aplicado.agente
                              : v_aplicado?.tipo === "licencia"
                                ? "Licencia " + v_aplicado.tipoLicencia + " " + v_aplicado.licencia
                                : "Boleta " + v_aplicado?.serie + "-" + v_aplicado?.numero}{" "}
                        · {v_aplicado?.estado === "HISTORIAL" ? "Historial" : "Pendientes"}
                    </p>
                    {v_resultado.limitaciones?.map((note) => (
                        <p className={local.notice} key={note}>
                            {note}
                        </p>
                    ))}
                    {v_resultado.grupos ? (
                        v_resultado.grupos.map((group) => (
                            <section key={group.fuente}>
                                <h3>{FUENTES_CCT[group.fuente as keyof typeof FUENTES_CCT]}</h3>
                                <p>
                                    {group.total} registros · Q {group.monto || "0"}
                                </p>
                                <TablaCct
                                    label={"Remisiones de " + group.fuente}
                                    items={group.items}
                                    wide={Boolean(group.items.some((row) => row.PAGO_RESUMEN))}
                                    onSelect={report ? undefined : (row) => void fn_abrir(row, group.fuente!)}
                                />
                                {group.hayMas && (
                                    <Boton
                                        variant="outlined"
                                        onClick={() =>
                                            void fn_buscar({
                                                ...v_aplicado!,
                                                fuente: group.fuente!,
                                            })
                                        }
                                    >
                                        Consultar todas las páginas de esta fuente
                                    </Boton>
                                )}
                            </section>
                        ))
                    ) : (
                        <>
                            <div className={local.summary}>
                                <div>
                                    Registros<strong>{v_resultado.total}</strong>
                                </div>
                                <div>
                                    Importe de la consulta
                                    <strong>Q {v_resultado.monto || "0"}</strong>
                                </div>
                            </div>
                            <TablaCct
                                wide={Boolean(v_resultado.items.some((row) => row.PAGO_RESUMEN))}
                                items={v_resultado.items}
                                onSelect={report ? undefined : (row) => void fn_abrir(row)}
                            />
                            <PaginadorCct
                                data={v_resultado}
                                disabled={v_estaOcupado}
                                onPage={(offset) => void fn_buscar(v_aplicado!, offset)}
                            />
                            {v_resultado.empalmes?.length ? (
                                <details>
                                    <summary>Placas vinculadas consultadas</summary>
                                    <TablaCct items={v_resultado.empalmes} />
                                </details>
                            ) : null}
                        </>
                    )}
                </section>
            )}
            {v_seleccionado && (
                <section className={styles.card} aria-label="Detalle de remisión">
                    <div className={styles.toolbar}>
                        <h2>
                            {v_aplicado?.fuente} · {v_seleccionado.SERIE}-{v_seleccionado.REMISION}
                        </h2>
                        <Boton
                            variant="outlined"
                            onClick={() => {
                                v_solicitudDetalle.current?.abort();
                                fn_asignarSeleccionado(null);
                                fn_asignarDetalle(null);
                            }}
                        >
                            Cerrar detalle
                        </Boton>
                    </div>
                    <DatosCct row={v_seleccionado} />
                    {v_estaDetalleOcupado && (
                        <Esqueleto variant="table" rows={4} label="Cargando infracciones y pagos…" />
                    )}
                    {v_errorDetalle && (
                        <p role="alert" className={styles.error}>
                            {v_errorDetalle}
                            <Boton variant="outlined" onClick={() => void fn_abrir(v_seleccionado)}>
                                Reintentar detalle
                            </Boton>
                        </p>
                    )}
                    {v_detalle &&
                        Object.entries(v_detalle)
                            .filter(([key]) => !["notificacion", "tarifas"].includes(key))
                            .map(([key, value]) =>
                                Array.isArray(value) ? (
                                    <section key={key}>
                                        <h3>
                                            {key === "pagos"
                                                ? "Pagos"
                                                : key === "infracciones"
                                                  ? "Infracciones"
                                                  : "Observaciones"}
                                        </h3>
                                        <TablaCct label={key} items={value as FilaCct[]} />
                                    </section>
                                ) : value && typeof value === "object" ? (
                                    <DatosCct key={key} row={value as FilaCct} />
                                ) : null,
                            )}
                    {v_detalle?.notificacion &&
                    (v_detalle.notificacion as { disponible: boolean }).disponible ? (
                        <Notificacion
                            key={
                                String(v_seleccionado.FUENTE || v_aplicado!.fuente) +
                                String(v_seleccionado.SERIE) +
                                v_seleccionado.REMISION
                            }
                            row={v_seleccionado}
                            source={v_seleccionado.FUENTE || v_aplicado!.fuente}
                            bootstrap={bootstrap}
                            admin={Boolean(v_entorno?.actor.admin)}
                            plate={v_aplicado?.tipo === "placa" ? v_aplicado : undefined}
                            onDone={() => void fn_abrir(v_seleccionado)}
                        />
                    ) : v_detalle?.notificacion ? (
                        <p className={local.hint}>{(v_detalle.notificacion as { motivo: string }).motivo}</p>
                    ) : null}
                </section>
            )}
            <dialog ref={v_dialogo} className={local.dialog}>
                <header>
                    <strong>Estado de cuenta CCT</strong>
                    <div className={local.buttons}>
                        {v_pdf && (
                            <a href={v_pdf} download="CCT-estado-cuenta.pdf">
                                Descargar PDF
                            </a>
                        )}
                        <Boton variant="outlined" onClick={() => v_dialogo.current?.close()}>
                            Cerrar
                        </Boton>
                    </div>
                </header>
                {v_pdf && <iframe src={v_pdf} title="Reporte CCT en PDF" />}
            </dialog>
        </>
    );
}
function Directorio({ kind }: { kind: "vehiculos" | "pilotos" | "agentes" }) {
    const [v_modo, fn_asignarModo] = useState(
            kind === "vehiculos" ? "placa" : kind === "pilotos" ? "codigo" : "chapa",
        ),
        [v_campos, fn_asignarCampos] = useState<Record<string, string>>({
            tipoPlaca: "P",
            tipoLicencia: "C",
        }),
        [v_resultado, fn_asignarResultado] = useState<PaginaCct | null>(null),
        [v_aplicado, fn_asignarAplicado] = useState<Record<string, string> | null>(null),
        [v_seleccionado, fn_asignarSeleccionado] = useState<FilaCct | null>(null),
        [v_detalle, fn_asignarDetalle] = useState<Record<string, unknown> | null>(null),
        [v_estaOcupado, fn_asignarEstaOcupado] = useState(false),
        [v_error, fn_asignarError] = useState("");
    const v_ctl = useRef<AbortController | null>(null),
        v_solicitudPiloto = useRef<AbortController | null>(null);
    useEffect(
        () => () => {
            v_ctl.current?.abort();
            v_solicitudPiloto.current?.abort();
        },
        [],
    );
    const v_opciones =
        kind === "vehiculos"
            ? { placa: "Placa", registro: "Registro" }
            : kind === "pilotos"
              ? {
                    codigo: "Código de piloto",
                    tarjeton: "Tarjetón",
                    licencia: "Licencia",
                    nombre: "Nombre",
                }
              : { chapa: "Chapa", empleado: "Código de empleado" };
    const v_camposEntrada =
        kind === "vehiculos"
            ? v_modo === "placa"
                ? [
                      ["tipoPlaca", "Tipo de placa"],
                      ["placa", "Placa"],
                  ]
                : [["registro", "Número de registro"]]
            : kind === "pilotos"
              ? v_modo === "codigo"
                  ? [["codigo", "Código de piloto"]]
                  : v_modo === "tarjeton"
                    ? [["tarjeton", "Número de tarjetón"]]
                    : v_modo === "nombre"
                      ? [["nombre", "Nombre del piloto"]]
                      : [
                            ["tipoLicencia", "Tipo de licencia"],
                            ["licencia", "Número de licencia"],
                        ]
              : [["codigo", v_modo === "empleado" ? "Código de empleado" : "Chapa"]];
    function fn_obtenerActual() {
        return {
            tipo: v_modo,
            ...Object.fromEntries(v_camposEntrada.map(([key]) => [key, v_campos[key] || ""])),
        };
    }
    async function fn_buscar(q: Record<string, string> = fn_obtenerActual(), offset = 0) {
        v_ctl.current?.abort();
        const v_c = new AbortController();
        v_ctl.current = v_c;
        fn_asignarEstaOcupado(true);
        fn_asignarError("");
        try {
            const v_r = await fn_consultarPlataforma<PaginaCct>(
                "/cct/" + kind + "?" + fn_obtenerConsultaCct({ ...q, offset: String(offset) }),
                { signal: v_c.signal },
            );
            if (v_c.signal.aborted) return;
            fn_asignarResultado({
                ...v_r,
                items: v_r.items || [],
                total: v_r.total ?? v_r.items?.length ?? 0,
                offset: v_r.offset || 0,
                hayMas: v_r.hayMas || false,
            });
            fn_asignarAplicado(q);
            fn_asignarSeleccionado(null);
            fn_asignarDetalle(null);
        } catch (e) {
            if (!v_c.signal.aborted) fn_asignarError(fn_obtenerErrorCct(e));
        } finally {
            if (!v_c.signal.aborted) fn_asignarEstaOcupado(false);
        }
    }
    async function fn_abrir(row: FilaCct) {
        v_solicitudPiloto.current?.abort();
        const v_c = new AbortController();
        v_solicitudPiloto.current = v_c;
        fn_asignarSeleccionado(row);
        fn_asignarDetalle(null);
        fn_asignarError("");
        if (kind === "pilotos" || kind === "agentes") {
            fn_asignarEstaOcupado(true);
            try {
                const v_d = await fn_consultarPlataforma<Record<string, unknown>>(
                    kind === "pilotos"
                        ? "/cct/pilotos/" + encodeURIComponent(row.CODIGO_PILOTO!)
                        : "/cct/agentes/" +
                              encodeURIComponent(row.TIPO_AGENTE || "sin-tipo") +
                              "/" +
                              encodeURIComponent(row.CHAPA!),
                    { signal: v_c.signal },
                );
                if (!v_c.signal.aborted) fn_asignarDetalle(v_d);
            } catch (e) {
                if (!v_c.signal.aborted) fn_asignarError(fn_obtenerErrorCct(e));
            } finally {
                if (!v_c.signal.aborted) fn_asignarEstaOcupado(false);
            }
        }
    }
    return (
        <>
            <section className={styles.card}>
                <h2>
                    {kind === "vehiculos"
                        ? "Consulta de vehículos"
                        : kind === "pilotos"
                          ? "Consulta de pilotos"
                          : "Consulta de agentes"}
                </h2>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        void fn_buscar();
                    }}
                >
                    <div className={local.form}>
                        <div>
                            <label htmlFor="cct-dir-mode">Buscar por</label>
                            <select
                                id="cct-dir-mode"
                                className={styles.control}
                                value={v_modo}
                                onChange={(e) => fn_asignarModo(e.target.value)}
                            >
                                {Object.entries(v_opciones).map(([key, label]) => (
                                    <option value={key} key={key}>
                                        {label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        {v_camposEntrada.map(([key, label]) => (
                            <div key={key}>
                                <label htmlFor={"cct-dir-" + key}>{label} *</label>
                                <input
                                    id={"cct-dir-" + key}
                                    className={styles.control}
                                    value={v_campos[key] || ""}
                                    required
                                    maxLength={key === "nombre" ? 100 : key === "placa" ? 20 : 18}
                                    minLength={key === "nombre" ? 3 : 1}
                                    onChange={(e) =>
                                        fn_asignarCampos((f) => ({
                                            ...f,
                                            [key]: e.target.value,
                                        }))
                                    }
                                />
                            </div>
                        ))}
                    </div>
                    <Boton type="submit" state={v_estaOcupado ? "disabled" : "default"}>
                        Consultar {kind}
                    </Boton>
                </form>
            </section>
            {v_error && (
                <p role="alert" className={styles.error}>
                    {v_error}
                </p>
            )}
            {v_resultado && (
                <section className={styles.card} aria-label="Resultados del directorio">
                    <TablaCct
                        label="Coincidencias encontradas"
                        items={v_resultado.items}
                        onSelect={(row) => void fn_abrir(row)}
                    />
                    <PaginadorCct
                        data={v_resultado}
                        disabled={v_estaOcupado}
                        onPage={(offset) => void fn_buscar(v_aplicado!, offset)}
                    />
                    {(["empalmes", "cuenta", "expedientes", "historialExpedientes"] as const).map((key) =>
                        v_resultado[key]?.length ? (
                            <details key={key}>
                                <summary>
                                    {key === "empalmes"
                                        ? "Empalmes de placas"
                                        : key === "cuenta"
                                          ? "Cuenta corriente"
                                          : key === "expedientes"
                                            ? "Expedientes"
                                            : "Historial de expedientes"}
                                </summary>
                                <TablaCct items={v_resultado[key]!} />
                            </details>
                        ) : null,
                    )}
                </section>
            )}
            {v_seleccionado && (
                <section className={styles.card}>
                    <div className={styles.toolbar}>
                        <h2>Ficha seleccionada</h2>
                        <Boton
                            variant="outlined"
                            onClick={() => {
                                fn_asignarSeleccionado(null);
                                fn_asignarDetalle(null);
                            }}
                        >
                            Cerrar ficha
                        </Boton>
                    </div>
                    <DatosCct row={v_seleccionado} />
                    {kind === "agentes" && (
                        <AsignacionesAgenteCct
                            key={(v_seleccionado.TIPO_AGENTE || "sin-tipo") + "-" + v_seleccionado.CHAPA}
                            agente={v_seleccionado}
                        />
                    )}
                    {v_detalle &&
                        Object.entries(v_detalle).map(([k, v]) =>
                            Array.isArray(v) ? (
                                <section key={k}>
                                    <h3>
                                        {k === "capacitaciones"
                                            ? "Capacitaciones"
                                            : k === "tarjetones"
                                              ? "Tarjetones"
                                              : k === "datos"
                                                ? "Datos del agente"
                                                : k === "empleados"
                                                  ? "Datos laborales y vínculos"
                                                  : k === "asignaciones"
                                                    ? "Asignaciones de remisiones"
                                                    : k}
                                    </h3>
                                    <TablaCct items={v as FilaCct[]} />
                                </section>
                            ) : null,
                        )}
                </section>
            )}
        </>
    );
}
function EspacioCct({ module }: { module: string }) {
    const [v_reporte, fn_asignarReporte] = useState("cepos");
    const v_parametros = useSearchParams();
    // La pestaña sale de la URL (?vista=…), así se puede compartir o volver atrás.
    const v_vista = v_parametros.get("vista");
    const v_pestana =
        v_vista && ["remisiones", "vehiculos", "pilotos", "agentes"].includes(v_vista)
            ? v_vista
            : "remisiones";
    const v_consulta = useConsultaPlataforma<ArranqueCct>("/cct/bootstrap?modulo=" + module);
    const v_arranque = v_consulta.data ?? null;
    const v_error = v_consulta.error ? fn_obtenerErrorCct(v_consulta.error) : "";
    const fn_cargar = () => v_consulta.refetch();
    if (v_error)
        return (
            <section className={styles.card}>
                <h2>No se pudo abrir CCT</h2>
                <p role="alert" className={styles.error}>
                    {v_error}
                </p>
                <Boton variant="outlined" onClick={() => void fn_cargar()}>
                    Reintentar CCT
                </Boton>
            </section>
        );
    if (!v_arranque) return <Esqueleto variant="detail" label="Preparando CCT…" />;
    return (
        <div className={styles.page + " " + local.workspace}>
            <nav className={local.workspaceNav} aria-label="Áreas de CCT">
                <div>
                    {[
                        ["remisiones", "Solvencia"],
                        ["vehiculos", "Vehículos"],
                        ["pilotos", "Pilotos"],
                        ["agentes", "Agentes"],
                    ].map(([key, label]) => (
                        <Link
                            aria-current={
                                module === "cct-consultas" && v_pestana === key ? "page" : undefined
                            }
                            key={key}
                            href={"/home/cct/consultas/cct-consultas?vista=" + key}
                        >
                            {label}
                        </Link>
                    ))}
                    <Link
                        aria-current={module === "cct-cepos" ? "page" : undefined}
                        href="/home/cct/formularios/cct-cepos"
                    >
                        Cepos
                    </Link>
                    <Link
                        aria-current={module === "cct-reportes" ? "page" : undefined}
                        href="/home/cct/reportes/cct-reportes"
                    >
                        Reportes
                    </Link>
                </div>
            </nav>
            {module === "cct-consultas" ? (
                <>
                    {v_pestana === "remisiones" ? (
                        <Remisiones bootstrap={v_arranque} />
                    ) : (
                        <Directorio key={v_pestana} kind={v_pestana as "vehiculos" | "pilotos" | "agentes"} />
                    )}
                </>
            ) : module === "cct-reportes" ? (
                <>
                    <div className={local.reportChoices} aria-label="Reportes disponibles">
                        <button
                            aria-pressed={v_reporte === "cepos"}
                            onClick={() => fn_asignarReporte("cepos")}
                        >
                            <strong>Reporte operativo de cepos</strong>
                            <span>
                                Avisos por período, estado y agente. Pagos y liberaciones registrados, resumen
                                y exportación completa.
                            </span>
                        </button>
                        <button
                            aria-pressed={v_reporte === "cuenta"}
                            onClick={() => fn_asignarReporte("cuenta")}
                        >
                            <strong>Estado de cuenta por placa</strong>
                            <span>
                                Documento de remisiones por fuente para revisar, descargar e imprimir.
                            </span>
                        </button>
                    </div>
                    {v_reporte === "cepos" ? (
                        <ReporteCepoCct />
                    ) : (
                        <Remisiones bootstrap={v_arranque} report />
                    )}
                </>
            ) : (
                <CeposCct bootstrap={v_arranque} />
            )}
            <p className={local.hint}>
                <Link href="/aplicaciones">Volver a aplicaciones</Link>
            </p>
        </div>
    );
}
export function CctConsultas() {
    return <EspacioCct module="cct-consultas" />;
}
export function CctFormularios() {
    return <EspacioCct module="cct-cepos" />;
}
export function CctReportes() {
    return <EspacioCct module="cct-reportes" />;
}
