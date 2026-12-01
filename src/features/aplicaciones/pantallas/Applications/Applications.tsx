"use client";
import { useRouter } from "next/navigation";
import { AppsGrid } from "@/features/aplicaciones/componentes/AppsGrid";
import { useAppsCatalogContext } from "@/compartido/contexto/AppsCatalogContext";
import { resolveIconFile } from "@/components/atoms/Icon/types";
import { getMainApps } from "@/compartido/configuracion/apps-catalog";
import { AppsDirectory } from "@/components/organisms/AreaWorkspace";
import { Skeleton } from "@/components/atoms/Skeleton";
import { StateNotice } from "@/components/molecules/StateNotice";
import { Button } from "@/components/atoms/Button";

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
