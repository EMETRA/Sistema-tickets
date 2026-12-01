"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { z } from "zod";
import { CampoFormulario } from "@/components/molecules/CampoFormulario";
import { Entrada } from "@/components/atoms/Entrada";
import { Boton } from "@/components/atoms/Boton";
import { fn_obtenerFechaVisualizacion } from "@/compartido/utilidades/obtenerFechaVisualizacion";
import { fn_obtenerEstadoCasoJuzgado } from "@/features/juzgado/servicios/graphql/juzgadoVista";
import {
    fn_buscarCasosJuzgado,
    fn_obtenerMensajeJuzgado,
    type CoincidenciaJuzgado,
} from "@/features/juzgado/servicios/graphql/juzgado";
import { EsquemaJUZ01 } from "./JUZ01.esquema";
import styles from "./JUZ01.module.scss";

export default function JUZ01() {
    const v_enrutador = useRouter(),
        v_ruta = usePathname();
    const [v_numeroCaso, fn_asignarNumeroCaso] = useState("");
    const [v_coincidencias, fn_asignarCoincidencias] = useState<CoincidenciaJuzgado[]>([]);
    const [v_errorCampo, fn_asignarErrorCampo] = useState<string | null>(null);
    const [v_codigoBuscado, fn_asignarCodigoBuscado] = useState("");
    const [v_estaCargando, fn_asignarEstaCargando] = useState(false);
    const [v_error, fn_asignarError] = useState("");
    const v_enCurso = useRef(false);
    const v_entrada = useRef<HTMLInputElement>(null);
    const v_tituloResultados = useRef<HTMLHeadingElement>(null);

    useEffect(() => {
        if (v_codigoBuscado) v_tituloResultados.current?.focus();
    }, [v_codigoBuscado]);

    const fn_cambiarCodigo = (value: string) => {
        fn_asignarNumeroCaso(value);
        fn_asignarCoincidencias([]);
        fn_asignarCodigoBuscado("");
        fn_asignarError("");
        fn_asignarErrorCampo(null);
    };
    const fn_buscar = async () => {
        if (v_enCurso.current) return;
        const v_interpretado = EsquemaJUZ01.safeParse({ caseNumber: v_numeroCaso });
        if (!v_interpretado.success) {
            fn_asignarErrorCampo(
                z.flattenError(v_interpretado.error).fieldErrors.caseNumber?.[0] ||
                    "Revisa el código del caso",
            );
            v_entrada.current?.focus();
            return;
        }
        fn_asignarErrorCampo(null);
        fn_asignarError("");
        fn_asignarCoincidencias([]);
        fn_asignarCodigoBuscado("");
        fn_asignarNumeroCaso(v_interpretado.data.caseNumber);
        fn_asignarEstaCargando(true);
        v_enCurso.current = true;
        try {
            fn_asignarCoincidencias(await fn_buscarCasosJuzgado(v_interpretado.data.caseNumber));
            fn_asignarCodigoBuscado(v_interpretado.data.caseNumber);
        } catch (e) {
            fn_asignarError(fn_obtenerMensajeJuzgado(e, "busqueda"));
        } finally {
            fn_asignarEstaCargando(false);
            v_enCurso.current = false;
        }
    };

    return (
        <section className={styles.page}>
            <form
                className={styles.searchPanel}
                noValidate
                onSubmit={(e) => {
                    e.preventDefault();
                    void fn_buscar();
                }}
                aria-busy={v_estaCargando}
            >
                <header className={styles.searchHeading}>
                    <span className={styles.searchIcon} aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                            <circle cx="10.5" cy="10.5" r="6.5" />
                            <path d="m16 16 4 4" />
                        </svg>
                    </span>
                    <div>
                        <h2>Buscar un caso</h2>
                        <p>Consulta por número de multa, placa o código de caso.</p>
                    </div>
                </header>
                <div className={styles.searchControls}>
                    <CampoFormulario
                        label="Número de multa, placa o caso"
                        htmlFor="caseNumber"
                        required
                        className={styles.field}
                    >
                        <Entrada
                            ref={v_entrada}
                            id="caseNumber"
                            type="text"
                            value={v_numeroCaso}
                            // Margen para espacios al pegar: el esquema los recorta y valida 36 caracteres.
                            maxLength={44}
                            autoComplete="off"
                            autoCapitalize="characters"
                            spellCheck={false}
                            onChange={(e) => fn_cambiarCodigo(e.target.value)}
                            placeholder="V-40, P-123BCD o código de caso"
                            state={v_estaCargando ? "disabled" : v_errorCampo ? "error" : "default"}
                            aria-invalid={!!v_errorCampo}
                            aria-describedby={
                                v_errorCampo ? "codigoCasoAyuda codigoCasoError" : "codigoCasoAyuda"
                            }
                            className={styles.codeInput}
                            required
                        />
                    </CampoFormulario>
                    <Boton
                        className={styles.searchButton}
                        type="submit"
                        state={v_estaCargando ? "loading" : "default"}
                        loadingText="Buscando…"
                    >
                        Consultar caso
                    </Boton>
                    {!!v_numeroCaso && (
                        <Boton
                            className={styles.clearButton}
                            type="button"
                            variant="outlined"
                            state={v_estaCargando ? "disabled" : "default"}
                            onClick={() => {
                                fn_cambiarCodigo("");
                                v_entrada.current?.focus();
                            }}
                        >
                            Limpiar
                        </Boton>
                    )}
                </div>
                <p id="codigoCasoAyuda" className={styles.help}>
                    Puedes escribir el código completo o sus primeros tres caracteres.
                </p>
                {v_errorCampo && (
                    <p id="codigoCasoError" className={styles.fieldError} role="alert">
                        {v_errorCampo}
                    </p>
                )}
                {v_error && (
                    <div className={styles.error} role="alert">
                        <strong>No se pudo completar la búsqueda</strong>
                        <p>{v_error}</p>
                    </div>
                )}
                {v_estaCargando && (
                    <p role="status" className={styles.help}>
                        Buscando casos…
                    </p>
                )}
            </form>
            {!!v_codigoBuscado && (
                <section className={styles.results} aria-labelledby="casos-titulo">
                    <header className={styles.resultsHeader}>
                        <div>
                            <div className={styles.resultsTitle}>
                                <h2 id="casos-titulo" tabIndex={-1} ref={v_tituloResultados}>
                                    Resultados de la búsqueda
                                </h2>
                                <span className={styles.count}>{v_coincidencias.length}</span>
                            </div>
                            <p role="status">
                                {v_coincidencias.length === 1
                                    ? "1 caso encontrado"
                                    : `${v_coincidencias.length} casos encontrados`}{" "}
                                para <code>{v_codigoBuscado}</code>
                            </p>
                        </div>
                        {!!v_coincidencias.length && (
                            <p className={styles.help}>Comprueba la placa antes de abrir el expediente.</p>
                        )}
                    </header>
                    {!v_coincidencias.length ? (
                        <div className={styles.empty}>
                            <h3>No encontramos coincidencias</h3>
                            <p>
                                Comprueba que escribiste el inicio del código. Puedes probar con sus primeros
                                6 caracteres o pegarlo completo.
                            </p>
                        </div>
                    ) : (
                        <table className={styles.table}>
                            <caption className={styles.srOnly}>
                                Casos encontrados, con placa, código, estado y fecha de registro
                            </caption>
                            <thead>
                                <tr>
                                    <th scope="col">Placa</th>
                                    <th scope="col">Código del caso</th>
                                    <th scope="col">Multa</th>
                                    <th scope="col">Estado</th>
                                    <th scope="col">Registrado</th>
                                    <th scope="col">
                                        <span className={styles.srOnly}>Acción</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {v_coincidencias.map((item) => (
                                    <tr key={item.codigoCaso}>
                                        <td data-label="Placa">
                                            <strong className={styles.plate}>
                                                {item.placa
                                                    ? [item.usoPlaca, item.placa].filter(Boolean).join(" - ")
                                                    : "Sin placa registrada"}
                                            </strong>
                                        </td>
                                        <td data-label="Código del caso" className={styles.caseCode}>
                                            <code>
                                                {item.codigoCaso
                                                    .toUpperCase()
                                                    .startsWith(v_codigoBuscado.toUpperCase()) ? (
                                                    <>
                                                        <mark>
                                                            {item.codigoCaso.slice(0, v_codigoBuscado.length)}
                                                        </mark>
                                                        {item.codigoCaso.slice(v_codigoBuscado.length)}
                                                    </>
                                                ) : (
                                                    item.codigoCaso
                                                )}
                                            </code>
                                        </td>
                                        <td data-label="Multa">{item.remision || "—"}</td>
                                        <td data-label="Estado">
                                            <span className={styles.status}>
                                                {fn_obtenerEstadoCasoJuzgado(item.estado)}
                                            </span>
                                        </td>
                                        <td data-label="Registrado" className={styles.date}>
                                            {fn_obtenerFechaVisualizacion(item.registradaEn)}
                                        </td>
                                        <td className={styles.open}>
                                            <Boton
                                                variant="outlined"
                                                aria-label={`Abrir caso ${item.codigoCaso}`}
                                                onClick={() =>
                                                    v_enrutador.push(
                                                        `${v_ruta}/detail?caseNumber=${encodeURIComponent(item.codigoCaso)}`,
                                                    )
                                                }
                                            >
                                                Ver caso <span aria-hidden="true">→</span>
                                            </Boton>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </section>
            )}
        </section>
    );
}
