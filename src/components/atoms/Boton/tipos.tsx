import { ButtonHTMLAttributes, ReactNode } from "react";
import { NombreIcono } from "../Icono/tipos";

/**
 * Variante del botón.
 */
export type VarianteBoton = "contained" | "outlined" | "text";

/**
 * Color del botón.
 */
export type ColorBoton = "success" | "danger" | "cancel" | "default" | "neutral-light" | "warning";

/**
 * Estado del botón.
 */
export type EstadoBoton = "default" | "disabled" | "loading";

/**
 * Propiedades del componente Button.
 *
 * Extiende las propiedades nativas de HTMLButtonElement.
 */
export interface PropsBoton extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "disabled"> {
    /**
     * Variante visual del botón.
     * - contained: botón con relleno
     * - outlined: botón con borde
     * - text: solo texto
     * @default "contained"
     */
    variant?: VarianteBoton;

    /**
     * Color del botón.
     * @default "default"
     */
    color?: ColorBoton;

    /**
     * Si el botón tiene bordes redondeados completos (border-radius: 50px).
     * Solo aplica para variantes "contained" y "outlined".
     * @default false
     */
    rounded?: boolean;

    /**
     * Si el botón ocupa todo el ancho disponible.
     * @default false
     */
    fullWidth?: boolean;

    /**
     * Estado del botón.
     * @default "default"
     */
    state?: EstadoBoton;

    /**
     * Contenido del botón.
     */
    children: ReactNode;

    /**
     * Clase CSS adicional.
     */
    className?: string;

    /**
     * Texto que se muestra cuando el botón está en estado loading.
     * @default "Cargando..."
     */
    loadingText?: string;

    /**
     * Nombre del icono a mostrar en el botón.
     * @optional
     */
    icon?: NombreIcono;

    /**
     * Posición del icono en el botón.
     * @default false
     */
    left?: boolean;
}
