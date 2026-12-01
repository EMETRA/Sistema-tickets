"use client";
import { useEffect, useRef, useState, useEffectEvent } from "react";
import { Boton } from "@/components/atoms/Boton";
import { TarjetaMetrica } from "@/components/molecules/TarjetaMetrica";
import { fn_consultarPlataforma, ErrorPlataforma } from "@/compartido/plataforma/cliente";
import {
    ACTIVIDAD_VIVI_VACIA,
    USUARIOS_VIVI_VACIOS,
    ESTADOS_AVISO_VIVI,
    ESTADOS_REPORTE_VIVI,
    fn_obtenerCsvReporteVivi,
    fn_obtenerConsultaReporteVivi,
    fn_obtenerEtiquetaEstadoVivi,
    type FiltrosActividadVivi,
    type ReporteActividadVivi,
    type UsuarioVivi,
    type DetalleUsuarioVivi,
    type FiltrosUsuariosVivi,
    type ReporteUsuariosVivi,
} from "@/features/vivi/servicios/reportesVivi";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import local from "./EspacioReportesVivi.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";

type Tipo = "users" | "activity";
const fn_formatearFecha = (value: string) => {
    const v_fecha = new Date(value);
    return Number.isNaN(v_fecha.getTime())
        ? "Fecha no disponible"
        : v_fecha.toLocaleString("es-GT", {
              timeZone: "America/Guatemala",
              dateStyle: "medium",
              timeStyle: "short",
          });
};
const fn_obtenerNombreCompleto = (user: UsuarioVivi) => `${user.nombres} ${user.apellidos}`.trim();
const fn_obtenerTextoError = (error: unknown) =>
    (error instanceof Error ? error.message : "No se pudo consultar el reporte.") +
    (error instanceof ErrorPlataforma && error.reference ? ` Referencia: ${error.reference}` : "");
