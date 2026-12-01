"use client";
import { z } from "zod";
import { fn_crearEsquemaDatos, fn_crearEsquemaTexto } from "@/compartido/plataforma/formularios";
import type { Campo } from "@/compartido/plataforma/tipos";
import { useQueryClient } from "@tanstack/react-query";
import { fn_obtenerClavePlataforma } from "@/compartido/plataforma/consulta";
import { useEffect, useRef, useState } from "react";
import { Boton } from "@/components/atoms/Boton";
import { CampoPlataforma } from "@/components/molecules/CampoPlataforma/CampoPlataforma";
import { CampoLugarReunion } from "@/features/calendario/componentes/CamposReunion/CamposReunion";
import { fn_obtenerDefinicionRecurso } from "@/compartido/plataforma/recursos";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import { SelectorInventario, fn_obtenerClaseInventario } from "./SelectorInventario";
import { fn_ejecutarComandoPlataforma, fn_consultarPlataforma } from "@/compartido/plataforma/cliente";
import type { RegistroPlataforma } from "@/compartido/plataforma/tipos";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import sheet from "./HojaRegistro.module.scss";
import { fn_obtenerEtiquetaEstado } from "@/compartido/utilidades/obtenerTonoEstado";
import { IconoEspacio } from "@/components/atoms/IconoEspacio/IconoEspacio";
import { SECCIONES_PLATAFORMA } from "@/compartido/plataforma/navegacion";
/** Valida nombre y datos con zod; devuelve { campo: mensaje } (vacío si todo está bien). */
function fn_validarRegistro(values: { nombre: string; datos: Record<string, unknown> }, fields: Campo[]) {
    const v_resultado = z
        .object({
            nombre: fn_crearEsquemaTexto("Nombre", { requerido: true, max: 200, bytes: 200 }),
            datos: fn_crearEsquemaDatos(fields),
        })
        .safeParse(values);
    if (v_resultado.success) return {};
    const v_problemas: Record<string, string> = {};
    for (const v_issue of v_resultado.error.issues) {
        const v_clave = v_issue.path[0] === "datos" ? String(v_issue.path[1]) : String(v_issue.path[0]);
        v_problemas[v_clave] ??= v_issue.message;
    }
    return v_problemas;
}

