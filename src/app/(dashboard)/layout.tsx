import { ProveedorNotificacionesRrhh } from "@/compartido/plataforma/notificacionesRrhh";
import { PlantillaSistema } from "@/components/templates/PlantillaSistema";
import { ProveedorPlataforma } from "@/compartido/plataforma/contexto";
import { ProveedorConsulta } from "@/compartido/plataforma/consulta";
import { ProveedorCatalogoApps } from "@/compartido/contexto/ContextoCatalogoApps";
import { IncidentesEntorno } from "@/compartido/observabilidad/IncidentesEntorno";
import { ProveedorVistaEspacio } from "@/compartido/plataforma/contextoPresentacion";

export default function PlantillaPanel({ children }: { children: React.ReactNode }) {
    return (
        <ProveedorConsulta>
            <ProveedorPlataforma>
                <ProveedorVistaEspacio>
                    <IncidentesEntorno />
                    <ProveedorCatalogoApps>
                        <ProveedorNotificacionesRrhh>
                            <PlantillaSistema>{children}</PlantillaSistema>
                        </ProveedorNotificacionesRrhh>
                    </ProveedorCatalogoApps>
                </ProveedorVistaEspacio>
            </ProveedorPlataforma>
        </ProveedorConsulta>
    );
}
