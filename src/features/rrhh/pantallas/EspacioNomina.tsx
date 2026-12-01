"use client";
import { useQueryClient } from "@tanstack/react-query";
import {
    fn_obtenerClavePlataforma,
    fn_obtenerMensajeErrorConsulta,
    useConsultaPlataforma,
} from "@/compartido/plataforma/consulta";
import { useEffect, useRef, useState } from "react";
import { Boton } from "@/components/atoms/Boton";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import { useAccionesModulo } from "@/components/organisms/CompuertaAccesoModulo/CompuertaAccesoModulo";
import {
    fn_ejecutarComandoPlataforma,
    fn_consultarPlataforma,
    ErrorPlataforma,
} from "@/compartido/plataforma/cliente";
import layout from "./EspacioNomina.module.scss";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
type Opciones = {
    tipos: string[];
    maestros: { id: number; descripcion: string; fecha: string }[];
    modo: string;
    remitente: string;
    destinoPrueba: string | null;
    correoConfigurado: boolean;
};
type VistaPrevia = {
    hash: string;
    total: number;
    aptos: number;
    excluidos: { empleado: number; motivo: string }[];
    empleados: { empleado: number; nombre: string; correo: string }[];
    modo: string;
    remitente: string;
    destinoPrueba: string | null;
    correoConfigurado: boolean;
    requiereEmpleado: boolean;
};
type Trabajo = {
    id: string;
    tipo: string;
    maestro: number;
    modo: string;
    pendientes: number;
};
type Estado = {
    id: string;
    pendientes: number;
    items: { id: string; empleado: number; estado: string; error?: string }[];
};
export function EspacioNomina() {
    const { data: v_datos } = usePlataforma(),
        v_acciones = useAccionesModulo();
    const v_clienteConsulta = useQueryClient();
    const [v_tipo, fn_asignarTipo] = useState(""),
        [v_maestro, fn_asignarMaestro] = useState(""),
        [v_empleado, fn_asignarEmpleado] = useState(""),
        [v_vistaPrevia, fn_asignarVistaPrevia] = useState<VistaPrevia | null>(null),
        [v_paginaVistaPrevia, fn_asignarPaginaVistaPrevia] = useState(0),
        [v_trabajo, fn_asignarTrabajo] = useState(""),
        [v_estado, fn_asignarEstado] = useState<Estado | null>(null),
        [v_estaOcupado, fn_asignarEstaOcupado] = useState(false),
        [v_estaEnviando, fn_asignarEstaEnviando] = useState(false),
        [v_errorEntrega, fn_asignarErrorEntrega] = useState(""),
        [v_mensajeEntrega, fn_asignarMensajeEntrega] = useState(""),
        [v_errorAccion, fn_asignarErrorAccion] = useState(""),
        [v_mensaje, fn_asignarMensaje] = useState(""),
        [v_pdf, fn_asignarPdf] = useState(""),
        [v_conciliacion, fn_asignarConciliacion] = useState<{
            envio: string;
            resultado: string;
            evidencia: string;
        } | null>(null);
    const v_dialogoPdf = useRef<HTMLDialogElement>(null),
        v_detencion = useRef(false),
        v_montado = useRef(true),
        v_enCurso = useRef(false),
        v_trabajoSeleccionado = useRef(""),
        v_solicitudEstado = useRef(0);
    useEffect(() => {
        v_montado.current = true;
        return () => {
            v_montado.current = false;
            v_detencion.current = true;
        };
    }, []);
    useEffect(() => {
        if (!v_pdf) return;
        v_dialogoPdf.current?.showModal();
        return () => URL.revokeObjectURL(v_pdf);
    }, [v_pdf]);
    const v_consultaOpciones = useConsultaPlataforma<Opciones>(
        "/boletas/options" + (v_tipo ? "?tipo=" + encodeURIComponent(v_tipo) : ""),
    );
    const v_opciones = v_consultaOpciones.data ?? null;
    async function fn_cargarEstado(id: string) {
        const v_solicitud = ++v_solicitudEstado.current;
        const v_resultado = await fn_consultarPlataforma<Estado>("/boletas/jobs/" + id);
        if (
            v_montado.current &&
            v_trabajoSeleccionado.current === id &&
            v_solicitud === v_solicitudEstado.current
        )
            fn_asignarEstado(v_resultado);
        return v_resultado;
    }
    // Envíos recientes de boletas.
    const v_consultaTrabajos = useConsultaPlataforma<Trabajo[]>("/boletas/jobs");
    const v_trabajos = v_consultaTrabajos.data ?? [];
    const fn_asignarTrabajos = (update: (previous: Trabajo[]) => Trabajo[]) =>
        v_clienteConsulta.setQueryData<Trabajo[]>(fn_obtenerClavePlataforma("/boletas/jobs"), (previous) =>
            update(previous ?? []),
        );
    const v_error =
        v_errorAccion || fn_obtenerMensajeErrorConsulta(v_consultaOpciones.error || v_consultaTrabajos.error);
    async function fn_actualizarTrabajos() {
        const v_resultado = await v_consultaTrabajos.refetch();
        if (v_resultado.error) throw v_resultado.error;
    }
    const fn_obtenerParametros = () =>
        new URLSearchParams({
            tipo: v_tipo,
            maestro: v_maestro,
            ...(v_empleado ? { empleado: v_empleado } : {}),
        }).toString();
    function fn_limpiar() {
        fn_asignarVistaPrevia(null);
        fn_asignarPaginaVistaPrevia(0);
        fn_asignarErrorAccion("");
        fn_asignarMensaje("");
        fn_asignarPdf("");
    }
    async function fn_inspeccionar() {
        fn_asignarEstaOcupado(true);
        fn_limpiar();
        try {
            fn_asignarVistaPrevia(
                await fn_consultarPlataforma<VistaPrevia>("/boletas/preview?" + fn_obtenerParametros()),
            );
        } catch (e) {
            fn_asignarErrorAccion(e instanceof Error ? e.message : "No se pudo consultar");
        } finally {
            fn_asignarEstaOcupado(false);
        }
    }
    async function fn_procesarTrabajo(id: string) {
        if (!v_montado.current) return;
        v_detencion.current = false;
        fn_asignarEstaEnviando(true);
        fn_asignarErrorEntrega("");
        fn_asignarMensajeEntrega("Iniciando envío del lote…");
        try {
            while (!v_detencion.current) {
                const v_r = await fn_consultarPlataforma<{
                    procesado: boolean;
                    estado?: string;
                    codigo?: string;
                    referencia?: string;
                }>("/boletas/jobs/" + id + "/send-next", {
                    method: "POST",
                    body: "{}",
                });
                const v_progreso = await fn_cargarEstado(id);
                if (!v_r.procesado) {
                    if (v_progreso.pendientes > 0) {
                        fn_asignarErrorEntrega(
                            "No se pudo iniciar un envío. El lote conserva " +
                                v_progreso.pendientes +
                                " boletas pendientes; actualiza su estado antes de continuar.",
                        );
                        fn_asignarMensajeEntrega("");
                    } else if (v_progreso.items.some((i) => i.estado !== "ACEPTADO_SMTP")) {
                        fn_asignarErrorEntrega(
                            "El lote tiene resultados que requieren revisión. Consulta el diagnóstico de cada boleta antes de reenviar.",
                        );
                        fn_asignarMensajeEntrega("");
                    } else
                        fn_asignarMensajeEntrega(
                            "El servidor SMTP aceptó " +
                                v_progreso.items.length +
                                " boleta(s). Revisa el buzón destinatario; la aceptación no confirma la entrega final.",
                        );
                    break;
                }
                if (v_r.codigo === "CORREO_PERSONAL_CAMBIO") {
                    fn_asignarMensajeEntrega(
                        "Se omitió una boleta con el correo personal desactualizado. El lote continúa.",
                    );
                    continue;
                }
                if (v_r.estado !== "ACEPTADO_SMTP") {
                    fn_asignarErrorEntrega(
                        "El envío requiere revisión. Los registros pendientes se conservaron." +
                            (v_r.referencia ? " Referencia: " + v_r.referencia : ""),
                    );
                    fn_asignarMensajeEntrega("");
                    break;
                }
                const v_aceptado = v_progreso.items.filter((i) => i.estado === "ACEPTADO_SMTP").length;
                fn_asignarMensajeEntrega(
                    v_aceptado + " aceptada(s) por SMTP · " + v_progreso.pendientes + " pendientes.",
                );
                if (v_progreso.pendientes === 0) {
                    fn_asignarMensajeEntrega(
                        "El servidor SMTP aceptó " +
                            v_aceptado +
                            " boleta(s). Revisa el buzón destinatario; la aceptación no confirma la entrega final.",
                    );
                    break;
                }
            }
            if (v_detencion.current && v_montado.current)
                fn_asignarMensajeEntrega(
                    "Lote pausado. Los resultados y las boletas pendientes se conservaron.",
                );
            if (v_montado.current) await fn_actualizarTrabajos();
        } catch (e) {
            if (v_montado.current) {
                fn_asignarMensajeEntrega("");
                fn_asignarErrorEntrega(
                    (e instanceof Error
                        ? e.message
                        : "No se pudo confirmar el envío. Actualiza el lote antes de reintentar.") +
                        (e instanceof ErrorPlataforma
                            ? " HTTP " + e.status + (e.reference ? " · Referencia: " + e.reference : "")
                            : ""),
                );
            }
        } finally {
            if (v_montado.current) fn_asignarEstaEnviando(false);
        }
    }
    async function fn_autorizar() {
        if (!v_vistaPrevia || v_enCurso.current) return;
        v_enCurso.current = true;
        fn_asignarEstaOcupado(true);
        fn_asignarErrorAccion("");
        fn_asignarErrorEntrega("");
        try {
            const v_r = await fn_ejecutarComandoPlataforma<{ id: string }>(
                "/boletas/jobs",
                "POST",
                {
                    tipo: v_tipo,
                    maestro: Number(v_maestro),
                    ...(v_empleado ? { empleado: Number(v_empleado) } : {}),
                    hash: v_vistaPrevia.hash,
                },
                !!v_datos?.actor.admin,
                `Autorizar y enviar ${v_vistaPrevia.aptos} boleta(s) · ${v_vistaPrevia.modo} · ${v_vistaPrevia.destinoPrueba || "correos personales de nómina"}`,
            );
            v_trabajoSeleccionado.current = v_r.id;
            fn_asignarTrabajos((previous) => [
                {
                    id: v_r.id,
                    tipo: v_tipo,
                    maestro: Number(v_maestro),
                    modo: v_vistaPrevia.modo,
                    pendientes: v_vistaPrevia.aptos,
                },
                ...previous.filter((item) => item.id !== v_r.id),
            ]);
            fn_asignarTrabajo(v_r.id);
            fn_asignarVistaPrevia(null);
            fn_asignarMensaje("Lote autorizado. Consulta su avance en Lotes y resultados.");
            await fn_procesarTrabajo(v_r.id);
        } catch (e) {
            if (v_montado.current)
                fn_asignarErrorAccion(e instanceof Error ? e.message : "No se pudo autorizar el lote");
        } finally {
            v_enCurso.current = false;
            if (v_montado.current) fn_asignarEstaOcupado(false);
        }
    }
    async function fn_ejecutar() {
        if (!v_trabajo || v_enCurso.current) return;
        v_enCurso.current = true;
        try {
            await fn_procesarTrabajo(v_trabajo);
        } finally {
            v_enCurso.current = false;
        }
    }
    async function fn_abrirPdf() {
        fn_asignarEstaOcupado(true);
        fn_asignarErrorAccion("");
        try {
            const v_blob = await fn_consultarPlataforma<Blob>("/boletas/pdf?" + fn_obtenerParametros());
            fn_asignarPdf(URL.createObjectURL(v_blob));
        } catch (e) {
            fn_asignarErrorAccion(e instanceof Error ? e.message : "No se pudo generar el PDF");
        } finally {
            fn_asignarEstaOcupado(false);
        }
    }
    async function fn_actualizarEntrega() {
        fn_asignarErrorEntrega("");
        try {
            await fn_actualizarTrabajos();
            if (v_trabajoSeleccionado.current) await fn_cargarEstado(v_trabajoSeleccionado.current);
        } catch (e) {
            fn_asignarErrorEntrega(e instanceof Error ? e.message : "No se pudo actualizar el lote");
        }
    }
    const v_debeActualizarCorreo = v_estado?.items.some(
        (i) => i.id === v_conciliacion?.envio && i.error === "CORREO_PERSONAL_CAMBIO",
    );
    async function fn_conciliar() {
        if (!v_conciliacion) return;
        const { envio: v_envio, resultado: v_resultadoConciliacion, evidencia: v_evidencia } = v_conciliacion;
        fn_asignarEstaOcupado(true);
        fn_asignarErrorAccion("");
        try {
            await fn_ejecutarComandoPlataforma(
                "/boletas/jobs/" + v_trabajo + "/reconcile",
                "POST",
                { envio: v_envio, resultado: v_resultadoConciliacion, evidencia: v_evidencia },
                true,
                (v_debeActualizarCorreo
                    ? "Actualizar correo personal de boleta "
                    : "Conciliar resultado de boleta ") + v_envio,
            );
            fn_asignarEstado(await fn_consultarPlataforma<Estado>("/boletas/jobs/" + v_trabajo));
            fn_asignarConciliacion(null);
            await fn_actualizarTrabajos();
        } catch (e) {
            fn_asignarErrorAccion(e instanceof Error ? e.message : "No se pudo conciliar");
        } finally {
            fn_asignarEstaOcupado(false);
        }
    }
    return (
        <section className={styles.page}>
            <header>
                <p className={styles.muted}>
                    Consulta la nómina, revisa el documento y autoriza su envío. Este proceso se ejecuta
                    manualmente y conserva su historial.
                </p>
            </header>
            {v_error && (
                <p role="alert" className={styles.error}>
                    {v_error}
                </p>
            )}
            {v_mensaje && <p role="status">{v_mensaje}</p>}
            <section className={`${styles.card} ${layout.stack}`}>
                <h3>Seleccionar nómina</h3>
                {v_opciones && (
                    <p role="status">
                        <strong>
                            {v_opciones.modo === "PRUEBA" ? "Prueba controlada" : "Envío a empleados"}
                        </strong>{" "}
                        · Remitente: {v_opciones.remitente}
                        {v_opciones.destinoPrueba && ` · Destinatario exclusivo: ${v_opciones.destinoPrueba}`}
                    </p>
                )}
                {v_opciones && !v_opciones.correoConfigurado && (
                    <p className={styles.error}>
                        Falta configurar el SMTP exclusivo de boletas. Puedes revisar la información y el PDF;
                        el envío permanece bloqueado.
                    </p>
                )}
                <form
                    className={layout.form}
                    onSubmit={(e) => {
                        e.preventDefault();
                        void fn_inspeccionar();
                    }}
                >
                    <label className={styles.field}>
                        Tipo de nómina
                        <select
                            aria-label="Tipo de nómina"
                            className={styles.control}
                            value={v_tipo}
                            required
                            disabled={v_estaEnviando || v_estaOcupado}
                            onChange={(e) => {
                                fn_asignarTipo(e.target.value);
                                fn_asignarMaestro("");
                                fn_limpiar();
                            }}
                        >
                            <option value="">Seleccionar tipo</option>
                            {v_opciones?.tipos.map((t) => (
                                <option key={t}>{t}</option>
                            ))}
                        </select>
                    </label>
                    <label className={styles.field}>
                        Maestro de nómina
                        <select
                            aria-label="Maestro de nómina"
                            className={styles.control}
                            value={v_maestro}
                            required
                            disabled={v_estaEnviando || v_estaOcupado}
                            onChange={(e) => {
                                fn_asignarMaestro(e.target.value);
                                fn_limpiar();
                            }}
                        >
                            <option value="">Seleccionar maestro</option>
                            {v_opciones?.maestros.map((m) => (
                                <option key={m.id} value={m.id}>
                                    {m.id} · {m.descripcion || m.fecha}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className={styles.field}>
                        Código de empleado{" "}
                        {v_opciones?.modo === "PRUEBA"
                            ? "(obligatorio para enviar una prueba)"
                            : "(opcional)"}
                        <input
                            aria-label="Código de empleado"
                            className={styles.control}
                            type="number"
                            min="1"
                            value={v_empleado}
                            disabled={v_estaEnviando || v_estaOcupado}
                            onChange={(e) => {
                                fn_asignarEmpleado(e.target.value);
                                fn_limpiar();
                            }}
                        />
                    </label>
                    <Boton
                        type="submit"
                        state={v_estaOcupado ? "loading" : v_estaEnviando ? "disabled" : "default"}
                    >
                        Revisar nómina
                    </Boton>
                </form>
            </section>
            {v_vistaPrevia && (
                <section className={`${styles.card} ${layout.stack}`}>
                    <h3>Revisión antes del envío</h3>
                    <p>
                        {v_vistaPrevia.total} {v_vistaPrevia.total === 1 ? "empleado" : "empleados"} ·{" "}
                        {v_vistaPrevia.aptos} {v_vistaPrevia.aptos === 1 ? "boleta apta" : "boletas aptas"} ·{" "}
                        {v_vistaPrevia.excluidos.length}{" "}
                        {v_vistaPrevia.excluidos.length === 1 ? "excluido" : "excluidos"}.
                    </p>
                    <p>
                        Modo: <strong>{v_vistaPrevia.modo}</strong>.{" "}
                        {v_vistaPrevia.destinoPrueba
                            ? `El único destinatario será ${v_vistaPrevia.destinoPrueba}.`
                            : "Cada boleta se enviará al correo personal de su empleado."}
                    </p>
                    {v_vistaPrevia.requiereEmpleado && (
                        <p>
                            Selecciona un empleado para la primera prueba. No se enviará la nómina completa al
                            buzón de pruebas.
                        </p>
                    )}
                    <div className={styles.tableRegion}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Empleado</th>
                                    <th>Nombre</th>
                                    <th>Destinatario</th>
                                </tr>
                            </thead>
                            <tbody>
                                {v_vistaPrevia.empleados
                                    .slice(v_paginaVistaPrevia * 25, (v_paginaVistaPrevia + 1) * 25)
                                    .map((e) => (
                                        <tr key={e.empleado}>
                                            <td>{e.empleado}</td>
                                            <td>{e.nombre}</td>
                                            <td>{e.correo}</td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                    </div>
                    {v_vistaPrevia.empleados.length > 25 && (
                        <p>
                            Revisa los empleados por páginas; también puedes filtrar por código de empleado.
                        </p>
                    )}
                    {v_vistaPrevia.empleados.length > 25 && (
                        <div className={styles.toolbar}>
                            <Boton
                                variant="outlined"
                                state={v_paginaVistaPrevia === 0 ? "disabled" : "default"}
                                onClick={() => fn_asignarPaginaVistaPrevia((p) => p - 1)}
                            >
                                Empleados anteriores
                            </Boton>
                            <span>
                                Página {v_paginaVistaPrevia + 1} de{" "}
                                {Math.ceil(v_vistaPrevia.empleados.length / 25)}
                            </span>
                            <Boton
                                variant="outlined"
                                state={
                                    (v_paginaVistaPrevia + 1) * 25 >= v_vistaPrevia.empleados.length
                                        ? "disabled"
                                        : "default"
                                }
                                onClick={() => fn_asignarPaginaVistaPrevia((p) => p + 1)}
                            >
                                Empleados siguientes
                            </Boton>
                        </div>
                    )}
                    {!!v_vistaPrevia.excluidos.length && (
                        <details>
                            <summary>Ver exclusiones</summary>
                            <ul>
                                {v_vistaPrevia.excluidos.map((e) => (
                                    <li key={e.empleado}>
                                        {e.empleado}: {e.motivo.replaceAll("_", " ")}
                                    </li>
                                ))}
                            </ul>
                        </details>
                    )}
                    <div className={styles.toolbar}>
                        <Boton
                            variant="outlined"
                            state={!v_empleado || v_estaOcupado ? "disabled" : "default"}
                            onClick={() => void fn_abrirPdf()}
                        >
                            Ver PDF de la boleta
                        </Boton>
                        <Boton
                            state={
                                !v_acciones.INSERTAR ||
                                !v_vistaPrevia.correoConfigurado ||
                                !v_vistaPrevia.aptos ||
                                v_vistaPrevia.requiereEmpleado ||
                                v_estaOcupado
                                    ? "disabled"
                                    : "default"
                            }
                            onClick={() => void fn_autorizar()}
                        >
                            Autorizar y enviar{" "}
                            {v_vistaPrevia.aptos === 1 ? "boleta" : `${v_vistaPrevia.aptos} boletas`}
                        </Boton>
                    </div>
                </section>
            )}
            <section className={`${styles.card} ${layout.stack}`}>
                <h3>Lotes y resultados</h3>
                {v_errorEntrega && (
                    <p role="alert" className={styles.error}>
                        {v_errorEntrega}
                    </p>
                )}
                {v_mensajeEntrega && <p role="status">{v_mensajeEntrega}</p>}
                <div className={styles.toolbar}>
                    <label className={styles.field}>
                        Lote
                        <select
                            aria-label="Lote autorizado"
                            className={styles.control}
                            value={v_trabajo}
                            disabled={v_estaEnviando || v_estaOcupado}
                            onChange={(e) => {
                                const v_id = e.target.value;
                                v_trabajoSeleccionado.current = v_id;
                                fn_asignarTrabajo(v_id);
                                fn_asignarEstado(null);
                                fn_asignarErrorEntrega("");
                                fn_asignarMensajeEntrega("");
                                if (v_id)
                                    void fn_cargarEstado(v_id).catch((e) => {
                                        if (v_trabajoSeleccionado.current === v_id)
                                            fn_asignarErrorEntrega(
                                                e instanceof Error
                                                    ? e.message
                                                    : "No se pudo consultar el lote",
                                            );
                                    });
                            }}
                        >
                            <option value="">Seleccionar lote</option>
                            {v_trabajos.map((j) => (
                                <option key={j.id} value={j.id}>
                                    {j.tipo} / {j.maestro} · {j.modo} · {j.pendientes} pendientes
                                </option>
                            ))}
                        </select>
                    </label>
                    <Boton
                        variant="outlined"
                        state={v_estaOcupado || v_estaEnviando ? "disabled" : "default"}
                        onClick={() => void fn_actualizarEntrega()}
                    >
                        Actualizar lotes
                    </Boton>
                </div>
                {v_estado && (
                    <>
                        <p role="status">
                            {v_estado.pendientes} pendientes ·{" "}
                            {v_estado.items.filter((i) => i.estado === "ACEPTADO_SMTP").length} aceptados por
                            SMTP
                        </p>
                        <p className={styles.muted}>
                            Aceptado por SMTP confirma la recepción del servidor de correo. Los resultados
                            inciertos requieren revisión antes de cualquier reenvío.
                        </p>
                        <div className={layout.actions}>
                            <Boton
                                state={
                                    !v_acciones.INSERTAR ||
                                    !v_estado.pendientes ||
                                    v_estaEnviando ||
                                    v_estaOcupado
                                        ? "disabled"
                                        : "default"
                                }
                                onClick={() => void fn_ejecutar()}
                            >
                                Continuar envío del lote
                            </Boton>
                            {v_estaEnviando && (
                                <Boton
                                    variant="outlined"
                                    onClick={() => {
                                        v_detencion.current = true;
                                    }}
                                >
                                    Pausar después del envío actual
                                </Boton>
                            )}
                        </div>
                        <div className={styles.tableRegion}>
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>Empleado</th>
                                        <th>Estado</th>
                                        <th>Diagnóstico</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {v_estado.items.map((i) => (
                                        <tr key={i.id}>
                                            <td>{i.empleado}</td>
                                            <td>{i.estado.replaceAll("_", " ")}</td>
                                            <td>
                                                {i.error === "CORREO_PERSONAL_CAMBIO"
                                                    ? "Requiere actualizar el correo personal"
                                                    : i.error || "—"}
                                                {v_datos?.actor.admin &&
                                                    ["EN_ENVIO", "INCIERTO", "ERROR_PREPARACION"].includes(
                                                        i.estado,
                                                    ) && (
                                                        <Boton
                                                            variant="outlined"
                                                            state={
                                                                v_estaOcupado || v_estaEnviando
                                                                    ? "disabled"
                                                                    : "default"
                                                            }
                                                            onClick={() =>
                                                                fn_asignarConciliacion({
                                                                    envio: i.id,
                                                                    resultado:
                                                                        i.error === "CORREO_PERSONAL_CAMBIO"
                                                                            ? "NO_ENVIADO"
                                                                            : "",
                                                                    evidencia: "",
                                                                })
                                                            }
                                                        >
                                                            {i.error === "CORREO_PERSONAL_CAMBIO"
                                                                ? "Actualizar correo personal"
                                                                : "Conciliar envío"}
                                                        </Boton>
                                                    )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </section>
            {v_conciliacion && (
                <form
                    className={styles.card}
                    onSubmit={(e) => {
                        e.preventDefault();
                        void fn_conciliar();
                    }}
                >
                    <h3>
                        {v_debeActualizarCorreo
                            ? "Actualizar correo personal"
                            : "Conciliar resultado del envío"}
                    </h3>
                    <p>
                        {v_debeActualizarCorreo
                            ? "La boleta está sin enviar. Confirma el correo personal con RRHH para actualizar el destinatario del lote."
                            : "Revisa primero el buzón o el proveedor. Confirma «No enviado» para habilitar otro intento."}
                    </p>
                    {!v_debeActualizarCorreo && (
                        <label className={styles.field}>
                            Resultado verificado
                            <select
                                aria-label="Resultado verificado"
                                className={styles.control}
                                required
                                value={v_conciliacion.resultado}
                                onChange={(e) =>
                                    fn_asignarConciliacion({
                                        ...v_conciliacion,
                                        resultado: e.target.value,
                                    })
                                }
                            >
                                <option value="">Seleccionar resultado</option>
                                <option value="ACEPTADO_SMTP">El proveedor confirma que fue aceptado</option>
                                <option value="NO_ENVIADO">Confirmado: no fue enviado</option>
                            </select>
                        </label>
                    )}
                    <label className={styles.field}>
                        Evidencia de la revisión
                        <textarea
                            className={styles.control}
                            required
                            minLength={20}
                            maxLength={1000}
                            value={v_conciliacion.evidencia}
                            onChange={(e) =>
                                fn_asignarConciliacion({
                                    ...v_conciliacion,
                                    evidencia: e.target.value,
                                })
                            }
                        />
                    </label>
                    <Boton
                        type="button"
                        variant="outlined"
                        state={v_estaOcupado ? "disabled" : "default"}
                        onClick={() => fn_asignarConciliacion(null)}
                    >
                        Cancelar revisión
                    </Boton>
                    <Boton type="submit" state={v_estaOcupado ? "loading" : "default"}>
                        Revisar conciliación
                    </Boton>
                </form>
            )}
            {v_pdf && (
                <dialog
                    ref={v_dialogoPdf}
                    onCancel={() => fn_asignarPdf("")}
                    className={styles.dialog}
                    aria-label="Vista previa de boleta"
                >
                    <div className={styles.dialogHeader}>
                        <h3>Boleta de pago · Documento confidencial</h3>
                        <Boton variant="outlined" onClick={() => fn_asignarPdf("")}>
                            Cerrar PDF
                        </Boton>
                    </div>
                    <iframe
                        title="Boleta de pago PDF"
                        src={v_pdf}
                        style={{ width: "100%", height: "calc(65vh / var(--vp-zoom, 1))", border: 0 }}
                    />
                </dialog>
            )}
        </section>
    );
}
