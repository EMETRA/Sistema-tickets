import { RutaPlataforma } from "@/features/espacio/pantallas/RutaPlataforma";
import { SECCIONES_PLATAFORMA } from "@/compartido/plataforma/navegacion";
import { notFound } from "next/navigation";
export default async function PaginaEspacio({ params }: { params: Promise<{ section: string }> }) {
    const { section: v_seccion } = await params;
    if (!SECCIONES_PLATAFORMA.some((s) => s.id === v_seccion)) notFound();
    return <RutaPlataforma section={v_seccion} />;
}
