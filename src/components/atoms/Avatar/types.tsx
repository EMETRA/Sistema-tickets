export type TamanoAvatar = "sm" | "md" | "lg";
export type EstadoAvatar = "online" | "offline" | "busy";

export interface PropsAvatar {
    src?: string;
    initials?: string;
    size?: TamanoAvatar;
    ringed?: boolean;
    status?: EstadoAvatar;
    className?: string;
}
