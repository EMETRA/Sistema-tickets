/**
 * Tipos y helpers puros del árbol de aplicaciones.
 */

export type MetaApp = {
    id: string;
    label: string;
    title: string;
    iconName: string;
};

export type SeccionApp = {
    meta: MetaApp;
    modules: MetaApp[];
};

export type AppPrincipal = {
    meta: MetaApp;
    sections: Record<string, SeccionApp>;
};

export type CatalogoApps = Record<string, AppPrincipal>;

export type RutaAppResuelta = {
    appId: string;
    sectionId?: string;
    moduleId?: string;
};

export function fn_obtenerAppsPrincipales(catalog: CatalogoApps): MetaApp[] {
    return Object.values(catalog).map((app) => app.meta);
}

export function fn_obtenerAppPrincipal(appId: string, catalog: CatalogoApps): AppPrincipal | null {
    return catalog[appId] ?? null;
}

export function fn_obtenerSecciones(appId: string, catalog: CatalogoApps): MetaApp[] {
    const v_app = catalog[appId];
    if (!v_app) return [];
    return Object.values(v_app.sections).map((section) => section.meta);
}

export function fn_obtenerSeccion(
    appId: string,
    sectionId: string,
    catalog: CatalogoApps,
): SeccionApp | null {
    return catalog[appId]?.sections[sectionId] ?? null;
}

export function fn_obtenerModulos(appId: string, sectionId: string, catalog: CatalogoApps): MetaApp[] {
    return fn_obtenerSeccion(appId, sectionId, catalog)?.modules ?? [];
}

export function fn_obtenerModulo(
    appId: string,
    sectionId: string,
    moduleId: string,
    catalog: CatalogoApps,
): MetaApp | null {
    const v_modulos = fn_obtenerModulos(appId, sectionId, catalog);
    return v_modulos.find((m) => m.id === moduleId) ?? null;
}

export function fn_obtenerIdPrimeraSeccion(appId: string, catalog: CatalogoApps): string | null {
    const v_secciones = Object.keys(catalog[appId]?.sections ?? {});
    return v_secciones[0] ?? null;
}

/**
 * Interpreta un pathname bajo /home/... como contexto de apps.
 * `/home` solo → null (no es contexto de app principal).
 */
export function fn_resolverRutaApp(pathname: string): RutaAppResuelta | null {
    if (!pathname.startsWith("/home/")) return null;

    const v_partes = pathname.slice("/home/".length).split("/").filter(Boolean);
    if (v_partes.length === 0) return null;

    const [v_idApp, v_idSeccion, v_idModulo] = v_partes;
    return {
        appId: v_idApp,
        ...(v_idSeccion ? { sectionId: v_idSeccion } : {}),
        ...(v_idModulo ? { moduleId: v_idModulo } : {}),
    };
}

/** True si el path completo existe en el catálogo (app / sección / módulo). */
export function fn_esRutaAppConocida(pathname: string, catalog: CatalogoApps): boolean {
    const v_resuelto = fn_resolverRutaApp(pathname);
    if (!v_resuelto) return false;

    const v_app = catalog[v_resuelto.appId];
    if (!v_app) return false;

    if (!v_resuelto.sectionId) return true;

    const v_seccion = v_app.sections[v_resuelto.sectionId];
    if (!v_seccion) return false;

    if (!v_resuelto.moduleId) return true;

    return v_seccion.modules.some((m) => m.id === v_resuelto.moduleId);
}

/** Metadata para TopBar según la profundidad del path. */
export function fn_obtenerMetaRutaApp(pathname: string, catalog: CatalogoApps): MetaApp | null {
    const v_resuelto = fn_resolverRutaApp(pathname);
    if (!v_resuelto) return null;

    const v_app = catalog[v_resuelto.appId];
    if (!v_app) return null;

    if (v_resuelto.moduleId && v_resuelto.sectionId) {
        return fn_obtenerModulo(v_resuelto.appId, v_resuelto.sectionId, v_resuelto.moduleId, catalog);
    }

    if (v_resuelto.sectionId) {
        return v_app.sections[v_resuelto.sectionId]?.meta ?? null;
    }

    return v_app.meta;
}

export function fn_construirRutaSeccion(appId: string, sectionId: string): string {
    return `/home/${appId}/${sectionId}`;
}

export function fn_construirRutaModulo(appId: string, sectionId: string, moduleId: string): string {
    return `/home/${appId}/${sectionId}/${moduleId}`;
}

/** Catálogo público vigente, incluso si el API conserva la ubicación anterior. */
export function fn_obtenerCatalogoAppsPublico(catalog: CatalogoApps): CatalogoApps {
    const v_resultado: CatalogoApps = {};
    let v_moduloCaso: MetaApp | undefined;
    const v_oculto = [
        "proc01",
        "mod13",
        "mod06",
        "mod01",
        "exportmod01",
        "save-mod01",
        "dashboard-proyectos",
        "dashboard-colaboradores",
    ];
    for (const [v_idApp, v_app] of Object.entries(catalog)) {
        const v_secciones: Record<string, SeccionApp> = {};
        for (const [v_idSeccion, v_seccion] of Object.entries(v_app.sections)) {
            const v_modulos = v_seccion.modules.filter((module) => {
                if (v_oculto.includes(module.id)) return false;
                if (module.id === "juz01") {
                    v_moduloCaso ??= module;
                    return false;
                }
                return true;
            });
            if (v_modulos.length || v_seccion.modules.length === 0)
                v_secciones[v_idSeccion] = { ...v_seccion, modules: v_modulos };
        }
        if (Object.keys(v_secciones).length || Object.keys(v_app.sections).length === 0)
            v_resultado[v_idApp] = { ...v_app, sections: v_secciones };
    }
    // Solo se traslada un módulo ya autorizado; nunca se crea un acceso nuevo.
    if (v_moduloCaso) {
        const v_app = v_resultado.juzgado;
        const v_seccion = v_app?.sections.consultas;
        const v_nombreIcono = v_moduloCaso.iconName;
        const fn_obtenerMeta = (id: string, title: string): MetaApp => ({
            id,
            label: title,
            title,
            iconName: v_nombreIcono,
        });
        v_resultado.juzgado = {
            meta: fn_obtenerMeta("juzgado", "Aplicaciones Juzgado"),
            sections: {
                ...v_app?.sections,
                consultas: {
                    meta: fn_obtenerMeta("consultas", "Consultas"),
                    modules: [...(v_seccion?.modules ?? []), { ...v_moduloCaso }],
                },
            },
        };
    }
    return v_resultado;
}

/** Destinos de marcadores antiguos; el destino conserva sus controles de acceso. */
export function fn_obtenerDestinoAplicacionHeredado(pathname: string): string | null {
    const v_coincidencia = pathname.match(/^\/home\/[^/]+\/[^/]+\/([^/]+)(\/detail)?\/?$/);
    if (!v_coincidencia) return null;
    const [, v_idModulo, v_detalle = ""] = v_coincidencia;
    if (v_idModulo === "juz01") {
        const v_destino = `/home/juzgado/consultas/juz01${v_detalle}`;
        return pathname.replace(/\/$/, "") === v_destino ? null : v_destino;
    }
    if (["dashboard-proyectos", "dashboard-colaboradores"].includes(v_idModulo)) return "/espacio/metricas";
    if (v_idModulo === "mod06") return "/espacio/accesos?tab=corporate";
    if (["proc01", "mod13", "mod01", "exportmod01", "save-mod01"].includes(v_idModulo))
        return "/aplicaciones/en-desuso";
    return null;
}
