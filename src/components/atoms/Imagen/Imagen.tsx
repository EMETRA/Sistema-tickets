import NextImage from "next/image";
import { PropsImagen } from "./tipos";
import styles from "./Imagen.module.scss";
import classNames from "classnames";

const ORIGEN_RESPALDO = "/images/no-user.png";

const fn_esOrigenValido = (src: unknown): boolean => {
    if (!src || src === "string") return false;
    if (typeof src === "string") return src.startsWith("/") || src.startsWith("http");
    return true;
};

const Imagen = ({ className, rounded, alt, src, ...props }: PropsImagen) => (
    <NextImage
        className={classNames(styles.image, { [styles.rounded]: rounded }, className)}
        alt={alt}
        src={fn_esOrigenValido(src) ? src : ORIGEN_RESPALDO}
        {...props}
    />
);

export default Imagen;
