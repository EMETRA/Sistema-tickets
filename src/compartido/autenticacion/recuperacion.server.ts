import "server-only";
import { z } from "zod";
import { CODIGO_RECUPERACION, CORREO_RECUPERACION, CLAVE_RECUPERACION } from "./reglasRecuperacion";

// Mismas reglas que el formulario (auth/recovery-rules.ts).
const ESQUEMA_SOLICITUD = z.object({ correo: CORREO_RECUPERACION }).strict();
const ESQUEMA_CLAVE = z.object({ OTP: CODIGO_RECUPERACION, clave: CLAVE_RECUPERACION }).strict();

export async function fn_solicitarRecuperacion(request: Request, method: "POST" | "PUT") {
    const v_noDisponible =
        "La recuperación no está disponible. Contacta a Informática para restablecer tu acceso.";
    const fn_obtenerRespuesta = (body: object, status: number) =>
        Response.json(body, {
            status,
            headers: { "Cache-Control": "no-store" },
        });
    const v_lector = request.body?.getReader();
    let v_crudo = "";
    if (v_lector) {
        const v_decodificador = new TextDecoder();
        let v_bytes = 0;
        for (;;) {
            const v_parte = await v_lector.read();
            if (v_parte.done) {
                v_crudo += v_decodificador.decode();
                break;
            }
            v_bytes += v_parte.value.byteLength;
            if (v_bytes > 4096) {
                await v_lector.cancel();
                return fn_obtenerRespuesta({ message: "La solicitud no es válida." }, 400);
            }
            v_crudo += v_decodificador.decode(v_parte.value, { stream: true });
        }
    }
    let v_cuerpo: unknown;
    try {
        v_cuerpo = JSON.parse(v_crudo);
    } catch {
        return fn_obtenerRespuesta({ message: "La solicitud no es válida." }, 400);
    }
    const v_validado = (method === "POST" ? ESQUEMA_SOLICITUD : ESQUEMA_CLAVE).safeParse(v_cuerpo);
    if (!v_validado.success)
        return fn_obtenerRespuesta(
            {
                message:
                    method === "POST"
                        ? "Revisa el correo electrónico."
                        : "Revisa el código y los requisitos de la contraseña.",
            },
            400,
        );
    const v_base = process.env.AUTH_RECOVERY_BASE_URL?.trim();
    if (!v_base) return fn_obtenerRespuesta({ message: v_noDisponible }, 503);
    try {
        const v_url = new URL(v_base.endsWith("/") ? v_base : v_base + "/");
        if (
            !["https:", "http:"].includes(v_url.protocol) ||
            v_url.username ||
            v_url.password ||
            v_url.search ||
            v_url.hash
        )
            return fn_obtenerRespuesta({ message: v_noDisponible }, 503);
        const v_origen = await fetch(
            new URL(method === "POST" ? "send-recovery-email" : "recover-password", v_url),
            {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(v_validado.data),
                cache: "no-store",
                redirect: "error",
                signal: AbortSignal.timeout(15000),
            },
        );
        await v_origen.body?.cancel();
        if (method === "POST" && (v_origen.ok || [400, 401, 403, 404].includes(v_origen.status)))
            return fn_obtenerRespuesta(
                {
                    message: "Si la cuenta puede recuperarse, recibirás un código en tu correo.",
                },
                200,
            );
        if (method === "PUT" && v_origen.ok)
            return fn_obtenerRespuesta(
                {
                    message: "Contraseña actualizada. Ya puedes iniciar sesión.",
                },
                200,
            );
        if (v_origen.status === 429)
            return fn_obtenerRespuesta(
                {
                    message:
                        "Has realizado varias solicitudes. Espera unos minutos antes de intentar nuevamente.",
                },
                429,
            );
        if (method === "PUT" && v_origen.status >= 400 && v_origen.status < 500)
            return fn_obtenerRespuesta(
                {
                    message:
                        "No se pudo validar el código o la contraseña. Revisa los datos o solicita otro código.",
                },
                400,
            );
        return fn_obtenerRespuesta({ message: v_noDisponible }, 503);
    } catch {
        return fn_obtenerRespuesta({ message: v_noDisponible }, 503);
    }
}
