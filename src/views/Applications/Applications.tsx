"use client";
import { useRouter } from "next/navigation";
import { AppsGrid } from "@/components/client/organisms/AppsGrid";
import { useAppsCatalogContext } from "@/context/AppsCatalogContext";
import { resolveIconFile } from "@/components/client/atoms/Icon/types";
import { getMainApps } from "@/config/apps-catalog";
import { AppsDirectory } from "@/components/client/organisms/AreaWorkspace";
import { Skeleton } from "@/components/client/atoms/Skeleton";
import { StateNotice } from "@/components/client/molecules/StateNotice";
import { Button } from "@/components/client/atoms/Button";

export function Applications() {
    const router = useRouter();
    const { catalog, loading, error, refetch } = useAppsCatalogContext();
    if (loading) return <Skeleton variant="cards" rows={6} label="Cargando aplicaciones…" />;
    if (error)
        return (
            <StateNotice
                tone="error"
                title="No se pudo cargar el catálogo de aplicaciones."
                helpTopic="inicio"
                actions={<Button onClick={() => void refetch()}>Reintentar</Button>}
            />
        );
    if (catalog && Object.keys(catalog).length) return <AppsDirectory catalog={catalog} />;
    return (
        <AppsGrid
            title="Aplicaciones autorizadas"
            showHeading={false}
            description=""
            apps={getMainApps(catalog || {}).map((app) => ({
                icon: resolveIconFile(app.iconName),
                iconLabel: app.label,
                title: app.title,
                onButtonClick: () => router.push(`/home/${app.id}`),
            }))}
        />
    );
}
