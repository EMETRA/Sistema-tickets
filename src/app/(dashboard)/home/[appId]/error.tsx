"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { fn_reportarIncidenteEntorno } from "@/compartido/observabilidad/IncidentesEntorno";
import { ErrorCargaAplicacion } from "@/components/organisms/ErrorCargaAplicacion/ErrorCargaAplicacion";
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
