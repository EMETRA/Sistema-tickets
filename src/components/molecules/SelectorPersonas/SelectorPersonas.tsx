"use client";
import { useEffect, useId, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fn_consultarPlataforma } from "@/compartido/plataforma/cliente";
import styles from "./SelectorPersonas.module.scss";

export type Persona = { id: number; nombre: string };
/** Búsqueda de personas; por defecto consulta el API (`/people?q=`). */
export type BusquedaPersonas = (query: string, signal: AbortSignal) => Promise<Persona[]>;

const fn_buscarApi =
    (lookupPath: string): BusquedaPersonas =>
    (query, signal) =>
        fn_consultarPlataforma<Persona[]>(lookupPath + "?q=" + encodeURIComponent(query), { signal });

/** Clave de caché compartida (TanStack Query) para las búsquedas de personas. */
const fn_obtenerClavePersonas = (lookupPath: string, query: string) =>
    ["personas", lookupPath, query] as const;

function fn_obtenerIniciales(name: string) {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]!.toUpperCase())
        .join("");
}

/** Nombres de personas por id: usa la lista de `/people` y cualquier búsqueda ya hecha (caché compartida). */
export function useNombresPersonas(ids: number[], lookupPath = "/people", search?: BusquedaPersonas) {
    const v_cliente = useQueryClient();
    useQuery({
        queryKey: fn_obtenerClavePersonas(lookupPath, ""),
        queryFn: ({ signal }) => (search || fn_buscarApi(lookupPath))("", signal),
        enabled: ids.length > 0,
        staleTime: 5 * 60_000,
    });
    const v_nombres = new Map<number, string>();
    for (const [, v_personas] of v_cliente.getQueriesData<Persona[]>({ queryKey: ["personas", lookupPath] }))
        for (const v_p of v_personas || []) v_nombres.set(Number(v_p.id), v_p.nombre);
    return (id: number) => v_nombres.get(id);
}

export function ChipPersona({
    name,
    onRemove,
    disabled,
}: {
    name: string;
    onRemove?: () => void;
    disabled?: boolean;
}) {
    return (
        <span className={styles.chip}>
            <span className={styles.avatar} aria-hidden="true">
                {fn_obtenerIniciales(name)}
            </span>
            {name}
            {onRemove && (
                <button type="button" onClick={onRemove} disabled={disabled} aria-label={"Quitar a " + name}>
                    ×
                </button>
            )}
        </span>
    );
}

/**
 * Selector de participantes: buscar y tocar para agregar; cada persona queda
 * como una ficha con su botón «Quitar». Sustituye la lista múltiple con
 * Ctrl/Cmd, difícil de usar para muchas personas.
 */
