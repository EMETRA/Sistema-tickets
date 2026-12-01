import { NextRequest } from "next/server";
import { RolUsuario } from "@/compartido/tipos/roles";
import {
    NOMBRE_COOKIE_AUTENTICACION,
    NOMBRE_COOKIE_ROL_AUTENTICACION,
    NOMBRE_COOKIE_DEPARTAMENTO_AUTENTICACION,
} from "@/compartido/autenticacion/constantes";
import { fn_normalizarRol } from "@/compartido/autenticacion/normalizarRol";

export type Sesion = {
    token: string;
    role: RolUsuario;
    departamento: string | null;
};

export function fn_obtenerSesionDesdeSolicitud(request: NextRequest): Sesion | null {
    const v_token = request.cookies.get(NOMBRE_COOKIE_AUTENTICACION)?.value;

    if (!v_token) return null;

    const v_cookieRol = request.cookies.get(NOMBRE_COOKIE_ROL_AUTENTICACION)?.value;
    const v_rol = fn_normalizarRol(v_cookieRol);
    const v_departamento = request.cookies.get(NOMBRE_COOKIE_DEPARTAMENTO_AUTENTICACION)?.value ?? null;

    return { token: v_token, role: v_rol, departamento: v_departamento };
}