export function EditorRegistro({
    type,
    record,
    initial,
    initialName,
    initialTeamId,
    onClose,
    onSaved,
}: {
    type: string;
    record?: RegistroPlataforma;
    initial?: Record<string, unknown>;
    initialName?: string;
    initialTeamId?: string;
    onClose: () => void;
    onSaved: (record: RegistroPlataforma) => void;
}) {
    const v_clienteConsulta = useQueryClient();
    const { data: v_contexto } = usePlataforma(),
        v_definicion = fn_obtenerDefinicionRecurso(type, v_contexto!.definitions[type]),
        v_equiposDisponibles = v_contexto!.teams.filter(
            (t) =>
                v_contexto!.actor.admin ||
                !["calendario", "accesos"].includes(v_definicion.group) ||
                v_contexto!.memberships.some((m) => m.equipoId === t.id && m.funcion === "JEFATURA"),
        ),
        v_dialogo = useRef<HTMLDialogElement>(null),
        v_refOcupada = useRef(false);
    const [v_buscaInventario, fn_asignarBuscaInventario] = useState(false);
    const [v_nombre, fn_asignarNombre] = useState(record?.nombre || initialName || ""),
        [v_equipoId, fn_asignarEquipoId] = useState(
            record?.equipoId || initialTeamId || v_equiposDisponibles[0]?.id || "",
        ),
        [v_visibilidad, fn_asignarVisibilidad] = useState(
            record?.visibilidad || (type === "solicitudes" ? "PRIVADA" : "EQUIPO"),
        ),
        [v_estado, fn_asignarEstado] = useState(
            record?.estado || v_definicion.states?.[0] || (type === "solicitudes" ? "PENDIENTE" : "ACTIVO"),
        ),
        [v_datos, fn_asignarDatos] = useState<Record<string, unknown>>(
            record?.datos || {
                ...(type === "dispositivos" ? { x: 120, y: 100 } : {}),
                ...initial,
            },
        ),
        [v_estaOcupado, fn_asignarEstaOcupado] = useState(false),
        [v_error, fn_asignarError] = useState(""),
        // Mensajes por campo (validación zod con las mismas reglas que el API).
        [v_erroresCampo, fn_asignarErroresCampo] = useState<Record<string, string>>({});
    useEffect(() => {
        v_dialogo.current?.showModal();
    }, []);
    const v_campos = v_definicion.fields.filter(
        (f) =>
            (f.key !== "activoId" || v_contexto!.definitions.activos?.actions.LEER) &&
            !["x", "y", "planoX", "planoY", "inventarioReferencia"].includes(f.key),
    );
    const v_esDesdeRrhh = ["equipos", "miembros"].includes(type) && !!record?.datos._rrhh;
    async function fn_cambiarCampo(key: string, value: unknown) {
        fn_asignarDatos((p) => ({ ...p, [key]: value }));
        if (v_erroresCampo[key]) fn_asignarErroresCampo(({ [key]: _omit, ...rest }) => rest);
        if (type === "dispositivos" && key === "activoId" && value) {
            try {
                const v_activo = await fn_consultarPlataforma<RegistroPlataforma>(
                    "/records/activos/" + value,
                );
                fn_asignarNombre(v_activo.nombre);
                fn_asignarDatos((p) => ({
                    ...p,
                    numeroInventario: v_activo.datos.numeroInventario,
                    inventarioReferencia: v_activo.datos.inventarioReferencia,
                    serie: v_activo.datos.serie,
                    modelo: v_activo.datos.modelo,
                }));
            } catch {
                fn_asignarError("No se pudo cargar la ficha vinculada. Reintenta antes de guardar.");
            }
        }
    }
    async function fn_guardar(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (v_refOcupada.current) return;
        const v_problemas = fn_validarRegistro({ nombre: v_nombre, datos: v_datos }, v_campos);
        fn_asignarErroresCampo(v_problemas);
        const v_primeroInvalido = Object.keys(v_problemas)[0];
        if (v_primeroInvalido) {
            fn_asignarError("Revisa los campos marcados antes de guardar.");
            v_dialogo.current
                ?.querySelector<HTMLElement>(
                    `[data-field="${v_primeroInvalido}"] :is(input, select, textarea)`,
                )
                ?.focus();
            return;
        }
        v_refOcupada.current = true;
        fn_asignarEstaOcupado(true);
        fn_asignarError("");
        try {
            const v_guardado = await fn_ejecutarComandoPlataforma<RegistroPlataforma>(
                "/records/" + type + (record ? "/" + record.id : ""),
                record ? "PATCH" : "POST",
                {
                    ...(record ? { version: record.version } : {}),
                    data: {
                        nombre: v_nombre,
                        equipoId: ["equipos", "modulos"].includes(type) ? null : v_equipoId,
                        visibilidad: v_visibilidad,
                        estado: v_estado,
                        datos: v_datos,
                    },
                },
                v_contexto!.actor.admin,
                (record ? "Actualizar " : "Registrar ") + v_definicion.singular,
            );
            // La ficha abierta y las listas se actualizan con lo guardado.
            v_clienteConsulta.setQueryData(
                fn_obtenerClavePlataforma("/records/" + type + "/" + v_guardado.id),
                v_guardado,
            );
            void v_clienteConsulta.invalidateQueries({ queryKey: ["platform"] });
            onSaved(v_guardado);
        } catch (e) {
            fn_asignarError(
                e instanceof Error
                    ? e.message
                    : "No se pudo guardar. Conserva los datos e intenta nuevamente.",
            );
        } finally {
            v_refOcupada.current = false;
            fn_asignarEstaOcupado(false);
        }
    }
    const v_iconoSeccion =
        SECCIONES_PLATAFORMA.find((s) => s.id === v_definicion.group)?.iconName || "table-cells-large-solid";
    return (
        <dialog
            ref={v_dialogo}
            className={`${styles.dialog} ${sheet.sheet}`}
            aria-labelledby="record-editor-title"
            onCancel={(e) => {
                e.preventDefault();
                if (!v_estaOcupado) onClose();
            }}
        >
            {
                <header className={sheet.head}>
                    <span className={sheet.icon} aria-hidden="true">
                        <IconoEspacio name={v_iconoSeccion} size={20} />
                    </span>
                    <div className={sheet.titles}>
                        <p className={sheet.kind}>{record ? "Editar" : "Nuevo registro"}</p>
                        <h2 id="record-editor-title">
                            {record ? record.nombre : "Registrar " + v_definicion.singular.toLowerCase()}
                        </h2>
                        <p className={sheet.sub}>
                            {v_definicion.singular} · Los campos con * son obligatorios.
                        </p>
                    </div>
                    <button
                        type="button"
                        className={sheet.close}
                        onClick={onClose}
                        disabled={v_estaOcupado}
                        aria-label="Cerrar formulario"
                    >
                        ×
                    </button>
                </header>
            }
            {!record &&
                !v_datos.inventarioReferencia &&
                v_definicion.actions.LEER &&
                ["activos", "dispositivos"].includes(type) && (
                    <section className={styles.card} style={{ margin: "14px 22px 0" }}>
                        {!v_buscaInventario ? (
                            <Boton
                                type="button"
                                variant="outlined"
                                onClick={() => fn_asignarBuscaInventario(true)}
                            >
                                Buscar un bien en Activos Fijos
                            </Boton>
                        ) : (
                            <SelectorInventario
                                type={type}
                                onSelect={(item) => {
                                    fn_asignarNombre(
                                        item.descripcion.slice(0, 200) || "Bien " + item.numeroInventario,
                                    );
                                    const v_clase = fn_obtenerClaseInventario(
                                        item.descripcion,
                                        type === "dispositivos",
                                    );
                                    fn_asignarDatos((p) => ({
                                        ...p,
                                        inventarioReferencia: item.referencia,
                                        numeroInventario: item.numeroInventario,
                                        serie: item.serie,
                                        modelo: item.modelo,
                                        ...(v_clase ? { clase: v_clase } : {}),
                                        ...(type === "activos" ? { detalle: item.descripcion } : {}),
                                    }));
                                }}
                            />
                        )}
                    </section>
                )}
            {typeof v_datos.inventarioReferencia === "string" && (
                <p role="status" className={sheet.callout} style={{ margin: "14px 22px 0" }}>
                    Vinculado al bien institucional {String(v_datos.numeroInventario)}. Revisa el tipo
                    sugerido, la instalación y el responsable técnico; en red confirma también los puertos
                    reales.
                </p>
            )}
            <form onSubmit={fn_guardar} className={sheet.form}>
                <div>
                    <section>
                        <div className={sheet.formBody}>
                            <label className={styles.field} data-field="nombre">
                                Nombre *
                                <input
                                    className={styles.control}
                                    value={v_nombre}
                                    onChange={(e) => {
                                        fn_asignarNombre(e.target.value);
                                        if (v_erroresCampo.nombre)
                                            fn_asignarErroresCampo(({ nombre: _omit, ...rest }) => rest);
                                    }}
                                    maxLength={200}
                                    required
                                    disabled={v_estaOcupado}
                                    aria-invalid={!!v_erroresCampo.nombre}
                                />
                                {v_erroresCampo.nombre && (
                                    <span role="alert" className={styles.error}>
                                        {v_erroresCampo.nombre}
                                    </span>
                                )}
                            </label>
                            {!["equipos", "modulos"].includes(type) && (
                                <label className={styles.field}>
                                    Equipo de trabajo *
                                    <select
                                        className={styles.control}
                                        aria-label="Equipo de trabajo"
                                        value={v_equipoId}
                                        onChange={(e) => fn_asignarEquipoId(e.target.value)}
                                        required
                                        disabled={v_estaOcupado || v_esDesdeRrhh}
                                    >
                                        <option value="">Seleccionar…</option>
                                        {v_equiposDisponibles.map((t) => (
                                            <option key={t.id} value={t.id}>
                                                {t.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            )}
                            {v_campos.map((field) =>
                                type === "actividades" && field.key === "lugar" ? (
                                    <CampoLugarReunion
                                        key={field.key}
                                        value={v_datos.lugar}
                                        disabled={v_estaOcupado}
                                        onChange={(value) => void fn_cambiarCampo("lugar", value)}
                                    />
                                ) : (
                                    <CampoPlataforma
                                        key={field.key}
                                        field={field}
                                        value={v_datos[field.key]}
                                        disabled={
                                            v_estaOcupado ||
                                            (field.key === "numeroInventario" &&
                                                !!v_datos.inventarioReferencia) ||
                                            (v_esDesdeRrhh && field.key === "unidadRh") ||
                                            (type === "miembros" &&
                                                Boolean(record) &&
                                                field.key === "usuarioId")
                                        }
                                        onChange={(value) => void fn_cambiarCampo(field.key, value)}
                                        error={v_erroresCampo[field.key]}
                                    />
                                ),
                            )}
                            {type === "actividades" && (
                                <label className={styles.field}>
                                    ¿Quién puede verla?
                                    <select
                                        className={styles.control}
                                        value={v_visibilidad}
                                        onChange={(e) => fn_asignarVisibilidad(e.target.value)}
                                        disabled={v_estaOcupado}
                                    >
                                        <option value="EQUIPO">Mi equipo · la ve todo el equipo</option>
                                        <option value="PRIVADA">Personal · solo la veo yo</option>
                                        {v_contexto!.actor.admin && (
                                            <option value="EMPRESA">Toda la empresa</option>
                                        )}
                                    </select>
                                    {/* En el API, agregar participantes no les da acceso: la visibilidad decide quién la ve. */}
                                    {v_visibilidad !== "EMPRESA" &&
                                        Array.isArray(v_datos.participantes) &&
                                        v_datos.participantes.length > 0 && (
                                            <small className={styles.muted} role="note">
                                                {v_visibilidad === "PRIVADA"
                                                    ? "Solo tú la verás en el calendario. Las personas que agregues no la verán: compárteles el enlace o la invitación."
                                                    : "La verá tu equipo. Si agregas a alguien de otro equipo, no aparecerá en su calendario: compártele el enlace o la invitación."}
                                            </small>
                                        )}
                                </label>
                            )}
                            {record && !["solicitudes", "movimientos-activos"].includes(type) && (
                                <label className={styles.field}>
                                    Estado
                                    <select
                                        className={styles.control}
                                        value={v_estado}
                                        onChange={(e) => fn_asignarEstado(e.target.value)}
                                        disabled={v_estaOcupado}
                                    >
                                        {[
                                            ...new Set([
                                                ...(v_definicion.states || ["ACTIVO", "INACTIVO"]),
                                                v_estado,
                                            ]),
                                        ].map((s) => (
                                            <option key={s} value={s}>
                                                {fn_obtenerEtiquetaEstado(s)}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            )}
                        </div>
                    </section>
                    <aside className={styles.card} hidden>
                        <h3>Resumen</h3>
                        {v_esDesdeRrhh && (
                            <p className={styles.muted}>
                                La unidad se actualiza desde RRHH. Puedes revisar las responsabilidades y los
                                ajustes del equipo sin perder su origen institucional.
                            </p>
                        )}
                        {["activos", "dispositivos"].includes(type) && !v_datos.inventarioReferencia && (
                            <p className={styles.error}>
                                Número ingresado manualmente. Selecciona el bien de su tarjeta para vincularlo
                                al inventario institucional.
                            </p>
                        )}
                        <p>{v_nombre || v_definicion.singular}</p>
                        <p className={styles.muted}>
                            {v_contexto!.teams.find((t) => t.id === v_equipoId)?.nombre ||
                                "Administración institucional"}
                        </p>
                        <p className={styles.muted}>
                            El cambio se registrará a nombre de {v_contexto!.actor.nombre}. El historial
                            conservará la fecha y el resultado de la operación.
                        </p>
                        {v_contexto!.actor.admin && (
                            <p className={styles.muted}>
                                Antes de aplicar el cambio revisarás dos confirmaciones.
                            </p>
                        )}
                    </aside>
                </div>
                {v_error && (
                    <p role="alert" className={styles.error} style={{ margin: "0 22px 14px" }}>
                        {v_error}
                    </p>
                )}
                {v_esDesdeRrhh && (
                    <p className={sheet.callout} style={{ margin: "0 22px 14px" }}>
                        La unidad se actualiza desde RRHH; puedes ajustar responsabilidades sin perder su
                        origen.
                    </p>
                )}
                {
                    <footer className={sheet.foot}>
                        <p>
                            Se registrará a nombre de {v_contexto!.actor.nombre}
                            {v_contexto!.actor.admin
                                ? "; antes de aplicarlo revisarás dos confirmaciones."
                                : "."}
                        </p>
                        <div className={sheet.footActions}>
                            <Boton
                                type="button"
                                variant="outlined"
                                onClick={onClose}
                                state={v_estaOcupado ? "disabled" : "default"}
                            >
                                Cancelar
                            </Boton>
                            <Boton type="submit" state={v_estaOcupado ? "loading" : "default"}>
                                {record ? "Guardar cambios" : "Registrar"}
                            </Boton>
                        </div>
                    </footer>
                }
            </form>
        </dialog>
    );
}
