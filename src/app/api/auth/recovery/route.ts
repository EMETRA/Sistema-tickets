import { fn_solicitarRecuperacion } from "@/compartido/autenticacion/recovery.server";
export const runtime = "nodejs";
export async function POST(request: Request) {
    return fn_solicitarRecuperacion(request, "POST");
}
export async function PUT(request: Request) {
    return fn_solicitarRecuperacion(request, "PUT");
}
