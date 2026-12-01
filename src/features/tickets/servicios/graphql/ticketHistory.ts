/**
 * Query GraphQL para obtener historial de un ticket
 *
 * Variables: { ticketId: ID! }
 * Respuesta: { ticketHistory: [TicketHistorial...] }
 *
 * Descripción:
 * - Obtiene el historial de cambios de un ticket
 * - Retorna id, ticketId, usuarioId, accion, valorAnterior, valorNuevo, fecha
 */
export const CONSULTA_OBTENER_HISTORIAL_TICKET = `
  query GetTicketHistory($ticketId: ID!) {
    ticketHistory(ticketId: $ticketId) {
      accion
      asignado_a
      fecha
      id
      status
      tag
      ticketId
      usuarioId
      valorAnterior
      valorNuevo
    }
  }
`;

export type { RespuestaObtenerHistorialTicket } from "./types";
