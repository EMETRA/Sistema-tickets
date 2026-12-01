import { useMemo, useState, useRef, useEffect } from "react";
import classNames from "classnames";
import type { PropsGrupoChipEtiqueta, RolGrupoChipEtiqueta, OpcionEtiqueta } from "./tipos";
import styles from "./GrupoChipEtiqueta.module.scss";
import { ChipEtiqueta } from "../../atoms/ChipEtiqueta";

const ROLES_EDITABLES: RolGrupoChipEtiqueta[] = ["DESARROLLADOR", "TECNICO", "ADMINISTRADOR"];

export const GrupoChipEtiqueta = ({
    labels,
    role,
    editable,
    availableOptions = [],
    onChange,
    className,
}: PropsGrupoChipEtiqueta) => {
    const v_esEditable = editable ?? (role ? ROLES_EDITABLES.includes(role) : false);
    const [v_estaAbierto, fn_asignarEstaAbierto] = useState(false);
    const v_refContenedor = useRef<HTMLDivElement>(null);

    const v_opcionesNoSeleccionadas = useMemo(
        () => availableOptions.filter((opt) => !labels.some((l) => l.value === opt.value)),
        [availableOptions, labels],
    );

    useEffect(() => {
        const fn_manejarClicExterior = (e: MouseEvent) => {
            if (v_refContenedor.current && !v_refContenedor.current.contains(e.target as Node)) {
                fn_asignarEstaAbierto(false);
            }
        };
        document.addEventListener("mousedown", fn_manejarClicExterior);
        return () => document.removeEventListener("mousedown", fn_manejarClicExterior);
    }, []);

    const fn_manejarAgregado = (option: OpcionEtiqueta) => {
        onChange?.([...labels, option]);
        fn_asignarEstaAbierto(false);
    };

    const fn_manejarEliminacion = (value: string) => {
        onChange?.(labels.filter((l) => l.value !== value));
    };

    if (!v_esEditable) {
        return (
            <div className={classNames(styles.container, className)}>
                <div className={classNames(styles.inputBox, styles.readonly)}>
                    {labels.length === 0 ? (
                        <span className={styles.empty}>Sin etiquetas</span>
                    ) : (
                        labels.map((l) => (
                            <ChipEtiqueta
                                key={l.value}
                                label={l.label}
                                color={l.color}
                                backgroundColor={l.backgroundColor}
                            />
                        ))
                    )}
                </div>
            </div>
        );
    }

    return (
        <div ref={v_refContenedor} className={classNames(styles.container, className)}>
            <div
                className={classNames(styles.inputBox, { [styles.inputBoxOpen]: v_estaAbierto })}
                onClick={() => {
                    if (v_opcionesNoSeleccionadas.length > 0) fn_asignarEstaAbierto((prev) => !prev);
                }}
                role="button"
                aria-haspopup="listbox"
                aria-expanded={v_estaAbierto}
                tabIndex={0}
                onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        if (v_opcionesNoSeleccionadas.length > 0) fn_asignarEstaAbierto((prev) => !prev);
                    }
                    if (e.key === "Escape") fn_asignarEstaAbierto(false);
                }}
            >
                {labels.map((l) => (
                    <ChipEtiqueta
                        key={l.value}
                        label={l.label}
                        color={l.color}
                        backgroundColor={l.backgroundColor}
                        onRemove={() => fn_manejarEliminacion(l.value)}
                    />
                ))}

                {v_opcionesNoSeleccionadas.length > 0 && (
                    <span className={styles.placeholder}>Agregar etiqueta...</span>
                )}
            </div>

            {v_estaAbierto && v_opcionesNoSeleccionadas.length > 0 && (
                <ul className={styles.dropdown} role="listbox" aria-label="Opciones de etiqueta">
                    {v_opcionesNoSeleccionadas.map((opt) => (
                        <li
                            key={opt.value}
                            role="option"
                            aria-selected={false}
                            className={styles.dropdownItem}
                            onClick={(e) => {
                                e.stopPropagation();
                                fn_manejarAgregado(opt);
                            }}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") fn_manejarAgregado(opt);
                            }}
                            tabIndex={0}
                        >
                            <ChipEtiqueta
                                label={opt.label}
                                color={opt.color}
                                backgroundColor={opt.backgroundColor}
                            />
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default GrupoChipEtiqueta;
