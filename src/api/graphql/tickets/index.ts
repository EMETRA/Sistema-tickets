// ========================================
// QUERIES - Lista y Detalles
// ========================================
export { GET_TICKETS_QUERY } from "./getTickets";
export { GET_TICKET_BY_ID_QUERY } from "./ticketById";
export { GET_TICKETS_BY_USER_ID_QUERY } from "./getTicketsByUserId";

// ========================================
// QUERIES - Comentarios, Historial, Adjuntos, Tags, Mensajes
// ========================================
export { GET_TICKET_HISTORY_QUERY } from "./ticketHistory";
export { GET_TICKET_ATTACHMENTS_QUERY } from "./ticketAttachments";
export { GET_TICKET_MESSAGES_QUERY } from "./ticketMessages";

// ========================================
// QUERIES - Catálogos (Categories, Priorities, Statuses, Tags)
// ========================================
export { GET_TICKET_TAG_CATALOG_QUERY } from "./ticketTagCatalog";

// ========================================
// TYPES - All types centralized (DRY)
// ========================================
export type {
    // Ticket
    Ticket,
    TicketFilterInput,
    GetTicketsResponse,
    GetTicketByIdResponse,
    CreateTicketInput,
    UpdateTicketInput,
    DeleteTicketResponse,
    // Comments
    // Messages
    TicketChatMessage,
    GetTicketMessagesResponse,
    // History
    TicketHistorial,
    GetTicketHistoryResponse,
    // Attachments
    TicketAdjunto,
    GetTicketAttachmentsResponse,
    // Tags
    TicketTag,
    GetTicketTagsResponse,
    AddTagToTicketResponse,
    CreateTicketTagResponse,
    RemoveTagFromTicketResponse,
    // Catalogs
    TicketCategoria,
    GetTicketCategoriesResponse,
    TicketPrioridad,
    GetTicketPrioritiesResponse,
    TicketEstado,
    GetTicketStatusesResponse,
    GetTicketTagCatalogResponse,
} from "./types";

// ========================================
// MUTATIONS - Create, Update, Delete
// ========================================
export { CREATE_TICKET_MUTATION } from "./createTicket";
export { UPDATE_TICKET_MUTATION } from "./updateTicket";
