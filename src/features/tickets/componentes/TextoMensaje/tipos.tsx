import { PropsAvatar } from "@/components/atoms/Avatar";
import { PropsArchivo } from "@/components/atoms/Archivo";

export interface PropsTextoMensaje {
    userName: string;
    text: string;
    timestamp: string;
    avatarProps: PropsAvatar;
    files?: PropsArchivo[];
    className?: string;
}
