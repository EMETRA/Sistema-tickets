"use client";
import { Boton } from "@/components/atoms/Boton";
import { COLECCIONES_RRHH, fn_obtenerColeccionRrhh } from "@/features/rrhh/servicios/rrhhAmpliado";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import local from "./EspacioRrhh.module.scss";
export function VistaColeccionRrhh({ code, value }: { code: string; value?: string | null }) {
    const v_configuracion = COLECCIONES_RRHH[code];
    if (!v_configuracion) return <>{value ?? "No registrado"}</>;
    const v_datos = fn_obtenerColeccionRrhh(value);
    if (!v_datos || !v_datos.declaracion) return <>Sin declaración registrada</>;
    if (v_datos.declaracion === "NINGUNO") return <>{v_configuracion.none}</>;
    return (
        <ul className={local.collectionView}>
            {v_datos.registros.map((row, i) => (
                <li key={i}>
                    <dl>
                        {v_configuracion.columns
                            .filter((c) => row[c.key])
                            .map((c) => (
                                <div key={c.key}>
                                    <dt>{c.label}</dt>
                                    <dd>{c.options?.[row[c.key]] || row[c.key]}</dd>
                                </div>
                            ))}
                    </dl>
                </li>
            ))}
        </ul>
    );
}
export function EditorColeccionRrhh({
    code,
    value,
    onChange,
    disabled,
}: {
    code: string;
    value?: string | null;
    onChange: (value: string) => void;
    disabled: boolean;
}) {
    const v_configuracion = COLECCIONES_RRHH[code],
        v_datos = fn_obtenerColeccionRrhh(value) || { declaracion: "", registros: [] };
    if (!v_configuracion) return null;
    const fn_actualizar = (next: typeof v_datos) => onChange(JSON.stringify(next));
    const fn_obtenerVacio = () => Object.fromEntries(v_configuracion.columns.map((c) => [c.key, ""]));
    return (
        <fieldset className={local.collectionEditor} disabled={disabled}>
            <legend>{v_configuracion.label}</legend>
            {code === "RH_ALERGIAS" && (
                <p className={styles.muted}>
                    Indica el medicamento y la reacción que conozcas. Si no conoces alergias, selecciona esa
                    respuesta.
                </p>
            )}
            <label htmlFor={"hr-" + code}>Declaración de {v_configuracion.label.toLowerCase()} *</label>
            <select
                id={"hr-" + code}
                className={styles.control}
                required
                value={v_datos.declaracion}
                onChange={(e) =>
                    fn_actualizar({
                        declaracion: e.target.value as typeof v_datos.declaracion,
                        registros:
                            e.target.value === "REGISTRADO"
                                ? v_datos.registros.length
                                    ? v_datos.registros
                                    : [fn_obtenerVacio()]
                                : [],
                    })
                }
            >
                <option value="">Selecciona una respuesta</option>
                <option value="REGISTRADO">Registrar / actualizar datos</option>
                <option value="NINGUNO">{v_configuracion.none}</option>
            </select>
            {v_datos.declaracion === "REGISTRADO" && (
                <>
                    <p className={styles.muted}>
                        Puedes agregar varios registros (máximo 30). Retirar uno conserva su historial cuando
                        se aplica la actualización.
                    </p>
                    {v_datos.registros.map((row, i) => (
                        <section
                            className={local.collectionRow}
                            key={i}
                            aria-label={v_configuracion.label + " · registro " + (i + 1)}
                        >
                            <div className={styles.toolbar}>
                                <strong>Registro {i + 1}</strong>
                                <Boton
                                    type="button"
                                    variant="outlined"
                                    onClick={() =>
                                        fn_actualizar({
                                            ...v_datos,
                                            declaracion:
                                                v_datos.registros.length === 1 ? "" : v_datos.declaracion,
                                            registros: v_datos.registros.filter((_, n) => n !== i),
                                        })
                                    }
                                >
                                    Retirar registro {i + 1}
                                </Boton>
                            </div>
                            <div className={local.formGrid}>
                                {v_configuracion.columns.map((c) => {
                                    const v_id = `hr-${code}-${i}-${c.key}`,
                                        v_obligatorio =
                                            c.required ||
                                            (c.key === "carrera" &&
                                                row.nivel &&
                                                !["PRIMARIA", "BASICOS"].includes(row.nivel));
                                    const v_props = {
                                        id: v_id,
                                        className: styles.control,
                                        value: row[c.key] || "",
                                        required: Boolean(v_obligatorio),
                                        onChange: (
                                            e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
                                        ) =>
                                            fn_actualizar({
                                                ...v_datos,
                                                registros: v_datos.registros.map((r, n) =>
                                                    n === i
                                                        ? {
                                                              ...r,
                                                              [c.key]: e.target.value,
                                                          }
                                                        : r,
                                                ),
                                            }),
                                    };
                                    return (
                                        <div key={c.key}>
                                            <label htmlFor={v_id}>
                                                {c.label}
                                                {v_obligatorio ? " *" : ""}
                                            </label>
                                            {c.options ? (
                                                <select {...v_props}>
                                                    <option value="">Selecciona una opción</option>
                                                    {Object.entries(c.options).map(([value, label]) => (
                                                        <option key={value} value={value}>
                                                            {label}
                                                        </option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <input
                                                    {...v_props}
                                                    type={c.type || "text"}
                                                    maxLength={c.max}
                                                    min={c.type === "number" ? 1900 : undefined}
                                                    max={
                                                        c.type === "number"
                                                            ? new Date().getFullYear()
                                                            : c.type === "date"
                                                              ? new Date(Date.now() - 6 * 3600000)
                                                                    .toISOString()
                                                                    .slice(0, 10)
                                                              : undefined
                                                    }
                                                />
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    ))}
                    <Boton
                        type="button"
                        variant="outlined"
                        state={v_datos.registros.length >= 30 ? "disabled" : "default"}
                        onClick={() =>
                            fn_actualizar({
                                ...v_datos,
                                registros: [...v_datos.registros, fn_obtenerVacio()],
                            })
                        }
                    >
                        {v_configuracion.add}
                    </Boton>
                </>
            )}
        </fieldset>
    );
}
