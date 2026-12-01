"use client";
import { keepPreviousData, useQueryClient } from "@tanstack/react-query";
import {
    fn_obtenerMensajeErrorConsulta,
    useConsultasPlataforma,
    useConsultaPlataforma,
} from "@/compartido/plataforma/consulta";
import { fn_obtenerEtiquetaEstado, fn_obtenerTonoEstado } from "@/compartido/utilidades/obtenerTonoEstado";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Boton } from "@/components/atoms/Boton";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import type { ResultadoPagina, RegistroPlataforma } from "@/compartido/plataforma/tipos";
import {
    PRESENTACION_RECURSO,
    fn_obtenerDefinicionRecurso,
    fn_obtenerValorRecurso,
} from "@/compartido/plataforma/recursos";
import { EditorRegistro } from "./EditorRegistro";
import { fn_obtenerFechaVisualizacion } from "@/compartido/utilidades/obtenerFechaVisualizacion";
import { DetalleRegistro } from "./DetalleRegistro";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";
// Filtros rápidos por estado (el API acepta ?estado=).
const FILTROS_ESTADO: Record<string, [string, string][]> = {
    solicitudes: [
        ["PENDIENTE", "Pendientes"],
        ["APROBADA_PENDIENTE_CUENTA", "Aprobadas sin cuenta"],
        ["ATENDIDA", "Atendidas"],
        ["RECHAZADA", "Rechazadas"],
        ["", "Todas"],
    ],
};
export function EspacioRecurso({
    group,
    initialType,
    types,
    hideTabs = false,
    hideDescription = false,
    scopeEquipoId,
    extraActions,
}: {
    group: string;
    initialType?: string;
    types?: string[];
    hideTabs?: boolean;
    hideDescription?: boolean;
    scopeEquipoId?: string;
    extraActions?: React.ReactNode;
}) {
    const { data: v_datos } = usePlataforma();
    const v_opciones = Object.entries(v_datos!.definitions).filter(
        ([id, d]) => d.group === group && (!types || types.includes(id)),
    );
    const [v_tipo, fn_asignarTipo] = useState(initialType || v_opciones[0]?.[0] || ""),
        [v_consulta, fn_asignarConsulta] = useState(""),
        [v_desplazamiento, fn_asignarDesplazamiento] = useState(0),
        [v_seleccionado, fn_asignarSeleccionado] = useState<RegistroPlataforma | null>(null),
        [v_editando, fn_asignarEditando] = useState<RegistroPlataforma | null | undefined>(undefined),
        [v_mensaje, fn_asignarMensaje] = useState(""),
        // Las solicitudes abren en «Pendientes», la pregunta diaria.
        [v_estado, fn_asignarEstado] = useState(v_tipo === "solicitudes" ? "PENDIENTE" : "");
    const v_filtrosEstado = FILTROS_ESTADO[v_tipo];
    const v_definicionCruda = v_datos!.definitions[v_tipo],
        v_definicion = v_definicionCruda ? fn_obtenerDefinicionRecurso(v_tipo, v_definicionCruda) : null,
        v_copia = PRESENTACION_RECURSO[v_tipo];
    const v_clienteConsulta = useQueryClient();
    // «Actualizar»: vuelve a consultar las listas de registros del panel.
    const fn_actualizar = useCallback(
        () => void v_clienteConsulta.invalidateQueries({ queryKey: ["platform"] }),
        [v_clienteConsulta],
    );
    // Las listas no traen nombres de personas ni de referencias; se resuelven aquí.
    const v_camposRef =
        v_copia && v_definicion
            ? v_copia.columns
                  .map((c) => v_definicion.fields.find((f) => f.key === c.key))
                  .filter(
                      (f): f is NonNullable<typeof f> =>
                          !!f && (f.type === "user" || (f.type === "ref" && !!f.resource)),
                  )
            : [];
    const v_fuentesRef = [
        ...new Set(
            v_camposRef.map((f) => (f.type === "user" ? "/people?q=" : `/records/${f.resource}?limit=100`)),
        ),
    ];
    const v_listasRef = useConsultasPlataforma<
        ResultadoPagina<RegistroPlataforma> | { id: number | string; nombre: string }[]
    >(v_fuentesRef, { staleTime: 60_000 });
    const v_nombresRef = useMemo(
        () =>
            Object.fromEntries(
                v_listasRef.data
                    .flatMap((r) => (r ? (Array.isArray(r) ? r : r.items) : []))
                    .map((x) => [String(x.id), x.nombre]),
            ) as Record<string, string>,
        [v_listasRef.data],
    );
    // La búsqueda se aplica 200 ms después de dejar de escribir.
    const [v_consultaRetardada, fn_asignarConsultaRetardada] = useState(v_consulta);
    useEffect(() => {
        const v_temporizador = setTimeout(() => fn_asignarConsultaRetardada(v_consulta), 200);
        return () => clearTimeout(v_temporizador);
    }, [v_consulta]);
    const v_parametrosLista = new URLSearchParams({
        limit: "25",
        offset: String(v_desplazamiento),
        q: v_consultaRetardada,
    });
    if (scopeEquipoId) v_parametrosLista.set("equipoId", scopeEquipoId);
    if (v_estado && FILTROS_ESTADO[v_tipo]) v_parametrosLista.set("estado", v_estado);
    const v_lista = useConsultaPlataforma<ResultadoPagina<RegistroPlataforma>>(
        v_definicion?.actions.LEER ? `/records/${v_tipo}?${v_parametrosLista}` : null,
        { placeholderData: keepPreviousData },
    );
    const v_resultado = v_lista.data ?? { items: [], total: 0, offset: 0, limit: 25 };
    const v_estaCargando = v_lista.isFetching;
    const v_error = fn_obtenerMensajeErrorConsulta(v_lista.error);
    if (!v_definicion) return <p className={styles.card}>No tienes registros disponibles en esta sección.</p>;
    return (
        <section className={styles.page} aria-label={v_definicion.title}>
            {!hideTabs && v_opciones.length > 1 && (
                <nav className={styles.tabs} aria-label="Registros de la sección">
                    {v_opciones.map(([id, d]) => (
                        <button
                            key={id}
                            aria-current={v_tipo === id ? "page" : undefined}
                            onClick={() => {
                                fn_asignarTipo(id);
                                fn_asignarDesplazamiento(0);
                                fn_asignarConsulta("");
                                fn_asignarSeleccionado(null);
                            }}
                        >
                            {fn_obtenerDefinicionRecurso(id, d).title}
                        </button>
                    ))}
                </nav>
            )}
            <div className={styles.toolbar}>
                <div>
                    <h2>{v_definicion.title}</h2>
                    {!hideDescription && v_copia?.description && (
                        <p className={styles.muted}>{v_copia.description}</p>
                    )}
                </div>
                <div className={styles.actions}>
                    {extraActions}
                    <Boton variant="outlined" onClick={fn_actualizar}>
                        Actualizar registros
                    </Boton>
                    {v_definicion.actions.INSERTAR && (
                        <Boton onClick={() => fn_asignarEditando(null)}>
                            Registrar {v_definicion.singular.toLowerCase()}
                        </Boton>
                    )}
                </div>
            </div>
            {v_mensaje && (
                <p role="status" className={styles.success}>
                    {v_mensaje}
                </p>
            )}
            <div className={styles.listPanel} aria-busy={v_estaCargando && !!v_definicion.actions.LEER}>
                {v_definicion.actions.LEER && (
                    <div className={styles.toolbar}>
                        <input
                            className={styles.control + " " + styles.search}
                            type="search"
                            aria-label="Buscar registro"
                            placeholder="Buscar registro"
                            value={v_consulta}
                            onChange={(e) => {
                                fn_asignarConsulta(e.target.value);
                                fn_asignarDesplazamiento(0);
                            }}
                        />
                        {v_filtrosEstado && (
                            <div className={styles.stateFilters} role="group" aria-label="Filtrar por estado">
                                {v_filtrosEstado.map(([value, label]) => (
                                    <button
                                        key={value}
                                        type="button"
                                        aria-pressed={v_estado === value}
                                        data-tone={value ? fn_obtenerTonoEstado(value) : undefined}
                                        onClick={() => {
                                            fn_asignarEstado(value);
                                            fn_asignarDesplazamiento(0);
                                        }}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                        )}
                        {!v_estaCargando && !v_error && (
                            <p className={styles.muted} role="status">
                                {v_resultado.total} {v_resultado.total === 1 ? "registro" : "registros"}
                            </p>
                        )}
                    </div>
                )}
                {v_error ? (
                    <div role="alert" className={styles.error}>
                        {v_error}{" "}
                        <button className={styles.link} onClick={fn_actualizar}>
                            Reintentar registros
                        </button>
                    </div>
                ) : v_estaCargando && v_definicion.actions.LEER ? (
                    <Esqueleto variant="table" rows={6} label="Cargando registros…" />
                ) : v_definicion.actions.LEER ? (
                    <>
                        <div className={styles.tableRegion}>
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>Nombre</th>
                                        {v_copia ? (
                                            v_copia.columns.map((c) => <th key={c.key}>{c.label}</th>)
                                        ) : (
                                            <>
                                                <th>Estado</th>
                                                <th>Equipo</th>
                                                <th>Actualizado</th>
                                            </>
                                        )}
                                    </tr>
                                </thead>
                                <tbody>
                                    {v_resultado.items.map((row) => (
                                        <tr key={row.id}>
                                            <td>
                                                <button
                                                    className={styles.link}
                                                    onClick={() => fn_asignarSeleccionado(row)}
                                                >
                                                    {row.nombre}
                                                </button>
                                            </td>
                                            {v_copia ? (
                                                v_copia.columns.map((c) => (
                                                    <td key={c.key}>
                                                        {c.key === "estado" ? (
                                                            <span
                                                                className={styles.chip}
                                                                data-tone={fn_obtenerTonoEstado(row.estado)}
                                                            >
                                                                {fn_obtenerEtiquetaEstado(row.estado)}
                                                            </span>
                                                        ) : (
                                                            (v_camposRef.some((f) => f.key === c.key) &&
                                                                v_nombresRef[String(row.datos[c.key])]) ||
                                                            (v_definicion.fields.find((f) => f.key === c.key)
                                                                ?.type === "select" &&
                                                                !!row.datos[c.key] &&
                                                                fn_obtenerEtiquetaEstado(
                                                                    String(row.datos[c.key]),
                                                                )) ||
                                                            fn_obtenerValorRecurso(row, c.key, v_datos!.teams)
                                                        )}
                                                    </td>
                                                ))
                                            ) : (
                                                <>
                                                    <td>
                                                        <span
                                                            className={styles.chip}
                                                            data-tone={fn_obtenerTonoEstado(row.estado)}
                                                        >
                                                            {fn_obtenerEtiquetaEstado(row.estado)}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        {v_datos!.teams.find((t) => t.id === row.equipoId)
                                                            ?.nombre || "Administración institucional"}
                                                    </td>
                                                    <td>{fn_obtenerFechaVisualizacion(row.actualizadoEn)}</td>
                                                </>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {!v_resultado.items.length && (
                                <div className={styles.card}>
                                    <p>No hay registros que coincidan con esta consulta.</p>
                                    {v_definicion.actions.INSERTAR && (
                                        <p className={styles.muted}>
                                            Usa Registrar {v_definicion.singular.toLowerCase()} para añadir el
                                            primero.
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                        <div className={styles.toolbar}>
                            <p className={styles.muted}>
                                Página {Math.floor(v_desplazamiento / 25) + 1} de{" "}
                                {Math.max(1, Math.ceil(v_resultado.total / 25))}
                            </p>
                            <div className={styles.actions}>
                                <Boton
                                    variant="outlined"
                                    state={v_desplazamiento && !v_estaCargando ? "default" : "disabled"}
                                    onClick={() => fn_asignarDesplazamiento((v) => Math.max(0, v - 25))}
                                >
                                    Anterior
                                </Boton>
                                <Boton
                                    variant="outlined"
                                    state={
                                        v_desplazamiento + 25 < v_resultado.total && !v_estaCargando
                                            ? "default"
                                            : "disabled"
                                    }
                                    onClick={() => fn_asignarDesplazamiento((v) => v + 25)}
                                >
                                    Siguiente
                                </Boton>
                            </div>
                        </div>
                    </>
                ) : (
                    <p className={styles.muted}>Puedes registrar información en este módulo.</p>
                )}
            </div>
            {v_editando !== undefined && (
                <EditorRegistro
                    key={v_editando?.id || "new-" + v_tipo}
                    type={v_tipo}
                    record={v_editando || undefined}
                    initialTeamId={scopeEquipoId}
                    onClose={() => fn_asignarEditando(undefined)}
                    onSaved={() => {
                        fn_asignarEditando(undefined);
                        fn_asignarSeleccionado(null);
                        fn_asignarMensaje("El registro se guardó correctamente.");
                        fn_actualizar();
                    }}
                />
            )}
            {v_seleccionado && v_editando === undefined && (
                <DetalleRegistro
                    key={v_seleccionado.id}
                    type={v_tipo}
                    record={v_seleccionado}
                    onClose={() => fn_asignarSeleccionado(null)}
                    onEdit={fn_asignarEditando}
                    onChanged={fn_actualizar}
                />
            )}
        </section>
    );
}
