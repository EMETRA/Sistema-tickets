"use client";

import { HomeHeading } from "../HomeHeading";
import React, { useEffect, useRef } from "react";
import { MyPerformanceChart } from "@/components/client/organisms/MyPerformanceChart";
import { MyStatisticsPanel } from "@/components/client/organisms/MyStatisticsPanel";
import { InfoPanel } from "@/components/client/organisms/InfoPanel";
import TicketsPanel from "@/features/tickets/components/TicketsPanel/TicketsPanel";
import { EventItemProps } from "@/components/client/molecules/EventItem";
import { TicketData } from "@/features/tickets/components/TicketsPanel";
import { ChipState } from "@/components/client/atoms/TicketStateChip/types";
import {
    useGetUser,
    useGetTechnicianStats,
    useGetTechnicianEvents,
    useGetTechnicianLastTickets,
} from "@/api/hooks";

import styles from "./TechHome.module.scss";
import { Skeleton } from "@/components/client/atoms/Skeleton";
import { StateNotice } from "@/components/client/molecules/StateNotice";
import { Button } from "@/components/client/atoms/Button";

const TechHome: React.FC = () => {
    // Hooks para obtener datos del API
    const { data: userData, loading: loadingUser, error: errorUser, refetch: refetchUser } = useGetUser();
    const {
        data: technicianStatsData,
        loading: loadingStats,
        error: errorStats,
        refetch: refetchTechnicianStats,
    } = useGetTechnicianStats();
    // fecha_inicio hoy de Guatemala
    const {
        data: technicianEventsData,
        loading: loadingEvents,
        error: errorEvents,
        refetch: refetchTechnicianEvents,
    } = useGetTechnicianEvents({
        fecha_inicio: new Intl.DateTimeFormat("fr-CA", {
            timeZone: "America/Guatemala",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
        }).format(new Date()),
    });
    const {
        data: technicianTicketsData,
        loading: loadingTickets,
        error: errorTickets,
        refetch: refetchTechnicianLastTickets,
    } = useGetTechnicianLastTickets({ limit: 10 });

    const hasRunOnce = useRef(false);

    useEffect(() => {
        if (!hasRunOnce.current) {
            hasRunOnce.current = true;
            refetchUser();
            refetchTechnicianStats();
            refetchTechnicianEvents();
            refetchTechnicianLastTickets();
        }
    }, [refetchTechnicianEvents, refetchTechnicianLastTickets, refetchTechnicianStats, refetchUser]);

    // Derivar estados de carga y error
    const isLoading = loadingUser || loadingStats || loadingEvents || loadingTickets;
    const error =
        errorUser || errorStats || errorEvents || errorTickets
            ? "No fue posible cargar la información. Intenta nuevamente."
            : "";

    // Transformar datos del gráfico de rendimiento
    const performanceData =
        technicianStatsData?.grafico_rendimiento?.map((point) => ({
            label: point.mes,
            value: point.resueltos,
        })) || [];

    // Transformar datos de estadísticas
    const statisticInfo = technicianStatsData
        ? {
              percentage:
                  technicianStatsData.tickets > 0
                      ? Math.round((technicianStatsData.resueltos / technicianStatsData.tickets) * 100)
                      : 0,
              resolvedTickets: technicianStatsData.resueltos,
              assignedTickets: technicianStatsData.asignados,
              inProgressTickets: technicianStatsData.pendientes,
          }
        : {
              percentage: 0,
              resolvedTickets: 0,
              assignedTickets: 0,
              inProgressTickets: 0,
          };

    // Transformar eventos a EventItemProps
    const eventItems: EventItemProps[] =
        technicianEventsData?.map((event) => ({
            type: "event" as const,
            eventName: event.titulo,
            date: new Date(event.fecha_inicio),
        })) || [];

    // Transformar tickets del técnico a TicketData
    const sampleTickets: TicketData[] =
        technicianTicketsData?.map((ticket, index) => {
            return {
                id: isNaN(Number(ticket.codigo)) ? index : Number(ticket.codigo),
                description: ticket.titulo,
                userName: userData?.nombre || "Usuario",
                avatarInitials: userData?.nombre ? userData.nombre.charAt(0) : "U",
                assigned: true,
                type: ticket.prioridad || "Normal",
                status: ticket.estado
                    ? ticket.estado.toLowerCase() === "en trabajo"
                        ? ("en_trabajo" as ChipState)
                        : (ticket.estado.toLowerCase() as ChipState)
                    : ("ingresado" as ChipState),
                statusLabel: ticket.estado || "Ingresado",
                dateIngress: new Date(ticket.fecha_creacion),
            };
        }) || [];

    if (isLoading) {
        return (
            <div className={styles.mainContainer}>
                <HomeHeading description="Consulta tus asignaciones, eventos y avance de tickets." />
                <Skeleton variant="cards" rows={4} label="Cargando información…" />
            </div>
        );
    }

    if (error) {
        return (
            <div className={styles.mainContainer}>
                <HomeHeading description="Consulta tus asignaciones, eventos y avance de tickets." />
                <StateNotice
                    tone="error"
                    title={error}
                    helpTopic="inicio"
                    actions={
                        <Button
                            onClick={() => {
                                refetchUser();
                                refetchTechnicianStats();
                                refetchTechnicianEvents();
                                refetchTechnicianLastTickets();
                            }}
                        >
                            Reintentar
                        </Button>
                    }
                />
            </div>
        );
    }

    return (
        <div className={styles.mainContainer}>
            <HomeHeading description="Consulta tus asignaciones, eventos y avance de tickets." />
            <div className={styles.dashboardContainer}>
                <div className={styles.myPerformanceContainer}>
                    <MyPerformanceChart
                        data={performanceData}
                        className={styles.performanceChart}
                        width={1000}
                    />
                    <MyStatisticsPanel {...statisticInfo} />
                </div>
                <div className={styles.eventsAndTicketsContainer}>
                    <InfoPanel type="team" items={eventItems} className={styles.infoPanel} />
                    <TicketsPanel variant="recent-tickets" tickets={sampleTickets} />
                </div>
            </div>
        </div>
    );
};

export default TechHome;