export function SelectorPersonas({
    id,
    label,
    value,
    onChange,
    disabled,
    lookupPath = "/people",
    search,
}: {
    id?: string;
    label: string;
    value: number[];
    onChange: (value: number[]) => void;
    disabled?: boolean;
    lookupPath?: string;
    /** Inyecta la búsqueda (Storybook, pruebas u otro origen de personas). */
    search?: BusquedaPersonas;
}) {
    const v_automatico = useId(),
        v_idEntrada = id || v_automatico,
        v_idLista = v_idEntrada + "-opciones",
        [v_consulta, fn_asignarConsulta] = useState(""),
        [v_estaAbierto, fn_asignarEstaAbierto] = useState(false),
        [v_activo, fn_asignarActivo] = useState(0),
        [v_termino, fn_asignarTermino] = useState(""),
        v_caja = useRef<HTMLDivElement>(null);
    const fn_obtenerNombreDe = useNombresPersonas(value, lookupPath, search);
    // Espera 200 ms después de la última tecla antes de buscar.
    useEffect(() => {
        const v_temporizador = setTimeout(() => fn_asignarTermino(v_consulta.trim()), 200);
        return () => clearTimeout(v_temporizador);
    }, [v_consulta]);
    const v_resultados = useQuery({
        queryKey: fn_obtenerClavePersonas(lookupPath, v_termino),
        queryFn: ({ signal }) => (search || fn_buscarApi(lookupPath))(v_termino, signal),
        enabled: v_estaAbierto,
        staleTime: 60_000,
    });
    const v_opciones = (v_resultados.data || []).map((p) => ({ id: Number(p.id), nombre: p.nombre }));
    const v_error = v_resultados.error
        ? v_resultados.error instanceof Error
            ? v_resultados.error.message
            : "No se pudo buscar personas."
        : "";
    const v_disponible = v_opciones.filter((o) => !value.includes(o.id)).slice(0, 8);
    function fn_agregar(person: Persona) {
        onChange([...value, person.id]);
        fn_asignarConsulta("");
        fn_asignarActivo(0);
        fn_asignarEstaAbierto(false);
    }
    return (
        <div
            ref={v_caja}
            className={styles.picker}
            onBlur={(e) => {
                if (!v_caja.current?.contains(e.relatedTarget as Node)) fn_asignarEstaAbierto(false);
            }}
        >
            {value.length > 0 && (
                <ul className={styles.chips} aria-label={label + " seleccionados"}>
                    {value.map((pid) => (
                        <li key={pid}>
                            <ChipPersona
                                name={fn_obtenerNombreDe(pid) || "Persona " + pid}
                                disabled={disabled}
                                onRemove={() => onChange(value.filter((v) => v !== pid))}
                            />
                        </li>
                    ))}
                </ul>
            )}
            <div className={styles.combo}>
                <input
                    id={v_idEntrada}
                    role="combobox"
                    aria-expanded={v_estaAbierto && v_disponible.length > 0}
                    aria-controls={v_idLista}
                    aria-autocomplete="list"
                    aria-activedescendant={
                        v_estaAbierto && v_disponible[v_activo]
                            ? `${v_idLista}-${v_disponible[v_activo].id}`
                            : undefined
                    }
                    className={styles.input}
                    placeholder="Escribe un nombre para agregar…"
                    value={v_consulta}
                    disabled={disabled}
                    autoComplete="off"
                    onFocus={() => fn_asignarEstaAbierto(true)}
                    onClick={() => fn_asignarEstaAbierto(true)}
                    onChange={(e) => {
                        fn_asignarConsulta(e.target.value);
                        fn_asignarEstaAbierto(true);
                        fn_asignarActivo(0);
                    }}
                    onKeyDown={(e) => {
                        if (e.key === "ArrowDown") {
                            e.preventDefault();
                            fn_asignarEstaAbierto(true);
                            fn_asignarActivo((a) => Math.min(a + 1, v_disponible.length - 1));
                        } else if (e.key === "ArrowUp") {
                            e.preventDefault();
                            fn_asignarActivo((a) => Math.max(a - 1, 0));
                        } else if (e.key === "Enter" && v_estaAbierto && v_disponible[v_activo]) {
                            e.preventDefault();
                            fn_agregar(v_disponible[v_activo]);
                        } else if (e.key === "Escape" && v_estaAbierto) {
                            e.stopPropagation();
                            e.preventDefault();
                            fn_asignarEstaAbierto(false);
                        } else if (e.key === "Backspace" && !v_consulta && value.length) {
                            onChange(value.slice(0, -1));
                        }
                    }}
                />
                {v_estaAbierto && (
                    <ul
                        id={v_idLista}
                        role="listbox"
                        className={styles.options}
                        aria-label={"Personas para " + label}
                    >
                        {v_disponible.map((p, i) => (
                            <li
                                key={p.id}
                                id={`${v_idLista}-${p.id}`}
                                role="option"
                                aria-selected={i === v_activo}
                                data-active={i === v_activo || undefined}
                                onMouseDown={(e) => e.preventDefault()}
                                onMouseEnter={() => fn_asignarActivo(i)}
                                onClick={() => fn_agregar(p)}
                            >
                                <span className={styles.avatar} aria-hidden="true">
                                    {fn_obtenerIniciales(p.nombre)}
                                </span>
                                {p.nombre}
                            </li>
                        ))}
                        {!v_disponible.length && (
                            <li className={styles.none} role="presentation">
                                {v_error ||
                                    (v_consulta
                                        ? "No hay coincidencias con «" + v_consulta + "»."
                                        : "No hay más personas disponibles.")}
                            </li>
                        )}
                    </ul>
                )}
            </div>
            <small className={styles.hint}>
                {value.length
                    ? `${value.length} ${value.length === 1 ? "persona agregada" : "personas agregadas"}. Usa × para quitar.`
                    : "Busca por nombre y toca una persona para agregarla."}
            </small>
        </div>
    );
}
