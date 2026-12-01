"use client";
import { useQuery } from "@tanstack/react-query";
import { fn_obtenerClavePlataforma, fn_obtenerMensajeErrorConsulta } from "@/compartido/plataforma/consulta";
import { fn_consultarPlataforma } from "@/compartido/plataforma/cliente";
import type { InstantaneaServidor } from "@/features/infraestructura/servicios/monitoreo";
import type { ResultadoPagina, RegistroPlataforma } from "@/compartido/plataforma/tipos";
import { fn_obtenerSaludServidor, type SaludServidor } from "../FlotaServidores/FlotaServidores";

export type Portafolio = {
    apps: RegistroPlataforma[];
    repos: RegistroPlataforma[];
    deploys: RegistroPlataforma[];
    incidents: RegistroPlataforma[];
    schemas: RegistroPlataforma[];
    servers: Record<string, { name: string; health: SaludServidor }>;
};

const CERRADO = ["RESUELTO", "RESUELTA", "CERRADO", "CERRADA", "ATENDIDA", "INACTIVO"];
export const fn_esIncidenteAbierto = (r: RegistroPlataforma) => !CERRADO.includes(r.estado);
export const GRAVEDAD: Record<string, [string, string, number]> = {
    CRITICA: ["Crítica", "danger", 4],
    ALTA: ["Alta", "danger", 3],
    MEDIA: ["Media", "warning", 2],
    BAJA: ["Baja", "neutral", 1],
};
export const ENTORNOS = ["PRODUCCION", "QA", "DESARROLLO"] as const;
export const ETIQUETA_ENTORNO: Record<string, string> = {
    PRODUCCION: "Producción",
    QA: "QA",
    DESARROLLO: "Desarrollo",
};
export const RESULTADO: Record<string, [string, string]> = {
    CORRECTO: ["Correcto", "success"],
    FALLIDO: ["Fallido", "danger"],
    REVERTIDO: ["Revertido", "warning"],
};

/** Último despliegue de una aplicación en un entorno. */
export function fn_obtenerUltimoDespliegue(deploys: RegistroPlataforma[], appId: string, env: string) {
    return deploys
        .filter((d) => d.datos.aplicacionId === appId && d.datos.entorno === env)
        .sort((a, b) => String(b.datos.fecha).localeCompare(String(a.datos.fecha)))[0];
}

/** Carga el portafolio completo; las listas no traen nombres de referencias, se cruzan aquí. */
export function usePortafolio(revision: number) {
    const v_consulta = useQuery({
        queryKey: [...fn_obtenerClavePlataforma("/portafolio"), revision],
        queryFn: async ({ signal }): Promise<Portafolio> => {
            const v_opciones = { signal };
            const fn_obtenerLista = (type: string) =>
                fn_consultarPlataforma<ResultadoPagina<RegistroPlataforma>>(
                    `/records/${type}?limit=100`,
                    v_opciones,
                )
                    .then((r) => r.items)
                    .catch(() => [] as RegistroPlataforma[]);
            const [v_apps, v_repositorios, v_despliegues, v_incidentes, v_esquemas, v_filasServidor] =
                await Promise.all([
                    fn_consultarPlataforma<ResultadoPagina<RegistroPlataforma>>(
                        "/records/aplicaciones?limit=100",
                        v_opciones,
                    ).then((r) => r.items),
                    fn_obtenerLista("repositorios"),
                    fn_obtenerLista("despliegues"),
                    fn_obtenerLista("incidencias"),
                    fn_obtenerLista("esquemas"),
                    fn_obtenerLista("servidores"),
                ]);
            const v_usado = new Set(v_apps.map((a) => String(a.datos.servidorId || "")));
            const v_servidores: Portafolio["servers"] = {};
            await Promise.all(
                v_filasServidor
                    .filter((s) => v_usado.has(s.id))
                    .map(async (s) => {
                        const v_ajuste = await fn_consultarPlataforma<InstantaneaServidor>(
                            "/monitor/" + s.id,
                            v_opciones,
                        ).catch(() => null);
                        v_servidores[s.id] = { name: s.nombre, health: fn_obtenerSaludServidor(v_ajuste) };
                    }),
            );
            return {
                apps: v_apps,
                repos: v_repositorios,
                deploys: v_despliegues,
                incidents: v_incidentes,
                schemas: v_esquemas,
                servers: v_servidores,
            };
        },
    });
    return {
        data: v_consulta.data ?? null,
        error: v_consulta.error
            ? fn_obtenerMensajeErrorConsulta(v_consulta.error, "No se pudo cargar el portafolio.")
            : "",
    };
}
