"use client";
import { useEffect, useState } from "react";
import { fn_obtenerDiaGuatemala } from "@/compartido/plataforma/fechas";
import styles from "./FiltroPeriodo.module.scss";

type Ajuste = { id: string; label: string; range: () => [string, string] };

const fn_obtenerDiasAtras = (days: number) => fn_obtenerDiaGuatemala(new Date(Date.now() - days * 86400000));

export const AJUSTES_PERIODO: Ajuste[] = [
    { id: "7", label: "7 días", range: () => [fn_obtenerDiasAtras(7), fn_obtenerDiaGuatemala()] },
    { id: "30", label: "30 días", range: () => [fn_obtenerDiasAtras(30), fn_obtenerDiaGuatemala()] },
    { id: "90", label: "90 días", range: () => [fn_obtenerDiasAtras(90), fn_obtenerDiaGuatemala()] },
    {
        id: "anio",
        label: "Este año",
        range: () => {
            const v_hoy = fn_obtenerDiaGuatemala();
            return [v_hoy.slice(0, 4) + "-01-01", v_hoy];
        },
    },
];

const VALIDO = /^\d{4}-\d{2}-\d{2}$/;

/** Formato legible del periodo aplicado: "26 oct – 25 nov 2026". */
export function fn_formatearPeriodo(from: string, to: string) {
    const fn_obtenerFecha = (v: string) => new Date(v + "T12:00:00Z");
    const v_esMismoAnio = from.slice(0, 4) === to.slice(0, 4);
    const fn_obtenerFormato = (v: string, withYear: boolean) =>
        new Intl.DateTimeFormat("es-GT", {
            timeZone: "UTC",
            day: "numeric",
            month: "short",
            ...(withYear ? { year: "numeric" } : {}),
        })
            .format(fn_obtenerFecha(v))
            .replace(".", "");
    return `${fn_obtenerFormato(from, !v_esMismoAnio)} – ${fn_obtenerFormato(to, true)}`;
}

/**
 * Periodo con atajos (7/30/90 días, este año) y rango personalizado.
 * Los atajos se aplican al instante; el rango personalizado, cuando ambas
 * fechas son válidas.
 */
export function FiltroPeriodo({
    from,
    to,
    onChange,
    disabled,
}: {
    from: string;
    to: string;
    onChange: (from: string, to: string) => void;
    disabled?: boolean;
}) {
    const v_coincidente = AJUSTES_PERIODO.find((p) => {
        const [v_a, v_b] = p.range();
        return v_a === from && v_b === to;
    });
    const [v_esPersonalizado, fn_asignarEsPersonalizado] = useState(!v_coincidente);
    const [v_borrador, fn_asignarBorrador] = useState({ from, to });

    // Aplica el rango personalizado al terminar de editar (sin un botón extra).
    useEffect(() => {
        if (!v_esPersonalizado) return;
        if (v_borrador.from === from && v_borrador.to === to) return;
        if (!VALIDO.test(v_borrador.from) || !VALIDO.test(v_borrador.to)) return;
        if (v_borrador.to < v_borrador.from) return;
        const v_temporizador = setTimeout(() => onChange(v_borrador.from, v_borrador.to), 450);
        return () => clearTimeout(v_temporizador);
    }, [v_esPersonalizado, v_borrador, from, to, onChange]);

    const v_invalido =
        v_esPersonalizado && v_borrador.from && v_borrador.to && v_borrador.to < v_borrador.from;
    return (
        <div className={styles.period}>
            <span className={styles.label} id="periodo-label">
                Periodo
            </span>
            <div className={styles.segmented} role="group" aria-labelledby="periodo-label">
                {AJUSTES_PERIODO.map((preset) => (
                    <button
                        key={preset.id}
                        type="button"
                        disabled={disabled}
                        aria-pressed={!v_esPersonalizado && v_coincidente?.id === preset.id}
                        onClick={() => {
                            const [v_a, v_b] = preset.range();
                            fn_asignarEsPersonalizado(false);
                            fn_asignarBorrador({ from: v_a, to: v_b });
                            onChange(v_a, v_b);
                        }}
                    >
                        {preset.label}
                    </button>
                ))}
                <button
                    type="button"
                    disabled={disabled}
                    aria-pressed={v_esPersonalizado}
                    onClick={() => {
                        fn_asignarBorrador({ from, to });
                        fn_asignarEsPersonalizado(true);
                    }}
                >
                    Personalizado
                </button>
            </div>
            {v_esPersonalizado && (
                <div className={styles.range}>
                    <label>
                        <span>Desde</span>
                        <input
                            type="date"
                            value={v_borrador.from}
                            max={v_borrador.to || undefined}
                            disabled={disabled}
                            onChange={(e) => fn_asignarBorrador((d) => ({ ...d, from: e.target.value }))}
                        />
                    </label>
                    <span aria-hidden="true" className={styles.dash}>
                        –
                    </span>
                    <label>
                        <span>Hasta</span>
                        <input
                            type="date"
                            value={v_borrador.to}
                            min={v_borrador.from || undefined}
                            disabled={disabled}
                            onChange={(e) => fn_asignarBorrador((d) => ({ ...d, to: e.target.value }))}
                        />
                    </label>
                    {v_invalido && (
                        <span role="alert" className={styles.invalid}>
                            Hasta debe ser igual o posterior a Desde.
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}
export default FiltroPeriodo;
