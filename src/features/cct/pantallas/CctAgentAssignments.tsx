"use client";
import { useEffect, useRef, useState, useEffectEvent } from "react";
import { Button } from "@/components/atoms/Button";
import { platformFetch } from "@/compartido/plataforma/client";
import type { CctPage, CctRow } from "@/features/cct/servicios/cct";
import { CctPager, CctTable, cctError } from "./CctParts";
import styles from "@/components/templates/PlatformPage/PlatformPage.module.scss";
import { Skeleton } from "@/components/atoms/Skeleton";
export function CctAgentAssignments({ agente }: { agente: CctRow }) {
    const [data, setData] = useState<CctPage | null>(null),
        [busy, setBusy] = useState(false),
        [error, setError] = useState("");
    const request = useRef<AbortController | null>(null);
    async function load(offset = 0) {
        request.current?.abort();
        const c = new AbortController();
        request.current = c;
        setBusy(true);
        setError("");
        try {
            const result = await platformFetch<CctPage>(
                `/cct/agentes/${encodeURIComponent(agente.TIPO_AGENTE!)}/${encodeURIComponent(agente.CHAPA!)}/asignaciones?offset=${offset}`,
                { signal: c.signal },
            );
            if (
                !result ||
                !Array.isArray(result.items) ||
                !Number.isSafeInteger(result.total) ||
                typeof result.hayMas !== "boolean"
            )
                throw Error("La respuesta de asignaciones no es válida.");
            if (!c.signal.aborted) setData(result);
        } catch (e) {
            if (!c.signal.aborted) setError(cctError(e));
        } finally {
            if (!c.signal.aborted) setBusy(false);
        }
    }
    // Carga inicial con la versión más reciente de load (sin repetir el efecto).
    const loadOnChange = useEffectEvent(() => void load());
    useEffect(() => {
        if (agente.TIPO_AGENTE) loadOnChange();
        const current = request;
        return () => current.current?.abort();
    }, [agente.TIPO_AGENTE, agente.CHAPA]);
    return (
        <section aria-label="Asignaciones de remisiones">
            <h3>Asignaciones de remisiones</h3>
            {!agente.TIPO_AGENTE ? (
                <p>Falta el tipo del agente en el catálogo para enlazar sus talonarios con certeza.</p>
            ) : (
                <>
                    {busy && <Skeleton variant="table" rows={4} label="Consultando talonarios…" />}
                    {error && (
                        <div role="alert" className={styles.error}>
                            {error}
                            <Button variant="outlined" onClick={() => void load(data?.offset || 0)}>
                                Reintentar asignaciones
                            </Button>
                        </div>
                    )}
                    {data && (
                        <>
                            <CctTable
                                items={data.items}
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
                            <CctPager data={data} disabled={busy} onPage={(offset) => void load(offset)} />
                        </>
                    )}
                </>
            )}
        </section>
    );
}
