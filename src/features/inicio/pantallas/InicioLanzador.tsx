"use client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fn_obtenerClavePlataforma, useConsultasPlataforma } from "@/compartido/plataforma/consulta";
import Link from "next/link";
import { useState } from "react";
import { IconoEspacio } from "@/components/atoms/IconoEspacio/IconoEspacio";
import { DetalleTicket } from "@/features/tickets/componentes/DetalleTicket";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import { fn_consultarPlataforma } from "@/compartido/plataforma/cliente";
import { fn_obtenerDiaGuatemala } from "@/compartido/plataforma/fechas";
import { fn_filtrarRecientesDelCatalogo, useRecientes } from "@/compartido/plataforma/recientes";
import { FlotaServidores } from "@/features/infraestructura/componentes/FlotaServidores";
import type { ResultadoPagina, RegistroPlataforma } from "@/compartido/plataforma/tipos";
import { useContextoCatalogoApps } from "@/compartido/contexto/ContextoCatalogoApps";
import { fn_construirRutaModulo } from "@/compartido/configuracion/catalogoApps";
import { fn_obtenerAcentoArea, fn_obtenerNombreArea } from "@/compartido/configuracion/areasApp";
import { useDialogoCrearTicket } from "@/compartido/estado/useDialogoCrearTicket";
import { VALORES_SOLICITUD_ACCESO } from "@/compartido/configuracion/solicitudAcceso";
import { usePaletaComando } from "@/compartido/estado/usePaletaComando";
import styles from "./InicioLanzador.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";

type Resumen = {
    tickets: {
        total: number;
        resueltos: number;
        enTrabajo: number;
        asignados: number;
        sinAsignar?: number;
        sinPrimeraAtencion?: number;
        pendientesRespuesta?: number;
    };
};
type Ticket = {
    id: number;
    codigo: string;
    titulo: string;
    estado: number;
    alerta: string | null;
    creadoEn?: string;
};

const ESTADO: Record<number, [string, string]> = {
    1: ["Sin asignar", "neutral"],
    2: ["Asignado", "warning"],
    3: ["En atención", "info"],
    4: ["Cancelado", "neutral"],
    5: ["Resuelto", "success"],
};

function fn_obtenerSaludo() {
    const v_hora = Number(
        new Intl.DateTimeFormat("es-GT", {
            hour: "numeric",
            hour12: false,
            timeZone: "America/Guatemala",
        }).format(new Date()),
    );
    return v_hora < 12 ? "Buenos días" : v_hora < 19 ? "Buenas tardes" : "Buenas noches";
}
const fn_obtenerHoy = () =>
    new Intl.DateTimeFormat("es-GT", {
        weekday: "long",
        day: "numeric",
        month: "long",
        timeZone: "America/Guatemala",
    }).format(new Date());
const fn_obtenerHora = (iso: string) =>
    new Intl.DateTimeFormat("es-GT", {
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
        timeZone: "America/Guatemala",
    }).format(new Date(iso));
const fn_obtenerEtiquetaDia = (iso: string) => {
    const v_d = fn_obtenerDiaGuatemala(new Date(iso));
    if (v_d === fn_obtenerDiaGuatemala()) return "Hoy";
    if (v_d === fn_obtenerDiaGuatemala(new Date(Date.now() + 86400000))) return "Mañana";
    return new Intl.DateTimeFormat("es-GT", {
        weekday: "short",
        day: "numeric",
        timeZone: "America/Guatemala",
    }).format(new Date(iso));
};

