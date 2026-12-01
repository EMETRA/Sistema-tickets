"use client";
import { useConsultaPlataforma } from "@/compartido/plataforma/consulta";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, useMemo } from "react";
import { Boton } from "@/components/atoms/Boton";
import { CatalogoInventario } from "@/features/registros/componentes/EspacioRecurso/SelectorInventario";
import { useAlmacenAutenticacion } from "@/compartido/estado/useAlmacenAutenticacion";
import { fn_ejecutarComandoPlataforma, ErrorPlataforma } from "@/compartido/plataforma/cliente";
import {
    ESTADOS_RRHH,
    fn_obtenerFechaRrhh,
    fn_obtenerBorradorRrhh,
    type RespuestaRrhh,
    type PropioRrhh,
    type PerfilRrhh,
    type RevisionRrhh,
} from "@/features/rrhh/servicios/rrhh";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import local from "./EspacioRrhh.module.scss";
import { VistaColeccionRrhh, EditorColeccionRrhh } from "./ColeccionesRrhh";
import { COLECCIONES_RRHH } from "@/features/rrhh/servicios/rrhhAmpliado";
import { Esqueleto } from "@/components/atoms/Esqueleto";
export const fn_obtenerErrorRrhh = (e: unknown) =>
    (e instanceof Error ? e.message : "No se pudo completar la operación.") +
    (e instanceof ErrorPlataforma && e.reference ? " Referencia: " + e.reference : "");
