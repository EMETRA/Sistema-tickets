"use client";
import { useConsultaPlataforma } from "@/compartido/plataforma/consulta";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { VentanaEmergente } from "@/components/atoms/VentanaEmergente";
import { Boton } from "@/components/atoms/Boton";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import { useAccionesModulo } from "@/components/organisms/CompuertaAccesoModulo/CompuertaAccesoModulo";
import { fn_ejecutarComandoPlataforma, fn_consultarPlataforma } from "@/compartido/plataforma/cliente";
import {
    ESTADOS_RRHH,
    fn_obtenerFechaRrhh,
    fn_obtenerEntradaLocalRrhh,
    fn_obtenerIsoLocalRrhh,
    fn_obtenerVencimientoRrhh,
    type CampanaRrhh,
    type CampoRrhh,
    type ReporteRrhh,
    type RevisionRrhh,
    type SeleccionRrhh,
} from "@/features/rrhh/servicios/rrhh";
import { HistorialEntregaRrhh } from "./HistorialEntregaRrhh";
import { EnvioRrhh, fn_obtenerErrorRrhh } from "./EspacioPerfilRrhh";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import local from "./EspacioRrhh.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";
type Lista = { items: CampanaRrhh[]; offset: number; hayMas: boolean };
export function EspacioCampanasRrhh() {
    const { data: v_plataforma } = usePlataforma(),
        v_acciones = useAccionesModulo(),
        v_esAdministrador = Boolean(v_plataforma?.actor.admin);
    const [v_pagina, fn_asignarPagina] = useState(0),
        [v_estaCreando, fn_asignarEstaCreando] = useState(false),
        [v_seleccionado, fn_asignarSeleccionado] = useState(""),
        [v_errorAccion, fn_asignarErrorAccion] = useState(""),
        [v_mensaje, fn_asignarMensaje] = useState(""),
        [v_estaOcupado, fn_asignarEstaOcupado] = useState(false);
    const [v_nombre, fn_asignarNombre] = useState(""),
        [v_descripcion, fn_asignarDescripcion] = useState(""),
        [v_modo, fn_asignarModo] = useState("CON_REVISION"),
        [v_esAhora, fn_asignarEsAhora] = useState(true),
        [v_inicio, fn_asignarInicio] = useState(() => fn_obtenerEntradaLocalRrhh(new Date())),
        [v_fin, fn_asignarFin] = useState(() =>
            fn_obtenerEntradaLocalRrhh(fn_obtenerVencimientoRrhh(new Date(), "7")),
        ),
        [v_campos, fn_asignarCampos] = useState<Record<string, SeleccionRrhh>>({}),
        [v_filtro, fn_asignarFiltro] = useState("");
    const [v_paginaReporte, fn_asignarPaginaReporte] = useState(0),
        [v_estado, fn_asignarEstado] = useState(""),
        [v_detalle, fn_asignarDetalle] = useState<RevisionRrhh | null>(null),
        [v_decision, fn_asignarDecision] = useState("APROBAR"),
        [v_nota, fn_asignarNota] = useState("");
    const v_montado = useRef(true),
        v_generacionDetalle = useRef(0),
        v_enCurso = useRef(false);
    useEffect(() => {
        v_montado.current = true;
        // Al desmontar se invalidan las respuestas pendientes de cada consulta.
        const v_refDetalle = v_generacionDetalle;
        return () => {
            v_montado.current = false;
            v_refDetalle.current++;
        };
    }, []);
    // Catálogo de campos, campañas (por página) y reporte de la campaña elegida.
    const v_consultaOpciones = useConsultaPlataforma<{ campos: CampoRrhh[] }>("/hr/options");
    const v_consultaLista = useConsultaPlataforma<Lista>("/hr/campaigns?offset=" + v_pagina);
    const v_consultaReporte = useConsultaPlataforma<ReporteRrhh>(
        v_seleccionado
            ? "/hr/campaigns/" +
                  v_seleccionado +
                  "/report?offset=" +
                  v_paginaReporte +
                  (v_estado ? "&estado=" + encodeURIComponent(v_estado) : "")
            : null,
    );
    const v_opciones = v_consultaOpciones.data?.campos ?? [];
    const v_lista = v_consultaLista.data ?? null;
    const v_reporte = v_consultaReporte.data ?? null;
    const v_falloCarga = v_consultaOpciones.error || v_consultaLista.error || v_consultaReporte.error;
    const v_error = v_errorAccion || (v_falloCarga ? fn_obtenerErrorRrhh(v_falloCarga) : "");
    const fn_cargar = async () => {
        await Promise.all([v_consultaOpciones.refetch(), v_consultaLista.refetch()]);
    };
    const fn_cargarReporte = async () => {
        if (v_seleccionado) await v_consultaReporte.refetch();
    };
    async function fn_inspeccionar(userId: number) {
        const v_version = ++v_generacionDetalle.current;
        fn_asignarDetalle(null);
        fn_asignarErrorAccion("");
        try {
            const v_d = await fn_consultarPlataforma<RevisionRrhh>(
                "/hr/campaigns/" + v_seleccionado + "/users/" + userId,
            );
            if (v_version !== v_generacionDetalle.current || !v_montado.current) return;
            fn_asignarDetalle(v_d);
            fn_asignarNota("");
            fn_asignarDecision(v_d.estado === "CONTACTO" ? "FINALIZAR_CONTACTO" : "APROBAR");
        } catch (e) {
            if (v_version === v_generacionDetalle.current && v_montado.current)
                fn_asignarErrorAccion(fn_obtenerErrorRrhh(e));
        }
    }
    async function fn_realizar(action: () => Promise<void>) {
        if (v_enCurso.current) return;
        v_enCurso.current = true;
        fn_asignarEstaOcupado(true);
        fn_asignarErrorAccion("");
        fn_asignarMensaje("");
        try {
            await action();
        } catch (e) {
            if (v_montado.current) fn_asignarErrorAccion(fn_obtenerErrorRrhh(e));
        } finally {
            v_enCurso.current = false;
            if (v_montado.current) fn_asignarEstaOcupado(false);
        }
    }
    const v_publicacion = useRef<{ key: string; inicio: string } | null>(null);
    async function fn_crear(event: FormEvent) {
        event.preventDefault();
        await fn_realizar(async () => {
            // Mismas reglas de periodo que el API: el cierre va después de la apertura y de ahora.
            const v_cierra = Date.parse(fn_obtenerIsoLocalRrhh(v_fin));
            if (
                v_cierra <= (v_esAhora ? Date.now() : Date.parse(fn_obtenerIsoLocalRrhh(v_inicio))) ||
                v_cierra <= Date.now()
            )
                throw Error("El cierre debe ser posterior a la apertura y al momento actual.");
            const v_clave = JSON.stringify({
                name: v_nombre,
                description: v_descripcion,
                mode: v_modo,
                now: v_esAhora,
                start: v_esAhora ? null : v_inicio,
                end: v_fin,
                fields: v_campos,
            });
            if (!v_publicacion.current || v_publicacion.current.key !== v_clave)
                v_publicacion.current = {
                    key: v_clave,
                    inicio: v_esAhora ? new Date().toISOString() : fn_obtenerIsoLocalRrhh(v_inicio),
                };

            const v_r = await fn_ejecutarComandoPlataforma<{ id: string; convocados: number }>(
                "/hr/campaigns/create",
                "POST",
                {
                    data: {
                        nombre: v_nombre,
                        descripcion: v_descripcion,
                        modo: v_modo,
                        inicio: v_publicacion.current.inicio,
                        fin: fn_obtenerIsoLocalRrhh(v_fin),
                        campos: Object.values(v_campos),
                    },
                },
                v_esAdministrador,
                "Publicar campaña obligatoria de actualización de datos",
            );
            if (!v_montado.current) return;
            v_publicacion.current = null;
            fn_asignarEstaCreando(false);
            fn_asignarNombre("");
            fn_asignarDescripcion("");
            fn_asignarCampos({});
            fn_asignarSeleccionado(v_r.id);
            fn_asignarPaginaReporte(0);
            fn_asignarEstado("");
            fn_asignarMensaje(
                "Campaña publicada para " +
                    v_r.convocados +
                    " usuarios. La notificación se mostrará desde la apertura hasta que envíen su actualización.",
            );
            window.dispatchEvent(new Event("tickets-hr-updated"));
            await fn_cargar();
        });
    }
    async function fn_cerrar() {
        if (!v_reporte) return;
        await fn_realizar(async () => {
            await fn_ejecutarComandoPlataforma(
                "/hr/campaigns/" + v_seleccionado + "/close",
                "POST",
                { version: v_reporte.campana.version },
                v_esAdministrador,
                "Cerrar el periodo de actualización de datos",
            );
            if (!v_montado.current) return;
            fn_asignarMensaje("Campaña cerrada. Los envíos recibidos siguen disponibles para revisión.");
            window.dispatchEvent(new Event("tickets-hr-updated"));
            await Promise.all([fn_cargar(), fn_cargarReporte()]);
        });
    }
    async function fn_revisar(event: FormEvent) {
        event.preventDefault();
        if (!v_detalle) return;
        const v_idUsuario = v_detalle.usuarioId;
        await fn_realizar(async () => {
            await fn_ejecutarComandoPlataforma(
                "/hr/campaigns/" + v_seleccionado + "/users/" + v_idUsuario + "/review",
                "POST",
                { version: v_detalle.version, decision: v_decision, observacion: v_nota },
                v_esAdministrador,
                v_decision === "DEVOLVER"
                    ? "Devolver actualización para correcciones"
                    : v_decision === "FINALIZAR_CONTACTO"
                      ? "Registrar atención y finalizar revisión"
                      : "Revisar y aplicar datos del empleado",
            );
            if (!v_montado.current) return;
            fn_asignarMensaje("Revisión registrada.");
            window.dispatchEvent(new Event("tickets-hr-updated"));
            await Promise.all([fn_cargarReporte(), fn_inspeccionar(v_idUsuario)]);
        });
    }
    const v_elegido = Object.keys(v_campos).length;
    return (
        <div className={styles.page}>
            <div className={styles.toolbar}>
                <div>
                    <h2>Campañas de actualización de datos</h2>
                    <p className={styles.muted}>
                        Define el periodo y los campos; revisa el avance de todos los usuarios convocados.
                    </p>
                </div>
                <div className={styles.actions}>
                    <Boton
                        variant="outlined"
                        state={v_estaOcupado ? "disabled" : "default"}
                        onClick={() => void fn_cargar()}
                    >
                        Actualizar campañas
                    </Boton>
                    {v_acciones.INSERTAR && (
                        <Boton
                            state={v_estaOcupado ? "disabled" : "default"}
                            onClick={() => fn_asignarEstaCreando(true)}
                        >
                            Nueva campaña
                        </Boton>
                    )}
                </div>
            </div>
            {v_error && !v_estaCreando && (
                <div role="alert" className={styles.error}>
                    {v_error}
                    <p>
                        Conservamos los datos del formulario. Consulta el estado del registro antes de repetir
                        una operación.
                    </p>
                    <Boton
                        variant="outlined"
                        state={v_estaOcupado ? "disabled" : "default"}
                        onClick={() => void (v_seleccionado ? fn_cargarReporte() : fn_cargar())}
                    >
                        Reintentar consulta
                    </Boton>
                </div>
            )}
            {v_mensaje && (
                <p role="status" className={local.success}>
                    {v_mensaje}
                </p>
            )}
            <VentanaEmergente
                isOpen={v_estaCreando}
                onClose={() => {
                    if (!v_estaOcupado) fn_asignarEstaCreando(false);
                }}
                ariaLabel="Configurar campaña"
                className={local.campaignDialog}
            >
                <section className={styles.dialogBody}>
                    <div className={styles.toolbar}>
                        <h3>Nueva campaña obligatoria</h3>
                        <Boton
                            variant="outlined"
                            state={v_estaOcupado ? "disabled" : "default"}
                            onClick={() => fn_asignarEstaCreando(false)}
                        >
                            Cerrar
                        </Boton>
                    </div>
                    {v_error && (
                        <p role="alert" className={styles.error}>
                            {v_error}
                        </p>
                    )}
                    <form onSubmit={fn_crear}>
                        <fieldset disabled={v_estaOcupado} className={local.fieldset}>
                            <div className={local.formGrid}>
                                <div className={styles.field}>
                                    <label htmlFor="hr-c-name">Nombre de campaña *</label>
                                    <input
                                        id="hr-c-name"
                                        className={styles.control}
                                        required
                                        maxLength={150}
                                        value={v_nombre}
                                        onChange={(e) => fn_asignarNombre(e.target.value)}
                                    />
                                </div>
                                <div className={styles.field}>
                                    <label htmlFor="hr-c-mode">Aplicación de los campos editables</label>
                                    <select
                                        id="hr-c-mode"
                                        className={styles.control}
                                        value={v_modo}
                                        onChange={(e) => fn_asignarModo(e.target.value)}
                                    >
                                        <option value="CON_REVISION">RRHH aprueba antes de aplicar</option>
                                        <option value="AL_ENVIAR">Aplicar cuando el usuario envíe</option>
                                    </select>
                                </div>
                                <div className={styles.field}>
                                    <label htmlFor="hr-c-description">
                                        Instrucciones para los usuarios *
                                    </label>
                                    <textarea
                                        id="hr-c-description"
                                        className={styles.control}
                                        required
                                        maxLength={2000}
                                        value={v_descripcion}
                                        onChange={(e) => fn_asignarDescripcion(e.target.value)}
                                    />
                                </div>
                                <div className={styles.field}>
                                    <label>
                                        <input
                                            type="checkbox"
                                            checked={v_esAhora}
                                            onChange={(e) => fn_asignarEsAhora(e.target.checked)}
                                        />{" "}
                                        Activar al publicar
                                    </label>
                                    <label htmlFor="hr-c-start">Fecha y hora de apertura</label>
                                    <input
                                        id="hr-c-start"
                                        className={styles.control}
                                        type="datetime-local"
                                        disabled={v_esAhora}
                                        required={!v_esAhora}
                                        value={v_inicio}
                                        onChange={(e) => fn_asignarInicio(e.target.value)}
                                    />
                                    <span className={styles.muted}>
                                        Hora de Guatemala. Desmarca para programar una apertura futura.
                                    </span>
                                </div>
                                <div className={styles.field}>
                                    <label htmlFor="hr-c-end">Fecha y hora de cierre *</label>
                                    <input
                                        id="hr-c-end"
                                        className={styles.control}
                                        type="datetime-local"
                                        required
                                        value={v_fin}
                                        onChange={(e) => fn_asignarFin(e.target.value)}
                                    />
                                    <span className={styles.muted}>
                                        No se aceptan envíos a partir de esta fecha y hora.
                                    </span>
                                </div>
                                <div className={styles.field}>
                                    <span>Plazos habituales</span>
                                    <div className={styles.actions}>
                                        {[
                                            ["1", "1 día"],
                                            ["3", "3 días"],
                                            ["7", "1 semana"],
                                            ["mes", "1 mes"],
                                        ].map(([period, label]) => (
                                            <Boton
                                                key={period}
                                                variant="outlined"
                                                type="button"
                                                onClick={() => {
                                                    try {
                                                        fn_asignarFin(
                                                            fn_obtenerEntradaLocalRrhh(
                                                                fn_obtenerVencimientoRrhh(
                                                                    v_esAhora
                                                                        ? new Date()
                                                                        : new Date(
                                                                              fn_obtenerIsoLocalRrhh(
                                                                                  v_inicio,
                                                                              ),
                                                                          ),
                                                                    period,
                                                                ),
                                                            ),
                                                        );
                                                    } catch (e) {
                                                        fn_asignarErrorAccion(fn_obtenerErrorRrhh(e));
                                                    }
                                                }}
                                            >
                                                {label}
                                            </Boton>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <h3>Campos solicitados · {v_elegido} / 50</h3>
                            <p className={styles.muted}>
                                Solo los campos seleccionados aparecen en la campaña. «Solo confirmar» exige
                                confirmar el dato o solicitar corrección con una observación. Los datos
                                laborales protegidos solo admiten confirmación.
                            </p>
                            <div className={styles.field}>
                                <label htmlFor="hr-c-filter">Buscar campo</label>
                                <input
                                    id="hr-c-filter"
                                    className={styles.control}
                                    value={v_filtro}
                                    onChange={(e) => fn_asignarFiltro(e.target.value)}
                                />
                            </div>
                            <div className={local.fieldPicker}>
                                <table className={styles.table}>
                                    <thead>
                                        <tr>
                                            <th>Solicitar</th>
                                            <th>Dato</th>
                                            <th>Respuesta esperada</th>
                                            <th>Requerir valor</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {v_opciones
                                            .filter(
                                                (f) =>
                                                    f.tipo !== "archivo" &&
                                                    (f.etiqueta + " " + f.codigo)
                                                        .toLowerCase()
                                                        .includes(v_filtro.toLowerCase()),
                                            )
                                            .map((f) => (
                                                <tr key={f.codigo}>
                                                    <td>
                                                        <input
                                                            type="checkbox"
                                                            aria-label={"Solicitar " + f.etiqueta}
                                                            checked={Boolean(v_campos[f.codigo])}
                                                            disabled={!v_campos[f.codigo] && v_elegido >= 50}
                                                            onChange={(e) =>
                                                                fn_asignarCampos((prior) => {
                                                                    const v_siguiente = {
                                                                        ...prior,
                                                                    };
                                                                    if (e.target.checked)
                                                                        v_siguiente[f.codigo] = {
                                                                            codigo: f.codigo,
                                                                            modo:
                                                                                f.tipo === "coleccion"
                                                                                    ? "EDITAR"
                                                                                    : "CONFIRMAR",
                                                                            obligatorio: true,
                                                                        };
                                                                    else delete v_siguiente[f.codigo];
                                                                    return v_siguiente;
                                                                })
                                                            }
                                                        />
                                                    </td>
                                                    <th scope="row">
                                                        {f.etiqueta}
                                                        <small className={styles.muted}> · {f.codigo}</small>
                                                    </th>
                                                    <td>
                                                        <select
                                                            className={styles.control}
                                                            aria-label={"Modo de " + f.etiqueta}
                                                            disabled={!v_campos[f.codigo]}
                                                            value={v_campos[f.codigo]?.modo || "CONFIRMAR"}
                                                            onChange={(e) =>
                                                                fn_asignarCampos((prior) => ({
                                                                    ...prior,
                                                                    [f.codigo]: {
                                                                        ...prior[f.codigo],
                                                                        modo: e.target
                                                                            .value as SeleccionRrhh["modo"],
                                                                    },
                                                                }))
                                                            }
                                                        >
                                                            <option value="CONFIRMAR">Solo confirmar</option>
                                                            {f.editable && (
                                                                <option value="EDITAR">
                                                                    Permitir edición
                                                                </option>
                                                            )}
                                                        </select>
                                                    </td>
                                                    <td>
                                                        <input
                                                            aria-label={"Requerir " + f.etiqueta}
                                                            type="checkbox"
                                                            disabled={
                                                                !v_campos[f.codigo] ||
                                                                v_campos[f.codigo]?.modo === "CONFIRMAR"
                                                            }
                                                            checked={Boolean(v_campos[f.codigo]?.obligatorio)}
                                                            onChange={(e) =>
                                                                fn_asignarCampos((prior) => ({
                                                                    ...prior,
                                                                    [f.codigo]: {
                                                                        ...prior[f.codigo],
                                                                        obligatorio: e.target.checked,
                                                                    },
                                                                }))
                                                            }
                                                        />
                                                    </td>
                                                </tr>
                                            ))}
                                    </tbody>
                                </table>
                            </div>
                            <p className={styles.muted}>
                                Se convocará a las cuentas habilitadas de la empresa 97 que existan al
                                publicar. El grupo y los campos quedarán fijados para conservar el significado
                                del reporte.
                            </p>
                            <Boton
                                type="submit"
                                state={v_estaOcupado ? "loading" : !v_elegido ? "disabled" : "default"}
                            >
                                Publicar y notificar campaña
                            </Boton>
                        </fieldset>
                    </form>
                </section>
            </VentanaEmergente>
            <section className={styles.card} aria-label="Campañas publicadas">
                <h3>Campañas publicadas</h3>
                {!v_lista && !v_error && <Esqueleto variant="table" rows={4} label="Consultando campañas…" />}
                {v_lista && !v_lista.items.length && <p>Aún no se han publicado campañas.</p>}
                {v_lista?.items.map((c) => (
                    <article className={local.campaign} key={c.id}>
                        <div>
                            <h3>{c.nombre}</h3>
                            <p>
                                {c.ventana === "ABIERTA"
                                    ? "Abierta"
                                    : c.ventana === "PROGRAMADA"
                                      ? "Programada"
                                      : "Cerrada"}{" "}
                                · {fn_obtenerFechaRrhh(c.inicio)} — {fn_obtenerFechaRrhh(c.fin)}
                            </p>
                            <p>
                                {c.modo === "AL_ENVIAR" ? "Aplicación al enviar" : "Con aprobación de RRHH"}
                            </p>
                        </div>
                        <Boton
                            variant="outlined"
                            state={v_estaOcupado ? "disabled" : "default"}
                            onClick={() => {
                                fn_asignarSeleccionado(c.id);
                                fn_asignarPaginaReporte(0);
                                fn_asignarEstado("");
                                fn_asignarDetalle(null);
                            }}
                        >
                            Ver avance y revisiones
                        </Boton>
                    </article>
                ))}
                <div className={styles.actions}>
                    <Boton
                        variant="outlined"
                        state={v_pagina === 0 || v_estaOcupado ? "disabled" : "default"}
                        onClick={() => fn_asignarPagina((v) => Math.max(0, v - 50))}
                    >
                        Campañas anteriores
                    </Boton>
                    <Boton
                        variant="outlined"
                        state={!v_lista?.hayMas || v_estaOcupado ? "disabled" : "default"}
                        onClick={() => fn_asignarPagina((v) => v + 50)}
                    >
                        Más campañas
                    </Boton>
                </div>
            </section>
            {v_reporte && (
                <section className={styles.card} aria-label="Avance de campaña">
                    <div className={styles.toolbar}>
                        <div>
                            <h3>{v_reporte.campana.nombre} · Avance</h3>
                            <p>
                                {v_reporte.resumen.enviadas} de {v_reporte.resumen.total} usuarios convocados
                                enviaron su actualización ({v_reporte.resumen.porcentaje}%).
                            </p>
                        </div>
                        <div className={styles.actions}>
                            <Boton
                                variant="outlined"
                                state={v_estaOcupado ? "disabled" : "default"}
                                onClick={() => void fn_cargarReporte()}
                            >
                                Actualizar reporte
                            </Boton>
                            {v_acciones.INSERTAR && v_reporte.campana.ventana !== "CERRADA" && (
                                <Boton
                                    variant="outlined"
                                    state={v_estaOcupado ? "disabled" : "default"}
                                    onClick={() => void fn_cerrar()}
                                >
                                    Cerrar campaña anticipadamente
                                </Boton>
                            )}
                        </div>
                    </div>
                    <progress
                        className={local.progress}
                        value={v_reporte.resumen.porcentaje}
                        max={100}
                        aria-label="Porcentaje de actualizaciones enviadas"
                    />
                    <div className={local.stats}>
                        {[
                            ["Pendientes de envío", v_reporte.resumen.pendientes],
                            ["Aplicadas o confirmadas", v_reporte.resumen.aplicadas],
                            ["Revisadas por RRHH", v_reporte.resumen.revisadas],
                            ["Requieren contacto", v_reporte.resumen.contacto],
                        ].map(([label, value]) => (
                            <div key={label}>
                                <span>{label}</span>
                                <strong>{value}</strong>
                            </div>
                        ))}
                    </div>
                    <p className={styles.muted}>
                        El 100% corresponde al grupo convocado al publicar. «Enviadas» excluye las devueltas
                        para corrección; «Aplicadas» y «Revisadas» muestran pasos diferentes.
                    </p>
                    <div className={styles.field}>
                        <label htmlFor="hr-report-state">Filtrar usuarios por estado</label>
                        <select
                            id="hr-report-state"
                            className={styles.control}
                            value={v_estado}
                            disabled={v_estaOcupado}
                            onChange={(e) => {
                                fn_asignarEstado(e.target.value);
                                fn_asignarPaginaReporte(0);
                                fn_asignarDetalle(null);
                            }}
                        >
                            <option value="">Todos los estados</option>
                            {Object.entries(ESTADOS_RRHH).map(([value, label]) => (
                                <option value={value} key={value}>
                                    {label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className={styles.tableRegion}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Usuario</th>
                                    <th>Código empleado</th>
                                    <th>Estado</th>
                                    <th>Enviado</th>
                                    <th>Acción</th>
                                </tr>
                            </thead>
                            <tbody>
                                {v_reporte.items.map((r) => (
                                    <tr key={r.usuarioId}>
                                        <td>{r.nombre || "Usuario " + r.usuarioId}</td>
                                        <td>{r.empleado ?? "Vínculo pendiente"}</td>
                                        <td>{ESTADOS_RRHH[r.estado]}</td>
                                        <td>{fn_obtenerFechaRrhh(r.enviadoEn)}</td>
                                        <td>
                                            <Boton
                                                variant="text"
                                                state={v_estaOcupado ? "disabled" : "default"}
                                                onClick={() => void fn_inspeccionar(r.usuarioId)}
                                            >
                                                Ver actualización
                                            </Boton>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {!v_reporte.items.length && <p>No hay usuarios para el filtro aplicado.</p>}
                    </div>
                    <div className={styles.actions}>
                        <Boton
                            variant="outlined"
                            state={v_estaOcupado || v_paginaReporte === 0 ? "disabled" : "default"}
                            onClick={() => {
                                fn_asignarDetalle(null);
                                fn_asignarPaginaReporte((v) => Math.max(0, v - 50));
                            }}
                        >
                            Anterior
                        </Boton>
                        <Boton
                            variant="outlined"
                            state={v_estaOcupado || !v_reporte.hayMas ? "disabled" : "default"}
                            onClick={() => {
                                fn_asignarDetalle(null);
                                fn_asignarPaginaReporte((v) => v + 50);
                            }}
                        >
                            Siguiente
                        </Boton>
                    </div>
                </section>
            )}
            {v_detalle && (
                <section className={styles.card} aria-label="Revisar actualización">
                    <div className={styles.toolbar}>
                        <h3>Actualización de {v_detalle.nombre}</h3>
                        <Boton
                            variant="outlined"
                            state={v_estaOcupado ? "disabled" : "default"}
                            onClick={() => fn_asignarDetalle(null)}
                        >
                            Cerrar revisión
                        </Boton>
                    </div>
                    <p>
                        Contacto registrado: {v_detalle.contacto?.telefono || "Teléfono no disponible"} ·{" "}
                        {v_detalle.contacto?.correo || "Correo no disponible"}
                    </p>
                    <EnvioRrhh data={v_detalle} />
                    {v_detalle.entrega && v_detalle.entrega.revision > 1 && (
                        <HistorialEntregaRrhh
                            key={v_seleccionado + v_detalle.usuarioId}
                            campaign={v_detalle.campana}
                            userId={v_detalle.usuarioId}
                        />
                    )}
                    {v_detalle.entrega &&
                        v_acciones.EDITAR &&
                        ["ENVIADA", "APLICADA", "CONTACTO"].includes(v_detalle.estado) && (
                            <form onSubmit={fn_revisar}>
                                <fieldset disabled={v_estaOcupado} className={local.fieldset}>
                                    <legend>Registrar revisión de RRHH</legend>
                                    <div className={local.formGrid}>
                                        <div className={styles.field}>
                                            <label htmlFor="hr-decision">Decisión</label>
                                            <select
                                                id="hr-decision"
                                                className={styles.control}
                                                value={v_decision}
                                                onChange={(e) => fn_asignarDecision(e.target.value)}
                                            >
                                                {v_detalle.estado === "CONTACTO" ? (
                                                    <option value="FINALIZAR_CONTACTO">
                                                        Finalizar atención de los datos observados
                                                    </option>
                                                ) : (
                                                    <>
                                                        <option value="APROBAR">
                                                            {v_detalle.estado === "APLICADA"
                                                                ? "Marcar como revisada"
                                                                : "Aprobar y aplicar campos editables"}
                                                        </option>
                                                        <option value="SOLICITAR_CONTACTO">
                                                            Solicitar atención de RRHH sin aplicar cambios
                                                        </option>
                                                        {v_detalle.campana.ventana === "ABIERTA" &&
                                                            v_detalle.estado === "ENVIADA" && (
                                                                <option value="DEVOLVER">
                                                                    Devolver para correcciones
                                                                </option>
                                                            )}
                                                    </>
                                                )}
                                            </select>
                                        </div>
                                        <div className={styles.field}>
                                            <label htmlFor="hr-review-note">
                                                Observación de RRHH (visible para el usuario) *
                                            </label>
                                            <textarea
                                                id="hr-review-note"
                                                className={styles.control}
                                                required
                                                maxLength={2000}
                                                value={v_nota}
                                                onChange={(e) => fn_asignarNota(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    {v_detalle.estado === "CONTACTO" && (
                                        <p>
                                            Contacta con el empleado y atiende los datos de solo confirmación
                                            en el sistema oficial de RRHH. Registra aquí cómo se resolvió
                                            antes de finalizar la atención.
                                        </p>
                                    )}
                                    <Boton type="submit" state={v_estaOcupado ? "loading" : "default"}>
                                        Registrar revisión
                                    </Boton>
                                </fieldset>
                            </form>
                        )}
                </section>
            )}
        </div>
    );
}
