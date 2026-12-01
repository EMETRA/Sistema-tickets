export type VarianteChip = "default" | "outlined";
export type EstadoChip =
    | "ingresado"
    | "creado"
    | "sin_asignar"
    | "asignado"
    | "en_trabajo"
    | "en_atencion"
    | "completado"
    | "resuelto"
    | "cancelado";

export interface PropsChipEstadoTicket {
    label: string;
    variant?: VarianteChip;
    state?: EstadoChip;
    className?: string;
}
