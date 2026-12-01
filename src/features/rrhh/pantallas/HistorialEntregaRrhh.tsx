"use client";
import { useState } from "react";
import { useConsultaPlataforma } from "@/compartido/plataforma/consulta";
import { Boton } from "@/components/atoms/Boton";
import { fn_obtenerFechaRrhh, type CampanaRrhh, type EntregaRrhh } from "@/features/rrhh/servicios/rrhh";
import { EnvioRrhh, fn_obtenerErrorRrhh } from "./EspacioPerfilRrhh";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";
type Pagina = { items: EntregaRrhh[]; offset: number; hayMas: boolean };
export function HistorialEntregaRrhh({ campaign, userId }: { campaign: CampanaRrhh; userId: number }) {
    const [v_estaAbierto, fn_asignarEstaAbierto] = useState(false),
        [v_pagina, fn_asignarPagina] = useState(0);
    const v_historial = useConsultaPlataforma<Pagina>(
        v_estaAbierto
            ? "/hr/campaigns/" + campaign.id + "/users/" + userId + "/history?offset=" + v_pagina
            : null,
    );
    const v_datos = v_historial.data ?? null;
    const v_error = v_historial.error ? fn_obtenerErrorRrhh(v_historial.error) : "";
    return (
        <section>
            <Boton variant="outlined" onClick={() => fn_asignarEstaAbierto((v) => !v)}>
                {v_estaAbierto ? "Ocultar envíos anteriores" : "Ver envíos anteriores"}
            </Boton>
            {v_estaAbierto && (
                <div>
                    {v_error && (
                        <p role="alert" className={styles.error}>
                            {v_error}
                            <Boton variant="text" onClick={() => void v_historial.refetch()}>
                                Reintentar historial
                            </Boton>
                        </p>
                    )}
                    {!v_datos && !v_error && (
                        <Esqueleto variant="list" rows={3} label="Cargando envíos anteriores…" />
                    )}
                    {v_datos && !v_datos.items.length && <p>No hay envíos anteriores.</p>}
                    {v_datos?.items.map((d) => (
                        <details key={d.id}>
                            <summary>
                                Envío {d.revision} · {fn_obtenerFechaRrhh(d.enviadoEn)}
                            </summary>
                            <EnvioRrhh
                                data={{
                                    campana: campaign,
                                    entrega: d,
                                    estado: "ANTERIOR",
                                }}
                            />
                        </details>
                    ))}
                    {v_datos && (
                        <div className={styles.actions}>
                            <Boton
                                variant="outlined"
                                state={v_pagina === 0 ? "disabled" : "default"}
                                onClick={() => fn_asignarPagina((v) => Math.max(0, v - 10))}
                            >
                                Más recientes
                            </Boton>
                            <Boton
                                variant="outlined"
                                state={v_datos.hayMas ? "default" : "disabled"}
                                onClick={() => fn_asignarPagina((v) => v + 10)}
                            >
                                Más antiguos
                            </Boton>
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}
