/**
 * Query GraphQL para obtener categorías de manuales
 *
 */
export const CONSULTA_OBTENER_MANUALES_CATEGORIAS = `
  query ManualesCategorias {
    manualesCategorias {
      codigo
      etiqueta
      total
    }
  }
`;
