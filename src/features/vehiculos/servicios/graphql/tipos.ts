export interface EntradaEnviarNotificacionCorreo {
    destinatarioEsperado?: string;
    pruebaEsperada?: boolean;
    areaDestino: string;
    fechaDocumento: string;
    emitidoPor: string;
    numeroExpediente: string;
    numeroFolio: number;
    nombre: string;
    referencia: string;
}

export interface ResultadoEnviarNotificacionCorreo {
    correoDestino: string;
    success: boolean;
    message: string;
    destinationArea: string;
    destinationEmail: string;
    documentDate: string;
    sentDate: string;
    logId: number;
    archivedPdf: string;
    idempotent: boolean;
}

export interface RespuestaEnviarNotificacionCorreo extends Record<string, unknown> {
    enviarNotificacionCorreo: ResultadoEnviarNotificacionCorreo;
}

export interface EntradaEjecutarRemisionLpr {
    origen: string;
    usuario?: string;
    correlativo?: string;
}

export interface ResultadoEjecutarRemisionLpr {
    origen: string;
    totalProcesados: number;
    totalActualizados: number;
    totalFallidos: number;
    idIntegracion: string;
    mensaje: string;
    timestamp: string;
    idempotente: boolean;
}

export interface RespuestaEjecutarRemisionLpr extends Record<string, unknown> {
    ejecutarGrabacionRemisionLpr: ResultadoEjecutarRemisionLpr;
}

// Consulta Vehículos SAT (consultaVeh, ambiente municipalidades)
export type TipoUsoVehiculo =
    "P0" | "A0" | "C0" | "O0" | "M0" | "U0" | "MI" | "CC" | "CD" | "TC" | "TE" | "00" | "TRC";

export interface EntradaConsultaVehiculoMuni {
    uso: TipoUsoVehiculo;
    placa: string;
}

export interface VehiculoMuni {
    color?: string;
    marca?: string;
    modelo?: string;
    nitPropietario?: string;
    nombrePropietario?: string;
    direccion?: string;
    correo?: string;
    telefono?: string;
}

export interface RespuestaConsultaVehiculoMuni extends Record<string, unknown> {
    consultaVehiculoMuni: VehiculoMuni;
}
