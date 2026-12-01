"use client";
import { useEffect, useRef, useState, useEffectEvent } from "react";
import { Boton } from "@/components/atoms/Boton";
import { fn_consultarPlataforma } from "@/compartido/plataforma/cliente";
import type { PaginaCct, FilaCct } from "@/features/cct/servicios/cct";
import { PaginadorCct, TablaCct, fn_obtenerErrorCct } from "./PartesCct";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";
export function AsignacionesAgenteCct({ agente }: { agente: FilaCct }) {
    const [v_datos, fn_asignarDatos] = useState<PaginaCct | null>(null),
        [v_estaOcupado, fn_asignarEstaOcupado] = useState(false),
        [v_error, fn_asignarError] = useState("");
    const v_solicitud = useRef<AbortController | null>(null);
    async function fn_cargar(offset = 0) {
        v_solicitud.current?.abort();
        const v_c = new AbortController();
        v_solicitud.current = v_c;
        fn_asignarEstaOcupado(true);
        fn_asignarError("");
        try {
            const v_resultado = await fn_consultarPlataforma<PaginaCct>(
                `/cct/agentes/${encodeURIComponent(agente.TIPO_AGENTE!)}/${encodeURIComponent(agente.CHAPA!)}/asignaciones?offset=${offset}`,
                { signal: v_c.signal },
            );
            if (
                !v_resultado ||
                !Array.isArray(v_resultado.items) ||
                !Number.isSafeInteger(v_resultado.total) ||
                typeof v_resultado.hayMas !== "boolean"
            )
                throw Error("La respuesta de asignaciones no es válida.");
            if (!v_c.signal.aborted) fn_asignarDatos(v_resultado);
        } catch (e) {
            if (!v_c.signal.aborted) fn_asignarError(fn_obtenerErrorCct(e));
        } finally {
            if (!v_c.signal.aborted) fn_asignarEstaOcupado(false);
        }
    }
    // Carga inicial con la versión más reciente de load (sin repetir el efecto).
    const fn_cargarEnCambio = useEffectEvent(() => void fn_cargar());
    useEffect(() => {
        if (agente.TIPO_AGENTE) fn_cargarEnCambio();
        const v_actual = v_solicitud;
        return () => v_actual.current?.abort();
    }, [agente.TIPO_AGENTE, agente.CHAPA]);
    return (
        <section aria-label="Asignaciones de remisiones">
            <h3>Asignaciones de remisiones</h3>
            {!agente.TIPO_AGENTE ? (
                <p>Falta el tipo del agente en el catálogo para enlazar sus talonarios con certeza.</p>
            ) : (
                <>
                    {v_estaOcupado && <Esqueleto variant="table" rows={4} label="Consultando talonarios…" />}
                    {v_error && (
                        <div role="alert" className={styles.error}>
                            {v_error}
                            <Boton variant="outlined" onClick={() => void fn_cargar(v_datos?.offset || 0)}>
                                Reintentar asignaciones
                            </Boton>
                        </div>
                    )}
                    {v_datos && (
                        <>
                            <TablaCct
                                items={v_datos.items}
                                columns={[
                                    "TALONARIO",
                                    "SERIE",
                                    "BOLETA_INICIAL",
                                    "BOLETA_FINAL",
                                    "BOLETA_ACTUAL",
                                    "BOLETAS_RESTANTES",
                                    "ESTATUS",
                                    "FECHA_INICIAL",
                                    "FECHA_FINAL",
                                ]}
                            />
                            <PaginadorCct
                                data={v_datos}
                                disabled={v_estaOcupado}
                                onPage={(offset) => void fn_cargar(offset)}
                            />
                        </>
                    )}
                </>
            )}
        </section>
    );
}
