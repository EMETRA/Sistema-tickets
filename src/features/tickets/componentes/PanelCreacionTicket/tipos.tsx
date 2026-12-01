import { OpcionSelector } from "@/components/atoms/Selector/tipos";
import { EstadoElementoArchivo } from "@/components/molecules/ElementoArchivo/tipos";

/**
 * Datos de un archivo subido
 */
export interface ArchivoSubido {
    /**
     * ID único del archivo (depende de qué usemos en el back)
     */
    id: string | number;

    /**
     * Nombre del archivo
     */
    name: string;

    /**
     * Estado del archivo
     */
    status: EstadoElementoArchivo;

    /**
     * Progreso de subida (0-100)
     */
    progress?: number;

    file: File;
}

/**
 * Datos del formulario de creación de ticket
 */
export interface DatosFormularioTicket {
    /**
     * Asunto del ticket
     */
    subject: string;

    /**
     * ID del departamento seleccionado
     */
    departmentId: string | number;

    /**
     * Descripción del problema
     */
    description: string;

    /**
     * Lista de archivos subidos
     */
    files: ArchivoSubido[];
}

/**
 * Props del componente TicketCreationPanel
 */
export interface PropsPanelCreacionTicket {
    /**
     * Opciones de departamentos disponibles
     */
    departments: OpcionSelector[];

    /**
     * Callback cuando se envía el formulario
     */
    onSubmit?: (data: DatosFormularioTicket) => void;

    /**
     * Callback cuando se cancela
     */
    onCancel?: () => void;

    /**
     * Indica si el formulario está en estado de envío
     */
    loading?: boolean;

    /**
     * Valores iniciales del formulario (opcional)
     */
    initialValues?: Partial<DatosFormularioTicket>;

    /**
     * Clase CSS adicional
     */
    className?: string;
    uploadProgress?: number;
    /** "dialog": formulario compacto para la ventana de creación. */
    variant?: "page" | "dialog";
}
