import { PropsTarjetaApp } from "../AppCard/types";

export interface PropsCuadriculaApps {
    title: string;
    description?: string;
    showHeading?: boolean;
    apps: PropsTarjetaApp[];
    className?: string;
}
