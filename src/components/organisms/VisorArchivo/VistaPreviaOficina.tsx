"use client";
import { useId, useRef, useState } from "react";
import { Boton } from "@/components/atoms/Boton";
import styles from "./VistaPreviaOficina.module.scss";

export type DocumentoOficina =
    | { kind: "word"; html: string; notes: string[] }
    | {
          kind: "spreadsheet";
          sheets: {
              name: string;
              rows: string[][];
              rowCount: number;
              columnCount: number;
              truncated: boolean;
          }[];
          notes: string[];
      };

function fn_obtenerNombreColumna(index: number): string {
    let v_resultado = "";
    for (let v_n = index + 1; v_n > 0; v_n = Math.floor((v_n - 1) / 26))
        v_resultado = String.fromCharCode(65 + ((v_n - 1) % 26)) + v_resultado;
    return v_resultado;
}

// El contenido también llega saneado desde el API; el iframe mantiene un origen aislado.
function fn_obtenerDocumentoWord(html: string) {
    return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0;padding:32px;box-sizing:border-box;background:white;color:#24395a;font:15px/1.7 system-ui,sans-serif;overflow-wrap:anywhere}h1,h2,h3{line-height:1.35}table{border-collapse:collapse;display:block;max-width:100%;overflow:auto}td,th{border:1px solid #dce3f1;padding:8px;min-width:40px}img{max-width:100%;height:auto}blockquote{margin-left:0;border-left:3px solid #dce3f1;padding-left:16px}@media(max-width:600px){body{padding:16px}}</style></head><body>${html || "<p>El documento no contiene texto visible.</p>"}</body></html>`;
}

export function VistaPreviaOficina({ document, name }: { document: DocumentoOficina; name: string }) {
    const [v_seleccionado, fn_asignarSeleccionado] = useState(0),
        [v_pagina, fn_asignarPagina] = useState(0);
    const v_pestanas = useRef<HTMLDivElement>(null),
        v_id = useId();
    const v_hoja = document.kind === "spreadsheet" ? document.sheets[v_seleccionado] : undefined;
    const v_tamanoPagina = 50,
        v_inicio = v_pagina * v_tamanoPagina;
    return (
        <div className={styles.office}>
            <div className={styles.notes}>
                <span className={styles.badge}>Solo lectura</span>
                {document.notes.map((note, index) => (
                    <p key={index}>{note}</p>
                ))}
            </div>
            {document.kind === "word" ? (
                <iframe
                    title={"Word: " + name}
                    sandbox=""
                    referrerPolicy="no-referrer"
                    srcDoc={fn_obtenerDocumentoWord(document.html)}
                />
            ) : v_hoja ? (
                <>
                    <div
                        ref={v_pestanas}
                        className={styles.tabs}
                        role="tablist"
                        aria-label="Hojas del archivo Excel"
                    >
                        {document.sheets.map((item, index) => (
                            <button
                                key={index}
                                type="button"
                                role="tab"
                                id={`${v_id}-tab-${index}`}
                                aria-controls={`${v_id}-sheet`}
                                aria-selected={v_seleccionado === index}
                                tabIndex={v_seleccionado === index ? 0 : -1}
                                onClick={() => {
                                    fn_asignarSeleccionado(index);
                                    fn_asignarPagina(0);
                                }}
                                onKeyDown={(event) => {
                                    const v_conteo = document.sheets.length;
                                    const v_siguiente =
                                        event.key === "ArrowRight"
                                            ? (index + 1) % v_conteo
                                            : event.key === "ArrowLeft"
                                              ? (index + v_conteo - 1) % v_conteo
                                              : event.key === "Home"
                                                ? 0
                                                : event.key === "End"
                                                  ? v_conteo - 1
                                                  : undefined;
                                    if (v_siguiente === undefined) return;
                                    event.preventDefault();
                                    fn_asignarSeleccionado(v_siguiente);
                                    fn_asignarPagina(0);
                                    v_pestanas.current
                                        ?.querySelectorAll<HTMLButtonElement>("button")
                                        [v_siguiente]?.focus();
                                }}
                            >
                                {item.name}
                            </button>
                        ))}
                    </div>
                    <div
                        id={`${v_id}-sheet`}
                        className={styles.sheet}
                        role="tabpanel"
                        aria-labelledby={`${v_id}-tab-${v_seleccionado}`}
                        tabIndex={0}
                    >
                        {v_hoja.rows.length ? (
                            <table>
                                <caption className={styles.srOnly}>{v_hoja.name} — valores guardados</caption>
                                <thead>
                                    <tr>
                                        <th scope="col" aria-label="Fila">
                                            #
                                        </th>
                                        {Array.from({ length: v_hoja.rows[0].length }, (_, index) => (
                                            <th scope="col" key={index}>
                                                {fn_obtenerNombreColumna(index)}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {v_hoja.rows
                                        .slice(v_inicio, v_inicio + v_tamanoPagina)
                                        .map((row, index) => (
                                            <tr key={v_inicio + index}>
                                                <th scope="row">{v_inicio + index + 1}</th>
                                                {row.map((cell, col) => (
                                                    <td key={col}>{cell}</td>
                                                ))}
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        ) : (
                            <p className={styles.empty}>
                                {v_hoja.rowCount
                                    ? "Esta hoja supera el límite de la vista previa. Descarga el original."
                                    : "La hoja está vacía."}
                            </p>
                        )}
                    </div>
                    <div className={styles.pagination}>
                        <p aria-live="polite">
                            {v_hoja.rows.length
                                ? `Filas ${v_inicio + 1}–${Math.min(v_inicio + v_tamanoPagina, v_hoja.rows.length)} de ${v_hoja.rows.length} disponibles`
                                : "0 filas disponibles"}
                            {v_hoja.truncated ? " · Vista parcial" : ""}
                        </p>
                        <div>
                            <Boton
                                variant="outlined"
                                state={v_pagina === 0 ? "disabled" : "default"}
                                onClick={() => fn_asignarPagina((value) => value - 1)}
                            >
                                Filas anteriores
                            </Boton>
                            <Boton
                                variant="outlined"
                                state={
                                    v_inicio + v_tamanoPagina >= v_hoja.rows.length ? "disabled" : "default"
                                }
                                onClick={() => fn_asignarPagina((value) => value + 1)}
                            >
                                Filas siguientes
                            </Boton>
                        </div>
                    </div>
                </>
            ) : (
                <p>No hay hojas disponibles.</p>
            )}
        </div>
    );
}
