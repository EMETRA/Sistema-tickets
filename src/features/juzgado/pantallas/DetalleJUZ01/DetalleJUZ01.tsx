"use client";

import React, { useState, useEffect, useRef } from "react";
import classNames from "classnames";
import { AnalisisEvidencias } from "./AnalisisEvidencias";
import { ConsultaMultaPmt } from "./ConsultaMultaPmt";
import { EvidenciasCaso } from "./EvidenciasCaso";
import { Titulo } from "@/components/atoms/Titulo";
import { Texto } from "@/components/atoms/Texto";
import { Boton } from "@/components/atoms/Boton";
import { Archivo } from "@/components/atoms/Archivo";
import { PestanaBoton } from "@/components/atoms/PestanaBoton";
import { CampoFormulario } from "@/components/molecules/CampoFormulario";
import { ContenidoModal } from "@/components/molecules/ContenidoModal";

import styles from "./DetalleJUZ01.module.scss";
import { PropsDetalleJUZ01 } from "./tipos";
import { useRouter } from "next/navigation";
import { AreaTexto } from "@/components/atoms/AreaTexto";
import { Selector } from "@/components/atoms/Selector";
import { Entrada } from "@/components/atoms/Entrada";
import { useAlmacenAutenticacion } from "@/compartido/estado/useAlmacenAutenticacion";
import {
    fn_consultarCasoJuzgado,
    fn_consultarSedesJuzgado,
    fn_recibirCasoJuzgado,
    fn_resolverCasoJuzgado,
    fn_registrarGestionJuzgado,
    fn_generarDocumentoJuzgado,
    fn_descargarArchivoJuzgado,
    fn_obtenerIdSolicitudJuzgado,
    fn_obtenerMensajeJuzgado,
    type DetalleJuzgado,
    type SedeJuzgado,
    type EntradaRecepcion,
    type EntradaResolucion,
    type EntradaGestion,
} from "@/features/juzgado/servicios/graphql/juzgado";
import {
    fn_obtenerEstadoCasoJuzgado,
    fn_mapearCasoJuzgado,
} from "@/features/juzgado/servicios/graphql/juzgadoVista";
import { Esqueleto } from "@/components/atoms/Esqueleto";

