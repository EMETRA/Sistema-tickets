import React from "react";
import classNames from "classnames";
import { Avatar } from "../Avatar";
import { Texto } from "../Text";
import { PropsChipUsuario } from "./types";

import styles from "./UserChip.module.scss";

export const ChipUsuario: React.FC<PropsChipUsuario> = ({ userName, avatarProps, className }) => {
    return (
        <div className={classNames(styles.AssignedChip, className)}>
            <Avatar {...avatarProps} size="sm" className={styles.avatar} />
            <Texto variant="body" className={styles.userName}>
                {userName || "Usuario"}
            </Texto>
        </div>
    );
};

export default ChipUsuario;
