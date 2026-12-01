import { ProveedorNotificacionesRrhh } from "@/compartido/plataforma/hr-notifications";
import { PlantillaSistema } from "@/components/templates/SystemLayout";
import { ProveedorPlataforma } from "@/compartido/plataforma/context";
import { ProveedorConsulta } from "@/compartido/plataforma/query";
import { ProveedorCatalogoApps } from "@/compartido/contexto/AppsCatalogContext";
import { IncidentesEntorno } from "@/compartido/observabilidad/RuntimeIncidents";
import { ProveedorVistaEspacio } from "@/compartido/plataforma/presentation-context";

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
