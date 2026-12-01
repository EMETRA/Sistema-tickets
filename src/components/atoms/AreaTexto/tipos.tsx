/**
 * Estados del componente TextArea
 */
type EstadoAreaTexto = "default" | "focus" | "error" | "disabled";

/**
 * Propiedades del componente TextArea que extienden un textarea normal de React.
 */
interface PropsAreaTexto extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    state?: EstadoAreaTexto;
    className?: string;
    errorMessage?: string;
}

export type { PropsAreaTexto, EstadoAreaTexto };
