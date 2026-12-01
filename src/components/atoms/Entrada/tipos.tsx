/**
 * Estados del componente Input
 */
type EstadoEntrada = "default" | "focus" | "error" | "disabled";

/**
 * Propiedades del componente Input que extienden un input normal de React.
 */
interface PropsEntrada extends React.InputHTMLAttributes<HTMLInputElement> {
    state?: EstadoEntrada;
    className?: string;
    errorMessage?: string;
    type?: React.HTMLInputTypeAttribute;
    icon?: React.ReactNode;
    showIconLeft?: boolean;
    iconcolor?: string;
}

export type { PropsEntrada, EstadoEntrada };
