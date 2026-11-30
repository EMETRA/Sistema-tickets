export const AUTH_COOKIE_NAME = "auth_token";
export const AUTH_ROLE_COOKIE_NAME = "auth_role";
export const AUTH_DEPARTAMENTO_COOKIE_NAME = "auth_departamento";

export const AUTH_COOKIE_OPTIONS = {
    expires: 1, // 1 day
    // «Secure» solo si la página se sirve por HTTPS: así una prueba por HTTP puede iniciar sesión
    // sin una variable aparte, y en HTTPS la cookie nunca viaja sin cifrar.
    secure: typeof window !== "undefined" && window.location.protocol === "https:",
    sameSite: "strict" as const,
};
