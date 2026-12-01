export type VarianteEsqueleto = "lines" | "block" | "table" | "cards" | "list" | "detail";

export interface PropsEsqueleto {
    /** Forma del contenido que se está cargando. */
    variant?: VarianteEsqueleto;
    /** Líneas, filas, tarjetas o elementos a dibujar (no aplica a «block» ni «detail»). */
    rows?: number;
    /** Texto para lectores de pantalla, p. ej. «Cargando tickets…». */
    label?: string;
    className?: string;
}
