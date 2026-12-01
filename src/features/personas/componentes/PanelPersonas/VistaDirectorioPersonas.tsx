"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { PersonaOrganizacion } from "./tipos";
import common from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import tiles from "@/features/infraestructura/componentes/PanelActivos/PanelActivos.module.scss";
import styles from "./PanelPersonas.module.scss";

type Filtro = "TODOS" | "CON_CUENTA" | "SIN_CUENTA" | "SIN_UNIDAD";
const fn_obtenerNorma = (v: string) => v.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const fn_obtenerIniciales = (name: string) =>
    name
        .split(/\s+/)
        .filter((w) => w.length > 2)
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase() || "?";
const VISTA_PREVIA = 12;

/** El personal de RRHH como directorio por unidad, con el estado de su cuenta. */
export function VistaDirectorioPersonas({
    people,
    onRefresh,
}: {
    people: PersonaOrganizacion[];
    onRefresh: () => void;
}) {
    const [v_consulta, fn_asignarConsulta] = useState("");
    const [v_filtro, fn_asignarFiltro] = useState<Filtro>("TODOS");
    const [v_expandido, fn_asignarExpandido] = useState<Record<string, boolean>>({});
    const v_conCuenta = people.filter((p) => p.cuentasHabilitadas > 0).length;
    const v_sinUnidad = people.filter((p) => p.sinUnidad).length;
    const v_grupos = useMemo(() => {
        const v_busquedaNormalizada = fn_obtenerNorma(v_consulta.trim());
        const v_coincidencias = people.filter(
            (p) =>
                (v_filtro === "TODOS" ||
                    (v_filtro === "CON_CUENTA" && p.cuentasHabilitadas > 0) ||
                    (v_filtro === "SIN_CUENTA" && !p.cuentasHabilitadas) ||
                    (v_filtro === "SIN_UNIDAD" && p.sinUnidad)) &&
                fn_obtenerNorma(`${p.empleado} ${p.nombre} ${p.puesto} ${p.unidad || ""}`).includes(
                    v_busquedaNormalizada,
                ),
        );
        const v_mapa = new Map<string, PersonaOrganizacion[]>();
        for (const v_p of v_coincidencias) {
            // Unidad sin nombre en RRHH: se muestra su código para poder corregirla.
            const v_clave =
                v_p.unidad ||
                (v_p.unidadCodigo ? `Unidad ${v_p.unidadCodigo} · Nombre pendiente` : "Sin unidad asignada");
            v_mapa.set(v_clave, [...(v_mapa.get(v_clave) || []), v_p]);
        }
        return [...v_mapa.entries()]
            .map(([unit, list]) => ({
                unit,
                list: list.sort((a, b) => a.nombre.localeCompare(b.nombre)),
                noUnit: !list[0].unidad,
            }))
            .sort(
                (a, b) =>
                    Number(a.noUnit) - Number(b.noUnit) ||
                    b.list.length - a.list.length ||
                    a.unit.localeCompare(b.unit),
            );
    }, [people, v_consulta, v_filtro]);
    const v_total = v_grupos.reduce((n, g) => n + g.list.length, 0);

    return (
        <section className={styles.directory} aria-label="Personal de RRHH">
            <div className={tiles.overview} role="group" aria-label="Resumen del personal">
                {(
                    [
                        ["TODOS", "Empleados activos", people.length, "Según RRHH", "info"],
                        ["CON_CUENTA", "Con cuenta en el panel", v_conCuenta, "Pueden ingresar", "success"],
                        [
                            "SIN_CUENTA",
                            "Sin cuenta",
                            people.length - v_conCuenta,
                            "Aún no ingresan al panel",
                            people.length - v_conCuenta ? "warning" : "neutral",
                        ],
                        [
                            "SIN_UNIDAD",
                            "Sin unidad",
                            v_sinUnidad,
                            "Revisar en RRHH",
                            v_sinUnidad ? "danger" : "neutral",
                        ],
                    ] as const
                ).map(([id, label, value, hint, tone]) => (
                    <button
                        key={id}
                        type="button"
                        className={tiles.tile}
                        data-tone={tone}
                        aria-pressed={v_filtro === id}
                        onClick={() => fn_asignarFiltro(id)}
                    >
                        <span className={tiles.tileLabel}>{label}</span>
                        <strong>{value}</strong>
                        <small>{hint}</small>
                    </button>
                ))}
            </div>
            <div className={styles.bar}>
                <input
                    type="search"
                    className={styles.search}
                    placeholder="Buscar por nombre, puesto, unidad o código de empleado…"
                    aria-label="Buscar persona"
                    value={v_consulta}
                    onChange={(e) => fn_asignarConsulta(e.target.value)}
                />
                <span className={styles.count}>
                    {v_total} {v_total === 1 ? "persona" : "personas"} en {v_grupos.length}{" "}
                    {v_grupos.length === 1 ? "unidad" : "unidades"}
                </span>
                <button type="button" className={styles.ghost} onClick={onRefresh}>
                    Actualizar
                </button>
            </div>
            {v_grupos.map(({ unit, list, noUnit: missing }) => {
                const v_estaAbierto = v_expandido[unit] || list.length <= VISTA_PREVIA;
                const v_cuentas = list.filter((p) => p.cuentasHabilitadas > 0).length;
                return (
                    <section
                        key={unit}
                        className={styles.unit}
                        data-missing={missing || undefined}
                        aria-label={unit}
                    >
                        <header>
                            <h3>{unit}</h3>
                            <span>
                                {list.length} {list.length === 1 ? "persona" : "personas"} · {v_cuentas} con
                                cuenta
                            </span>
                        </header>
                        <ul className={styles.people}>
                            {(v_estaAbierto ? list : list.slice(0, VISTA_PREVIA)).map((p) => {
                                const v_tieneCuenta = p.cuentasHabilitadas > 0;
                                return (
                                    <li key={`${p.empresa}:${p.empleado}`} className={styles.person}>
                                        <span
                                            className={styles.avatar}
                                            data-account={v_tieneCuenta || undefined}
                                            aria-hidden="true"
                                        >
                                            {fn_obtenerIniciales(p.nombre)}
                                        </span>
                                        <div className={styles.personText}>
                                            {p.usuariosIds?.length === 1 ? (
                                                <Link
                                                    href={"/equipo/" + p.usuariosIds[0]}
                                                    className={styles.name}
                                                >
                                                    {p.nombre}
                                                </Link>
                                            ) : (
                                                <strong className={styles.name}>{p.nombre}</strong>
                                            )}
                                            <small>
                                                {p.puesto || "Puesto sin registrar"} · {p.empleado}
                                            </small>
                                            <span className={styles.personActions}>
                                                <span
                                                    className={common.chip}
                                                    data-tone={v_tieneCuenta ? "success" : "warning"}
                                                >
                                                    {v_tieneCuenta ? "Con cuenta" : "Sin cuenta"}
                                                </span>
                                                <Link
                                                    className={common.link}
                                                    href={
                                                        "/espacio/inventario?view=inventario&empleado=" +
                                                        p.empleado
                                                    }
                                                >
                                                    Ver bienes
                                                </Link>
                                                {!v_tieneCuenta && (
                                                    <Link className={common.link} href="/espacio/solicitudes">
                                                        Solicitar cuenta
                                                    </Link>
                                                )}
                                            </span>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                        {!v_estaAbierto && (
                            <button
                                type="button"
                                className={styles.more}
                                onClick={() => fn_asignarExpandido((e) => ({ ...e, [unit]: true }))}
                            >
                                Ver las {list.length - VISTA_PREVIA} personas restantes
                            </button>
                        )}
                    </section>
                );
            })}
            {!v_grupos.length && <p className={styles.empty}>Nadie coincide con la búsqueda o el filtro.</p>}
        </section>
    );
}
export default VistaDirectorioPersonas;
