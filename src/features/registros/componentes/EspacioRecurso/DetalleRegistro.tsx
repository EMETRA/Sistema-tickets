"use client";
import { useQueryClient } from "@tanstack/react-query";
import {
    fn_obtenerClavePlataforma,
    fn_obtenerMensajeErrorConsulta,
    useConsultaPlataforma,
} from "@/compartido/plataforma/consulta";
import { fn_obtenerFechaVisualizacion } from "@/compartido/utilidades/obtenerFechaVisualizacion";
import { fn_obtenerEtiquetaEstado, fn_obtenerTonoEstado } from "@/compartido/utilidades/obtenerTonoEstado";
import { useEffect, useRef, useState } from "react";
import { Boton } from "@/components/atoms/Boton";
import { fn_obtenerDefinicionRecurso } from "@/compartido/plataforma/recursos";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import { fn_ejecutarComandoPlataforma, fn_consultarPlataforma } from "@/compartido/plataforma/cliente";
import type { RegistroPlataforma } from "@/compartido/plataforma/tipos";
import Link from "next/link";
import { ArchivosRegistro } from "./ArchivosRegistro";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import sheet from "./HojaRegistro.module.scss";
import { IconoEspacio } from "@/components/atoms/IconoEspacio/IconoEspacio";
import { SECCIONES_PLATAFORMA } from "@/compartido/plataforma/navegacion";
import {
    TarjetaReunion,
    ChipsParticipante,
} from "@/features/calendario/componentes/CamposReunion/TarjetaReunion";
import { fn_obtenerEnlaceReunion, fn_obtenerLugarReunion } from "@/features/calendario/servicios/reunion";
function fn_obtenerVisualizacion(value: unknown) {
    if (value === null || value === undefined || value === "") return "No disponible";
    if (typeof value === "boolean") return value ? "Sí" : "No";
    return Array.isArray(value) ? value.join(", ") : String(value).replaceAll("_", " ");
}
type VistaPreviaSolicitud = {
    accessVersion: number;
    agregar: { id: number; nombre: string }[];
    retirar: { id: number; nombre: string }[];
    copiaIndependiente: boolean;
};
type Cambio = {
    id: string;
    actor: string;
    accion: string;
    fecha: string;
    resultado: string;
    antes: unknown;
    despues: unknown;
};
type RegistroDetalle = RegistroPlataforma & {
    labels?: Record<string, string>;
    invitacion?: {
        estado: string;
        intentadoEn: string | null;
        enviadoEn: string | null;
    };
};

