import { EspacioNotificacionesTrabajador } from "@/features/notificaciones/pantallas/EspacioNotificacionesTrabajador";
import { EspacioPmtVivi } from "@/features/pmt/pantallas/EspacioPmtVivi";
import { CctConsultas, CctFormularios, CctReportes } from "@/features/cct/pantallas/EspacioCct";
import { EspacioReimpresionesTransito } from "@/features/juzgado/pantallas/EspacioReimpresionesTransito";
import { EspacioReportesVivi } from "@/features/vivi/pantallas/EspacioReportesVivi";
import { EspacioSoporteAppRem } from "@/features/apprem/pantallas/EspacioSoporteAppRem";
import { EspacioNomina } from "@/features/rrhh/pantallas/EspacioNomina";
import { EspacioCampanasRrhh } from "@/features/rrhh/pantallas/EspacioCampanasRrhh";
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
export const REGISTRO_APP: Record<string, ComponentType> = {
    mod04: MOD04,
    mod05: MOD05,
    mod07: MOD07,
    mod08: MOD08,
    mod10: MOD10,
    "rh-boletas": EspacioNomina,
    "rh-datos": EspacioCampanasRrhh,
    "vivi-reportes": EspacioReportesVivi,
    "apprem-soporte": EspacioSoporteAppRem,
    "worker-notificaciones": EspacioNotificacionesTrabajador,
    "pmt-avisame": EspacioPmtVivi,
    "cct-consultas": CctConsultas,
    "cct-cepos": CctFormularios,
    "cct-reportes": CctReportes,
    // COM-03: la clave es el id del módulo en la ruta /home/comunicacion/contenido/noticias
    noticias: COM03,
    "consulta-vehiculos": ConsultaVehiculos,
    juz01: JUZ01,
    juz02: EspacioReimpresionesTransito,
};

export function fn_obtenerComponenteApp(moduleId: string): ComponentType | null {
    return REGISTRO_APP[moduleId] ?? null;
}