/** Inicio del «Panel institucional»: un lanzador según el rol. */
export function InicioLanzador() {
    const { data: v_datos } = usePlataforma();
    const { catalog: v_catalogo } = useContextoCatalogoApps();
    const fn_mostrarCreacion = useDialogoCrearTicket((s) => s.show);
    const fn_mostrarCreacionConValores = useDialogoCrearTicket((s) => s.showWithValues);
    const v_versionCreada = useDialogoCrearTicket((s) => s.createdVersion);
    const fn_mostrarPaleta = usePaletaComando((s) => s.show);
    const v_recientes = fn_filtrarRecientesDelCatalogo(useRecientes(), v_catalogo);
    // «Actualizar» del estado de la plataforma (solo la flota de servidores).
    const [v_revision, fn_asignarRevision] = useState(0);
    const v_clienteConsulta = useQueryClient();
    const [v_idTicket, fn_asignarIdTicket] = useState<string | null>(null);

    const v_actor = v_datos!.actor;
    const v_esPersonal = v_actor.admin || v_actor.mode !== "USUARIO";
    const v_esCola = v_datos!.capabilities.assign;
    const v_alcance = v_esCola ? "cola" : v_datos!.capabilities.attend ? "asignados" : "creados";
    const v_esMonitor =
        !!v_datos!.definitions.servidores &&
        (v_actor.admin || ["DEVOPS", "DESARROLLADOR"].includes(v_actor.mode));
    const v_primerNombre = v_actor.nombre.split(" ")[0];

    // Indicadores, últimos tickets y agenda de la semana. Crear un ticket los vuelve a consultar.
    const v_consultaResumen = useQuery({
        queryKey: [...fn_obtenerClavePlataforma("/metrics?inicio=true"), v_alcance, v_versionCreada],
        queryFn: async ({ signal }) => {
            const v_opciones = { signal };
            let v_m = await fn_consultarPlataforma<Resumen>(
                "/metrics?inicio=true" + (v_alcance === "creados" ? "&scope=creados" : ""),
                v_opciones,
            );
            // La cola se cuenta con la misma fuente que la bandeja (sin ventana de 30 días).
            if (v_alcance === "cola") {
                const fn_obtenerTotal = (estado: string) =>
                    fn_consultarPlataforma<ResultadoPagina<Ticket>>(
                        `/tickets?scope=cola&estado=${estado}&limit=1`,
                        v_opciones,
                    ).then((r) => r.total);
                const [v_sinAsignar, v_sinPrimeraAtencion] = await Promise.all([
                    fn_obtenerTotal("sin-asignar"),
                    fn_obtenerTotal("sin-atencion"),
                ]);
                v_m = {
                    ...v_m,
                    tickets: {
                        ...v_m.tickets,
                        sinAsignar: v_sinAsignar,
                        sinPrimeraAtencion: v_sinPrimeraAtencion,
                    },
                };
            }
            return v_m;
        },
    });
    const v_resumen = v_consultaResumen.data ?? null;
    const v_inicioSemana = new Date(fn_obtenerDiaGuatemala() + "T00:00:00-06:00");
    const v_finSemana = new Date(+v_inicioSemana + 7 * 86400000);
    const [v_paginaTickets, v_paginaActividades] = useConsultasPlataforma<
        ResultadoPagina<Ticket> | ResultadoPagina<RegistroPlataforma>
    >(
        [
            `/tickets?scope=${v_alcance}&limit=5`,
            `/records/actividades?limit=4&desde=${encodeURIComponent(v_inicioSemana.toISOString())}&hasta=${encodeURIComponent(v_finSemana.toISOString())}`,
        ],
        { revision: v_versionCreada },
    ).data;
    const v_listasInicio = {
        tickets: v_paginaTickets as ResultadoPagina<Ticket> | null,
        activities: v_paginaActividades as ResultadoPagina<RegistroPlataforma> | null,
    };
    const v_tickets = v_listasInicio.tickets
        ? v_listasInicio.tickets.items
        : v_consultaResumen.isPending
          ? null
          : [];
    const v_actividades = v_listasInicio.activities
        ? v_listasInicio.activities.items
        : v_consultaResumen.isPending
          ? null
          : [];

    const v_apps = v_catalogo ? Object.values(v_catalogo) : [];
    const v_t = v_resumen?.tickets;
    const v_estadisticas = v_esCola
        ? [
              { label: "Sin asignar", value: v_t?.sinAsignar, tone: "neutral" },
              {
                  label: "Sin primera atención",
                  value: v_t?.sinPrimeraAtencion,
                  tone: (v_t?.sinPrimeraAtencion || 0) > 0 ? "danger" : "neutral",
              },
              { label: "En atención", value: v_t?.enTrabajo, tone: "info" },
              { label: "Resueltos · 30 días", value: v_t?.resueltos, tone: "success" },
          ]
        : [
              { label: "Abiertas", value: v_t ? v_t.total - v_t.resueltos : undefined, tone: "neutral" },
              { label: "En atención", value: v_t?.enTrabajo, tone: "info" },
              {
                  label: v_esPersonal ? "Asignados" : "Esperan tu respuesta",
                  value: v_esPersonal ? v_t?.asignados : v_t?.pendientesRespuesta,
                  tone: "warning",
              },
              { label: "Resueltas · 30 días", value: v_t?.resueltos, tone: "success" },
          ];

    return (
        <div className={styles.page}>
            <header className={styles.hero}>
                <div className={styles.heroText}>
                    <p className={styles.date}>{fn_obtenerHoy()}</p>
                    <h1>
                        {fn_obtenerSaludo()}, {v_primerNombre}
                    </h1>
                    <p className={styles.lead}>
                        {v_esPersonal
                            ? "Tu mesa de servicio, las aplicaciones institucionales y la plataforma, en un solo panel."
                            : "Tus aplicaciones institucionales y tus solicitudes a Informática, en un solo lugar."}
                    </p>
                </div>
                <button type="button" className={styles.ask} onClick={fn_mostrarPaleta}>
                    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                        <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
                        <path
                            d="m20 20-3.5-3.5"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                    </svg>
                    <span>¿Qué necesitas hoy? Busca una aplicación, un módulo o un ticket</span>
                    <kbd>⌘K</kbd>
                </button>
                <nav className={styles.quick} aria-label="Acciones rápidas">
                    <button type="button" className={styles.primaryAction} onClick={fn_mostrarCreacion}>
                        <span aria-hidden="true">+</span> Crear ticket
                    </button>
                    {v_esCola && (
                        <Link href="/espacio/asignacion">
                            <IconoEspacio name="ticket-solid" size={16} /> Mesa de servicio
                        </Link>
                    )}
                    <Link href="/mis-tickets">
                        <IconoEspacio name="file-lines-regular" size={16} /> Mis solicitudes
                    </Link>
                    <Link href="/espacio/calendario">
                        <IconoEspacio name="calendar-week-solid" size={16} /> Calendario
                    </Link>
                    {v_esMonitor && (
                        <Link href="/espacio/infraestructura">
                            <IconoEspacio name="layer-group-solid" size={16} /> Servidores
                        </Link>
                    )}
                </nav>
            </header>

            <section className={styles.block} aria-labelledby="lp-apps">
                <div className={styles.blockHeader}>
                    <div>
                        <h2 id="lp-apps">Tus aplicaciones</h2>
                        <p>Los sistemas institucionales que tienes autorizados, ahora dentro del panel.</p>
                    </div>
                    <Link href="/aplicaciones" className={styles.more}>
                        Ver todas <span aria-hidden="true">→</span>
                    </Link>
                </div>
                {v_recientes.length > 0 && (
                    <div className={styles.recents}>
                        <span>Recientes</span>
                        {v_recientes.slice(0, 4).map((r) => (
                            <Link key={r.path} href={r.path}>
                                {r.title}
                                <small>{r.area.split(" › ")[0]}</small>
                            </Link>
                        ))}
                    </div>
                )}
                {v_apps.length ? (
                    <div className={styles.apps}>
                        {v_apps.map((app) => {
                            const v_secciones = Object.values(app.sections);
                            const v_modulos = v_secciones.flatMap((s) =>
                                s.modules.map((m) => ({ ...m, section: s.meta.id })),
                            );
                            return (
                                <article
                                    key={app.meta.id}
                                    className={styles.app}
                                    style={
                                        {
                                            "--accent": fn_obtenerAcentoArea(app.meta.id),
                                        } as React.CSSProperties
                                    }
                                >
                                    <Link href={`/home/${app.meta.id}`} className={styles.appHead}>
                                        <span className={styles.appIcon}>
                                            <IconoEspacio name={app.meta.iconName} size={20} />
                                        </span>
                                        <span>
                                            <strong>{fn_obtenerNombreArea(app.meta.title)}</strong>
                                            <small>
                                                {v_secciones.length}{" "}
                                                {v_secciones.length === 1 ? "sección" : "secciones"} ·{" "}
                                                {v_modulos.length}{" "}
                                                {v_modulos.length === 1 ? "módulo" : "módulos"}
                                            </small>
                                        </span>
                                    </Link>
                                    <ul>
                                        {v_modulos.slice(0, 3).map((m) => (
                                            <li key={m.section + m.id}>
                                                <Link
                                                    href={fn_construirRutaModulo(
                                                        app.meta.id,
                                                        m.section,
                                                        m.id,
                                                    )}
                                                >
                                                    {m.title}
                                                </Link>
                                            </li>
                                        ))}
                                        {v_modulos.length > 3 && (
                                            <li className={styles.moreModules}>
                                                <Link href={`/home/${app.meta.id}`}>
                                                    +{v_modulos.length - 3} más
                                                </Link>
                                            </li>
                                        )}
                                    </ul>
                                </article>
                            );
                        })}
                    </div>
                ) : (
                    <div className={styles.emptyApps}>
                        <strong>Aún no tienes aplicaciones asignadas</strong>
                        <p>
                            Cuando Informática habilite Financiero, Recaudación, Juzgado u otros sistemas para
                            tu perfil, aparecerán aquí.
                        </p>
                        <button
                            type="button"
                            onClick={() => fn_mostrarCreacionConValores(VALORES_SOLICITUD_ACCESO)}
                        >
                            Solicitar acceso a una aplicación
                        </button>
                    </div>
                )}
            </section>

            <div className={styles.columns}>
                <section className={styles.panel} aria-labelledby="lp-work">
                    <div className={styles.blockHeader}>
                        <div>
                            <h2 id="lp-work">
                                {v_esCola
                                    ? "Mesa de servicio"
                                    : v_esPersonal
                                      ? "Tu trabajo asignado"
                                      : "Tus solicitudes"}
                            </h2>
                            <p>
                                {v_esCola
                                    ? "Tickets por asignar y su primera atención."
                                    : "Estado de tus tickets."}
                            </p>
                        </div>
                        <Link
                            href={v_esCola || v_esPersonal ? "/espacio/asignacion" : "/mis-tickets"}
                            className={styles.more}
                        >
                            Abrir <span aria-hidden="true">→</span>
                        </Link>
                    </div>
                    <dl className={styles.stats}>
                        {v_estadisticas.map((s) => (
                            <div key={s.label} data-tone={s.tone}>
                                <dt>{s.label}</dt>
                                <dd>{s.value ?? "—"}</dd>
                            </div>
                        ))}
                    </dl>
                    <ul className={styles.tickets}>
                        {v_tickets === null && (
                            <li aria-hidden="false">
                                <Esqueleto variant="lines" rows={3} label="Cargando…" />
                            </li>
                        )}
                        {v_tickets?.length === 0 && (
                            <li className={styles.muted}>No hay tickets en esta bandeja. ¡Todo al día!</li>
                        )}
                        {v_tickets?.map((ticket) => {
                            const [v_etiqueta, v_tono] = ESTADO[ticket.estado] || ["Registrado", "neutral"];
                            return (
                                <li key={ticket.id} data-alert={!!ticket.alerta || undefined}>
                                    <button
                                        type="button"
                                        onClick={() => fn_asignarIdTicket(String(ticket.id))}
                                    >
                                        <span className={styles.code}>
                                            {ticket.codigo || "#" + ticket.id}
                                        </span>
                                        <span className={styles.title}>
                                            {ticket.titulo}
                                            {ticket.alerta && (
                                                <small>Sin primera atención · superó el umbral</small>
                                            )}
                                        </span>
                                        <span className={styles.state} data-tone={v_tono}>
                                            {v_etiqueta}
                                        </span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </section>

                <section className={styles.panel} aria-labelledby="lp-agenda">
                    <div className={styles.blockHeader}>
                        <div>
                            <h2 id="lp-agenda">Próximos 7 días</h2>
                            <p>Actividades de tu equipo y generales.</p>
                        </div>
                        <Link href="/espacio/calendario" className={styles.more}>
                            Calendario <span aria-hidden="true">→</span>
                        </Link>
                    </div>
                    <ol className={styles.agenda}>
                        {v_actividades === null && (
                            <li aria-hidden="false">
                                <Esqueleto variant="lines" rows={3} label="Cargando…" />
                            </li>
                        )}
                        {v_actividades?.length === 0 && (
                            <li className={styles.muted}>Sin actividades programadas.</li>
                        )}
                        {v_actividades?.map((a) => (
                            <li key={a.id}>
                                <span className={styles.when}>
                                    <strong>{fn_obtenerEtiquetaDia(String(a.datos.inicio))}</strong>
                                    <small>{fn_obtenerHora(String(a.datos.inicio))}</small>
                                </span>
                                <span className={styles.what}>
                                    {a.nombre}
                                    <small>
                                        {a.equipoId
                                            ? v_datos!.teams.find((tm) => tm.id === a.equipoId)?.nombre ||
                                              "Equipo"
                                            : "General"}
                                    </small>
                                </span>
                            </li>
                        ))}
                    </ol>
                </section>
            </div>

            {v_esMonitor && (
                <section className={styles.block} aria-labelledby="lp-platform">
                    <div className={styles.blockHeader}>
                        <div>
                            <h2 id="lp-platform">Estado de la plataforma</h2>
                            <p>Última observación de los servidores que supervisas.</p>
                        </div>
                        <button
                            type="button"
                            className={styles.more}
                            onClick={() => fn_asignarRevision((r) => r + 1)}
                        >
                            Actualizar
                        </button>
                    </div>
                    <FlotaServidores limit={4} revision={v_revision} />
                </section>
            )}
            <DetalleTicket
                isOpen={!!v_idTicket}
                ticketId={v_idTicket || ""}
                onClose={() => fn_asignarIdTicket(null)}
                onTicketUpdated={() => void v_clienteConsulta.invalidateQueries({ queryKey: ["platform"] })}
            />
        </div>
    );
}
export default InicioLanzador;
