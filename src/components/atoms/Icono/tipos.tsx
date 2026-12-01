import type { NombreIcono } from "./registroIconos";

export type { NombreIcono, NombreArchivoSvg } from "./registroIconos";
export {
    ARCHIVOS_ICONO,
    ARCHIVO_ICONO_PREDETERMINADO,
    fn_resolverArchivoIcono,
    fn_obtenerOrigenIcono,
    fn_esNombreIcono,
} from "./registroIconos";

/**
 * Para props que pueden venir tipadas o como string (API / catálogo).
 */
export type EntradaNombreIcono = NombreIcono | (string & {});

export type VarianteIcono = "navigation" | "status" | "action";

export interface PropsIcono {
    name: EntradaNombreIcono;
    variant?: VarianteIcono;
    size?: number;
    className?: string;
    active?: boolean;
    color?: string;
    backgroundColor?: string;
    raw?: boolean;
}
