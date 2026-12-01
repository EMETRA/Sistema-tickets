import React from "react";

import { Avatar } from "@/components/atoms/Avatar";
import { Texto } from "@/components/atoms/Texto";
import { Archivo } from "@/components/atoms/Archivo";

import classNames from "classnames";
import styles from "./TextoMensaje.module.scss";
import { PropsTextoMensaje } from "./tipos";

const TextoMensaje: React.FC<PropsTextoMensaje> = ({
    userName,
    text,
    timestamp,
    avatarProps,
    files,
    className,
}) => {
    const fn_obtenerConvertidorMarcaTiempo = (timestamp: string) => {
        // Si la fecha es de hoy, colocar "Hoy, HH:mm"; ayera, colocar "Ayer, HH:mm"; si es de hace más de un día, colocar "DD/MM/YYYY, HH:mm"
        const v_ahora = new Date();
        const v_fechaMensaje = new Date(timestamp);
        const v_tiempoDiferencia = v_ahora.getTime() - v_fechaMensaje.getTime();
        const v_diasDiferencia = Math.floor(v_tiempoDiferencia / (1000 * 60 * 60 * 24));
        if (v_diasDiferencia === 0) {
            return `Hoy, ${v_fechaMensaje.getHours()}:${v_fechaMensaje.getMinutes().toString().padStart(2, "0")}`;
        } else if (v_diasDiferencia === 1) {
            return `Ayer, ${v_fechaMensaje.getHours()}:${v_fechaMensaje.getMinutes().toString().padStart(2, "0")}`;
        } else {
            return `${v_fechaMensaje.getDate().toString().padStart(2, "0")}/${(v_fechaMensaje.getMonth() + 1).toString().padStart(2, "0")}/${v_fechaMensaje.getFullYear()}, ${v_fechaMensaje.getHours()}:${v_fechaMensaje.getMinutes().toString().padStart(2, "0")}`;
        }
    };

    return (
        <div className={classNames(styles.MessageText, className)}>
            <div className={styles.avatarContainer}>
                <Avatar {...avatarProps} />
            </div>
            <div className={styles.content}>
                <div className={styles.header}>
                    <Texto variant="body">{userName}</Texto>
                    <Texto variant="caption" className={styles.Timestamp}>
                        {fn_obtenerConvertidorMarcaTiempo(timestamp)}
                    </Texto>
                </div>
                <p className={styles.text}>{text}</p>
                {files && (
                    <div className={styles.filesContainer}>
                        {files.map((file, index) => (
                            <Archivo key={index} {...file} onClick={file.onClick} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default TextoMensaje;
