"use client";
import { useConsultaPlataforma } from "@/compartido/plataforma/consulta";

import { useState, type FormEvent } from "react";
import { Boton } from "@/components/atoms/Boton";
import { ErrorPlataforma } from "@/compartido/plataforma/cliente";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import local from "./EspacioNotificacionesTrabajador.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";

const CANALES = {
    CORREO: "Multas",
    VIVI_PMT_CORREO: "Multas de Avísame",
    VIVI_DENUNCIA_CORREO: "Avisos VIVI",
    VIVI_NOTICIA_PUSH: "Noticias",
} as const;
type Canal = keyof typeof CANALES;
const RESULTADOS = {
    SMTP: "Aceptados por SMTP",
    DSN_POSITIVO: "DSN positivo",
    ENTREGADO: "Entregados",
    REBOTADO: "Rebotados",
    BUZON_INEXISTENTE: "Buzón inexistente",
} as const;
type Resultado = keyof typeof RESULTADOS;
type Seccion = "resumen" | "resultados" | "cola" | "multa";
type ElementoCorreo = Pick<ElementoCola, "ciudad" | "serie" | "remision"> & {
    mensaje: string | null;
    smtpEn: string | null;
    destinoAcepto: boolean;
    entregado: boolean;
    rebotado: boolean;
    buzonInexistente: boolean;
};
type ResumenCorreo = {
    canal: Canal;
    enviados: number;
    destinoAcepto: number;
    entregados: number;
    rebotados: number;
    buzonInexistente: number;
    sinCorreo: number;
};
type Resumen = {
    correo: ResumenCorreo[];
    noticias: { enviados: number; recibos: number; invalidos: number; inciertos: number };
    pendientes: { canal: Canal; total: number }[];
};
type ElementoCola = {
    id: string;
    evento: string;
    canal: Canal;
    estado: string;
    intentos: number;
    ciudad: number | null;
    serie: string | null;
    remision: number | null;
    proximoIntento: string | null;
    completadoEn: string | null;
    codigo: string | null;
};
type Pagina<T> = { items: T[]; offset: number; hayMas: boolean };
type ResultadosCorreo = Pagina<ElementoCorreo & { canal: Canal; caso: string | null }>;
type Multa = {
    hayMas: boolean;
    cola: ElementoCola[];
    notificaciones: (ElementoCorreo & {
        id: string;
        canal: Canal;
        estado: string;
    })[];
};
const ETIQUETAS = new Intl.DateTimeFormat("es-GT", {
    timeZone: "America/Guatemala",
    dateStyle: "short",
    timeStyle: "short",
});
const CIVIL = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Guatemala" });
const fn_obtenerHora = (value: string | null) =>
    value && Number.isFinite(Date.parse(value)) ? ETIQUETAS.format(new Date(value)) : "—";
const CONTEO = new Intl.NumberFormat("es-GT");
const fn_obtenerEstado = (value: string) => value.replaceAll("_", " ");
const fn_obtenerClaveMulta = (row: Pick<ElementoCola, "ciudad" | "serie" | "remision">) =>
    row.serie && row.remision ? [row.ciudad, row.serie, row.remision].filter(Boolean).join("-") : "—";
const fn_obtenerEstadoDsn = (row: ElementoCorreo) =>
    row.buzonInexistente
        ? "Buzón inexistente"
        : row.rebotado
          ? "Rebotado"
          : row.entregado
            ? "Entregado"
            : row.destinoAcepto
              ? "Aceptado por destino"
              : "Sin respuesta DSN registrada";
const fn_obtenerTextoError = (e: unknown) =>
    (e instanceof Error ? e.message : "No se pudo cargar la consulta.") +
    (e instanceof ErrorPlataforma && e.reference ? " Referencia " + e.reference : "");

