"use client";
import { useState } from "react";
import {
    fn_obtenerEnlaceReunion,
    fn_obtenerLugarReunion,
    fn_obtenerProveedorReunion,
} from "@/features/calendario/servicios/reunion";
import type { RegistroPlataforma } from "@/compartido/plataforma/tipos";
import { ChipPersona, useNombresPersonas } from "@/components/molecules/SelectorPersonas";
import styles from "./CamposReunion.module.scss";

export function ChipsParticipante({ ids }: { ids: number[] }) {
    const fn_obtenerNombreDe = useNombresPersonas(ids);
    return (
        <ul className={styles.people} aria-label="Participantes">
            {ids.map((id) => (
                <li key={id}>
                    <ChipPersona name={fn_obtenerNombreDe(id) || "Persona " + id} />
                </li>
            ))}
        </ul>
    );
}

/** Acceso directo a la reunión virtual en la ficha de la actividad. */
export function TarjetaReunion({ activity }: { activity: RegistroPlataforma }) {
    const v_enlace = fn_obtenerEnlaceReunion(activity.datos.lugar);
    const [v_estaCopiado, fn_asignarEstaCopiado] = useState(false);
    // Hora de apertura de la ficha (se lee una vez, fuera del render).
    const [v_abiertoEn] = useState(() => Date.now());
    if (!v_enlace) return null;
    const v_sala = fn_obtenerLugarReunion(activity.datos.lugar);
    const v_fin = Date.parse(String(activity.datos.fin || ""));
    const v_estaTerminado = Number.isFinite(v_fin) && v_fin < v_abiertoEn;
    return (
        <section
            className={styles.meeting}
            aria-label="Reunión virtual"
            data-finished={v_estaTerminado || undefined}
        >
            <span className={styles.glyph} aria-hidden="true">
                <svg
                    viewBox="0 0 24 24"
                    width="20"
                    height="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <rect x="3" y="6" width="13" height="12" rx="2.5" />
                    <path d="m16 10.5 5-3v9l-5-3" />
                </svg>
            </span>
            <div className={styles.meetingText}>
                <strong>{v_estaTerminado ? "La reunión ya terminó" : "Reunión virtual"}</strong>
                <small>
                    {fn_obtenerProveedorReunion(v_enlace)}
                    {v_sala ? ` · también en ${v_sala}` : ""}
                </small>
            </div>
            <div className={styles.meetingActions}>
                <button
                    type="button"
                    className={styles.ghost}
                    onClick={() => {
                        void navigator.clipboard?.writeText(v_enlace).then(() => {
                            fn_asignarEstaCopiado(true);
                            setTimeout(() => fn_asignarEstaCopiado(false), 2000);
                        });
                    }}
                >
                    {v_estaCopiado ? "Enlace copiado" : "Copiar enlace"}
                </button>
                <a className={styles.join} href={v_enlace} target="_blank" rel="noreferrer noopener">
                    Unirse a la reunión
                    <span aria-hidden="true"> ↗</span>
                    <span className={styles.srOnly}> (se abre en otra pestaña)</span>
                </a>
            </div>
        </section>
    );
}
