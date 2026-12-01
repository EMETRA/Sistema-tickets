import { randomUUID } from "node:crypto";
import { mkdir, readFile, readdir, unlink, writeFile, link } from "node:fs/promises";
import { join } from "node:path";
import { fn_obtenerEndpointGraphql } from "@/compartido/api/config/entorno";
import {
    fn_obtenerDiagnosticoErrorGraphql,
    fn_obtenerEstadoErrorGraphql,
} from "@/compartido/api/graphql/errorServidor";
type Evento = {
    referencia: string;
    origen: "PANEL";
    operacion: string;
    codigos: string[];
    ocurridoEn: string;
};
let v_estaVaciando = false;
let v_temporizador: NodeJS.Timeout | undefined;
const fn_obtenerDirectorio = () => process.env.TICKETS_ERROR_QUEUE_DIR || "/tmp/tickets-panel-incidents";
export function fn_obtenerReferenciaBackend(error: unknown): string | undefined {
    const v_raiz = error as {
        response?: {
            errors?: {
                extensions?: {
                    referencia?: unknown;
                    originalError?: { referencia?: unknown };
                };
            }[];
        };
    };
    const v_e = v_raiz?.response?.errors?.[0]?.extensions;
    const v_valor = v_e?.referencia || v_e?.originalError?.referencia;
    return typeof v_valor === "string" && /^[a-f0-9-]{36}$/.test(v_valor) ? v_valor : undefined;
}
export async function fn_encolarIncidentePanel(operacion: string, error: unknown, referencia = randomUUID()) {
    const v_existente = fn_obtenerReferenciaBackend(error);
    if (v_existente) return v_existente;
    if ([401, 403].includes(fn_obtenerEstadoErrorGraphql(error))) return referencia;
    const v_diagnostico = fn_obtenerDiagnosticoErrorGraphql(error);
    if (
        v_diagnostico.codigosGraphql.some((c) => ["BAD_USER_INPUT", "BAD_REQUEST"].includes(c)) &&
        !v_diagnostico.codigosOracle.length
    )
        return referencia;
    const v_evento: Evento = {
        referencia,
        origen: "PANEL",
        operacion: operacion.replace(/[^A-Za-z0-9_.:/-]/g, "_").slice(0, 120),
        codigos: [
            ...v_diagnostico.codigosOracle,
            ...v_diagnostico.codigosTransporte,
            ...v_diagnostico.codigosGraphql,
        ].slice(0, 12),
        ocurridoEn: new Date().toISOString(),
    };
    try {
        await mkdir(fn_obtenerDirectorio(), { recursive: true, mode: 0o700 });
        if ((await readdir(fn_obtenerDirectorio())).length >= 10000) throw Error("QUEUE_FULL");
        const v_temporal = join(fn_obtenerDirectorio(), referencia + "." + randomUUID() + ".tmp");
        try {
            await writeFile(v_temporal, JSON.stringify(v_evento), {
                flag: "wx",
                mode: 0o600,
            });
            await link(v_temporal, join(fn_obtenerDirectorio(), referencia + ".json"));
        } finally {
            await unlink(v_temporal).catch(() => {});
        }
        if (!v_temporizador) {
            v_temporizador = setInterval(() => void fn_vaciarIncidentesPanel(), 30000);
            v_temporizador.unref();
        }
        void fn_vaciarIncidentesPanel();
    } catch {
        console.warn(
            JSON.stringify({
                evento: "PANEL_INCIDENCIA_NO_ENCOLADA",
                referencia,
            }),
        );
    }
    return referencia;
}
export async function fn_vaciarIncidentesPanel() {
    if (!v_temporizador) {
        v_temporizador = setInterval(() => void fn_vaciarIncidentesPanel(), 30000);
        v_temporizador.unref();
    }
    if (v_estaVaciando || !process.env.TICKETS_PANEL_ERROR_TOKEN) return;
    v_estaVaciando = true;
    try {
        const v_url = new URL(fn_obtenerEndpointGraphql());
        v_url.pathname = v_url.pathname.replace(/\/graphql\/?$/, "") + "/platform/integrations/panel-errors";
        v_url.search = "";
        const v_archivos = (await readdir(fn_obtenerDirectorio()))
            .filter((name) => /^[a-f0-9-]{36}\.json$/.test(name))
            .sort()
            .slice(0, 50);
        for (const v_nombre of v_archivos) {
            const v_respuesta = await fetch(v_url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: "Bearer " + process.env.TICKETS_PANEL_ERROR_TOKEN,
                },
                body: await readFile(join(fn_obtenerDirectorio(), v_nombre), "utf8"),
                redirect: "error",
                cache: "no-store",
                signal: AbortSignal.timeout(5000),
            });
            if (!v_respuesta.ok) break;
            const v_resultado = (await v_respuesta.json()) as { encolada?: boolean };
            if (v_resultado.encolada !== true) break;
            await unlink(join(fn_obtenerDirectorio(), v_nombre));
        }
    } catch {
        /* Se conserva en disco; no se registra otra incidencia por un fallo del emisor. */
    } finally {
        v_estaVaciando = false;
    }
}
