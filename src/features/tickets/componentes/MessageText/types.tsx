import { PropsAvatar } from "@/components/atoms/Avatar";
import { PropsArchivo } from "@/components/atoms/File";

export interface PropsTextoMensaje {
    userName: string;
    text: string;
    timestamp: string;
    avatarProps: PropsAvatar;
    files?: PropsArchivo[];
    className?: string;
}
