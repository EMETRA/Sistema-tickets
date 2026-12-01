"use client";

import { Titulo } from "@/components/atoms/Title";
import { Texto } from "@/components/atoms/Text";
import { Boton } from "@/components/atoms/Button";
import { useRouter } from "next/navigation";
import styles from "./not-found.module.scss";

export default function NoEncontrado() {
    const v_enrutador = useRouter();

    return (
        <div className={styles.page}>
            <div className={styles.content}>
                <Titulo variant="large">Página no encontrada</Titulo>
                <Texto variant="caption">
                    La página que buscas no existe o la dirección es incorrecta. Verifica la URL e intenta
                    nuevamente.
                </Texto>
                <Boton type="button" color="cancel" onClick={() => v_enrutador.push("/home")}>
                    Volver al inicio
                </Boton>
            </div>
        </div>
    );
}