export function EnvioRrhh({ data }: { data: Pick<RevisionRrhh, "campana" | "entrega" | "estado"> }) {
    const v_entrega = data.entrega;
    if (!v_entrega) return <p>No se ha enviado una actualización.</p>;
    return (
        <div>
            <p>
                <strong>{ESTADOS_RRHH[data.estado]}</strong> · Envío {v_entrega.revision} ·{" "}
                {fn_obtenerFechaRrhh(v_entrega.enviadoEn)}
            </p>
            <p>
                {v_entrega.aplicadoEn
                    ? "Datos editables aplicados: " + fn_obtenerFechaRrhh(v_entrega.aplicadoEn)
                    : data.estado === "ANTERIOR"
                      ? "Esta versión no aplicó cambios al registro oficial."
                      : "Los cambios editables están pendientes de aplicación."}
            </p>
            <div className={styles.tableRegion}>
                <table className={styles.table}>
                    <caption>Datos enviados para esta campaña</caption>
                    <thead>
                        <tr>
                            <th>Campo</th>
                            <th>Registrado al enviar</th>
                            <th>Respuesta</th>
                            <th>Observación</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.campana.campos.map((f) => {
                            const v_a = v_entrega.respuestas[f.codigo];
                            return (
                                <tr key={f.codigo}>
                                    <th scope="row">
                                        {COLECCIONES_RRHH[f.codigo]?.label || f.codigo.replace(/_/g, " ")}
                                    </th>
                                    <td>
                                        <VistaColeccionRrhh
                                            code={f.codigo}
                                            value={v_entrega.original[f.codigo]}
                                        />
                                    </td>
                                    <td>
                                        {f.modo === "CONFIRMAR" ? (
                                            v_a?.confirmacion === "CORREGIR" ? (
                                                "Solicita corrección"
                                            ) : (
                                                "Confirma correcto"
                                            )
                                        ) : (
                                            <VistaColeccionRrhh code={f.codigo} value={v_a?.valor} />
                                        )}
                                    </td>
                                    <td>{v_a?.observacion || "—"}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            {v_entrega.observacion && (
                <p>
                    <strong>Observación general: </strong>
                    {v_entrega.observacion}
                </p>
            )}
            {v_entrega.revisiones.map((r, i) => (
                <div className={local.reviewNote} key={i}>
                    <strong>
                        {r.actor} · {fn_obtenerFechaRrhh(r.fecha)}
                    </strong>
                    <p>{r.observacion}</p>
                </div>
            ))}
        </div>
    );
}
function FormularioActualizacionRrhh({ id, onSent }: { id: string; onSent: () => void }) {
    // Solo lo que la persona cambió; el borrador completo se arma con los datos oficiales (hrDraft).
    // Las confirmaciones («Correcto» / «Corregir») valen para la versión cargada: si la campaña se
    // vuelve a consultar, se piden de nuevo (como hacía hrDraft al recargar) y se conservan los valores.
    const [v_ediciones, fn_asignarEdiciones] = useState<Record<string, RespuestaRrhh>>({}),
        [v_confirmaciones, fn_asignarConfirmaciones] = useState<{
            at: number;
            values: Record<string, RespuestaRrhh["confirmacion"]>;
        }>({ at: 0, values: {} }),
        [v_nota, fn_asignarNota] = useState(""),
        [v_errorAccion, fn_asignarErrorAccion] = useState(""),
        [v_mensaje, fn_asignarMensaje] = useState(""),
        [v_estaOcupado, fn_asignarEstaOcupado] = useState(false);
    const v_activo = useRef(true),
        v_enCurso = useRef(false);
    const v_campana = useConsultaPlataforma<PropioRrhh>("/hr/me/campaigns/" + encodeURIComponent(id));
    const v_datos = v_campana.data ?? null;
    const v_cargadoEn = v_campana.dataUpdatedAt;
    const v_respuestas = useMemo(() => {
        if (!v_datos) return {};
        const v_borrador = fn_obtenerBorradorRrhh(v_datos, v_ediciones);
        if (v_confirmaciones.at !== v_cargadoEn) return v_borrador;
        for (const [v_codigo, v_confirmacion] of Object.entries(v_confirmaciones.values))
            if (v_borrador[v_codigo] && v_confirmacion)
                v_borrador[v_codigo] = { ...v_borrador[v_codigo], confirmacion: v_confirmacion };
        return v_borrador;
    }, [v_datos, v_ediciones, v_confirmaciones, v_cargadoEn]);
    const v_error = v_errorAccion || (v_campana.error ? fn_obtenerErrorRrhh(v_campana.error) : "");
    const fn_cargar = async () => {
        fn_asignarErrorAccion("");
        await v_campana.refetch();
    };
    useEffect(() => {
        v_activo.current = true;
        return () => {
            v_activo.current = false;
        };
    }, []);
    async function fn_enviar(event: FormEvent) {
        event.preventDefault();
        if (!v_datos || v_enCurso.current) return;
        v_enCurso.current = true;
        fn_asignarEstaOcupado(true);
        fn_asignarErrorAccion("");
        fn_asignarMensaje("");
        try {
            await fn_ejecutarComandoPlataforma(
                "/hr/me/campaigns/" + id + "/submit",
                "POST",
                {
                    version: v_datos.version,
                    huella: v_datos.perfil.huella,
                    respuestas: v_respuestas,
                    observacion: v_nota,
                },
                false,
                "Enviar mi actualización de datos",
            );
            if (!v_activo.current) return;
            fn_asignarMensaje(
                v_datos.campana.modo === "AL_ENVIAR"
                    ? "Actualización registrada. Los campos editables se aplicaron; las solicitudes de corrección se enviaron a RRHH."
                    : "Actualización enviada. RRHH revisará los cambios antes de aplicarlos.",
            );
            onSent();
            window.dispatchEvent(new Event("tickets-hr-updated"));
            await fn_cargar();
        } catch (e) {
            if (v_activo.current) fn_asignarErrorAccion(fn_obtenerErrorRrhh(e));
        } finally {
            v_enCurso.current = false;
            if (v_activo.current) fn_asignarEstaOcupado(false);
        }
    }
    const v_estaAbierto = Boolean(
            v_datos?.campana.ventana === "ABIERTA" && Date.parse(v_datos.campana.fin) > Date.now(),
        ),
        v_esEditable =
            v_estaAbierto &&
            Boolean(v_datos?.perfil.vinculado) &&
            ["PENDIENTE", "DEVUELTA"].includes(v_datos?.estado || "");
    function fn_responder(code: string, value: RespuestaRrhh) {
        const { confirmacion: v_confirmacion, ...v_resto } = value;
        if (v_confirmacion)
            fn_asignarConfirmaciones((prior) => ({
                at: v_cargadoEn,
                values: { ...(prior.at === v_cargadoEn ? prior.values : {}), [code]: v_confirmacion },
            }));
        fn_asignarEdiciones((prior) => ({
            ...prior,
            [code]: { ...v_respuestas[code], ...prior[code], ...v_resto },
        }));
    }
    return (
        <section className={styles.card} aria-label="Actualizar mis datos">
            <div className={styles.toolbar}>
                <h2>{v_datos?.campana.nombre || "Actualización de datos"}</h2>
                <Link href="/mi-perfil">Volver a mis datos</Link>
            </div>
            {v_error && (
                <div role="alert" className={styles.error}>
                    {v_error}
                    <p>
                        Conservamos lo que has escrito. Al recargar los datos tendrás que confirmar otra vez
                        los campos de solo confirmación.
                    </p>
                    <Boton
                        variant="outlined"
                        state={v_estaOcupado ? "disabled" : "default"}
                        onClick={() => void fn_cargar()}
                    >
                        Recargar datos oficiales
                    </Boton>
                </div>
            )}
            {v_mensaje && (
                <p role="status" className={local.success}>
                    {v_mensaje}
                </p>
            )}
            {!v_datos && !v_error && <Esqueleto variant="detail" label="Cargando la campaña…" />}
            {v_datos && (
                <>
                    <p>{v_datos.campana.descripcion}</p>
                    <p>
                        <strong>
                            {v_datos.campana.ventana === "CERRADA"
                                ? "Campaña cerrada"
                                : v_datos.campana.ventana === "PROGRAMADA"
                                  ? "Aún no inicia"
                                  : "Actualización obligatoria"}
                        </strong>{" "}
                        · Del {fn_obtenerFechaRrhh(v_datos.campana.inicio)} al{" "}
                        {fn_obtenerFechaRrhh(v_datos.campana.fin)}
                    </p>
                    <p>
                        {v_datos.campana.modo === "AL_ENVIAR"
                            ? "Los campos editables se aplicarán al registro oficial cuando envíes."
                            : "Los cambios quedarán pendientes de aprobación de RRHH."}{" "}
                        Los datos de solo confirmación no se modifican desde este formulario.
                    </p>
                    {!v_datos.perfil.vinculado && (
                        <p role="alert" className={styles.error}>
                            {v_datos.perfil.mensaje}
                        </p>
                    )}
                    {v_datos.estado === "DEVUELTA" && v_datos.entrega?.revisiones.at(-1) && (
                        <p className={styles.error}>
                            RRHH solicita correcciones: {v_datos.entrega.revisiones.at(-1)?.observacion}
                        </p>
                    )}
                    {v_esEditable ? (
                        <form onSubmit={fn_enviar}>
                            <fieldset disabled={v_estaOcupado} className={local.fieldset}>
                                <legend>Revisa los campos solicitados por RRHH</legend>
                                {v_datos.campana.campos.map((selection) => {
                                    const v_campo = v_datos.perfil.campos.find(
                                        (f) => f.codigo === selection.codigo,
                                    );
                                    if (!v_campo)
                                        return (
                                            <p role="alert" key={selection.codigo}>
                                                El campo {selection.codigo} no está disponible. Contacta con
                                                RRHH.
                                            </p>
                                        );
                                    const v_valor = v_respuestas[v_campo.codigo] || {};
                                    return (
                                        <div className={local.question} key={v_campo.codigo}>
                                            <label htmlFor={"hr-" + v_campo.codigo}>
                                                <strong>{v_campo.etiqueta}</strong>
                                                {selection.obligatorio ? " *" : ""}
                                            </label>
                                            <div className={styles.muted}>
                                                En RRHH:{" "}
                                                <VistaColeccionRrhh
                                                    code={v_campo.codigo}
                                                    value={v_datos.perfil.datos[v_campo.codigo]}
                                                />
                                            </div>
                                            {selection.modo === "EDITAR" && v_campo.tipo === "coleccion" ? (
                                                <EditorColeccionRrhh
                                                    code={v_campo.codigo}
                                                    value={v_valor.valor}
                                                    disabled={v_estaOcupado || !v_esEditable}
                                                    onChange={(valor) =>
                                                        fn_responder(v_campo.codigo, {
                                                            valor,
                                                        })
                                                    }
                                                />
                                            ) : selection.modo === "EDITAR" ? (
                                                <input
                                                    id={"hr-" + v_campo.codigo}
                                                    className={styles.control}
                                                    type={
                                                        v_campo.tipo === "fecha"
                                                            ? "date"
                                                            : /CORREO/.test(v_campo.codigo)
                                                              ? "email"
                                                              : "text"
                                                    }
                                                    inputMode={
                                                        v_campo.tipo === "numero" ? "decimal" : undefined
                                                    }
                                                    maxLength={Math.min(v_campo.maximo, 2000)}
                                                    value={v_valor.valor ?? ""}
                                                    required={selection.obligatorio || !v_campo.permiteNulo}
                                                    onChange={(e) =>
                                                        fn_responder(v_campo.codigo, {
                                                            valor: e.target.value,
                                                        })
                                                    }
                                                />
                                            ) : (
                                                <>
                                                    <select
                                                        id={"hr-" + v_campo.codigo}
                                                        className={styles.control}
                                                        required
                                                        value={v_valor.confirmacion || ""}
                                                        onChange={(e) =>
                                                            fn_responder(v_campo.codigo, {
                                                                confirmacion: e.target
                                                                    .value as RespuestaRrhh["confirmacion"],
                                                                observacion:
                                                                    e.target.value === "CORRECTO"
                                                                        ? ""
                                                                        : v_valor.observacion,
                                                            })
                                                        }
                                                    >
                                                        <option value="">Selecciona una respuesta</option>
                                                        <option value="CORRECTO">
                                                            Confirmo que es correcto
                                                        </option>
                                                        <option value="CORREGIR">
                                                            Necesito solicitar una corrección
                                                        </option>
                                                    </select>
                                                    {v_valor.confirmacion === "CORREGIR" && (
                                                        <div className={styles.field}>
                                                            <label
                                                                htmlFor={"hr-observacion-" + v_campo.codigo}
                                                            >
                                                                ¿Qué debe revisar RRHH? *
                                                            </label>
                                                            <textarea
                                                                id={"hr-observacion-" + v_campo.codigo}
                                                                className={styles.control}
                                                                required
                                                                maxLength={2000}
                                                                value={v_valor.observacion || ""}
                                                                onChange={(e) =>
                                                                    fn_responder(v_campo.codigo, {
                                                                        observacion: e.target.value,
                                                                    })
                                                                }
                                                            />
                                                            <span className={styles.muted}>
                                                                RRHH revisará la observación y se pondrá en
                                                                contacto contigo.
                                                            </span>
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    );
                                })}
                                <div className={styles.field}>
                                    <label htmlFor="hr-note">Observación general (opcional)</label>
                                    <textarea
                                        className={styles.control}
                                        id="hr-note"
                                        value={v_nota}
                                        maxLength={2000}
                                        onChange={(e) => fn_asignarNota(e.target.value)}
                                    />
                                </div>
                                <p className={styles.muted}>
                                    Revisa todos los datos antes de enviar. Podrás volver a completarlos si
                                    RRHH solicita correcciones dentro del plazo.
                                </p>
                                <Boton type="submit" state={v_estaOcupado ? "loading" : "default"}>
                                    Enviar actualización
                                </Boton>
                            </fieldset>
                        </form>
                    ) : v_datos.entrega ? (
                        <EnvioRrhh data={v_datos} />
                    ) : (
                        <p>No puedes enviar datos fuera del periodo de actualización.</p>
                    )}
                </>
            )}
        </section>
    );
}
export function EspacioPerfilRrhh({ campaignId }: { campaignId?: string }) {
    const [v_filtro, fn_asignarFiltro] = useState(""),
        [v_vista, fn_asignarVista] = useState("datos");
    const v_token = useAlmacenAutenticacion((s) => s.token),
        v_idUsuario = useAlmacenAutenticacion((s) => s.getUserId());
    const v_consulta = useConsultaPlataforma<PerfilRrhh>(v_token ? "/hr/me" : null);
    const v_perfil = v_consulta.data ?? null;
    const v_error = v_consulta.error ? fn_obtenerErrorRrhh(v_consulta.error) : "";
    const fn_cargar = () => v_consulta.refetch();
    const v_grupos = v_perfil ? [...new Set(v_perfil.campos.map((f) => f.grupo))] : [];
    return (
        <div className={styles.page}>
            <div className={styles.toolbar}>
                <div>
                    <h1>Mi perfil</h1>
                    <p className={styles.muted}>
                        Tus datos registrados en Recursos Humanos y tus campañas de actualización.
                    </p>
                </div>
                <Boton onClick={() => void fn_cargar()} variant="outlined">
                    Actualizar perfil
                </Boton>
            </div>
            {v_error && (
                <p role="alert" className={styles.error}>
                    {v_error}
                </p>
            )}
            {campaignId ? (
                <FormularioActualizacionRrhh
                    key={campaignId + String(v_idUsuario)}
                    id={campaignId}
                    onSent={() => void fn_cargar()}
                />
            ) : (
                <>
                    {!v_perfil && !v_error && <Esqueleto variant="detail" label="Cargando tus datos…" />}
                    {v_perfil && (
                        <>
                            <section className={styles.card} aria-label="Campañas para mí">
                                <h2>Actualización de datos</h2>
                                {!v_perfil.campanas.length && (
                                    <p>No tienes campañas asignadas en este momento.</p>
                                )}
                                {v_perfil.campanas.map((c) => (
                                    <article key={c.id} className={local.campaign}>
                                        <div>
                                            <h3>{c.nombre}</h3>
                                            <p>
                                                <strong>
                                                    {c.ventana === "CERRADA"
                                                        ? "Campaña cerrada · " + ESTADOS_RRHH[c.estado]
                                                        : c.ventana === "PROGRAMADA"
                                                          ? "Programada"
                                                          : c.pendiente
                                                            ? "Obligatoria · Pendiente"
                                                            : ESTADOS_RRHH[c.estado]}
                                                </strong>{" "}
                                                ·{" "}
                                                {c.ventana === "PROGRAMADA"
                                                    ? "Apertura: " + fn_obtenerFechaRrhh(c.inicio)
                                                    : "Cierre: " + fn_obtenerFechaRrhh(c.fin)}
                                            </p>
                                        </div>
                                        <Link href={"/mi-perfil?campana=" + encodeURIComponent(c.id)}>
                                            {c.pendiente ? "Completar actualización" : "Ver actualización"}
                                        </Link>
                                    </article>
                                ))}
                            </section>
                            <div className={styles.tabs}>
                                <Boton variant="outlined" onClick={() => fn_asignarVista("datos")}>
                                    Datos de RRHH
                                </Boton>
                                <Boton variant="outlined" onClick={() => fn_asignarVista("bienes")}>
                                    Bienes asignados
                                </Boton>
                            </div>
                            {v_vista === "bienes" ? (
                                <CatalogoInventario
                                    usuarioId={String(v_idUsuario)}
                                    title="Mis bienes asignados"
                                />
                            ) : v_perfil.vinculado ? (
                                <>
                                    <section className={styles.card}>
                                        <h2>
                                            {[
                                                v_perfil.datos.PRIMER_NOMBRE,
                                                v_perfil.datos.SEGUNDO_NOMBRE,
                                                v_perfil.datos.PRIMER_APELLIDO,
                                                v_perfil.datos.SEGUNDO_APELLIDO,
                                            ]
                                                .filter(Boolean)
                                                .join(" ") || "Mi ficha de RRHH"}
                                        </h2>
                                        <p>
                                            Empresa {v_perfil.empresa} · Código de empleado{" "}
                                            {v_perfil.empleado}
                                        </p>
                                        <p className={styles.muted}>
                                            Esta es tu ficha oficial de RRHH. Las campañas indican qué campos
                                            actualizar o confirmar; los códigos laborales se muestran tal como
                                            están registrados.
                                        </p>
                                        <div className={styles.field}>
                                            <label htmlFor="hr-search">Buscar un dato de mi ficha</label>
                                            <input
                                                id="hr-search"
                                                className={styles.control}
                                                value={v_filtro}
                                                onChange={(e) => fn_asignarFiltro(e.target.value)}
                                            />
                                        </div>
                                    </section>
                                    {v_grupos.map((group) => {
                                        const v_campos = v_perfil.campos.filter(
                                            (f) =>
                                                f.grupo === group &&
                                                (f.etiqueta + " " + f.codigo)
                                                    .toLowerCase()
                                                    .includes(v_filtro.toLowerCase()),
                                        );
                                        return v_campos.length ? (
                                            <section key={group} className={styles.card}>
                                                <h2>{group}</h2>
                                                <dl className={local.profileGrid}>
                                                    {v_campos.map((f) => (
                                                        <div key={f.codigo}>
                                                            <dt>{f.etiqueta}</dt>
                                                            <dd>
                                                                <VistaColeccionRrhh
                                                                    code={f.codigo}
                                                                    value={v_perfil.datos[f.codigo]}
                                                                />
                                                            </dd>
                                                        </div>
                                                    ))}
                                                </dl>
                                            </section>
                                        ) : null;
                                    })}
                                </>
                            ) : (
                                <section className={styles.card}>
                                    <h2>Vínculo con RRHH pendiente</h2>
                                    <p>{v_perfil.mensaje}</p>
                                </section>
                            )}
                        </>
                    )}
                </>
            )}
        </div>
    );
}
