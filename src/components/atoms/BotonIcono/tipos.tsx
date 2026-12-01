import { EntradaNombreIcono } from "../Icono/tipos";

export interface PropsBotonIcono extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    /**
     * Nombre del icono a mostrar
     */
    icon: EntradaNombreIcono;

    /**
     * Tamaño del icono en píxeles
     * @default 24
     */
    size?: number;

    /**
     * Estado deshabilitado del botón
     * @default false
     */
    disabled?: boolean;

    /**
     * Estado de carga del botón
     * Cuando está en true, muestra un spinner y no permite clics
     * @default false
     */
    loading?: boolean;

    /**
     * Función a ejecutar al hacer clic
     */
    onClick?: () => void;

    /**
     * Sin bordes
     * @default false
     */
    borderless?: boolean;

    /**
     * Squared para un cuadrado con esquinas redondeadas
     * @default false
     */
    squared_borded?: boolean;

    /**
     * Clase CSS adicional
     */
    className?: string;
    iconColor?: string;
}
