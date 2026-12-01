"use client";

import React, { createContext, useContext } from "react";
import { RolUsuario } from "@/compartido/configuracion/navigation";

interface TipoContextoRol {
    role: RolUsuario;
}

const ContextoRol = createContext<TipoContextoRol | undefined>(undefined);

export const ProveedorRol = ({ role, children }: { role: RolUsuario; children: React.ReactNode }) => (
    <ContextoRol.Provider value={{ role }}>{children}</ContextoRol.Provider>
);

export const useRol = () => {
    const v_contexto = useContext(ContextoRol);
    if (!v_contexto) throw new Error("useRole debe usarse dentro de un RoleProvider");
    return v_contexto;
};
