/**
 * Types para Users
 */
export interface Usuario {
    avatar?: string | null;
    email: string;
    id: string;
    name: string;
    status: string;
    rol: string | null;
    departamento: string | null;
}

export interface RespuestaObtenerUsuarios {
    users: Usuario[];
}
