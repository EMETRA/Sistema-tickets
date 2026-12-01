"use client";
import { useEffect, useRef, useState } from "react";
import {
    fn_registrarConfirmacionAdministrativa,
    type CambioAdministrativo,
} from "@/compartido/api/confirmacionAdministrativa";
import { useAlmacenAutenticacion } from "@/compartido/estado/useAlmacenAutenticacion";
import { Boton } from "../../atoms/Boton";
import styles from "./ConfirmacionAdministrativa.module.scss";

type Pendiente = {
    change: CambioAdministrativo;
    resolve: (confirmed: boolean) => void;
};
export function ConfirmacionAdministrativa() {
    const v_dialogo = useRef<HTMLDialogElement>(null);
    const v_cola = useRef<Pendiente[]>([]);
    const v_activo = useRef<Pendiente | null>(null);
    const [v_pendiente, fn_asignarPendiente] = useState<Pendiente | null>(null);
    const [v_paso, fn_asignarPaso] = useState(1);
    const [v_estaMarcado, fn_asignarEstaMarcado] = useState(false);
    const [v_estaOcupado, fn_asignarEstaOcupado] = useState(false);
    const [v_error, fn_asignarError] = useState("");
    const v_nombreUsuario = useAlmacenAutenticacion((state) => state.user?.nombre || "Administrador");

    useEffect(() => {
        const v_colaPendiente = v_cola.current;
        const fn_desregistrar = fn_registrarConfirmacionAdministrativa(
            (change) =>
                new Promise<boolean>((resolve) => {
                    const v_elemento = { change, resolve };
                    if (v_activo.current) v_colaPendiente.push(v_elemento);
                    else {
                        v_activo.current = v_elemento;
                        fn_asignarPendiente(v_elemento);
                        fn_asignarPaso(1);
                        fn_asignarEstaMarcado(false);
                    }
                }),
        );
        return () => {
            fn_desregistrar();
            v_activo.current?.resolve(false);
            v_activo.current = null;
            v_colaPendiente.splice(0).forEach((item) => item.resolve(false));
        };
    }, []);

    useEffect(() => {
        if (v_pendiente && !v_dialogo.current?.open) v_dialogo.current?.showModal();
        else if (!v_pendiente && v_dialogo.current?.open) v_dialogo.current.close();
    }, [v_pendiente]);

    const fn_terminar = (confirmed: boolean) => {
        const v_actual = v_activo.current;
        if (!v_actual) return;
        v_activo.current = null;
        v_actual.resolve(confirmed);
        const v_siguiente = v_cola.current.shift() || null;
        v_activo.current = v_siguiente;
        fn_asignarPendiente(v_siguiente);
        fn_asignarPaso(1);
        fn_asignarEstaMarcado(false);
        fn_asignarError("");
    };
    const fn_avanzar = async () => {
        if (v_estaOcupado || !v_pendiente || (v_paso === 2 && !v_estaMarcado)) return;
        fn_asignarEstaOcupado(true);
        fn_asignarError("");
        try {
            if (v_paso === 1) {
                await v_pendiente.change.onReview?.();
                fn_asignarPaso(2);
            } else {
                await v_pendiente.change.onConfirm?.();
                fn_terminar(true);
            }
        } catch (e) {
            fn_asignarError(e instanceof Error ? e.message : "No se pudo confirmar. Intenta nuevamente.");
        } finally {
            fn_asignarEstaOcupado(false);
        }
    };
    return (
        <dialog
            ref={v_dialogo}
            className={styles.dialog}
            aria-labelledby="admin-confirm-title"
            aria-describedby="admin-confirm-description"
            onCancel={(event) => {
                event.preventDefault();
                if (!v_estaOcupado) fn_terminar(false);
            }}
        >
            <div className={styles.progress} aria-label={`Confirmación ${v_paso} de 2`}>
                <span className={styles.current}>1 · Revisar</span>
                <span className={v_paso === 2 ? styles.current : undefined}>2 · Confirmar</span>
            </div>
            <h2 id="admin-confirm-title">{v_paso === 1 ? "Revisa el cambio" : "Confirma y aplica"}</h2>
            <p id="admin-confirm-description">
                {v_paso === 1
                    ? "Comprueba la acción antes de continuar. Todavía no se ha enviado la solicitud."
                    : "Esta es la segunda confirmación. La solicitud se enviará al confirmar este paso."}
            </p>
            <div className={styles.summary}>
                <strong>{v_pendiente?.change.label}</strong>
                {v_pendiente?.change.detail && <span>{v_pendiente.change.detail}</span>}
                <small>Administrador: {v_nombreUsuario}</small>
            </div>
            {v_paso === 2 && (
                <label className={styles.check}>
                    <input
                        type="checkbox"
                        checked={v_estaMarcado}
                        onChange={(event) => fn_asignarEstaMarcado(event.target.checked)}
                    />
                    He revisado la acción y quiero aplicarla.
                </label>
            )}
            {v_error && <p role="alert">{v_error}</p>}
            <div className={styles.actions}>
                <Boton
                    type="button"
                    variant="outlined"
                    onClick={() => fn_terminar(false)}
                    state={v_estaOcupado ? "disabled" : "default"}
                >
                    Cancelar
                </Boton>
                {v_paso === 1 ? (
                    <Boton
                        type="button"
                        onClick={() => void fn_avanzar()}
                        state={v_estaOcupado ? "loading" : "default"}
                    >
                        Confirmar revisión · 1 de 2
                    </Boton>
                ) : (
                    <Boton
                        type="button"
                        state={v_estaOcupado ? "loading" : v_estaMarcado ? "default" : "disabled"}
                        onClick={() => void fn_avanzar()}
                    >
                        Confirmar y aplicar · 2 de 2
                    </Boton>
                )}
            </div>
        </dialog>
    );
}
