"use client";
import { useEffect, useRef } from "react";
import { PropsVentanaEmergente } from "./tipos";
import styles from "./VentanaEmergente.module.scss";
import classNames from "classnames";

export const VentanaEmergente = ({
    isOpen,
    onClose,
    children,
    position = "center",
    withOverlay = true,
    className,
    ariaLabel = "Ventana de la aplicación",
}: PropsVentanaEmergente) => {
    const v_ref = useRef<HTMLDialogElement>(null);
    useEffect(() => {
        const v_nodo = v_ref.current;
        if (!isOpen || !v_nodo) return;
        if (!v_nodo.open) {
            if (withOverlay) v_nodo.showModal();
            else v_nodo.show();
        }
        return () => {
            if (v_nodo.open) v_nodo.close();
        };
    }, [isOpen, withOverlay]);
    if (!isOpen) return null;
    return (
        <dialog
            ref={v_ref}
            aria-label={ariaLabel}
            className={classNames(styles.popoverContent, styles[position], className)}
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            onClick={(event) => {
                if (!withOverlay || event.target !== v_ref.current) return;
                const v_caja = event.currentTarget.getBoundingClientRect();
                if (
                    event.clientX < v_caja.left ||
                    event.clientX > v_caja.right ||
                    event.clientY < v_caja.top ||
                    event.clientY > v_caja.bottom
                )
                    onClose();
            }}
        >
            {children}
        </dialog>
    );
};
export default VentanaEmergente;
