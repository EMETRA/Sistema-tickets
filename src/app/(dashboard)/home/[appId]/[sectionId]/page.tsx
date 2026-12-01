import { redirect } from "next/navigation";
import { fn_obtenerSeccion } from "@/compartido/configuracion/apps-catalog";
import { fn_exigirCatalogoApp } from "@/compartido/configuracion/require-app-catalog";
import { VistaAppsSeccion } from "./SectionAppsView";

type PropsPagina = {
    params: Promise<{ appId: string; sectionId: string }>;
};

export default async function PaginaAppsSeccion({ params }: PropsPagina) {
    const { appId: v_idApp, sectionId: v_idSeccion } = await params;
    const v_catalogo = await fn_exigirCatalogoApp(`/home/${v_idApp}/${v_idSeccion}`);
    const v_seccion = fn_obtenerSeccion(v_idApp, v_idSeccion, v_catalogo);

    if (!v_seccion) redirect("/unauthorized");

    return (
        <VistaAppsSeccion
            appId={v_idApp}
            sectionId={v_idSeccion}
            title={v_seccion.meta.title}
            modules={v_seccion.modules}
        />
    );
}
