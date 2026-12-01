export const MUTACION_ACTUALIZAR_TICKET = `
    mutation UpdateTicket($id: ID!, $input: UpdateTicketInput!) {
        updateTicket(id: $id, input: $input) {
        id
        titulo
        estadoId
        }
    }
`;
