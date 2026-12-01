"use client";

import { usePlatform } from "@/platform/context";
import { useWorkspaceView } from "@/platform/presentation-context";
import { LaunchpadHome } from "@/views/Platform/LaunchpadHome";
import { Skeleton } from "@/components/client/atoms/Skeleton";
import { StateNotice } from "@/components/client/molecules/StateNotice";
import launchpad from "@/views/Platform/LaunchpadHome.module.scss";

export default function HomePage() {
    const platform = usePlatform();
    const view = useWorkspaceView();

    if (platform.data) return <LaunchpadHome key={view.mode + platform.data.actor.id} />;
    if (platform.loading)
        return (
            <div className={launchpad.page}>
                <Skeleton variant="cards" rows={6} label="Cargando tu espacio de trabajo…" />
            </div>
        );
    return (
        <div className={launchpad.page}>
            <StateNotice
                tone={platform.disabled ? "info" : "error"}
                title={
                    platform.disabled
                        ? "El Panel institucional no está activo en este servidor"
                        : "No se pudo cargar tu espacio de trabajo"
                }
                description={
                    platform.disabled
                        ? "Informática debe activar TICKETS_PLATFORM_ENABLED en el Panel y en api-tickets."
                        : platform.error
                }
                helpTopic="inicio"
            />
        </div>
    );
}
