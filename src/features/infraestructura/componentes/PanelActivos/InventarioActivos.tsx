"use client";
import { keepPreviousData } from "@tanstack/react-query";
import { fn_obtenerMensajeErrorConsulta, useConsultaPlataforma } from "@/compartido/plataforma/consulta";
import { useEffect, useState } from "react";
import { IconoEspacio } from "@/components/atoms/IconoEspacio/IconoEspacio";
import {
    fn_obtenerClaseInventario,
    type ElementoInventario,
} from "@/features/registros/componentes/EspacioRecurso/SelectorInventario";
import common from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import styles from "./PanelActivos.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";

type Resultado = { items: ElementoInventario[]; hayMas: boolean; message?: string };
const ICONOS: Record<string, string> = {
    COMPUTADORA: "desktop-solid",
    PORTATIL: "desktop-solid",
    IMPRESORA: "print-solid",
    SERVIDOR: "layer-group-solid",
    SWITCH: "network-wired-solid",
    ROUTER: "network-wired-solid",
    ACCESS_POINT: "network-wired-solid",
};
const FILTROS = [
    ["numero", "Número de inventario"],
    ["tarjeta", "Tarjeta de responsabilidad"],
    ["empleado", "Código de empleado"],
] as const;

/**
 * Inventario de Activos Fijos con un buscador principal, filtros
 * bajo demanda y el estado de la ficha técnica como etiqueta.
 */
