"use client";
import { useState } from "react";
import { fn_obtenerMensajeErrorConsulta, useConsultaPlataforma } from "@/compartido/plataforma/consulta";
import { Boton } from "@/components/atoms/Boton";
import { ErrorPlataforma } from "@/compartido/plataforma/cliente";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";
export type ElementoInventario = {
    referencia: string;
    numeroInventario: string;
    tarjeta: string;
    empleado: number;
    nombreEmpleado: string;
    descripcion: string;
    serie: string;
    modelo: string;
    entrada: number;
    fichaCompleta: boolean;
    fichaId?: string | null;
};
export function fn_obtenerClaseInventario(description: string, network: boolean) {
    const v_s = description
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toUpperCase();
    if (/SWITCH/.test(v_s)) return "SWITCH";
    if (/ROUTER/.test(v_s)) return "ROUTER";
    if (/ACCESS.?POINT|PUNTO DE ACCESO/.test(v_s)) return "ACCESS_POINT";
    if (network) return /COMPUTADOR|CPU|LAPTOP|PORTATIL/.test(v_s) ? "EQUIPO" : undefined;
    if (/LAPTOP|PORTATIL/.test(v_s)) return "PORTATIL";
    if (/COMPUTADOR|CPU/.test(v_s)) return "COMPUTADORA";
    if (/IMPRESORA/.test(v_s)) return "IMPRESORA";
    if (/SERVIDOR/.test(v_s)) return "SERVIDOR";
    return undefined;
}
export function fn_obtenerInventarioInicial(item: ElementoInventario, type: string) {
    const v_clase = fn_obtenerClaseInventario(item.descripcion, type === "dispositivos");
    return {
        inventarioReferencia: item.referencia,
        numeroInventario: item.numeroInventario,
        serie: item.serie,
        modelo: item.modelo,
        ...(v_clase ? { clase: v_clase } : {}),
        ...(type === "activos" ? { detalle: item.descripcion } : {}),
    };
}
type Resultado = { items: ElementoInventario[]; hayMas: boolean; message?: string };
export function CatalogoInventario({
    type = "activos",
    usuarioId,
    equipoId,
    empleado: fixedEmployee,
    onSelect,
    onOpen,
    title = "Bienes de Activos Fijos",
    embedded = false,
}: {
    type?: string;
    usuarioId?: string;
    equipoId?: string;
    empleado?: number;
    onSelect?: (item: ElementoInventario) => void;
    onOpen?: (id: string) => void;
    title?: string;
    embedded?: boolean;
}) {
    const [v_empleado, fn_asignarEmpleado] = useState(""),
        [v_tarjeta, fn_asignarTarjeta] = useState(""),
        [v_numero, fn_asignarNumero] = useState(""),
        [v_consulta, fn_asignarConsulta] = useState(""),
        [v_filtros, fn_asignarFiltros] = useState(""),
        [v_desplazamiento, fn_asignarDesplazamiento] = useState(0);
    const v_parametrosInventario = new URLSearchParams(v_filtros);
    if (usuarioId) v_parametrosInventario.set("usuarioId", usuarioId);
    if (equipoId) v_parametrosInventario.set("equipoId", equipoId);
    if (fixedEmployee) v_parametrosInventario.set("empleado", String(fixedEmployee));
    v_parametrosInventario.set("offset", String(v_desplazamiento));
    const v_inventario = useConsultaPlataforma<Resultado>(`/inventory/${type}?${v_parametrosInventario}`);
    const v_resultado = v_inventario.isFetching ? null : (v_inventario.data ?? null);
    const v_estaOcupado = v_inventario.isFetching;
    const v_esDenegado = v_inventario.error instanceof ErrorPlataforma && v_inventario.error.status === 403;
    const v_error = v_inventario.error
        ? fn_obtenerMensajeErrorConsulta(v_inventario.error, "No se pudo consultar Activos Fijos.")
        : "";
    function fn_buscar(e?: { preventDefault(): void }) {
        e?.preventDefault();
        fn_asignarFiltros(
            new URLSearchParams(
                Object.entries({ empleado: v_empleado, tarjeta: v_tarjeta, numero: v_numero, q: v_consulta })
                    .filter(([, value]) => value.trim())
                    .map(([key, value]) => [key, value.trim()]),
            ).toString(),
        );
        fn_asignarDesplazamiento(0);
        // Con los mismos filtros, «Consultar» vuelve a pedir los datos.
        void v_inventario.refetch();
    }
    const ContenedorFiltro = embedded ? "div" : "form";
    return (
        <section className={styles.card} aria-label="Inventario institucional">
            <div className={styles.toolbar}>
                <div>
                    <h3>{title}</h3>
                    <p className={styles.muted}>
                        Origen: Activos Fijos. La ficha técnica se completa en Tickets.
                    </p>
                </div>
                <Boton
                    type="button"
                    variant="outlined"
                    state={v_estaOcupado ? "disabled" : "default"}
                    onClick={() => void v_inventario.refetch()}
                >
                    Actualizar bienes
                </Boton>
            </div>
            {!v_esDenegado && (
                <ContenedorFiltro
                    onSubmit={embedded ? undefined : fn_buscar}
                    onKeyDown={(e) => {
                        if (embedded && e.key === "Enter") {
                            e.preventDefault();
                            fn_buscar();
                        }
                    }}
                    className={styles.toolbar}
                >
                    {!usuarioId && !fixedEmployee && (
                        <label className={styles.field}>
                            Código de empleado (opcional)
                            <input
                                className={styles.control}
                                type="number"
                                min="1"
                                value={v_empleado}
                                onChange={(e) => fn_asignarEmpleado(e.target.value)}
                            />
                        </label>
                    )}
                    <label className={styles.field}>
                        Tarjeta de responsabilidad
                        <input
                            className={styles.control}
                            maxLength={40}
                            value={v_tarjeta}
                            onChange={(e) => fn_asignarTarjeta(e.target.value)}
                        />
                    </label>
                    <label className={styles.field}>
                        Número de inventario
                        <input
                            className={styles.control}
                            inputMode="numeric"
                            pattern="[0-9]*"
                            maxLength={16}
                            value={v_numero}
                            onChange={(e) => fn_asignarNumero(e.target.value)}
                        />
                    </label>
                    <label className={styles.field}>
                        Descripción o serie
                        <input
                            className={styles.control}
                            maxLength={100}
                            value={v_consulta}
                            onChange={(e) => fn_asignarConsulta(e.target.value)}
                        />
                    </label>
                    <Boton
                        type={embedded ? "button" : "submit"}
                        onClick={embedded ? () => fn_buscar() : undefined}
                        state={v_estaOcupado ? "disabled" : "default"}
                    >
                        Consultar bienes
                    </Boton>
                </ContenedorFiltro>
            )}
            {v_estaOcupado && <Esqueleto variant="table" rows={4} label="Consultando Activos Fijos…" />}
            {v_error && (
                <p role="alert" className={styles.error}>
                    {v_error}
                </p>
            )}
            {v_resultado?.message && <p role="status">{v_resultado.message}</p>}
            {v_resultado && !v_resultado.message && (
                <>
                    <div className={styles.tableRegion}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Inventario / descripción</th>
                                    <th>Asignación institucional</th>
                                    <th>Serie / modelo</th>
                                    {(onSelect || onOpen) && <th>Ficha técnica</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {v_resultado.items.map((i, index) => (
                                    <tr key={`${i.referencia}:${i.tarjeta}:${i.empleado}:${index}`}>
                                        <td>
                                            <strong>{i.numeroInventario}</strong>
                                            <p>{i.descripcion || "Descripción pendiente en Activos Fijos"}</p>
                                            {!i.fichaCompleta && (
                                                <small>Ficha del bien incompleta en origen</small>
                                            )}
                                        </td>
                                        <td>
                                            Tarjeta {i.tarjeta}
                                            <p>
                                                {i.nombreEmpleado || "Empleado"} · {i.empleado}
                                            </p>
                                        </td>
                                        <td>
                                            {i.serie || "Sin serie"}
                                            <p>{i.modelo || "Sin modelo"}</p>
                                        </td>
                                        {(onSelect || onOpen) && (
                                            <td>
                                                {i.fichaId && onOpen ? (
                                                    <button
                                                        type="button"
                                                        className={styles.link}
                                                        onClick={() => onOpen(i.fichaId!)}
                                                    >
                                                        Ver ficha
                                                    </button>
                                                ) : onSelect && i.fichaCompleta ? (
                                                    <button
                                                        type="button"
                                                        className={styles.link}
                                                        aria-label={
                                                            "Crear ficha técnica " + i.numeroInventario
                                                        }
                                                        onClick={() => onSelect(i)}
                                                    >
                                                        + Crear ficha técnica
                                                    </button>
                                                ) : (
                                                    <span className={styles.muted}>Solo consulta</span>
                                                )}
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {!v_resultado.items.length && (
                        <p role="status">
                            No se encontraron bienes vigentes con estos filtros. Revisa el código de empleado
                            y la tarjeta en Activos Fijos.
                        </p>
                    )}
                    <div className={styles.toolbar}>
                        <p className={styles.muted}>
                            {v_resultado.items.length} asignaciones en esta página · Página{" "}
                            {Math.floor(v_desplazamiento / 50) + 1}
                        </p>
                        <div className={styles.actions}>
                            <Boton
                                type="button"
                                variant="outlined"
                                state={v_estaOcupado || !v_desplazamiento ? "disabled" : "default"}
                                onClick={() => fn_asignarDesplazamiento((v) => Math.max(0, v - 50))}
                            >
                                Bienes anteriores
                            </Boton>
                            <Boton
                                type="button"
                                variant="outlined"
                                state={v_estaOcupado || !v_resultado.hayMas ? "disabled" : "default"}
                                onClick={() => fn_asignarDesplazamiento((v) => v + 50)}
                            >
                                Bienes siguientes
                            </Boton>
                        </div>
                    </div>
                </>
            )}
        </section>
    );
}
export function SelectorInventario({
    type,
    onSelect,
}: {
    type: string;
    onSelect: (item: ElementoInventario) => void;
}) {
    return (
        <CatalogoInventario
            type={type}
            onSelect={onSelect}
            embedded
            title="Usar un bien de la tarjeta de responsabilidad"
        />
    );
}
