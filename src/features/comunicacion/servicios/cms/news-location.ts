export function fn_obtenerEntradaUbicacionNoticias(value: {
    ubicacion?: string;
    latitud?: string;
    longitud?: string;
}) {
    const fn_interpretar = (text: string | undefined, limit: number) => {
        if (text === undefined) return undefined;
        const v_v = text.trim();
        if (!v_v) return null;
        if (!/^-?\d+(\.\d+)?$/.test(v_v) || !Number.isFinite(Number(v_v)) || Math.abs(Number(v_v)) > limit)
            throw new Error("Revisa latitud (-90 a 90) y longitud (-180 a 180), usando punto decimal.");
        return Number(v_v);
    };
    const v_latitud = fn_interpretar(value.latitud, 90),
        v_longitud = fn_interpretar(value.longitud, 180);
    if ((v_latitud == null) !== (v_longitud == null))
        throw new Error("Ingresa ambas coordenadas o deja ambas vacías.");
    if ((value.ubicacion?.trim().length || 0) > 350)
        throw new Error("La referencia de ubicación admite hasta 350 caracteres.");
    return {
        ...(value.ubicacion === undefined ? {} : { ubicacion: value.ubicacion.trim() || null }),
        ...(v_latitud === undefined ? {} : { latitud: v_latitud }),
        ...(v_longitud === undefined ? {} : { longitud: v_longitud }),
    };
}
