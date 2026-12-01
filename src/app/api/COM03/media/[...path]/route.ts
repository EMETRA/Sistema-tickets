import { NextRequest, NextResponse } from "next/server";
import {
    fn_obtenerUrlBaseCms,
    fn_obtenerFalloCms,
    ErrorHttpCms,
} from "@/features/comunicacion/servicios/cms/cliente.server";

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
        const { path: v_ruta } = await params;
        if (
            v_ruta.length < 2 ||
            v_ruta[0] !== "noticias" ||
            v_ruta.some((p) => !/^[\w.-]+$/.test(p) || p === "." || p === "..")
        )
            throw new ErrorHttpCms(400, { message: "Ruta de imagen inválida" });
        const v_respuesta = await fetch(
            `${fn_obtenerUrlBaseCms()}/uploads/${v_ruta.map(encodeURIComponent).join("/")}`,
            {
                cache: "no-store",
                signal: AbortSignal.timeout(30000),
                redirect: "error",
            },
        );
        // Si el CMS no informa el tipo, se deduce de la extensión (solo las de imagen permitidas).
        const v_informado = (v_respuesta.headers.get("content-type") || "")
            .split(";")[0]
            .trim()
            .toLowerCase();
        const v_extension = v_ruta[v_ruta.length - 1].split(".").pop()?.toLowerCase() || "";
        const v_tipo = PERMITIDOS.has(v_informado) ? v_informado : POR_EXTENSION[v_extension] || "";
        if (v_respuesta.ok && !v_tipo)
            throw new ErrorHttpCms(415, { message: "Tipo de archivo no permitido" });
        return new NextResponse(v_respuesta.body, {
            status: v_respuesta.status,
            headers: {
                "Content-Type": v_tipo || "application/json",
                "X-Content-Type-Options": "nosniff",
                // Defensa adicional si la respuesta se abre directamente en el navegador.
                "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
            },
        });
    } catch (error) {
        return fn_obtenerFalloCms(error);
    }
}
