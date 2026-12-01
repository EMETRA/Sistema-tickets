import { falloModulo } from "@/api/graphql/module-response";
import { NextResponse } from "next/server";
import { graphqlRequest } from "@/api/graphql/client";
import { GET_USER_QUERY, type GetUserResponse } from "@/api/graphql/home/usuario";

export async function GET() {
    try {
        const result = await graphqlRequest<GetUserResponse>(GET_USER_QUERY);
        if (!result?.usuario?.id_usuario) throw new Error("PERFIL_INCOMPLETO");
        return NextResponse.json(result, { headers: { "Cache-Control": "private, no-store" } });
    } catch (error) {
        return falloModulo(error, "usuario");
    }
}
