export interface SendEmailNotificationInput {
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

export interface SendEmailNotificationResult {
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

export interface SendEmailNotificationResponse extends Record<string, unknown> {
    enviarNotificacionCorreo: SendEmailNotificationResult;
}

export interface ExecuteLprRemissionInput {
    origen: string;
    usuario?: string;
    correlativo?: string;
}

export interface ExecuteLprRemissionResult {
    origen: string;
    totalProcesados: number;
    totalActualizados: number;
    totalFallidos: number;
    idIntegracion: string;
    mensaje: string;
    timestamp: string;
    idempotente: boolean;
}

export interface ExecuteLprRemissionResponse extends Record<string, unknown> {
    ejecutarGrabacionRemisionLpr: ExecuteLprRemissionResult;
}

// Consulta Vehículos SAT (consultaVeh, ambiente municipalidades)
export type TipoUsoVehiculo =
    "P0" | "A0" | "C0" | "O0" | "M0" | "U0" | "MI" | "CC" | "CD" | "TC" | "TE" | "00" | "TRC";

export interface ConsultaVehiculoMuniInput {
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

export interface ConsultaVehiculoMuniResponse extends Record<string, unknown> {
    consultaVehiculoMuni: VehiculoMuni;
}
