"use client";
import { useEffect, useRef, useState, useEffectEvent } from "react";
import { Boton } from "@/components/atoms/Boton";
import { Esqueleto } from "@/components/atoms/Esqueleto";
import { TarjetaMetrica } from "@/components/molecules/TarjetaMetrica";
import { fn_consultarPlataforma, ErrorPlataforma } from "@/compartido/plataforma/cliente";
import {
    AGENTES_APPREM_VACIOS,
    EVENTOS_APPREM_VACIOS,
    fn_formatearJsonAppRem,
    fn_obtenerConsultaAgentesAppRem,
    fn_obtenerConsultaEventosAppRem,
    fn_obtenerEtiquetaResultadoAppRem,
    fn_obtenerRutaEventoAppRem,
    type AgenteAppRem,
    type DetalleEventoAppRem,
    type FiltrosAgentesAppRem,
    type FiltrosEventosAppRem,
    type ListaAgentesAppRem,
    type ListaEventosAppRem,
} from "@/features/apprem/servicios/soporteAppRem";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import local from "./EspacioSoporteAppRem.module.scss";

type Vista = "agentes" | "eventos";
const TIEMPO_MAXIMO = 45000;
const fn_formatearFecha = (valor: string) => {
    const v_fecha = new Date(valor);
    return Number.isNaN(v_fecha.getTime())
        ? "Fecha no disponible"
        : v_fecha.toLocaleString("es-GT", {
              timeZone: "America/Guatemala",
              dateStyle: "medium",
              timeStyle: "medium",
          });
};
const fn_obtenerTextoError = (error: unknown) =>
    (error instanceof Error ? error.message : "No se pudo consultar la bitácora.") +
    (error instanceof ErrorPlataforma && error.reference ? ` Referencia: ${error.reference}` : "");
const fn_esLista = (
    valor: unknown,
): valor is { items: unknown[]; offset: number; limite: number; hayMas: boolean } => {
    const v_lista = valor as { items?: unknown; offset?: unknown; limite?: unknown; hayMas?: unknown } | null;
    return (
        !!v_lista &&
        Array.isArray(v_lista.items) &&
        Number.isSafeInteger(v_lista.offset) &&
        v_lista.limite === 50 &&
        typeof v_lista.hayMas === "boolean"
    );
};

function EtiquetaResultado({ valor }: { valor: string }) {
    return (
        <span className={local.resultado} data-resultado={valor}>
            {fn_obtenerEtiquetaResultadoAppRem(valor)}
        </span>
    );
}

function BloqueTexto({ titulo, valor, vacio }: { titulo: string; valor: unknown; vacio: string }) {
    const v_texto = fn_formatearJsonAppRem(valor);
    return (
        <div className={local.bloque}>
            <h3>{titulo}</h3>
            {v_texto ? (
                <pre tabIndex={0} aria-label={titulo}>
                    {v_texto}
                </pre>
            ) : (
                <p className={styles.muted}>{vacio}</p>
            )}
        </div>
    );
}

