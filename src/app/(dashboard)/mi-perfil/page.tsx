import { EspacioPerfilRrhh } from "@/features/rrhh/pantallas/HrProfileWorkspace";
export default async function PaginaMiPerfil({
    searchParams,
}: {
    searchParams: Promise<{ campana?: string }>;
}) {
    const { campana: v_campana } = await searchParams;
    return <EspacioPerfilRrhh campaignId={v_campana} />;
}
