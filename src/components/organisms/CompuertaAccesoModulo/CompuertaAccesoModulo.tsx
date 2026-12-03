"use client";
import { AvisoEstado } from "@/components/molecules/AvisoEstado";
import { createContext, useContext } from "react";
import { useQuery } from "@tanstack/react-query";
import { fn_obtenerClavePlataforma } from "@/compartido/plataforma/consulta";
import { fn_consultarPlataforma } from "@/compartido/plataforma/cliente";
import { useAlmacenAutenticacion } from "@/compartido/estado/useAlmacenAutenticacion";
import { useDialogoCrearTicket } from "@/compartido/estado/useDialogoCrearTicket";
import { VALORES_SOLICITUD_ACCESO } from "@/compartido/configuracion/solicitudAcceso";
import { Boton } from "@/components/atoms/Boton";
import Link from "next/link";
import { Esqueleto } from "@/components/atoms/Esqueleto";
type Acciones = {
    LEER: boolean;
    INSERTAR: boolean;
    EDITAR: boolean;
    ELIMINAR: boolean;
};
type Acceso = { moduloId: string; allowed: boolean; actions: Acciones };
const Contexto = createContext<Acciones>({
    LEER: false,
    INSERTAR: false,
    EDITAR: false,
    ELIMINAR: false,
});
export const useAccionesModulo = () => useContext(Contexto);
export function CompuertaAccesoModulo({
    moduleId,
    children,
}: {
    moduleId: string;
    children: React.ReactNode;
}) {
    const v_token = useAlmacenAutenticacion((s) => s.token),
        v_estaHidratado = useAlmacenAutenticacion((s) => s.isHydrated);
    const fn_mostrarCreacionConValores = useDialogoCrearTicket((s) => s.showWithValues);
    // El acceso depende de la sesión: la clave incluye el token para no reutilizar el de otra cuenta.
    const v_tieneAcceso = useQuery({
        queryKey: [...fn_obtenerClavePlataforma("/module-access/" + moduleId), v_token],
        enabled: !!v_token && v_estaHidratado,
        retry: false,
        queryFn: async ({ signal }) => {
            const v_datos = await fn_consultarPlataforma<Acceso>(
                "/module-access/" + encodeURIComponent(moduleId),
                {
                    signal,
                },
            );
            if (
                !v_datos ||
                v_datos.moduloId !== moduleId ||
                typeof v_datos.allowed !== "boolean" ||
                !v_datos.actions ||
                ["LEER", "INSERTAR", "EDITAR", "ELIMINAR"].some(
                    (action) => typeof v_datos.actions[action as keyof Acciones] !== "boolean",
                )
            )
                throw new Error("Respuesta de acceso inválida");
            return v_datos;
        },
    });
    const v_verificacion = v_tieneAcceso.data
        ? { data: v_tieneAcceso.data }
        : v_tieneAcceso.error
          ? { data: undefined, error: "No se pudo comprobar tu acceso al formulario." }
          : null;
    if (!v_estaHidratado || !v_verificacion)
        return <Esqueleto variant="detail" label="Comprobando acceso al formulario…" />;
    if ("error" in v_verificacion && v_verificacion.error)
        return (
            <AvisoEstado
                tone="error"
                title="Acceso pendiente de comprobar"
                description={v_verificacion.error}
                helpTopic="acceso"
                actions={<Boton onClick={() => void v_tieneAcceso.refetch()}>Reintentar acceso</Boton>}
            />
        );
    if (!v_verificacion.data?.allowed)
        return (
            <AvisoEstado
                tone="forbidden"
                title="Sin acceso a este formulario"
                description="Tu cuenta no tiene los permisos necesarios para realizar este proceso. Puedes solicitar acceso a Informática."
                actions={
                    <>
                        <Boton onClick={() => fn_mostrarCreacionConValores(VALORES_SOLICITUD_ACCESO)}>
                            Solicitar acceso
                        </Boton>
                        <Link href="/aplicaciones">Volver a aplicaciones</Link>
                    </>
                }
            />
        );
    return <Contexto.Provider value={v_verificacion.data.actions}>{children}</Contexto.Provider>;
}
