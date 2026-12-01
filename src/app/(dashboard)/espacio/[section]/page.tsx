import { PlatformRoute } from "@/features/espacio/pantallas/PlatformRoute";
import { PLATFORM_SECTIONS } from "@/compartido/plataforma/navigation";
import { notFound } from "next/navigation";
export default async function WorkspacePage({ params }: { params: Promise<{ section: string }> }) {
    const { section } = await params;
    if (!PLATFORM_SECTIONS.some((s) => s.id === section)) notFound();
    return <PlatformRoute section={section} />;
}
