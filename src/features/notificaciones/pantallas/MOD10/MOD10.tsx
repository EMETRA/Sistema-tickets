"use client";
import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { MENSAJES, fn_crearEsquemaTexto } from "@/compartido/plataforma/formularios";
import { Boton } from "@/components/atoms/Boton";
import { fn_obtenerClienteSolicitudGraphql } from "@/compartido/api/graphql/cliente";
import { useEnviarNotificacionCorreo } from "@/features/notificaciones/hooks/useEnviarNotificacionCorreo";
import type { EntradaEnviarNotificacionCorreo } from "@/features/vehiculos/servicios/graphql/tipos";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
type Area = {
    codigo: string;
    etiqueta: string;
    correoDestino: string;
    modoPrueba: boolean;
};
/** Hoy en Guatemala (UTC−6), como `hoyGuatemalaIso` del API. */
const fn_obtenerHoyGuatemala = () => new Date(Date.now() - 6 * 3600000).toISOString().slice(0, 10);
/** Reglas de `notificacion-correo.service.ts` del API. */
const ESQUEMA_NOTIFICACION = z.object({
    area: z.string().min(1, "Selecciona el área destino."),
    fecha: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, MENSAJES.requerido("Fecha del documento"))
        .refine((v) => v <= fn_obtenerHoyGuatemala(), "La fecha del documento no puede ser posterior a hoy."),
    emitido: fn_crearEsquemaTexto("Emitido por", { requerido: true, max: 250 }),
    expediente: fn_crearEsquemaTexto("Número de expediente", { requerido: true, max: 100 }),
    folios: z
        .string()
        .regex(/^[1-9]\d{0,8}$/, "Escribe el número de folios como un entero de 1 en adelante."),
    nombre: fn_crearEsquemaTexto("Nombre", { requerido: true, max: 300 }),
    referencia: fn_crearEsquemaTexto("Referencia", { requerido: true, max: 8000 }),
});
type ValoresNotificacion = z.infer<typeof ESQUEMA_NOTIFICACION>;
export const MOD10 = () => {
    const [v_errorEnvio, fn_asignarErrorEnvio] = useState(""),
        [v_errorArchivo, fn_asignarErrorArchivo] = useState(""),
        [v_mensaje, fn_asignarMensaje] = useState(""),
        [v_archivo, fn_asignarArchivo] = useState<File | null>(null),
        [v_entrada, fn_asignarEntrada] = useState<EntradaEnviarNotificacionCorreo | null>(null);
    const v_dialogo = useRef<HTMLDialogElement>(null),
        v_ocupado = useRef(false);
    const { sendNotification: fn_enviarNotificacion, loading: v_estaCargando } =
        useEnviarNotificacionCorreo();
    const v_consultaAreas = useQuery({
        queryKey: ["graphql", "notificacionCorreoAreas"],
        queryFn: () =>
            fn_obtenerClienteSolicitudGraphql<{ notificacionCorreoAreas: Area[] }>(
                `query NotificacionAreas { notificacionCorreoAreas { codigo etiqueta correoDestino modoPrueba } }`,
            ).then((r) => r.notificacionCorreoAreas),
    });
    const v_areas = v_consultaAreas.data ?? null;
    const {
        register: fn_registrar,
        handleSubmit: fn_manejarEnvio,
        control: v_control,
        formState: v_estadoFormulario,
    } = useForm<ValoresNotificacion>({
        resolver: zodResolver(ESQUEMA_NOTIFICACION),
        defaultValues: {
            area: "",
            fecha: "",
            emitido: "",
            expediente: "",
            folios: "",
            nombre: "",
            referencia: "",
        },
    });
    const v_errores = v_estadoFormulario.errors;
    const v_area = useWatch({ control: v_control, name: "area" });
    const v_destino = v_areas?.find((a) => a.codigo === v_area);
    const v_error =
        v_errorEnvio ||
        v_errorArchivo ||
        (v_consultaAreas.error
            ? "No se pudieron consultar los destinatarios. Reintenta antes de preparar el documento."
            : "");
    const fn_fallar = (name: keyof ValoresNotificacion) =>
        v_errores[name] ? (
            <span role="alert" id={"mod10-" + name + "-error"} className={styles.error}>
                {v_errores[name]?.message}
            </span>
        ) : null;
    const fn_obtenerCampo = (name: keyof ValoresNotificacion) => ({
        ...fn_registrar(name),
        id: "mod10-" + name,
        "aria-invalid": !!v_errores[name],
        "aria-describedby": v_errores[name] ? "mod10-" + name + "-error" : undefined,
    });
    async function fn_enviar() {
        if (!v_entrada || !v_archivo || v_ocupado.current) return;
        v_ocupado.current = true;
        fn_asignarErrorEnvio("");
        try {
            const v_r = await fn_enviarNotificacion(v_entrada, v_archivo);
            if (!v_r.success) throw Error();
            fn_asignarMensaje(`Notificación enviada a ${v_r.correoDestino}.`);
            v_dialogo.current?.close();
            fn_asignarEntrada(null);
        } catch {
            fn_asignarErrorEnvio(
                "No se pudo confirmar el envío. Conservamos el documento y los datos; consulta el historial antes de reenviar.",
            );
        } finally {
            v_ocupado.current = false;
        }
    }
    return (
        <section className={styles.page}>
            <header>
                <h2>Preparación y destinatario</h2>
                <p className={styles.muted}>
                    Prepara el PDF y revisa el destinatario antes de autorizar el envío.
                </p>
            </header>
            {v_error && (
                <p role="alert" className={styles.error}>
                    {v_error}
                </p>
            )}
            {v_mensaje && <p role="status">{v_mensaje}</p>}
            {v_areas && (
                <Boton variant="outlined" onClick={() => void v_consultaAreas.refetch()}>
                    Actualizar destinatarios
                </Boton>
            )}
            {!v_areas ? (
                <Boton variant="outlined" onClick={() => void v_consultaAreas.refetch()}>
                    Reintentar destinatarios
                </Boton>
            ) : (
                <form
                    className={styles.card}
                    noValidate
                    onSubmit={fn_manejarEnvio((v) => {
                        if (!v_archivo || !v_destino) {
                            fn_asignarErrorArchivo("Selecciona el documento PDF.");
                            return;
                        }
                        fn_asignarErrorEnvio("");
                        fn_asignarEntrada({
                            destinatarioEsperado: v_destino.correoDestino,
                            pruebaEsperada: v_destino.modoPrueba,
                            areaDestino: v.area,
                            fechaDocumento: v.fecha,
                            emitidoPor: v.emitido,
                            numeroExpediente: v.expediente,
                            numeroFolio: Number(v.folios),
                            nombre: v.nombre,
                            referencia: v.referencia,
                        });
                        v_dialogo.current?.showModal();
                    })}
                >
                    {v_destino?.modoPrueba && (
                        <p role="status">
                            Prueba controlada: todos los documentos se enviarán únicamente a{" "}
                            {v_destino.correoDestino}. Los destinatarios habituales se conservan.
                        </p>
                    )}
                    <div className={styles.formGrid}>
                        <label className={styles.field}>
                            Área destino
                            <select
                                className={styles.control}
                                aria-label="Área destino"
                                {...fn_obtenerCampo("area")}
                            >
                                <option value="">Seleccionar área</option>
                                {v_areas.map((a) => (
                                    <option key={a.codigo} value={a.codigo}>
                                        {a.etiqueta}
                                    </option>
                                ))}
                            </select>
                            {fn_fallar("area")}
                        </label>
                        <label className={styles.field}>
                            Fecha del documento
                            <input
                                className={styles.control}
                                type="date"
                                max={fn_obtenerHoyGuatemala()}
                                {...fn_obtenerCampo("fecha")}
                            />
                            {fn_fallar("fecha")}
                        </label>
                        <label className={styles.field}>
                            Emitido por
                            <input
                                className={styles.control}
                                maxLength={250}
                                {...fn_obtenerCampo("emitido")}
                            />
                            {fn_fallar("emitido")}
                        </label>
                        <label className={styles.field}>
                            Número de expediente
                            <input
                                className={styles.control}
                                maxLength={100}
                                {...fn_obtenerCampo("expediente")}
                            />
                            {fn_fallar("expediente")}
                        </label>
                        <label className={styles.field}>
                            Número de folios
                            <input
                                className={styles.control}
                                inputMode="numeric"
                                {...fn_obtenerCampo("folios")}
                            />
                            {fn_fallar("folios")}
                        </label>
                        <label className={styles.field}>
                            Nombre
                            <input
                                className={styles.control}
                                maxLength={300}
                                {...fn_obtenerCampo("nombre")}
                            />
                            {fn_fallar("nombre")}
                        </label>
                        <label className={styles.field}>
                            Referencia
                            <textarea className={styles.control} {...fn_obtenerCampo("referencia")} />
                            {fn_fallar("referencia")}
                        </label>
                        <label className={styles.field}>
                            Documento PDF
                            <input
                                type="file"
                                accept=".pdf,application/pdf"
                                aria-invalid={!!v_errorArchivo}
                                onChange={(e) => {
                                    fn_asignarErrorArchivo("");
                                    const v_f = e.target.files?.[0];
                                    if (
                                        v_f &&
                                        (v_f.size > 10 * 1024 * 1024 ||
                                            !v_f.name.toLowerCase().endsWith(".pdf"))
                                    ) {
                                        fn_asignarErrorArchivo("Selecciona un PDF de hasta 10 MB.");
                                        fn_asignarArchivo(null);
                                        e.target.value = "";
                                    } else fn_asignarArchivo(v_f || null);
                                }}
                            />
                        </label>
                    </div>
                    <p>
                        Destinatario efectivo:{" "}
                        <strong>{v_destino?.correoDestino || "Selecciona un área"}</strong>
                    </p>
                    <Boton type="submit">Revisar documento</Boton>
                </form>
            )}
            <dialog
                ref={v_dialogo}
                className={styles.dialog}
                onCancel={(e) => {
                    if (v_estaCargando) e.preventDefault();
                }}
            >
                <div className={styles.dialogHeader}>
                    <h2>{v_destino?.modoPrueba ? "Confirmar prueba de correo" : "Confirmar notificación"}</h2>
                </div>
                <div className={styles.dialogBody}>
                    <p>
                        Destinatario: <strong>{v_destino?.correoDestino}</strong>
                    </p>
                    <p>
                        Expediente: {v_entrada?.numeroExpediente} · Archivo: {v_archivo?.name}
                    </p>
                    <p>
                        El envío queda registrado en el historial. Revisa que el documento corresponda al
                        expediente.
                    </p>
                    {v_error && (
                        <p role="alert" className={styles.error}>
                            {v_error}
                        </p>
                    )}
                    <Boton
                        variant="outlined"
                        state={v_estaCargando ? "disabled" : "default"}
                        onClick={() => v_dialogo.current?.close()}
                    >
                        Volver al documento
                    </Boton>
                    <Boton state={v_estaCargando ? "loading" : "default"} onClick={() => void fn_enviar()}>
                        {v_destino?.modoPrueba ? "Enviar prueba" : "Enviar notificación"}
                    </Boton>
                </div>
            </dialog>
        </section>
    );
};
export default MOD10;