type Caso = ReturnType<typeof fn_mapearCasoJuzgado>;
const DetalleJUZ01: React.FC<PropsDetalleJUZ01> = ({ caseNumber }) => {
    const [v_casoActual, fn_asignarCasoActual] = useState<Caso | null>(null);
    const [v_estaCargando, fn_asignarEstaCargando] = useState(true);
    const [v_error, fn_asignarError] = useState<{ message: string } | null>(null); // Error al cargar el caso
    const [v_errorEnvioResolucion, fn_asignarErrorEnvioResolucion] = useState<{
        message: string;
    } | null>(null); // Error al enviar la resolución
    const v_enrutador = useRouter();

    const [v_mostrarModalConfirmarRecibo, fn_asignarMostrarModalConfirmarRecibo] = useState(false);
    const [v_mostrarModalEnviarResolucion, fn_asignarMostrarModalEnviarResolucion] = useState(false);
    const [v_mostrarResolverDefensa, fn_asignarMostrarResolverDefensa] = useState(false);
    const [v_valorCasoResolucion, fn_asignarValorCasoResolucion] = useState("acogido");
    const [v_fundamento, fn_asignarFundamento] = useState("");
    const [v_estaEnviandoResolucion, fn_asignarEstaEnviandoResolucion] = useState(false);

    const v_permisos = useAlmacenAutenticacion((state) => state.user)?.permisos || [];
    const [v_detalle, fn_asignarDetalle] = useState<DetalleJuzgado | null>(null);
    const [v_sedes, fn_asignarSedes] = useState<SedeJuzgado[]>([]);
    const [v_sede, fn_asignarSede] = useState("");
    const [v_errorSedes, fn_asignarErrorSedes] = useState<string | null>(null);
    const [v_estaCargandoSedes, fn_asignarEstaCargandoSedes] = useState(false);
    const [v_catalogoVersion, fn_asignarCatalogoVersion] = useState(0);
    const [v_numeroInterno, fn_asignarNumeroInterno] = useState("");
    const [v_observacion, fn_asignarObservacion] = useState("");
    const [v_gestionTipo, fn_asignarGestionTipo] = useState("REVISION");
    const [v_gestionNota, fn_asignarGestionNota] = useState("");
    const [v_estaOcupado, fn_asignarEstaOcupado] = useState(false);
    const [v_aviso, fn_asignarAviso] = useState<string | null>(null);
    const [v_consultaVersion, fn_asignarConsultaVersion] = useState(0);
    const v_enCurso = useRef(false);
    const v_recepcionPendiente = useRef<EntradaRecepcion | null>(null);
    const v_resolucionPendiente = useRef<{
        decision: "ACOGIDA" | "NO_ACOGIDA";
        input: EntradaResolucion;
    } | null>(null);
    const v_gestionPendiente = useRef<EntradaGestion | null>(null);
    const v_puedeConsultar = v_permisos.includes("VIVI_JUZGADO_CONSULTAR");
    const v_puedeRecibir =
        !!v_detalle &&
        !v_detalle.expediente &&
        ["REGISTRADA", "PENDIENTE_CORREO", "NOTIFICADA", "DEFENSA_WEB"].includes(v_detalle.estadoCaso) &&
        v_permisos.includes("VIVI_JUZGADO_RECIBIR");
    const v_puedeResolver =
        v_detalle?.estadoCaso === "EN_JUZGADO" &&
        !!v_detalle.expediente &&
        ["RECIBIDO", "EN_REVISION"].includes(v_detalle.expediente.estado) &&
        v_permisos.includes("VIVI_JUZGADO_RESOLVER");

    async function fn_recargar() {
        const v_datos = await fn_consultarCasoJuzgado(caseNumber);
        fn_asignarDetalle(v_datos);
        fn_asignarCasoActual(fn_mapearCasoJuzgado(v_datos));
        return v_datos;
    }
    useEffect(() => {
        let v_esActivo = true;
        fn_asignarEstaCargando(true);
        fn_asignarError(null);
        fn_asignarCasoActual(null);
        fn_asignarDetalle(null);
        fn_asignarSede("");
        v_recepcionPendiente.current = null;
        v_resolucionPendiente.current = null;
        v_gestionPendiente.current = null;
        void (async () => {
            if (!v_puedeConsultar) throw new Error("Sin permiso");
            const v_datos = await fn_consultarCasoJuzgado(caseNumber);
            if (v_esActivo) {
                fn_asignarDetalle(v_datos);
                fn_asignarCasoActual(fn_mapearCasoJuzgado(v_datos));
            }
        })()
            .catch((e) => {
                if (v_esActivo)
                    fn_asignarError({
                        message: v_puedeConsultar
                            ? fn_obtenerMensajeJuzgado(e)
                            : "Tu cuenta no tiene permiso para consultar casos del juzgado.",
                    });
            })
            .finally(() => {
                if (v_esActivo) fn_asignarEstaCargando(false);
            });
        return () => {
            v_esActivo = false;
        };
    }, [caseNumber, v_puedeConsultar, v_consultaVersion]);

    useEffect(() => {
        let v_esActivo = true;
        fn_asignarSedes([]);
        fn_asignarErrorSedes(null);
        if (!v_puedeRecibir) {
            fn_asignarEstaCargandoSedes(false);
            return;
        }
        fn_asignarEstaCargandoSedes(true);
        void fn_consultarSedesJuzgado()
            .then((disponibles) => {
                if (v_esActivo) {
                    fn_asignarSedes(disponibles);
                    fn_asignarSede((actual) =>
                        disponibles.some((item) => item.codigo === actual)
                            ? actual
                            : disponibles.length === 1
                              ? disponibles[0].codigo
                              : "",
                    );
                }
            })
            .catch((e) => {
                if (v_esActivo) fn_asignarErrorSedes(fn_obtenerMensajeJuzgado(e));
            })
            .finally(() => {
                if (v_esActivo) fn_asignarEstaCargandoSedes(false);
            });
        return () => {
            v_esActivo = false;
        };
    }, [v_puedeRecibir, caseNumber, v_catalogoVersion]);
    const v_sedeElegida = v_sedes.find((item) => item.codigo === v_sede);

    const fn_obtenerFalloArchivo = (e: unknown) => fn_asignarAviso(fn_obtenerMensajeJuzgado(e));
    async function fn_ejecutar(
        accion: () => Promise<unknown>,
        confirmar?: () => void,
        contexto: "actuacion" | "documento" = "actuacion",
    ) {
        if (v_enCurso.current) return;
        v_enCurso.current = true;
        fn_asignarEstaOcupado(true);
        fn_asignarAviso(null);
        fn_asignarErrorEnvioResolucion(null);
        try {
            await accion();
            confirmar?.();
            try {
                await fn_recargar();
            } catch {
                fn_asignarAviso(
                    "La operación fue confirmada, pero no se pudo actualizar la vista. Consulta el estado actual del caso.",
                );
            }
        } catch (e) {
            fn_asignarAviso(fn_obtenerMensajeJuzgado(e, contexto));
        } finally {
            v_enCurso.current = false;
            fn_asignarEstaOcupado(false);
            fn_asignarEstaEnviandoResolucion(false);
        }
    }
    async function fn_actualizarEstado() {
        if (v_enCurso.current) return;
        v_enCurso.current = true;
        fn_asignarEstaOcupado(true);
        fn_asignarAviso(null);
        try {
            const v_datos = await fn_recargar();
            if (v_datos.expediente) v_recepcionPendiente.current = null;
            if (v_datos.expediente?.resolucion) v_resolucionPendiente.current = null;
        } catch (error) {
            fn_asignarAviso(fn_obtenerMensajeJuzgado(error));
        } finally {
            v_enCurso.current = false;
            fn_asignarEstaOcupado(false);
        }
    }
    const fn_manejarConfirmacionRecibo = () => {
        if (!v_puedeRecibir || !v_sede || v_estaCargandoSedes || v_errorSedes || !v_sedeElegida) {
            fn_asignarAviso("Selecciona un juzgado activo para confirmar la recepción.");
            return;
        }
        fn_asignarMostrarModalConfirmarRecibo(false);
        v_recepcionPendiente.current ||= {
            codigoCaso: caseNumber,
            codigoJuzgado: v_sede,
            requestId: fn_obtenerIdSolicitudJuzgado(),
            numeroInterno: v_numeroInterno.trim() || undefined,
            observacion: v_observacion.trim() || undefined,
        };
        void fn_ejecutar(() => fn_recibirCasoJuzgado(v_recepcionPendiente.current!));
    };
    const fn_manejarEnvioResolucion = () => {
        if (!v_puedeResolver || !v_detalle?.expediente || !v_fundamento.trim()) {
            fn_asignarAviso("El fundamento es requerido para emitir la resolución.");
            fn_asignarMostrarModalEnviarResolucion(false);
            return;
        }
        fn_asignarMostrarModalEnviarResolucion(false);
        fn_asignarEstaEnviandoResolucion(true);
        v_resolucionPendiente.current ||= {
            decision: v_valorCasoResolucion === "acogido" ? "ACOGIDA" : "NO_ACOGIDA",
            input: {
                idExpediente: v_detalle.expediente.id,
                fundamento: v_fundamento.trim(),
                requestId: fn_obtenerIdSolicitudJuzgado(),
                claveIdempotencia: fn_obtenerIdSolicitudJuzgado(),
                versionExpediente: v_detalle.expediente.version || undefined,
            },
        };
        const v_pendiente = v_resolucionPendiente.current;
        void fn_ejecutar(
            async () => {
                const v_resultado = await fn_resolverCasoJuzgado(v_pendiente.decision, v_pendiente.input);
                if (v_resultado.estadoDocumento === "ERROR_REINTENTABLE")
                    fn_asignarAviso(
                        "La resolución fue confirmada. El PDF está pendiente por un error recuperable; reintenta solo el documento.",
                    );
            },
            () => fn_asignarMostrarResolverDefensa(false),
        );
    };
    const fn_manejarGestion = () => {
        if (!v_puedeResolver || !v_detalle?.expediente || !v_gestionNota.trim()) {
            fn_asignarAviso("Escribe una observación para registrar la actuación.");
            return;
        }
        v_gestionPendiente.current ||= {
            idExpediente: v_detalle.expediente.id,
            tipoGestion: v_gestionTipo,
            observacion: v_gestionNota.trim(),
            requestId: fn_obtenerIdSolicitudJuzgado(),
        };
        void fn_ejecutar(
            () => fn_registrarGestionJuzgado(v_gestionPendiente.current!),
            () => {
                v_gestionPendiente.current = null;
                fn_asignarGestionNota("");
            },
        );
    };

    if (v_estaCargando) {
        return (
            <div className={classNames(styles.mainContainer, styles.loading)}>
                <Esqueleto variant="detail" label="Cargando caso…" />
            </div>
        );
    }

    if (v_error) {
        return (
            <div className={classNames(styles.mainContainer, styles.error)}>
                <Texto variant="body">{v_error.message}</Texto>
                {v_puedeConsultar && (
                    <Boton onClick={() => fn_asignarConsultaVersion((v) => v + 1)}>Reintentar consulta</Boton>
                )}
                <Boton variant="contained" onClick={() => v_enrutador.back()}>
                    Volver
                </Boton>
            </div>
        );
    }

    if (!v_casoActual) {
        return (
            <div className={classNames(styles.mainContainer, styles.notFound)}>
                <Texto variant="body">No se encontró el caso</Texto>
                <Boton variant="contained" onClick={() => v_enrutador.back()}>
                    Volver
                </Boton>
            </div>
        );
    }

    if (v_detalle?.caso.multa) {
        return <ConsultaMultaPmt caso={v_detalle.caso} onBack={() => v_enrutador.back()} />;
    }

    return (
        <div className={styles.mainContainer}>
            <header className={styles.caseHero}>
                <div className={styles.heroTop}>
                    <button type="button" onClick={() => v_enrutador.back()} className={styles.backLink}>
                        ← Volver a casos
                    </button>
                    <span>Juzgado de tránsito · Avísame</span>
                </div>
                <div className={styles.heroTitle}>
                    <div>
                        <p className={styles.eyebrow}>Consulta del caso</p>
                        <h1>{v_casoActual.placa}</h1>
                        <p>{v_casoActual.title}</p>
                    </div>
                    <div className={styles.statusPill}>
                        {fn_obtenerEstadoCasoJuzgado(v_casoActual.status)}
                    </div>
                </div>
                <dl className={styles.caseMeta}>
                    <div>
                        <dt>Código de caso</dt>
                        <dd>{v_casoActual.caseNumber}</dd>
                    </div>
                    <div>
                        <dt>Registrado</dt>
                        <dd>{v_casoActual.caseDate}</dd>
                    </div>
                    <div>
                        <dt>Juzgado receptor</dt>
                        <dd>{v_casoActual.place}</dd>
                    </div>
                </dl>
            </header>
            <nav className={styles.caseNav} aria-label="Secciones del caso">
                <a href="#denuncia">Denuncia y evidencias</a>
                <a href="#analisis-ia">Análisis IA</a>
                <a href="#defensa">Defensa</a>
                <a href="#gestion-expediente">Recepción y resolución</a>
                <a href="#actuaciones">Actuaciones</a>
            </nav>

            <div className={styles.reviewGrid}>
                <div className={styles.evidenceColumn}>
                    <section id="denuncia" className={styles.sectionCard} aria-labelledby="titulo-denuncia">
                        <div className={styles.sectionHeading}>
                            <div>
                                <span className={styles.eyebrow}>Hecho reportado</span>
                                <h2 id="titulo-denuncia">Denuncia y evidencias originales</h2>
                            </div>
                            <span className={styles.countBadge}>
                                {v_casoActual.denuncia.evidencias.length} archivos
                            </span>
                        </div>
                        <p className={styles.description}>{v_casoActual.denuncia.descripción}</p>
                        <EvidenciasCaso archivos={v_casoActual.denuncia.evidencias} />
                    </section>
                    <section id="defensa" className={styles.sectionCard} aria-labelledby="titulo-defensa">
                        <div className={styles.sectionHeading}>
                            <div>
                                <span className={styles.eyebrow}>Versión de la persona notificada</span>
                                <h2 id="titulo-defensa">Defensa presentada</h2>
                            </div>
                        </div>
                        {v_casoActual.defensa ? (
                            <>
                                <p className={styles.defenseAuthor}>{v_casoActual.defensa.nombreDeclarado}</p>
                                <p className={styles.description}>{v_casoActual.defensa.argumentos}</p>
                                <EvidenciasCaso archivos={v_casoActual.defensa.evidencias} />
                            </>
                        ) : (
                            <p className={styles.emptyState}>
                                No hay una defensa web registrada. La recepción de papelería física se
                                consulta en el expediente.
                            </p>
                        )}
                    </section>
                </div>
                <div className={styles.analysisColumn}>
                    <AnalisisEvidencias analisis={v_detalle?.caso.analisisEvidencias} />
                </div>
            </div>
            <section
                id="gestion-expediente"
                className={styles.workflowSection}
                aria-labelledby="titulo-gestion"
            >
                <header className={styles.workflowToolbar}>
                    <div>
                        <span className={styles.eyebrow}>Gestión del expediente</span>
                        <h2 id="titulo-gestion">Recepción y resolución</h2>
                    </div>
                    <Boton
                        type="button"
                        variant="outlined"
                        state={v_estaOcupado ? "disabled" : "default"}
                        onClick={() => void fn_actualizarEstado()}
                    >
                        {v_estaOcupado ? "Actualizando…" : "Actualizar estado"}
                    </Boton>
                </header>
                {v_aviso && (
                    <div className={styles.workflowNotice} role="alert">
                        {v_aviso}
                    </div>
                )}
                <div className={styles.workflowGrid}>
                    {v_detalle?.expediente && (
                        <section className={styles.juzgadoInfo} aria-label="Datos del juzgado">
                            <Titulo variant="mid">Juzgado receptor</Titulo>
                            <Texto variant="body">
                                {v_detalle.expediente.nombreJuzgado} · {v_detalle.expediente.codigoJuzgado}
                            </Texto>
                            <Texto variant="body">
                                <strong>Dirección:</strong>{" "}
                                {v_detalle.expediente.direccionJuzgado || "No registrada"}
                            </Texto>
                            <Texto variant="body">
                                <strong>Horario:</strong>{" "}
                                {v_detalle.expediente.horarioJuzgado || "No registrado"}
                            </Texto>
                            <Texto variant="body">
                                <strong>Referencia interna del expediente:</strong>{" "}
                                {v_detalle.expediente.numeroInterno || "Sin asignar"}
                            </Texto>
                            <Texto variant="caption">
                                Recepción:{" "}
                                {new Date(v_detalle.expediente.recibidaEn).toLocaleString("es-GT", {
                                    timeZone: "America/Guatemala",
                                })}{" "}
                                · Estado: {v_detalle.expediente.estado}
                            </Texto>
                        </section>
                    )}
                    {(v_puedeRecibir || v_puedeResolver) && !v_mostrarResolverDefensa ? (
                        <section
                            className={classNames(styles.sectionCard, styles.actions)}
                            aria-label="Acciones del expediente"
                        >
                            <div className={styles.sectionHeading}>
                                <div>
                                    <span className={styles.eyebrow}>Acción pendiente</span>
                                    <h2>
                                        {v_puedeRecibir
                                            ? "Recepción de papelería"
                                            : "Resolución del expediente"}
                                    </h2>
                                </div>
                            </div>
                            {v_puedeRecibir ? (
                                <>
                                    <p className={styles.sectionDescription}>
                                        Registra la entrega física de la papelería para abrir el expediente y
                                        continuar su revisión.
                                    </p>
                                    {v_estaCargandoSedes ? (
                                        <div role="status" className={styles.catalogNotice}>
                                            <h3>Cargando juzgados</h3>
                                            <p>Estamos comprobando dónde puedes registrar la recepción.</p>
                                        </div>
                                    ) : v_errorSedes ? (
                                        <div role="alert" className={styles.catalogNotice} data-state="error">
                                            <h3>No se pudo cargar el catálogo de juzgados</h3>
                                            <p>{v_errorSedes}</p>
                                            <Boton
                                                type="button"
                                                variant="outlined"
                                                onClick={() => fn_asignarCatalogoVersion((v) => v + 1)}
                                            >
                                                Reintentar juzgados
                                            </Boton>
                                        </div>
                                    ) : !v_sedes.length ? (
                                        <div
                                            role="status"
                                            className={styles.catalogNotice}
                                            data-state="empty"
                                        >
                                            <h3>La recepción está pendiente de configuración</h3>
                                            <p>
                                                No hay juzgados activos configurados. Solicita que se habilite
                                                un juzgado para registrar la recepción.
                                            </p>
                                            <p>
                                                Puedes continuar revisando las evidencias y el estado del
                                                caso.
                                            </p>
                                            <Boton
                                                type="button"
                                                variant="outlined"
                                                onClick={() => fn_asignarCatalogoVersion((v) => v + 1)}
                                            >
                                                Actualizar juzgados
                                            </Boton>
                                        </div>
                                    ) : (
                                        <form
                                            className={classNames(styles.resolveCaseForm, styles.receiptForm)}
                                            onSubmit={(event) => {
                                                event.preventDefault();
                                                if (!v_estaOcupado && v_sedeElegida)
                                                    fn_asignarMostrarModalConfirmarRecibo(true);
                                            }}
                                        >
                                            <CampoFormulario
                                                label="Juzgado receptor"
                                                htmlFor="juzgado"
                                                required
                                            >
                                                <Selector
                                                    id="juzgado"
                                                    options={v_sedes.map((s) => ({
                                                        value: s.codigo,
                                                        label: s.nombre,
                                                    }))}
                                                    placeholder="Selecciona un juzgado"
                                                    value={v_sede}
                                                    onChange={(event) => fn_asignarSede(event.target.value)}
                                                    disabled={v_estaOcupado || !!v_recepcionPendiente.current}
                                                    required
                                                />
                                            </CampoFormulario>
                                            <CampoFormulario
                                                label="Referencia interna del expediente (opcional)"
                                                htmlFor="numeroInterno"
                                            >
                                                <Entrada
                                                    id="numeroInterno"
                                                    aria-describedby="numeroInternoAyuda"
                                                    placeholder="Referencia asignada por el juzgado"
                                                    value={v_numeroInterno}
                                                    onChange={(event) =>
                                                        fn_asignarNumeroInterno(event.target.value)
                                                    }
                                                    maxLength={80}
                                                    disabled={v_estaOcupado || !!v_recepcionPendiente.current}
                                                />
                                                <p id="numeroInternoAyuda" className={styles.ayuda}>
                                                    Referencia del expediente físico. Puedes dejarla vacía si
                                                    aún no se ha asignado.
                                                </p>
                                            </CampoFormulario>
                                            {v_sedeElegida && (
                                                <dl
                                                    className={classNames(
                                                        styles.courtPreview,
                                                        styles.formWide,
                                                    )}
                                                >
                                                    <div>
                                                        <dt>Dirección</dt>
                                                        <dd>{v_sedeElegida.direccion || "No registrada"}</dd>
                                                    </div>
                                                    <div>
                                                        <dt>Horario de atención</dt>
                                                        <dd>{v_sedeElegida.horario || "No registrado"}</dd>
                                                    </div>
                                                </dl>
                                            )}
                                            <CampoFormulario
                                                className={styles.formWide}
                                                label="Observación (opcional)"
                                                htmlFor="observacion"
                                            >
                                                <AreaTexto
                                                    id="observacion"
                                                    value={v_observacion}
                                                    onChange={(event) =>
                                                        fn_asignarObservacion(event.target.value)
                                                    }
                                                    maxLength={2000}
                                                    disabled={v_estaOcupado || !!v_recepcionPendiente.current}
                                                />
                                            </CampoFormulario>
                                            <div className={classNames(styles.formFooter, styles.formWide)}>
                                                <p className={styles.ayuda}>
                                                    Revisa los datos. Se solicitará confirmación antes de
                                                    guardar.
                                                </p>
                                                <Boton
                                                    type="submit"
                                                    variant="contained"
                                                    state={
                                                        v_estaOcupado || !v_sedeElegida
                                                            ? "disabled"
                                                            : "default"
                                                    }
                                                >
                                                    Confirmar recepción de papelería
                                                </Boton>
                                            </div>
                                        </form>
                                    )}
                                </>
                            ) : v_puedeResolver ? (
                                <Boton
                                    variant="contained"
                                    state={v_estaOcupado ? "disabled" : "default"}
                                    onClick={() => fn_asignarMostrarResolverDefensa(true)}
                                >
                                    Resolver defensa
                                </Boton>
                            ) : (
                                <Texto variant="body">No hay acciones disponibles</Texto>
                            )}
                        </section>
                    ) : (
                        !v_mostrarResolverDefensa && (
                            <section
                                className={classNames(styles.sectionCard, styles.resolution)}
                                aria-label="Resolución del caso"
                            >
                                {v_casoActual.resolucion ? (
                                    <>
                                        <Titulo variant="mid">
                                            Resolución - {v_casoActual.resolucion?.id}
                                        </Titulo>
                                        <Texto variant="caption">{v_casoActual.resolucion?.fecha}</Texto>
                                        <Texto variant="body">{v_casoActual.resolucion?.comentario}</Texto>
                                        <Texto variant="caption">
                                            Plantilla: {v_casoActual.resolucion.plantilla} (borrador técnico)
                                        </Texto>
                                        {v_casoActual.resolucion.file ? (
                                            <Archivo
                                                id={v_casoActual.resolucion.file.id}
                                                name={v_casoActual.resolucion.file.name}
                                                onClick={() => {
                                                    void fn_descargarArchivoJuzgado(
                                                        "documentos",
                                                        v_casoActual.resolucion!.file!.id,
                                                        v_casoActual.resolucion!.file!.name,
                                                    ).catch(fn_obtenerFalloArchivo);
                                                }}
                                                download
                                            />
                                        ) : (
                                            <>
                                                <Texto variant="body">
                                                    El documento de resolución no está disponible.
                                                </Texto>
                                                {v_permisos.includes("VIVI_JUZGADO_RESOLVER") && (
                                                    <Boton
                                                        state={v_estaOcupado ? "disabled" : "default"}
                                                        onClick={() => {
                                                            void fn_ejecutar(
                                                                () =>
                                                                    fn_generarDocumentoJuzgado(
                                                                        v_casoActual.resolucion!.id,
                                                                    ),
                                                                undefined,
                                                                "documento",
                                                            );
                                                        }}
                                                    >
                                                        Reintentar PDF de resolución
                                                    </Boton>
                                                )}
                                            </>
                                        )}
                                    </>
                                ) : (
                                    <>
                                        <h2>
                                            {v_detalle?.expediente
                                                ? "Pendiente de resolución"
                                                : "Pendiente de recepción"}
                                        </h2>
                                        <p className={styles.sectionDescription}>
                                            {v_detalle?.expediente
                                                ? "El expediente está disponible para su revisión por la autoridad autorizada."
                                                : "La papelería aún no tiene una recepción registrada en un juzgado."}
                                        </p>
                                    </>
                                )}
                                {v_casoActual.multa && (
                                    <div className={styles.remissionContainer}>
                                        <Titulo variant="mid" className={styles.title}>
                                            Remisión
                                        </Titulo>
                                        <div className={styles.remissionData}>
                                            <div className={styles.remissionDataItem}>
                                                <Texto variant="body">
                                                    <strong>Ciudad</strong>
                                                </Texto>
                                                <Texto variant="body">{v_casoActual.multa.ciudad}</Texto>
                                            </div>
                                            <div className={styles.remissionDataItem}>
                                                <Texto variant="body">
                                                    <strong>Serie</strong>
                                                </Texto>
                                                <Texto variant="body">{v_casoActual.multa.serie}</Texto>
                                            </div>
                                            <div className={styles.remissionDataItem}>
                                                <Texto variant="body">
                                                    <strong>Número</strong>
                                                </Texto>
                                                <Texto variant="body">{v_casoActual.multa.numero}</Texto>
                                            </div>
                                            <div className={styles.remissionDataItem}>
                                                <Texto variant="body">
                                                    <strong>Placa</strong>
                                                </Texto>
                                                <Texto variant="body">{v_casoActual.multa.placa}</Texto>
                                            </div>
                                        </div>
                                        <Texto variant="body">
                                            El importe y la disponibilidad de pago se consultan en el sistema
                                            institucional.
                                        </Texto>
                                    </div>
                                )}
                            </section>
                        )
                    )}
                    {v_puedeResolver && (
                        <div className={classNames(styles.sectionCard, styles.resolveCaseForm)}>
                            <Titulo variant="mid">Registrar actuación</Titulo>
                            <Selector
                                options={[
                                    { value: "REVISION", label: "Revisión" },
                                    { value: "ENTREGA_DOCUMENTOS", label: "Entrega de documentos" },
                                    { value: "INCIDENCIA", label: "Incidencia" },
                                ]}
                                value={v_gestionTipo}
                                onChange={(e) => fn_asignarGestionTipo(e.target.value)}
                                disabled={v_estaOcupado || !!v_gestionPendiente.current}
                                aria-label="Tipo de actuación"
                            />
                            <AreaTexto
                                value={v_gestionNota}
                                onChange={(e) => fn_asignarGestionNota(e.target.value)}
                                maxLength={2000}
                                disabled={v_estaOcupado || !!v_gestionPendiente.current}
                                aria-label="Observación de la actuación"
                            />
                            <Boton onClick={fn_manejarGestion} state={v_estaOcupado ? "disabled" : "default"}>
                                Registrar actuación
                            </Boton>
                        </div>
                    )}
                    {v_mostrarResolverDefensa && v_puedeResolver && (
                        <section
                            className={classNames(styles.sectionCard, styles.resolutionEditor)}
                            aria-label="Resolver defensa"
                        >
                            <Titulo variant="large">Resolver</Titulo>
                            <div className={styles.resolveCaseForm}>
                                <PestanaBoton
                                    options={[
                                        { label: "Acogido", value: "acogido" },
                                        { label: "No acogido", value: "no_acogido" },
                                    ]}
                                    value={v_valorCasoResolucion}
                                    onChange={(value) => {
                                        if (!v_resolucionPendiente.current && !v_estaOcupado)
                                            fn_asignarValorCasoResolucion(value);
                                    }}
                                />
                                <CampoFormulario
                                    label="Fundamento"
                                    htmlFor="fundament"
                                    required
                                    className={styles.fundamentFormField}
                                >
                                    <AreaTexto
                                        id="fundament"
                                        value={v_fundamento}
                                        maxLength={12000}
                                        disabled={v_estaOcupado || !!v_resolucionPendiente.current}
                                        onInput={(e) => {
                                            const v_el = e.currentTarget;
                                            v_el.style.height = "auto";
                                            v_el.style.height = `${v_el.scrollHeight}px`;
                                        }}
                                        className={styles.fundamentTextArea}
                                        onChange={(e) => fn_asignarFundamento(e.target.value)}
                                    />
                                </CampoFormulario>
                                <Boton
                                    variant="contained"
                                    color="default"
                                    onClick={() => fn_asignarMostrarModalEnviarResolucion(true)}
                                    className={styles.executeButton}
                                    state={v_estaOcupado || v_estaEnviandoResolucion ? "disabled" : "default"}
                                >
                                    {v_estaEnviandoResolucion
                                        ? "Enviando resolución..."
                                        : "Enviar resolución"}
                                </Boton>
                            </div>
                        </section>
                    )}
                </div>
            </section>
            <section id="actuaciones" className={styles.sectionCard} aria-labelledby="titulo-actuaciones">
                <div className={styles.sectionHeading}>
                    <div>
                        <span className={styles.eyebrow}>Seguimiento del expediente</span>
                        <h2 id="titulo-actuaciones">Bitácora de actuaciones</h2>
                    </div>
                    <span className={styles.countBadge}>
                        {v_casoActual.logs.length === 1
                            ? "1 actuación"
                            : `${v_casoActual.logs.length} actuaciones`}
                    </span>
                </div>
                {!v_casoActual.logs.length ? (
                    <div className={styles.historyEmpty}>
                        <span aria-hidden="true" className={styles.historyEmptyIcon}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                                <circle cx="12" cy="12" r="8" />
                                <path d="M12 7v5l3 2" />
                            </svg>
                        </span>
                        <div>
                            <h3>Aún no hay actuaciones registradas</h3>
                            <p>
                                Las revisiones, entregas de documentos e incidencias aparecerán aquí cuando se
                                registren en el expediente.
                            </p>
                        </div>
                    </div>
                ) : (
                    <table className={styles.historyTable}>
                        <caption className={styles.srOnly}>Actuaciones registradas en el expediente</caption>
                        <thead>
                            <tr>
                                <th scope="col">Actuación</th>
                                <th scope="col">Fecha</th>
                                <th scope="col">Registrada por</th>
                                <th scope="col">Observación</th>
                            </tr>
                        </thead>
                        <tbody>
                            {v_casoActual.logs.map((log, index) => (
                                <tr key={index}>
                                    <td data-label="Actuación">
                                        <strong>{log.action.replaceAll("_", " ")}</strong>
                                    </td>
                                    <td data-label="Fecha">{log.date}</td>
                                    <td data-label="Registrada por">{log.userName}</td>
                                    <td data-label="Observación">{log.note}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </section>
            <ContenidoModal
                isOpen={v_mostrarModalConfirmarRecibo}
                onClose={() => fn_asignarMostrarModalConfirmarRecibo(false)}
                title="Confirmar recepción de denuncia"
                description={`Confirma la recepción física de la papelería del caso ${v_casoActual.caseNumber}, placa ${v_casoActual.placa}, en ${v_sedeElegida?.nombre || "el juzgado seleccionado"}.${v_numeroInterno.trim() ? ` Referencia interna: ${v_numeroInterno.trim()}.` : ""} Se abrirá el expediente para su revisión por la autoridad autorizada.`}
                variant="compact"
                onConfirm={() => fn_manejarConfirmacionRecibo()}
                confirmLabel="Confirmar"
            />

            <ContenidoModal
                isOpen={v_mostrarModalEnviarResolucion}
                onClose={() => fn_asignarMostrarModalEnviarResolucion(false)}
                title={
                    v_valorCasoResolucion === "acogido"
                        ? "Seguro que desea Acoger la defensa"
                        : "Seguro que desea No Acoger la defensa"
                }
                description={
                    v_valorCasoResolucion === "acogido"
                        ? `Esta acción hará que el denunciado sea exonerado de la denuncia.\n\nNota: El caso pasará a Archivado`
                        : `Esta acción hará que al denunciado se le coloque la Multa correspondiente.`
                }
                variant="compact"
                onConfirm={() => fn_manejarEnvioResolucion()}
                confirmLabel="Confirmar"
            />

            <ContenidoModal
                isOpen={!!v_errorEnvioResolucion}
                onClose={() => fn_asignarErrorEnvioResolucion(null)}
                title="Error al enviar la resolución"
                description={
                    v_errorEnvioResolucion?.message ??
                    "Ocurrió un error al enviar la resolución. Por favor, inténtelo nuevamente."
                }
                variant="compact"
                onConfirm={() => fn_manejarEnvioResolucion()}
                confirmLabel="Reintentar"
                cancelLabel="Cerrar"
            />
        </div>
    );
};

export default DetalleJUZ01;
