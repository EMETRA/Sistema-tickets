import { PaginaRegistro } from "@/features/registros/pantallas/PaginaRegistro";
export default async function PaginaRegistroPlataforma({
    params,
}: {
    params: Promise<{ type: string; id: string }>;
}) {
    const { type: v_tipo, id: v_id } = await params;
    return <PaginaRegistro type={v_tipo} id={v_id} />;
}
