export const MUTACION_ENVIAR_NOTIFICACION_CORREO = `
    mutation EnviarNotificacionCorreo($input: EnviarNotificacionCorreoInput!, $pdf: Upload!) {
        enviarNotificacionCorreo(input: $input, pdf: $pdf) {
            success
            message
            areaDestino
            correoDestino
            fechaDocumento
            fechaEnvio
            idBitacora
            pdfArchivado
            idempotente
        }
    }
`;
