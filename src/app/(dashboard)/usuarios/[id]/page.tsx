import Perfil from "@/features/personas/pantallas/Profile";

export default async function PaginaMiembro({ params }: { params: Promise<{ id: string }> }) {
    const { id: v_id } = await params;
    return <Perfil userId={v_id} />;
}
