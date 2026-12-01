"use client";
import { useId, useState } from "react";
import {
    fn_esUrlReunionValida,
    fn_obtenerEnlaceReunion,
    fn_obtenerLugarReunion,
    fn_obtenerProveedorReunion,
} from "@/features/calendario/servicios/reunion";
import styles from "./CamposReunion.module.scss";

/**
 * «Lugar o enlace» de una actividad como elección explícita: presencial
 * (sala) o virtual (enlace + sala opcional si es híbrida). Se guarda en el
 * mismo campo «lugar» para no cambiar el esquema del API.
 */
export function CampoLugarReunion({
    value,
    onChange,
    disabled,
}: {
    value: unknown;
    onChange: (value: string) => void;
    disabled?: boolean;
}) {
    const v_id = useId();
    const v_enlaceInicial = fn_obtenerEnlaceReunion(value);
    const [v_modo, fn_asignarModo] = useState<"PRESENCIAL" | "VIRTUAL">(
            v_enlaceInicial ? "VIRTUAL" : "PRESENCIAL",
        ),
        [v_enlace, fn_asignarEnlace] = useState(v_enlaceInicial || ""),
        [v_sala, fn_asignarSala] = useState(
            v_enlaceInicial ? fn_obtenerLugarReunion(value) : String(value ?? ""),
        );
    function fn_emitir(nextMode: typeof v_modo, nextLink: string, nextRoom: string) {
        const v_r = nextRoom.trim(),
            v_l = nextLink.trim();
        onChange(nextMode === "VIRTUAL" ? (v_r && v_l ? `${v_r} · ${v_l}` : v_l || v_r) : v_r);
    }
    const v_proveedor = fn_esUrlReunionValida(v_enlace) ? fn_obtenerProveedorReunion(v_enlace) : null;
    return (
        <fieldset className={styles.group} disabled={disabled}>
            <legend>Modalidad</legend>
            <div className={styles.segmented} role="radiogroup" aria-label="Modalidad">
                {(
                    [
                        ["PRESENCIAL", "Presencial", "En una sala u oficina"],
                        ["VIRTUAL", "Reunión virtual", "Teams, Meet, Zoom…"],
                    ] as const
                ).map(([key, label, hint]) => (
                    <label key={key} data-checked={v_modo === key || undefined}>
                        <input
                            type="radio"
                            name={v_id + "-modo"}
                            value={key}
                            checked={v_modo === key}
                            onChange={() => {
                                fn_asignarModo(key);
                                fn_emitir(key, v_enlace, v_sala);
                            }}
                        />
                        <span className={styles.glyph} aria-hidden="true">
                            {key === "VIRTUAL" ? (
                                <svg
                                    viewBox="0 0 24 24"
                                    width="18"
                                    height="18"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <rect x="3" y="6" width="13" height="12" rx="2.5" />
                                    <path d="m16 10.5 5-3v9l-5-3" />
                                </svg>
                            ) : (
                                <svg
                                    viewBox="0 0 24 24"
                                    width="18"
                                    height="18"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
                                    <circle cx="12" cy="9.5" r="2.5" />
                                </svg>
                            )}
                        </span>
                        <span>
                            <strong>{label}</strong>
                            <small>{hint}</small>
                        </span>
                    </label>
                ))}
            </div>
            {v_modo === "VIRTUAL" ? (
                <>
                    <div className={styles.row}>
                        <label htmlFor={v_id + "-enlace"}>
                            Enlace de la reunión<span aria-label="obligatorio"> *</span>
                        </label>
                        <input
                            id={v_id + "-enlace"}
                            className={styles.input}
                            type="url"
                            inputMode="url"
                            required
                            maxLength={400}
                            placeholder="https://teams.microsoft.com/…"
                            value={v_enlace}
                            aria-describedby={v_id + "-enlace-ayuda"}
                            onChange={(e) => {
                                const v_v = e.target.value;
                                e.target.setCustomValidity(
                                    v_v && !fn_esUrlReunionValida(v_v)
                                        ? "Pega el enlace completo, empieza con https://"
                                        : "",
                                );
                                fn_asignarEnlace(v_v);
                                fn_emitir(v_modo, v_v, v_sala);
                            }}
                        />
                        <small
                            id={v_id + "-enlace-ayuda"}
                            className={styles.hint}
                            data-ok={v_proveedor ? true : undefined}
                        >
                            {v_proveedor
                                ? `✓ Enlace de ${v_proveedor}. Los participantes verán el botón «Unirse a la reunión».`
                                : "Copia el enlace desde la invitación de Teams, Meet o Zoom y pégalo aquí."}
                        </small>
                    </div>
                    <div className={styles.row}>
                        <label htmlFor={v_id + "-sala"}>Sala (solo si también hay personas presentes)</label>
                        <input
                            id={v_id + "-sala"}
                            className={styles.input}
                            maxLength={90}
                            placeholder="Ej.: Sala de juntas"
                            value={v_sala}
                            onChange={(e) => {
                                fn_asignarSala(e.target.value);
                                fn_emitir(v_modo, v_enlace, e.target.value);
                            }}
                        />
                    </div>
                </>
            ) : (
                <div className={styles.row}>
                    <label htmlFor={v_id + "-lugar"}>Lugar</label>
                    <input
                        id={v_id + "-lugar"}
                        className={styles.input}
                        maxLength={200}
                        placeholder="Ej.: Sala de Informática, Sede central nivel 2"
                        value={v_sala}
                        onChange={(e) => {
                            fn_asignarSala(e.target.value);
                            fn_emitir(v_modo, v_enlace, e.target.value);
                        }}
                    />
                </div>
            )}
        </fieldset>
    );
}
