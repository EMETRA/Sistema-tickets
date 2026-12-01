import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { fn_obtenerDiagnosticoErrorGraphql, fn_obtenerEstadoErrorGraphql } from "./errorServidor";
import { fn_encolarIncidentePanel } from "@/compartido/observabilidad/incidentesServidor";

/** Error público de los módulos: conserva sesión/permisos y un diagnóstico correlacionable. */
export async function fn_responderFalloModulo(error: unknown, operacion: string) {
    const v_referencia = await fn_encolarIncidentePanel(operacion, error, randomUUID());
    const v_estado = fn_obtenerEstadoErrorGraphql(error);
    console.error({
        evento: "PANEL_MODULO_FALLIDO",
        operacion,
        referencia: v_referencia,
        status: v_estado,
        ...fn_obtenerDiagnosticoErrorGraphql(error),
    });
    const v_mensaje =
        v_estado === 401
            ? "Tu sesión expiró. Inicia sesión nuevamente."
            : v_estado === 403
              ? "No tienes permisos para realizar esta operación."
              : "No se pudo completar la consulta. Conserva los datos y reintenta.";
    return NextResponse.json(
        { codigo: "PANEL_MODULO_FALLIDO", message: v_mensaje, referencia: v_referencia },
        { status: v_estado, headers: { "Cache-Control": "private, no-store" } },
    );
}
