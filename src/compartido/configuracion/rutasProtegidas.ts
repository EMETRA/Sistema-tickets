export const RUTAS_PROTEGIDAS = [
    "/aplicaciones",
    "/ayuda",
    "/espacio",
    "/home",
    "/tickets",
    "/tickets-creation",
    "/mis-tickets",
    "/statistics",
    "/equipo",
    "/config",
    "/usuarios",
    "/mi-perfil",
    "/notificaciones",
    "/ajustes",
];

export const RUTAS_PUBLICAS = ["/"];

/** Rutas solo para usuarios no logueados (redirigen a /home si hay sesión). */
export const RUTAS_SIN_REGISTRO = ["/login", "/forgot-password"];

/**
 * Requieren sesión pero no pasan por el gate de roles
 * (evita loops al denegar acceso).
 */
export const RUTAS_SOLO_SESION = ["/unauthorized"];
