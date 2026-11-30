/**
 * Exportaciones de queries y types para COM03 - Comunicación / Noticias
 */

export { GET_PERMISOS_NOTICIAS_QUERY } from "./getPermisos";
export { GUARDAR_NOTICIA_CMS_MUTATION } from "./mutations";
export { cambioEstadoInput } from "./cambioEstado";
export { NOTICIAS_DUMMY, NOTIFICACIONES_DUMMY } from "./noticias.dummy";
export { NoticiaCmsError, toNoticiaCmsError } from "./noticiaCmsError";

export type {
    NoticiaListItem,
    NoticiaListRow,
    PermisoNoticia,
    GetPermisosNoticiasResponse,
    EstadoNotificacionNoticia,
    NoticiasFilterInput,
    GetNoticiasResponse,
    CategoriaNoticia,
    EtiquetaNoticia,
    GetCategoriasNoticiaResponse,
    GetEtiquetasNoticiaResponse,
    RecursoNoticia,
    SeccionNoticia,
    NoticiaDetalle,
    GetNoticiaResponse,
    EstadoNoticiaCms,
    VisibilidadNoticiaCms,
    SeccionNoticiaCmsInput,
    GuardarNoticiaCmsInput,
    GuardarNoticiaCmsVariables,
    ResultadoGuardarNoticiaCms,
    PublicacionNoticiaCms,
    GuardarNoticiaCmsResult,
    GuardarNoticiaCmsResponse,
    CodigoErrorNoticiaCms,
    CategoriaCmsDto,
    EtiquetaCmsDto,
    ListaPaginadaCmsDto,
} from "./types";

export {
    EstadoNoticia,
    EstadoNoticia as EstadoNoticiaENUM,
    EstadoNotificacion,
    VisibilidadNoticia,
    TipoRecurso,
    AccionNoticia,
} from "./types";
