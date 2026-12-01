import { NombreIcono } from "../../atoms/Icono/tipos";

export interface PropsAlertaEnLinea {
    isOpen: boolean;
    onClose: () => void;
    onAction: () => void;
    title: string;
    description: string;
    actionLabel: string;
    iconName?: NombreIcono;
    duration?: number; // Segundos para que se cierre sola
    className?: string;
}
