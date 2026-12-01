import { NombreIcono } from "../Icono/tipos";

export interface OpcionPestanaBoton {
    label: string;
    value: string;
    icon?: NombreIcono;
}

export interface PropsPestanaBoton {
    options: OpcionPestanaBoton[];
    value: string;
    onChange: (value: string) => void;
    disabled?: boolean;
    className?: string;
}
