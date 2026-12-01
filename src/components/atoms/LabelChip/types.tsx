export type VarianteChipEtiqueta = "default" | "bug" | "maintenance" | "feature" | "urgent";

export interface PropsChipEtiqueta {
    label: string;
    color?: string;
    backgroundColor?: string;
    onRemove?: (label: string) => void;
    className?: string;
}
