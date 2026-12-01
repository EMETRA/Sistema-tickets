import { AvatarProps } from "@/components/atoms/Avatar";
import { FileProps } from "@/components/atoms/File";

export interface MessageTextProps {
    userName: string;
    text: string;
    timestamp: string;
    avatarProps: AvatarProps;
    files?: FileProps[];
    className?: string;
}
