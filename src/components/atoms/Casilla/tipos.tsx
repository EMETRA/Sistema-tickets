/**
 * Estados del componente Checkbox
 */
type EstadoCasilla = "default" | "error" | "disabled";

/**
 * Propiedades del componente Checkbox que extienden un input checkbox normal de React.
 */
interface PropsCasilla extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
    state?: EstadoCasilla;
    className?: string;
    errorMessage?: string;
    label?: string;
    size?: number;
}

export type { PropsCasilla, EstadoCasilla };
