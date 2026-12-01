export interface OpcionBotonAlternar {
    label: string;
    value: string;
}

export type VarianteBotonAlternar = "primary" | "secondary" | "segmented";

export interface PropsBotonAlternar {
    options: OpcionBotonAlternar[];
    value?: string;
    onChange?: (value: string) => void;
    disabled?: boolean;
    className?: string;
    /**
     * Variante del toggle button
     * @default "primary"
     */
    variant?: VarianteBotonAlternar;
    /**
     * Número máximo de opciones visibles a la vez
     * Si no se especifica, muestra todas las opciones
     */
    maxVisibleOptions?: number;
}