export function EspacioSoporteAppRem() {
    const [v_vista, fn_asignarVista] = useState<Vista>("agentes");
    const [v_filtrosAgentes, fn_asignarFiltrosAgentes] = useState<FiltrosAgentesAppRem>({
        ...AGENTES_APPREM_VACIOS,
    });
    const [v_filtrosEventos, fn_asignarFiltrosEventos] = useState<FiltrosEventosAppRem>({
        ...EVENTOS_APPREM_VACIOS,
    });
    const [v_agentes, fn_asignarAgentes] = useState<ListaAgentesAppRem | null>(null);
    const [v_eventos, fn_asignarEventos] = useState<ListaEventosAppRem | null>(null);
    const [v_agentesAplicados, fn_asignarAgentesAplicados] = useState<FiltrosAgentesAppRem | null>(null);
    const [v_eventosAplicados, fn_asignarEventosAplicados] = useState<FiltrosEventosAppRem | null>(null);
    const [v_estaOcupado, fn_asignarEstaOcupado] = useState(false),
        [v_error, fn_asignarError] = useState("");
    const [v_idDetalle, fn_asignarIdDetalle] = useState(""),
        [v_detalle, fn_asignarDetalle] = useState<DetalleEventoAppRem | null>(null),
        [v_estaDetalleOcupado, fn_asignarEstaDetalleOcupado] = useState(false),
        [v_errorDetalle, fn_asignarErrorDetalle] = useState("");
    const v_solicitud = useRef<AbortController | null>(null),
        v_solicitudDetalle = useRef<AbortController | null>(null),
        v_seccionDetalle = useRef<HTMLElement>(null);
    const v_resultado = v_vista === "agentes" ? v_agentes : v_eventos;
    const v_aplicado = v_vista === "agentes" ? v_agentesAplicados : v_eventosAplicados;
    const v_estaCambiado =
        v_aplicado &&
        JSON.stringify(v_vista === "agentes" ? v_filtrosAgentes : v_filtrosEventos) !==
            JSON.stringify(v_aplicado);

    async function fn_cargar(
        vista: Vista,
        offset = 0,
        filtros: FiltrosAgentesAppRem | FiltrosEventosAppRem = vista === "agentes"
            ? v_filtrosAgentes
            : v_filtrosEventos,
    ) {
        let v_ruta: string;
        try {
            v_ruta =
                vista === "agentes"
                    ? fn_obtenerConsultaAgentesAppRem(filtros as FiltrosAgentesAppRem, offset)
                    : fn_obtenerConsultaEventosAppRem(filtros as FiltrosEventosAppRem, offset);
        } catch (falla) {
            fn_asignarError(fn_obtenerTextoError(falla));
            return;
        }
        v_solicitud.current?.abort();
        const v_controlador = new AbortController();
        v_solicitud.current = v_controlador;
        fn_asignarEstaOcupado(true);
        fn_asignarError("");
        try {
            const v_lista = await fn_consultarPlataforma<ListaAgentesAppRem | ListaEventosAppRem>(v_ruta, {
                signal: AbortSignal.any([v_controlador.signal, AbortSignal.timeout(TIEMPO_MAXIMO)]),
            });
            if (!fn_esLista(v_lista) || (vista === "eventos" && !(v_lista as ListaEventosAppRem).resumen))
                throw Error("La respuesta de la bitácora no es válida.");
            if (v_controlador.signal.aborted) return;
            if (vista === "agentes") {
                fn_asignarAgentes(v_lista as ListaAgentesAppRem);
                fn_asignarAgentesAplicados({ ...(filtros as FiltrosAgentesAppRem) });
            } else {
                fn_asignarEventos(v_lista as ListaEventosAppRem);
                fn_asignarEventosAplicados({ ...(filtros as FiltrosEventosAppRem) });
            }
        } catch (falla) {
            if (!v_controlador.signal.aborted) fn_asignarError(fn_obtenerTextoError(falla));
        } finally {
            if (!v_controlador.signal.aborted) fn_asignarEstaOcupado(false);
        }
    }
    // Carga inicial; después los filtros se aplican con «Consultar».
    const fn_cargarEnMontaje = useEffectEvent(() => void fn_cargar("agentes"));
    useEffect(() => {
        fn_cargarEnMontaje();
        const v_lista = v_solicitud,
            v_ficha = v_solicitudDetalle;
        return () => {
            v_lista.current?.abort();
            v_ficha.current?.abort();
        };
    }, []);

    function fn_cerrarDetalle() {
        v_solicitudDetalle.current?.abort();
        fn_asignarIdDetalle("");
        fn_asignarDetalle(null);
        fn_asignarEstaDetalleOcupado(false);
        fn_asignarErrorDetalle("");
    }
    function fn_cambiarVista(vista: Vista) {
        fn_asignarVista(vista);
        fn_cerrarDetalle();
        void fn_cargar(vista);
    }
    function fn_verOperaciones(agente: AgenteAppRem, soloFallos = false) {
        const v_filtros: FiltrosEventosAppRem = {
            ...EVENTOS_APPREM_VACIOS,
            agente: agente.agente,
            desde: v_agentesAplicados?.desde || "",
            hasta: v_agentesAplicados?.hasta || "",
            resultado: soloFallos ? "FALLOS" : "",
        };
        fn_asignarFiltrosEventos(v_filtros);
        fn_asignarVista("eventos");
        fn_cerrarDetalle();
        void fn_cargar("eventos", 0, v_filtros);
    }
    function fn_verSolicitud(solicitud: string) {
        const v_filtros: FiltrosEventosAppRem = { ...EVENTOS_APPREM_VACIOS, solicitud };
        fn_asignarFiltrosEventos(v_filtros);
        fn_asignarVista("eventos");
        void fn_cargar("eventos", 0, v_filtros);
    }
    async function fn_mostrarEvento(id: string) {
        v_solicitudDetalle.current?.abort();
        const v_controlador = new AbortController();
        v_solicitudDetalle.current = v_controlador;
        fn_asignarIdDetalle(id);
        fn_asignarDetalle(null);
        fn_asignarEstaDetalleOcupado(true);
        fn_asignarErrorDetalle("");
        try {
            const v_evento = await fn_consultarPlataforma<DetalleEventoAppRem>(
                fn_obtenerRutaEventoAppRem(id),
                {
                    signal: AbortSignal.any([v_controlador.signal, AbortSignal.timeout(TIEMPO_MAXIMO)]),
                },
            );
            if (!v_evento || v_evento.id !== id || !Array.isArray(v_evento.relacionados))
                throw Error("El detalle del evento no es válido.");
            if (!v_controlador.signal.aborted) fn_asignarDetalle(v_evento);
        } catch (falla) {
            if (!v_controlador.signal.aborted) fn_asignarErrorDetalle(fn_obtenerTextoError(falla));
        } finally {
            if (!v_controlador.signal.aborted) {
                fn_asignarEstaDetalleOcupado(false);
                v_seccionDetalle.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        }
    }
    function fn_limpiar() {
        fn_cerrarDetalle();
        if (v_vista === "agentes") {
            fn_asignarFiltrosAgentes({ ...AGENTES_APPREM_VACIOS });
            void fn_cargar("agentes", 0, AGENTES_APPREM_VACIOS);
        } else {
            fn_asignarFiltrosEventos({ ...EVENTOS_APPREM_VACIOS });
            void fn_cargar("eventos", 0, EVENTOS_APPREM_VACIOS);
        }
    }
    const fn_campoEventos = (clave: keyof FiltrosEventosAppRem) => ({
        value: v_filtrosEventos[clave],
        onChange: (e: { target: { value: string } }) =>
            fn_asignarFiltrosEventos({ ...v_filtrosEventos, [clave]: e.target.value }),
    });
    const fn_campoAgentes = (clave: keyof FiltrosAgentesAppRem) => ({
        value: v_filtrosAgentes[clave],
        onChange: (e: { target: { value: string } }) =>
            fn_asignarFiltrosAgentes({ ...v_filtrosAgentes, [clave]: e.target.value }),
    });

    return (
        <div className={local.workspace}>
            <p className={styles.muted}>
                Revisa qué hizo cada agente en APP REM, qué intentó grabar, qué respondió la API y por qué
                falló. La bitácora guarda 90 días y nunca contiene contraseñas, tokens, datos de tarjeta ni
                fotografías.
            </p>
            <nav className={styles.tabs} aria-label="Vista de la bitácora">
                <button
                    type="button"
                    aria-current={v_vista === "agentes" ? "page" : undefined}
                    onClick={() => fn_cambiarVista("agentes")}
                >
                    Agentes
                </button>
                <button
                    type="button"
                    aria-current={v_vista === "eventos" ? "page" : undefined}
                    onClick={() => fn_cambiarVista("eventos")}
                >
                    Operaciones
                </button>
            </nav>
            <form
                className={styles.card}
                aria-label="Filtros de la bitácora"
                onSubmit={(evento) => {
                    evento.preventDefault();
                    fn_cerrarDetalle();
                    void fn_cargar(v_vista);
                }}
            >
                <h2>{v_vista === "agentes" ? "Buscar agente" : "Consultar operaciones"}</h2>
                <div className={local.filters}>
                    {v_vista === "agentes" ? (
                        <>
                            <label className={local.search}>
                                Chapa, usuario o código de empleado
                                <input name="q" maxLength={50} {...fn_campoAgentes("q")} />
                            </label>
                            <label>
                                Mostrar
                                <select {...fn_campoAgentes("conFallos")}>
                                    <option value="">Todos los agentes</option>
                                    <option value="S">Solo con fallos</option>
                                </select>
                            </label>
                        </>
                    ) : (
                        <>
                            <label>
                                Chapa del agente
                                <input name="agente" maxLength={20} {...fn_campoEventos("agente")} />
                            </label>
                            <label>
                                Resultado
                                <select {...fn_campoEventos("resultado")}>
                                    <option value="">Todos</option>
                                    <option value="FALLOS">Con fallo (error o rechazo)</option>
                                    <option value="ERROR">Error</option>
                                    <option value="RECHAZO">Rechazado</option>
                                    <option value="OK">Correcto</option>
                                </select>
                            </label>
                            <label>
                                Origen
                                <select {...fn_campoEventos("origen")}>
                                    <option value="">API y app</option>
                                    <option value="API">Registrado por la API</option>
                                    <option value="APP">Reportado por la app</option>
                                </select>
                            </label>
                            <label>
                                Operación
                                <input
                                    name="operacion"
                                    placeholder="payment, createInfraction…"
                                    maxLength={200}
                                    {...fn_campoEventos("operacion")}
                                />
                            </label>
                            <label className={local.search}>
                                Placa, remisión o texto del error
                                <input name="texto" maxLength={40} {...fn_campoEventos("texto")} />
                            </label>
                            <label className={local.search}>
                                Identificador que muestra la app
                                <input name="solicitud" maxLength={64} {...fn_campoEventos("solicitud")} />
                            </label>
                        </>
                    )}
                    <label>
                        Desde
                        <input
                            type="date"
                            {...(v_vista === "agentes" ? fn_campoAgentes("desde") : fn_campoEventos("desde"))}
                        />
                    </label>
                    <label>
                        Hasta
                        <input
                            type="date"
                            {...(v_vista === "agentes" ? fn_campoAgentes("hasta") : fn_campoEventos("hasta"))}
                        />
                    </label>
                    <Boton type="submit" state={v_estaOcupado ? "disabled" : "default"}>
                        {v_estaOcupado ? "Consultando…" : "Consultar"}
                    </Boton>
                    <Boton
                        type="button"
                        variant="outlined"
                        state={v_estaOcupado ? "disabled" : "default"}
                        onClick={fn_limpiar}
                    >
                        Limpiar filtros
                    </Boton>
                </div>
                <p className={styles.muted}>
                    Fechas y horas de Guatemala. Sin fechas se muestran los últimos 7 días.
                </p>
                {v_estaCambiado && (
                    <p className={styles.muted}>
                        Hay cambios de filtros sin aplicar. Pulsa Consultar para actualizar los resultados.
                    </p>
                )}
            </form>
            {v_error && (
                <div role="alert" className={styles.error}>
                    <p>{v_error}</p>
                    {v_resultado && <p>Se conservan los últimos resultados confirmados.</p>}
                    <Boton variant="outlined" onClick={() => void fn_cargar(v_vista)}>
                        Reintentar consulta
                    </Boton>
                </div>
            )}
            {v_estaOcupado && (
                <Esqueleto variant="table" rows={6} label="Consultando la bitácora de APP REM…" />
            )}
            {v_resultado && (
                <section
                    aria-label="Resultados de la bitácora"
                    aria-busy={v_estaOcupado}
                    className={local.results}
                >
                    {v_vista === "eventos" && v_eventos && (
                        <>
                            <div className={styles.metrics}>
                                <TarjetaMetrica
                                    label="Operaciones"
                                    value={v_eventos.resumen.total}
                                    caption="Según los filtros aplicados"
                                />
                                <TarjetaMetrica label="Correctas" value={v_eventos.resumen.ok} />
                                <TarjetaMetrica label="Rechazadas" value={v_eventos.resumen.rechazos} />
                                <TarjetaMetrica label="Con error" value={v_eventos.resumen.errores} />
                            </div>
                            {v_eventos.resumen.operaciones.length > 0 && (
                                <div className={local.chips} aria-label="Operaciones más frecuentes">
                                    {v_eventos.resumen.operaciones.map((o) => (
                                        <button
                                            type="button"
                                            key={o.operacion}
                                            aria-pressed={v_eventosAplicados?.operacion === o.operacion}
                                            onClick={() => {
                                                const v_filtros = {
                                                    ...(v_eventosAplicados ?? v_filtrosEventos),
                                                    operacion:
                                                        v_eventosAplicados?.operacion === o.operacion
                                                            ? ""
                                                            : o.operacion,
                                                };
                                                fn_asignarFiltrosEventos(v_filtros);
                                                void fn_cargar("eventos", 0, v_filtros);
                                            }}
                                        >
                                            {o.operacion} <strong>{o.cantidad}</strong>
                                            {o.fallos > 0 && (
                                                <span className={local.fallos}>{o.fallos} con fallo</span>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                    <div className={styles.card}>
                        <header className={local.heading}>
                            <h2>
                                {v_vista === "agentes" ? "Agentes con actividad" : "Operaciones registradas"}
                            </h2>
                            <p className={styles.muted}>
                                {v_aplicado?.desde || "Últimos 7 días"} → {v_aplicado?.hasta || "hoy"}
                            </p>
                        </header>
                        {v_resultado.items.length === 0 ? (
                            <p className={local.empty}>No hay registros para los filtros aplicados.</p>
                        ) : (
                            <div
                                className={styles.tableRegion}
                                tabIndex={0}
                                role="region"
                                aria-label={
                                    v_vista === "agentes" ? "Lista de agentes" : "Lista de operaciones"
                                }
                            >
                                {v_vista === "agentes" && v_agentes ? (
                                    <table className={styles.table}>
                                        <thead>
                                            <tr>
                                                <th>Agente</th>
                                                <th>Operaciones</th>
                                                <th>Fallos</th>
                                                <th>Última actividad</th>
                                                <th>Versión y equipo</th>
                                                <th>Acciones</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {v_agentes.items.map((a) => (
                                                <tr key={a.agente}>
                                                    <td>
                                                        <strong className={local.chapa}>
                                                            Chapa {a.agente}
                                                        </strong>
                                                        <small className={`${local.sub} ${local.chapa}`}>
                                                            {[
                                                                a.usuario,
                                                                a.idEmpleado && `Empleado ${a.idEmpleado}`,
                                                            ]
                                                                .filter(Boolean)
                                                                .join(" · ") || "Sin usuario"}
                                                        </small>
                                                    </td>
                                                    <td>{a.total}</td>
                                                    <td>
                                                        {a.errores + a.rechazos === 0 ? (
                                                            "Ninguno"
                                                        ) : (
                                                            <span className={local.fallosAgente}>
                                                                {a.errores > 0 && (
                                                                    <span
                                                                        className={local.resultado}
                                                                        data-resultado="ERROR"
                                                                    >
                                                                        {a.errores} con error
                                                                    </span>
                                                                )}
                                                                {a.rechazos > 0 && (
                                                                    <span
                                                                        className={local.resultado}
                                                                        data-resultado="RECHAZO"
                                                                    >
                                                                        {a.rechazos} rechazadas
                                                                    </span>
                                                                )}
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td>{fn_formatearFecha(a.ultimaActividad)}</td>
                                                    <td>
                                                        {a.appVersion || "—"}
                                                        <small className={local.sub}>
                                                            {a.dispositivo || ""}
                                                        </small>
                                                    </td>
                                                    <td>
                                                        <div className={styles.actions}>
                                                            <Boton
                                                                variant="text"
                                                                onClick={() => fn_verOperaciones(a)}
                                                                aria-label={`Ver operaciones de la chapa ${a.agente}`}
                                                            >
                                                                Ver operaciones
                                                            </Boton>
                                                            {a.errores + a.rechazos > 0 && (
                                                                <Boton
                                                                    variant="text"
                                                                    onClick={() => fn_verOperaciones(a, true)}
                                                                    aria-label={`Ver fallos de la chapa ${a.agente}`}
                                                                >
                                                                    Ver fallos
                                                                </Boton>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                ) : (
                                    v_eventos && (
                                        <table className={styles.table}>
                                            <thead>
                                                <tr>
                                                    <th>Fecha</th>
                                                    <th>Agente</th>
                                                    <th>Operación</th>
                                                    <th>Resultado</th>
                                                    <th>Motivo</th>
                                                    <th>Acciones</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {v_eventos.items.map((e) => (
                                                    <tr key={e.id} aria-selected={v_idDetalle === e.id}>
                                                        <td>
                                                            {fn_formatearFecha(e.fecha)}
                                                            <small className={local.sub}>
                                                                {e.duracionMs != null
                                                                    ? `${e.duracionMs} ms`
                                                                    : ""}
                                                            </small>
                                                        </td>
                                                        <td>
                                                            {e.agente
                                                                ? `Chapa ${e.agente}`
                                                                : e.usuario || "Sin sesión"}
                                                        </td>
                                                        <td>
                                                            <strong>{e.operacion}</strong>
                                                            <small className={local.sub}>
                                                                {e.origen === "APP"
                                                                    ? "Reportado por la app"
                                                                    : e.tipo}
                                                            </small>
                                                        </td>
                                                        <td>
                                                            <EtiquetaResultado valor={e.resultado} />
                                                        </td>
                                                        <td className={local.motivo}>{e.error || "—"}</td>
                                                        <td>
                                                            <Boton
                                                                variant="text"
                                                                onClick={() => void fn_mostrarEvento(e.id)}
                                                                aria-label={`Ver detalle de ${e.operacion} del ${fn_formatearFecha(e.fecha)}`}
                                                            >
                                                                Ver detalle
                                                            </Boton>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    )
                                )}
                            </div>
                        )}
                        <footer className={local.pagination}>
                            <p className={styles.muted}>
                                {v_resultado.items.length
                                    ? `${v_resultado.offset + 1}–${v_resultado.offset + v_resultado.items.length}`
                                    : "0"}
                                {v_vista === "eventos" && v_eventos ? ` de ${v_eventos.resumen.total}` : ""} ·
                                Páginas de hasta {v_resultado.limite}
                            </p>
                            <div className={styles.actions}>
                                <Boton
                                    variant="outlined"
                                    state={
                                        v_estaOcupado || v_resultado.offset === 0 || Boolean(v_error)
                                            ? "disabled"
                                            : "default"
                                    }
                                    onClick={() =>
                                        void fn_cargar(
                                            v_vista,
                                            Math.max(0, v_resultado.offset - v_resultado.limite),
                                            v_aplicado!,
                                        )
                                    }
                                >
                                    Anterior
                                </Boton>
                                <Boton
                                    variant="outlined"
                                    state={
                                        v_estaOcupado || !v_resultado.hayMas || Boolean(v_error)
                                            ? "disabled"
                                            : "default"
                                    }
                                    onClick={() =>
                                        void fn_cargar(
                                            v_vista,
                                            v_resultado.offset + v_resultado.limite,
                                            v_aplicado!,
                                        )
                                    }
                                >
                                    Siguiente
                                </Boton>
                            </div>
                        </footer>
                    </div>
                </section>
            )}
            {v_idDetalle && (
                <section ref={v_seccionDetalle} className={styles.card} aria-label="Detalle de la operación">
                    <header className={local.heading}>
                        <h2>Detalle de la operación #{v_idDetalle}</h2>
                        <Boton variant="outlined" onClick={fn_cerrarDetalle}>
                            Cerrar detalle
                        </Boton>
                    </header>
                    {v_estaDetalleOcupado && <Esqueleto variant="detail" label="Cargando detalle…" />}
                    {v_errorDetalle && (
                        <div role="alert">
                            <p>{v_errorDetalle}</p>
                            <Boton variant="outlined" onClick={() => void fn_mostrarEvento(v_idDetalle)}>
                                Reintentar detalle
                            </Boton>
                        </div>
                    )}
                    {v_detalle && (
                        <>
                            <dl className={local.details}>
                                {[
                                    ["Fecha", fn_formatearFecha(v_detalle.fecha)],
                                    ["Operación", `${v_detalle.operacion} (${v_detalle.tipo})`],
                                    ["Resultado", <EtiquetaResultado key="r" valor={v_detalle.resultado} />],
                                    ["Agente", v_detalle.agente ? `Chapa ${v_detalle.agente}` : null],
                                    ["Usuario", v_detalle.usuario],
                                    ["Empleado", v_detalle.idEmpleado],
                                    [
                                        "Origen",
                                        v_detalle.origen === "APP"
                                            ? "Reportado por la app"
                                            : "Registrado por la API",
                                    ],
                                    [
                                        "Duración",
                                        v_detalle.duracionMs != null ? `${v_detalle.duracionMs} ms` : null,
                                    ],
                                    ["Versión de la app", v_detalle.appVersion],
                                    ["Equipo", v_detalle.dispositivo],
                                    ["IP", v_detalle.ip],
                                    [
                                        "Identificador de la solicitud",
                                        <code key="s">{v_detalle.solicitud}</code>,
                                    ],
                                ].map(([etiqueta, valor]) => (
                                    <div key={String(etiqueta)}>
                                        <dt>{etiqueta}</dt>
                                        <dd>{valor ?? "No registrado"}</dd>
                                    </div>
                                ))}
                            </dl>
                            {v_detalle.error && (
                                <div className={local.mensaje} role="note">
                                    <strong>Lo que vio el agente:</strong> {v_detalle.error}
                                </div>
                            )}
                            <div className={local.bloques}>
                                <BloqueTexto
                                    titulo="Lo que se intentó grabar"
                                    valor={v_detalle.entrada}
                                    vacio="Sin datos de entrada."
                                />
                                <BloqueTexto
                                    titulo="Lo que respondió la API"
                                    valor={v_detalle.respuesta}
                                    vacio="La API no devolvió datos."
                                />
                            </div>
                            <BloqueTexto
                                titulo="Detalle técnico del fallo"
                                valor={v_detalle.detalle}
                                vacio="Sin detalle técnico."
                            />
                            {v_detalle.relacionados.length > 0 && (
                                <div className={local.relacionados}>
                                    <h3>Otros registros de la misma solicitud</h3>
                                    <ul>
                                        {v_detalle.relacionados.map((r) => (
                                            <li key={r.id}>
                                                <Boton
                                                    variant="text"
                                                    onClick={() => void fn_mostrarEvento(r.id)}
                                                >
                                                    #{r.id} · {r.operacion} ·{" "}
                                                    {r.origen === "APP" ? "app" : "API"} ·{" "}
                                                    {fn_formatearFecha(r.fecha)}
                                                </Boton>{" "}
                                                <EtiquetaResultado valor={r.resultado} />
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            <Boton variant="outlined" onClick={() => fn_verSolicitud(v_detalle.solicitud)}>
                                Ver todo lo de esta solicitud
                            </Boton>
                        </>
                    )}
                </section>
            )}
        </div>
    );
}
