"use client";
import { useConsultaPlataforma } from "@/compartido/plataforma/consulta";
import { useEffect, useMemo, useRef, useState, useEffectEvent } from "react";
import { VentanaEmergente } from "@/components/atoms/VentanaEmergente";
import { AnalisisEvidencias } from "@/features/juzgado/pantallas/DetalleJUZ01/AnalisisEvidencias";
import type { AnalisisEvidencias as Analisis } from "@/features/juzgado/servicios/graphql/juzgado";
import { Boton } from "@/components/atoms/Boton";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import {
    fn_ejecutarComandoPlataforma,
    fn_consultarPlataforma,
    ErrorPlataforma,
} from "@/compartido/plataforma/cliente";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import local from "./EspacioPmtVivi.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";
type Caso = {
    ID: string;
    CODIGO_CASO: string;
    USO_PLACA: string;
    PLACA: string;
    REGLA: number;
    ESTADO: string;
    VERSION: number;
    FECHA_HECHO: string;
    PROCEDIMIENTO?: string;
    REGISTRADA_EN: string;
    REFERENCIA_LUGAR: string;
    LATITUD: number;
    LONGITUD: number;
    OBSERVACIONES?: string;
    RESERVADA_HASTA?: string;
    VIGENTE: number;
    mia: boolean;
    FUNDAMENTO?: string;
    NUMERO_REMISION?: string;
    SERIE_REMISION?: string;
    USO_PLACA_CONFIRMADO?: string;
    PLACA_CONFIRMADA?: string;
    REGLA_CONFIRMADA?: number;
    publicacionEvidencias?: { estado: string; codigo?: string | null };
};
type Archivo = { ID: string; MIME: string; BYTES: string; ESTADO: string; CAPTURADA_EN?: string | null };
type Detalle = {
    caso: Caso;
    evidencias: Archivo[];
    reglas: { REGLA: number; NOMBRE: string }[];
    analisis?: Analisis | null;
};
type Configuracion = {
    acciones: { revisar: boolean; imponer: boolean };
    permiteCorrecciones: boolean;
    emisionConfigurada: boolean;
    evidenciasConfiguradas: boolean;
    reservaMinutos: number;
};
const ESTADOS: Record<string, string> = {
    PENDIENTE: "Pendientes",
    EN_REVISION: "En revisión",
    MULTADA: "Con multa",
    DESCARTADA: "Descartados",
};
const fn_obtenerFecha = (value?: string) =>
    value
        ? new Date(value).toLocaleString("es-GT", {
              timeZone: "America/Guatemala",
              dateStyle: "medium",
              timeStyle: "short",
          })
        : "—";
const fn_obtenerTextoError = (e: unknown) =>
    (e instanceof Error ? e.message : "No se pudo consultar el reporte.") +
    (e instanceof ErrorPlataforma && e.reference ? " Referencia: " + e.reference : "");
