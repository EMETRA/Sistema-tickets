export type SkeletonVariant = "lines" | "block" | "table" | "cards" | "list" | "detail";

export interface SkeletonProps {
    /** Forma del contenido que se está cargando. */
    variant?: SkeletonVariant;
    /** Líneas, filas, tarjetas o elementos a dibujar (no aplica a «block» ni «detail»). */
    rows?: number;
    /** Texto para lectores de pantalla, p. ej. «Cargando tickets…». */
    label?: string;
    className?: string;
}
