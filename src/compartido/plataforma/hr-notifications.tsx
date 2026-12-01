"use client";
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/compartido/estado/useAuthStore";
import { platformFetch, PlatformError } from "./client";
import { hrDate, HR_STATES, type HrNotice } from "../../features/rrhh/servicios/hr";
import { Button } from "@/components/atoms/Button";
import styles from "@/components/templates/PlatformPage/PlatformPage.module.scss";
import local from "@/features/rrhh/pantallas/HrWorkspace.module.scss";
import { Skeleton } from "@/components/atoms/Skeleton";
type Inbox = { habilitado: boolean; items: HrNotice[]; pendientes: number };
const Context = createContext({
    data: null as Inbox | null,
    error: "",
    refresh: async () => {},
});
export function HrNotificationsProvider({ children }: { children: React.ReactNode }) {
    const token = useAuthStore((s) => s.token),
        hydrated = useAuthStore((s) => s.isHydrated);
    const enabled = !!token && hydrated;
    const query = useQuery({
        queryKey: ["sesion", "hr-inbox", token],
        enabled,
        retry: false,
        refetchOnWindowFocus: true,
        queryFn: async ({ signal }): Promise<Inbox> => {
            try {
                const r = await platformFetch<Inbox>("/hr/inbox", { signal });
                if (!Array.isArray(r.items) || typeof r.pendientes !== "number")
                    throw Error("No se pudieron leer las notificaciones de RRHH.");
                return r;
            } catch (e) {
                // Módulo apagado: sin avisos y sin reintentos.
                if (e instanceof PlatformError && e.code === "FEATURE_DISABLED")
                    return { habilitado: false, items: [], pendientes: 0 };
                throw e;
            }
        },
        // Cada minuto si hay avisos activos; tras un error, espera creciente (30 s → 5 min);
        // sin acceso (401/403) deja de consultar.
        refetchInterval: (q) => {
            const failure = q.state.error;
            if (failure instanceof PlatformError && [401, 403].includes(failure.status)) return false;
            if (failure)
                return Math.min(300000, 30000 * 2 ** Math.min(4, Math.max(0, q.state.errorUpdateCount - 1)));
            return q.state.data?.habilitado ? 60000 : false;
        },
    });
    const failure = query.error;
    const data = enabled
        ? failure instanceof PlatformError && [401, 403].includes(failure.status)
            ? null
            : (query.data ?? null)
        : null;
    const error = failure
        ? (failure instanceof Error ? failure.message : "No se pudieron leer las notificaciones.") +
          (failure instanceof PlatformError && failure.reference ? " Referencia: " + failure.reference : "")
        : "";
    const { refetch } = query;
    const refresh = useCallback(async () => {
        await refetch();
    }, [refetch]);
    // Otras pantallas avisan que cambió algo de RRHH (p. ej. al enviar una actualización).
    useEffect(() => {
        const update = () => void refetch();
        window.addEventListener("tickets-hr-updated", update);
        return () => window.removeEventListener("tickets-hr-updated", update);
    }, [refetch]);
    return <Context.Provider value={{ data, error, refresh }}>{children}</Context.Provider>;
}
export const useHrNotifications = () => useContext(Context);
export function HrMandatoryNotice() {
    const { data } = useHrNotifications();
    if (!data?.pendientes) return null;
    return (
        <aside className={local.notice} aria-label="Actualización obligatoria de RRHH">
            <div>
                <strong>Actualización de datos obligatoria</strong>
                <span>
                    {data.pendientes === 1
                        ? "Tienes una campaña pendiente."
                        : "Tienes " + data.pendientes + " campañas pendientes."}{" "}
                    Revisa sus campos y fecha de cierre.
                </span>
            </div>
            <Link href="/mi-perfil">Ir a mi perfil</Link>
        </aside>
    );
}
export function HrNotificationsPage() {
    const { data, error, refresh } = useHrNotifications();
    return (
        <div className={styles.page}>
            <div className={styles.toolbar}>
                <h1>Notificaciones</h1>
                <Button variant="outlined" onClick={() => void refresh()}>
                    Actualizar notificaciones
                </Button>
            </div>
            <section className={styles.card}>
                <h2>Actualización de datos de RRHH</h2>
                {error && (
                    <p role="alert" className={styles.error}>
                        {error}
                    </p>
                )}
                {!data && !error && <Skeleton variant="list" rows={3} label="Consultando notificaciones…" />}
                {data && !data.items.length && <p>No hay campañas de actualización para tu cuenta.</p>}
                {data?.items.map((c) => (
                    <article key={c.id} className={local.campaign}>
                        <div>
                            <h3>{c.nombre}</h3>
                            <p>{c.descripcion}</p>
                            <p>
                                <strong>
                                    {c.ventana === "CERRADA"
                                        ? "Campaña cerrada · " + HR_STATES[c.estado]
                                        : c.ventana === "PROGRAMADA"
                                          ? "Programada"
                                          : c.pendiente
                                            ? "Obligatoria · Pendiente"
                                            : HR_STATES[c.estado]}
                                </strong>{" "}
                                ·{" "}
                                {c.ventana === "PROGRAMADA"
                                    ? "Apertura: " + hrDate(c.inicio)
                                    : "Cierre: " + hrDate(c.fin)}
                            </p>
                        </div>
                        <Link href={"/mi-perfil?campana=" + encodeURIComponent(c.id)}>Ver actualización</Link>
                    </article>
                ))}
            </section>
            <section className={styles.card}>
                <h2>Seguimiento de tickets</h2>
                <Link href="/mis-tickets">Ver respuestas y actualizaciones de mis tickets</Link>
            </section>
        </div>
    );
}

export function HrNotificationBadge() {
    const { data } = useHrNotifications();
    return data?.pendientes ? (
        <span
            className={local.badge}
            aria-label={data.pendientes + " actualizaciones obligatorias pendientes"}
        >
            {data.pendientes > 99 ? "99+" : data.pendientes}
        </span>
    ) : null;
}
