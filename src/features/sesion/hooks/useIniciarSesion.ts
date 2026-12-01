'use client';

import { useCallback, useState } from 'react';
import { fn_obtenerClienteSolicitudGraphql } from '@/compartido/api/graphql/cliente';
import { ManejadorError } from '@/compartido/api/graphql/errores';
import { MUTACION_INICIAR_SESION } from '@/features/sesion/servicios/graphql/inicioSesion';
import { type EntradaInicioSesion, type RespuestaInicioSesion } from '@/features/sesion/servicios/graphql/tipos';

/**
 * Estado del login
 */
export interface EstadoInicioSesion {
    loading: boolean;
    error: string | null;
    success: boolean;
}

/**
 * Hook useLogin
 * 
 * Uso:
 * `	sx
 * const { loading, error, login } = useLogin();
 * 
 * const handleSubmit = async (email: string, clave: string) => {
 *   try {
 *     const result = await login(email, clave);
 *     console.log('Login exitoso:', result);
 *     // La gestión del token la maneja otro miembro del equipo
 *   } catch (err) {
 *     console.error('Login fallido:', err);
 *   }
 * };
 * `
 */
export function useIniciarSesion() {
    const [v_estado, fn_asignarEstado] = useState<EstadoInicioSesion>({
        loading: false,
        error: null,
        success: false,
    });

    /**
     * Función para hacer login
     * @param email Email del usuario
     * @param clave Contraseña
     * @param captchaToken Token del captcha de Turnstile (opcional; hoy el login no lo envía)
     * @returns Promesa con el resultado del login (token, refresh_token, expires_in)
     * @throws Error si hay problema en el login
     */
    const fn_iniciarSesion = useCallback(async (
        email: string,
        clave: string,
        captchaToken?: string
    ): Promise<RespuestaInicioSesion | null> => {
        fn_asignarEstado({ loading: true, error: null, success: false });

        // 👇 Validate before try/catch, set error and return null directly
        if (!email || !clave) {
            fn_asignarEstado({ loading: false, error: 'Email y contraseña son requeridos', success: false });
            return null;
        }

        if (!email.includes('@')) {
            fn_asignarEstado({ loading: false, error: 'Email inválido', success: false });
            return null;
        }

        if (clave.trim().length === 0) {
            fn_asignarEstado({ loading: false, error: 'Contraseña no puede estar vacía', success: false });
            return null;
        }

        // El captcha es opcional en el backend (`captchaToken?` en LoginInput): solo se envía si llega.
        // TODO: Turnstile desactivado en el login (indicación de Elías y Feyser, 2026-10-07).
        const v_entrada: EntradaInicioSesion = {
            email: email.trim().toLowerCase(),
            clave,
            ...(captchaToken ? { captchaToken } : {}),
        };

        try {
            const v_variables = { input: v_entrada };
            const fn_solicitar = (query: string) =>
                fn_obtenerClienteSolicitudGraphql<{ login: RespuestaInicioSesion }>(query, { variables: v_variables });
            let v_respuesta: { login: RespuestaInicioSesion };
            try {
                v_respuesta = await fn_solicitar(MUTACION_INICIAR_SESION);
            } catch (error) {
                const v_errores = (error as { graphQLErrors?: { message?: string; extensions?: { code?: string } }[] }).graphQLErrors;
                if (!v_errores?.length || !v_errores.every(item =>
                    item.extensions?.code === "GRAPHQL_VALIDATION_FAILED" &&
                    item.message?.includes('Cannot query field "requiereActivacion" on type "AuthPayload"')))
                    throw error;
                v_respuesta = await fn_solicitar(MUTACION_INICIAR_SESION.replace("requiereActivacion", ""));
            }

            if (!v_respuesta?.login?.token && v_respuesta?.login?.requiereActivacion !== true) {
                fn_asignarEstado({ loading: false, error: 'No se recibió token de autenticación', success: false });
                return null;
            }

            fn_asignarEstado({ loading: false, error: null, success: true });
            return v_respuesta.login;

        } catch (err: unknown) {
            const v_mensajeError = ManejadorError.getUserMessage(err);
            let v_errorUsuario = v_mensajeError || 'Error al iniciar sesión';

            if (ManejadorError.isAuthError(err)) {
                v_errorUsuario = 'Email o contraseña incorrectos';
            } else if (err instanceof Error && err.message.includes('Email')) {
                v_errorUsuario = err.message;
            }

            fn_asignarEstado({ loading: false, error: v_errorUsuario, success: false });
            return null; // 👈 no throw
        }
    }, []);

    return {
        loading: v_estado.loading,
        error: v_estado.error,
        login: fn_iniciarSesion,
    };
}
