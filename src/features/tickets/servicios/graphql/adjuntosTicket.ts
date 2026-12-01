/**
 * Query GraphQL para obtener adjuntos de un ticket
 *
 * Variables: { ticketId: ID! }
 * Respuesta: { ticketAttachments: [TicketAdjunto...] }
 *
 * Descripción:
 * - Obtiene todos los archivos adjuntos de un ticket
 * - Retorna id, ticketId, usuarioId, nombreArchivo, keyStorage, fecha
 */
export const CONSULTA_OBTENER_ADJUNTOS_TICKET = `
  query GetTicketAttachments($ticketId: ID!) {
    ticketAttachments(ticketId: $ticketId) {
      fecha
      id
      keyStorage
      nombreArchivo
      ticketId
      url_descarga
      usuarioId
    }
  }
`;

export type { RespuestaObtenerAdjuntosTicket } from "./tipos";
