"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { reportRuntimeIncident } from "@/compartido/observabilidad/RuntimeIncidents";
import { ApplicationLoadError } from "@/components/organisms/ApplicationLoadError/ApplicationLoadError";
export default function ApplicationError({ reset }: { reset: () => void }) {
    const router = useRouter();
    useEffect(() => {
        reportRuntimeIncident("REACT_RENDER_ERROR");
    }, []);
    return (
        <ApplicationLoadError
            onRetry={() => {
                router.refresh();
                reset();
            }}
        />
    );
}
