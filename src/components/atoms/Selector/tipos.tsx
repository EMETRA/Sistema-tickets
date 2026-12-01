import { SelectHTMLAttributes } from "react";

/**
 * Estado posible del select.
 */
export type EstadoSelector = "default" | "error" | "disabled";

/**
 * Opción individual del select.
 */
export interface OpcionSelector {
    /**
     * Valor de la opción.
     */
    value: string | number;

    /**
     * Etiqueta visible de la opción.
     */
    label: string;

    /**
     * Si la opción está deshabilitada.
     */
    disabled?: boolean;
}

/**
 * Grupo de opciones del select.
 */
export interface GrupoOpcionesSelector {
    /**
     * Label del grupo.
     */
    label: string;

    /**
     * Opciones dentro del grupo.
     */
    options: OpcionSelector[];
}

/**
 * Propiedades del componente Select.
 *
 * Extiende las propiedades nativas de HTMLSelectElement.
 */
export interface PropsSelector extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "children"> {
    /**
     * Estado visual del select.
     * @default "default"
     */
    state?: EstadoSelector;

    /**
     * Mensaje de error a mostrar cuando el state es "error".
     */
    errorMessage?: string;

    /**
     * Clase CSS adicional para el contenedor.
     */
    className?: string;

    /**
     * Texto placeholder cuando no hay opción seleccionada.
     */
    placeholder?: string;

    /**
     * Opciones del select (puede ser un array simple o con grupos).
     */
    options: OpcionSelector[] | GrupoOpcionesSelector[];
}
