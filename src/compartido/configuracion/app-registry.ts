import { WorkerNotificationsWorkspace } from "@/features/notificaciones/pantallas/WorkerNotificationsWorkspace";
import { ViviPmtWorkspace } from "@/features/pmt/pantallas/ViviPmtWorkspace";
import { CctConsultas, CctFormularios, CctReportes } from "@/features/cct/pantallas/CctWorkspace";
import { TransitReprintsWorkspace } from "@/features/juzgado/pantallas/TransitReprintsWorkspace";
import { ViviReportsWorkspace } from "@/features/vivi/pantallas/ViviReportsWorkspace";
import { PayrollWorkspace } from "@/features/rrhh/pantallas/PayrollWorkspace";
import { HrCampaignsWorkspace } from "@/features/rrhh/pantallas/HrCampaignsWorkspace";
import type { ComponentType } from "react";
import ConsultaVehiculos from "@/features/vehiculos/pantallas/ConsultaVehiculos";

import MOD04 from "@/features/rrhh/pantallas/MOD04";
import MOD05 from "@/features/rrhh/pantallas/MOD05";
import MOD07 from "@/features/manuales/pantallas/MOD07";
import MOD08 from "@/features/financiero/pantallas/MOD08";
import MOD10 from "@/features/notificaciones/pantallas/MOD10";

import COM03 from "@/features/comunicacion/pantallas/COM03";
import JUZ01 from "@/features/juzgado/pantallas/JUZ01";

/**
 * Registro de vistas de módulos (hojas del árbol de apps).
 * La clave debe coincidir con el `id` del módulo en apps-catalog.
 */
export const APP_REGISTRY: Record<string, ComponentType> = {
    mod04: MOD04,
    mod05: MOD05,
    mod07: MOD07,
    mod08: MOD08,
    mod10: MOD10,
    "rh-boletas": PayrollWorkspace,
    "rh-datos": HrCampaignsWorkspace,
    "vivi-reportes": ViviReportsWorkspace,
    "worker-notificaciones": WorkerNotificationsWorkspace,
    "pmt-avisame": ViviPmtWorkspace,
    "cct-consultas": CctConsultas,
    "cct-cepos": CctFormularios,
    "cct-reportes": CctReportes,
    // COM-03: la clave es el id del módulo en la ruta /home/comunicacion/contenido/noticias
    noticias: COM03,
    "consulta-vehiculos": ConsultaVehiculos,
    juz01: JUZ01,
    juz02: TransitReprintsWorkspace,
};

export function getAppComponent(moduleId: string): ComponentType | null {
    return APP_REGISTRY[moduleId] ?? null;
}
