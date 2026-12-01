"use client";
import { useState } from "react";
import Link from "next/link";
import { Boton } from "@/components/atoms/Boton";
import { useAlmacenAutenticacion } from "@/compartido/estado/useAlmacenAutenticacion";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import { AvisoEstado } from "@/components/molecules/AvisoEstado";
export function ErrorCargaAplicacion({ onRetry }: { onRetry: () => void | Promise<void> }) {
    const [v_estaOcupado, fn_asignarEstaOcupado] = useState(false);
    async function fn_reintentar() {
        fn_asignarEstaOcupado(true);
        try {
            await onRetry();
        } catch {
            /* El estado del catálogo conserva el error de consulta. */
        } finally {
            fn_asignarEstaOcupado(false);
        }
    }
    return (
        <AvisoEstado
            tone="error"
            title="No se pudo abrir la aplicación"
            description="Intenta nuevamente. Si tu sesión venció, vuelve a iniciar sesión."
            helpTopic="aplicaciones"
            actions={
                <>
                    <Boton state={v_estaOcupado ? "loading" : "default"} onClick={() => void fn_reintentar()}>
                        Reintentar aplicación
                    </Boton>
                    <Boton variant="outlined" onClick={() => useAlmacenAutenticacion.getState().logout()}>
                        Volver a iniciar sesión
                    </Boton>
                    <Link className={styles.link} href="/aplicaciones">
                        Volver a aplicaciones
                    </Link>
                </>
            }
        />
    );
}
