import { NextResponse } from "next/server";
import { graphqlRequest } from "@/compartido/api/graphql/client";
import { estadoErrorGraphql } from "@/compartido/api/graphql/server-error";
import { GET_PERMISOS_NOTICIAS_QUERY } from "@/features/comunicacion/servicios/graphql/COM03/getPermisos";
import { type GetPermisosNoticiasResponse } from "@/features/comunicacion/servicios/graphql/COM03/types";
export async function GET() {
    const headers = { "Cache-Control": "private, no-store" };
    try {
        const response = await graphqlRequest<GetPermisosNoticiasResponse>(GET_PERMISOS_NOTICIAS_QUERY);
        return NextResponse.json({ data: response.usuario?.permisos ?? [] }, { headers });
    } catch (error) {
        const status = estadoErrorGraphql(error);
        return NextResponse.json(
            {
                message:
                    status === 401
                        ? "Sesión expirada o credenciales inválidas"
                        : "No se pudieron consultar los permisos de noticias",
            },
            { status, headers },
        );
    }
}
