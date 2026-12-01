export const NOMBRE_COOKIE_AUTENTICACION = "auth_token";
export const NOMBRE_COOKIE_ROL_AUTENTICACION = "auth_role";
export const NOMBRE_COOKIE_DEPARTAMENTO_AUTENTICACION = "auth_departamento";

export const OPCIONES_COOKIE_AUTENTICACION = {
    expires: 1, // 1 day
    // «Secure» solo si la página se sirve por HTTPS: así una prueba por HTTP puede iniciar sesión
    // sin una variable aparte, y en HTTPS la cookie nunca viaja sin cifrar.
    secure: typeof window !== "undefined" && window.location.protocol === "https:",
    sameSite: "strict" as const,
};
