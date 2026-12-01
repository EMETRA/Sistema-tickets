import { InsigniaReproduccion } from "@/components/atoms/PlayBadge";
import type { ArchivoFormularioNoticias } from "./types";

/**
 * Miniatura para FileItem: un video de YouTube se muestra con el recuadro ▶ (no tiene
 * extensión de la que sacar el ícono). Para imágenes devuelve undefined (ícono por extensión).
 */
export const fn_obtenerMiniaturaMedios = (file: ArchivoFormularioNoticias) =>
    file.youtubeId ? <InsigniaReproduccion size="sm" /> : undefined;