export function EspacioReportesVivi() {
    const [v_tipo, fn_asignarTipo] = useState<Tipo>("users");
    const [v_filtrosUsuario, fn_asignarFiltrosUsuario] = useState<FiltrosUsuariosVivi>({
        ...USUARIOS_VIVI_VACIOS,
    });
    const [v_filtrosActividad, fn_asignarFiltrosActividad] = useState<FiltrosActividadVivi>({
        ...ACTIVIDAD_VIVI_VACIA,
    });
    const [v_usuarios, fn_asignarUsuarios] = useState<ReporteUsuariosVivi | null>(null);
    const [v_actividad, fn_asignarActividad] = useState<ReporteActividadVivi | null>(null);
    const [v_usuariosAplicados, fn_asignarUsuariosAplicados] = useState<FiltrosUsuariosVivi | null>(null);
    const [v_actividadAplicada, fn_asignarActividadAplicada] = useState<FiltrosActividadVivi | null>(null);
    const [v_estaOcupado, fn_asignarEstaOcupado] = useState(false),
        [v_error, fn_asignarError] = useState("");
    const [v_detalle, fn_asignarDetalle] = useState<DetalleUsuarioVivi | null>(null);
    const [v_idDetalle, fn_asignarIdDetalle] = useState(""),
        [v_estaDetalleOcupado, fn_asignarEstaDetalleOcupado] = useState(false),
        [v_errorDetalle, fn_asignarErrorDetalle] = useState("");
    const [v_nombreSeleccionado, fn_asignarNombreSeleccionado] = useState("");
    const v_solicitud = useRef<AbortController | null>(null),
        v_solicitudDetalle = useRef<AbortController | null>(null);
    const v_seccionDetalle = useRef<HTMLElement>(null);
    const v_resultado = v_tipo === "users" ? v_usuarios : v_actividad;
    const v_filtrosActuales = v_tipo === "users" ? v_filtrosUsuario : v_filtrosActividad;
    const v_aplicado = v_tipo === "users" ? v_usuariosAplicados : v_actividadAplicada;
    const v_estaCambiado = v_aplicado && JSON.stringify(v_filtrosActuales) !== JSON.stringify(v_aplicado);
    async function fn_cargar(
        target: Tipo,
        offset = 0,
        filters = target === "users" ? v_filtrosUsuario : v_filtrosActividad,
    ) {
        let v_ruta: string;
        try {
            v_ruta = fn_obtenerConsultaReporteVivi(target, filters, offset);
        } catch (failure) {
            fn_asignarError(fn_obtenerTextoError(failure));
            return;
        }
        v_solicitud.current?.abort();
        const v_controlador = new AbortController();
        v_solicitud.current = v_controlador;
        fn_asignarEstaOcupado(true);
        fn_asignarError("");
        try {
            const v_reporte = await fn_consultarPlataforma<ReporteUsuariosVivi | ReporteActividadVivi>(
                v_ruta,
                {
                    signal: AbortSignal.any([v_controlador.signal, AbortSignal.timeout(45000)]),
                },
            );
            if (
                !v_reporte ||
                !Array.isArray(v_reporte.items) ||
                !v_reporte.resumen ||
                !Number.isSafeInteger(v_reporte.resumen.total) ||
                !Number.isSafeInteger(v_reporte.offset) ||
                v_reporte.limite !== 50 ||
                typeof v_reporte.hayMas !== "boolean"
            )
                throw Error("La respuesta del reporte no es válida.");
            if (v_controlador.signal.aborted) return;
            if (target === "users") {
                fn_asignarUsuarios(v_reporte as ReporteUsuariosVivi);
                fn_asignarUsuariosAplicados({ ...filters } as FiltrosUsuariosVivi);
            } else {
                fn_asignarActividad(v_reporte as ReporteActividadVivi);
                fn_asignarActividadAplicada({ ...filters } as FiltrosActividadVivi);
            }
        } catch (failure) {
            if (!v_controlador.signal.aborted) fn_asignarError(fn_obtenerTextoError(failure));
        } finally {
            if (!v_controlador.signal.aborted) fn_asignarEstaOcupado(false);
        }
    }
    // Carga inicial; después los filtros se aplican con «Consultar» (no mientras se escriben).
    const fn_cargarEnMontaje = useEffectEvent(() => void fn_cargar("users"));
    useEffect(() => {
        fn_cargarEnMontaje();
        const v_lista = v_solicitud,
            v_detalle = v_solicitudDetalle;
        return () => {
            v_lista.current?.abort();
            v_detalle.current?.abort();
        };
    }, []);
    function fn_cerrarDetalle() {
        v_solicitudDetalle.current?.abort();
        fn_asignarDetalle(null);
        fn_asignarIdDetalle("");
        fn_asignarEstaDetalleOcupado(false);
        fn_asignarErrorDetalle("");
    }
    function fn_cambiarTipo(target: Tipo) {
        fn_asignarTipo(target);
        fn_cerrarDetalle();
        void fn_cargar(target);
    }
    async function fn_mostrarUsuario(id: string) {
        v_solicitudDetalle.current?.abort();
        const v_controlador = new AbortController();
        v_solicitudDetalle.current = v_controlador;
        fn_asignarDetalle(null);
        fn_asignarIdDetalle(id);
        fn_asignarEstaDetalleOcupado(true);
        fn_asignarErrorDetalle("");
        try {
            const v_usuario = await fn_consultarPlataforma<DetalleUsuarioVivi>(
                "/vivi-reports/users/" + encodeURIComponent(id),
                {
                    signal: AbortSignal.any([v_controlador.signal, AbortSignal.timeout(45000)]),
                },
            );
            if (!v_usuario || v_usuario.id !== id || typeof v_usuario.nombres !== "string")
                throw Error("La ficha del usuario no es válida.");
            if (!v_controlador.signal.aborted) fn_asignarDetalle(v_usuario);
        } catch (failure) {
            if (!v_controlador.signal.aborted) fn_asignarErrorDetalle(fn_obtenerTextoError(failure));
        } finally {
            if (!v_controlador.signal.aborted) {
                fn_asignarEstaDetalleOcupado(false);
                v_seccionDetalle.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                });
            }
        }
    }
    function fn_mostrarActividad(user: UsuarioVivi) {
        const v_filtros = { ...ACTIVIDAD_VIVI_VACIA, usuarioId: user.id };
        fn_asignarFiltrosActividad(v_filtros);
        fn_asignarNombreSeleccionado(fn_obtenerNombreCompleto(user));
        fn_asignarTipo("activity");
        fn_cerrarDetalle();
        void fn_cargar("activity", 0, v_filtros);
    }
    function fn_exportarPagina() {
        if (!v_resultado || !v_resultado.items.length || v_estaOcupado || v_error) return;
        const v_url = URL.createObjectURL(
            new Blob([fn_obtenerCsvReporteVivi(v_resultado, v_tipo)], {
                type: "text/csv;charset=utf-8",
            }),
        );
        const v_enlace = document.createElement("a");
        v_enlace.href = v_url;
        v_enlace.download = `vivi-${v_tipo}-pagina-${Math.floor(v_resultado.offset / v_resultado.limite) + 1}.csv`;
        v_enlace.click();
        URL.revokeObjectURL(v_url);
    }
    return (
        <div className={local.workspace}>
            <p className={styles.muted}>
                Consulta las cuentas inscritas y la actividad registrada en VIVI. Los avisos vehiculares y los
                reportes de incidentes se muestran por separado.
            </p>
            <nav className={styles.tabs} aria-label="Tipo de reporte VIVI">
                <button
                    type="button"
                    aria-current={v_tipo === "users" ? "page" : undefined}
                    onClick={() => fn_cambiarTipo("users")}
                >
                    Usuarios inscritos
                </button>
                <button
                    type="button"
                    aria-current={v_tipo === "activity" ? "page" : undefined}
                    onClick={() => fn_cambiarTipo("activity")}
                >
                    Avisos y reportes
                </button>
            </nav>
            <form
                className={styles.card}
                aria-label="Filtros del reporte"
                onSubmit={(event) => {
                    event.preventDefault();
                    fn_cerrarDetalle();
                    void fn_cargar(v_tipo);
                }}
            >
                <h2>{v_tipo === "users" ? "Buscar usuarios" : "Consultar actividad"}</h2>
                <div className={local.filters}>
                    {v_tipo === "users" ? (
                        <>
                            <label className={local.search}>
                                Nombre, correo, teléfono o ID
                                <input
                                    name="q"
                                    value={v_filtrosUsuario.q}
                                    maxLength={100}
                                    onChange={(e) =>
                                        fn_asignarFiltrosUsuario({
                                            ...v_filtrosUsuario,
                                            q: e.target.value,
                                        })
                                    }
                                />
                            </label>
                            <label>
                                Estado de cuenta
                                <select
                                    value={v_filtrosUsuario.estado}
                                    onChange={(e) =>
                                        fn_asignarFiltrosUsuario({
                                            ...v_filtrosUsuario,
                                            estado: e.target.value,
                                        })
                                    }
                                >
                                    <option value="">Todas</option>
                                    <option value="ACTIVO">Activas</option>
                                    <option value="INACTIVO">Inactivas</option>
                                </select>
                            </label>
                            <label>
                                Actividad del usuario
                                <select
                                    value={v_filtrosUsuario.actividad}
                                    onChange={(e) =>
                                        fn_asignarFiltrosUsuario({
                                            ...v_filtrosUsuario,
                                            actividad: e.target.value,
                                        })
                                    }
                                >
                                    <option value="">Todos</option>
                                    <option value="CON_ACTIVIDAD">Con avisos o reportes</option>
                                    <option value="SIN_ACTIVIDAD">Sin avisos ni reportes</option>
                                </select>
                            </label>
                        </>
                    ) : (
                        <>
                            <label className={local.search}>
                                ID de usuario VIVI (opcional)
                                <input
                                    inputMode="numeric"
                                    value={v_filtrosActividad.usuarioId}
                                    maxLength={19}
                                    onChange={(e) => {
                                        fn_asignarNombreSeleccionado("");
                                        fn_asignarFiltrosActividad({
                                            ...v_filtrosActividad,
                                            usuarioId: e.target.value,
                                        });
                                    }}
                                />
                            </label>
                            <label>
                                Tipo de registro
                                <select
                                    value={v_filtrosActividad.tipo}
                                    onChange={(e) =>
                                        fn_asignarFiltrosActividad({
                                            ...v_filtrosActividad,
                                            tipo: e.target.value,
                                            estado: "",
                                        })
                                    }
                                >
                                    <option value="">Avisos y reportes</option>
                                    <option value="AVISO">Avisos vehiculares</option>
                                    <option value="REPORTE">Reportes de incidentes</option>
                                </select>
                            </label>
                            <label>
                                Estado del registro
                                <select
                                    value={v_filtrosActividad.estado}
                                    onChange={(e) =>
                                        fn_asignarFiltrosActividad({
                                            ...v_filtrosActividad,
                                            estado: e.target.value,
                                        })
                                    }
                                >
                                    <option value="">Todos</option>
                                    {[
                                        ...(v_filtrosActividad.tipo !== "REPORTE" ? ESTADOS_AVISO_VIVI : []),
                                        ...(v_filtrosActividad.tipo !== "AVISO" ? ESTADOS_REPORTE_VIVI : []),
                                    ].map((s) => (
                                        <option key={s} value={s}>
                                            {fn_obtenerEtiquetaEstadoVivi(s)}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </>
                    )}
                    <label>
                        {v_tipo === "users" ? "Inscritos desde" : "Grabados desde"}
                        <input
                            type="date"
                            value={v_filtrosActuales.desde}
                            onChange={(e) =>
                                v_tipo === "users"
                                    ? fn_asignarFiltrosUsuario({
                                          ...v_filtrosUsuario,
                                          desde: e.target.value,
                                      })
                                    : fn_asignarFiltrosActividad({
                                          ...v_filtrosActividad,
                                          desde: e.target.value,
                                      })
                            }
                        />
                    </label>
                    <label>
                        Hasta
                        <input
                            type="date"
                            value={v_filtrosActuales.hasta}
                            onChange={(e) =>
                                v_tipo === "users"
                                    ? fn_asignarFiltrosUsuario({
                                          ...v_filtrosUsuario,
                                          hasta: e.target.value,
                                      })
                                    : fn_asignarFiltrosActividad({
                                          ...v_filtrosActividad,
                                          hasta: e.target.value,
                                      })
                            }
                        />
                    </label>
                    <Boton type="submit" state={v_estaOcupado ? "disabled" : "default"}>
                        {v_estaOcupado ? "Consultando…" : "Consultar"}
                    </Boton>
                    <Boton
                        type="button"
                        variant="outlined"
                        state={v_estaOcupado ? "disabled" : "default"}
                        onClick={() => {
                            fn_cerrarDetalle();
                            fn_asignarNombreSeleccionado("");
                            if (v_tipo === "users") {
                                fn_asignarFiltrosUsuario({ ...USUARIOS_VIVI_VACIOS });
                                void fn_cargar(v_tipo, 0, USUARIOS_VIVI_VACIOS);
                            } else {
                                fn_asignarFiltrosActividad({ ...ACTIVIDAD_VIVI_VACIA });
                                void fn_cargar(v_tipo, 0, ACTIVIDAD_VIVI_VACIA);
                            }
                        }}
                    >
                        Limpiar filtros
                    </Boton>
                </div>
                <p className={styles.muted}>
                    Fechas y horas de Guatemala. Sin fechas se incluye todo el historial.{" "}
                    {v_tipo === "users"
                        ? "Los contadores por usuario incluyen toda su actividad, independientemente de su fecha de inscripción."
                        : "El periodo corresponde a cuándo se guardó el registro, no a la captura de su evidencia."}
                </p>
                {v_tipo === "activity" && v_nombreSeleccionado && (
                    <p>
                        Actividad de <strong>{v_nombreSeleccionado}</strong> · ID{" "}
                        {v_filtrosActividad.usuarioId}
                    </p>
                )}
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
                    <Boton variant="outlined" onClick={() => void fn_cargar(v_tipo)}>
                        Reintentar consulta
                    </Boton>
                </div>
            )}
            {v_estaOcupado && <Esqueleto variant="table" rows={6} label="Consultando datos de VIVI…" />}
            {v_resultado && (
                <section
                    aria-label="Resultados del reporte"
                    aria-busy={v_estaOcupado}
                    className={local.results}
                >
                    <div className={styles.metrics}>
                        {v_tipo === "users" && v_usuarios ? (
                            <>
                                <TarjetaMetrica
                                    label="Usuarios inscritos"
                                    value={v_usuarios.resumen.total}
                                    caption="Según los filtros aplicados"
                                />
                                <TarjetaMetrica label="Cuentas activas" value={v_usuarios.resumen.activos} />
                                <TarjetaMetrica
                                    label="Cuentas inactivas"
                                    value={v_usuarios.resumen.inactivos}
                                />
                                <TarjetaMetrica
                                    label="Con avisos o reportes"
                                    value={v_usuarios.resumen.conActividad}
                                />
                                <TarjetaMetrica
                                    label="Sin avisos ni reportes"
                                    value={v_usuarios.resumen.sinActividad}
                                />
                            </>
                        ) : (
                            v_actividad && (
                                <>
                                    <TarjetaMetrica
                                        label="Registros"
                                        value={v_actividad.resumen.total}
                                        caption="Según los filtros aplicados"
                                    />
                                    <TarjetaMetrica
                                        label="Avisos vehiculares"
                                        value={v_actividad.resumen.avisos}
                                    />
                                    <TarjetaMetrica
                                        label="Reportes de incidentes"
                                        value={v_actividad.resumen.reportes}
                                    />
                                </>
                            )
                        )}
                    </div>
                    {v_tipo === "activity" && v_actividad && v_actividad.resumen.estados.length > 0 && (
                        <div className={local.states} aria-label="Distribución por estado">
                            {v_actividad.resumen.estados.map((s) => (
                                <span key={s.tipo + s.estado}>
                                    {s.tipo === "AVISO" ? "Avisos" : "Reportes"} ·{" "}
                                    {fn_obtenerEtiquetaEstadoVivi(s.estado)} <strong>{s.cantidad}</strong>
                                </span>
                            ))}
                        </div>
                    )}
                    <div className={styles.card}>
                        <header className={local.heading}>
                            <div>
                                <h2>
                                    {v_tipo === "users" ? "Usuarios registrados" : "Actividad registrada"}
                                </h2>
                                <p className={styles.muted}>
                                    {v_aplicado?.desde || "Inicio del historial"} →{" "}
                                    {v_aplicado?.hasta || "Sin fecha final"} · {v_resultado.resumen.total}{" "}
                                    resultados
                                </p>
                            </div>
                            <Boton
                                variant="outlined"
                                onClick={fn_exportarPagina}
                                state={
                                    !v_resultado.items.length || v_estaOcupado || Boolean(v_error)
                                        ? "disabled"
                                        : "default"
                                }
                            >
                                Exportar esta página CSV
                            </Boton>
                        </header>
                        {v_resultado.items.length === 0 ? (
                            <p className={local.empty}>
                                {v_resultado.resumen.total > 0
                                    ? "Esta página ya no contiene registros. Vuelve a consultar desde la primera página."
                                    : "No hay resultados para los filtros aplicados."}
                            </p>
                        ) : (
                            <div
                                className={styles.tableRegion}
                                tabIndex={0}
                                role="region"
                                aria-label={
                                    v_tipo === "users"
                                        ? "Lista de usuarios VIVI"
                                        : "Lista de avisos y reportes"
                                }
                            >
                                {v_tipo === "users" && v_usuarios ? (
                                    <table className={styles.table}>
                                        <thead>
                                            <tr>
                                                <th>Usuario</th>
                                                <th>Contacto de registro</th>
                                                <th>Cuenta</th>
                                                <th>Inscripción</th>
                                                <th>Avisos</th>
                                                <th>Reportes</th>
                                                <th>Acciones</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {v_usuarios.items.map((u) => (
                                                <tr key={u.id}>
                                                    <td>
                                                        <strong>{fn_obtenerNombreCompleto(u)}</strong>
                                                        <small className={local.sub}>ID {u.id}</small>
                                                    </td>
                                                    <td>
                                                        {u.correo}
                                                        <small className={local.sub}>{u.telefono}</small>
                                                    </td>
                                                    <td>
                                                        <span className={local.badge}>
                                                            {u.activo ? "Activa" : "Inactiva"}
                                                        </span>
                                                    </td>
                                                    <td>{fn_formatearFecha(u.registradoEn)}</td>
                                                    <td>{u.avisos}</td>
                                                    <td>{u.reportes}</td>
                                                    <td>
                                                        <div className={styles.actions}>
                                                            <Boton
                                                                variant="text"
                                                                onClick={() => void fn_mostrarUsuario(u.id)}
                                                                aria-label={
                                                                    "Ver datos de " +
                                                                    fn_obtenerNombreCompleto(u)
                                                                }
                                                            >
                                                                Ver datos
                                                            </Boton>
                                                            <Boton
                                                                variant="text"
                                                                onClick={() => fn_mostrarActividad(u)}
                                                                aria-label={
                                                                    "Ver actividad de " +
                                                                    fn_obtenerNombreCompleto(u)
                                                                }
                                                            >
                                                                Ver actividad
                                                            </Boton>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                ) : (
                                    v_actividad && (
                                        <table className={styles.table}>
                                            <thead>
                                                <tr>
                                                    <th>Registro</th>
                                                    <th>Usuario</th>
                                                    <th>Motivo o incidente</th>
                                                    <th>Placa</th>
                                                    <th>Estado</th>
                                                    <th>Grabado</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {v_actividad.items.map((e) => (
                                                    <tr key={e.tipo + e.id}>
                                                        <td>
                                                            <strong>
                                                                {e.tipo === "AVISO"
                                                                    ? "Aviso vehicular"
                                                                    : "Reporte de incidente"}{" "}
                                                                #{e.id}
                                                            </strong>
                                                            {e.codigoCaso && (
                                                                <small className={local.case}>
                                                                    {e.codigoCaso}
                                                                </small>
                                                            )}
                                                        </td>
                                                        <td>
                                                            {e.usuario || "Usuario no disponible"}
                                                            <small className={local.sub}>
                                                                {e.usuarioId
                                                                    ? "ID " + e.usuarioId
                                                                    : "Sin vínculo de usuario"}
                                                            </small>
                                                        </td>
                                                        <td>{e.motivo}</td>
                                                        <td>
                                                            {e.placa
                                                                ? `${e.usoPlaca || ""} - ${e.placa}`
                                                                : "No aplica"}
                                                        </td>
                                                        <td>
                                                            <span className={local.badge}>
                                                                {fn_obtenerEtiquetaEstadoVivi(e.estado)}
                                                            </span>
                                                        </td>
                                                        <td>{fn_formatearFecha(e.registradoEn)}</td>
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
                                    : "0"}{" "}
                                de {v_resultado.resumen.total} · Páginas de hasta {v_resultado.limite}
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
                                            v_tipo,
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
                                            v_tipo,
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
                <section ref={v_seccionDetalle} className={styles.card} aria-label="Datos de inscripción">
                    <header className={local.heading}>
                        <h2>Datos de inscripción · Usuario {v_idDetalle}</h2>
                        <Boton variant="outlined" onClick={fn_cerrarDetalle}>
                            Cerrar ficha
                        </Boton>
                    </header>
                    {v_estaDetalleOcupado && <Esqueleto variant="detail" label="Cargando ficha…" />}
                    {v_errorDetalle && (
                        <div role="alert">
                            <p>{v_errorDetalle}</p>
                            <Boton variant="outlined" onClick={() => void fn_mostrarUsuario(v_idDetalle)}>
                                Reintentar ficha
                            </Boton>
                        </div>
                    )}
                    {v_detalle && (
                        <>
                            <p className={styles.muted}>
                                Datos declarados por el usuario. La placa del perfil no acredita propiedad del
                                vehículo. Sexo, etnia y ubicación conservan los códigos del registro.
                            </p>
                            <dl className={local.details}>
                                {[
                                    ["Nombres", v_detalle.nombres],
                                    ["Apellidos", v_detalle.apellidos],
                                    ["Correo", v_detalle.correo],
                                    ["Teléfono", v_detalle.telefono],
                                    ["Cuenta", v_detalle.activo ? "Activa" : "Inactiva"],
                                    ["Inscripción", fn_formatearFecha(v_detalle.registradoEn)],
                                    ["DPI", v_detalle.dpi],
                                    ["NIT", v_detalle.nit],
                                    ["Fecha de nacimiento", v_detalle.fechaNacimiento],
                                    ["Sexo (código)", v_detalle.sexo],
                                    ["Etnia (código)", v_detalle.etnia],
                                    ["País ISO", v_detalle.pais],
                                    ["Departamento (código)", v_detalle.departamento],
                                    ["Municipio (código)", v_detalle.municipio],
                                    ["Zona", v_detalle.zona],
                                    ["Dirección", v_detalle.direccion],
                                    [
                                        "Placa declarada",
                                        [v_detalle.tipoPlacaDeclarada, v_detalle.placaDeclarada]
                                            .filter(Boolean)
                                            .join(" ") || null,
                                    ],
                                    ["Avisos vehiculares", v_detalle.avisos],
                                    ["Reportes de incidentes", v_detalle.reportes],
                                ].map(([label, value]) => (
                                    <div key={String(label)}>
                                        <dt>{label}</dt>
                                        <dd>{value ?? "No registrado"}</dd>
                                    </div>
                                ))}
                            </dl>
                            <Boton onClick={() => fn_mostrarActividad(v_detalle)}>
                                Consultar actividad de este usuario
                            </Boton>
                        </>
                    )}
                </section>
            )}
        </div>
    );
}
