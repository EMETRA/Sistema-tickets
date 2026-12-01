import { ReactNode } from "react";

/**
 * Propiedades del componente FormField.
 */
export interface PropsCampoFormulario {
    /**
     * Etiqueta del campo.
     */
    label: string;

    /**
     * Para asociar al id del campo.
     */
    htmlFor: string;

    /**
     * Si es requerido se pondrá un * rojo para indicar campo obligatorio.
     * @default false
     */
    required?: boolean;

    /**
     * Contenido del formfield.
     */
    children: ReactNode;

    /**
     * Clase CSS adicional.
     */
    className?: string;

    /**
     * Mensaje de validación (se muestra debajo del campo y se anuncia a lectores de pantalla).
     */
    error?: string;
}
