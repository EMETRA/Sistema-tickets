export type EstadoResultadoNoticias = "success" | "error";

export interface AccionResultadoNoticias {
    label: string;
    onClick: () => void;
}

/**
 * Props del componente NewsResultCard
 */
export interface PropsTarjetaResultadoNoticias {
    status: EstadoResultadoNoticias;

    title: string;

    description: string;

    /**
     * Pill de aviso (p. ej. "Notificación pendiente de envío")
     */
    badge?: string;

    /**
     * Texto debajo del pill
     */
    note?: string;

    /**
     * Referencia del error para soporte (p. ej. "Código de referencia: 403")
     */
    reference?: string;

    primaryAction: AccionResultadoNoticias;

    secondaryAction?: AccionResultadoNoticias;

    className?: string;
}
