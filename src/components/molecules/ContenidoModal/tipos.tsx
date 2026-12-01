import { NombreIcono } from "../../atoms/Icono/tipos";

/**
 * - default: ícono grande, Confirmar y Cancelar (contorno) centrados
 * - compact: sin ícono, Cancelar (rojo) y Confirmar (verde) alineados a la derecha
 */
export type VarianteContenidoModal = "default" | "compact";

export interface PropsContenidoModal {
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
    iconName?: NombreIcono;
    confirmLabel?: string;
    cancelLabel?: string;
    loading?: boolean;
    /**
     * Variante visual
     * @default "default"
     */
    variant?: VarianteContenidoModal;
    /**
     * Alineación del título y la descripción
     * @default "center"
     */
    align?: "center" | "left";
}
