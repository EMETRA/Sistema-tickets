"use client";

import { Titulo } from "@/components/atoms/Titulo";
import { Texto } from "@/components/atoms/Texto";
import { Boton } from "@/components/atoms/Boton";
import { useRouter } from "next/navigation";
import styles from "./Unauthorized.module.scss";

export default function PaginaNoAutorizada() {
    const v_enrutador = useRouter();

    return (
        <div className={styles.page}>
            <div className={styles.content}>
                <Titulo variant="large">Acceso no autorizado</Titulo>
                <Texto variant="caption">
                    No tienes permisos para visualizar esta página. Si crees que se trata de un error,
                    contacta al administrador.
                </Texto>
                <Boton type="button" color="cancel" onClick={() => v_enrutador.push("/home")}>
                    Volver al inicio
                </Boton>
            </div>
        </div>
    );
}
