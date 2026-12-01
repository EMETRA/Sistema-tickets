"use client";
import { Suspense } from "react";
import { Button } from "@/components/atoms/Button";
import { usePlatform } from "@/compartido/plataforma/context";
import { platformSections } from "@/compartido/plataforma/navigation";
import { ResourceWorkspace } from "@/features/registros/componentes/ResourceWorkspace/ResourceWorkspace";
import { SearchWorkspace } from "../../registros/pantallas/SearchWorkspace";
import { CalendarWorkspace } from "../../calendario/pantallas/CalendarWorkspace";
import { MetricsWorkspace } from "../../metricas/pantallas/MetricsWorkspace";
import { AssignmentsWorkspace } from "../../tickets/pantallas/AssignmentsWorkspace";
import { AssetsWorkspace } from "../../infraestructura/pantallas/AssetsWorkspace";
import { NetworkWorkspace } from "../../infraestructura/pantallas/NetworkWorkspace";
import { AccessWorkspace } from "../../accesos/pantallas/AccessWorkspace";
import { OrganizationWorkspace } from "../../personas/pantallas/OrganizationWorkspace";
import { SystemsWorkspace } from "../../infraestructura/pantallas/SystemsWorkspace";
import { MonitoringWorkspace } from "../../infraestructura/pantallas/MonitoringWorkspace";
import { AuditWorkspace } from "../../auditoria/pantallas/AuditWorkspace";
import { AccessNavigation } from "@/components/molecules/AccessNavigation/AccessNavigation";
import styles from "@/components/templates/PlatformPage/PlatformPage.module.scss";
import { Skeleton } from "@/components/atoms/Skeleton";
export function PlatformRoute({ section }: { section: string }) {
    const { data, loading, error, disabled, refresh } = usePlatform();
    if (loading && !data) return <Skeleton variant="detail" label="Cargando tu espacio de trabajo…" />;
    if (disabled)
        return (
            <section className={styles.card}>
                <h2>Módulos pendientes de habilitación</h2>
                <p>
                    La ampliación requiere aplicar los scripts de base de datos y habilitar el API. El
                    administrador puede consultar la guía de instalación.
                </p>
            </section>
        );
    if (error || !data)
        return (
            <section role="alert" className={styles.error}>
                <p>{error || "No se pudo recuperar el perfil de trabajo."}</p>
                <Button variant="outlined" onClick={() => void refresh()}>
                    Reintentar
                </Button>
            </section>
        );
    if (!platformSections(data).some((s) => s.id === section))
        return (
            <p role="alert" className={styles.card}>
                No tienes permiso para consultar esta sección.
            </p>
        );
    switch (section) {
        case "organizacion":
            return (
                <Suspense
                    fallback={<Skeleton variant="cards" rows={6} label="Cargando personal y equipos…" />}
                >
                    <OrganizationWorkspace />
                </Suspense>
            );
        case "busqueda":
            return <SearchWorkspace />;
        case "calendario":
            return <CalendarWorkspace />;
        case "metricas":
            return <MetricsWorkspace />;
        case "asignacion":
            return <AssignmentsWorkspace />;
        case "inventario":
            return (
                <Suspense fallback={<Skeleton variant="table" rows={6} label="Cargando activos…" />}>
                    <AssetsWorkspace />
                </Suspense>
            );
        case "red":
            return (
                <Suspense fallback={<Skeleton variant="table" rows={6} label="Cargando red…" />}>
                    <NetworkWorkspace />
                </Suspense>
            );
        case "accesos":
            return (
                <Suspense fallback={<Skeleton variant="table" rows={6} label="Consultando los accesos…" />}>
                    <AccessWorkspace />
                </Suspense>
            );
        case "sistemas":
            return <SystemsWorkspace />;
        case "infraestructura":
            return <MonitoringWorkspace />;
        case "auditoria":
            return <AuditWorkspace />;
        case "solicitudes":
            return (
                <section className={styles.page}>
                    <AccessNavigation active="requests" admin={data.actor.admin} />
                    {data.actor.admin && (
                        <p className={styles.muted}>
                            Revisa las solicitudes aquí o utiliza las pestañas para administrar usuarios,
                            perfiles, roles, módulos y permisos.
                        </p>
                    )}
                    <ResourceWorkspace group="accesos" types={["solicitudes"]} />
                </section>
            );
        default:
            return <ResourceWorkspace group={section} />;
    }
}
