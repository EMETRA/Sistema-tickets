"use client";
import { useEffect, useRef } from "react";
import { Boton } from "@/components/atoms/Boton";
import { EspacioInventario } from "@/features/registros/componentes/EspacioRecurso/EspacioInventario";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
export function DialogoEnlaceInventario({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
    const v_dialogo = useRef<HTMLDialogElement>(null);
    useEffect(() => {
        const v_elemento = v_dialogo.current;
        v_elemento?.showModal();
        return () => v_elemento?.close();
    }, []);
    return (
        <dialog
            ref={v_dialogo}
            className={styles.dialog}
            aria-label="Vincular un bien a la red"
            onCancel={(e) => {
                e.preventDefault();
                onClose();
            }}
        >
            <div className={styles.dialogBody}>
                <div className={styles.toolbar}>
                    <div>
                        <h2>Vincular un bien a la red</h2>
                        <p className={styles.muted}>
                            Selecciona el bien y completa la ubicación y sus puertos. La tarjeta de
                            responsabilidad conserva su asignación oficial.
                        </p>
                    </div>
                    <Boton variant="outlined" onClick={onClose}>
                        Cerrar búsqueda de bienes
                    </Boton>
                </div>
                <EspacioInventario type="dispositivos" onSaved={onSaved} />
            </div>
        </dialog>
    );
}
