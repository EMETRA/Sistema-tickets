import React from "react";
import { PropsChipEstadoTicket } from "./tipos";
import styles from "./ChipEstadoTicket.module.scss";
import classNames from "classnames";

export const ChipEstadoTicket = ({
    label,
    variant = "default",
    state = "ingresado",
    className,
}: PropsChipEstadoTicket) => {
    const v_claveEstado = state
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replaceAll(" ", "_");
    return (
        <div className={classNames(styles.chip, styles[variant], styles[v_claveEstado], className)}>
            {variant !== "outlined" && <span className={styles.dot}></span>}
            <span className={styles.label}>{label}</span>
        </div>
    );
};

export default ChipEstadoTicket;
