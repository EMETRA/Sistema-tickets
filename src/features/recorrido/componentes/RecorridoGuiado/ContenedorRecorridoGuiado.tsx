"use client";
import { useEffect, useMemo } from "react";
import { usePathname } from "next/navigation";
import { RECORRIDO_GUIADO, type AudienciaRecorrido } from "@/compartido/configuracion/recorridoGuiado";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import {
    fn_cerrarRecorrido,
    fn_iniciarRecorrido,
    fn_esRecorridoVisto,
    useRecorridoAbierto,
} from "@/features/recorrido/servicios/recorrido";
import { RecorridoGuiado } from "./RecorridoGuiado";

/**
 * Monta el recorrido en el layout: lo ofrece solo la primera vez que alguien
 * llega al Inicio (no en pruebas automatizadas) y filtra los pasos por perfil.
 */
export function ContenedorRecorridoGuiado({ autoStart }: { autoStart: boolean }) {
    const v_estaAbierto = useRecorridoAbierto();
    const v_ruta = usePathname();
    const { data: v_datos } = usePlataforma();
    const v_audiencias = useMemo(() => {
        const v_conjunto = new Set<AudienciaRecorrido>(["todos"]);
        if (v_datos?.actor.admin) v_conjunto.add("administracion");
        if (v_datos && v_datos.actor.mode !== "USUARIO") v_conjunto.add("personal-ti");
        if (v_datos?.capabilities.assign || v_datos?.capabilities.attend) v_conjunto.add("mesa");
        return v_conjunto;
    }, [v_datos]);
    const v_pasos = useMemo(
        () => RECORRIDO_GUIADO.filter((s) => !s.audience || s.audience.some((a) => v_audiencias.has(a))),
        [v_audiencias],
    );
    useEffect(() => {
        if (!autoStart || v_ruta !== "/home" || fn_esRecorridoVisto() || navigator.webdriver) return;
        const v_temporizador = setTimeout(fn_iniciarRecorrido, 900);
        return () => clearTimeout(v_temporizador);
    }, [autoStart, v_ruta]);
    return (
        <RecorridoGuiado
            steps={v_pasos}
            open={v_estaAbierto}
            onClose={(done) => fn_cerrarRecorrido(done ? "completado" : "omitido")}
        />
    );
}
