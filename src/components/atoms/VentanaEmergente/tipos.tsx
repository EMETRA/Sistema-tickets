export type PosicionVentanaEmergente =
    | "center"
    | "top"
    | "bottom"
    | "left"
    | "right"
    | "top-left"
    | "top-right"
    | "bottom-left"
    | "bottom-right";

export interface PropsVentanaEmergente {
    /** Estado de visibilidad controlado desde el padre */
    ariaLabel?: string;
    isOpen: boolean;
    /** Función para cerrar el PopOver */
    onClose: () => void;
    /** El esqueleto que soporta cualquier átomo o molécula */
    children: React.ReactNode;
    /** Posición exacta en la pantalla */
    position?: PosicionVentanaEmergente;
    /** Fondo oscuro detrás de la ventana */
    withOverlay?: boolean;
    className?: string;
}
