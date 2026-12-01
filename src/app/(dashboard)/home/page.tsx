"use client";

import { usePlataforma } from "@/compartido/plataforma/contexto";
import { useVistaEspacio } from "@/compartido/plataforma/contextoPresentacion";
import { InicioLanzador } from "@/features/inicio/pantallas/InicioLanzador";
import { Esqueleto } from "@/components/atoms/Esqueleto";
import { AvisoEstado } from "@/components/molecules/AvisoEstado";
import launchpad from "@/features/inicio/pantallas/InicioLanzador.module.scss";

export default function PaginaInicio() {
    const v_plataforma = usePlataforma();
    const v_vista = useVistaEspacio();

    if (v_plataforma.data) return <InicioLanzador key={v_vista.mode + v_plataforma.data.actor.id} />;
    if (v_plataforma.loading)
        return (
            <div className={launchpad.page}>
                <Esqueleto variant="cards" rows={6} label="Cargando tu espacio de trabajo…" />
            </div>
        );
    return (
        <div className={launchpad.page}>
            <AvisoEstado
                tone={v_plataforma.disabled ? "info" : "error"}
                title={
                    v_plataforma.disabled
                        ? "El Panel institucional no está activo en este servidor"
                        : "No se pudo cargar tu espacio de trabajo"
                }
                description={
                    v_plataforma.disabled
                        ? "Informática debe activar TICKETS_PLATFORM_ENABLED en el Panel y en api-tickets."
                        : v_plataforma.error
                }
                helpTopic="inicio"
            />
        </div>
    );
}
