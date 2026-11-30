"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { AppsGrid } from "@/components/client/organisms/AppsGrid";
import { MetricCard } from "@/components/client/molecules/MetricCard/MetricCard";
import { HomeHeading } from "../HomeHeading";
import { InfoPanel } from "@/components/client/organisms/InfoPanel";
import { ReportTable } from "@/components/client/organisms/ReportTable";

import { EventItemProps } from "@/components/client/molecules/EventItem";
import { IconName } from "@/components/client/atoms/Icon/types";
import { useGetUser, useGetMyStats, useGetMyActivity } from "@/api/hooks";
import { getMainApps } from "@/config/apps-catalog";
import { useAppsCatalogContext } from "@/context/AppsCatalogContext";
import { useAuthStore } from "@/store/useAuthStore";

import styles from "./UserHome.module.scss";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/client/atoms/Skeleton";
import { StateNotice } from "@/components/client/molecules/StateNotice";
import { Button } from "@/components/client/atoms/Button";

const UserHome: React.FC = () => {
    const router = useRouter();
    const departamento = useAuthStore((state) => state.user?.departamento ?? null);
    const {
        catalog,
        loading: catalogLoading,
        error: catalogError,
        refetch: refetchCatalog,
    } = useAppsCatalogContext();
    const { data: userData, loading: loadingUser, refetch: refetchUser } = useGetUser();
    const {
        data: statsData,
        loading: loadingStats,
        error: statsError,
        refetch: refetchMyStats,
    } = useGetMyStats();
    const {
        data: myActivityData,
        loading: loadingMyActivity,
        error: activityError,
        refetch: refetchMyActivity,
    } = useGetMyActivity({ limit: 10 });

    const hasRunOnce = useRef(false);

    useEffect(() => {
        if (!hasRunOnce.current) {
            hasRunOnce.current = true;
            refetchUser();
            refetchMyStats();
        }
    }, [refetchMyActivity, refetchMyStats, refetchUser]);

    const isLoading = loadingUser || catalogLoading;

    const user = userData
        ? {
              name: userData.nombre,
              role: userData.rol || "USUARIO",
              departamento: userData.departamento || departamento,
          }
        : { name: "", role: "", departamento: departamento };

    const reportData =
        statsData?.grafico_mensual?.map((point) => ({
            label: point.mes,
            value: point.tickets,
        })) || [];

    const mainApps = useMemo(() => {
        if (!catalog) return [];
        return getMainApps(catalog);
    }, [catalog]);

    const eventItems: EventItemProps[] = myActivityData
        ? myActivityData.map((activity) => ({
              type: "movement",
              userName: user.name || "Usuario",
              avatarInitials: user.name ? user.name.charAt(0) : "U",
              label: activity.descripcion,
              date: activity.fecha ? new Date(activity.fecha) : new Date(),
          }))
        : [];

    const handleAppClick = (appId: string) => {
        router.push(`/home/${appId}`);
    };

    if (isLoading) {
        return (
            <div className={styles.mainContainer}>
                <HomeHeading description="Tus aplicaciones y actividad reciente." />
                <Skeleton variant="cards" rows={4} label="Cargando información…" />
            </div>
        );
    }

    if (catalogError) {
        return (
            <div className={styles.mainContainer}>
                <StateNotice
                    tone="error"
                    title="No fue posible cargar las aplicaciones."
                    helpTopic="inicio"
                    actions={<Button onClick={() => void refetchCatalog()}>Reintentar aplicaciones</Button>}
                />
            </div>
        );
    }

    return (
        <div className={styles.mainContainer}>
            <HomeHeading description="Accede a tus aplicaciones y consulta tu actividad reciente." />
            {statsData && (
                <div className={styles.metrics}>
                    <MetricCard
                        label="Tickets creados"
                        value={statsData.tickets.ingresados}
                        caption="Registrados por tu usuario"
                    />
                    <MetricCard
                        label="Resueltos"
                        value={statsData.tickets.resueltos}
                        caption="Resultado de atención"
                    />
                    <MetricCard
                        label="Cerrados"
                        value={statsData.tickets.cerrados}
                        caption="Seguimiento finalizado"
                    />
                </div>
            )}
            <div className={styles.dashboardContainer}>
                <div className={styles.eventsAndPerformanceContainer}>
                    {loadingMyActivity ? (
                        <Skeleton variant="list" rows={3} label="Cargando actividad reciente…" />
                    ) : activityError ? (
                        <div role="alert" className={styles.errorPanel}>
                            <p>No se pudo cargar la actividad reciente.</p>
                            <button type="button" onClick={() => void refetchMyActivity()}>
                                Reintentar actividad
                            </button>
                        </div>
                    ) : (
                        <InfoPanel type="my-activity" items={eventItems} className={styles.infoPanel} />
                    )}
                    {loadingStats ? (
                        <Skeleton variant="lines" rows={3} label="Cargando reporte de tickets…" />
                    ) : statsError ? (
                        <div role="alert" className={styles.errorPanel}>
                            <p>No se pudo cargar el reporte de tickets.</p>
                            <button type="button" onClick={() => void refetchMyStats()}>
                                Reintentar reporte
                            </button>
                        </div>
                    ) : (
                        <ReportTable
                            title="Reporte durante el año"
                            iconName="chart-simple-solid"
                            data={reportData}
                            className={styles.reportGraph}
                        />
                    )}
                </div>
                <div className={styles.appsContainer}>
                    <AppsGrid
                        className={styles.homeApps}
                        title="Mis Apps"
                        apps={mainApps.map((app) => ({
                            icon: app.iconName as IconName,
                            iconLabel: app.label,
                            title: app.title,
                            onButtonClick: () => handleAppClick(app.id),
                        }))}
                    />
                </div>
            </div>
        </div>
    );
};

export default UserHome;
