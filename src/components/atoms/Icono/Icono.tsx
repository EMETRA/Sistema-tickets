import React from "react";
import { PropsIcono } from "./tipos";
import { fn_obtenerOrigenIcono } from "./registroIconos";
import styles from "./Icono.module.scss";
import classNames from "classnames";
import Image from "next/image";

export const Icono = ({
    name,
    variant = "action",
    size = 24,
    className,
    active = false,
    color,
    backgroundColor,
    raw = false,
}: PropsIcono) => {
    const v_origen = fn_obtenerOrigenIcono(name);
    const v_esPersonalizado = !!(color || backgroundColor);

    return (
        <div
            className={classNames(
                styles.container,
                { [styles.hasBg]: backgroundColor },
                !v_esPersonalizado && styles[variant],
                !v_esPersonalizado && { [styles.active]: active },
                className,
            )}
            style={
                {
                    backgroundColor: backgroundColor,
                    "--icon-color": color,
                    "--icon-size": `${size}px`,
                    width: backgroundColor ? size * 1.8 : size,
                    height: backgroundColor ? size * 1.8 : size,
                } as React.CSSProperties
            }
        >
            {raw ? (
                <Image src={v_origen} width={size} height={size} alt={name} />
            ) : (
                <div
                    className={styles.iconMask}
                    style={{
                        maskImage: `url(${v_origen})`,
                        WebkitMaskImage: `url(${v_origen})`,
                    }}
                />
            )}
        </div>
    );
};

export default Icono;
