"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Icono } from "@/components/atoms/Icono";
import { IconoEspacio } from "@/components/atoms/IconoEspacio/IconoEspacio";
import { DetalleTicket } from "@/features/tickets/componentes/DetalleTicket";
import { useConsultaPlataforma } from "@/compartido/plataforma/consulta";
import { fn_filtrarRecientesDelCatalogo, fn_leerRecientes } from "@/compartido/plataforma/recientes";
import { useContextoCatalogoApps } from "@/compartido/contexto/ContextoCatalogoApps";
import { usePaletaComando } from "@/compartido/estado/usePaletaComando";
import styles from "./PaletaComando.module.scss";

export type ElementoPaleta = {
    id: string;
    label: string;
    group: "Acciones" | "Ir a" | "Aplicaciones" | "Módulos" | "Informática" | "Tickets" | "Recientes";
    hint?: string;
    icon?: string;
    /** Icono del catálogo (Icon) en lugar del icono de navegación. */
    catalogIcon?: boolean;
    accent?: string;
    href?: string;
    run?: () => void;
    keywords?: string;
};

type FilaTicket = { id: number; codigo: string; titulo: string; estadoNombre?: string; estado?: number };
const ESTADO: Record<number, string> = {
    1: "Sin asignar",
    2: "Asignado",
    3: "En atención",
    4: "Cancelado",
    5: "Resuelto",
};
const ORDEN: ElementoPaleta["group"][] = [
    "Recientes",
    "Acciones",
    "Tickets",
    "Ir a",
    "Aplicaciones",
    "Módulos",
    "Informática",
];

const fn_normalizar = (value: string) => value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function fn_obtenerPuntaje(item: ElementoPaleta, terms: string[]) {
    const v_etiqueta = fn_normalizar(item.label);
    const v_pajar = fn_normalizar(`${item.label} ${item.hint || ""} ${item.keywords || ""}`);
    if (!terms.every((t) => v_pajar.includes(t))) return -1;
    let v_valor = 0;
    for (const v_t of terms) {
        if (v_etiqueta.startsWith(v_t)) v_valor += 6;
        else if (v_etiqueta.split(/\s+/).some((w) => w.startsWith(v_t))) v_valor += 4;
        else if (v_etiqueta.includes(v_t)) v_valor += 2;
        else v_valor += 1;
    }
    return v_valor;
}

