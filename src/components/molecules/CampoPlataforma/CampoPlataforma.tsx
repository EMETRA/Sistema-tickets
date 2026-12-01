"use client";
import { fn_obtenerEtiquetaEstado } from "@/compartido/utilidades/obtenerTonoEstado";
import { useEffect, useId, useState } from "react";
import { fn_obtenerMensajeErrorConsulta, useConsultaPlataforma } from "@/compartido/plataforma/consulta";
import type { Campo, ResultadoPagina, RegistroPlataforma } from "@/compartido/plataforma/tipos";
import styles from "../../templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import { SelectorPersonas } from "../SelectorPersonas";
type Opcion = { id: string | number; nombre: string };
export function CampoPlataforma({
    field,
    value,
    onChange,
    disabled,
    error: fieldError,
}: {
    field: Campo;
    value: unknown;
    onChange: (value: unknown) => void;
    disabled?: boolean;
    /** Mensaje de validación del formulario (se muestra debajo del campo). */
    error?: string;
}) {
    const v_id = useId(),
        [v_consulta, fn_asignarConsulta] = useState("");
    const v_esCodigoPermiso = ["leer", "insertar", "editar", "eliminar"].includes(field.key);
    const v_tieneAcceso =
        v_esCodigoPermiso ||
        field.key === "perfilId" ||
        (field.type === "list" && ["roles", "permisos"].includes(field.key));
    // Opciones de referencias, personas y accesos; la búsqueda se aplica 200 ms después de escribir.
    const [v_termino, fn_asignarTermino] = useState("");
    useEffect(() => {
        const v_temporizador = setTimeout(() => fn_asignarTermino(v_consulta), 200);
        return () => clearTimeout(v_temporizador);
    }, [v_consulta]);
    const v_necesitaOpciones = v_tieneAcceso || ["ref", "user"].includes(field.type);
    const v_rutaOpciones = !v_necesitaOpciones
        ? null
        : v_tieneAcceso
          ? "/access-options"
          : field.type === "user"
            ? (field.lookupPath || "/people") + "?q=" + encodeURIComponent(v_termino)
            : "/records/" + field.resource + "?limit=50&q=" + encodeURIComponent(v_termino);
    const v_consultaOpciones = useConsultaPlataforma<
        | ResultadoPagina<RegistroPlataforma>
        | Opcion[]
        | { profiles: Opcion[]; roles: Opcion[]; permissions: Opcion[] }
    >(v_rutaOpciones, { staleTime: 60_000 });
    const v_opciones: Opcion[] = (() => {
        const v_resultado = v_consultaOpciones.data;
        if (!v_resultado) return [];
        if (v_tieneAcceso) {
            const v_catalogo = v_resultado as { profiles: Opcion[]; roles: Opcion[]; permissions: Opcion[] };
            return v_esCodigoPermiso
                ? v_catalogo.permissions.map((p) => ({ id: p.nombre, nombre: p.nombre }))
                : field.key === "perfilId"
                  ? v_catalogo.profiles
                  : field.key === "roles"
                    ? v_catalogo.roles
                    : v_catalogo.permissions;
        }
        return Array.isArray(v_resultado)
            ? v_resultado
            : (v_resultado as ResultadoPagina<RegistroPlataforma>).items;
    })();
    const v_error = fn_obtenerMensajeErrorConsulta(v_consultaOpciones.error);
    let v_control: React.ReactNode;
    if (field.type === "boolean")
        v_control = (
            <input
                id={v_id}
                type="checkbox"
                checked={Boolean(value)}
                disabled={disabled}
                onChange={(e) => onChange(e.target.checked)}
            />
        );
    else if (field.type === "textarea")
        v_control = (
            <textarea
                id={v_id}
                className={styles.control}
                rows={4}
                value={String(value ?? "")}
                required={field.required}
                disabled={disabled}
                maxLength={8000}
                onChange={(e) => onChange(e.target.value)}
            />
        );
    else if (field.type === "select")
        v_control = (
            <select
                id={v_id}
                className={styles.control}
                value={String(value ?? "")}
                disabled={disabled}
                required={field.required}
                onChange={(e) => onChange(e.target.value)}
            >
                <option value="">Seleccionar…</option>
                {field.options?.map((option) => (
                    <option key={option} value={option}>
                        {fn_obtenerEtiquetaEstado(option)}
                    </option>
                ))}
            </select>
        );
    else if (field.type === "list" && !v_tieneAcceso)
        v_control = (
            <SelectorPersonas
                id={v_id}
                label={field.label}
                lookupPath={field.lookupPath || "/people"}
                value={Array.isArray(value) ? value.map(Number) : []}
                disabled={disabled}
                onChange={onChange}
            />
        );
    else if (v_tieneAcceso || ["ref", "user", "list"].includes(field.type))
        v_control = (
            <>
                <input
                    className={styles.control}
                    aria-label={"Buscar " + field.label}
                    placeholder="Buscar por nombre…"
                    disabled={disabled}
                    value={v_consulta}
                    onChange={(e) => fn_asignarConsulta(e.target.value)}
                />
                <select
                    id={v_id}
                    className={styles.control}
                    multiple={field.type === "list"}
                    size={field.type === "list" ? 6 : undefined}
                    value={
                        field.type === "list"
                            ? Array.isArray(value)
                                ? value.map(String)
                                : []
                            : String(value ?? "")
                    }
                    disabled={disabled}
                    required={field.required}
                    onChange={(e) =>
                        onChange(
                            field.type === "list"
                                ? Array.from(e.target.selectedOptions, (o) => Number(o.value))
                                : field.type === "user" || field.key === "perfilId"
                                  ? e.target.value
                                      ? Number(e.target.value)
                                      : ""
                                  : e.target.value,
                        )
                    }
                >
                    {field.type !== "list" && <option value="">Seleccionar…</option>}
                    {!!value &&
                        field.type !== "list" &&
                        !v_opciones.some((o) => String(o.id) === String(value)) && (
                            <option value={String(value)}>Selección actual</option>
                        )}
                    {v_opciones
                        .filter(
                            (o) => !v_consulta || o.nombre.toLowerCase().includes(v_consulta.toLowerCase()),
                        )
                        .map((option) => (
                            <option key={option.id} value={option.id}>
                                {option.nombre}
                            </option>
                        ))}
                </select>
                {field.type === "list" && (
                    <small className={styles.muted}>
                        Puedes seleccionar varias opciones con Ctrl o Cmd. Las selecciones se muestran
                        resaltadas.
                    </small>
                )}
                {v_error && (
                    <span role="alert" className={styles.error}>
                        {v_error}
                    </span>
                )}
            </>
        );
    else {
        const v_esFecha = field.type === "datetime",
            v_tipo = v_esFecha
                ? "datetime-local"
                : field.type === "date"
                  ? "date"
                  : field.type === "number"
                    ? "number"
                    : field.type === "url"
                      ? "url"
                      : "text";
        let v_visualizacion = String(value ?? "");
        if (v_esFecha && v_visualizacion) {
            const v_d = new Date(v_visualizacion);
            if (Number.isFinite(+v_d))
                v_visualizacion = new Date(+v_d - 6 * 3600000).toISOString().slice(0, 16);
        }
        v_control = (
            <input
                id={v_id}
                className={styles.control}
                type={v_tipo}
                value={v_visualizacion}
                min={field.min}
                max={field.max}
                required={field.required}
                disabled={disabled}
                maxLength={500}
                onChange={(e) =>
                    onChange(
                        v_esFecha
                            ? e.target.value
                                ? new Date(e.target.value + ":00-06:00").toISOString()
                                : ""
                            : field.type === "number"
                              ? e.target.value === ""
                                  ? ""
                                  : Number(e.target.value)
                              : e.target.value,
                    )
                }
            />
        );
    }
    return (
        <div
            data-field={field.key}
            className={styles.field}
            style={field.type === "list" && !v_tieneAcceso ? { gridColumn: "1 / -1" } : undefined}
        >
            <label htmlFor={v_id}>
                {field.label}
                {field.required && <span aria-label="obligatorio"> *</span>}
                {field.type === "datetime" && " · Guatemala"}
            </label>
            {v_control}
            {fieldError && (
                <span role="alert" className={styles.error}>
                    {fieldError}
                </span>
            )}
        </div>
    );
}
