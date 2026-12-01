import React from "react";
import classNames from "classnames";
import { PropsContenidoModal } from "./tipos";
import { VentanaEmergente } from "../../atoms/VentanaEmergente";
import { Icono } from "../../atoms/Icono";
import { Texto } from "../../atoms/Texto";
import { Boton } from "../../atoms/Boton";
import styles from "./ContenidoModal.module.scss";

/**
 * Diálogo único del Panel para confirmar una acción o informar un resultado.
 * - Con `onConfirm`: Confirmar + Cancelar.
 * - Sin `onConfirm`: solo informa, con un botón «Cerrar».
 */
export const ContenidoModal = ({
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
}: PropsContenidoModal) => {
    // Mientras se procesa no se permite cerrar desde el overlay.
    const fn_manejarCierre = () => {
        if (!loading) onClose();
    };
    const v_esCompacto = variant === "compact";
    const v_cancelacion = (
        <Boton
            variant={v_esCompacto ? "contained" : "outlined"}
            color={v_esCompacto && onConfirm ? "danger" : "cancel"}
            onClick={fn_manejarCierre}
            state={loading ? "disabled" : "default"}
            className={v_esCompacto ? styles.compactButton : undefined}
        >
            {cancelLabel}
        </Boton>
    );
    const v_confirmacion = onConfirm && (
        <Boton
            variant="contained"
            color={v_esCompacto || tone === "success" ? "success" : "danger"}
            onClick={onConfirm}
            state={loading ? "loading" : "default"}
            className={v_esCompacto ? styles.compactButton : undefined}
        >
            {confirmLabel}
        </Boton>
    );

    return (
        <VentanaEmergente isOpen={isOpen} onClose={fn_manejarCierre} position="center">
            <div
                className={classNames(v_esCompacto ? styles.compactCard : styles.modalCard, {
                    [styles.alignLeft]: align === "left",
                })}
                data-tone={tone}
            >
                {!v_esCompacto && (
                    <div className={styles.iconWrapper}>
                        <Icono name={iconName} size={64} className={styles.mainIcon} />
                    </div>
                )}
                <div className={v_esCompacto ? styles.compactText : styles.textWrapper}>
                    <Texto variant="body" className={v_esCompacto ? styles.compactTitle : styles.title}>
                        {title}
                    </Texto>
                    <Texto
                        variant="muted"
                        className={v_esCompacto ? styles.compactDescription : styles.description}
                    >
                        {description}
                    </Texto>
                </div>
                {/* compact: Cancelar · Confirmar a la derecha; default: Confirmar · Cancelar centrados. */}
                <div className={v_esCompacto ? styles.compactActions : styles.actions}>
                    {v_esCompacto ? (
                        <>
                            {v_cancelacion}
                            {v_confirmacion}
                        </>
                    ) : (
                        <>
                            {v_confirmacion}
                            {v_cancelacion}
                        </>
                    )}
                </div>
            </div>
        </VentanaEmergente>
    );
};

export default ContenidoModal;
