import { fn_consultarApi, fn_obtenerClienteSolicitudGraphql } from "@/compartido/api/graphql/cliente";
import { ErrorNoticiaCms } from "@/features/comunicacion/servicios/graphql/COM03/noticiaCmsError";
import {
    type AccionNoticia,
    type NoticiaDetalle,
} from "@/features/comunicacion/servicios/graphql/COM03/tipos";
import type {
    ArchivoFormularioNoticias,
    ValoresFormularioNoticias,
} from "@/features/comunicacion/componentes/FormularioNoticias";
import { fn_obtenerUrlMediosCms, type DtoRecursoCms } from "@/features/comunicacion/servicios/cms/mapeadores";
import { fn_construirCargaGuardarNoticia } from "./construirCargaGuardarNoticia";

type Autor = { id: number; nombre: string };
export type RecursosGuardados = {
    imagenes: Map<File, DtoRecursoCms>;
    videos: Map<string, DtoRecursoCms>;
    autores: Map<string, Autor>;
};
export const fn_crearCacheRecursos = (): RecursosGuardados => ({
    imagenes: new Map(),
    videos: new Map(),
    autores: new Map(),
});
const fn_esRecursoConfirmado = (r: DtoRecursoCms | null | undefined): r is DtoRecursoCms =>
    Boolean(
        r &&
        Number.isSafeInteger(Number(r.id)) &&
        Number(r.id) > 0 &&
        typeof r.url === "string" &&
        r.url.trim(),
    );

/** El cache dura lo mismo que el formulario: un reintento reutiliza ids y no vuelve a subir lo ya confirmado. */
export async function fn_prepararCargaGuardarNoticia(
    values: ValoresFormularioNoticias,
    initial: NoticiaDetalle | null,
    accion: AccionNoticia,
    cache: RecursosGuardados,
) {
    const { pendientes: v_pendientes } = fn_construirCargaGuardarNoticia(
        values,
        initial?.id ?? null,
        accion,
        "",
    );
    const v_imagenes = [
        ...new Set(v_pendientes.flatMap((p) => (p.file && !cache.imagenes.has(p.file) ? [p.file] : []))),
    ];
    if (v_imagenes.reduce((n, f) => n + f.size, 0) > 20 * 1024 * 1024)
        throw new ErrorNoticiaCms(null, 400, ["El tamaño total de las imágenes excede 20 MB"]);
    // El interceptor acepta veinte archivos por solicitud; cada lote confirmado
    // se conserva aunque el siguiente falle y el usuario reintente.
    for (let v_desplazamiento = 0; v_desplazamiento < v_imagenes.length; v_desplazamiento += 20) {
        const v_lote = v_imagenes.slice(v_desplazamiento, v_desplazamiento + 20);
        const v_formulario = new FormData();
        v_lote.forEach((f) => v_formulario.append("archivos", f, f.name));
        const v_subidas = await fn_consultarApi<DtoRecursoCms[]>("/api/COM03/recursos", undefined, {
            method: "POST",
            body: v_formulario,
        });
        if (
            !Array.isArray(v_subidas) ||
            v_subidas.length !== v_lote.length ||
            v_subidas.some((r) => !fn_esRecursoConfirmado(r))
        ) {
            throw new ErrorNoticiaCms(null, 502, ["El servicio no confirmó todas las imágenes"]);
        }
        v_lote.forEach((f, i) => cache.imagenes.set(f, v_subidas[i]));
    }
    for (const v_pendiente of v_pendientes) {
        if (!v_pendiente.url || cache.videos.has(v_pendiente.url)) continue;
        const v_recurso = await fn_consultarApi<DtoRecursoCms>("/api/COM03/recursos/externos", undefined, {
            method: "POST",
            body: JSON.stringify({ url: v_pendiente.url, tipo: "video" }),
        });
        if (!fn_esRecursoConfirmado(v_recurso))
            throw new ErrorNoticiaCms(null, 502, ["El servicio no confirmó el video"]);
        cache.videos.set(v_pendiente.url, v_recurso);
    }
    const fn_resolver = (file: ArchivoFormularioNoticias | null): ArchivoFormularioNoticias | null => {
        if (!file) return null;
        const v_recurso = file.file
            ? cache.imagenes.get(file.file)
            : file.youtubeId && file.url
              ? cache.videos.get(file.url)
              : undefined;
        return v_recurso
            ? {
                  ...file,
                  id: String(v_recurso.id),
                  file: null,
                  url: fn_obtenerUrlMediosCms(v_recurso.url),
              }
            : file;
    };
    const v_preparados: ValoresFormularioNoticias = {
        ...values,
        archivoPrincipal: fn_resolver(values.archivoPrincipal),
        secciones: values.secciones.map((s) => ({
            ...s,
            imagen: fn_resolver(s.imagen),
        })),
        galeria: values.galeria.map((f) => fn_resolver(f)!),
    };
    const v_carga = fn_construirCargaGuardarNoticia(v_preparados, initial?.id ?? null, accion, "");
    if (v_carga.pendientes.length)
        throw new ErrorNoticiaCms(null, 502, ["Hay recursos sin confirmar; la noticia no se guardó"]);

    const v_nombre = values.autor.trim();
    if (initial && v_nombre === initial.autor.trim() && initial.autores?.length) {
        v_carga.variables.input.autores = initial.autores.map((a) => ({
            autorId: a.id,
            rol: a.rol,
            orden: a.orden,
        }));
    } else if (!v_nombre) {
        v_carga.variables.input.autores = [];
    } else {
        const v_clave = v_nombre.toLocaleLowerCase("es-GT");
        let v_autor = cache.autores.get(v_clave);
        if (!v_autor) {
            const v_catalogo = await fn_consultarApi<{ data: Autor[] }>("/api/COM03/autores");
            if (
                !Array.isArray(v_catalogo.data) ||
                v_catalogo.data.some(
                    (a) =>
                        !a ||
                        !Number.isSafeInteger(Number(a.id)) ||
                        Number(a.id) < 1 ||
                        typeof a.nombre !== "string",
                )
            )
                throw new ErrorNoticiaCms(null, 502, ["El servicio no confirmó el catálogo de autores"]);
            const v_coinciden = v_catalogo.data.filter(
                (a) => a.nombre.trim().toLocaleLowerCase("es-GT") === v_clave,
            );
            if (v_coinciden.length > 1)
                throw new ErrorNoticiaCms(null, 400, [
                    "El catálogo tiene varios autores con ese nombre; usa un nombre único",
                ]);
            v_autor = v_coinciden[0];
            if (!v_autor) {
                const v_resultado = await fn_obtenerClienteSolicitudGraphql<{ crearAutorCms: Autor }>(
                    "mutation CrearAutor($input: CrearAutorCmsInput!) { crearAutorCms(input: $input) { id nombre } }",
                    { variables: { input: { nombre: v_nombre } } },
                );
                v_autor = v_resultado.crearAutorCms;
                if (
                    !v_autor ||
                    !Number.isSafeInteger(Number(v_autor.id)) ||
                    Number(v_autor.id) < 1 ||
                    typeof v_autor.nombre !== "string"
                )
                    throw new ErrorNoticiaCms(null, 502, ["El servicio no confirmó el autor"]);
            }
            cache.autores.set(v_clave, v_autor);
        }
        v_carga.variables.input.autores = [{ autorId: v_autor.id, rol: "autor", orden: 1 }];
    }
    return v_carga;
}
