import React from "react";
import classNames from "classnames";
import { PropsChipEtiqueta } from "./tipos";
import styles from "./ChipEtiqueta.module.scss";

export const ChipEtiqueta = ({ label, onRemove, className, color, backgroundColor }: PropsChipEtiqueta) => {
    const fn_manejarEliminacion = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        onRemove?.(label);
    };

    return (
        <span className={classNames(styles.chip, className)} style={{ color, backgroundColor }}>
            <span className={styles.label}>{label}</span>
            {onRemove && (
                <button
                    type="button"
                    className={styles.removeButton}
                    onClick={fn_manejarEliminacion}
                    aria-label={`Remove label ${label}`}
                >
                    x
                </button>
            )}
        </span>
    );
};

export default ChipEtiqueta;
