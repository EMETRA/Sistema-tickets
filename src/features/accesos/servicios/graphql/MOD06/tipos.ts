/**
 * Types para MOD06 - Funciones por usuario
 */

export interface FuncionesPorUsuarioAplicacion {
    aplicacion: string;
    nombre: string;
}

export interface FuncionesPorUsuarioEmpresa {
    empresa: string;
    nombre: string;
}

export interface FuncionesPorUsuarioUsuario {
    asignaUsuario: string;
    usuario: string;
}

export interface ElementoFuncionPermiso {
    funcion: number;
    nombre: string;
    permitido: boolean;
    uso?: string | null;
}

export interface EntradaFuncionesPorUsuarioConsulta {
    empresa: string;
    asignaUsuario: string;
    aplicacion: string;
}

export interface FuncionesPorUsuarioConsulta {
    aplicacion: string;
    asignaUsuario: string;
    empresa: string;
    funciones: ElementoFuncionPermiso[];
    totalPermitidas: number;
}

export interface RespuestaObtenerFuncionesPorUsuarioAplicaciones {
    funcionesPorUsuarioAplicaciones: FuncionesPorUsuarioAplicacion[];
}

export interface RespuestaObtenerFuncionesPorUsuarioEmpresas {
    funcionesPorUsuarioEmpresas: FuncionesPorUsuarioEmpresa[];
}

export interface RespuestaObtenerFuncionesPorUsuarioUsuarios {
    funcionesPorUsuarioUsuarios: FuncionesPorUsuarioUsuario[];
}

export interface RespuestaObtenerFuncionesPorUsuarioPermisos {
    funcionesPorUsuarioPermisos: FuncionesPorUsuarioConsulta;
}
