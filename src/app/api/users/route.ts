import { falloModulo } from "@/compartido/api/graphql/module-response";
import { NextRequest, NextResponse } from "next/server";
import { graphqlRequest } from "@/compartido/api/graphql/client";
import { GET_USERS_QUERY } from "@/features/tickets/servicios/graphql/getUsers";
import { type GetUsersResponse } from "@/features/tickets/servicios/graphql/usuarios.types";

/**
 * GET /api/users
 *
 * Devuelve la lista de usuarios
 */
export async function GET(_request: NextRequest) {
    try {
        const result = await graphqlRequest<Record<string, unknown>>(GET_USERS_QUERY);
        const typed = result as unknown as GetUsersResponse;
        return NextResponse.json(typed);
    } catch (error) {
        return falloModulo(error, "users");
    }
}
