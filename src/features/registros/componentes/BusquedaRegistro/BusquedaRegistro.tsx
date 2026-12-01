"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { IconoEspacio } from "@/components/atoms/IconoEspacio/IconoEspacio";
import { fn_obtenerEtiquetaEstado, fn_obtenerTonoEstado } from "@/compartido/utilidades/obtenerTonoEstado";
import { fn_obtenerMensajeErrorConsulta, useConsultaPlataforma } from "@/compartido/plataforma/consulta";
import { SECCIONES_PLATAFORMA } from "@/compartido/plataforma/navegacion";
import type { RegistroPlataforma } from "@/compartido/plataforma/tipos";
import {
    fn_obtenerDiasDesdeHoy,
    fn_obtenerDiasRelativos,
} from "@/features/infraestructura/componentes/PanelActivos/fechasActivo";
import { DetalleRegistro } from "../EspacioRecurso/DetalleRegistro";
import { EditorRegistro } from "../EspacioRecurso/EditorRegistro";
import common from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import styles from "./BusquedaRegistro.module.scss";

type Resultado = {
    consulta: string;
    grupos: { tipo: string; titulo: string; grupo: string; items: RegistroPlataforma[]; total: number }[];
    limitePorGrupo: number;
};
const CLAVE_RECIENTE = "panel-busquedas";
const fn_interpretarReciente = (raw: string): string[] => {
    try {
        const v_v = JSON.parse(raw);
        return Array.isArray(v_v) ? v_v.slice(0, 6) : [];
    } catch {
        return [];
    }
};
const fn_obtenerInstantaneaReciente = () => {
    try {
        return localStorage.getItem(CLAVE_RECIENTE) || "[]";
    } catch {
        return "[]";
    }
};
const fn_leerReciente = () => fn_interpretarReciente(fn_obtenerInstantaneaReciente());
const fn_suscribirReciente = (notify: () => void) => {
    window.addEventListener(CLAVE_RECIENTE, notify);
    return () => window.removeEventListener(CLAVE_RECIENTE, notify);
};

