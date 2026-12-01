"use client";
import { useConsultasPlataforma } from "@/compartido/plataforma/consulta";
import type { ResultadoPagina, RegistroPlataforma } from "@/compartido/plataforma/tipos";
import { fn_obtenerDiasDesdeHoy } from "../PanelActivos/fechasActivo";
import { fn_obtenerPuertosUsados } from "./estiloRed";
import tiles from "../PanelActivos/PanelActivos.module.scss";

/** Resumen de la red: tamaño, enlaces activos, ocupación de puertos y revisiones pendientes. */
export function ResumenRed({
    revision = 0,
    onSelect,
}: {
    revision?: number;
    onSelect: (tab: string) => void;
}) {
    const v_listas = useConsultasPlataforma<ResultadoPagina<RegistroPlataforma>>(
        ["/records/dispositivos?limit=100", "/records/conexiones?limit=100"],
        { revision },
    );
    const [v_d, v_e] = v_listas.data;
    const v_bordes = v_e?.items || [];
    const v_puertosTotal = v_d ? v_d.items.reduce((n, r) => n + (Number(r.datos.puertos) || 0), 0) : 0;
    const v_puertosUsados = v_d ? v_d.items.reduce((n, r) => n + fn_obtenerPuertosUsados(r, v_bordes), 0) : 0;
    const v_conteos = v_d
        ? {
              devices: v_d.total,
              links: v_bordes.filter((x) => x.estado !== "INACTIVO").length,
              inactive: v_bordes.filter((x) => x.estado === "INACTIVO").length,
              occupancy: v_puertosTotal ? Math.round((v_puertosUsados / v_puertosTotal) * 100) : undefined,
              stale: v_d.items.filter((r) => {
                  const v_dias = fn_obtenerDiasDesdeHoy(r.datos.ultimaRevision);
                  return v_dias === null || v_dias < -180;
              }).length,
          }
        : ({} as {
              devices?: number;
              links?: number;
              inactive?: number;
              occupancy?: number;
              stale?: number;
          });
    const v_elementos = [
        {
            tab: "dispositivos",
            label: "Dispositivos",
            value: v_conteos.devices,
            hint: "Registrados en la red",
            tone: "info",
        },
        {
            tab: "conexiones",
            label: "Enlaces activos",
            value: v_conteos.links,
            hint: v_conteos.inactive ? `${v_conteos.inactive} inactivos` : "Todos activos",
            tone: "neutral",
        },
        {
            tab: "mapa",
            label: "Ocupación de puertos",
            value: v_conteos.occupancy === undefined ? undefined : v_conteos.occupancy + "%",
            hint: "Puertos con enlace",
            tone: (v_conteos.occupancy || 0) > 85 ? "danger" : "neutral",
        },
        {
            tab: "dispositivos",
            label: "Sin revisión reciente",
            value: v_conteos.stale,
            hint: "Más de 180 días o sin registro",
            tone: v_conteos.stale ? "warning" : "neutral",
        },
    ];
    return (
        <div className={tiles.overview} role="group" aria-label="Resumen de la red">
            {v_elementos.map((t) => (
                <button
                    key={t.label}
                    type="button"
                    className={tiles.tile}
                    data-tone={t.tone}
                    onClick={() => onSelect(t.tab)}
                >
                    <span className={tiles.tileLabel}>{t.label}</span>
                    <strong>{t.value ?? "—"}</strong>
                    <small>{t.hint}</small>
                </button>
            ))}
        </div>
    );
}
export default ResumenRed;
