"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { fn_crearEsquemaTexto } from "@/compartido/plataforma/formularios";
import { fn_obtenerMensajeErrorConsulta, useConsultaPlataforma } from "@/compartido/plataforma/consulta";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { NavegacionAcceso } from "@/components/molecules/NavegacionAcceso/NavegacionAcceso";
import { OpcionesAcceso as Multi } from "@/features/accesos/componentes/OpcionesAcceso/OpcionesAcceso";
import {
    PESTANAS_ACCESO,
    fn_obtenerPestanaAcceso,
    type PestanaAcceso,
} from "@/compartido/plataforma/navegacionAcceso";
import { Boton } from "@/components/atoms/Boton";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import { fn_ejecutarComandoPlataforma } from "@/compartido/plataforma/cliente";
import { EspacioRecurso } from "@/features/registros/componentes/EspacioRecurso/EspacioRecurso";
import MOD06 from "@/features/accesos/pantallas/MOD06";
import { CompuertaAccesoModulo } from "@/components/organisms/CompuertaAccesoModulo/CompuertaAccesoModulo";
import { CampoPlataforma } from "@/components/molecules/CampoPlataforma/CampoPlataforma";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import access from "./EspacioAcceso.module.scss";
import { VentanaEmergente } from "@/components/atoms/VentanaEmergente";
import { Esqueleto } from "@/components/atoms/Esqueleto";
type Nombrado = { id: number; nombre: string; descripcion: string };
// Mismas reglas que el API (platform.rbac.ts): nombre ≤ 100, descripción ≤ 255 (vacía = nombre).
const ESQUEMA_ACCESO = z.object({
    nombre: fn_crearEsquemaTexto("Nombre", { requerido: true, max: 100 }),
    descripcion: fn_crearEsquemaTexto("Descripción", { max: 255 }),
});
type ValoresAcceso = z.infer<typeof ESQUEMA_ACCESO>;
type Catalogo = {
    version: number;
    profiles: Nombrado[];
    roles: Nombrado[];
    permissions: Nombrado[];
    users: Nombrado[];
    usersTruncated?: boolean;
    profileRoles: { perfilId: number; rolId: number }[];
    rolePermissions: { rolId: number; permisoId: number }[];
    userRoles: { usuarioId: number; rolId: number }[];
    userPermissions: { usuarioId: number; permisoId: number }[];
};
type Efectivo = {
    usuarioId: number;
    perfilId: number | null;
    roles: number[];
    rolesAdicionales: number[];
    permisosAdicionales: number[];
    permisos: Nombrado[];
};
export function EspacioAcceso() {
    const v_parametros = useSearchParams();
    const { data: v_datos } = usePlataforma();
    const v_pestana = fn_obtenerPestanaAcceso(v_parametros.get("tab"));
    if (v_pestana === "corporate")
        return (
            <section className={styles.page}>
                <NavegacionAcceso active="corporate" admin={!!v_datos?.actor.admin} corporate />
                <CompuertaAccesoModulo moduleId="mod06">
                    <MOD06 />
                </CompuertaAccesoModulo>
            </section>
        );
    if (!v_datos?.actor.admin) return <p role="alert">No tienes permiso para administrar estos accesos.</p>;
    return <CatalogoAcceso key={v_pestana} tab={v_pestana} />;
}
function CatalogoAcceso({ tab }: { tab: PestanaAcceso }) {
    const [v_estaCopiaAbierta, fn_asignarEstaCopiaAbierta] = useState(false);
    // «Copiar accesos» es una tarea ocasional; se abre bajo demanda.
    const fn_envolverCopia = (panel: React.ReactNode) => (
        <VentanaEmergente
            isOpen={v_estaCopiaAbierta}
            onClose={() => fn_asignarEstaCopiaAbierta(false)}
            ariaLabel="Copiar accesos"
            className={access.copyDialog}
        >
            <button
                type="button"
                className={access.close}
                onClick={() => fn_asignarEstaCopiaAbierta(false)}
                aria-label="Cerrar copia de accesos"
            >
                ×
            </button>
            {panel}
        </VentanaEmergente>
    );
    const { data: v_contexto, refresh: fn_actualizar } = usePlataforma(),
        [v_consulta, fn_asignarConsulta] = useState(""),
        [v_errorAccion, fn_asignarErrorAccion] = useState(""),
        [v_mensaje, fn_asignarMensaje] = useState(""),
        [v_revision, fn_asignarRevision] = useState(0),
        [v_editando, fn_asignarEditando] = useState<Nombrado | null | undefined>(),
        [v_destino, fn_asignarDestino] = useState<unknown>(""),
        [v_fuente, fn_asignarFuente] = useState<unknown>(""),
        [v_estaOcupado, fn_asignarEstaOcupado] = useState(false),
        v_formularioAcceso = useForm<ValoresAcceso>({
            resolver: zodResolver(ESQUEMA_ACCESO),
            defaultValues: { nombre: "", descripcion: "" },
        });
    const v_dialogo = useRef<HTMLDialogElement>(null),
        [v_relacionado, fn_asignarRelacionado] = useState<number[]>([]);
    const v_consultaCatalogo = useConsultaPlataforma<Catalogo>("/rbac", { revision: v_revision });
    const v_catalogo = v_consultaCatalogo.data ?? null;
    const v_consultaEfectiva = useConsultaPlataforma<Efectivo>(
        v_destino ? "/rbac/effective?user=" + v_destino : null,
        {
            revision: v_revision,
        },
    );
    const v_efectivo = v_consultaEfectiva.data ?? null;
    // Lo que se edita parte de los accesos vigentes de la persona elegida; cambia al elegir a otra.
    const v_claveBorrador = String(v_destino) + ":" + v_consultaEfectiva.dataUpdatedAt;
    const [v_borrador, fn_asignarBorrador] = useState<{
        key: string;
        profile: string;
        roles: number[];
        permissions: number[];
    } | null>(null);
    const v_base = {
        key: v_claveBorrador,
        profile: v_efectivo?.perfilId ? String(v_efectivo.perfilId) : "",
        roles: v_efectivo?.rolesAdicionales ?? [],
        permissions: v_efectivo?.permisosAdicionales ?? [],
    };
    const v_actual = v_borrador?.key === v_claveBorrador ? v_borrador : v_base;
    const { profile: v_perfil, roles: v_roles, permissions: v_permisos } = v_actual;
    const fn_asignarPerfil = (value: string) => fn_asignarBorrador({ ...v_actual, profile: value });
    const fn_asignarRoles = (value: number[]) => fn_asignarBorrador({ ...v_actual, roles: value });
    const fn_asignarPermisos = (value: number[]) => fn_asignarBorrador({ ...v_actual, permissions: value });
    const v_consultaVistaPrevia = useConsultaPlataforma<{
        agregar: Nombrado[];
        retirar: Nombrado[];
        origen: Efectivo;
    }>(v_fuente && v_destino ? "/rbac/preview?source=" + v_fuente + "&target=" + v_destino : null, {
        revision: v_revision,
    });
    const v_vistaPrevia = v_consultaVistaPrevia.data ?? null;
    const v_error =
        v_errorAccion ||
        fn_obtenerMensajeErrorConsulta(
            v_consultaCatalogo.error || v_consultaEfectiva.error || v_consultaVistaPrevia.error,
        );
    useEffect(() => {
        if (v_editando !== undefined) v_dialogo.current?.showModal();
    }, [v_editando]);
    function fn_editar(row: Nombrado | null) {
        v_formularioAcceso.reset({ nombre: row?.nombre || "", descripcion: row?.descripcion || "" });
        fn_asignarRelacionado(
            tab === "profiles"
                ? v_catalogo!.profileRoles.filter((x) => x.perfilId === row?.id).map((x) => x.rolId)
                : tab === "roles"
                  ? v_catalogo!.rolePermissions.filter((x) => x.rolId === row?.id).map((x) => x.permisoId)
                  : [],
        );
        fn_asignarEditando(row);
    }
    async function fn_obtenerComando(action: string, payload: Record<string, unknown>, label: string) {
        if (!v_catalogo || v_estaOcupado) return;
        fn_asignarEstaOcupado(true);
        fn_asignarErrorAccion("");
        try {
            await fn_ejecutarComandoPlataforma(
                "/rbac/" + action,
                "POST",
                { version: v_catalogo.version, data: payload },
                true,
                label,
            );
            fn_asignarMensaje(
                "Los accesos se actualizaron. Se aplicarán con la siguiente validación de sesión.",
            );
            fn_asignarRevision((n) => n + 1);
            fn_asignarEditando(undefined);
            await fn_actualizar();
        } catch (e) {
            fn_asignarErrorAccion(e instanceof Error ? e.message : "No se pudieron actualizar los accesos.");
        } finally {
            fn_asignarEstaOcupado(false);
        }
    }
    if (!v_catalogo)
        return (
            <section className={styles.page}>
                <NavegacionAcceso active={tab} admin={!!v_contexto?.actor.admin} />
                <div className={styles.card}>
                    {v_error ? (
                        <p role="alert" className={styles.error}>
                            {v_error}
                            <button onClick={() => fn_asignarRevision((n) => n + 1)}>Reintentar</button>
                        </p>
                    ) : (
                        <Esqueleto variant="table" rows={6} label="Consultando el catálogo de accesos…" />
                    )}
                </div>
            </section>
        );
    const v_nombrado =
        tab === "profiles"
            ? v_catalogo.profiles
            : tab === "roles"
              ? v_catalogo.roles
              : v_catalogo.permissions;
    const v_filtrado = v_nombrado.filter((row) =>
        (row.nombre + " " + (row.descripcion || ""))
            .toLocaleLowerCase("es-GT")
            .includes(v_consulta.trim().toLocaleLowerCase("es-GT")),
    );
    return (
        <section className={styles.page}>
            <NavegacionAcceso active={tab} admin={!!v_contexto?.actor.admin} />
            <div className={styles.toolbar}>
                <div>
                    <h2>{PESTANAS_ACCESO.find((item) => item.id === tab)?.label}</h2>
                    <p className={styles.muted}>
                        {PESTANAS_ACCESO.find((item) => item.id === tab)?.description}
                    </p>
                </div>
                <span className={styles.chip}>Perfil → Roles → Permisos de módulos</span>
            </div>
            {v_error && (
                <p role="alert" className={styles.error}>
                    {v_error}
                </p>
            )}
            {v_mensaje && (
                <p role="status" className={styles.success}>
                    {v_mensaje}
                </p>
            )}
            {tab === "modules" ? (
                <EspacioRecurso group="accesos" types={["modulos"]} />
            ) : tab === "users" ? (
                <div>
                    <section className={styles.card}>
                        {
                            <div className={access.sectionHead}>
                                <h2>Accesos del colaborador</h2>
                                <Boton variant="outlined" onClick={() => fn_asignarEstaCopiaAbierta(true)}>
                                    Copiar accesos de otro colaborador
                                </Boton>
                            </div>
                        }
                        <CampoPlataforma
                            field={{
                                key: "usuarioDestinoId",
                                label: "Colaborador",
                                type: "user",
                            }}
                            value={v_destino}
                            onChange={fn_asignarDestino}
                        />
                        {v_efectivo && (
                            <div className={styles.page}>
                                <label className={styles.field}>
                                    Perfil base
                                    <select
                                        className={styles.control}
                                        value={v_perfil}
                                        onChange={(e) => fn_asignarPerfil(e.target.value)}
                                    >
                                        <option value="">Sin perfil · permisos individuales</option>
                                        {v_catalogo.profiles.map((o) => (
                                            <option key={o.id} value={o.id}>
                                                {o.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                                <Multi
                                    label="Roles adicionales al perfil"
                                    options={v_catalogo.roles}
                                    value={v_roles}
                                    onChange={fn_asignarRoles}
                                />
                                <Multi
                                    label="Permisos individuales adicionales"
                                    options={v_catalogo.permissions}
                                    value={v_permisos}
                                    onChange={fn_asignarPermisos}
                                />
                                <Boton
                                    state={v_estaOcupado ? "loading" : "default"}
                                    onClick={() =>
                                        void fn_obtenerComando(
                                            "user-access",
                                            {
                                                usuarioId: Number(v_destino),
                                                perfilId: v_perfil ? Number(v_perfil) : null,
                                                roles: v_roles,
                                                permisos: v_permisos,
                                            },
                                            "Actualizar accesos del colaborador",
                                        )
                                    }
                                >
                                    Revisar y guardar accesos
                                </Boton>
                                <h3>Permisos efectivos actuales</h3>
                                <ul className={styles.timeline}>
                                    {v_efectivo.permisos.map((p) => (
                                        <li key={p.id}>{p.nombre}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </section>
                    {fn_envolverCopia(
                        <aside className={styles.card}>
                            <h2>Copiar accesos</h2>
                            <p className={styles.muted}>
                                Crea una copia independiente de los permisos efectivos del origen. Los cambios
                                futuros del origen no modificarán esta copia. Reemplaza el perfil y los extras
                                del destino.
                            </p>
                            <CampoPlataforma
                                field={{
                                    key: "copiarUsuarioId",
                                    label: "Colaborador de origen",
                                    type: "user",
                                }}
                                value={v_fuente}
                                onChange={fn_asignarFuente}
                            />
                            {v_vistaPrevia && (
                                <>
                                    <h3>Impacto en el destino</h3>
                                    <p className={styles.muted}>
                                        {v_vistaPrevia.agregar.length} permisos se agregan ·{" "}
                                        {v_vistaPrevia.retirar.length} se retiran.
                                    </p>
                                    <details>
                                        <summary>Ver detalle de cambios</summary>
                                        <h4>Agregar</h4>
                                        {v_vistaPrevia.agregar.map((p) => (
                                            <p key={p.id}>{p.nombre}</p>
                                        ))}
                                        <h4>Retirar</h4>
                                        {v_vistaPrevia.retirar.map((p) => (
                                            <p key={p.id}>{p.nombre}</p>
                                        ))}
                                    </details>
                                    <Boton
                                        state={
                                            v_estaOcupado
                                                ? "loading"
                                                : v_fuente === v_destino
                                                  ? "disabled"
                                                  : "default"
                                        }
                                        onClick={() =>
                                            void fn_obtenerComando(
                                                "user-access",
                                                {
                                                    usuarioId: Number(v_destino),
                                                    copiarUsuarioId: Number(v_fuente),
                                                },
                                                "Reemplazar accesos mediante copia independiente",
                                            )
                                        }
                                    >
                                        Revisar copia
                                    </Boton>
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
                                value={v_consulta}
                                onChange={(e) => fn_asignarConsulta(e.target.value)}
                            />
                        </label>
                        <Boton onClick={() => fn_editar(null)}>
                            Crear {tab === "profiles" ? "perfil" : tab === "roles" ? "rol" : "permiso"}
                        </Boton>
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
                                {v_filtrado.map((o) => (
                                    <tr key={o.id}>
                                        <td>{o.nombre}</td>
                                        <td>{o.descripcion}</td>
                                        <td>
                                            <button className={styles.link} onClick={() => fn_editar(o)}>
                                                Editar y ver relaciones
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {!v_filtrado.length && (
                                    <tr>
                                        <td colSpan={3}>
                                            {v_consulta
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
            {v_editando !== undefined && (
                <dialog
                    ref={v_dialogo}
                    className={styles.dialog}
                    aria-labelledby="access-editor-title"
                    onCancel={(e) => {
                        e.preventDefault();
                        if (!v_estaOcupado) fn_asignarEditando(undefined);
                    }}
                >
                    <div className={styles.dialogHeader}>
                        <h2 id="access-editor-title">
                            {v_editando ? "Editar" : "Crear"}{" "}
                            {tab === "profiles" ? "perfil" : tab === "roles" ? "rol" : "permiso"}
                        </h2>
                        <Boton
                            variant="outlined"
                            state={v_estaOcupado ? "disabled" : "default"}
                            onClick={() => fn_asignarEditando(undefined)}
                        >
                            Cerrar
                        </Boton>
                    </div>
                    <div className={styles.dialogBody}>
                        {v_error && <p className={styles.error}>{v_error}</p>}
                        <form
                            className={styles.formGrid}
                            noValidate
                            onSubmit={v_formularioAcceso.handleSubmit(({ nombre, descripcion }) =>
                                fn_obtenerComando(
                                    tab,
                                    {
                                        ...(v_editando ? { id: v_editando.id } : {}),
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
                                    {...v_formularioAcceso.register("nombre")}
                                    // Solo lectura (no disabled): los permisos del sistema conservan su nombre al enviar.
                                    readOnly={
                                        !!v_editando &&
                                        tab === "permissions" &&
                                        /^(TICKETS_|VIVI_)/.test(v_editando.nombre)
                                    }
                                    maxLength={100}
                                    aria-invalid={!!v_formularioAcceso.formState.errors.nombre}
                                />
                                {v_formularioAcceso.formState.errors.nombre && (
                                    <span role="alert" className={styles.error}>
                                        {v_formularioAcceso.formState.errors.nombre.message}
                                    </span>
                                )}
                            </label>
                            <label className={styles.field}>
                                Descripción
                                <input
                                    className={styles.control}
                                    {...v_formularioAcceso.register("descripcion")}
                                    maxLength={255}
                                    placeholder="Opcional: si la dejas vacía se usa el nombre"
                                    aria-invalid={!!v_formularioAcceso.formState.errors.descripcion}
                                />
                                {v_formularioAcceso.formState.errors.descripcion && (
                                    <span role="alert" className={styles.error}>
                                        {v_formularioAcceso.formState.errors.descripcion.message}
                                    </span>
                                )}
                            </label>
                            <Boton type="submit" state={v_estaOcupado ? "loading" : "default"}>
                                Guardar datos
                            </Boton>
                        </form>
                        {!v_editando && tab !== "permissions" && (
                            <p className={styles.muted}>
                                Guarda primero los datos. Luego abre «Editar y ver relaciones» para asignar{" "}
                                {tab === "profiles" ? "los roles del perfil" : "los permisos del rol"}.
                            </p>
                        )}
                        {v_editando && tab !== "permissions" && (
                            <>
                                <Multi
                                    label={tab === "profiles" ? "Roles del perfil" : "Permisos del rol"}
                                    options={tab === "profiles" ? v_catalogo.roles : v_catalogo.permissions}
                                    value={v_relacionado}
                                    onChange={fn_asignarRelacionado}
                                />
                                <Boton
                                    state={v_estaOcupado ? "loading" : "default"}
                                    onClick={() =>
                                        void fn_obtenerComando(
                                            tab === "profiles" ? "profile-roles" : "role-permissions",
                                            tab === "profiles"
                                                ? {
                                                      perfilId: v_editando.id,
                                                      roles: v_relacionado,
                                                  }
                                                : {
                                                      rolId: v_editando.id,
                                                      permisos: v_relacionado,
                                                  },
                                            "Reemplazar relaciones de " + v_editando.nombre,
                                        )
                                    }
                                >
                                    Revisar relaciones
                                </Boton>
                            </>
                        )}
                        {v_editando && (
                            <Boton
                                variant="outlined"
                                state={v_estaOcupado ? "disabled" : "default"}
                                onClick={() =>
                                    void fn_obtenerComando(
                                        tab,
                                        { id: v_editando.id, eliminar: true },
                                        "Eliminar acceso sin asignaciones: " + v_editando.nombre,
                                    )
                                }
                            >
                                Eliminar si no está asignado
                            </Boton>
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
