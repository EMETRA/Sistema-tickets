"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ErrorCargaAplicacion } from "@/components/organisms/ErrorCargaAplicacion/ErrorCargaAplicacion";
import { fn_reportarIncidenteEntorno } from "@/compartido/observabilidad/IncidentesEntorno";
export default function ErrorPanel({ reset }: { reset: () => void }) {
    const v_enrutador = useRouter();
    useEffect(() => {
        fn_reportarIncidenteEntorno("REACT_RENDER_ERROR");
    }, []);
    return (
        <ErrorCargaAplicacion
            onRetry={() => {
                v_enrutador.refresh();
                reset();
            }}
        />
    );
}
