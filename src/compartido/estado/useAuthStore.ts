import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import Cookies from "js-cookie";
import { UsuarioPerfil } from "@/compartido/api/graphql/aplicaciones/types";
import { UserRole } from "@/compartido/tipos/roles";
import {
    AUTH_COOKIE_NAME,
    AUTH_COOKIE_OPTIONS,
    AUTH_ROLE_COOKIE_NAME,
    AUTH_DEPARTAMENTO_COOKIE_NAME,
} from "@/compartido/autenticacion/constants";
import { normalizeRole } from "@/compartido/autenticacion/normalizeRole";

interface AuthState {
    token: string | null;
    user: UsuarioPerfil | null;
    userId: UsuarioPerfil["id_usuario"] | null;
    isHydrated: boolean;

    setAuth: (token: string, user: UsuarioPerfil) => void;
    logout: () => void;
    setHydrated: () => void;

    hasRole: (roles: UserRole | UserRole[]) => boolean;
    getRole: () => UserRole;
    getUserId: () => UsuarioPerfil["id_usuario"] | null;
    getDepartamento: () => string | null;
}

function syncAuthCookies(token: string, role: UserRole, departamento?: string | null) {
    Cookies.set(AUTH_COOKIE_NAME, token, AUTH_COOKIE_OPTIONS);
    Cookies.set(AUTH_ROLE_COOKIE_NAME, role, AUTH_COOKIE_OPTIONS);
    if (departamento) {
        Cookies.set(AUTH_DEPARTAMENTO_COOKIE_NAME, departamento, AUTH_COOKIE_OPTIONS);
    } else {
        Cookies.remove(AUTH_DEPARTAMENTO_COOKIE_NAME);
    }
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            token: null,
            user: null,
            userId: null,
            isHydrated: false,

            setAuth: (token, user) => {
                const role = normalizeRole(user.rol);
                set({
                    token,
                    user: { ...user },
                    userId: user.id_usuario,
                });

                syncAuthCookies(token, role, user.departamento);
            },

            logout: () => {
                set({ token: null, user: null, userId: null });
                Cookies.remove(AUTH_COOKIE_NAME);
                Cookies.remove(AUTH_ROLE_COOKIE_NAME);
                Cookies.remove(AUTH_DEPARTAMENTO_COOKIE_NAME);
                localStorage.removeItem("auth-storage");
                window.location.href = "/login";
            },

            setHydrated: () => set({ isHydrated: true }),

            getRole: () => normalizeRole(get().user?.rol),

            hasRole: (roles) => {
                const currentRole = get().getRole();
                return Array.isArray(roles) ? roles.includes(currentRole) : currentRole === roles;
            },

            getUserId: () => get().userId,

            getDepartamento: () => get().user?.departamento ?? null,
        }),
        {
            name: "auth-storage",
            storage: createJSONStorage(() => localStorage),
            onRehydrateStorage: () => (state) => {
                if (state?.token && state.user) {
                    const role = normalizeRole(state.user.rol);
                    syncAuthCookies(state.token, role, state.user.departamento);
                }
                state?.setHydrated();
            },
        },
    ),
);
