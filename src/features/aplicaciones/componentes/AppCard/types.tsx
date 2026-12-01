import { IconName } from "../../../../components/atoms/Icon/types";

export interface AppCardProps {
    icon: IconName;
    iconLabel: string;
    iconColor?: string;
    title: string;
    description?: string;
    // bookmarked?: boolean;
    // onBookmarkClick?: () => void;
    onButtonClick?: () => void;
    className?: string;
}