/** Búsqueda en vivo de registros del panel, agrupada por sección y abierta en su ficha. */
export function BusquedaRegistro() {
    const [v_textoBusqueda, fn_asignarTextoBusqueda] = useState("");
    const [v_termino, fn_asignarTermino] = useState("");
    const [v_tipo, fn_asignarTipo] = useState("");
    const v_recienteCrudo = useSyncExternalStore(
        fn_suscribirReciente,
        fn_obtenerInstantaneaReciente,
        () => "[]",
    );
    const v_reciente = useMemo(() => fn_interpretarReciente(v_recienteCrudo), [v_recienteCrudo]);
    const [v_abierto, fn_asignarAbierto] = useState<{ type: string; record: RegistroPlataforma } | null>(
        null,
    );
    const [v_editando, fn_asignarEditando] = useState<{ type: string; record: RegistroPlataforma } | null>(
        null,
    );
    const v_entrada = useRef<HTMLInputElement>(null);

    useEffect(() => {
        v_entrada.current?.focus();
    }, []);
    // Espera 300 ms después de la última tecla antes de consultar.
    useEffect(() => {
        const v_temporizador = setTimeout(() => fn_asignarTermino(v_textoBusqueda.trim()), 300);
        return () => clearTimeout(v_temporizador);
    }, [v_textoBusqueda]);
    const v_consulta = useConsultaPlataforma<Resultado>(
        v_termino.length >= 2 ? "/search?q=" + encodeURIComponent(v_termino) : null,
    );
    const v_resultado = v_textoBusqueda.trim().length >= 2 ? (v_consulta.data ?? null) : null;
    const v_estaOcupado = v_consulta.isFetching;
    const v_error =
        v_textoBusqueda.trim().length >= 2 ? fn_obtenerMensajeErrorConsulta(v_consulta.error) : "";
    // El filtro elegido solo vale si la nueva búsqueda tiene ese grupo.
    const v_tipoActivo = v_resultado?.grupos.some((g) => g.tipo === v_tipo) ? v_tipo : "";
    // Recuerda la búsqueda (solo en este navegador) cuando trae resultados.
    useEffect(() => {
        if (!v_consulta.data) return;
        try {
            const v_siguiente = [
                v_consulta.data.consulta,
                ...fn_leerReciente().filter((x) => x !== v_consulta.data!.consulta),
            ].slice(0, 6);
            localStorage.setItem(CLAVE_RECIENTE, JSON.stringify(v_siguiente));
            window.dispatchEvent(new Event(CLAVE_RECIENTE));
        } catch {
            /* sin almacenamiento local */
        }
    }, [v_consulta.data]);

    const v_grupos = (v_resultado?.grupos || []).filter((g) => !v_tipoActivo || g.tipo === v_tipoActivo);
    const v_total = (v_resultado?.grupos || []).reduce((n, g) => n + g.total, 0);
    return (
        <section className={styles.search} aria-label="Buscar registros">
            <label className={styles.box}>
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
                    <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <span className={common.srOnly}>Buscar en mi espacio de trabajo</span>
                <input
                    ref={v_entrada}
                    type="search"
                    value={v_textoBusqueda}
                    maxLength={100}
                    placeholder="Nombre de un equipo, sistema, servidor, ubicación, solicitud…"
                    onChange={(e) => fn_asignarTextoBusqueda(e.target.value)}
                />
                {v_estaOcupado && <span className={styles.spinner} aria-label="Buscando" />}
            </label>
            {!v_resultado && !v_error && (
                <div className={styles.idle}>
                    {v_reciente.length > 0 && (
                        <div className={styles.recent}>
                            <span>Búsquedas recientes</span>
                            {v_reciente.map((r) => (
                                <button key={r} type="button" onClick={() => fn_asignarTextoBusqueda(r)}>
                                    {r}
                                </button>
                            ))}
                        </div>
                    )}
                    <p>
                        Escribe al menos dos letras. Se buscan por nombre los registros que tu perfil puede
                        ver: fichas técnicas, dispositivos, sistemas, servidores, ubicaciones, equipos,
                        solicitudes y más.
                    </p>
                </div>
            )}
            {v_error && (
                <p role="alert" className={common.error}>
                    {v_error}
                </p>
            )}
            {v_resultado && (
                <>
                    <div className={styles.types} role="group" aria-label="Filtrar por tipo de registro">
                        <button type="button" aria-pressed={!v_tipoActivo} onClick={() => fn_asignarTipo("")}>
                            Todo <b>{v_total}</b>
                        </button>
                        {v_resultado.grupos.map((g) => (
                            <button
                                key={g.tipo}
                                type="button"
                                aria-pressed={v_tipoActivo === g.tipo}
                                onClick={() => fn_asignarTipo(g.tipo)}
                            >
                                {g.titulo} <b>{g.total}</b>
                            </button>
                        ))}
                    </div>
                    {v_grupos.map((g) => {
                        const v_icono =
                            SECCIONES_PLATAFORMA.find((s) => s.id === g.grupo)?.iconName ||
                            "table-cells-large-solid";
                        return (
                            <section key={g.tipo} className={styles.group} aria-label={g.titulo}>
                                <header>
                                    <span className={styles.icon} aria-hidden="true">
                                        <IconoEspacio name={v_icono} size={16} />
                                    </span>
                                    <h3>{g.titulo}</h3>
                                    <span className={styles.count}>{g.total}</span>
                                    <Link href={"/espacio/" + g.grupo} className={common.link}>
                                        Abrir sección
                                    </Link>
                                </header>
                                <ul>
                                    {g.items.map((item) => (
                                        <li key={item.id}>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    fn_asignarAbierto({ type: g.tipo, record: item })
                                                }
                                            >
                                                <span className={styles.name}>{item.nombre}</span>
                                                <span
                                                    className={common.chip}
                                                    data-tone={fn_obtenerTonoEstado(item.estado)}
                                                >
                                                    {fn_obtenerEtiquetaEstado(item.estado)}
                                                </span>
                                                <span className={styles.when}>
                                                    Actualizado{" "}
                                                    {fn_obtenerDiasRelativos(
                                                        fn_obtenerDiasDesdeHoy(item.actualizadoEn),
                                                    ).toLowerCase()}
                                                </span>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                                {g.total > v_resultado.limitePorGrupo && (
                                    <p className={styles.more}>
                                        Se muestran {v_resultado.limitePorGrupo} de {g.total}. Afina la
                                        búsqueda o abre la sección.
                                    </p>
                                )}
                            </section>
                        );
                    })}
                    {!v_resultado.grupos.length && (
                        <p className={styles.empty}>
                            Sin coincidencias para «{v_resultado.consulta}» dentro de tu alcance. Prueba con
                            otra palabra del nombre.
                        </p>
                    )}
                </>
            )}
            {v_abierto && !v_editando && (
                <DetalleRegistro
                    type={v_abierto.type}
                    record={v_abierto.record}
                    onClose={() => fn_asignarAbierto(null)}
                    onEdit={(r) => fn_asignarEditando({ type: v_abierto.type, record: r })}
                    onChanged={() => void v_consulta.refetch()}
                />
            )}
            {v_editando && (
                <EditorRegistro
                    type={v_editando.type}
                    record={v_editando.record}
                    onClose={() => fn_asignarEditando(null)}
                    onSaved={() => {
                        fn_asignarEditando(null);
                        fn_asignarAbierto(null);
                        void v_consulta.refetch();
                    }}
                />
            )}
        </section>
    );
}
export default BusquedaRegistro;
