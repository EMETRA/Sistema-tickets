import { PropsTarjetaApp } from "../TarjetaApp/tipos";

export interface PropsCuadriculaApps {
    title: string;
    description?: string;
    showHeading?: boolean;
    apps: PropsTarjetaApp[];
    className?: string;
}
