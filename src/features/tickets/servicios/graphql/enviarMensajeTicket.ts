export const MUTACION_ENVIAR_MENSAJE_TICKET = `
    mutation SendTicketMessage($input: SendTicketMessageInput!, $files: [Upload!]) {
        sendTicketMessage(input: $input, files: $files) {
            usuario
            nombre_usuario
            fechaEnvio
            textoMensaje
            archivos {
                id
                nombreArchivo
                keyStorage
            }
        }
    }
`;
