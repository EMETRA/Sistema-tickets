"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { texto } from "@/compartido/plataforma/forms";
import { queryErrorMessage, usePlatformQuery } from "@/compartido/plataforma/query";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AccessNavigation } from "@/components/molecules/AccessNavigation/AccessNavigation";
import { AccessChoices as Multi } from "@/features/accesos/componentes/AccessChoices/AccessChoices";
import { ACCESS_TABS, accessTab, type AccessTab } from "@/compartido/plataforma/access-navigation";
import { Button } from "@/components/atoms/Button";
import { usePlatform } from "@/compartido/plataforma/context";
import { platformCommand } from "@/compartido/plataforma/client";
import { ResourceWorkspace } from "@/features/registros/componentes/ResourceWorkspace/ResourceWorkspace";
import MOD06 from "@/features/accesos/pantallas/MOD06";
import { ModuleAccessGate } from "@/components/organisms/ModuleAccessGate/ModuleAccessGate";
import { PlatformField } from "@/components/molecules/PlatformField/PlatformField";
import styles from "@/components/templates/PlatformPage/PlatformPage.module.scss";
import access from "./AccessWorkspace.module.scss";
import { PopOver } from "@/components/atoms/PopOver";
import { Skeleton } from "@/components/atoms/Skeleton";
type Named = { id: number; nombre: string; descripcion: string };
// Mismas reglas que el API (platform.rbac.ts): nombre ≤ 100, descripción ≤ 255 (vacía = nombre).
const accessSchema = z.object({
    nombre: texto("Nombre", { requerido: true, max: 100 }),
    descripcion: texto("Descripción", { max: 255 }),
});
type AccessValues = z.infer<typeof accessSchema>;
type Catalog = {
    version: number;
    profiles: Named[];
    roles: Named[];
    permissions: Named[];
    users: Named[];
    usersTruncated?: boolean;
    profileRoles: { perfilId: number; rolId: number }[];
    rolePermissions: { rolId: number; permisoId: number }[];
    userRoles: { usuarioId: number; rolId: number }[];
    userPermissions: { usuarioId: number; permisoId: number }[];
};
type Effective = {
    usuarioId: number;
    perfilId: number | null;
    roles: number[];
    rolesAdicionales: number[];
    permisosAdicionales: number[];
    permisos: Named[];
};
export function AccessWorkspace() {
    const params = useSearchParams();
    const { data } = usePlatform();
    const tab = accessTab(params.get("tab"));
    if (tab === "corporate")
        return (
            <section className={styles.page}>
                <AccessNavigation active="corporate" admin={!!data?.actor.admin} corporate />
                <ModuleAccessGate moduleId="mod06">
                    <MOD06 />
                </ModuleAccessGate>
            </section>
        );
    if (!data?.actor.admin) return <p role="alert">No tienes permiso para administrar estos accesos.</p>;
    return <AccessCatalog key={tab} tab={tab} />;
}
function AccessCatalog({ tab }: { tab: AccessTab }) {
    const [copyOpen, setCopyOpen] = useState(false);
    // «Copiar accesos» es una tarea ocasional; se abre bajo demanda.
    const wrapCopy = (panel: React.ReactNode) => (
        <PopOver
            isOpen={copyOpen}
            onClose={() => setCopyOpen(false)}
            ariaLabel="Copiar accesos"
            className={access.copyDialog}
        >
            <button
                type="button"
                className={access.close}
                onClick={() => setCopyOpen(false)}
                aria-label="Cerrar copia de accesos"
            >
                ×
            </button>
            {panel}
        </PopOver>
    );
    const { data: context, refresh } = usePlatform(),
        [query, setQuery] = useState(""),
        [actionError, setError] = useState(""),
        [message, setMessage] = useState(""),
        [revision, setRevision] = useState(0),
        [editing, setEditing] = useState<Named | null | undefined>(),
        [target, setTarget] = useState<unknown>(""),
        [source, setSource] = useState<unknown>(""),
        [busy, setBusy] = useState(false),
        accessForm = useForm<AccessValues>({
            resolver: zodResolver(accessSchema),
            defaultValues: { nombre: "", descripcion: "" },
        });
    const dialog = useRef<HTMLDialogElement>(null),
        [related, setRelated] = useState<number[]>([]);
    const catalogQuery = usePlatformQuery<Catalog>("/rbac", { revision });
    const catalog = catalogQuery.data ?? null;
    const effectiveQuery = usePlatformQuery<Effective>(target ? "/rbac/effective?user=" + target : null, {
        revision,
    });
    const effective = effectiveQuery.data ?? null;
    // Lo que se edita parte de los accesos vigentes de la persona elegida; cambia al elegir a otra.
    const draftKey = String(target) + ":" + effectiveQuery.dataUpdatedAt;
    const [draft, setDraft] = useState<{
        key: string;
        profile: string;
        roles: number[];
        permissions: number[];
    } | null>(null);
    const base = {
        key: draftKey,
        profile: effective?.perfilId ? String(effective.perfilId) : "",
        roles: effective?.rolesAdicionales ?? [],
        permissions: effective?.permisosAdicionales ?? [],
    };
    const current = draft?.key === draftKey ? draft : base;
    const { profile, roles, permissions } = current;
    const setProfile = (value: string) => setDraft({ ...current, profile: value });
    const setRoles = (value: number[]) => setDraft({ ...current, roles: value });
    const setPermissions = (value: number[]) => setDraft({ ...current, permissions: value });
    const previewQuery = usePlatformQuery<{ agregar: Named[]; retirar: Named[]; origen: Effective }>(
        source && target ? "/rbac/preview?source=" + source + "&target=" + target : null,
        { revision },
    );
    const preview = previewQuery.data ?? null;
    const error =
        actionError || queryErrorMessage(catalogQuery.error || effectiveQuery.error || previewQuery.error);
    useEffect(() => {
        if (editing !== undefined) dialog.current?.showModal();
    }, [editing]);
    function edit(row: Named | null) {
        accessForm.reset({ nombre: row?.nombre || "", descripcion: row?.descripcion || "" });
        setRelated(
            tab === "profiles"
                ? catalog!.profileRoles.filter((x) => x.perfilId === row?.id).map((x) => x.rolId)
                : tab === "roles"
                  ? catalog!.rolePermissions.filter((x) => x.rolId === row?.id).map((x) => x.permisoId)
                  : [],
        );
        setEditing(row);
    }
    async function command(action: string, payload: Record<string, unknown>, label: string) {
        if (!catalog || busy) return;
        setBusy(true);
        setError("");
        try {
            await platformCommand(
                "/rbac/" + action,
                "POST",
                { version: catalog.version, data: payload },
                true,
                label,
            );
            setMessage("Los accesos se actualizaron. Se aplicarán con la siguiente validación de sesión.");
            setRevision((n) => n + 1);
            setEditing(undefined);
            await refresh();
        } catch (e) {
            setError(e instanceof Error ? e.message : "No se pudieron actualizar los accesos.");
        } finally {
            setBusy(false);
        }
    }
    if (!catalog)
        return (
            <section className={styles.page}>
                <AccessNavigation active={tab} admin={!!context?.actor.admin} />
                <div className={styles.card}>
                    {error ? (
                        <p role="alert" className={styles.error}>
                            {error}
                            <button onClick={() => setRevision((n) => n + 1)}>Reintentar</button>
                        </p>
                    ) : (
                        <Skeleton variant="table" rows={6} label="Consultando el catálogo de accesos…" />
                    )}
                </div>
            </section>
        );
    const named =
        tab === "profiles" ? catalog.profiles : tab === "roles" ? catalog.roles : catalog.permissions;
    const filtered = named.filter((row) =>
        (row.nombre + " " + (row.descripcion || ""))
            .toLocaleLowerCase("es-GT")
            .includes(query.trim().toLocaleLowerCase("es-GT")),
    );
    return (
        <section className={styles.page}>
            <AccessNavigation active={tab} admin={!!context?.actor.admin} />
            <div className={styles.toolbar}>
                <div>
                    <h2>{ACCESS_TABS.find((item) => item.id === tab)?.label}</h2>
                    <p className={styles.muted}>{ACCESS_TABS.find((item) => item.id === tab)?.description}</p>
                </div>
                <span className={styles.chip}>Perfil → Roles → Permisos de módulos</span>
            </div>
            {error && (
                <p role="alert" className={styles.error}>
                    {error}
                </p>
            )}
            {message && (
                <p role="status" className={styles.success}>
                    {message}
                </p>
            )}
            {tab === "modules" ? (
                <ResourceWorkspace group="accesos" types={["modulos"]} />
            ) : tab === "users" ? (
                <div>
                    <section className={styles.card}>
                        {
                            <div className={access.sectionHead}>
                                <h2>Accesos del colaborador</h2>
                                <Button variant="outlined" onClick={() => setCopyOpen(true)}>
                                    Copiar accesos de otro colaborador
                                </Button>
                            </div>
                        }
                        <PlatformField
                            field={{
                                key: "usuarioDestinoId",
                                label: "Colaborador",
                                type: "user",
                            }}
                            value={target}
                            onChange={setTarget}
                        />
                        {effective && (
                            <div className={styles.page}>
                                <label className={styles.field}>
                                    Perfil base
                                    <select
                                        className={styles.control}
                                        value={profile}
                                        onChange={(e) => setProfile(e.target.value)}
                                    >
                                        <option value="">Sin perfil · permisos individuales</option>
                                        {catalog.profiles.map((o) => (
                                            <option key={o.id} value={o.id}>
                                                {o.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                                <Multi
                                    label="Roles adicionales al perfil"
                                    options={catalog.roles}
                                    value={roles}
                                    onChange={setRoles}
                                />
                                <Multi
                                    label="Permisos individuales adicionales"
                                    options={catalog.permissions}
                                    value={permissions}
                                    onChange={setPermissions}
                                />
                                <Button
                                    state={busy ? "loading" : "default"}
                                    onClick={() =>
                                        void command(
                                            "user-access",
                                            {
                                                usuarioId: Number(target),
                                                perfilId: profile ? Number(profile) : null,
                                                roles,
                                                permisos: permissions,
                                            },
                                            "Actualizar accesos del colaborador",
                                        )
                                    }
                                >
                                    Revisar y guardar accesos
                                </Button>
                                <h3>Permisos efectivos actuales</h3>
                                <ul className={styles.timeline}>
                                    {effective.permisos.map((p) => (
                                        <li key={p.id}>{p.nombre}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </section>
                    {wrapCopy(
                        <aside className={styles.card}>
                            <h2>Copiar accesos</h2>
                            <p className={styles.muted}>
                                Crea una copia independiente de los permisos efectivos del origen. Los cambios
                                futuros del origen no modificarán esta copia. Reemplaza el perfil y los extras
                                del destino.
                            </p>
                            <PlatformField
                                field={{
                                    key: "copiarUsuarioId",
                                    label: "Colaborador de origen",
                                    type: "user",
                                }}
                                value={source}
                                onChange={setSource}
                            />
                            {preview && (
                                <>
                                    <h3>Impacto en el destino</h3>
                                    <p className={styles.muted}>
                                        {preview.agregar.length} permisos se agregan ·{" "}
                                        {preview.retirar.length} se retiran.
                                    </p>
                                    <details>
                                        <summary>Ver detalle de cambios</summary>
                                        <h4>Agregar</h4>
                                        {preview.agregar.map((p) => (
                                            <p key={p.id}>{p.nombre}</p>
                                        ))}
                                        <h4>Retirar</h4>
                                        {preview.retirar.map((p) => (
                                            <p key={p.id}>{p.nombre}</p>
                                        ))}
                                    </details>
                                    <Button
                                        state={busy ? "loading" : source === target ? "disabled" : "default"}
                                        onClick={() =>
                                            void command(
                                                "user-access",
                                                {
                                                    usuarioId: Number(target),
                                                    copiarUsuarioId: Number(source),
                                                },
                                                "Reemplazar accesos mediante copia independiente",
                                            )
                                        }
                                    >
                                        Revisar copia
                                    </Button>
                                </>
                            )}
                        </aside>,
                    )}
                </div>
            ) : (
                <>
                    <div className={styles.toolbar}>
                        <label className={styles.search}>
                            Buscar
                            <input
                                className={styles.control}
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                            />
                        </label>
                        <Button onClick={() => edit(null)}>
                            Crear {tab === "profiles" ? "perfil" : tab === "roles" ? "rol" : "permiso"}
                        </Button>
                    </div>
                    <div className={styles.tableRegion}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Nombre</th>
                                    <th>Descripción</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((o) => (
                                    <tr key={o.id}>
                                        <td>{o.nombre}</td>
                                        <td>{o.descripcion}</td>
                                        <td>
                                            <button className={styles.link} onClick={() => edit(o)}>
                                                Editar y ver relaciones
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {!filtered.length && (
                                    <tr>
                                        <td colSpan={3}>
                                            {query
                                                ? "No hay resultados para esta búsqueda."
                                                : "Este catálogo todavía no tiene registros."}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
            {editing !== undefined && (
                <dialog
                    ref={dialog}
                    className={styles.dialog}
                    aria-labelledby="access-editor-title"
                    onCancel={(e) => {
                        e.preventDefault();
                        if (!busy) setEditing(undefined);
                    }}
                >
                    <div className={styles.dialogHeader}>
                        <h2 id="access-editor-title">
                            {editing ? "Editar" : "Crear"}{" "}
                            {tab === "profiles" ? "perfil" : tab === "roles" ? "rol" : "permiso"}
                        </h2>
                        <Button
                            variant="outlined"
                            state={busy ? "disabled" : "default"}
                            onClick={() => setEditing(undefined)}
                        >
                            Cerrar
                        </Button>
                    </div>
                    <div className={styles.dialogBody}>
                        {error && <p className={styles.error}>{error}</p>}
                        <form
                            className={styles.formGrid}
                            noValidate
                            onSubmit={accessForm.handleSubmit(({ nombre, descripcion }) =>
                                command(
                                    tab,
                                    {
                                        ...(editing ? { id: editing.id } : {}),
                                        nombre,
                                        // Sin descripción, el API usa el nombre.
                                        descripcion: descripcion || nombre,
                                    },
                                    "Guardar " + nombre,
                                ),
                            )}
                        >
                            <label className={styles.field}>
                                Nombre
                                <input
                                    className={styles.control}
                                    {...accessForm.register("nombre")}
                                    // Solo lectura (no disabled): los permisos del sistema conservan su nombre al enviar.
                                    readOnly={
                                        !!editing &&
                                        tab === "permissions" &&
                                        /^(TICKETS_|VIVI_)/.test(editing.nombre)
                                    }
                                    maxLength={100}
                                    aria-invalid={!!accessForm.formState.errors.nombre}
                                />
                                {accessForm.formState.errors.nombre && (
                                    <span role="alert" className={styles.error}>
                                        {accessForm.formState.errors.nombre.message}
                                    </span>
                                )}
                            </label>
                            <label className={styles.field}>
                                Descripción
                                <input
                                    className={styles.control}
                                    {...accessForm.register("descripcion")}
                                    maxLength={255}
                                    placeholder="Opcional: si la dejas vacía se usa el nombre"
                                    aria-invalid={!!accessForm.formState.errors.descripcion}
                                />
                                {accessForm.formState.errors.descripcion && (
                                    <span role="alert" className={styles.error}>
                                        {accessForm.formState.errors.descripcion.message}
                                    </span>
                                )}
                            </label>
                            <Button type="submit" state={busy ? "loading" : "default"}>
                                Guardar datos
                            </Button>
                        </form>
                        {!editing && tab !== "permissions" && (
                            <p className={styles.muted}>
                                Guarda primero los datos. Luego abre «Editar y ver relaciones» para asignar{" "}
                                {tab === "profiles" ? "los roles del perfil" : "los permisos del rol"}.
                            </p>
                        )}
                        {editing && tab !== "permissions" && (
                            <>
                                <Multi
                                    label={tab === "profiles" ? "Roles del perfil" : "Permisos del rol"}
                                    options={tab === "profiles" ? catalog.roles : catalog.permissions}
                                    value={related}
                                    onChange={setRelated}
                                />
                                <Button
                                    state={busy ? "loading" : "default"}
                                    onClick={() =>
                                        void command(
                                            tab === "profiles" ? "profile-roles" : "role-permissions",
                                            tab === "profiles"
                                                ? {
                                                      perfilId: editing.id,
                                                      roles: related,
                                                  }
                                                : {
                                                      rolId: editing.id,
                                                      permisos: related,
                                                  },
                                            "Reemplazar relaciones de " + editing.nombre,
                                        )
                                    }
                                >
                                    Revisar relaciones
                                </Button>
                            </>
                        )}
                        {editing && (
                            <Button
                                variant="outlined"
                                state={busy ? "disabled" : "default"}
                                onClick={() =>
                                    void command(
                                        tab,
                                        { id: editing.id, eliminar: true },
                                        "Eliminar acceso sin asignaciones: " + editing.nombre,
                                    )
                                }
                            >
                                Eliminar si no está asignado
                            </Button>
                        )}
                    </div>
                </dialog>
            )}
            <p className={styles.muted}>
                Los cambios de acceso quedan en el historial y requieren doble confirmación.
            </p>
        </section>
    );
}
