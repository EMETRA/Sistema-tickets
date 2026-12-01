"use client";
import { useId, useState } from "react";
import styles from "./OpcionesAcceso.module.scss";
export function OpcionesAcceso({
    label,
    options,
    value,
    onChange,
    disabled = false,
    readOnly = false,
}: {
    label: string;
    options: { id: number; nombre: string; descripcion?: string }[];
    value: number[];
    onChange: (value: number[]) => void;
    disabled?: boolean;
    readOnly?: boolean;
}) {
    const [v_consulta, fn_asignarConsulta] = useState("");
    const v_idConteo = useId();
    const v_visible = options.filter((option) =>
        (option.nombre + " " + (option.descripcion || ""))
            .toLocaleLowerCase("es-GT")
            .includes(v_consulta.toLocaleLowerCase("es-GT")),
    );
    return (
        <fieldset className={styles.field} aria-describedby={v_idConteo}>
            <legend>{label}</legend>
            <input
                type="search"
                aria-label={"Filtrar " + label.toLocaleLowerCase("es-GT")}
                placeholder="Buscar por nombre o descripción…"
                value={v_consulta}
                disabled={disabled}
                onChange={(event) => fn_asignarConsulta(event.target.value)}
            />
            <div className={styles.choices}>
                {v_visible.map((option) => (
                    <label
                        key={option.id}
                        className={value.includes(option.id) ? styles.selected : undefined}
                    >
                        <input
                            type="checkbox"
                            checked={value.includes(option.id)}
                            disabled={disabled || readOnly}
                            onChange={() =>
                                onChange(
                                    value.includes(option.id)
                                        ? value.filter((id) => id !== option.id)
                                        : [...value, option.id],
                                )
                            }
                        />
                        <span>
                            <strong>{option.nombre}</strong>
                            {option.descripcion && <small>{option.descripcion}</small>}
                        </span>
                    </label>
                ))}
                {!v_visible.length && <p>No hay opciones que coincidan con la búsqueda.</p>}
            </div>
            <small id={v_idConteo}>
                {value.length} seleccionadas · {options.length} disponibles · {v_visible.length} mostradas
            </small>
        </fieldset>
    );
}
