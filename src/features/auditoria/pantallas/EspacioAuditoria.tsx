"use client";
import { keepPreviousData } from "@tanstack/react-query";
import { fn_obtenerMensajeErrorConsulta, useConsultaPlataforma } from "@/compartido/plataforma/consulta";
import { fn_obtenerEtiquetaEstado } from "@/compartido/utilidades/obtenerTonoEstado";
import { useState } from "react";
import { Boton } from "@/components/atoms/Boton";
import type { ResultadoPagina } from "@/compartido/plataforma/tipos";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import { FeedAuditoria } from "./FeedAuditoria";
import { Esqueleto } from "@/components/atoms/Esqueleto";
type Auditoria = {
    id: string;
    actor: string;
    tipo: string;
    registroId: string;
    accion: string;
    resultado: string;
    fecha: string;
    antes: unknown;
    despues: unknown;
    solicitudId: string;
    revisadoEn: string | null;
    confirmadoEn: string | null;
};
export function EspacioAuditoria() {
    const [v_desplazamiento, fn_asignarDesplazamiento] = useState(0),
        [v_tipo, fn_asignarTipo] = useState(""),
        [v_resultado, fn_asignarResultado] = useState("");
    const v_consulta = useConsultaPlataforma<ResultadoPagina<Auditoria>>(
        "/audit?offset=" +
            v_desplazamiento +
            "&tipo=" +
            encodeURIComponent(v_tipo) +
            "&resultado=" +
            v_resultado,
        { placeholderData: keepPreviousData },
    );
    const v_resultados = v_consulta.data ?? { items: [], total: 0, offset: 0, limit: 50 };
    const v_error = fn_obtenerMensajeErrorConsulta(v_consulta.error);
    const v_estaCargando = v_consulta.isFetching;
    return (
        <section className={styles.page}>
            <div className={styles.toolbar}>
                <div className={styles.actions}>
                    <label className={styles.field}>
                        Recurso
                        <input
                            className={styles.control}
                            placeholder="Ej. activos, users…"
                            value={v_tipo}
                            onChange={(e) => {
                                fn_asignarTipo(e.target.value);
                                fn_asignarDesplazamiento(0);
                            }}
                        />
                    </label>
                    <label className={styles.field}>
                        Resultado
                        <select
                            className={styles.control}
                            value={v_resultado}
                            onChange={(e) => {
                                fn_asignarResultado(e.target.value);
                                fn_asignarDesplazamiento(0);
                            }}
                        >
                            <option value="">Todos</option>
                            {["CORRECTO", "DENEGADO", "FALLIDO"].map((x) => (
                                <option key={x} value={x}>
                                    {fn_obtenerEtiquetaEstado(x)}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>
                <Boton variant="outlined" onClick={() => void v_consulta.refetch()}>
                    Actualizar
                </Boton>
            </div>
            {v_error ? (
                <p className={styles.error} role="alert">
                    {v_error}
                </p>
            ) : v_estaCargando ? (
                <Esqueleto variant="table" rows={8} label="Consultando trazabilidad…" />
            ) : (
                <FeedAuditoria items={v_resultados.items} />
            )}
            <div className={styles.toolbar}>
                <p className={styles.muted}>{v_resultados.total} movimientos · Historial de solo lectura</p>
                <div className={styles.actions}>
                    <Boton
                        variant="outlined"
                        state={v_desplazamiento ? "default" : "disabled"}
                        onClick={() => fn_asignarDesplazamiento(Math.max(0, v_desplazamiento - 50))}
                    >
                        Anterior
                    </Boton>
                    <Boton
                        variant="outlined"
                        state={v_desplazamiento + 50 < v_resultados.total ? "default" : "disabled"}
                        onClick={() => fn_asignarDesplazamiento(v_desplazamiento + 50)}
                    >
                        Siguiente
                    </Boton>
                </div>
            </div>
        </section>
    );
}
