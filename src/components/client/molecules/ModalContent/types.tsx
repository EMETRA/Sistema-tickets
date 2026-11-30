import { IconName } from "../../atoms/Icon/types";

/**
 * - default: ícono grande, Confirmar y Cancelar (contorno) centrados
 * - compact: sin ícono, Cancelar (rojo) y Confirmar (verde) alineados a la derecha
 */
export type ModalContentVariant = "default" | "compact";

export interface ModalContentProps {
    isOpen: boolean;
    onClose: () => void;
    /** Sin onConfirm el diálogo solo informa y muestra «Cerrar». */
    onConfirm?: () => void;
    title: string;
    /** Admite saltos de línea («\n»). */
    description: string;
    /**
     * danger: confirmar algo delicado (ícono y botón rojos). success: informar un resultado.
     * @default "danger"
     */
    tone?: "danger" | "success";
    iconName?: IconName;
    confirmLabel?: string;
    cancelLabel?: string;
    loading?: boolean;
    /**
     * Variante visual
     * @default "default"
     */
    variant?: ModalContentVariant;
    /**
     * Alineación del título y la descripción
     * @default "center"
     */
    align?: "center" | "left";
}
