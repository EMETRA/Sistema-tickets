/**
 * Query GraphQL para obtener manuales agrupados por categoría
 *
 * Parámetros:
 * - filters: ManualesFilterInput
 *
 * Retorna:
 * - categoria
 * - categoriaEtiqueta
 * - manuales
 */
export const CONSULTA_OBTENER_MANUALES_AGRUPADOS = `
  query ManualesAgrupados($filters: ManualesFilterInput) {
    manualesAgrupados(filters: $filters) {
      categoria
      categoriaEtiqueta
      manuales {
        categoria
        categoriaEtiqueta
        etiquetas
        id
        nombreArchivo
        orden
        tamanoBytes
        titulo
        urlVisualizacion
        urlVisualizacionAbsoluta
      }
    }
  }
`;
