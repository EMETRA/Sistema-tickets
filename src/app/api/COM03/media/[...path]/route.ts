import { NextRequest, NextResponse } from "next/server";
import { cmsBaseUrl, cmsFailure, CmsHttpError } from "@/features/comunicacion/servicios/cms/client.server";

/** Solo imágenes (y videos MP4 de noticias antiguas): un HTML o SVG subido al CMS no debe ejecutarse en el origen del Panel. */
const POR_EXTENSION: Record<string, string> = {
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    gif: "image/gif",
    webp: "image/webp",
    mp4: "video/mp4",
};
const PERMITIDOS = new Set(Object.values(POR_EXTENSION));
export async function GET(_request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
    try {
        const { path } = await params;
        if (
            path.length < 2 ||
            path[0] !== "noticias" ||
            path.some((p) => !/^[\w.-]+$/.test(p) || p === "." || p === "..")
        )
            throw new CmsHttpError(400, { message: "Ruta de imagen inválida" });
        const response = await fetch(`${cmsBaseUrl()}/uploads/${path.map(encodeURIComponent).join("/")}`, {
            cache: "no-store",
            signal: AbortSignal.timeout(30000),
            redirect: "error",
        });
        // Si el CMS no informa el tipo, se deduce de la extensión (solo las de imagen permitidas).
        const informado = (response.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
        const extension = path[path.length - 1].split(".").pop()?.toLowerCase() || "";
        const type = PERMITIDOS.has(informado) ? informado : POR_EXTENSION[extension] || "";
        if (response.ok && !type) throw new CmsHttpError(415, { message: "Tipo de archivo no permitido" });
        return new NextResponse(response.body, {
            status: response.status,
            headers: {
                "Content-Type": type || "application/json",
                "X-Content-Type-Options": "nosniff",
                // Defensa adicional si la respuesta se abre directamente en el navegador.
                "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
            },
        });
    } catch (error) {
        return cmsFailure(error);
    }
}
