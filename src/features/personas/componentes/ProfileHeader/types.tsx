import { OpcionTarjetaInterruptor } from "../../../../components/molecules/CardSwitch/types";

export interface PropsEncabezadoPerfil {
    bannerSrc: string;
    avatarSrc?: string;
    initials: string;
    name: string;
    role: string;
    switchOptions: OpcionTarjetaInterruptor[];
    switchValue: string;
    onSwitchChange: (value: string) => void;
}
