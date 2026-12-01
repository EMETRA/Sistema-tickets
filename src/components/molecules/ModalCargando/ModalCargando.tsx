import React from "react";
import classNames from "classnames";
import { VentanaEmergente } from "../../atoms/VentanaEmergente";
import { Texto } from "../../atoms/Texto";
import type { PropsModalCargando } from "./tipos";
import styles from "./ModalCargando.module.scss";

// Mientras se procesa, el modal no se puede cerrar.
const fn_noHacerNada = () => {};

/**
 * Componente LoadingModal - Modal bloqueante con spinner mientras se procesa una acción.
 */
const ModalCargando: React.FC<PropsModalCargando> = ({ isOpen, title, description, className }) => (
    <VentanaEmergente isOpen={isOpen} onClose={fn_noHacerNada} position="center">
        <div className={classNames(styles.LoadingModal, className)} role="status" aria-live="polite">
            <span className={styles.spinner} aria-hidden="true" />
            <Texto variant="body" className={styles.title}>
                {title}
            </Texto>
            {description && (
                <Texto variant="muted" className={styles.description}>
                    {description}
                </Texto>
            )}
        </div>
    </VentanaEmergente>
);

export default ModalCargando;
