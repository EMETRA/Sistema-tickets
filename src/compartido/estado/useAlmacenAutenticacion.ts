import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import Cookies from "js-cookie";
import { UsuarioPerfil } from "@/compartido/api/graphql/aplicaciones/tipos";
import { RolUsuario } from "@/compartido/tipos/roles";
import {
    NOMBRE_COOKIE_AUTENTICACION,
    OPCIONES_COOKIE_AUTENTICACION,
    NOMBRE_COOKIE_ROL_AUTENTICACION,
    NOMBRE_COOKIE_DEPARTAMENTO_AUTENTICACION,
} from "@/compartido/autenticacion/constantes";
import { fn_normalizarRol } from "@/compartido/autenticacion/normalizarRol";

interface EstadoAutenticacion {
    token: string | null;
    user: UsuarioPerfil | null;
    userId: UsuarioPerfil["id_usuario"] | null;
    isHydrated: boolean;

    setAuth: (token: string, user: UsuarioPerfil) => void;
    logout: () => void;
    setHydrated: () => void;

    hasRole: (roles: RolUsuario | RolUsuario[]) => boolean;
    getRole: () => RolUsuario;
    getUserId: () => UsuarioPerfil["id_usuario"] | null;
    getDepartamento: () => string | null;
}

function fn_sincronizarCookiesAutenticacion(token: string, role: RolUsuario, departamento?: string | null) {
    Cookies.set(NOMBRE_COOKIE_AUTENTICACION, token, OPCIONES_COOKIE_AUTENTICACION);
    Cookies.set(NOMBRE_COOKIE_ROL_AUTENTICACION, role, OPCIONES_COOKIE_AUTENTICACION);
    if (departamento) {
        Cookies.set(NOMBRE_COOKIE_DEPARTAMENTO_AUTENTICACION, departamento, OPCIONES_COOKIE_AUTENTICACION);
    } else {
        Cookies.remove(NOMBRE_COOKIE_DEPARTAMENTO_AUTENTICACION);
    }
}

export const useAlmacenAutenticacion = create<EstadoAutenticacion>()(
    persist(
        (set, get) => ({
            token: null,
            user: null,
            userId: null,
            isHydrated: false,

            setAuth: (token, user) => {
                const v_rol = fn_normalizarRol(user.rol);
                set({
                    token,
                    user: { ...user },
                    userId: user.id_usuario,
                });

                fn_sincronizarCookiesAutenticacion(token, v_rol, user.departamento);
            },

            logout: () => {
                set({ token: null, user: null, userId: null });
                Cookies.remove(NOMBRE_COOKIE_AUTENTICACION);
                Cookies.remove(NOMBRE_COOKIE_ROL_AUTENTICACION);
                Cookies.remove(NOMBRE_COOKIE_DEPARTAMENTO_AUTENTICACION);
                localStorage.removeItem("auth-storage");
                window.location.href = "/login";
            },

            setHydrated: () => set({ isHydrated: true }),

            getRole: () => fn_normalizarRol(get().user?.rol),

            hasRole: (roles) => {
                const v_rolActual = get().getRole();
                return Array.isArray(roles) ? roles.includes(v_rolActual) : v_rolActual === roles;
            },

            getUserId: () => get().userId,

            getDepartamento: () => get().user?.departamento ?? null,
        }),
        {
            name: "auth-storage",
            storage: createJSONStorage(() => localStorage),
            onRehydrateStorage: () => (state) => {
                if (state?.token && state.user) {
                    const v_rol = fn_normalizarRol(state.user.rol);
                    fn_sincronizarCookiesAutenticacion(state.token, v_rol, state.user.departamento);
                }
                state?.setHydrated();
            },
        },
    ),
);
