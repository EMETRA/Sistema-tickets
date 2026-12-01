/**
 * Types para MOD07 - Manuales PDF
 */

export enum CategoriaManual {
    EMETRA = "EMETRA",
    FINANCIERO = "FINANCIERO",
    NORMAS = "NORMAS",
    OTROS = "OTROS",
    PMT = "PMT",
    SIAF = "SIAF",
    VEHICULOS = "VEHICULOS",
}

export interface InfoManual {
    categoria: CategoriaManual;
    categoriaEtiqueta: string;
    etiquetas?: string[];
    id: number;
    nombreArchivo: string;
    orden: number;
    tamanoBytes: number;
    titulo: string;
    urlVisualizacion: string;
    urlVisualizacionAbsoluta: string;
}

export interface EntradaFiltroManuales {
    busqueda?: string | null;
    categoria?: CategoriaManual | null;
}

export interface ManualesPorCategoria {
    categoria: CategoriaManual;
    categoriaEtiqueta: string;
    manuales: InfoManual[];
}

export interface ManualCategoriaResumen {
    codigo: CategoriaManual;
    etiqueta: string;
    total: number;
}

export interface RespuestaObtenerManualesCategorias {
    manualesCategorias: ManualCategoriaResumen[];
}

export interface RespuestaObtenerManualesDisponibles {
    manualesDisponibles: InfoManual[];
}

export interface RespuestaObtenerManualesAgrupados {
    manualesAgrupados: ManualesPorCategoria[];
}

export interface RespuestaObtenerManual {
    manual: InfoManual;
}
