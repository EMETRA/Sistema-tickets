import { ReactNode } from "react";

/**
 * Alineacion.
 */
export type AlineacionAccionesFormulario = "left" | "right" | "center" | "space-between";

/**
 * Propiedades del componente FormActions.
 */
export interface PropsAccionesFormulario {
    /**
     * Contenido del formfield.
     */
    children: ReactNode;

    /**
     * Alineación
     * @default right
     */
    align?: AlineacionAccionesFormulario;

    /**
     * Clase CSS adicional.
     */
    className?: string;
}
