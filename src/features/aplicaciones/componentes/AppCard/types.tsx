import { NombreIcono } from "../../../../components/atoms/Icon/types";

export interface PropsTarjetaApp {
    icon: NombreIcono;
    iconLabel: string;
    iconColor?: string;
    title: string;
    description?: string;
    // bookmarked?: boolean;
    // onBookmarkClick?: () => void;
    onButtonClick?: () => void;
    className?: string;
}
