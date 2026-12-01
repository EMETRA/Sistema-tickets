import React from "react";
import classNames from "classnames";
import { ModalContentProps } from "./types";
import { PopOver } from "../../atoms/PopOver";
import { Icon } from "../../atoms/Icon";
import { Text } from "../../atoms/Text";
import { Button } from "../../atoms/Button";
import styles from "./ModalContent.module.scss";

/**
 * Diálogo único del Panel para confirmar una acción o informar un resultado.
 * - Con `onConfirm`: Confirmar + Cancelar.
 * - Sin `onConfirm`: solo informa, con un botón «Cerrar».
 */
export const ModalContent = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    description,
    tone = "danger",
    iconName = tone === "success" ? "check-solid" : "circle-exclamation-solid",
    confirmLabel = "Confirmar",
    cancelLabel = onConfirm ? "Cancelar" : "Cerrar",
    loading = false,
    variant = "default",
    align = "center",
}: ModalContentProps) => {
    // Mientras se procesa no se permite cerrar desde el overlay.
    const handleClose = () => {
        if (!loading) onClose();
    };
    const compact = variant === "compact";
    const cancel = (
        <Button
            variant={compact ? "contained" : "outlined"}
            color={compact && onConfirm ? "danger" : "cancel"}
            onClick={handleClose}
            state={loading ? "disabled" : "default"}
            className={compact ? styles.compactButton : undefined}
        >
            {cancelLabel}
        </Button>
    );
    const confirm = onConfirm && (
        <Button
            variant="contained"
            color={compact || tone === "success" ? "success" : "danger"}
            onClick={onConfirm}
            state={loading ? "loading" : "default"}
            className={compact ? styles.compactButton : undefined}
        >
            {confirmLabel}
        </Button>
    );

    return (
        <PopOver isOpen={isOpen} onClose={handleClose} position="center">
            <div
                className={classNames(compact ? styles.compactCard : styles.modalCard, {
                    [styles.alignLeft]: align === "left",
                })}
                data-tone={tone}
            >
                {!compact && (
                    <div className={styles.iconWrapper}>
                        <Icon name={iconName} size={64} className={styles.mainIcon} />
                    </div>
                )}
                <div className={compact ? styles.compactText : styles.textWrapper}>
                    <Text variant="body" className={compact ? styles.compactTitle : styles.title}>
                        {title}
                    </Text>
                    <Text
                        variant="muted"
                        className={compact ? styles.compactDescription : styles.description}
                    >
                        {description}
                    </Text>
                </div>
                {/* compact: Cancelar · Confirmar a la derecha; default: Confirmar · Cancelar centrados. */}
                <div className={compact ? styles.compactActions : styles.actions}>
                    {compact ? (
                        <>
                            {cancel}
                            {confirm}
                        </>
                    ) : (
                        <>
                            {confirm}
                            {cancel}
                        </>
                    )}
                </div>
            </div>
        </PopOver>
    );
};

export default ModalContent;
