/**
 * Módulo Home - Exports
 */

// Query Definitions
export {
    GET_USER_QUERY,
    GET_USER_BY_ID_QUERY,
    type GetUserResponse,
    type GetUserByIdResponse,
} from "./usuario";
export { GET_MY_STATS_QUERY, type GetMyStatsResponse } from "./myStats";
export { getAppsCatalog } from "./getAppsCatalog";

// Types
export type {
    UsuarioPerfil,
    DepartamentoPerfil,
    TicketStats,
    VacationStats,
    MonthlyTicketsPoint,
    MyStats,
} from "./types";
