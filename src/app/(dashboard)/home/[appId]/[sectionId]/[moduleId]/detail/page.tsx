import { notFound, redirect } from "next/navigation";
import { fn_obtenerModulo } from "@/compartido/configuracion/apps-catalog";
import { fn_exigirCatalogoApp } from "@/compartido/configuracion/require-app-catalog";
import DetalleJUZ01 from "@/features/juzgado/pantallas/JUZ01Detail/JUZ01Detail";
import { CompuertaAccesoModulo } from "@/components/organisms/ModuleAccessGate/ModuleAccessGate";

type PropsPagina = {
    params: Promise<{ appId: string; sectionId: string; moduleId: string }>;
    searchParams: Promise<{ caseNumber?: string | string[] }>;
};

export default async function PaginaDetalleModulo({ params, searchParams }: PropsPagina) {
    const { appId: v_idApp, sectionId: v_idSeccion, moduleId: v_idModulo } = await params;
    const { caseNumber: v_numeroCaso } = await searchParams;
    const v_catalogo = await fn_exigirCatalogoApp(`/home/${v_idApp}/${v_idSeccion}/${v_idModulo}/detail`);

    const v_metaModulo = fn_obtenerModulo(v_idApp, v_idSeccion, v_idModulo, v_catalogo);
    if (!v_metaModulo) redirect("/unauthorized");

    if (v_idModulo !== "juz01") return notFound();

    if (typeof v_numeroCaso !== "string" || v_numeroCaso.trim() === "") return notFound();

    return (
        <CompuertaAccesoModulo moduleId={v_idModulo}>
            <DetalleJUZ01 caseNumber={v_numeroCaso} />
        </CompuertaAccesoModulo>
    );
}