function TablaCola({ rows, inspect }: { rows: ElementoCola[]; inspect?: (q: string) => void }) {
    if (!rows.length) return <p className={styles.muted}>No hay resultados para esta búsqueda.</p>;
    return (
        <div className={styles.tableRegion}>
            <table className={styles.table} aria-label="Procesamientos en la cola">
                <thead>
                    <tr>
                        <th>Evento</th>
                        <th>Canal</th>
                        <th>Multa</th>
                        <th>Estado</th>
                        <th>Intentos</th>
                        <th>Próximo intento</th>
                        <th>Completado</th>
                        <th>Último código</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row) => {
                        const v_clave = fn_obtenerClaveMulta(row);
                        return (
                            <tr key={row.id}>
                                <td>{row.evento}</td>
                                <td>{CANALES[row.canal]}</td>
                                <td>
                                    {inspect && v_clave !== "—" ? (
                                        <button
                                            className={local.link}
                                            type="button"
                                            onClick={() => inspect(v_clave)}
                                        >
                                            {v_clave}
                                        </button>
                                    ) : (
                                        v_clave
                                    )}
                                </td>
                                <td>{fn_obtenerEstado(row.estado)}</td>
                                <td>{row.intentos}</td>
                                <td>{fn_obtenerHora(row.proximoIntento)}</td>
                                <td>{fn_obtenerHora(row.completadoEn)}</td>
                                <td>{row.codigo || "—"}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

function Paginas({
    offset,
    hayMas,
    onChange,
}: {
    offset: number;
    hayMas: boolean;
    onChange: (offset: number) => void;
}) {
    if (!offset && !hayMas) return null;
    return (
        <div className={local.tabs}>
            {offset > 0 && (
                <Boton type="button" variant="outlined" onClick={() => onChange(Math.max(0, offset - 30))}>
                    Anterior
                </Boton>
            )}
            {hayMas && (
                <Boton type="button" variant="outlined" onClick={() => onChange(offset + 30)}>
                    Siguiente
                </Boton>
            )}
        </div>
    );
}

export function EspacioNotificacionesTrabajador() {
    const [v_pestana, fn_asignarPestana] = useState<Seccion>("resumen");
    const [v_periodo, fn_asignarPeriodo] = useState(() => ({
        desde: CIVIL.format(new Date(Date.now() - 6 * 86400000)),
        hasta: CIVIL.format(new Date()),
    }));
    const [v_periodoResumen, fn_asignarPeriodoResumen] = useState(v_periodo);
    const [v_canalResultado, fn_asignarCanalResultado] = useState<Canal>("CORREO");
    const [v_resultado, fn_asignarResultado] = useState<Resultado>("DSN_POSITIVO");
    const [v_consultaResultado, fn_asignarConsultaResultado] = useState({
        ...v_periodo,
        canal: v_canalResultado,
        resultado: v_resultado,
        offset: "0",
    });
    const [v_filtros, fn_asignarFiltros] = useState({ q: "", canal: "", estado: "" });
    const [v_consultaCola, fn_asignarConsultaCola] = useState({ ...v_filtros, offset: "0" });
    const [v_entradaMulta, fn_asignarEntradaMulta] = useState("");
    const [v_consultaMulta, fn_asignarConsultaMulta] = useState<{ q: string } | null>(null);
    // Una consulta por pestaña, con los filtros aplicados («Consultar»); cada cambio pide datos nuevos.
    const fn_obtenerRutaNotificacion = (path: string, values: Record<string, string>) =>
        "/worker-notifications/" + path + "?" + new URLSearchParams(values);
    const v_consultaResumen = useConsultaPlataforma<Resumen>(
        v_pestana === "resumen" ? fn_obtenerRutaNotificacion("summary", v_periodoResumen) : null,
    );
    const v_solicitudCola = useConsultaPlataforma<Pagina<ElementoCola>>(
        v_pestana === "cola" ? fn_obtenerRutaNotificacion("pending", v_consultaCola) : null,
    );
    const v_consultaResultados = useConsultaPlataforma<ResultadosCorreo>(
        v_pestana === "resultados" ? fn_obtenerRutaNotificacion("results", v_consultaResultado) : null,
    );
    const v_solicitudMulta = useConsultaPlataforma<Multa>(
        v_pestana === "multa" && v_consultaMulta ? fn_obtenerRutaNotificacion("fine", v_consultaMulta) : null,
    );
    const v_resumen = v_consultaResumen.data ?? null;
    const v_cola = v_solicitudCola.data ?? null;
    const v_resultadosCorreo = v_consultaResultados.data ?? null;
    const v_multa = v_solicitudMulta.data ?? null;
    const v_activo =
        v_pestana === "resumen"
            ? v_consultaResumen
            : v_pestana === "cola"
              ? v_solicitudCola
              : v_pestana === "resultados"
                ? v_consultaResultados
                : v_solicitudMulta;
    const v_estaPendiente = v_activo.isFetching;
    const v_error = v_activo.error ? fn_obtenerTextoError(v_activo.error) : "";
    function fn_inspeccionar(key: string) {
        fn_asignarEntradaMulta(key);
        fn_asignarConsultaMulta({ q: key });
        fn_asignarPestana("multa");
    }
    function fn_inspeccionarResultados(canal: Canal, resultado: Resultado) {
        fn_asignarCanalResultado(canal);
        fn_asignarResultado(resultado);
        fn_asignarConsultaResultado({ ...v_periodoResumen, canal, resultado, offset: "0" });
        fn_asignarPestana("resultados");
    }
    function fn_alBuscar(event: FormEvent) {
        event.preventDefault();
        if (v_pestana === "resumen") {
            fn_asignarPeriodoResumen({ ...v_periodo });
        }
        if (v_pestana === "cola") {
            fn_asignarConsultaCola({ ...v_filtros, offset: "0" });
        }
        if (v_pestana === "resultados") fn_inspeccionarResultados(v_canalResultado, v_resultado);
        if (v_pestana === "multa" && v_entradaMulta.trim()) fn_inspeccionar(v_entradaMulta.trim());
    }
    const fn_obtenerSiguiente = (offset: number) => {
        fn_asignarConsultaCola({ ...v_consultaCola, offset: String(offset) });
    };
    return (
        <section className={styles.page}>
            <nav aria-label="Vistas del reporte" className={local.tabs}>
                {(
                    [
                        ["resumen", "Resumen"],
                        ["resultados", "Resultados de correo"],
                        ["cola", "Cola pendiente"],
                        ["multa", "Buscar multa"],
                    ] as const
                ).map(([key, label]) => (
                    <Boton
                        key={key}
                        type="button"
                        variant={v_pestana === key ? "contained" : "outlined"}
                        aria-pressed={v_pestana === key}
                        onClick={() =>
                            key === "resultados"
                                ? fn_inspeccionarResultados(v_canalResultado, v_resultado)
                                : fn_asignarPestana(key)
                        }
                    >
                        {label}
                    </Boton>
                ))}
            </nav>
            <form className={local.filters} onSubmit={fn_alBuscar} aria-label="Filtros de notificaciones">
                {v_pestana === "resumen" && (
                    <>
                        <label className={styles.field}>
                            Desde
                            <input
                                required
                                type="date"
                                className={styles.control}
                                value={v_periodo.desde}
                                onChange={(e) => fn_asignarPeriodo({ ...v_periodo, desde: e.target.value })}
                            />
                        </label>
                        <label className={styles.field}>
                            Hasta
                            <input
                                required
                                type="date"
                                min={v_periodo.desde}
                                className={styles.control}
                                value={v_periodo.hasta}
                                onChange={(e) => fn_asignarPeriodo({ ...v_periodo, hasta: e.target.value })}
                            />
                        </label>
                    </>
                )}
                {v_pestana === "cola" && (
                    <>
                        <label className={styles.field}>
                            Multa o número de evento
                            <input
                                className={styles.control}
                                placeholder="V-40"
                                maxLength={24}
                                value={v_filtros.q}
                                onChange={(e) => fn_asignarFiltros({ ...v_filtros, q: e.target.value })}
                            />
                        </label>
                        <label className={styles.field}>
                            Canal
                            <select
                                className={styles.control}
                                value={v_filtros.canal}
                                onChange={(e) => fn_asignarFiltros({ ...v_filtros, canal: e.target.value })}
                            >
                                <option value="">Todos</option>
                                {Object.entries(CANALES).map(([value, label]) => (
                                    <option value={value} key={value}>
                                        {label}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className={styles.field}>
                            Estado
                            <select
                                className={styles.control}
                                value={v_filtros.estado}
                                onChange={(e) => fn_asignarFiltros({ ...v_filtros, estado: e.target.value })}
                            >
                                <option value="">Todos</option>
                                <option value="PENDIENTE">Pendiente</option>
                                <option value="REINTENTO">Reintento</option>
                                <option value="EN_PROCESO">En proceso</option>
                            </select>
                        </label>
                    </>
                )}
                {v_pestana === "resultados" && (
                    <>
                        <label className={styles.field}>
                            Canal
                            <select
                                className={styles.control}
                                value={v_canalResultado}
                                onChange={(e) => fn_asignarCanalResultado(e.target.value as Canal)}
                            >
                                {Object.entries(CANALES)
                                    .filter(([key]) => key !== "VIVI_NOTICIA_PUSH")
                                    .map(([key, label]) => (
                                        <option key={key} value={key}>
                                            {label}
                                        </option>
                                    ))}
                            </select>
                        </label>
                        <label className={styles.field}>
                            Resultado
                            <select
                                className={styles.control}
                                value={v_resultado}
                                onChange={(e) => fn_asignarResultado(e.target.value as Resultado)}
                            >
                                {Object.entries(RESULTADOS).map(([key, label]) => (
                                    <option key={key} value={key}>
                                        {label}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </>
                )}
                {v_pestana === "multa" && (
                    <label className={styles.field}>
                        Serie y número
                        <input
                            required
                            className={styles.control}
                            maxLength={24}
                            placeholder="V-40 o 1-V-40"
                            value={v_entradaMulta}
                            onChange={(e) => fn_asignarEntradaMulta(e.target.value)}
                        />
                    </label>
                )}
                <Boton type="submit" state={v_estaPendiente ? "disabled" : "default"}>
                    {v_pestana === "resumen" ? "Actualizar" : "Buscar"}
                </Boton>
            </form>
            {v_error && (
                <p role="alert" className={styles.error}>
                    {v_error}
                </p>
            )}
            {v_estaPendiente && (
                <Esqueleto variant="table" rows={5} label="Cargando la cola de notificaciones…" />
            )}
            {v_pestana === "resumen" && v_resumen && !v_error && (
                <div className={local.sections}>
                    <section className={styles.card}>
                        <h3>
                            Correo · {v_periodoResumen.desde} a {v_periodoResumen.hasta}
                        </h3>
                        <p className={styles.muted}>
                            Los envíos se cuentan cuando SMTP los acepta. Los resultados DSN se actualizan al
                            recibir respuesta. Un buzón inexistente también cuenta como rebote.
                        </p>
                        <div className={styles.tableRegion}>
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>Canal</th>
                                        <th>Aceptados por SMTP</th>
                                        <th>DSN positivo</th>
                                        <th>Entregados</th>
                                        <th>Rebotados</th>
                                        <th>Buzón inexistente</th>
                                        <th>Sin correo registrado</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {v_resumen.correo.map((row) => (
                                        <tr key={row.canal}>
                                            <th scope="row">{CANALES[row.canal]}</th>
                                            {(
                                                [
                                                    ["SMTP", row.enviados],
                                                    ["DSN_POSITIVO", row.destinoAcepto],
                                                    ["ENTREGADO", row.entregados],
                                                    ["REBOTADO", row.rebotados],
                                                    ["BUZON_INEXISTENTE", row.buzonInexistente],
                                                ] as const
                                            ).map(([resultado, total]) => (
                                                <td key={resultado}>
                                                    {total ? (
                                                        <button
                                                            type="button"
                                                            className={local.link}
                                                            aria-label={
                                                                RESULTADOS[resultado] +
                                                                " · " +
                                                                CANALES[row.canal] +
                                                                " · " +
                                                                CONTEO.format(total)
                                                            }
                                                            onClick={() =>
                                                                fn_inspeccionarResultados(
                                                                    row.canal,
                                                                    resultado,
                                                                )
                                                            }
                                                        >
                                                            {CONTEO.format(total)}
                                                        </button>
                                                    ) : (
                                                        "0"
                                                    )}
                                                </td>
                                            ))}
                                            <td>{CONTEO.format(row.sinCorreo)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                    <section className={styles.card}>
                        <h3>Noticias push</h3>
                        <p className={styles.muted}>
                            Según la última actualización del envío en el período. El recibo de Expo confirma
                            el procesamiento por el proveedor.
                        </p>
                        <dl className={local.metrics}>
                            <div>
                                <dt>Aceptados por Expo</dt>
                                <dd>{CONTEO.format(v_resumen.noticias.enviados)}</dd>
                            </div>
                            <div>
                                <dt>Recibos confirmados</dt>
                                <dd>{CONTEO.format(v_resumen.noticias.recibos)}</dd>
                            </div>
                            <div>
                                <dt>Rechazados</dt>
                                <dd>{CONTEO.format(v_resumen.noticias.invalidos)}</dd>
                            </div>
                            <div>
                                <dt>Resultado incierto</dt>
                                <dd>{CONTEO.format(v_resumen.noticias.inciertos)}</dd>
                            </div>
                        </dl>
                    </section>
                    <section className={styles.card}>
                        <h3>Cola actual</h3>
                        <dl className={local.metrics}>
                            {v_resumen.pendientes.map(({ canal, total }) => (
                                <div key={canal}>
                                    <dt>{CANALES[canal]}</dt>
                                    <dd>{CONTEO.format(total)}</dd>
                                </div>
                            ))}
                        </dl>
                        <Boton type="button" variant="outlined" onClick={() => fn_asignarPestana("cola")}>
                            Ver cola pendiente
                        </Boton>
                    </section>
                </div>
            )}
            {v_pestana === "cola" && v_cola && !v_error && (
                <section className={styles.card}>
                    <TablaCola rows={v_cola.items} inspect={fn_inspeccionar} />
                    <Paginas {...v_cola} onChange={fn_obtenerSiguiente} />
                </section>
            )}
            {v_pestana === "resultados" && v_resultadosCorreo && !v_error && (
                <section className={styles.card}>
                    <h3>
                        {RESULTADOS[v_consultaResultado.resultado]} · {CANALES[v_consultaResultado.canal]}
                    </h3>
                    <p className={styles.muted}>
                        {v_consultaResultado.desde} a {v_consultaResultado.hasta}
                    </p>
                    {!v_resultadosCorreo.items.length ? (
                        <p className={styles.muted}>No hay mensajes con ese resultado.</p>
                    ) : (
                        <div className={styles.tableRegion}>
                            <table className={styles.table} aria-label="Resultados de correo">
                                <thead>
                                    <tr>
                                        <th>Mensaje</th>
                                        <th>Multa o aviso</th>
                                        <th>Aceptado SMTP</th>
                                        <th>Resultado DSN</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {v_resultadosCorreo.items.map((row) => {
                                        const v_clave = fn_obtenerClaveMulta(row);
                                        return (
                                            <tr key={row.mensaje}>
                                                <td>{row.mensaje}</td>
                                                <td>
                                                    {v_clave === "—" ? (
                                                        row.caso ? (
                                                            "Aviso " + row.caso
                                                        ) : (
                                                            "—"
                                                        )
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            className={local.link}
                                                            onClick={() => fn_inspeccionar(v_clave)}
                                                        >
                                                            {v_clave}
                                                        </button>
                                                    )}
                                                </td>
                                                <td>{fn_obtenerHora(row.smtpEn)}</td>
                                                <td>{fn_obtenerEstadoDsn(row)}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                    <Paginas
                        {...v_resultadosCorreo}
                        onChange={(offset) => {
                            fn_asignarConsultaResultado({ ...v_consultaResultado, offset: String(offset) });
                        }}
                    />
                </section>
            )}
            {v_pestana === "multa" && v_multa && !v_error && (
                <div className={local.sections}>
                    <section className={styles.card}>
                        <h3>Notificaciones de {v_consultaMulta?.q}</h3>
                        {!v_multa.notificaciones.length ? (
                            <p className={styles.muted}>
                                La multa no tiene una notificación de correo registrada.
                            </p>
                        ) : (
                            <div className={styles.tableRegion}>
                                <table className={styles.table}>
                                    <thead>
                                        <tr>
                                            <th>Multa</th>
                                            <th>Canal</th>
                                            <th>Notificación</th>
                                            <th>Estado</th>
                                            <th>Aceptado SMTP</th>
                                            <th>Resultado DSN</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {v_multa.notificaciones.map((row) => (
                                            <tr key={[row.id, row.mensaje].join("-")}>
                                                <td>{fn_obtenerClaveMulta(row)}</td>
                                                <td>{CANALES[row.canal]}</td>
                                                <td>{row.id}</td>
                                                <td>{fn_obtenerEstado(row.estado)}</td>
                                                <td>{fn_obtenerHora(row.smtpEn)}</td>
                                                <td>{fn_obtenerEstadoDsn(row)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                        {v_multa.hayMas && (
                            <p className={styles.muted}>
                                Se muestran hasta 30 resultados de cada tipo. Incluye la ciudad para precisar
                                la búsqueda.
                            </p>
                        )}
                    </section>
                    <section className={styles.card}>
                        <h3>Estado en la cola</h3>
                        <TablaCola rows={v_multa.cola} />
                    </section>
                </div>
            )}
        </section>
    );
}
