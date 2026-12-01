/**
 * Query GraphQL para obtener catálogo de tags
 *
 * Variables: Ninguna
 * Respuesta: { ticketTagCatalog: [TicketTag...] }
 *
 * Descripción:
 * - Obtiene todos los tags disponibles
 * - Retorna id, nombre, color
 */
export const CONSULTA_OBTENER_CATALOGO_ETIQUETA_TICKET = `
  query GetTicketTagCatalog {
    ticketTagCatalog {
      id
      nombre
      color
    }
  }
`;

export type { RespuestaObtenerCatalogoEtiquetaTicket } from "./types";
