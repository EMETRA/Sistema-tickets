"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Boton } from "@/components/atoms/Boton";
import { fn_consultarPlataforma, ErrorPlataforma } from "@/compartido/plataforma/cliente";
import {
    fn_obtenerRutaBoletaTransito,
    fn_obtenerNumeroBoletaTransito,
    fn_esBoletaTransitoValida,
    type BoletaTransito,
} from "@/features/juzgado/servicios/reimpresionesTransito";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import local from "./EspacioReimpresionesTransito.module.scss";
const fn_obtenerDinero = (value: number | null) =>
    value == null
        ? "No disponible"
        : new Intl.NumberFormat("es-GT", {
              style: "currency",
              currency: "GTQ",
          }).format(value);
const fn_obtenerTextoFallo = (error: unknown) =>
    (error instanceof Error ? error.message : "No fue posible consultar la boleta.") +
    (error instanceof ErrorPlataforma && error.reference ? " Referencia: " + error.reference : "");
export function EspacioReimpresionesTransito() {
    const [v_numero, fn_asignarNumero] = useState(""),
        [v_boleta, fn_asignarBoleta] = useState<BoletaTransito | null>(null);
    const [v_estaOcupado, fn_asignarEstaOcupado] = useState(false),
        [v_estaPdfOcupado, fn_asignarEstaPdfOcupado] = useState(false),
        [v_error, fn_asignarError] = useState(""),
        [v_errorPdf, fn_asignarErrorPdf] = useState("");
    const [v_pdf, fn_asignarPdf] = useState("");
    const v_actual = useRef<AbortController | null>(null),
        v_solicitudDocumento = useRef<AbortController | null>(null),
        v_urlObjeto = useRef("");
    function fn_limpiarPdf() {
        if (v_urlObjeto.current) URL.revokeObjectURL(v_urlObjeto.current);
        v_urlObjeto.current = "";
        fn_asignarPdf("");
        fn_asignarErrorPdf("");
    }
    useEffect(
        () => () => {
            v_actual.current?.abort();
            v_solicitudDocumento.current?.abort();
            if (v_urlObjeto.current) URL.revokeObjectURL(v_urlObjeto.current);
        },
        [],
    );
    async function fn_consultar(event?: FormEvent) {
        event?.preventDefault();
        if (v_estaOcupado || v_estaPdfOcupado) return;
        let v_ruta: string;
        try {
            v_ruta = fn_obtenerRutaBoletaTransito(v_numero);
        } catch (error) {
            fn_asignarError(fn_obtenerTextoFallo(error));
            return;
        }
        v_actual.current?.abort();
        v_solicitudDocumento.current?.abort();
        const v_controlador = new AbortController();
        v_actual.current = v_controlador;
        fn_asignarEstaOcupado(true);
        fn_asignarError("");
        fn_asignarBoleta(null);
        fn_limpiarPdf();
        try {
            const v_datos = await fn_consultarPlataforma<BoletaTransito>(v_ruta, {
                signal: AbortSignal.any([v_controlador.signal, AbortSignal.timeout(40000)]),
            });
            if (v_controlador.signal.aborted) return;
            if (
                !fn_esBoletaTransitoValida(v_datos) ||
                v_datos.numero !== fn_obtenerNumeroBoletaTransito(v_numero)
            )
                throw Error("El servicio devolvió una boleta diferente o incompleta.");
            fn_asignarBoleta(v_datos);
        } catch (error) {
            if (!v_controlador.signal.aborted) fn_asignarError(fn_obtenerTextoFallo(error));
        } finally {
            if (v_actual.current === v_controlador) fn_asignarEstaOcupado(false);
        }
    }
    async function fn_obtenerVistaPrevia() {
        if (!v_boleta || v_estaOcupado || v_estaPdfOcupado) return;
        v_solicitudDocumento.current?.abort();
        const v_controlador = new AbortController();
        v_solicitudDocumento.current = v_controlador;
        fn_asignarEstaPdfOcupado(true);
        fn_asignarErrorPdf("");
        try {
            const v_blob = await fn_consultarPlataforma<Blob>(
                fn_obtenerRutaBoletaTransito(v_boleta.numero, true),
                {
                    signal: AbortSignal.any([v_controlador.signal, AbortSignal.timeout(40000)]),
                },
            );
            if (v_controlador.signal.aborted) return;
            if (
                !(v_blob instanceof Blob) ||
                !/^application\/pdf(?:;|$)/i.test(v_blob.type) ||
                (await v_blob.slice(0, 5).text()) !== "%PDF-"
            )
                throw Error("El servicio no devolvió un PDF válido.");
            if (v_controlador.signal.aborted) return;
            fn_limpiarPdf();
            v_urlObjeto.current = URL.createObjectURL(v_blob);
            fn_asignarPdf(v_urlObjeto.current);
        } catch (error) {
            if (!v_controlador.signal.aborted) fn_asignarErrorPdf(fn_obtenerTextoFallo(error));
        } finally {
            if (v_solicitudDocumento.current === v_controlador) fn_asignarEstaPdfOcupado(false);
        }
    }
    return (
        <div className={styles.page}>
            <section className={styles.card} aria-labelledby="reimpresion-buscar">
                <h2 id="reimpresion-buscar">Buscar boleta de tránsito</h2>
                <p className={styles.muted}>
                    Consulta una boleta existente de la serie N para revisar sus datos y obtener su
                    reimpresión.
                </p>
                <form className={local.search} onSubmit={fn_consultar}>
                    <div className={styles.field}>
                        <label htmlFor="reimpresion-numero">Número de boleta</label>
                        <input
                            id="reimpresion-numero"
                            className={styles.control}
                            value={v_numero}
                            onChange={(event) => {
                                fn_asignarNumero(event.target.value);
                                fn_asignarBoleta(null);
                                fn_asignarError("");
                                fn_limpiarPdf();
                            }}
                            placeholder="N-1234567"
                            autoComplete="off"
                            maxLength={20}
                            disabled={v_estaOcupado || v_estaPdfOcupado}
                            aria-describedby="reimpresion-ayuda"
                            required
                        />
                        <span id="reimpresion-ayuda" className={styles.muted}>
                            Puedes escribir el número o pegar el código completo N-1234567.
                        </span>
                    </div>
                    <Boton
                        type="submit"
                        state={v_estaOcupado ? "loading" : v_estaPdfOcupado ? "disabled" : "default"}
                    >
                        Consultar boleta
                    </Boton>
                </form>
                {v_error && (
                    <div role="alert" className={styles.error}>
                        {v_error}
                        <div>
                            <Boton
                                variant="outlined"
                                onClick={() => void fn_consultar()}
                                state={v_estaOcupado ? "disabled" : "default"}
                            >
                                Reintentar consulta
                            </Boton>
                        </div>
                    </div>
                )}
            </section>
            {v_boleta && (
                <section className={styles.card} aria-labelledby="reimpresion-datos">
                    <div className={styles.toolbar}>
                        <div>
                            <p className={styles.muted}>SERIE N · CIUDAD DE GUATEMALA</p>
                            <h2 id="reimpresion-datos">Boleta N-{v_boleta.numero}</h2>
                            <p className={local.plate}>
                                {v_boleta.tipoPlaca} - {v_boleta.placa || "Placa no registrada"}
                            </p>
                        </div>
                        <Boton
                            onClick={() => void fn_obtenerVistaPrevia()}
                            state={v_estaPdfOcupado ? "loading" : v_estaOcupado ? "disabled" : "default"}
                        >
                            {v_pdf ? "Actualizar PDF" : "Ver PDF para reimpresión"}
                        </Boton>
                    </div>
                    <div className={local.details}>
                        <dl>
                            <dt>Fecha de imposición</dt>
                            <dd>{v_boleta.fecha}</dd>
                            <dt>Vehículo</dt>
                            <dd>
                                {[v_boleta.marca, v_boleta.color, v_boleta.modelo]
                                    .filter(Boolean)
                                    .join(" · ") || "No registrado"}
                            </dd>
                            <dt>Lugar</dt>
                            <dd>{v_boleta.lugar || "No registrado"}</dd>
                        </dl>
                        <dl>
                            <dt>Conductor / infractor</dt>
                            <dd>
                                {[v_boleta.nombres, v_boleta.apellidos].filter(Boolean).join(" ") ||
                                    "No registrado"}
                            </dd>
                            <dt>Licencia</dt>
                            <dd>
                                {[v_boleta.tipoLicencia, v_boleta.licencia].filter(Boolean).join("-") ||
                                    "No registrada"}
                            </dd>
                            <dt>Agente</dt>
                            <dd>
                                {v_boleta.agente || "Nombre no disponible"} · Chapa{" "}
                                {v_boleta.chapa || "no registrada"}
                            </dd>
                        </dl>
                        <dl>
                            <dt>Importe de la infracción</dt>
                            <dd>{fn_obtenerDinero(v_boleta.montoOriginal)}</dd>
                            <dt>Saldo de referencia</dt>
                            <dd>{fn_obtenerDinero(v_boleta.saldoActual)}</dd>
                        </dl>
                    </div>
                    {v_boleta.observaciones && (
                        <p>
                            <strong>Observaciones: </strong>
                            {v_boleta.observaciones}
                        </p>
                    )}
                    <div className={styles.tableRegion}>
                        <table className={styles.table}>
                            <caption className={local.caption}>Artículos registrados en la boleta</caption>
                            <thead>
                                <tr>
                                    <th scope="col">Artículo</th>
                                    <th scope="col">Descripción</th>
                                    <th scope="col">Importe</th>
                                </tr>
                            </thead>
                            <tbody>
                                {v_boleta.reglas.map((rule, index) => (
                                    <tr key={rule.regla + "-" + index}>
                                        <td>
                                            {rule.articulo || rule.regla}
                                            {rule.numeral ? " - " + rule.numeral : ""}
                                        </td>
                                        <td>{rule.descripcion || "Sin descripción registrada"}</td>
                                        <td>{fn_obtenerDinero(rule.monto)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {v_errorPdf && (
                        <div className={styles.error} role="alert">
                            {v_errorPdf}
                            <div>
                                <Boton
                                    onClick={() => void fn_obtenerVistaPrevia()}
                                    state={v_estaPdfOcupado ? "loading" : "default"}
                                    variant="outlined"
                                >
                                    Reintentar PDF
                                </Boton>
                            </div>
                        </div>
                    )}
                </section>
            )}
            {v_pdf && v_boleta && (
                <section className={styles.card} aria-labelledby="reimpresion-preview">
                    <div className={styles.toolbar}>
                        <h2 id="reimpresion-preview">Vista previa de la reimpresión</h2>
                        <div className={styles.actions}>
                            <a href={v_pdf} target="_blank" rel="noopener noreferrer" className={local.link}>
                                Abrir PDF para imprimir
                            </a>
                            <a
                                href={v_pdf}
                                download={"boleta-N-" + v_boleta.numero + ".pdf"}
                                className={local.link}
                            >
                                Descargar PDF
                            </a>
                            <Boton variant="outlined" onClick={fn_limpiarPdf}>
                                Cerrar vista previa
                            </Boton>
                        </div>
                    </div>
                    <iframe
                        className={local.preview}
                        title={"Vista previa boleta N-" + v_boleta.numero}
                        src={v_pdf}
                    />
                </section>
            )}
        </div>
    );
}
