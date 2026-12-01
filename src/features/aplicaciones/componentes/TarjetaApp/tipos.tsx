import { NombreIcono } from "../../../../components/atoms/Icono/tipos";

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
