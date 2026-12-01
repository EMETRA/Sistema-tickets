import { falloModulo } from "@/compartido/api/graphql/module-response";
import { NextResponse } from "next/server";
import { graphqlRequest } from "@/compartido/api/graphql/client";
import { GET_USER_QUERY, type GetUserResponse } from "@/compartido/api/graphql/usuario";

export async function GET() {
    try {
        const result = await graphqlRequest<GetUserResponse>(GET_USER_QUERY);
        if (!result?.usuario?.id_usuario) throw new Error("PERFIL_INCOMPLETO");
        return NextResponse.json(result, { headers: { "Cache-Control": "private, no-store" } });
    } catch (error) {
        return falloModulo(error, "usuario");
    }
}
