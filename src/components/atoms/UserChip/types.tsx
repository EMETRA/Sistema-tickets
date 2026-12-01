import { AvatarProps } from "@/components/atoms/Avatar";

export interface UserChipProps {
    userName: string;
    avatarProps?: Pick<AvatarProps, "initials" | "src">;
    className?: string;
}
