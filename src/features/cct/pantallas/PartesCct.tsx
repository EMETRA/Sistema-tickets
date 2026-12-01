"use client";
import { useEffect, useRef, useState, useEffectEvent } from "react";
import { Boton } from "@/components/atoms/Boton";
import { fn_consultarPlataforma, ErrorPlataforma } from "@/compartido/plataforma/cliente";
import {
    fn_obtenerEtiquetaCct,
    fn_obtenerConsultaCct,
    ESTADOS_CCT,
    type PaginaCct,
    type FilaCct,
} from "@/features/cct/servicios/cct";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import local from "./EspacioCct.module.scss";
export const fn_obtenerErrorCct = (e: unknown) =>
    (e instanceof Error ? e.message : "No se pudo completar la operación.") +
    (e instanceof ErrorPlataforma && e.reference ? " Referencia: " + e.reference : "");
function fn_obtenerValorMostrado(key: string, value: string | null, row: FilaCct) {
    if (value == null) return "No registrado";
    if (key === "ESTATUS" && row.AVISO) return ESTADOS_CCT[value] || value;
    if (/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(value))
        return (
            value.slice(8, 10) + "/" + value.slice(5, 7) + "/" + value.slice(0, 4) + " · " + value.slice(11)
        );
    return value;
}
export function DatosCct({ row }: { row: FilaCct }) {
    return (
        <dl className={local.data}>
            {Object.entries(row)
                .filter(([, value]) => value !== null && value !== "")
                .map(([key, value]) => (
                    <div key={key}>
                        <dt>{fn_obtenerEtiquetaCct(key)}</dt>
                        <dd>{fn_obtenerValorMostrado(key, value, row)}</dd>
                    </div>
                ))}
        </dl>
    );
}
export function TablaCct({
    items,
    onSelect,
    label = "Resultados",
    columns,
    wide = false,
}: {
    items: FilaCct[];
    onSelect?: (row: FilaCct) => void;
    label?: string;
    columns?: string[];
    wide?: boolean;
}) {
    const v_preferido = [
        "AVISO",
        "SERIE",
        "REMISION",
        "FECHA",
        "CONDUCTOR",
        "LICENCIA",
        "CODIGO_PILOTO",
        "TIPO_PLACA",
        "PLACA",
        "TPLACA",
        "NPLACA",
        "CHAPA",
        "NOMBRE",
        "NOMBRE_PROPIETARIO",
        "MARCA",
        "MODELO",
        "ESTATUS",
        "FECHA_INICIAL",
        "FECHA_FINAL",
        "CONDICION_PAGO",
        "PAGO_RESUMEN",
        "REGISTRADO_SERVICIO",
        "REGISTRO_SERVICIO",
        "REGISTRO",
        "SERVICIO",
        "LUGAR",
        "MONTO",
        "RECEPTOR",
        "RECIBO",
        "FECPAGO",
        "RECEPTORT",
        "RECIBOT",
        "MONTOT",
        "FECPAGOT",
        "OBSERVACION",
        "OBSERVACIONES",
    ];
    const v_claves = items.length
        ? (columns || v_preferido.filter((k) => items.some((r) => k in r))).filter((k) =>
              items.some((r) => k in r),
          )
        : [];
    const v_mostrado = v_claves.length ? v_claves : Object.keys(items[0] || {}).slice(0, 5);
    if (!items.length) return <p className={local.empty}>No hay registros para esta consulta.</p>;
    return (
        <div
            className={styles.tableRegion}
            tabIndex={wide ? 0 : undefined}
            role={wide ? "region" : undefined}
            aria-label={wide ? label : undefined}
        >
            <table
                className={
                    styles.table +
                    (onSelect ? " " + local.selectable : "") +
                    (wide ? " " + local.wideTable : "")
                }
            >
                <caption className={local.tableCaption}>{label}</caption>
                <thead>
                    <tr>
                        {v_mostrado.map((k) => (
                            <th key={k}>{fn_obtenerEtiquetaCct(k)}</th>
                        ))}
                        {onSelect && <th>Acción</th>}
                    </tr>
                </thead>
                <tbody>
                    {items.map((row, i) => (
                        <tr key={i}>
                            {v_mostrado.map((k) => (
                                <td key={k} data-label={fn_obtenerEtiquetaCct(k)}>
                                    {row[k] == null ? "—" : fn_obtenerValorMostrado(k, row[k], row)}
                                </td>
                            ))}
                            {onSelect && (
                                <td>
                                    <Boton variant="outlined" onClick={() => onSelect(row)}>
                                        Ver detalle
                                    </Boton>
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
export function PaginadorCct({
    data,
    onPage,
    disabled,
}: {
    data: PaginaCct;
    onPage: (offset: number) => void;
    disabled: boolean;
}) {
    return (
        <div className={styles.toolbar}>
            <span className={styles.muted}>
                {data.total} registros · Página {Math.floor(data.offset / 50) + 1}
            </span>
            <div className={local.buttons}>
                <Boton
                    variant="outlined"
                    state={disabled || !data.offset ? "disabled" : "default"}
                    onClick={() => onPage(Math.max(0, data.offset - 50))}
                >
                    Anterior
                </Boton>
                <Boton
                    variant="outlined"
                    state={disabled || !data.hayMas ? "disabled" : "default"}
                    onClick={() => onPage(data.offset + 50)}
                >
                    Siguiente
                </Boton>
            </div>
        </div>
    );
}
export function SelectorCct({
    kind,
    label,
    value,
    onChange,
    disabled = false,
    optional = false,
    module,
    id,
}: {
    kind: string;
    label: string;
    value: string;
    onChange: (v: string) => void;
    disabled?: boolean;
    optional?: boolean;
    module?: string;
    id?: string;
}) {
    const [v_consulta, fn_asignarConsulta] = useState(""),
        [v_elementos, fn_asignarElementos] = useState<FilaCct[]>([]),
        [v_desplazamiento, fn_asignarDesplazamiento] = useState(0),
        [v_hayMas, fn_asignarHayMas] = useState(false),
        [v_error, fn_asignarError] = useState(""),
        [v_estaOcupado, fn_asignarEstaOcupado] = useState(false);
    const v_solicitud = useRef<AbortController | null>(null);
    async function fn_cargar(next = 0) {
        v_solicitud.current?.abort();
        const v_ctl = new AbortController();
        v_solicitud.current = v_ctl;
        fn_asignarEstaOcupado(true);
        fn_asignarError("");
        try {
            const v_r = await fn_consultarPlataforma<{ items: FilaCct[]; hayMas: boolean }>(
                "/cct/catalogos?" +
                    fn_obtenerConsultaCct({
                        tipo: kind,
                        q: v_consulta,
                        offset: String(next),
                        ...(module ? { modulo: module } : {}),
                    }),
                { signal: v_ctl.signal },
            );
            if (v_ctl.signal.aborted) return;
            fn_asignarElementos((previous) => {
                if (next) return [...previous, ...v_r.items];
                const v_seleccionado = previous.find((item) => item.ID === value);
                return v_seleccionado && !v_r.items.some((item) => item.ID === value)
                    ? [v_seleccionado, ...v_r.items]
                    : v_r.items;
            });
            fn_asignarDesplazamiento(next);
            fn_asignarHayMas(v_r.hayMas);
        } catch (e) {
            if (!v_ctl.signal.aborted) fn_asignarError(fn_obtenerErrorCct(e));
        } finally {
            if (!v_ctl.signal.aborted) fn_asignarEstaOcupado(false);
        }
    }
    const fn_cargarEnCambio = useEffectEvent(() => void fn_cargar());
    useEffect(() => {
        fn_cargarEnCambio();
        const v_actual = v_solicitud;
        return () => v_actual.current?.abort();
    }, [kind]);
    return (
        <fieldset className={local.picker} disabled={disabled}>
            <legend>
                {label}
                {optional ? " (opcional)" : " *"}
            </legend>
            <select
                aria-label={label}
                id={id}
                className={styles.control}
                value={value}
                required={!optional}
                onChange={(e) => onChange(e.target.value)}
            >
                <option value="">{optional ? "Todos" : "Selecciona una opción"}</option>
                {value && !v_elementos.some((r) => r.ID === value) && (
                    <option value={value}>Código {value} · valor actual</option>
                )}
                {v_elementos.map((r) => (
                    <option value={r.ID!} key={r.ID}>
                        {r.NOMBRE} · {r.ID}
                    </option>
                ))}
            </select>
            <details className={local.pickerSearch}>
                <summary>Buscar otras opciones</summary>
                <div className={local.inline}>
                    <input
                        className={styles.control}
                        aria-label={"Buscar " + label.toLowerCase()}
                        value={v_consulta}
                        onChange={(e) => fn_asignarConsulta(e.target.value)}
                        placeholder="Buscar por descripción"
                    />
                    <Boton
                        type="button"
                        variant="outlined"
                        state={v_estaOcupado ? "disabled" : "default"}
                        onClick={() => void fn_cargar()}
                    >
                        Buscar
                    </Boton>
                </div>
                {v_hayMas && (
                    <Boton
                        type="button"
                        variant="outlined"
                        state={v_estaOcupado ? "disabled" : "default"}
                        onClick={() => void fn_cargar(v_desplazamiento + 50)}
                    >
                        Cargar más opciones
                    </Boton>
                )}
            </details>
            {v_error && (
                <p role="alert" className={styles.error}>
                    {v_error}
                </p>
            )}
        </fieldset>
    );
}
