import { NextRequest, NextResponse } from "next/server";
import {
    RUTAS_PROTEGIDAS,
    RUTAS_PUBLICAS,
    RUTAS_SIN_REGISTRO,
    RUTAS_SOLO_SESION,
} from "@/compartido/configuracion/protected-routes";
import { fn_obtenerSesionDesdeSolicitud } from "@/compartido/autenticacion/session";
import { fn_puedeAccederRuta } from "@/compartido/configuracion/route-access";
import { fn_obtenerDestinoAplicacionHeredado } from "@/compartido/configuracion/apps-catalog";

function fn_esRutaInterna(pathname: string) {
    return pathname.startsWith("/_next") || pathname.startsWith("/api") || pathname === "/favicon.ico";
}

function fn_coincidirRuta(pathname: string, routes: string[]) {
    return routes.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

export function proxy(request: NextRequest) {
    const { pathname: v_ruta } = request.nextUrl;

    if (fn_esRutaInterna(v_ruta)) {
        return NextResponse.next();
    }

    const v_esRutaProtegida = fn_coincidirRuta(v_ruta, RUTAS_PROTEGIDAS);
    const v_esRutaPublica = fn_coincidirRuta(v_ruta, RUTAS_PUBLICAS);
    const v_esRutaSinRegistro = fn_coincidirRuta(v_ruta, RUTAS_SIN_REGISTRO);
    const v_esRutaSoloSesion = fn_coincidirRuta(v_ruta, RUTAS_SOLO_SESION);
    const v_esRutaDeclarada =
        v_esRutaProtegida || v_esRutaPublica || v_esRutaSinRegistro || v_esRutaSoloSesion;

    // Rutas no declaradas: dejar que Next.js renderice app/not-found.tsx
    if (!v_esRutaDeclarada) {
        return NextResponse.next();
    }

    const v_sesion = fn_obtenerSesionDesdeSolicitud(request);

    if ((v_esRutaProtegida || v_esRutaSoloSesion) && !v_sesion) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    const v_destino = fn_obtenerDestinoAplicacionHeredado(v_ruta);
    if (v_sesion && v_destino) {
        const v_urlDestino = new URL(v_destino, request.url);
        if (v_destino.startsWith("/home/juzgado/")) v_urlDestino.search = request.nextUrl.search;
        return NextResponse.redirect(v_urlDestino);
    }

    if (v_esRutaSinRegistro && v_sesion) {
        return NextResponse.redirect(new URL("/home", request.url));
    }

    if (v_esRutaProtegida && v_sesion && !fn_puedeAccederRuta(v_sesion.role, v_ruta)) {
        return NextResponse.redirect(new URL("/unauthorized", request.url));
    }

    return NextResponse.next();
}