function Evidencia({
    archivo,
    caso,
    checked,
    onCheck,
}: {
    archivo: Archivo;
    caso: string;
    checked: boolean;
    onCheck: (yes: boolean) => void;
}) {
    const [v_errorMedios, fn_asignarErrorMedios] = useState(""),
        [v_estaListo, fn_asignarEstaListo] = useState(false);
    const v_consulta = useConsultaPlataforma<Blob>(`/vivi-pmt/casos/${caso}/evidencias/${archivo.ID}`, {
        staleTime: 5 * 60_000,
    });
    // URL local del archivo descargado; se libera al cambiar de evidencia o al cerrar.
    const v_url = useMemo(
        () => (v_consulta.data ? URL.createObjectURL(v_consulta.data) : ""),
        [v_consulta.data],
    );
    useEffect(() => () => void (v_url && URL.revokeObjectURL(v_url)), [v_url]);
    const v_error = v_errorMedios || (v_consulta.error ? fn_obtenerTextoError(v_consulta.error) : "");
    const fn_reintentar = () => {
        fn_asignarErrorMedios("");
        fn_asignarEstaListo(false);
        // La revisión se vuelve a confirmar después de recargar la evidencia.
        onCheck(false);
        void v_consulta.refetch();
    };
    return (
        <article className={local.evidence}>
            <strong>
                {archivo.MIME.startsWith("video/") ? "Video" : "Fotografía"} {archivo.ID}
            </strong>
            {archivo.CAPTURADA_EN && <p className={styles.muted}>{fn_obtenerFecha(archivo.CAPTURADA_EN)}</p>}
            {v_error ? (
                <div role="alert">
                    <p>{v_error}</p>
                    <Boton variant="outlined" onClick={fn_reintentar}>
                        Reintentar evidencia
                    </Boton>
                </div>
            ) : !v_url ? (
                <Esqueleto variant="block" label="Cargando evidencia…" />
            ) : archivo.MIME.startsWith("video/") ? (
                <video
                    controls
                    preload="metadata"
                    src={v_url}
                    onLoadedMetadata={() => fn_asignarEstaListo(true)}
                    onError={() => {
                        fn_asignarEstaListo(false);
                        fn_asignarErrorMedios(
                            "No se pudo reproducir el video. Puedes descargarlo para revisarlo.",
                        );
                    }}
                />
            ) : (
                <a href={v_url} target="_blank" rel="noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element -- evidencia descargada (blob:), next/image no aplica */}
                    <img
                        src={v_url}
                        alt={`Evidencia ${archivo.ID} del reporte`}
                        onLoad={() => fn_asignarEstaListo(true)}
                        onError={() => {
                            fn_asignarEstaListo(false);
                            fn_asignarErrorMedios("No se pudo mostrar la fotografía.");
                        }}
                    />
                </a>
            )}
            {v_url && archivo.MIME.startsWith("video/") && (
                <a
                    href={v_url}
                    className={styles.link}
                    download={`evidencia-${archivo.ID}.${archivo.MIME === "video/quicktime" ? "mov" : "mp4"}`}
                    onClick={() => fn_asignarEstaListo(true)}
                >
                    Descargar video
                </a>
            )}
            <label>
                <input
                    type="checkbox"
                    disabled={!v_estaListo}
                    checked={checked}
                    onChange={(e) => onCheck(e.target.checked)}
                />{" "}
                Revisé esta evidencia
            </label>
        </article>
    );
}
export function EspacioPmtVivi() {
    const { data: v_datos } = usePlataforma();
    const [v_configuracion, fn_asignarConfiguracion] = useState<Configuracion | null>(null),
        [v_estado, fn_asignarEstado] = useState("PENDIENTE"),
        [v_textoBusqueda, fn_asignarTextoBusqueda] = useState("");
    const [v_lista, fn_asignarLista] = useState<{
            items: Caso[];
            hasMore: boolean;
            offset: number;
        } | null>(null),
        [v_detalle, fn_asignarDetalle] = useState<Detalle | null>(null);
    const [v_estaOcupado, fn_asignarEstaOcupado] = useState(false),
        [v_error, fn_asignarError] = useState(""),
        [v_mensaje, fn_asignarMensaje] = useState(""),
        [v_esIncierto, fn_asignarEsIncierto] = useState(false);
    const [v_marcado, fn_asignarMarcado] = useState<string[]>([]),
        [v_fundamento, fn_asignarFundamento] = useState(""),
        [v_uso, fn_asignarUso] = useState(""),
        [v_placa, fn_asignarPlaca] = useState(""),
        [v_regla, fn_asignarRegla] = useState("");
    const [v_reloj, fn_asignarReloj] = useState(Date.now());
    const v_solicitud = useRef<AbortController | null>(null);
    const v_activo = v_detalle?.caso;
    const v_esMio =
        !!v_activo?.mia && !!v_activo.RESERVADA_HASTA && Date.parse(v_activo.RESERVADA_HASTA) > v_reloj;
    async function fn_cargar(offset = 0, targetEstado = v_estado) {
        v_solicitud.current?.abort();
        const v_controlador = new AbortController();
        v_solicitud.current = v_controlador;
        fn_asignarEstaOcupado(true);
        fn_asignarError("");
        fn_asignarLista(null);
        try {
            if (v_textoBusqueda.trim() && v_textoBusqueda.trim().length < 3)
                throw Error("Escribe al menos tres caracteres del código o la placa completa.");
            const v_configuracionCargada = await fn_consultarPlataforma<Configuracion>(
                "/vivi-pmt/bootstrap",
                {
                    signal: v_controlador.signal,
                },
            );
            const v_resultado = await fn_consultarPlataforma<NonNullable<typeof v_lista>>(
                "/vivi-pmt/casos?" +
                    new URLSearchParams({
                        estado: targetEstado,
                        q: v_textoBusqueda.trim(),
                        offset: String(offset),
                    }),
                { signal: v_controlador.signal },
            );
            if (
                !v_resultado ||
                !Array.isArray(v_resultado.items) ||
                typeof v_resultado.hasMore !== "boolean" ||
                !Number.isSafeInteger(v_resultado.offset)
            )
                throw Error("La respuesta de la cola PMT no es válida.");
            if (!v_controlador.signal.aborted) {
                fn_asignarConfiguracion(v_configuracionCargada);
                fn_asignarLista(v_resultado);
            }
        } catch (e) {
            if (!v_controlador.signal.aborted) fn_asignarError(fn_obtenerTextoError(e));
        } finally {
            if (!v_controlador.signal.aborted) fn_asignarEstaOcupado(false);
        }
    }
    const fn_cargarEnMontaje = useEffectEvent(() => void fn_cargar());
    useEffect(() => {
        fn_cargarEnMontaje();
        const v_temporizador = setInterval(() => fn_asignarReloj(Date.now()), 15000);
        const v_actual = v_solicitud;
        return () => {
            v_actual.current?.abort();
            clearInterval(v_temporizador);
        };
    }, []);
    async function fn_abrir(id: string, preserve = false) {
        v_solicitud.current?.abort();
        const v_controlador = new AbortController();
        v_solicitud.current = v_controlador;
        fn_asignarEstaOcupado(true);
        fn_asignarError("");
        fn_asignarMensaje("");
        try {
            const v_siguiente = await fn_consultarPlataforma<Detalle>(`/vivi-pmt/casos/${id}`, {
                signal: v_controlador.signal,
            });
            if (
                !v_siguiente?.caso ||
                !Array.isArray(v_siguiente.evidencias) ||
                !Array.isArray(v_siguiente.reglas)
            )
                throw Error("La respuesta del expediente no es válida.");
            if (v_controlador.signal.aborted) return;
            fn_asignarDetalle(v_siguiente);
            fn_asignarEsIncierto(false);
            fn_asignarReloj(Date.now());
            if (!preserve) {
                fn_asignarMarcado([]);
                fn_asignarFundamento("");
                fn_asignarUso(v_siguiente.caso.USO_PLACA);
                fn_asignarPlaca(v_siguiente.caso.PLACA);
                fn_asignarRegla(String(v_siguiente.caso.REGLA));
            }
        } catch (e) {
            if (!v_controlador.signal.aborted) fn_asignarError(fn_obtenerTextoError(e));
        } finally {
            if (!v_controlador.signal.aborted) fn_asignarEstaOcupado(false);
        }
    }
    const [v_estaDecisionAbierta, fn_asignarEstaDecisionAbierta] = useState(false);
    const v_decisionEnCurso = useRef(false);

    async function fn_cambiar(
        action: "reservar" | "liberar" | "decidir",
        decision?: "IMPONER" | "DESCARTAR",
    ) {
        if (!v_activo || v_estaOcupado || !v_datos || v_decisionEnCurso.current) return;
        v_decisionEnCurso.current = true;
        if (decision) fn_asignarEstaDecisionAbierta(false);
        fn_asignarEstaOcupado(true);
        fn_asignarError("");
        fn_asignarMensaje("");
        try {
            const v_carga: Record<string, unknown> = {
                version: v_activo.VERSION,
            };
            if (decision)
                Object.assign(v_carga, {
                    decision,
                    fundamento: v_fundamento,
                    evidenciasRevisadas: v_marcado,
                    ...(v_configuracion?.permiteCorrecciones
                        ? { usoPlaca: v_uso, placa: v_placa, regla: Number(v_regla) }
                        : {}),
                });
            const v_fila = await fn_ejecutarComandoPlataforma<Caso>(
                `/vivi-pmt/casos/${v_activo.ID}/${action}`,
                "POST",
                { version: 2, data: v_carga },
                !!v_datos.actor.admin,
                decision === "IMPONER"
                    ? "Imponer multa del reporte Avísame"
                    : decision === "DESCARTAR"
                      ? "Descartar reporte Avísame"
                      : "Actualizar reserva de revisión",
            );
            fn_asignarDetalle((previous) => (previous ? { ...previous, caso: v_fila } : null));
            fn_asignarEsIncierto(false);
            fn_asignarReloj(Date.now());
            fn_asignarMensaje(
                action === "reservar"
                    ? "Caso reservado por 15 minutos. Puedes renovar la reserva mientras revisas."
                    : action === "liberar"
                      ? "Reporte devuelto a la cola de pendientes."
                      : decision === "IMPONER"
                        ? "Multa emitida. La notificación incluirá las evidencias del reporte."
                        : "Reporte descartado y fundamentado.",
            );
        } catch (e) {
            fn_asignarError(fn_obtenerTextoError(e));
            fn_asignarEsIncierto(true);
        } finally {
            v_decisionEnCurso.current = false;
            fn_asignarEstaOcupado(false);
        }
    }
    const v_esRevisado =
        !!v_detalle?.evidencias.length &&
        v_detalle.evidencias.every((f) => v_marcado.includes(f.ID) && f.ESTADO === "DISPONIBLE");
    const v_puedeDecidir =
        v_esMio && v_esRevisado && v_fundamento.trim().length >= 10 && !v_estaOcupado && !v_esIncierto;
    return (
        <div className={styles.page}>
            <div className={styles.toolbar}>
                <div>
                    <h2>{v_activo ? "Revisión del reporte" : "Bandeja de reportes"}</h2>
                    <p className={styles.muted}>
                        Revisa el lugar, la placa y las evidencias antes de decidir si corresponde imponer una
                        multa.
                    </p>
                </div>
                {v_activo && (
                    <Boton
                        variant="outlined"
                        state={v_estaOcupado ? "disabled" : "default"}
                        onClick={() => {
                            fn_asignarDetalle(null);
                            fn_asignarMensaje("");
                            fn_asignarError("");
                            void fn_cargar();
                        }}
                    >
                        Volver a reportes
                    </Boton>
                )}
            </div>
            {v_error && (
                <div role="alert" className={styles.error}>
                    {v_error}
                    {v_esIncierto && (
                        <p>
                            Consulta el estado del caso antes de repetir la acción. Se conserva tu fundamento.
                        </p>
                    )}
                </div>
            )}
            {v_mensaje && (
                <div role="status" className={styles.success}>
                    {v_mensaje}
                </div>
            )}
            {!v_activo ? (
                <section className={styles.listPanel} aria-label="Cola de reportes">
                    <form
                        className={local.filters}
                        onSubmit={(e) => {
                            e.preventDefault();
                            void fn_cargar();
                        }}
                    >
                        <label className={styles.field}>
                            Estado
                            <select
                                className={styles.control}
                                value={v_estado}
                                disabled={v_estaOcupado}
                                onChange={(e) => {
                                    fn_asignarEstado(e.target.value);
                                    void fn_cargar(0, e.target.value);
                                }}
                            >
                                {Object.entries(ESTADOS).map(([key, label]) => (
                                    <option key={key} value={key}>
                                        {label}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className={styles.field}>
                            Código del caso o placa
                            <input
                                className={styles.control}
                                value={v_textoBusqueda}
                                onChange={(e) => fn_asignarTextoBusqueda(e.target.value)}
                                placeholder="Primeros 3 caracteres, código completo o placa"
                                maxLength={40}
                            />
                        </label>
                        <Boton type="submit" state={v_estaOcupado ? "disabled" : "default"}>
                            Consultar reportes
                        </Boton>
                    </form>
                    {v_estaOcupado && <Esqueleto variant="table" rows={5} label="Consultando reportes…" />}
                    {!v_configuracion && v_error && (
                        <Boton variant="outlined" onClick={() => void fn_cargar()}>
                            Reintentar consulta
                        </Boton>
                    )}
                    {v_lista && (
                        <>
                            <div className={styles.tableRegion}>
                                <table className={styles.table}>
                                    <thead>
                                        <tr>
                                            <th>Placa</th>
                                            <th>Caso</th>
                                            <th>Hecho</th>
                                            <th>Recepción</th>
                                            <th>Revisión</th>
                                            <th>Acción</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {v_lista.items.map((row) => (
                                            <tr key={row.ID}>
                                                <td>
                                                    <strong>
                                                        {row.USO_PLACA} · {row.PLACA}
                                                    </strong>
                                                </td>
                                                <td className={local.code}>{row.CODIGO_CASO}</td>
                                                <td>{fn_obtenerFecha(row.FECHA_HECHO)}</td>
                                                <td>{fn_obtenerFecha(row.REGISTRADA_EN)}</td>
                                                <td>
                                                    {row.mia
                                                        ? "Tu reserva"
                                                        : row.ESTADO === "EN_REVISION"
                                                          ? Number(row.VIGENTE)
                                                              ? "Reservado por otro agente"
                                                              : "Reserva vencida"
                                                          : ESTADOS[row.ESTADO]}
                                                </td>
                                                <td>
                                                    <Boton
                                                        variant="outlined"
                                                        state={v_estaOcupado ? "disabled" : "default"}
                                                        onClick={() => void fn_abrir(row.ID)}
                                                    >
                                                        Abrir reporte
                                                    </Boton>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {!v_lista.items.length && <p>No hay reportes en este estado.</p>}
                            </div>
                            <div className={styles.actions}>
                                <Boton
                                    variant="outlined"
                                    state={v_estaOcupado || v_lista.offset === 0 ? "disabled" : "default"}
                                    onClick={() => void fn_cargar(Math.max(0, v_lista.offset - 30))}
                                >
                                    Anterior
                                </Boton>
                                <Boton
                                    variant="outlined"
                                    state={v_estaOcupado || !v_lista.hasMore ? "disabled" : "default"}
                                    onClick={() => void fn_cargar(v_lista.offset + 30)}
                                >
                                    Siguiente
                                </Boton>
                            </div>
                        </>
                    )}
                </section>
            ) : (
                <>
                    <section className={styles.listPanel}>
                        <div className={styles.toolbar}>
                            <div>
                                <h3>
                                    {v_activo.USO_PLACA} · {v_activo.PLACA}
                                </h3>
                                <span className={local.code}>{v_activo.CODIGO_CASO}</span>
                            </div>
                            <Boton
                                variant="outlined"
                                state={v_estaOcupado ? "disabled" : "default"}
                                onClick={() => void fn_abrir(v_activo.ID, true)}
                            >
                                Consultar estado actual
                            </Boton>
                        </div>
                        <dl className={local.facts}>
                            <div>
                                <dt>
                                    {v_activo.PROCEDIMIENTO === "REVISION_PMT_V2"
                                        ? "Fecha de captura"
                                        : "Fecha declarada"}
                                </dt>
                                <dd>{fn_obtenerFecha(v_activo.FECHA_HECHO)}</dd>
                            </div>
                            <div>
                                <dt>Recibido</dt>
                                <dd>{fn_obtenerFecha(v_activo.REGISTRADA_EN)}</dd>
                            </div>
                            <div>
                                <dt>Falta reportada</dt>
                                <dd>
                                    {v_detalle?.reglas.find((r) => Number(r.REGLA) === Number(v_activo.REGLA))
                                        ?.NOMBRE || v_activo.REGLA}
                                </dd>
                            </div>
                            <div>
                                <dt>
                                    {v_activo.PROCEDIMIENTO === "REVISION_PMT_V2"
                                        ? "Ubicación de captura"
                                        : "Lugar declarado"}
                                </dt>
                                <dd>
                                    {v_activo.REFERENCIA_LUGAR}
                                    <br />
                                    {v_activo.LATITUD}, {v_activo.LONGITUD} ·{" "}
                                    <a
                                        target="_blank"
                                        rel="noreferrer"
                                        href={`https://www.openstreetmap.org/?mlat=${v_activo.LATITUD}&mlon=${v_activo.LONGITUD}#map=18/${v_activo.LATITUD}/${v_activo.LONGITUD}`}
                                    >
                                        Abrir mapa
                                    </a>
                                </dd>
                            </div>
                        </dl>
                        {v_activo.OBSERVACIONES && <p>{v_activo.OBSERVACIONES}</p>}

                        {["PENDIENTE", "EN_REVISION"].includes(v_activo.ESTADO) &&
                            v_configuracion?.acciones.revisar && (
                                <div className={styles.actions}>
                                    <Boton
                                        state={
                                            v_estaOcupado || (!v_esMio && Number(v_activo.VIGENTE) === 1)
                                                ? "disabled"
                                                : "default"
                                        }
                                        onClick={() => void fn_cambiar("reservar")}
                                    >
                                        {v_esMio ? "Renovar reserva" : "Tomar caso para revisión"}
                                    </Boton>
                                    {v_esMio && (
                                        <Boton
                                            variant="outlined"
                                            state={v_estaOcupado ? "disabled" : "default"}
                                            onClick={() => void fn_cambiar("liberar")}
                                        >
                                            Devolver a pendientes
                                        </Boton>
                                    )}
                                    <span>
                                        {v_esMio
                                            ? "Tu reserva vence: " + fn_obtenerFecha(v_activo.RESERVADA_HASTA)
                                            : "Toma el caso para registrar una decisión."}
                                    </span>
                                </div>
                            )}
                        {v_activo.NUMERO_REMISION && (
                            <p>
                                <strong>
                                    Multa: {v_activo.SERIE_REMISION} · {v_activo.NUMERO_REMISION}
                                </strong>{" "}
                                · {v_activo.USO_PLACA_CONFIRMADO} {v_activo.PLACA_CONFIRMADA}
                            </p>
                        )}
                        {v_activo.NUMERO_REMISION && v_activo.publicacionEvidencias && (
                            <p role="status" className={styles.muted}>
                                {v_activo.publicacionEvidencias.estado === "PUBLICADO"
                                    ? "Evidencias copiadas al archivo de la remisión."
                                    : v_activo.publicacionEvidencias.estado === "NO_PROGRAMADA"
                                      ? "La multa ya fue emitida, pero no tiene una copia de evidencias programada. Solicita la revisión del registro."
                                      : "La multa ya fue emitida. La copia de evidencias está pendiente; se reintentará automáticamente sin emitir otra multa."}
                            </p>
                        )}
                        {v_activo.FUNDAMENTO && (
                            <p>
                                <strong>Fundamento registrado:</strong> {v_activo.FUNDAMENTO}
                            </p>
                        )}
                    </section>
                    <div className={local.reviewColumns}>
                        <section className={styles.listPanel}>
                            <h3>Evidencias del reporte</h3>
                            <div className={local.evidences}>
                                {v_detalle?.evidencias.map((file) => (
                                    <Evidencia
                                        key={v_activo.ID + "-" + file.ID}
                                        caso={v_activo.ID}
                                        archivo={file}
                                        checked={v_marcado.includes(file.ID)}
                                        onCheck={(yes) =>
                                            fn_asignarMarcado((prev) =>
                                                yes
                                                    ? [...new Set([...prev, file.ID])]
                                                    : prev.filter((x) => x !== file.ID),
                                            )
                                        }
                                    />
                                ))}
                            </div>
                        </section>
                        <AnalisisEvidencias analisis={v_detalle?.analisis} autoridad="agente" />
                    </div>
                    {["PENDIENTE", "EN_REVISION"].includes(v_activo.ESTADO) &&
                        v_configuracion?.acciones.revisar && (
                            <>
                                <div className={local.decisionBar}>
                                    <p>
                                        {v_marcado.length} de {v_detalle?.evidencias.length || 0} evidencias
                                        revisadas
                                    </p>
                                    <Boton
                                        state={
                                            v_esMio && v_esRevisado && !v_estaOcupado && !v_esIncierto
                                                ? "default"
                                                : "disabled"
                                        }
                                        onClick={() => fn_asignarEstaDecisionAbierta(true)}
                                    >
                                        Registrar decisión
                                    </Boton>
                                </div>
                                <VentanaEmergente
                                    isOpen={v_estaDecisionAbierta}
                                    onClose={() => fn_asignarEstaDecisionAbierta(false)}
                                    ariaLabel="Decisión del agente"
                                    className={local.decisionDialog}
                                >
                                    <section className={local.decisionContent}>
                                        <h3>Decisión del agente</h3>
                                        {v_configuracion.permiteCorrecciones && (
                                            <>
                                                <p className={styles.muted}>
                                                    Verifica los datos para la multa. Se conserva la placa y
                                                    la falta originales del reporte.
                                                </p>
                                                <div className={local.decisionGrid}>
                                                    <label className={styles.field}>
                                                        Tipo de placa
                                                        <input
                                                            className={styles.control}
                                                            value={v_uso}
                                                            maxLength={3}
                                                            disabled={!v_esMio || v_estaOcupado}
                                                            onChange={(e) =>
                                                                fn_asignarUso(e.target.value.toUpperCase())
                                                            }
                                                        />
                                                    </label>
                                                    <label className={styles.field}>
                                                        Placa verificada
                                                        <input
                                                            className={styles.control}
                                                            value={v_placa}
                                                            maxLength={6}
                                                            disabled={!v_esMio || v_estaOcupado}
                                                            onChange={(e) =>
                                                                fn_asignarPlaca(e.target.value.toUpperCase())
                                                            }
                                                        />
                                                    </label>
                                                    <label className={styles.field}>
                                                        Infracción verificada
                                                        <select
                                                            className={styles.control}
                                                            value={v_regla}
                                                            disabled={!v_esMio || v_estaOcupado}
                                                            onChange={(e) => fn_asignarRegla(e.target.value)}
                                                        >
                                                            {v_detalle?.reglas.map((r) => (
                                                                <option key={r.REGLA} value={r.REGLA}>
                                                                    {r.NOMBRE}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </label>
                                                </div>
                                            </>
                                        )}
                                        <label className={styles.field}>
                                            Fundamento de la decisión
                                            <textarea
                                                className={styles.control}
                                                rows={4}
                                                value={v_fundamento}
                                                disabled={!v_esMio || v_estaOcupado}
                                                maxLength={2000}
                                                onChange={(e) => fn_asignarFundamento(e.target.value)}
                                                placeholder="Explica por qué corresponde imponer la multa o descartar el reporte."
                                            />
                                        </label>
                                        <p className={styles.muted}>
                                            Escribe un fundamento de al menos 10 caracteres. Imponer multa
                                            registra la remisión y programa su notificación.
                                        </p>
                                        {!v_configuracion.emisionConfigurada && (
                                            <p className={styles.error}>
                                                Falta configurar el emisor legal para imponer multas.
                                            </p>
                                        )}
                                        {!v_configuracion.evidenciasConfiguradas && (
                                            <p className={styles.error}>
                                                Falta preparar el almacenamiento de evidencias de las
                                                remisiones.
                                            </p>
                                        )}
                                        <div className={styles.actions}>
                                            <Boton
                                                state={
                                                    !v_puedeDecidir ||
                                                    !v_configuracion.acciones.imponer ||
                                                    !v_configuracion.emisionConfigurada ||
                                                    !v_configuracion.evidenciasConfiguradas
                                                        ? "disabled"
                                                        : "default"
                                                }
                                                onClick={() => void fn_cambiar("decidir", "IMPONER")}
                                            >
                                                Imponer multa
                                            </Boton>
                                            <Boton
                                                variant="outlined"
                                                state={!v_puedeDecidir ? "disabled" : "default"}
                                                onClick={() => void fn_cambiar("decidir", "DESCARTAR")}
                                            >
                                                Archivar reporte
                                            </Boton>
                                            <Boton
                                                variant="outlined"
                                                onClick={() => fn_asignarEstaDecisionAbierta(false)}
                                            >
                                                Cancelar
                                            </Boton>
                                        </div>
                                    </section>
                                </VentanaEmergente>
                            </>
                        )}
                </>
            )}
        </div>
    );
}
