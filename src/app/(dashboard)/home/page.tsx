"use client";

import { useAuthStore } from "@/store/useAuthStore";
import { usePlatform } from "@/platform/context";
import AdminHome from "@/views/Home/Admin";
import TechHome from "@/views/Home/Tech";
import UserHome from "@/views/Home/User";
import { useWorkspaceView } from "@/platform/presentation-context";
import { LaunchpadHome } from "@/views/Platform/LaunchpadHome";
import { Skeleton } from "@/components/client/atoms/Skeleton";
import launchpad from "@/views/Platform/LaunchpadHome.module.scss";

export default function HomePage() {
    const platform = usePlatform();
    const view = useWorkspaceView();
    const role = useAuthStore((state) => state.getRole());

    const views: Partial<Record<string, React.ReactNode>> = {
        ADMINISTRADOR: <AdminHome />,
        TECNICO: <TechHome />,
        DESARROLLADOR: <TechHome />,
        USUARIO: <UserHome />,
    };

    if (platform.data) return <LaunchpadHome key={view.mode + platform.data.actor.id} />;
    if (platform.loading || (!platform.disabled && !platform.error))
        return (
            <div className={launchpad.page}>
                <Skeleton variant="cards" rows={6} label="Cargando tu espacio de trabajo…" />
            </div>
        );
    if (platform.error) return <p role="alert">{platform.error}</p>;
    return views[role] ?? <UserHome />;
}
