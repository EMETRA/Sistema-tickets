"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { fn_reportarIncidenteEntorno } from "@/compartido/observabilidad/RuntimeIncidents";
import { ErrorCargaAplicacion } from "@/components/organisms/ApplicationLoadError/ApplicationLoadError";
export default function ErrorAplicacion({ reset }: { reset: () => void }) {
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
