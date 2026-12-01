"use client";

import type { MetaApp } from "@/compartido/configuracion/apps-catalog";
import { EspacioArea } from "@/components/organisms/AreaWorkspace";

type PropsVistaAppsSeccion = {
    appId: string;
    sectionId: string;
    title: string;
    modules: MetaApp[];
};

/** Sección de un área: la presenta AreaWorkspace (módulos, recientes y accesos). */
export function VistaAppsSeccion({ appId, sectionId }: PropsVistaAppsSeccion) {
    return <EspacioArea appId={appId} sectionId={sectionId} />;
}
