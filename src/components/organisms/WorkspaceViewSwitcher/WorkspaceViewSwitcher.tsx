"use client";
import { useEffect, useRef, useState } from "react";
import { VISTAS_ESPACIO, type SeleccionVistaEspacio } from "@/compartido/plataforma/presentation";
import styles from "./WorkspaceViewSwitcher.module.scss";

export function SelectorVistaEspacio({
    open,
    mode,
    onClose,
    onApply,
}: {
    open: boolean;
    mode: SeleccionVistaEspacio;
    onClose: () => void;
    onApply: (mode: SeleccionVistaEspacio) => void;
}) {
    const v_dialogo = useRef<HTMLDialogElement>(null);
    const [v_opcion, fn_asignarOpcion] = useState(mode);
    useEffect(() => {
        if (open) v_dialogo.current?.showModal();
        else v_dialogo.current?.close();
    }, [open]);
    return (
        <dialog
            ref={v_dialogo}
            className={styles.dialog}
            aria-labelledby="workspace-view-title"
            aria-describedby="workspace-view-description"
            onCancel={onClose}
            onClose={onClose}
        >
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    onApply(v_opcion);
                    onClose();
                }}
            >
                <header>
                    <span>Presentación del espacio de trabajo</span>
                    <h2 id="workspace-view-title">Cambiar vista</h2>
                </header>
                <p id="workspace-view-description">
                    Cambia la portada y la navegación para presentaciones y pruebas visuales. Los datos y
                    permisos siguen siendo los de tu cuenta.
                </p>
                <label htmlFor="workspace-view-choice">Vista del espacio de trabajo</label>
                <select
                    id="workspace-view-choice"
                    value={v_opcion}
                    onChange={(event) => fn_asignarOpcion(event.target.value as SeleccionVistaEspacio)}
                >
                    <option value="ACTUAL">Mi vista actual</option>
                    {VISTAS_ESPACIO.map((view) => (
                        <option key={view.id} value={view.id}>
                            {view.label}
                        </option>
                    ))}
                </select>
                <footer>
                    <button type="button" onClick={onClose}>
                        Cancelar
                    </button>
                    <button type="submit" className={styles.primary}>
                        Aplicar vista
                    </button>
                </footer>
            </form>
        </dialog>
    );
}