export function DetalleRegistro({
    type,
    record,
    onClose,
    onEdit,
    onChanged,
}: {
    type: string;
    record: RegistroPlataforma;
    onClose: () => void;
    onEdit: (record: RegistroPlataforma) => void;
    onChanged: () => void;
}) {
    const { data: v_datos } = usePlataforma(),
        v_definicion = fn_obtenerDefinicionRecurso(type, v_datos!.definitions[type]),
        v_dialogo = useRef<HTMLDialogElement>(null),
        [v_pestana, fn_asignarPestana] = useState("info"),
        [v_error, fn_asignarError] = useState(""),
        [v_estaOcupado, fn_asignarEstaOcupado] = useState(false),
        [v_decision, fn_asignarDecision] = useState("APROBAR"),
        [v_observacion, fn_asignarObservacion] = useState("");
    const v_clienteConsulta = useQueryClient();
    const v_rutaDetalle = "/records/" + type + "/" + record.id;
    // Ficha completa (con etiquetas e invitación); mientras llega se muestra la fila de la lista.
    const v_detalle = useConsultaPlataforma<RegistroDetalle>(v_rutaDetalle, { placeholderData: record });
    const v_actual: RegistroDetalle = v_detalle.data ?? record;
    const fn_asignarActual = (next: RegistroDetalle) =>
        v_clienteConsulta.setQueryData(fn_obtenerClavePlataforma(v_rutaDetalle), next);
    const v_consultaHistorial = useConsultaPlataforma<Cambio[]>(
        v_pestana === "history" ? v_rutaDetalle + "/history" : null,
    );
    const v_historial = v_consultaHistorial.data ?? [];
    const v_errorCarga = fn_obtenerMensajeErrorConsulta(v_detalle.error || v_consultaHistorial.error);
    const v_esSoloLectura =
        type === "actividades" && v_actual.visibilidad === "EMPRESA" && !v_datos!.actor.admin;
    const v_empleo = v_actual.datos._rrhh as { unidad?: string; puesto?: string } | undefined;
    const v_automatico = v_actual.datos._automatico as
        { cantidad?: number; primeraVez?: string; ultimaVez?: string } | undefined;
    useEffect(() => {
        v_dialogo.current?.showModal();
    }, []);
    const v_consultaVistaPrevia = useConsultaPlataforma<VistaPreviaSolicitud>(
        type === "solicitudes" && v_datos!.actor.admin && v_actual.estado === "PENDIENTE"
            ? "/requests/" + v_actual.id + "/preview"
            : null,
    );
    const v_vistaPrevia = v_consultaVistaPrevia.data ?? null;
    async function fn_quitar() {
        fn_asignarEstaOcupado(true);
        fn_asignarError("");
        try {
            await fn_ejecutarComandoPlataforma(
                "/records/" + type + "/" + v_actual.id,
                "DELETE",
                { version: v_actual.version },
                v_datos!.actor.admin,
                "Retirar " + v_actual.nombre + " conservando la trazabilidad",
            );
            onChanged();
            onClose();
        } catch (e) {
            fn_asignarError(e instanceof Error ? e.message : "No se pudo retirar el registro.");
        } finally {
            fn_asignarEstaOcupado(false);
        }
    }
    async function fn_decidir() {
        fn_asignarEstaOcupado(true);
        fn_asignarError("");
        try {
            const v_versionAcceso = v_vistaPrevia?.accessVersion;
            const v_actualizado = await fn_ejecutarComandoPlataforma<RegistroPlataforma>(
                "/requests/" + v_actual.id + "/decision",
                "POST",
                {
                    version: v_actual.version,
                    decision: v_decision,
                    observacion: v_observacion,
                    ...(v_versionAcceso ? { accessVersion: v_versionAcceso } : {}),
                },
                true,
                "Resolver solicitud: " + v_actual.nombre,
            );
            fn_asignarActual(v_actualizado);
            onChanged();
        } catch (e) {
            fn_asignarError(e instanceof Error ? e.message : "No se pudo resolver la solicitud.");
        } finally {
            fn_asignarEstaOcupado(false);
        }
    }
    async function fn_aprovisionar() {
        fn_asignarEstaOcupado(true);
        fn_asignarError("");
        try {
            await fn_ejecutarComandoPlataforma(
                "/requests/" + v_actual.id + "/provision",
                "POST",
                { version: v_actual.version },
                true,
                "Crear la cuenta aprobada de " + v_actual.nombre,
            );
            fn_asignarActual(
                await fn_consultarPlataforma<RegistroPlataforma>("/records/" + type + "/" + v_actual.id),
            );
            onChanged();
        } catch (e) {
            fn_asignarError(
                e instanceof Error ? e.message : "No se pudo crear la cuenta; la aprobación se conserva.",
            );
        } finally {
            fn_asignarEstaOcupado(false);
        }
    }
    // Valor legible por tipo de campo; vacío se muestra como «—».
    const v_iconoSeccion =
        SECCIONES_PLATAFORMA.find((s) => s.id === v_definicion.group)?.iconName || "table-cells-large-solid";
    const v_nombreEquipo =
        v_datos!.teams.find((t) => t.id === v_actual.equipoId)?.nombre || "Administración institucional";
    const fn_obtenerValorDato = (field: { key: string; type: string }) => {
        const v_etiqueta = v_actual.labels?.[field.key];
        const v_crudo = v_actual.datos[field.key];
        if (v_etiqueta) return v_etiqueta;
        if (v_crudo === null || v_crudo === undefined || v_crudo === "") return null;
        if (type === "actividades" && field.key === "lugar" && fn_obtenerEnlaceReunion(v_crudo))
            return fn_obtenerLugarReunion(v_crudo)
                ? `${fn_obtenerLugarReunion(v_crudo)} y en línea`
                : "En línea (ver enlace arriba)";
        if (type === "actividades" && field.key === "participantes" && Array.isArray(v_crudo))
            return v_crudo.length ? <ChipsParticipante ids={v_crudo.map(Number)} /> : null;
        if (["date", "datetime"].includes(field.type)) return fn_obtenerFechaVisualizacion(v_crudo);
        if (field.type === "select") return fn_obtenerEtiquetaEstado(String(v_crudo));
        if (field.type === "url")
            return (
                <a href={String(v_crudo)} target="_blank" rel="noreferrer">
                    {String(v_crudo)} ↗
                </a>
            );
        return fn_obtenerVisualizacion(v_crudo);
    };
    return (
        <dialog
            ref={v_dialogo}
            className={`${styles.dialog} ${sheet.sheet}`}
            aria-labelledby="record-detail-title"
            onCancel={(e) => {
                e.preventDefault();
                if (!v_estaOcupado) onClose();
            }}
        >
            {
                <header className={sheet.head}>
                    <span className={sheet.icon} aria-hidden="true">
                        <IconoEspacio name={v_iconoSeccion} size={20} />
                    </span>
                    <div className={sheet.titles}>
                        <p className={sheet.kind}>
                            {v_definicion.singular}
                            <span className={styles.chip} data-tone={fn_obtenerTonoEstado(v_actual.estado)}>
                                {fn_obtenerEtiquetaEstado(v_actual.estado)}
                            </span>
                        </p>
                        <h2 id="record-detail-title">{v_actual.nombre}</h2>
                        <p className={sheet.sub}>
                            {v_nombreEquipo} · Actualizado{" "}
                            {fn_obtenerFechaVisualizacion(v_actual.actualizadoEn)}
                        </p>
                    </div>
                    <button
                        type="button"
                        className={sheet.close}
                        onClick={onClose}
                        disabled={v_estaOcupado}
                        aria-label="Cerrar ficha"
                    >
                        ×
                    </button>
                </header>
            }
            <div className={sheet.body}>
                <div className={styles.toolbar} hidden>
                    <span className={styles.chip} data-tone={fn_obtenerTonoEstado(v_actual.estado)}>
                        {fn_obtenerEtiquetaEstado(v_actual.estado)}
                    </span>
                    <div className={styles.actions}>
                        {!v_esSoloLectura && v_definicion.actions.EDITAR && (
                            <Boton variant="outlined" onClick={() => onEdit(v_actual)}>
                                Editar
                            </Boton>
                        )}
                        {!v_esSoloLectura && v_definicion.actions.ELIMINAR && !v_actual.datos._rrhh && (
                            <Boton
                                variant="outlined"
                                onClick={() => void fn_quitar()}
                                state={v_estaOcupado ? "loading" : "default"}
                            >
                                Retirar
                            </Boton>
                        )}
                    </div>
                </div>
                {["equipos", "miembros"].includes(type) && v_datos?.definitions.activos?.actions.LEER && (
                    <Link
                        className={styles.link}
                        href={
                            "/espacio/inventario?view=inventario&" +
                            (type === "equipos"
                                ? "equipoId=" + v_actual.id
                                : "usuarioId=" + v_actual.usuarioId)
                        }
                    >
                        Ver bienes asignados en el inventario
                    </Link>
                )}
                {v_esSoloLectura && (
                    <p className={styles.muted}>Este registro está disponible solo para consulta.</p>
                )}
                <nav className={styles.tabs} aria-label="Detalle del registro">
                    {[
                        ["info", "Información"],
                        ["files", "Documentos"],
                        ["history", "Historial"],
                    ].map(([id, label]) => (
                        <button
                            key={id}
                            aria-current={v_pestana === id ? "page" : undefined}
                            onClick={() => fn_asignarPestana(id)}
                        >
                            {label}
                        </button>
                    ))}
                </nav>
                {(v_error || v_errorCarga || v_consultaVistaPrevia.error) && (
                    <p role="alert" className={styles.error}>
                        {v_error ||
                            v_errorCarga ||
                            fn_obtenerMensajeErrorConsulta(v_consultaVistaPrevia.error)}
                    </p>
                )}
                {v_pestana === "files" ? (
                    <ArchivosRegistro type={type} record={v_actual} readOnly={v_esSoloLectura} />
                ) : v_pestana === "history" ? (
                    <section className={styles.card}>
                        <h3>Historial de cambios</h3>
                        <ul className={styles.timeline}>
                            {v_historial.map((item) => (
                                <li key={item.id}>
                                    <strong>
                                        {item.accion.replaceAll("_", " ")} · {item.resultado}
                                    </strong>
                                    <p className={styles.muted}>
                                        {item.actor} · {fn_obtenerFechaVisualizacion(item.fecha)}
                                    </p>
                                    <details>
                                        <summary>Ver cambios registrados</summary>
                                        <div className={styles.grid}>
                                            {[
                                                ["Antes", item.antes],
                                                ["Después", item.despues],
                                            ].map(([name, value]) => (
                                                <div key={String(name)}>
                                                    <h4>{String(name)}</h4>
                                                    <pre className={styles.log}>
                                                        {JSON.stringify(value, null, 2)}
                                                    </pre>
                                                </div>
                                            ))}
                                        </div>
                                    </details>
                                </li>
                            ))}
                        </ul>
                        {!v_historial.length && (
                            <p className={styles.muted}>No hay movimientos adicionales registrados.</p>
                        )}
                    </section>
                ) : (
                    <>
                        <section>
                            {type === "incidencias" && v_automatico && (
                                <div>
                                    <h3>Detectada automáticamente</h3>
                                    <p>
                                        Ocurrencias: {v_automatico.cantidad} · Primera detección:{" "}
                                        {fn_obtenerFechaVisualizacion(v_automatico.primeraVez)} · Última
                                        detección: {fn_obtenerFechaVisualizacion(v_automatico.ultimaVez)}
                                    </p>
                                </div>
                            )}
                            {v_empleo && (
                                <div className={styles.card}>
                                    <h3>Datos de RRHH</h3>
                                    <p className={styles.muted}>
                                        Unidad institucional:{" "}
                                        {type === "equipos"
                                            ? v_actual.nombre
                                            : v_datos!.teams.find((t) => t.id === v_actual.equipoId)
                                                  ?.nombre || "Consulta la ficha del equipo"}
                                        . El puesto se actualiza al generar equipos desde RRHH.
                                    </p>
                                    {v_empleo.puesto && (
                                        <p>
                                            <strong>Puesto: </strong>
                                            {v_empleo.puesto}
                                        </p>
                                    )}
                                </div>
                            )}
                            {["activos", "dispositivos"].includes(type) && !!v_actual.datos._inventario && (
                                <section className={styles.card}>
                                    <h3>Asignación institucional</h3>
                                    <p>
                                        Tarjeta:{" "}
                                        {String(
                                            (v_actual.datos._inventario as { tarjeta?: string }).tarjeta ||
                                                "",
                                        )}
                                    </p>
                                    <p>
                                        Empleado:{" "}
                                        {String(
                                            (v_actual.datos._inventario as { nombreEmpleado?: string })
                                                .nombreEmpleado || "",
                                        )}{" "}
                                        ·{" "}
                                        {String(
                                            (v_actual.datos._inventario as { empleado?: number }).empleado ||
                                                "",
                                        )}
                                    </p>
                                    <p className={styles.muted}>
                                        La tarjeta se consulta en el inventario institucional. El responsable
                                        técnico de esta ficha se gestiona por separado.
                                    </p>
                                </section>
                            )}
                            {["activos", "dispositivos"].includes(type) &&
                                !v_actual.datos.inventarioReferencia && (
                                    <p className={sheet.callout} data-tone="warning">
                                        Este registro aún no está vinculado a una tarjeta de responsabilidad
                                        institucional.
                                    </p>
                                )}
                            {type === "actividades" && <TarjetaReunion activity={v_actual} />}
                            {
                                <dl className={sheet.facts}>
                                    {v_definicion.fields
                                        .filter((f) => !["x", "y", "planoX", "planoY"].includes(f.key))
                                        .map((field) => {
                                            const v_valor = fn_obtenerValorDato(field);
                                            return (
                                                <div
                                                    key={field.key}
                                                    className={
                                                        field.type === "textarea" || field.type === "list"
                                                            ? sheet.wide
                                                            : undefined
                                                    }
                                                >
                                                    <dt>{field.label}</dt>
                                                    <dd
                                                        className={v_valor === null ? sheet.empty : undefined}
                                                    >
                                                        {v_valor ?? "—"}
                                                    </dd>
                                                </div>
                                            );
                                        })}
                                </dl>
                            }
                        </section>
                        {type === "solicitudes" && (
                            <section className={styles.card}>
                                <h3>Seguimiento de la solicitud</h3>
                                {v_vistaPrevia && (
                                    <section>
                                        <h4>Impacto de aprobar los accesos solicitados</h4>
                                        <p className={styles.muted}>
                                            {v_vistaPrevia.agregar.length} permisos se agregan ·{" "}
                                            {v_vistaPrevia.retirar.length} se retiran.
                                            {v_vistaPrevia.copiaIndependiente
                                                ? " La copia quedará independiente de cambios futuros del origen."
                                                : ""}
                                        </p>
                                        <details>
                                            <summary>Ver permisos afectados</summary>
                                            {v_vistaPrevia.agregar.map((p) => (
                                                <p key={"a" + p.id}>Agregar: {p.nombre}</p>
                                            ))}
                                            {v_vistaPrevia.retirar.map((p) => (
                                                <p key={"r" + p.id}>Retirar: {p.nombre}</p>
                                            ))}
                                        </details>
                                    </section>
                                )}
                                {v_actual.invitacion && (
                                    <p className={styles.muted}>
                                        Invitación por correo: {v_actual.invitacion.estado}.{" "}
                                        {v_actual.invitacion.estado === "ENVIADA"
                                            ? "El servidor de correo aceptó el envío; esto no confirma lectura del destinatario."
                                            : v_actual.invitacion.estado === "INCIERTO"
                                              ? "El resultado requiere comprobación antes de reenviar."
                                              : "La cuenta ya existe; el envío de invitación se procesa por separado."}
                                    </p>
                                )}
                                {Boolean(v_actual.datos.observacion) && (
                                    <p>{String(v_actual.datos.observacion)}</p>
                                )}
                                {Boolean(v_actual.datos.usuarioCreadoId) && (
                                    <p>Cuenta creada · Usuario {String(v_actual.datos.usuarioCreadoId)}</p>
                                )}
                                {v_datos!.actor.admin && v_actual.estado === "PENDIENTE" && (
                                    <div className={styles.page}>
                                        <label className={styles.field}>
                                            Decisión
                                            <select
                                                className={styles.control}
                                                value={v_decision}
                                                onChange={(e) => fn_asignarDecision(e.target.value)}
                                            >
                                                <option value="APROBAR">
                                                    Aprobar y aplicar los accesos solicitados
                                                </option>
                                                <option value="RECHAZAR">Rechazar</option>
                                            </select>
                                        </label>
                                        <label className={styles.field}>
                                            Fundamento
                                            <textarea
                                                className={styles.control}
                                                value={v_observacion}
                                                onChange={(e) => fn_asignarObservacion(e.target.value)}
                                                minLength={5}
                                                maxLength={2000}
                                            />
                                        </label>
                                        <Boton
                                            onClick={() => void fn_decidir()}
                                            state={
                                                v_estaOcupado
                                                    ? "loading"
                                                    : v_observacion.trim().length < 5
                                                      ? "disabled"
                                                      : "default"
                                            }
                                        >
                                            Confirmar decisión
                                        </Boton>
                                    </div>
                                )}
                                {v_datos!.actor.admin && v_actual.estado === "APROBADA_PENDIENTE_CUENTA" && (
                                    <>
                                        <p className={styles.muted}>
                                            La aprobación está registrada. La creación de cuenta verificará
                                            los datos del empleado en RRHH.
                                        </p>
                                        <Boton
                                            onClick={() => void fn_aprovisionar()}
                                            state={v_estaOcupado ? "loading" : "default"}
                                        >
                                            Crear cuenta aprobada
                                        </Boton>
                                    </>
                                )}
                            </section>
                        )}
                    </>
                )}
            </div>
            {
                <footer className={sheet.foot}>
                    {!v_esSoloLectura && v_definicion.actions.ELIMINAR && !v_actual.datos._rrhh && (
                        <button
                            type="button"
                            className={sheet.danger}
                            onClick={() => void fn_quitar()}
                            disabled={v_estaOcupado}
                        >
                            Retirar registro
                        </button>
                    )}
                    <p>
                        {v_esSoloLectura
                            ? "Disponible solo para consulta."
                            : "Los cambios quedan en el historial con fecha y responsable."}
                    </p>
                    <div className={sheet.footActions}>
                        <Boton
                            variant="outlined"
                            onClick={onClose}
                            state={v_estaOcupado ? "disabled" : "default"}
                        >
                            Cerrar
                        </Boton>
                        {!v_esSoloLectura && v_definicion.actions.EDITAR && (
                            <Boton onClick={() => onEdit(v_actual)}>Editar</Boton>
                        )}
                    </div>
                </footer>
            }
        </dialog>
    );
}
