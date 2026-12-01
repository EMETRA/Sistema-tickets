"use client";
import { createContext, useContext, useState } from "react";
import { useAlmacenAutenticacion } from "@/compartido/estado/useAlmacenAutenticacion";
import { usePlataforma } from "./contexto";
import type { DatosContextoPlataforma } from "./tipos";
import { fn_esVistaEspacio, fn_obtenerPresentacionEspacio, type SeleccionVistaEspacio } from "./presentacion";

type EstadoPresentacion = {
    data: DatosContextoPlataforma | null;
    mode: SeleccionVistaEspacio;
    active: boolean;
    canChangeView: boolean;
    setMode: (mode: SeleccionVistaEspacio) => void;
};
const Contexto = createContext<EstadoPresentacion>({
    data: null,
    mode: "ACTUAL",
    active: false,
    canChangeView: false,
    setMode: () => {},
});

export function ProveedorVistaEspacio({ children }: { children: React.ReactNode }) {
    const { data: v_datos } = usePlataforma();
    const v_token = useAlmacenAutenticacion((state) => state.token);
    const [v_seleccion, fn_asignarSeleccion] = useState<{
        actor: number;
        session: string;
        mode: SeleccionVistaEspacio;
    } | null>(null);
    const v_puedeCambiarVista = Boolean(v_token && v_datos?.actor.admin);
    const v_modo =
        v_puedeCambiarVista && v_seleccion?.actor === v_datos?.actor.id && v_seleccion?.session === v_token
            ? v_seleccion.mode
            : "ACTUAL";
    const v_estaActivo = v_puedeCambiarVista && fn_esVistaEspacio(v_modo);
    const fn_asignarModo = (value: SeleccionVistaEspacio) => {
        if (!v_puedeCambiarVista || !v_datos || !v_token) return;
        if (value === "ACTUAL") fn_asignarSeleccion(null);
        else if (fn_esVistaEspacio(value))
            fn_asignarSeleccion({ actor: v_datos.actor.id, session: v_token, mode: value });
    };
    return (
        <Contexto.Provider
            value={{
                data: v_datos ? fn_obtenerPresentacionEspacio(v_datos, v_modo) : null,
                mode: v_modo,
                active: v_estaActivo,
                canChangeView: v_puedeCambiarVista,
                setMode: fn_asignarModo,
            }}
        >
            {children}
        </Contexto.Provider>
    );
}

export function useVistaEspacio() {
    return useContext(Contexto);
}
