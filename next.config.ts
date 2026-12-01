import type { NextConfig } from "next";

/**
 * Cabeceras de seguridad para todas las respuestas.
 * - frame-ancestors 'self': el Panel solo se incrusta a sí mismo (visor de PDF); evita clickjacking.
 *   Si otro sistema institucional debe mostrarlo en un iframe, agrega aquí su origen exacto.
 * - No se fija script-src: Next y el script de tema (layout.tsx) usan scripts en línea.
 */
const securityHeaders = [
    { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" },
    { key: "X-Frame-Options", value: "SAMEORIGIN" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
];

const nextConfig: NextConfig = {
    // Los laboratorios usan compilaciones separadas y nunca reemplazan el build habitual.
    distDir:
        process.env.TICKETS_ORACLE_LAB === "1"
            ? ".next-oracle"
            : process.env.TICKETS_LOCAL_LAB === "1"
              ? ".next-laboratorio"
              : ".next",
    typescript: {
        tsconfigPath:
            process.env.TICKETS_ORACLE_LAB === "1"
                ? "tsconfig.oracle.json"
                : process.env.TICKETS_LOCAL_LAB === "1"
                  ? "tsconfig.laboratorio.json"
                  : "tsconfig.json",
    },
    poweredByHeader: false,
    // Las imágenes del Panel son locales o vienen del API como blob/data (con `unoptimized`):
    // no se habilitan orígenes remotos para el optimizador de imágenes.
    async headers() {
        return [{ source: "/:path*", headers: securityHeaders }];
    },
};

export default nextConfig;
