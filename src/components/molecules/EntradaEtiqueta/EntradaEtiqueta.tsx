"use client";
import { useEffect, useId, useRef, useState } from "react";
import styles from "./EntradaEtiqueta.module.scss";
export type OpcionEtiqueta = { id: string; nombre: string; color?: string | null };
const fn_plegar = (value: string) =>
    value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase("es")
        .trim()
        .replace(/\s+/g, " ");

export function EntradaEtiqueta({
    options,
    value,
    onChange,
    onCreate,
    disabled = false,
    max = 10,
}: {
    options: OpcionEtiqueta[];
    value: string[];
    onChange: (value: string[]) => void;
    onCreate?: (name: string) => Promise<boolean>;
    disabled?: boolean;
    max?: number;
}) {
    const v_id = useId(),
        v_entrada = useRef<HTMLInputElement>(null);
    const [v_consulta, fn_asignarConsulta] = useState(""),
        [v_estaAbierto, fn_asignarEstaAbierto] = useState(false),
        [v_activo, fn_asignarActivo] = useState(0);
    const v_coincidente = options.filter(
        (tag) => !value.includes(tag.id) && fn_plegar(tag.nombre).includes(fn_plegar(v_consulta)),
    );
    const v_exacto = options.find((tag) => fn_plegar(tag.nombre) === fn_plegar(v_consulta));
    const v_puedeCrear = !!onCreate && !!v_consulta.trim() && !v_exacto && value.length < max;
    const v_conteo = value.length < max ? v_coincidente.length + (v_puedeCrear ? 1 : 0) : 0;
    const v_indiceActivo = v_conteo ? Math.min(v_activo, v_conteo - 1) : -1;
    useEffect(() => {
        if (v_estaAbierto && !disabled && v_indiceActivo >= 0)
            document.getElementById(v_id + "-option-" + v_indiceActivo)?.scrollIntoView({ block: "nearest" });
    }, [v_id, v_estaAbierto, disabled, v_indiceActivo, v_consulta]);
    let v_mensajeVacio = "El catálogo todavía no tiene etiquetas.";
    if (options.length) v_mensajeVacio = "No hay otras etiquetas con ese nombre.";
    if (v_exacto && value.includes(v_exacto.id)) v_mensajeVacio = "Esta etiqueta ya está seleccionada.";
    if (value.length >= max) v_mensajeVacio = `Puedes escoger hasta ${max} etiquetas.`;
    function fn_quitar(tagId: string) {
        onChange(value.filter((v) => v !== tagId));
        v_entrada.current?.focus();
    }
    async function fn_elegir(index: number) {
        if (disabled || value.length >= max || index < 0) return;
        if (index < v_coincidente.length) {
            onChange([...value, v_coincidente[index].id]);
        } else if (!v_puedeCrear || !(await onCreate?.(v_consulta.trim()))) return;
        fn_asignarConsulta("");
        fn_asignarActivo(0);
        requestAnimationFrame(() => v_entrada.current?.focus());
    }
    return (
        <div
            className={styles.root}
            onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) fn_asignarEstaAbierto(false);
            }}
        >
            <label htmlFor={v_id}>Etiquetas de trabajo</label>
            <div className={styles.picker}>
                <div
                    className={styles.control}
                    data-disabled={disabled || undefined}
                    onClick={() => v_entrada.current?.focus()}
                >
                    {value.map((tagId) => {
                        const v_etiqueta = options.find((option) => option.id === tagId);
                        return (
                            <span
                                key={tagId}
                                className={styles.chip}
                                style={{
                                    borderInlineStartColor: /^#[0-9A-F]{6}$/i.test(v_etiqueta?.color || "")
                                        ? v_etiqueta!.color!
                                        : undefined,
                                }}
                            >
                                <span>{v_etiqueta?.nombre || "Etiqueta " + tagId}</span>
                                <button
                                    type="button"
                                    aria-label={"Quitar " + (v_etiqueta?.nombre || tagId)}
                                    disabled={disabled}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        fn_quitar(tagId);
                                    }}
                                >
                                    ×
                                </button>
                            </span>
                        );
                    })}
                    <input
                        ref={v_entrada}
                        id={v_id}
                        role="combobox"
                        aria-autocomplete="list"
                        aria-expanded={v_estaAbierto && !disabled}
                        aria-controls={v_id + "-options"}
                        aria-activedescendant={
                            v_estaAbierto && !disabled && v_indiceActivo >= 0
                                ? v_id + "-option-" + v_indiceActivo
                                : undefined
                        }
                        aria-describedby={v_id + "-hint"}
                        autoComplete="off"
                        value={v_consulta}
                        maxLength={50}
                        disabled={disabled}
                        placeholder={value.length ? "Agregar etiqueta…" : "Buscar o agregar etiquetas…"}
                        onFocus={() => fn_asignarEstaAbierto(true)}
                        onClick={() => fn_asignarEstaAbierto(true)}
                        onChange={(e) => {
                            fn_asignarConsulta(e.target.value);
                            fn_asignarActivo(0);
                            fn_asignarEstaAbierto(true);
                        }}
                        onKeyDown={(e) => {
                            if (e.nativeEvent.isComposing) return;
                            if (e.key === "Escape") {
                                e.preventDefault();
                                fn_asignarEstaAbierto(false);
                            }
                            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                                e.preventDefault();
                                fn_asignarEstaAbierto(true);
                                if (v_conteo)
                                    fn_asignarActivo(
                                        (v_indiceActivo + (e.key === "ArrowDown" ? 1 : -1) + v_conteo) %
                                            v_conteo,
                                    );
                            }
                            if (e.key === "Enter") {
                                e.preventDefault();
                                if (v_estaAbierto && v_indiceActivo >= 0) void fn_elegir(v_indiceActivo);
                                else fn_asignarEstaAbierto(true);
                            }
                            if (e.key === "Backspace" && !v_consulta && value.length) {
                                e.preventDefault();
                                fn_quitar(value[value.length - 1]);
                            }
                        }}
                    />
                </div>
                {v_estaAbierto && !disabled && (
                    <ul
                        id={v_id + "-options"}
                        className={styles.options}
                        role="listbox"
                        aria-label="Etiquetas disponibles"
                        aria-multiselectable="true"
                    >
                        {value.length < max &&
                            v_coincidente.map((tag, index) => (
                                <li
                                    id={v_id + "-option-" + index}
                                    key={tag.id}
                                    role="option"
                                    aria-selected="false"
                                    data-active={v_indiceActivo === index || undefined}
                                    onMouseDown={(e) => e.preventDefault()}
                                    onMouseEnter={() => fn_asignarActivo(index)}
                                    onClick={() => void fn_elegir(index)}
                                >
                                    {tag.nombre}
                                </li>
                            ))}
                        {v_puedeCrear && (
                            <li
                                id={v_id + "-option-" + v_coincidente.length}
                                role="option"
                                aria-selected="false"
                                data-active={v_indiceActivo === v_coincidente.length || undefined}
                                onMouseDown={(e) => e.preventDefault()}
                                onMouseEnter={() => fn_asignarActivo(v_coincidente.length)}
                                onClick={() => void fn_elegir(v_coincidente.length)}
                            >
                                Crear «{v_consulta.trim()}»
                            </li>
                        )}
                        {!v_conteo && (
                            <li role="presentation" className={styles.empty}>
                                {v_mensajeVacio}
                            </li>
                        )}
                    </ul>
                )}
            </div>
            <small id={v_id + "-hint"}>
                Escribe para buscar, pulsa Enter para agregar y × para quitar. Guarda los cambios para
                aplicarlos al ticket.
            </small>
        </div>
    );
}
