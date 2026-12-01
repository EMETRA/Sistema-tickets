"use client";
import Link from "next/link";
import { useConsultasPlataforma } from "@/compartido/plataforma/consulta";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import { fn_obtenerDiaGuatemala } from "@/compartido/plataforma/fechas";
import type { ResultadoPagina, RegistroPlataforma } from "@/compartido/plataforma/tipos";
import tiles from "../PanelActivos/PanelActivos.module.scss";
import styles from "./ResumenOperaciones.module.scss";

type Conteos = {
    deploys: number;
    badDeploys: number;
    incidents: number;
    severe: number;
    work: number;
    corrective: number;
    moves: number;
};

/**
 * La operación de Informática dentro del mismo periodo de Métricas
 * (despliegues, incidentes, mantenimientos y movimientos de activos).
 */
export function ResumenOperaciones({ from, to }: { from: string; to: string }) {
    const { data: v_datos } = usePlataforma();
    const fn_estaPermitido = (type: string) => !!v_datos?.definitions[type]?.actions.LEER;
    const v_estaVisible = ["despliegues", "incidencias", "intervenciones", "movimientos-activos"].some(
        fn_estaPermitido,
    );
    const v_tipos = ["despliegues", "incidencias", "intervenciones", "movimientos-activos"];
    const v_listas = useConsultasPlataforma<ResultadoPagina<RegistroPlataforma>>(
        v_tipos.map((t) => (fn_estaPermitido(t) ? `/records/${t}?limit=100` : null)),
        { enabled: v_estaVisible },
    );
    const fn_estaDentro = (value: unknown) => {
        if (!value) return false;
        const v_dia = /^\d{4}-\d{2}-\d{2}$/.test(String(value))
            ? String(value)
            : fn_obtenerDiaGuatemala(new Date(String(value)));
        return v_dia >= from && v_dia <= to;
    };
    const [v_d, v_i, v_w, v_m] = v_listas.data.map((r) => r?.items ?? []);
    const v_despliegues = v_d.filter((x) => fn_estaDentro(x.datos.fecha));
    const v_incidentes = v_i.filter((x) => fn_estaDentro(x.creadoEn));
    const v_trabajo = v_w.filter((x) => fn_estaDentro(x.datos.fecha));
    const v_conteos: Conteos | null = v_listas.pending
        ? null
        : {
              deploys: v_despliegues.length,
              badDeploys: v_despliegues.filter((x) => x.datos.resultado !== "CORRECTO").length,
              incidents: v_incidentes.length,
              severe: v_incidentes.filter((x) => ["ALTA", "CRITICA"].includes(String(x.datos.severidad)))
                  .length,
              work: v_trabajo.length,
              corrective: v_trabajo.filter((x) => x.datos.tipo === "CORRECTIVO").length,
              moves: v_m.filter((x) => fn_estaDentro(x.datos.fecha)).length,
          };
    if (!v_estaVisible) return null;
    return (
        <section className={styles.section} aria-labelledby="ops-summary">
            <header>
                <h3 id="ops-summary">Operación de Informática en el periodo</h3>
                <p>
                    Registros del panel con fecha dentro del periodo elegido; no dependen del alcance de
                    tickets.
                </p>
            </header>
            <div className={tiles.overview}>
                <Link
                    href="/espacio/sistemas"
                    className={tiles.tile}
                    data-tone={v_conteos?.badDeploys ? "warning" : "info"}
                >
                    <span className={tiles.tileLabel}>Despliegues</span>
                    <strong>{v_conteos?.deploys ?? "—"}</strong>
                    <small>
                        {v_conteos ? `${v_conteos.badDeploys} fallidos o revertidos` : "Consultando…"}
                    </small>
                </Link>
                <Link
                    href="/espacio/sistemas"
                    className={tiles.tile}
                    data-tone={v_conteos?.severe ? "danger" : "neutral"}
                >
                    <span className={tiles.tileLabel}>Incidentes registrados</span>
                    <strong>{v_conteos?.incidents ?? "—"}</strong>
                    <small>{v_conteos ? `${v_conteos.severe} altos o críticos` : "Consultando…"}</small>
                </Link>
                <Link
                    href="/espacio/inventario?view=mantenimientos"
                    className={tiles.tile}
                    data-tone="neutral"
                >
                    <span className={tiles.tileLabel}>Mantenimientos realizados</span>
                    <strong>{v_conteos?.work ?? "—"}</strong>
                    <small>{v_conteos ? `${v_conteos.corrective} correctivos` : "Consultando…"}</small>
                </Link>
                <Link href="/espacio/inventario?view=movimientos" className={tiles.tile} data-tone="neutral">
                    <span className={tiles.tileLabel}>Movimientos de activos</span>
                    <strong>{v_conteos?.moves ?? "—"}</strong>
                    <small>Traslados, salidas y bajas</small>
                </Link>
            </div>
        </section>
    );
}
export default ResumenOperaciones;
