"use client";
import { Suspense } from "react";
import { Boton } from "@/components/atoms/Boton";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import { fn_obtenerSeccionesPlataforma } from "@/compartido/plataforma/navegacion";
import { EspacioRecurso } from "@/features/registros/componentes/EspacioRecurso/EspacioRecurso";
import { EspacioBusqueda } from "../../registros/pantallas/EspacioBusqueda";
import { EspacioCalendario } from "../../calendario/pantallas/EspacioCalendario";
import { EspacioMetricas } from "../../metricas/pantallas/EspacioMetricas";
import { EspacioAsignaciones } from "../../tickets/pantallas/EspacioAsignaciones";
import { EspacioActivos } from "../../infraestructura/pantallas/EspacioActivos";
import { EspacioRed } from "../../infraestructura/pantallas/EspacioRed";
import { EspacioAcceso } from "../../accesos/pantallas/EspacioAcceso";
import { EspacioOrganizacion } from "../../personas/pantallas/EspacioOrganizacion";
import { EspacioSistemas } from "../../infraestructura/pantallas/EspacioSistemas";
import { EspacioMonitoreo } from "../../infraestructura/pantallas/EspacioMonitoreo";
import { EspacioAuditoria } from "../../auditoria/pantallas/EspacioAuditoria";
import { NavegacionAcceso } from "@/components/molecules/NavegacionAcceso/NavegacionAcceso";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";
export function RutaPlataforma({ section }: { section: string }) {
    const {
        data: v_datos,
        loading: v_estaCargando,
        error: v_error,
        disabled: v_estaDeshabilitado,
        refresh: fn_actualizar,
    } = usePlataforma();
    if (v_estaCargando && !v_datos)
        return <Esqueleto variant="detail" label="Cargando tu espacio de trabajo…" />;
    if (v_estaDeshabilitado)
        return (
            <section className={styles.card}>
                <h2>Módulos pendientes de habilitación</h2>
                <p>
                    La ampliación requiere aplicar los scripts de base de datos y habilitar el API. El
                    administrador puede consultar la guía de instalación.
                </p>
            </section>
        );
    if (v_error || !v_datos)
        return (
            <section role="alert" className={styles.error}>
                <p>{v_error || "No se pudo recuperar el perfil de trabajo."}</p>
                <Boton variant="outlined" onClick={() => void fn_actualizar()}>
                    Reintentar
                </Boton>
            </section>
        );
    if (!fn_obtenerSeccionesPlataforma(v_datos).some((s) => s.id === section))
        return (
            <p role="alert" className={styles.card}>
                No tienes permiso para consultar esta sección.
            </p>
        );
    switch (section) {
        case "organizacion":
            return (
                <Suspense
                    fallback={<Esqueleto variant="cards" rows={6} label="Cargando personal y equipos…" />}
                >
                    <EspacioOrganizacion />
                </Suspense>
            );
        case "busqueda":
            return <EspacioBusqueda />;
        case "calendario":
            return <EspacioCalendario />;
        case "metricas":
            return <EspacioMetricas />;
        case "asignacion":
            return <EspacioAsignaciones />;
        case "inventario":
            return (
                <Suspense fallback={<Esqueleto variant="table" rows={6} label="Cargando activos…" />}>
                    <EspacioActivos />
                </Suspense>
            );
        case "red":
            return (
                <Suspense fallback={<Esqueleto variant="table" rows={6} label="Cargando red…" />}>
                    <EspacioRed />
                </Suspense>
            );
        case "accesos":
            return (
                <Suspense fallback={<Esqueleto variant="table" rows={6} label="Consultando los accesos…" />}>
                    <EspacioAcceso />
                </Suspense>
            );
        case "sistemas":
            return <EspacioSistemas />;
        case "infraestructura":
            return <EspacioMonitoreo />;
        case "auditoria":
            return <EspacioAuditoria />;
        case "solicitudes":
            return (
                <section className={styles.page}>
                    <NavegacionAcceso active="requests" admin={v_datos.actor.admin} />
                    {v_datos.actor.admin && (
                        <p className={styles.muted}>
                            Revisa las solicitudes aquí o utiliza las pestañas para administrar usuarios,
                            perfiles, roles, módulos y permisos.
                        </p>
                    )}
                    <EspacioRecurso group="accesos" types={["solicitudes"]} />
                </section>
            );
        default:
            return <EspacioRecurso group={section} />;
    }
}
