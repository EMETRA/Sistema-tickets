import { falloModulo } from "@/api/graphql/module-response";
import { NextRequest, NextResponse } from "next/server";
import { graphqlRequest } from "@/api/graphql/client";
import { GET_USERS_QUERY, type GetUsersResponse } from "@/api/graphql/users";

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
