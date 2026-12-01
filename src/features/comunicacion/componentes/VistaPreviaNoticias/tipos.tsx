import type { ValoresFormularioNoticias } from "../FormularioNoticias/tipos";

/**
 * Props del componente NewsPreview
 */
export interface PropsVistaPreviaNoticias {
    /**
     * Valores actuales del formulario
     */
    values: ValoresFormularioNoticias;

    /**
     * Nombres ya resueltos de categoría y subcategoría (vacío si no aplica)
     */
    categoryLabels: string[];

    /**
     * Nombres ya resueltos de las etiquetas
     */
    tagLabels: string[];

    /**
     * Deshabilita las acciones mientras se procesa algo
     * @default false
     */
    disabled?: boolean;

    onBack: () => void;
    onPublish: () => void;

    /**
     * false = oculta "Publicar" (usuario sin permiso de publicar o programar).
     * @default true
     */
    canPublish?: boolean;

    className?: string;
}
