export interface OpcionTarjetaInterruptor {
    label: string;
    value: string;
}

export interface PropsTarjetaInterruptor {
    options: OpcionTarjetaInterruptor[];
    value: string;
    onChange: (value: string) => void;
    className?: string;
    fullWidth?: boolean;
}
