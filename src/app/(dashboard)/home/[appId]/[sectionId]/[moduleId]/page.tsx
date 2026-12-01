import { createElement } from "react";
import { notFound, redirect } from "next/navigation";
import { fn_obtenerModulo } from "@/compartido/configuracion/apps-catalog";
import { fn_obtenerComponenteApp } from "@/compartido/configuracion/app-registry";
import { fn_exigirCatalogoApp } from "@/compartido/configuracion/require-app-catalog";
import { EspacioModulo } from "@/components/templates/ModuleWorkspace/ModuleWorkspace";

type PropsPagina = {
    params: Promise<{ appId: string; sectionId: string; moduleId: string }>;
};

export default async function PaginaAppModulo({ params }: PropsPagina) {
    const { appId: v_idApp, sectionId: v_idSeccion, moduleId: v_idModulo } = await params;
    if (v_idModulo === "mod06") redirect("/espacio/accesos?tab=corporate");
    if (["mod13", "proc01"].includes(v_idModulo)) redirect("/aplicaciones/en-desuso");
    const v_catalogo = await fn_exigirCatalogoApp(`/home/${v_idApp}/${v_idSeccion}/${v_idModulo}`);

    const v_metaModulo = fn_obtenerModulo(v_idApp, v_idSeccion, v_idModulo, v_catalogo);
    if (!v_metaModulo) redirect("/unauthorized");

    const v_componenteApp = fn_obtenerComponenteApp(v_idModulo);
    if (!v_componenteApp) return notFound();

    return (
        <EspacioModulo
            moduleId={v_idModulo}
            title={v_metaModulo.title}
            showHeading={v_idModulo !== "noticias"}
        >
            {createElement(v_componenteApp)}
        </EspacioModulo>
    );
}
