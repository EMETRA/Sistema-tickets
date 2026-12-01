"use client";
import { z } from "zod";
import { esquemaDatos, texto } from "@/compartido/plataforma/forms";
import type { Field } from "@/compartido/plataforma/types";
import { useQueryClient } from "@tanstack/react-query";
import { platformKey } from "@/compartido/plataforma/query";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/atoms/Button";
import { PlatformField } from "@/components/molecules/PlatformField/PlatformField";
import { MeetingPlaceField } from "@/features/calendario/componentes/MeetingFields/MeetingFields";
import { resourceDefinition } from "@/compartido/plataforma/resources";
import { usePlatform } from "@/compartido/plataforma/context";
import { InventoryPicker, inventoryClass } from "./InventoryPicker";
import { platformCommand, platformFetch } from "@/compartido/plataforma/client";
import type { PlatformRecord } from "@/compartido/plataforma/types";
import styles from "@/components/templates/PlatformPage/PlatformPage.module.scss";
import sheet from "./RecordSheet.module.scss";
import { statusLabel } from "@/compartido/utilidades/statusTone";
import { WorkspaceIcon } from "@/components/atoms/WorkspaceIcon/WorkspaceIcon";
import { PLATFORM_SECTIONS } from "@/compartido/plataforma/navigation";
/** Valida nombre y datos con zod; devuelve { campo: mensaje } (vacío si todo está bien). */
function validateRecord(values: { nombre: string; datos: Record<string, unknown> }, fields: Field[]) {
    const result = z
        .object({
            nombre: texto("Nombre", { requerido: true, max: 200, bytes: 200 }),
            datos: esquemaDatos(fields),
        })
        .safeParse(values);
    if (result.success) return {};
    const problems: Record<string, string> = {};
    for (const issue of result.error.issues) {
        const key = issue.path[0] === "datos" ? String(issue.path[1]) : String(issue.path[0]);
        problems[key] ??= issue.message;
    }
    return problems;
}

