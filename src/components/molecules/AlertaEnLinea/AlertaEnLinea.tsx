import React, { useEffect } from "react";
import { PropsAlertaEnLinea } from "./tipos";
import { VentanaEmergente } from "../../atoms/VentanaEmergente";
import { Icono } from "../../atoms/Icono";
import { Texto } from "../../atoms/Texto";
import { Boton } from "../../atoms/Boton";
import { BotonIcono } from "../../atoms/BotonIcono";
import styles from "./AlertaEnLinea.module.scss";
import { BarraAlerta } from "../../atoms/BarraAlerta";
import classNames from "classnames";

export const AlertaEnLinea = ({
    isOpen,
    onClose,
    onAction,
    title,
    description,
    actionLabel,
    iconName = "rotate-left-solid",
    duration = 5,
    className,
}: PropsAlertaEnLinea) => {
    useEffect(() => {
        if (isOpen) {
            const v_temporizador = setTimeout(() => {
                onClose();
            }, duration * 1000);
            return () => clearTimeout(v_temporizador);
        }
    }, [isOpen, duration, onClose]);

    return (
        <VentanaEmergente
            isOpen={isOpen}
            onClose={onClose}
            withOverlay={false}
            position="bottom-right"
            className={classNames(className, styles.popOver)}
        >
            <div className={styles.alertContainer}>
                <div className={styles.sideBorder} />

                <div className={styles.mainContent}>
                    <div className={styles.header}>
                        <div className={styles.titleGroup}>
                            <Icono name={iconName} size={24} className={styles.icon} />
                            <Texto variant="body" className={styles.title}>
                                {title}
                            </Texto>
                        </div>
                        <BotonIcono icon="xmark-solid" size={20} onClick={onClose} borderless />
                    </div>

                    <Texto variant="caption" className={styles.description}>
                        {description}
                    </Texto>

                    <Boton variant="contained" color="danger" onClick={onAction} className={styles.actionBtn}>
                        {actionLabel}
                    </Boton>
                </div>

                <BarraAlerta
                    duration={duration}
                    color="var(--tickets-danger)"
                    className={styles.progressBar}
                />
            </div>
        </VentanaEmergente>
    );
};

export default AlertaEnLinea;
