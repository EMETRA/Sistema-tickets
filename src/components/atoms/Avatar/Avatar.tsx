import React, { useMemo } from "react";
import { PropsAvatar } from "./tipos";
import styles from "./Avatar.module.scss";
import classNames from "classnames";
import { Imagen } from "../Imagen";

const COLORES_AVATAR = ["#99cc33", "#6F87FB", "#F44336", "#FF9800", "#9C27B0", "#00BCD4", "#795548"];

export const fn_obtenerColorAvatar = (text: string = "") => {
    let v_hash = 0;
    for (let v_i = 0; v_i < text.length; v_i++) {
        v_hash = text.charCodeAt(v_i) + ((v_hash << 5) - v_hash);
    }
    const v_indice = Math.abs(v_hash) % COLORES_AVATAR.length;
    return COLORES_AVATAR[v_indice];
};

/** Blanco o tinta oscura, lo que contraste más con el color del avatar (iniciales legibles). */
export const fn_obtenerTintaAvatar = (hex: string) => {
    const [v_r, v_g, v_b] = [1, 3, 5].map((i) => {
        const v_c = parseInt(hex.slice(i, i + 2), 16) / 255;
        return v_c <= 0.03928 ? v_c / 12.92 : ((v_c + 0.055) / 1.055) ** 2.4;
    });
    const v_l = 0.2126 * v_r + 0.7152 * v_g + 0.0722 * v_b;
    return 1.05 / (v_l + 0.05) >= (v_l + 0.05) / (0.0137 + 0.05) ? "#ffffff" : "#14223a";
};

export const Avatar = ({ src, initials, size = "md", ringed, status, className }: PropsAvatar) => {
    // Generamos el color base una sola vez para usarlo en fondo y borde
    const v_colorPrincipal = useMemo(() => fn_obtenerColorAvatar(initials), [initials]);

    return (
        <div
            className={classNames(styles.avatar, styles[size], { [styles.ringed]: ringed }, className)}
            style={
                {
                    backgroundColor: v_colorPrincipal,
                    color: fn_obtenerTintaAvatar(v_colorPrincipal),
                    borderColor: ringed ? v_colorPrincipal : "transparent",
                } as React.CSSProperties
            }
        >
            {src ? (
                <Imagen src={src} alt="User" width={80} height={80} rounded />
            ) : (
                <span className={styles.initials}>{initials}</span>
            )}

            {status && <span className={classNames(styles.statusBadge, styles[status])} />}
        </div>
    );
};

export default Avatar;
