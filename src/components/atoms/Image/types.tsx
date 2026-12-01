import { ImageProps as NextImageProps } from "next/image";
export interface PropsImagen extends NextImageProps {
    className?: string;
    rounded?: boolean;
}