export function InventarioActivos({
    type = "activos",
    usuarioId,
    equipoId,
    empleado: fixedEmployee,
    onSelect,
    onOpen,
}: {
    type?: string;
    usuarioId?: string;
    equipoId?: string;
    empleado?: number;
    onSelect?: (item: ElementoInventario) => void;
    onOpen?: (id: string) => void;
}) {
    const [v_texto, fn_asignarTexto] = useState(""),
        [v_adicional, fn_asignarAdicional] = useState<Record<string, string>>({}),
        [v_borrador, fn_asignarBorrador] = useState<Record<string, string>>({}),
        [v_hayMas, fn_asignarHayMas] = useState(false),
        [v_desplazamiento, fn_asignarDesplazamiento] = useState(0);
    const [v_textoBusqueda, fn_asignarTextoBusqueda] = useState("");
    // El texto libre se aplica al dejar de escribir.
    useEffect(() => {
        const v_temporizador = setTimeout(() => {
            fn_asignarTextoBusqueda(v_texto.trim());
            fn_asignarDesplazamiento(0);
        }, 400);
        return () => clearTimeout(v_temporizador);
    }, [v_texto]);
    const v_parametros = new URLSearchParams();
    if (v_textoBusqueda) v_parametros.set("q", v_textoBusqueda);
    for (const [v_clave, v_valor] of Object.entries(v_adicional))
        if (v_valor) v_parametros.set(v_clave, v_valor);
    if (usuarioId) v_parametros.set("usuarioId", usuarioId);
    if (equipoId) v_parametros.set("equipoId", equipoId);
    if (fixedEmployee) v_parametros.set("empleado", String(fixedEmployee));
    v_parametros.set("offset", String(v_desplazamiento));
    const v_consulta = useConsultaPlataforma<Resultado>(`/inventory/${type}?${v_parametros}`, {
        placeholderData: keepPreviousData,
    });
    const v_resultado = v_consulta.data ?? null;
    const v_estaOcupado = v_consulta.isFetching;
    const v_error = v_consulta.error
        ? fn_obtenerMensajeErrorConsulta(v_consulta.error, "No se pudo consultar Activos Fijos.")
        : "";

    const v_elementos = v_resultado?.items || [];
    const v_conFicha = v_elementos.filter((i) => i.fichaId).length;
    const v_pendiente = v_elementos.filter((i) => !i.fichaId && i.fichaCompleta).length;
    const v_incompleto = v_elementos.filter((i) => !i.fichaCompleta).length;
    const v_activo = Object.entries(v_adicional).filter(([, v]) => v);

    return (
        <section className={styles.inventory} aria-label="Inventario institucional" aria-busy={v_estaOcupado}>
            <div className={styles.searchBar}>
                <label className={styles.search}>
                    <span className={common.srOnly}>Buscar bienes</span>
                    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                        <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
                        <path
                            d="m20 20-3.5-3.5"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                    </svg>
                    <input
                        type="search"
                        placeholder="Buscar por descripción, serie o modelo…"
                        value={v_texto}
                        onChange={(e) => fn_asignarTexto(e.target.value)}
                    />
                </label>
                <button
                    type="button"
                    className={styles.moreFilters}
                    aria-expanded={v_hayMas}
                    onClick={() => {
                        fn_asignarBorrador(v_adicional);
                        fn_asignarHayMas(!v_hayMas);
                    }}
                >
                    Más filtros{v_activo.length ? ` · ${v_activo.length}` : ""}
                </button>
                <button
                    type="button"
                    className={styles.ghost}
                    aria-label="Actualizar bienes"
                    onClick={() => void v_consulta.refetch()}
                >
                    Actualizar
                </button>
            </div>
            {v_hayMas && (
                <form
                    className={styles.filterPanel}
                    onSubmit={(e) => {
                        e.preventDefault();
                        fn_asignarAdicional(v_borrador);
                        fn_asignarDesplazamiento(0);
                        fn_asignarHayMas(false);
                    }}
                >
                    {FILTROS.filter(([key]) => !(key === "empleado" && fixedEmployee)).map(([key, label]) => (
                        <label key={key}>
                            <span>{label}</span>
                            <input
                                inputMode="numeric"
                                value={v_borrador[key] || ""}
                                onChange={(e) =>
                                    fn_asignarBorrador((d) => ({ ...d, [key]: e.target.value.trim() }))
                                }
                            />
                        </label>
                    ))}
                    <div className={styles.filterActions}>
                        <button type="button" className={styles.ghost} onClick={() => fn_asignarBorrador({})}>
                            Limpiar
                        </button>
                        <button type="submit" className={styles.apply}>
                            Aplicar filtros
                        </button>
                    </div>
                </form>
            )}
            {v_activo.length > 0 && (
                <div className={styles.activeFilters}>
                    {v_activo.map(([key, value]) => (
                        <button
                            key={key}
                            type="button"
                            onClick={() => fn_asignarAdicional((e) => ({ ...e, [key]: "" }))}
                            aria-label={`Quitar filtro ${FILTROS.find(([k]) => k === key)?.[1]} ${value}`}
                        >
                            {FILTROS.find(([k]) => k === key)?.[1]}: <strong>{value}</strong>{" "}
                            <span aria-hidden="true">×</span>
                        </button>
                    ))}
                </div>
            )}
            {v_error && (
                <p role="alert" className={common.error}>
                    {v_error}
                </p>
            )}
            {v_resultado?.message && <p role="status">{v_resultado.message}</p>}
            {v_resultado && !v_resultado.message && (
                <>
                    <p className={styles.tally} role="status">
                        <span>
                            <strong>{v_elementos.length}</strong> bienes en esta página
                        </span>
                        <span data-tone="success">{v_conFicha} con ficha técnica</span>
                        <span data-tone="warning">{v_pendiente} sin ficha</span>
                        {v_incompleto > 0 && (
                            <span data-tone="neutral">{v_incompleto} incompletos en origen</span>
                        )}
                    </p>
                    <ul className={styles.assetList}>
                        {v_elementos.map((i, index) => {
                            const v_clase = fn_obtenerClaseInventario(i.descripcion, false);
                            return (
                                <li key={`${i.referencia}:${i.tarjeta}:${i.empleado}:${index}`}>
                                    <span className={styles.assetIcon} aria-hidden="true">
                                        <IconoEspacio
                                            name={ICONOS[v_clase || ""] || "desktop-solid"}
                                            size={18}
                                        />
                                    </span>
                                    <div className={styles.assetMain}>
                                        <strong>
                                            {i.descripcion || "Descripción pendiente en Activos Fijos"}
                                        </strong>
                                        <small>
                                            <b>{i.numeroInventario}</b> · Serie {i.serie || "—"} ·{" "}
                                            {i.modelo || "Sin modelo"}
                                        </small>
                                    </div>
                                    <div className={styles.assetOwner}>
                                        <span>{i.nombreEmpleado || "Empleado"}</span>
                                        <small>
                                            Tarjeta {i.tarjeta} · Empleado {i.empleado}
                                        </small>
                                    </div>
                                    <div className={styles.assetAction}>
                                        {i.fichaId ? (
                                            <>
                                                <span className={common.chip} data-tone="success">
                                                    Con ficha
                                                </span>
                                                {onOpen && (
                                                    <button
                                                        type="button"
                                                        className={common.link}
                                                        onClick={() => onOpen(i.fichaId!)}
                                                    >
                                                        Ver ficha
                                                    </button>
                                                )}
                                            </>
                                        ) : i.fichaCompleta ? (
                                            <>
                                                <span className={common.chip} data-tone="warning">
                                                    Sin ficha
                                                </span>
                                                {onSelect && (
                                                    <button
                                                        type="button"
                                                        className={common.link}
                                                        aria-label={
                                                            "Crear ficha técnica " + i.numeroInventario
                                                        }
                                                        onClick={() => onSelect(i)}
                                                    >
                                                        + Crear ficha
                                                    </button>
                                                )}
                                            </>
                                        ) : (
                                            <span
                                                className={common.chip}
                                                data-tone="neutral"
                                                title="Completa los datos del bien en Activos Fijos"
                                            >
                                                Incompleto en origen
                                            </span>
                                        )}
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                    {!v_elementos.length && (
                        <p className={styles.emptyList}>
                            Ningún bien coincide. Revisa la descripción, la serie o los filtros aplicados.
                        </p>
                    )}
                    {(v_desplazamiento > 0 || v_resultado.hayMas) && (
                        <div className={styles.pager}>
                            <button
                                type="button"
                                className={styles.ghost}
                                disabled={v_estaOcupado || !v_desplazamiento}
                                aria-label="Bienes anteriores"
                                onClick={() => fn_asignarDesplazamiento((v) => Math.max(0, v - 50))}
                            >
                                ← Anteriores
                            </button>
                            <span>Página {Math.floor(v_desplazamiento / 50) + 1}</span>
                            <button
                                type="button"
                                className={styles.ghost}
                                disabled={v_estaOcupado || !v_resultado.hayMas}
                                aria-label="Bienes siguientes"
                                onClick={() => fn_asignarDesplazamiento((v) => v + 50)}
                            >
                                Siguientes →
                            </button>
                        </div>
                    )}
                </>
            )}
            {v_estaOcupado && !v_resultado && (
                <Esqueleto variant="table" rows={6} label="Consultando Activos Fijos…" />
            )}
        </section>
    );
}
export default InventarioActivos;
