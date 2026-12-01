"use client";

import React from "react";
import classNames from "classnames";
import { Avatar } from "../../../../components/atoms/Avatar";
import { Texto } from "../../../../components/atoms/Texto";
import ChipUsuario from "@/components/atoms/ChipUsuario/ChipUsuario";
import { PropsChipAsignado } from "./tipos";
import styles from "./ChipAsignado.module.scss";

/**
 * Componente AssignedChip - Muestra un chip con avatar y nombre del usuario asignado
 *
 * @param {AssignedChipProps} props - Las propiedades del componente
 * @returns {JSX.Element} El componente AssignedChip renderizado
 */
export const ChipAsignado: React.FC<PropsChipAsignado> = ({
    assigned,
    userName,
    avatarSrc,
    avatarInitials,
    className,
    onClick,
}) => {
    // Si no está asignado, mostrar estado por defecto
    if (!assigned) {
        return (
            <div className={classNames(styles.AssignedChip, className)} onClick={onClick}>
                <Avatar src="/images/no-user.png" size="sm" className={styles.avatar} />
                <Texto variant="body" className={styles.userName}>
                    Sin asignar
                </Texto>
            </div>
        );
    }

    // Si está asignado, mostrar usuario
    return (
        <div className={classNames(styles.AssignedChip, className)} onClick={onClick}>
            <ChipUsuario
                userName={userName!}
                avatarProps={{
                    src: avatarSrc,
                    initials: avatarInitials,
                }}
            />
        </div>
    );
};

export default ChipAsignado;