export function RecordEditor({
    type,
    record,
    initial,
    initialName,
    initialTeamId,
    onClose,
    onSaved,
}: {
    type: string;
    record?: PlatformRecord;
    initial?: Record<string, unknown>;
    initialName?: string;
    initialTeamId?: string;
    onClose: () => void;
    onSaved: (record: PlatformRecord) => void;
}) {
    const queryClient = useQueryClient();
    const { data: context } = usePlatform(),
        def = resourceDefinition(type, context!.definitions[type]),
        availableTeams = context!.teams.filter(
            (t) =>
                context!.actor.admin ||
                !["calendario", "accesos"].includes(def.group) ||
                context!.memberships.some((m) => m.equipoId === t.id && m.funcion === "JEFATURA"),
        ),
        dialog = useRef<HTMLDialogElement>(null),
        busyRef = useRef(false);
    const [searchInventory, setSearchInventory] = useState(false);
    const [nombre, setNombre] = useState(record?.nombre || initialName || ""),
        [equipoId, setEquipo] = useState(record?.equipoId || initialTeamId || availableTeams[0]?.id || ""),
        [visibilidad, setVisibility] = useState(
            record?.visibilidad || (type === "solicitudes" ? "PRIVADA" : "EQUIPO"),
        ),
        [estado, setEstado] = useState(
            record?.estado || def.states?.[0] || (type === "solicitudes" ? "PENDIENTE" : "ACTIVO"),
        ),
        [datos, setDatos] = useState<Record<string, unknown>>(
            record?.datos || {
                ...(type === "dispositivos" ? { x: 120, y: 100 } : {}),
                ...initial,
            },
        ),
        [busy, setBusy] = useState(false),
        [error, setError] = useState(""),
        // Mensajes por campo (validación zod con las mismas reglas que el API).
        [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    useEffect(() => {
        dialog.current?.showModal();
    }, []);
    const fields = def.fields.filter(
        (f) =>
            (f.key !== "activoId" || context!.definitions.activos?.actions.LEER) &&
            !["x", "y", "planoX", "planoY", "inventarioReferencia"].includes(f.key),
    );
    const fromHr = ["equipos", "miembros"].includes(type) && !!record?.datos._rrhh;
    async function changeField(key: string, value: unknown) {
        setDatos((p) => ({ ...p, [key]: value }));
        if (fieldErrors[key]) setFieldErrors(({ [key]: _omit, ...rest }) => rest);
        if (type === "dispositivos" && key === "activoId" && value) {
            try {
                const asset = await platformFetch<PlatformRecord>("/records/activos/" + value);
                setNombre(asset.nombre);
                setDatos((p) => ({
                    ...p,
                    numeroInventario: asset.datos.numeroInventario,
                    inventarioReferencia: asset.datos.inventarioReferencia,
                    serie: asset.datos.serie,
                    modelo: asset.datos.modelo,
                }));
            } catch {
                setError("No se pudo cargar la ficha vinculada. Reintenta antes de guardar.");
            }
        }
    }
    async function save(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busyRef.current) return;
        const problems = validateRecord({ nombre, datos }, fields);
        setFieldErrors(problems);
        const firstInvalid = Object.keys(problems)[0];
        if (firstInvalid) {
            setError("Revisa los campos marcados antes de guardar.");
            dialog.current
                ?.querySelector<HTMLElement>(`[data-field="${firstInvalid}"] :is(input, select, textarea)`)
                ?.focus();
            return;
        }
        busyRef.current = true;
        setBusy(true);
        setError("");
        try {
            const saved = await platformCommand<PlatformRecord>(
                "/records/" + type + (record ? "/" + record.id : ""),
                record ? "PATCH" : "POST",
                {
                    ...(record ? { version: record.version } : {}),
                    data: {
                        nombre,
                        equipoId: ["equipos", "modulos"].includes(type) ? null : equipoId,
                        visibilidad,
                        estado,
                        datos,
                    },
                },
                context!.actor.admin,
                (record ? "Actualizar " : "Registrar ") + def.singular,
            );
            // La ficha abierta y las listas se actualizan con lo guardado.
            queryClient.setQueryData(platformKey("/records/" + type + "/" + saved.id), saved);
            void queryClient.invalidateQueries({ queryKey: ["platform"] });
            onSaved(saved);
        } catch (e) {
            setError(
                e instanceof Error
                    ? e.message
                    : "No se pudo guardar. Conserva los datos e intenta nuevamente.",
            );
        } finally {
            busyRef.current = false;
            setBusy(false);
        }
    }
    const sectionIcon =
        PLATFORM_SECTIONS.find((s) => s.id === def.group)?.iconName || "table-cells-large-solid";
    return (
        <dialog
            ref={dialog}
            className={`${styles.dialog} ${sheet.sheet}`}
            aria-labelledby="record-editor-title"
            onCancel={(e) => {
                e.preventDefault();
                if (!busy) onClose();
            }}
        >
            {
                <header className={sheet.head}>
                    <span className={sheet.icon} aria-hidden="true">
                        <WorkspaceIcon name={sectionIcon} size={20} />
                    </span>
                    <div className={sheet.titles}>
                        <p className={sheet.kind}>{record ? "Editar" : "Nuevo registro"}</p>
                        <h2 id="record-editor-title">
                            {record ? record.nombre : "Registrar " + def.singular.toLowerCase()}
                        </h2>
                        <p className={sheet.sub}>{def.singular} · Los campos con * son obligatorios.</p>
                    </div>
                    <button
                        type="button"
                        className={sheet.close}
                        onClick={onClose}
                        disabled={busy}
                        aria-label="Cerrar formulario"
                    >
                        ×
                    </button>
                </header>
            }
            {!record &&
                !datos.inventarioReferencia &&
                def.actions.LEER &&
                ["activos", "dispositivos"].includes(type) && (
                    <section className={styles.card} style={{ margin: "14px 22px 0" }}>
                        {!searchInventory ? (
                            <Button type="button" variant="outlined" onClick={() => setSearchInventory(true)}>
                                Buscar un bien en Activos Fijos
                            </Button>
                        ) : (
                            <InventoryPicker
                                type={type}
                                onSelect={(item) => {
                                    setNombre(
                                        item.descripcion.slice(0, 200) || "Bien " + item.numeroInventario,
                                    );
                                    const clase = inventoryClass(item.descripcion, type === "dispositivos");
                                    setDatos((p) => ({
                                        ...p,
                                        inventarioReferencia: item.referencia,
                                        numeroInventario: item.numeroInventario,
                                        serie: item.serie,
                                        modelo: item.modelo,
                                        ...(clase ? { clase } : {}),
                                        ...(type === "activos" ? { detalle: item.descripcion } : {}),
                                    }));
                                }}
                            />
                        )}
                    </section>
                )}
            {typeof datos.inventarioReferencia === "string" && (
                <p role="status" className={sheet.callout} style={{ margin: "14px 22px 0" }}>
                    Vinculado al bien institucional {String(datos.numeroInventario)}. Revisa el tipo sugerido,
                    la instalación y el responsable técnico; en red confirma también los puertos reales.
                </p>
            )}
            <form onSubmit={save} className={sheet.form}>
                <div>
                    <section>
                        <div className={sheet.formBody}>
                            <label className={styles.field} data-field="nombre">
                                Nombre *
                                <input
                                    className={styles.control}
                                    value={nombre}
                                    onChange={(e) => {
                                        setNombre(e.target.value);
                                        if (fieldErrors.nombre)
                                            setFieldErrors(({ nombre: _omit, ...rest }) => rest);
                                    }}
                                    maxLength={200}
                                    required
                                    disabled={busy}
                                    aria-invalid={!!fieldErrors.nombre}
                                />
                                {fieldErrors.nombre && (
                                    <span role="alert" className={styles.error}>
                                        {fieldErrors.nombre}
                                    </span>
                                )}
                            </label>
                            {!["equipos", "modulos"].includes(type) && (
                                <label className={styles.field}>
                                    Equipo de trabajo *
                                    <select
                                        className={styles.control}
                                        aria-label="Equipo de trabajo"
                                        value={equipoId}
                                        onChange={(e) => setEquipo(e.target.value)}
                                        required
                                        disabled={busy || fromHr}
                                    >
                                        <option value="">Seleccionar…</option>
                                        {availableTeams.map((t) => (
                                            <option key={t.id} value={t.id}>
                                                {t.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            )}
                            {fields.map((field) =>
                                type === "actividades" && field.key === "lugar" ? (
                                    <MeetingPlaceField
                                        key={field.key}
                                        value={datos.lugar}
                                        disabled={busy}
                                        onChange={(value) => void changeField("lugar", value)}
                                    />
                                ) : (
                                    <PlatformField
                                        key={field.key}
                                        field={field}
                                        value={datos[field.key]}
                                        disabled={
                                            busy ||
                                            (field.key === "numeroInventario" &&
                                                !!datos.inventarioReferencia) ||
                                            (fromHr && field.key === "unidadRh") ||
                                            (type === "miembros" &&
                                                Boolean(record) &&
                                                field.key === "usuarioId")
                                        }
                                        onChange={(value) => void changeField(field.key, value)}
                                        error={fieldErrors[field.key]}
                                    />
                                ),
                            )}
                            {type === "actividades" && (
                                <label className={styles.field}>
                                    ¿Quién puede verla?
                                    <select
                                        className={styles.control}
                                        value={visibilidad}
                                        onChange={(e) => setVisibility(e.target.value)}
                                        disabled={busy}
                                    >
                                        <option value="EQUIPO">Mi equipo · la ve todo el equipo</option>
                                        <option value="PRIVADA">Personal · solo la veo yo</option>
                                        {context!.actor.admin && (
                                            <option value="EMPRESA">Toda la empresa</option>
                                        )}
                                    </select>
                                    {/* En el API, agregar participantes no les da acceso: la visibilidad decide quién la ve. */}
                                    {visibilidad !== "EMPRESA" &&
                                        Array.isArray(datos.participantes) &&
                                        datos.participantes.length > 0 && (
                                            <small className={styles.muted} role="note">
                                                {visibilidad === "PRIVADA"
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
                                        value={estado}
                                        onChange={(e) => setEstado(e.target.value)}
                                        disabled={busy}
                                    >
                                        {[
                                            ...new Set([...(def.states || ["ACTIVO", "INACTIVO"]), estado]),
                                        ].map((s) => (
                                            <option key={s} value={s}>
                                                {statusLabel(s)}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            )}
                        </div>
                    </section>
                    <aside className={styles.card} hidden>
                        <h3>Resumen</h3>
                        {fromHr && (
                            <p className={styles.muted}>
                                La unidad se actualiza desde RRHH. Puedes revisar las responsabilidades y los
                                ajustes del equipo sin perder su origen institucional.
                            </p>
                        )}
                        {["activos", "dispositivos"].includes(type) && !datos.inventarioReferencia && (
                            <p className={styles.error}>
                                Número ingresado manualmente. Selecciona el bien de su tarjeta para vincularlo
                                al inventario institucional.
                            </p>
                        )}
                        <p>{nombre || def.singular}</p>
                        <p className={styles.muted}>
                            {context!.teams.find((t) => t.id === equipoId)?.nombre ||
                                "Administración institucional"}
                        </p>
                        <p className={styles.muted}>
                            El cambio se registrará a nombre de {context!.actor.nombre}. El historial
                            conservará la fecha y el resultado de la operación.
                        </p>
                        {context!.actor.admin && (
                            <p className={styles.muted}>
                                Antes de aplicar el cambio revisarás dos confirmaciones.
                            </p>
                        )}
                    </aside>
                </div>
                {error && (
                    <p role="alert" className={styles.error} style={{ margin: "0 22px 14px" }}>
                        {error}
                    </p>
                )}
                {fromHr && (
                    <p className={sheet.callout} style={{ margin: "0 22px 14px" }}>
                        La unidad se actualiza desde RRHH; puedes ajustar responsabilidades sin perder su
                        origen.
                    </p>
                )}
                {
                    <footer className={sheet.foot}>
                        <p>
                            Se registrará a nombre de {context!.actor.nombre}
                            {context!.actor.admin
                                ? "; antes de aplicarlo revisarás dos confirmaciones."
                                : "."}
                        </p>
                        <div className={sheet.footActions}>
                            <Button
                                type="button"
                                variant="outlined"
                                onClick={onClose}
                                state={busy ? "disabled" : "default"}
                            >
                                Cancelar
                            </Button>
                            <Button type="submit" state={busy ? "loading" : "default"}>
                                {record ? "Guardar cambios" : "Registrar"}
                            </Button>
                        </div>
                    </footer>
                }
            </form>
        </dialog>
    );
}
