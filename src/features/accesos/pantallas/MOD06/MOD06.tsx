"use client";
import { useState } from "react";
import { CampoFormulario } from "@/components/molecules/CampoFormulario";
import { Boton } from "@/components/atoms/Boton";
import { Selector } from "@/components/atoms/Selector";
import { useObtenerFuncionesPorUsuarioEmpresas } from "@/features/accesos/hooks/useObtenerFuncionesPorUsuarioEmpresas";
import { useObtenerFuncionesPorUsuarioUsuarios } from "@/features/accesos/hooks/useObtenerFuncionesPorUsuarioUsuarios";
import { useObtenerFuncionesPorUsuarioAplicaciones } from "@/features/accesos/hooks/useObtenerFuncionesPorUsuarioAplicaciones";
import { useObtenerFuncionesPorUsuarioPermisos } from "@/features/accesos/hooks/useObtenerFuncionesPorUsuarioPermisos";
import { fn_obtenerClienteSolicitudGraphql } from "@/compartido/api/graphql/cliente";
import {
    MUTACION_GUARDAR_FUNCIONES,
    MUTACION_COPIAR_FUNCIONES,
} from "@/features/accesos/servicios/graphql/MOD06/mutations";
import { ManejadorError } from "@/compartido/api/graphql/errores";
import styles from "./MOD06.module.scss";

import { useAccionesModulo } from "@/components/organisms/CompuertaAccesoModulo/CompuertaAccesoModulo";
import { OpcionesAcceso } from "@/features/accesos/componentes/OpcionesAcceso/OpcionesAcceso";
import { Esqueleto } from "@/components/atoms/Esqueleto";