/** Buscador global: ⌘K / Ctrl+K o la tecla «/» fuera de un campo de texto. */
export function PaletaComando({ items, ticketScope }: { items: ElementoPaleta[]; ticketScope?: string }) {
    const v_enrutador = useRouter();
    const { open: v_estaAbierto, hide: fn_ocultar, toggle: fn_alternar } = usePaletaComando();
    const [v_consulta, fn_asignarConsulta] = useState("");
    const [v_activo, fn_asignarActivo] = useState(0);
    const [v_idTicket, fn_asignarIdTicket] = useState<string | null>(null);
    const v_dialogo = useRef<HTMLDialogElement>(null);
    const v_entrada = useRef<HTMLInputElement>(null);
    const v_lista = useRef<HTMLUListElement>(null);
    const { catalog: v_catalogo } = useContextoCatalogoApps();

    useEffect(() => {
        const fn_manejarTecla = (event: KeyboardEvent) => {
            const v_destino = event.target as HTMLElement | null;
            const v_estaEscribiendo = !!v_destino?.closest("input, textarea, select, [contenteditable=true]");
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                fn_alternar();
            } else if (event.key === "/" && !v_estaEscribiendo && !document.querySelector("dialog[open]")) {
                event.preventDefault();
                fn_alternar();
            }
        };
        window.addEventListener("keydown", fn_manejarTecla);
        return () => window.removeEventListener("keydown", fn_manejarTecla);
    }, [fn_alternar]);

    useEffect(() => {
        const v_nodo = v_dialogo.current;
        if (!v_nodo) return;
        if (v_estaAbierto && !v_nodo.open) {
            v_nodo.showModal();
            requestAnimationFrame(() => v_entrada.current?.focus());
        }
        if (!v_estaAbierto && v_nodo.open) v_nodo.close();
    }, [v_estaAbierto]);

    // Tickets propios (o de la bandeja) para encontrarlos por código o asunto.
    // Tickets para buscar por código o título (solo mientras el buscador está abierto).
    const v_consultaTickets = useConsultaPlataforma<{ items: FilaTicket[] }>(
        v_estaAbierto && ticketScope ? `/tickets?scope=${ticketScope}&limit=50` : null,
    );
    const v_tickets = useMemo(() => v_consultaTickets.data?.items ?? [], [v_consultaTickets.data]);

    const v_resultados = useMemo(() => {
        const v_terminos = fn_normalizar(v_consulta).split(/\s+/).filter(Boolean);
        const v_elementosTicket: ElementoPaleta[] = v_tickets.map((t) => ({
            id: "ticket-" + t.id,
            label: `${t.codigo || "#" + t.id} · ${t.titulo}`,
            hint: t.estadoNombre || ESTADO[t.estado || 0],
            group: "Tickets",
            icon: "ticket-solid",
            run: () => fn_asignarIdTicket(String(t.id)),
        }));
        if (!v_terminos.length) {
            const v_recientes: ElementoPaleta[] = (
                v_estaAbierto ? fn_filtrarRecientesDelCatalogo(fn_leerRecientes(), v_catalogo) : []
            )
                .slice(0, 4)
                .map((r) => ({
                    id: "reciente-" + r.path,
                    label: r.title,
                    hint: r.area,
                    group: "Recientes",
                    icon: "clock-rotate-left-solid",
                    href: r.path,
                }));
            return [
                ...v_recientes,
                ...items.filter((i) => i.group === "Acciones"),
                ...v_elementosTicket.slice(0, 3),
                ...items.filter((i) => i.group === "Ir a").slice(0, 6),
                ...items.filter((i) => i.group === "Aplicaciones"),
            ];
        }
        return [...items, ...v_elementosTicket]
            .map((item) => ({ item, value: fn_obtenerPuntaje(item, v_terminos) }))
            .filter((r) => r.value >= 0)
            .sort((a, b) => ORDEN.indexOf(a.item.group) - ORDEN.indexOf(b.item.group) || b.value - a.value)
            .reduce<ElementoPaleta[]>((acc, { item }) => {
                // Hasta 6 por grupo: la lista sigue siendo legible.
                if (acc.filter((i) => i.group === item.group).length < 6) acc.push(item);
                return acc;
            }, []);
    }, [items, v_consulta, v_tickets, v_estaAbierto, v_catalogo]);

    const v_grupos = ORDEN.map((group) => ({
        group,
        entries: v_resultados.filter((r) => r.group === group),
    })).filter((g) => g.entries.length);
    const v_plano = v_grupos.flatMap((g) => g.entries);
    const v_actual = Math.min(v_activo, Math.max(0, v_plano.length - 1));

    useEffect(() => {
        v_lista.current
            ?.querySelector<HTMLElement>(`[data-index="${v_actual}"]`)
            ?.scrollIntoView({ block: "nearest" });
    }, [v_actual]);

    const fn_cerrar = () => {
        fn_ocultar();
        fn_asignarConsulta("");
        fn_asignarActivo(0);
    };
    const fn_elegir = (item: ElementoPaleta | undefined) => {
        if (!item) return;
        fn_cerrar();
        if (item.run) item.run();
        else if (item.href) v_enrutador.push(item.href);
    };

    return (
        <>
            <dialog
                ref={v_dialogo}
                className={styles.dialog}
                aria-label="Buscar en el panel"
                onCancel={(e) => {
                    e.preventDefault();
                    fn_cerrar();
                }}
                onClick={(e) => {
                    if (e.target === v_dialogo.current) fn_cerrar();
                }}
            >
                <div className={styles.searchRow}>
                    <svg
                        viewBox="0 0 24 24"
                        width="18"
                        height="18"
                        aria-hidden="true"
                        className={styles.searchIcon}
                    >
                        <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
                        <path
                            d="m20 20-3.5-3.5"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                    </svg>
                    <input
                        ref={v_entrada}
                        role="combobox"
                        aria-expanded="true"
                        aria-controls="palette-results"
                        aria-activedescendant={v_plano[v_actual] ? "palette-" + v_actual : undefined}
                        aria-label="Buscar aplicaciones, módulos, tickets o secciones"
                        placeholder="Buscar aplicaciones, módulos, tickets o secciones…"
                        value={v_consulta}
                        onChange={(e) => {
                            fn_asignarConsulta(e.target.value);
                            fn_asignarActivo(0);
                        }}
                        onKeyDown={(e) => {
                            if (e.key === "ArrowDown") {
                                e.preventDefault();
                                fn_asignarActivo((v_actual + 1) % Math.max(1, v_plano.length));
                            } else if (e.key === "ArrowUp") {
                                e.preventDefault();
                                fn_asignarActivo(
                                    (v_actual - 1 + v_plano.length) % Math.max(1, v_plano.length),
                                );
                            } else if (e.key === "Enter") {
                                e.preventDefault();
                                fn_elegir(v_plano[v_actual]);
                            }
                        }}
                    />
                    <kbd className={styles.esc}>esc</kbd>
                </div>
                <ul ref={v_lista} id="palette-results" role="listbox" className={styles.results}>
                    {v_grupos.map(({ group, entries }) => (
                        <li key={group} role="presentation">
                            <span className={styles.groupLabel} role="presentation">
                                {group}
                            </span>
                            <ul role="group" aria-label={group}>
                                {entries.map((item) => {
                                    const v_i = v_plano.indexOf(item);
                                    return (
                                        <li
                                            key={item.id}
                                            id={"palette-" + v_i}
                                            data-index={v_i}
                                            role="option"
                                            aria-selected={v_i === v_actual}
                                            className={styles.option}
                                            onMouseMove={() => fn_asignarActivo(v_i)}
                                            onClick={() => fn_elegir(item)}
                                        >
                                            <span
                                                className={styles.optionIcon}
                                                style={
                                                    item.accent
                                                        ? ({ "--accent": item.accent } as React.CSSProperties)
                                                        : undefined
                                                }
                                            >
                                                {item.catalogIcon && item.icon ? (
                                                    <Icono name={item.icon} size={15} color="currentColor" />
                                                ) : (
                                                    <IconoEspacio
                                                        name={item.icon || "table-cells-large-solid"}
                                                        size={17}
                                                    />
                                                )}
                                            </span>
                                            <span className={styles.optionLabel}>{item.label}</span>
                                            {item.hint && (
                                                <span className={styles.optionHint}>{item.hint}</span>
                                            )}
                                            <span className={styles.enter} aria-hidden="true">
                                                ↵
                                            </span>
                                        </li>
                                    );
                                })}
                            </ul>
                        </li>
                    ))}
                    {!v_plano.length && (
                        <li className={styles.empty} role="presentation">
                            Sin resultados para «{v_consulta}». Prueba con el nombre de un área, un módulo o
                            el código de un ticket.
                        </li>
                    )}
                </ul>
                <footer className={styles.footer}>
                    <span>
                        <kbd>↑</kbd>
                        <kbd>↓</kbd> navegar
                    </span>
                    <span>
                        <kbd>↵</kbd> abrir
                    </span>
                    <span>
                        <kbd>esc</kbd> cerrar
                    </span>
                    <span className={styles.footerHint}>
                        Ábrelo desde cualquier pantalla con <kbd>⌘</kbd>
                        <kbd>K</kbd> o <kbd>/</kbd>
                    </span>
                </footer>
            </dialog>
            <DetalleTicket
                isOpen={!!v_idTicket}
                ticketId={v_idTicket || ""}
                onClose={() => fn_asignarIdTicket(null)}
            />
        </>
    );
}
export default PaletaComando;
