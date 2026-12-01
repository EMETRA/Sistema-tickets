"use client";
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAlmacenAutenticacion } from "@/compartido/estado/useAlmacenAutenticacion";
import { fn_consultarPlataforma, ErrorPlataforma } from "./cliente";
import { fn_obtenerFechaRrhh, ESTADOS_RRHH, type AvisoRrhh } from "../../features/rrhh/servicios/rrhh";
import { Boton } from "@/components/atoms/Boton";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import local from "@/features/rrhh/pantallas/EspacioRrhh.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";
type Bandeja = { habilitado: boolean; items: AvisoRrhh[]; pendientes: number };
const Contexto = createContext({
    data: null as Bandeja | null,
    error: "",
    refresh: async () => {},
});
export function ProveedorNotificacionesRrhh({ children }: { children: React.ReactNode }) {
    const v_token = useAlmacenAutenticacion((s) => s.token),
        v_estaHidratado = useAlmacenAutenticacion((s) => s.isHydrated);
    const v_estaHabilitado = !!v_token && v_estaHidratado;
    const v_consulta = useQuery({
        queryKey: ["sesion", "hr-inbox", v_token],
        enabled: v_estaHabilitado,
        retry: false,
        refetchOnWindowFocus: true,
        queryFn: async ({ signal }): Promise<Bandeja> => {
            try {
                const v_r = await fn_consultarPlataforma<Bandeja>("/hr/inbox", { signal });
                if (!Array.isArray(v_r.items) || typeof v_r.pendientes !== "number")
                    throw Error("No se pudieron leer las notificaciones de RRHH.");
                return v_r;
            } catch (e) {
                // Módulo apagado: sin avisos y sin reintentos.
                if (e instanceof ErrorPlataforma && e.code === "FEATURE_DISABLED")
                    return { habilitado: false, items: [], pendientes: 0 };
                throw e;
            }
        },
        // Cada minuto si hay avisos activos; tras un error, espera creciente (30 s → 5 min);
        // sin acceso (401/403) deja de consultar.
        refetchInterval: (q) => {
            const v_fallo = q.state.error;
            if (v_fallo instanceof ErrorPlataforma && [401, 403].includes(v_fallo.status)) return false;
            if (v_fallo)
                return Math.min(300000, 30000 * 2 ** Math.min(4, Math.max(0, q.state.errorUpdateCount - 1)));
            return q.state.data?.habilitado ? 60000 : false;
        },
    });
    const v_fallo = v_consulta.error;
    const v_datos = v_estaHabilitado
        ? v_fallo instanceof ErrorPlataforma && [401, 403].includes(v_fallo.status)
            ? null
            : (v_consulta.data ?? null)
        : null;
    const v_error = v_fallo
        ? (v_fallo instanceof Error ? v_fallo.message : "No se pudieron leer las notificaciones.") +
          (v_fallo instanceof ErrorPlataforma && v_fallo.reference ? " Referencia: " + v_fallo.reference : "")
        : "";
    const { refetch: fn_recargar } = v_consulta;
    const fn_actualizar = useCallback(async () => {
        await fn_recargar();
    }, [fn_recargar]);
    // Otras pantallas avisan que cambió algo de RRHH (p. ej. al enviar una actualización).
    useEffect(() => {
        const fn_recargarNotificaciones = () => void fn_recargar();
        window.addEventListener("tickets-hr-updated", fn_recargarNotificaciones);
        return () => window.removeEventListener("tickets-hr-updated", fn_recargarNotificaciones);
    }, [fn_recargar]);
    return (
        <Contexto.Provider value={{ data: v_datos, error: v_error, refresh: fn_actualizar }}>
            {children}
        </Contexto.Provider>
    );
}
export const useNotificacionesRrhh = () => useContext(Contexto);
export function AvisoObligatorioRrhh() {
    const { data: v_datos } = useNotificacionesRrhh();
    if (!v_datos?.pendientes) return null;
    return (
        <aside className={local.notice} aria-label="Actualización obligatoria de RRHH">
            <div>
                <strong>Actualización de datos obligatoria</strong>
                <span>
                    {v_datos.pendientes === 1
                        ? "Tienes una campaña pendiente."
                        : "Tienes " + v_datos.pendientes + " campañas pendientes."}{" "}
                    Revisa sus campos y fecha de cierre.
                </span>
            </div>
            <Link href="/mi-perfil">Ir a mi perfil</Link>
        </aside>
    );
}
export function PaginaNotificacionesRrhh() {
    const { data: v_datos, error: v_error, refresh: fn_actualizar } = useNotificacionesRrhh();
    return (
        <div className={styles.page}>
            <div className={styles.toolbar}>
                <h1>Notificaciones</h1>
                <Boton variant="outlined" onClick={() => void fn_actualizar()}>
                    Actualizar notificaciones
                </Boton>
            </div>
            <section className={styles.card}>
                <h2>Actualización de datos de RRHH</h2>
                {v_error && (
                    <p role="alert" className={styles.error}>
                        {v_error}
                    </p>
                )}
                {!v_datos && !v_error && (
                    <Esqueleto variant="list" rows={3} label="Consultando notificaciones…" />
                )}
                {v_datos && !v_datos.items.length && <p>No hay campañas de actualización para tu cuenta.</p>}
                {v_datos?.items.map((c) => (
                    <article key={c.id} className={local.campaign}>
                        <div>
                            <h3>{c.nombre}</h3>
                            <p>{c.descripcion}</p>
                            <p>
                                <strong>
                                    {c.ventana === "CERRADA"
                                        ? "Campaña cerrada · " + ESTADOS_RRHH[c.estado]
                                        : c.ventana === "PROGRAMADA"
                                          ? "Programada"
                                          : c.pendiente
                                            ? "Obligatoria · Pendiente"
                                            : ESTADOS_RRHH[c.estado]}
                                </strong>{" "}
                                ·{" "}
                                {c.ventana === "PROGRAMADA"
                                    ? "Apertura: " + fn_obtenerFechaRrhh(c.inicio)
                                    : "Cierre: " + fn_obtenerFechaRrhh(c.fin)}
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

export function InsigniaNotificacionRrhh() {
    const { data: v_datos } = useNotificacionesRrhh();
    return v_datos?.pendientes ? (
        <span
            className={local.badge}
            aria-label={v_datos.pendientes + " actualizaciones obligatorias pendientes"}
        >
            {v_datos.pendientes > 99 ? "99+" : v_datos.pendientes}
        </span>
    ) : null;
}
