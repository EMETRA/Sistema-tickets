/**
 * Query GraphQL para obtener un ticket por ID
 *
 * Variables: { ticketId: ID! }
 * Respuesta: { ticket: Ticket }
 *
 * Descripción:
 * - Obtiene un ticket específico por su ID
 * - Retorna todos los campos del ticket
 */
export const CONSULTA_OBTENER_TICKET_POR_ID = `
  query GetTicketById($ticketId: ID!) {
    ticket(id: $ticketId) {
      asignado {
        avatar
        nombre
      }
      categoriaId
      categoriaNombre
      codigo
      creador {
        avatar
        nombre
      }
      descripcion
      estadoId
      estadoNombre
      fechaActualizacion
      fechaCierre
      fechaCreacion
      id
      prioridadId
      prioridadNombre
      tiempoEstimado
      titulo
      usuarioAsignadoId
      usuarioAsignadoNombre
      usuarioCreadorId
      usuarioCreadorNombre
    }
  }
`;

export type { RespuestaObtenerTicketPorId } from "./tipos";
