import { PropsAvatar } from "@/components/atoms/Avatar";

export interface PropsChipUsuario {
    userName: string;
    avatarProps?: Pick<PropsAvatar, "initials" | "src">;
    className?: string;
}
