import { RolUsuario } from "@/compartido/tipos/roles";
import { ROLES_USUARIO } from "@/compartido/configuracion/constantes";

const ROLES_VALIDOS = Object.values(ROLES_USUARIO) as RolUsuario[];

/**
 * Normaliza un string de rol a UserRole válido.
 * Si no es válido o está vacío, retorna USUARIO.
 */
export function fn_normalizarRol(role?: string | null): RolUsuario {
    if (!role) return ROLES_USUARIO.USUARIO;

    const v_rolMayusculas = role.toUpperCase();
    if (ROLES_VALIDOS.includes(v_rolMayusculas as RolUsuario)) {
        return v_rolMayusculas as RolUsuario;
    }

    return ROLES_USUARIO.USUARIO;
}
