import type { FilaListaNoticia } from "@/features/comunicacion/servicios/graphql/COM03/tipos";

/**
 * Filtro de tabs del listado de noticias.
 */
export type FiltroNoticias = "all" | "PUBLICADA" | "BORRADOR" | "PROGRAMADA" | "ARCHIVADA";

/**
 * Props del componente NewsTablePanel
 */
export interface PropsPanelTablaNoticias {
    /**
     * Noticias ya filtradas a mostrar en la tabla
     */
    noticias: FilaListaNoticia[];

    /**
     * Si es true muestra las filas skeleton
     * @default false
     */
    loading?: boolean;

    /**
     * Si es true, la columna Notificación muestra un skeleton (se consulta aparte a VIVI)
     * @default false
     */
    notificationsLoading?: boolean;

    /**
     * Si es true muestra el estado "Aún no hay noticias"
     * (no hay ninguna noticia creada, sin importar el filtro)
     * @default false
     */
    isEmpty?: boolean;

    /**
     * Tab seleccionado
     */
    filter: FiltroNoticias;

    /**
     * Callback al cambiar de tab
     */
    onFilterChange: (value: FiltroNoticias) => void;

    /**
     * Texto del buscador por título
     */
    search: string;

    /**
     * Callback al escribir en el buscador
     */
    onSearchChange: (value: string) => void;

    /**
     * Acciones
     */
    onCreate?: () => void;
    onEdit?: (id: string) => void;
    onArchive?: (id: string) => void;
    onRestore?: (id: string) => void;

    /**
     * false = oculta la columna Notificación (estado del push a VIVI).
     * @default true
     */
    showNotifications?: boolean;

    /**
     * false = oculta la columna Acciones y el botón "Crear noticia" del estado vacío
     * (usuario sin permiso de editar).
     * @default true
     */
    canEdit?: boolean;

    /**
     * Clase CSS adicional
     */
    errorMessage?: string;
    onRetry?: () => void;
    className?: string;
}
