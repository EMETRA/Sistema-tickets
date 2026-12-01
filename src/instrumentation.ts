import type { Instrumentation } from "next";
export async function register() {
    if (process.env.NEXT_RUNTIME === "nodejs") {
        const { fn_vaciarIncidentesPanel } = await import("@/compartido/observabilidad/incidentesServidor");
        void fn_vaciarIncidentesPanel();
    }
}
export const onRequestError: Instrumentation.onRequestError = async (error, _request, context) => {
    if (process.env.NEXT_RUNTIME === "nodejs") {
        const { fn_encolarIncidentePanel } = await import("@/compartido/observabilidad/incidentesServidor");
        await fn_encolarIncidentePanel("Next." + context.routePath, error);
    }
};