export default function MOD06() {
    const v_puedeEditar = useAccionesModulo().EDITAR;
    const v_empresas = useObtenerFuncionesPorUsuarioEmpresas(),
        v_usuarios = useObtenerFuncionesPorUsuarioUsuarios(),
        v_apps = useObtenerFuncionesPorUsuarioAplicaciones();
    const v_permisos = useObtenerFuncionesPorUsuarioPermisos();
    const [v_empresa, fn_asignarEmpresa] = useState("97"),
        [v_usuario, fn_asignarUsuario] = useState(""),
        [v_app, fn_asignarApp] = useState("");
    const [v_origen, fn_asignarOrigen] = useState(""),
        [v_destino, fn_asignarDestino] = useState("");
    const [v_estaConfirmado, fn_asignarEstaConfirmado] = useState(false),
        [v_estaOcupado, fn_asignarEstaOcupado] = useState(false);
    const [v_seleccionado, fn_asignarSeleccionado] = useState<number[]>([]),
        [v_cargado, fn_asignarCargado] = useState("");
    const [v_error, fn_asignarError] = useState(""),
        [v_exito, fn_asignarExito] = useState("");
    const v_errorCatalogo = v_empresas.error || v_usuarios.error || v_apps.error;
    const v_erroresCatalogo = [
        ["Empresas", v_empresas.error],
        ["Usuarios", v_usuarios.error],
        ["Aplicaciones", v_apps.error],
    ] as const;
    const v_entrada = { empresa: v_empresa, asignaUsuario: v_usuario, aplicacion: v_app };
    const v_clave = JSON.stringify(v_entrada);
    const v_estaCargando = v_empresas.loading || v_usuarios.loading || v_apps.loading;
    async function fn_consultar() {
        if (!v_empresa || !v_usuario || !v_app) {
            fn_asignarError("Selecciona empresa, usuario y aplicación.");
            return;
        }
        fn_asignarError("");
        fn_asignarExito("");
        fn_asignarCargado("");
        try {
            const v_resultado = await v_permisos.fetchPermisos(v_entrada);
            fn_asignarSeleccionado(
                v_resultado?.funciones.filter((f) => f.permitido).map((f) => f.funcion) || [],
            );
            fn_asignarCargado(v_clave);
        } catch (e) {
            fn_asignarError(ManejadorError.getUserMessage(e));
        }
    }
    async function fn_escribir(copy: boolean) {
        if (!v_puedeEditar || v_estaOcupado) return;
        fn_asignarError("");
        fn_asignarExito("");
        if (copy && (!v_origen || !v_destino || v_origen === v_destino || !v_estaConfirmado)) {
            fn_asignarError("Selecciona usuarios distintos y confirma el alcance de la copia.");
            return;
        }
        if (!copy && v_cargado !== v_clave) {
            fn_asignarError("Consulta los permisos antes de guardar.");
            return;
        }
        fn_asignarEstaOcupado(true);
        try {
            const v_datos = await fn_obtenerClienteSolicitudGraphql<
                Record<string, { success: boolean; message: string }>
            >(copy ? MUTACION_COPIAR_FUNCIONES : MUTACION_GUARDAR_FUNCIONES, {
                variables: {
                    input: copy
                        ? { usuarioOrigen: v_origen, usuarioDestino: v_destino, confirmar: true }
                        : { ...v_entrada, funciones: v_seleccionado },
                },
            });
            const v_resultado = v_datos[copy ? "copiarFuncionesPorUsuario" : "guardarFuncionesPorUsuario"];
            if (!v_resultado?.success) throw Error("No se confirmó la operación.");
            fn_asignarExito(v_resultado.message);
            fn_asignarCargado("");
            fn_asignarEstaConfirmado(false);
        } catch (e) {
            fn_asignarError(ManejadorError.getUserMessage(e));
        } finally {
            fn_asignarEstaOcupado(false);
        }
    }
    const v_opcionesUsuario = v_usuarios.data.map((item) => ({
        label: item.usuario,
        value: item.asignaUsuario,
    }));
    return (
        <div className={styles.mainContainer}>
            <section className={styles.formContainer} aria-label="Permisos corporativos por aplicación">
                <h2 className={styles.title}>Información general</h2>
                <p>Consulta y actualiza las funciones de un usuario en una aplicación.</p>
                {!v_puedeEditar && (
                    <p role="status">
                        Tienes acceso de consulta. Para guardar o copiar funciones necesitas permiso de
                        edición.
                    </p>
                )}
                {v_errorCatalogo && (
                    <div role="alert">
                        <p>No se pudieron cargar los catálogos.</p>
                        <ul>
                            {v_erroresCatalogo
                                .filter(([, value]) => value)
                                .map(([label, value]) => {
                                    const v_detalle = value as Error & {
                                        body?: { referencia?: string };
                                        statusCode?: number;
                                    };
                                    return (
                                        <li key={label}>
                                            {label}: {v_detalle.message}
                                            {v_detalle.body?.referencia && (
                                                <p>Referencia: {v_detalle.body.referencia}</p>
                                            )}
                                        </li>
                                    );
                                })}
                        </ul>
                        <Boton
                            variant="outlined"
                            onClick={() =>
                                void Promise.all([
                                    v_empresas.refetch(),
                                    v_usuarios.refetch(),
                                    v_apps.refetch(),
                                ])
                            }
                        >
                            Reintentar catálogos
                        </Boton>
                    </div>
                )}
                {v_estaCargando && <Esqueleto variant="lines" rows={3} label="Cargando catálogos…" />}
                {v_error && <p role="alert">{v_error}</p>}
                {v_exito && <p role="status">{v_exito}</p>}
                <fieldset
                    disabled={v_estaCargando || v_estaOcupado || v_permisos.isLoading || !!v_errorCatalogo}
                    className={styles.generalInfomationContainer}
                >
                    <CampoFormulario label="Empresa" htmlFor="company" required>
                        <Selector
                            id="company"
                            value={v_empresa}
                            onChange={(e) => fn_asignarEmpresa(e.target.value)}
                            options={v_empresas.data.map((item) => ({
                                label: item.nombre,
                                value: item.empresa,
                            }))}
                            placeholder="Seleccionar empresa"
                        />
                    </CampoFormulario>
                    <CampoFormulario label="Usuario" htmlFor="generalUser" required>
                        <Selector
                            id="generalUser"
                            value={v_usuario}
                            onChange={(e) => fn_asignarUsuario(e.target.value)}
                            options={v_opcionesUsuario}
                            placeholder="Seleccionar usuario"
                        />
                    </CampoFormulario>
                    <CampoFormulario label="Aplicación" htmlFor="application" required>
                        <Selector
                            id="application"
                            value={v_app}
                            onChange={(e) => fn_asignarApp(e.target.value)}
                            options={v_apps.data.map((item) => ({
                                label: item.nombre,
                                value: item.aplicacion,
                            }))}
                            placeholder="Seleccionar aplicación"
                        />
                    </CampoFormulario>
                    <Boton type="button" variant="outlined" onClick={() => void fn_consultar()}>
                        {v_permisos.isLoading ? "Consultando…" : "Consultar permisos"}
                    </Boton>
                </fieldset>
                {v_cargado === v_clave && v_permisos.data && (
                    <section className={styles.permissionList} aria-label="Funciones de la aplicación">
                        <h3>Funciones autorizadas</h3>
                        <OpcionesAcceso
                            label="Funciones de la aplicación"
                            options={v_permisos.data.funciones.map((item) => ({
                                id: item.funcion,
                                nombre: item.nombre,
                            }))}
                            value={v_seleccionado}
                            onChange={fn_asignarSeleccionado}
                            disabled={v_estaOcupado}
                            readOnly={!v_puedeEditar}
                        />
                        {!v_permisos.data.funciones.length && (
                            <p>Esta aplicación no tiene funciones registradas.</p>
                        )}
                        {v_puedeEditar && (
                            <>
                                <p>
                                    Guardar reemplaza la selección de funciones de este usuario en la empresa
                                    y aplicación elegidas.
                                </p>
                                <Boton
                                    onClick={() => void fn_escribir(false)}
                                    state={v_estaOcupado ? "loading" : "default"}
                                >
                                    Guardar permisos
                                </Boton>
                            </>
                        )}
                    </section>
                )}
                {v_puedeEditar && (
                    <>
                        <h2 className={styles.title}>Copiar permisos entre usuarios</h2>
                        <p>
                            La copia agrega al destino los permisos del origen en todas sus empresas y
                            aplicaciones.
                        </p>
                        <fieldset
                            disabled={v_estaCargando || v_estaOcupado || !!v_errorCatalogo}
                            className={styles.userPermissionsContainer}
                        >
                            <CampoFormulario label="Usuario Origen" htmlFor="userOrigin" required>
                                <Selector
                                    id="userOrigin"
                                    value={v_origen}
                                    onChange={(e) => {
                                        fn_asignarOrigen(e.target.value);
                                        fn_asignarEstaConfirmado(false);
                                    }}
                                    options={v_opcionesUsuario}
                                    placeholder="Seleccionar usuario origen"
                                />
                            </CampoFormulario>
                            <CampoFormulario label="Usuario Destino" htmlFor="userDestiny" required>
                                <Selector
                                    id="userDestiny"
                                    value={v_destino}
                                    onChange={(e) => {
                                        fn_asignarDestino(e.target.value);
                                        fn_asignarEstaConfirmado(false);
                                    }}
                                    options={v_opcionesUsuario}
                                    placeholder="Seleccionar usuario destino"
                                />
                            </CampoFormulario>
                        </fieldset>
                        <label className={styles.consent}>
                            <input
                                type="checkbox"
                                checked={v_estaConfirmado}
                                disabled={v_estaOcupado}
                                onChange={(e) => fn_asignarEstaConfirmado(e.target.checked)}
                            />
                            Confirmo copiar los permisos del origen en todas sus aplicaciones al usuario
                            destino.
                        </label>
                        <Boton
                            onClick={() => void fn_escribir(true)}
                            state={v_estaOcupado ? "loading" : !v_estaConfirmado ? "disabled" : "default"}
                        >
                            Copiar permisos
                        </Boton>
                    </>
                )}
            </section>
        </div>
    );
}
