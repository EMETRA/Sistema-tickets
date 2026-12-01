export type RolGrupoChipEtiqueta = "USUARIO" | "TECNICO" | "ADMINISTRADOR" | "DESARROLLADOR";

export interface OpcionEtiqueta {
    value: string;
    label: string;
    color?: string;
    backgroundColor?: string;
}

export interface PropsGrupoChipEtiqueta {
    labels: OpcionEtiqueta[];
    role?: RolGrupoChipEtiqueta;
    /**
     * Fuerza si se puede editar, sin depender del rol.
     * Si no se envía, la edición depende de `role`.
     */
    editable?: boolean;
    availableOptions?: OpcionEtiqueta[];
    onChange?: (labels: OpcionEtiqueta[]) => void;
    className?: string;
}
