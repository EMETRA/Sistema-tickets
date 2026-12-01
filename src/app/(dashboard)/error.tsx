"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ErrorCargaAplicacion } from "@/components/organisms/ApplicationLoadError/ApplicationLoadError";
import { fn_reportarIncidenteEntorno } from "@/compartido/observabilidad/RuntimeIncidents";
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
