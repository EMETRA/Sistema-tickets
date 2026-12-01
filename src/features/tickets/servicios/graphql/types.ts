/**
 * Filtros para filtrar tickets
 * Todos los filtros son opcionales
 */
export interface EntradaFiltroTicket {
    categoriaId?: number;
    estadoId?: number;
    prioridadId?: number;
    usuarioAsignadoId?: number;
    usuarioCreadorId?: number;
}

/**
 * Información de usuario en un Ticket
 */
export interface UsuarioTicket {
    avatar: string | null;
    nombre: string;
    id: string;
    department: string | null;
}

/**
 * Estructura de un ticket individual
 */
export interface Ticket {
    id: string;
    codigo: string | null;
    titulo: string;
    descripcion: string;
    tiempoEstimado: number;
    usuarioCreadorId: number;
    usuarioCreadorNombre: string;
    usuarioAsignadoId: number | null;
    usuarioAsignadoNombre: string | null;
    categoriaId: string;
    categoriaNombre: string;
    prioridadId: string;
    prioridadNombre: string;
    estadoId: string;
    estadoNombre: string;
    fechaCreacion: string;
    fechaActualizacion: string;
    fechaCierre: string | null;
    asignado: UsuarioTicket | null;
    creador: UsuarioTicket;
}

/**
 * Respuesta de la query GetTickets
 */
export interface RespuestaObtenerTickets {
    tickets: Ticket[];
}

export interface EntradaEnviarMensajeTicket {
    ticketId: number;
    usuarioId: number;
    textoMensaje: string;
}

export interface RespuestaEnviarMensajeTicket {
    sendTicketMessage: MensajeChatTicket;
    [key: string]: unknown;
}
// ========================================
// MENSAJES DE TICKET (CHAT)
// ========================================

export interface MensajeChatTicket {
    archivos: TicketAdjunto[];
    fechaEnvio: string;
    textoMensaje: string;
    usuario: number;
    nombre_usuario: string | null;
}

export interface RespuestaObtenerMensajesTicket {
    ticketMessages: MensajeChatTicket[];
}

// ========================================
// HISTORIAL DE TICKET
// ========================================

export interface TicketHistorial {
    id: string;
    ticketId: number;
    usuarioId: number;
    accion: string;
    valorAnterior: string | null;
    valorNuevo: string | null;
    fecha: string;
    asignado_a?: string | null;
    status?: string | null;
    tag?: string | null;
}

export interface RespuestaObtenerHistorialTicket {
    ticketHistory: TicketHistorial[];
}

// ========================================
// ADJUNTOS DE TICKET
// ========================================

export interface TicketAdjunto {
    id: string;
    ticketId: number;
    usuarioId: number;
    nombreArchivo: string | null;
    keyStorage: string | null;
    url_descarga: string | null;
    fecha: string;
}

export interface RespuestaObtenerAdjuntosTicket {
    ticketAttachments: TicketAdjunto[];
}

// ========================================
// TAGS DE TICKET
// ========================================

export interface EtiquetaTicket {
    id: string;
    nombre: string;
    color: string | null;
}

export interface RespuestaObtenerEtiquetasTicket {
    ticketTags: EtiquetaTicket[];
}

// ========================================
// CATÁLOGOS
// ========================================

export interface TicketCategoria {
    id: string;
    nombre: string;
    descripcion: string | null;
    activo: number;
}

export interface RespuestaObtenerCategoriasTicket {
    ticketCategories: TicketCategoria[];
}

export interface TicketPrioridad {
    id: string;
    nombre: string;
    nivel: number;
    color: string | null;
}

export interface RespuestaObtenerPrioridadesTicket {
    ticketPriorities: TicketPrioridad[];
}

export interface TicketEstado {
    id: string;
    nombre: string;
    esFinal: number;
}

export interface RespuestaObtenerEstadosTicket {
    ticketStatuses: TicketEstado[];
}

export interface RespuestaObtenerCatalogoEtiquetaTicket {
    ticketTagCatalog: EtiquetaTicket[];
}

// ========================================
// TICKET POR ID
// ========================================

export interface RespuestaObtenerTicketPorId {
    ticket: Ticket | null;
}

// ========================================
// INTERFACES PARA MUTACIONES DE TICKET
// ========================================
export interface EntradaCrearTicket {
    titulo: string;
    descripcion: string;
    usuarioCreadorId: number;
    usuarioAsignadoId?: number;
    categoriaId: number;
    prioridadId: number;
    estadoId: number;
    tiempoEstimado?: number;
    codigo?: string;
}
export interface EntradaActualizarTicket {
    titulo?: string;
    descripcion?: string;
    usuarioAsignadoId?: number;
    categoriaId?: number;
    prioridadId?: number;
    estadoId?: number;
    tiempoEstimado?: number;
    codigo?: string;
}
// ========================================
// RESPUESTAS DE MUTACIONES DE TICKET
// ========================================

export interface CargaCrearTicket {
    ticket: Ticket;
    adjuntos: TicketAdjunto[];
    departamentoCreador: {
        id_departamento: string;
        nombre: string;
    };
}

export interface RespuestaCrearTicket {
    createTicket: CargaCrearTicket;
    [key: string]: unknown;
}

export interface RespuestaActualizarTicket {
    updateTicket: Ticket;
    [key: string]: unknown;
}
export interface RespuestaEliminarTicket {
    deleteTicket: boolean;
    [key: string]: unknown;
}

// ========================================
// TAGS DE TICKET
// ========================================

export interface RespuestaCrearEtiquetaTicket {
    createTicketTag: EtiquetaTicket;
}

export interface RespuestaAgregarEtiquetaATicket {
    addTagToTicket: {
        ticketId: string;
        tagId: number;
    };
}

export interface RespuestaQuitarEtiquetaDeTicket {
    removeTagFromTicket: boolean;
}

// ========================================
// RESPONSES PARA MUTATIONS DE TAGS
// ========================================

/**
 * Respuesta al crear un nuevo Tag en el catálogo
 */
export interface RespuestaCrearEtiquetaTicket {
    createTicketTag: EtiquetaTicket;
}

/**
 * Respuesta al asignar un Tag a un Ticket específico
 * El backend devuelve un objeto con los IDs vinculados
 */
export interface RespuestaAgregarEtiquetaATicket {
    addTagToTicket: {
        ticketId: string;
        tagId: number;
    };
}

/**
 * Respuesta al remover un Tag de un Ticket
 */
export interface RespuestaQuitarEtiquetaDeTicket {
    removeTagFromTicket: boolean;
}
