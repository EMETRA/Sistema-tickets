"use client";
import { useState } from "react";
import { usePlatformQuery } from "@/compartido/plataforma/query";
import { Button } from "@/components/atoms/Button";
import { hrDate, type HrCampaign, type HrDelivery } from "@/features/rrhh/servicios/hr";
import { HrSubmission, hrError } from "./HrProfileWorkspace";
import styles from "@/components/templates/PlatformPage/PlatformPage.module.scss";
import { Skeleton } from "@/components/atoms/Skeleton";
type Page = { items: HrDelivery[]; offset: number; hayMas: boolean };
export function HrDeliveryHistory({ campaign, userId }: { campaign: HrCampaign; userId: number }) {
    const [open, setOpen] = useState(false),
        [page, setPage] = useState(0);
    const history = usePlatformQuery<Page>(
        open ? "/hr/campaigns/" + campaign.id + "/users/" + userId + "/history?offset=" + page : null,
    );
    const data = history.data ?? null;
    const error = history.error ? hrError(history.error) : "";
    return (
        <section>
            <Button variant="outlined" onClick={() => setOpen((v) => !v)}>
                {open ? "Ocultar envíos anteriores" : "Ver envíos anteriores"}
            </Button>
            {open && (
                <div>
                    {error && (
                        <p role="alert" className={styles.error}>
                            {error}
                            <Button variant="text" onClick={() => void history.refetch()}>
                                Reintentar historial
                            </Button>
                        </p>
                    )}
                    {!data && !error && (
                        <Skeleton variant="list" rows={3} label="Cargando envíos anteriores…" />
                    )}
                    {data && !data.items.length && <p>No hay envíos anteriores.</p>}
                    {data?.items.map((d) => (
                        <details key={d.id}>
                            <summary>
                                Envío {d.revision} · {hrDate(d.enviadoEn)}
                            </summary>
                            <HrSubmission
                                data={{
                                    campana: campaign,
                                    entrega: d,
                                    estado: "ANTERIOR",
                                }}
                            />
                        </details>
                    ))}
                    {data && (
                        <div className={styles.actions}>
                            <Button
                                variant="outlined"
                                state={page === 0 ? "disabled" : "default"}
                                onClick={() => setPage((v) => Math.max(0, v - 10))}
                            >
                                Más recientes
                            </Button>
                            <Button
                                variant="outlined"
                                state={data.hayMas ? "default" : "disabled"}
                                onClick={() => setPage((v) => v + 10)}
                            >
                                Más antiguos
                            </Button>
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}
