"use client";
import { useConsultasPlataforma } from "@/compartido/plataforma/consulta";
import type { ResultadoPagina, RegistroPlataforma } from "@/compartido/plataforma/tipos";
import { fn_obtenerDiasDesdeHoy, fn_obtenerUltimoPorActivo } from "./fechasActivo";
import styles from "./PanelActivos.module.scss";

type Conteos = { fichas?: number; vencidos?: number; proximos?: number; movimientos?: number };

/** Resumen del espacio de activos: cada indicador lleva a su pestaña. */
export function ResumenActivos({
    onSelect,
    revision = 0,
}: {
    onSelect: (tab: string) => void;
    revision?: number;
}) {
    const v_listas = useConsultasPlataforma<ResultadoPagina<RegistroPlataforma>>(
        [
            "/records/activos?limit=1",
            "/records/intervenciones?limit=100",
            "/records/movimientos-activos?limit=100",
        ],
        { revision },
    );
    const [v_a, v_i, v_m] = v_listas.data;
    const v_vencido = v_i
        ? fn_obtenerUltimoPorActivo(v_i.items)
              .map((r) => fn_obtenerDiasDesdeHoy(r.datos.proximaRevision))
              .filter((d): d is number => d !== null)
        : [];
    const v_conteos: Conteos = {
        fichas: v_a?.total,
        vencidos: v_i ? v_vencido.filter((d) => d < 0).length : undefined,
        proximos: v_i ? v_vencido.filter((d) => d >= 0 && d <= 30).length : undefined,
        movimientos: v_m
            ? v_m.items.filter((r) => (fn_obtenerDiasDesdeHoy(r.datos.fecha) ?? -99) >= -30).length
            : undefined,
    };
    const v_mosaicos = [
        {
            id: "fichas",
            label: "Fichas técnicas",
            value: v_conteos.fichas,
            hint: "Bienes registrados en el panel",
            tone: "info",
        },
        {
            id: "mantenimientos",
            label: "Revisiones vencidas",
            value: v_conteos.vencidos,
            hint: "Pasaron su próxima revisión",
            tone: v_conteos.vencidos ? "danger" : "neutral",
        },
        {
            id: "mantenimientos",
            label: "Próximos 30 días",
            value: v_conteos.proximos,
            hint: "Revisiones por programar",
            tone: "warning",
        },
        {
            id: "movimientos",
            label: "Movimientos · 30 días",
            value: v_conteos.movimientos,
            hint: "Traslados, salidas y bajas",
            tone: "neutral",
        },
    ];
    return (
        <div className={styles.overview} role="group" aria-label="Resumen de activos">
            {v_mosaicos.map((t) => (
                <button
                    key={t.label}
                    type="button"
                    className={styles.tile}
                    data-tone={t.tone}
                    onClick={() => onSelect(t.id)}
                >
                    <span className={styles.tileLabel}>{t.label}</span>
                    <strong>{t.value ?? "—"}</strong>
                    <small>{t.hint}</small>
                </button>
            ))}
        </div>
    );
}
export default ResumenActivos;
