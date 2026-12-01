"use client";
import { useRouter } from "next/navigation";
import { CuadriculaApps } from "@/features/aplicaciones/componentes/CuadriculaApps";
import { useContextoCatalogoApps } from "@/compartido/contexto/ContextoCatalogoApps";
import { fn_resolverArchivoIcono } from "@/components/atoms/Icono/tipos";
import { fn_obtenerAppsPrincipales } from "@/compartido/configuracion/catalogoApps";
import { DirectorioApps } from "@/components/organisms/EspacioArea";
import { Esqueleto } from "@/components/atoms/Esqueleto";
import { AvisoEstado } from "@/components/molecules/AvisoEstado";
import { Boton } from "@/components/atoms/Boton";

export function Aplicaciones() {
    const v_enrutador = useRouter();
    const {
        catalog: v_catalogo,
        loading: v_estaCargando,
        error: v_error,
        refetch: fn_recargar,
    } = useContextoCatalogoApps();
    if (v_estaCargando) return <Esqueleto variant="cards" rows={6} label="Cargando aplicaciones…" />;
    if (v_error)
        return (
            <AvisoEstado
                tone="error"
                title="No se pudo cargar el catálogo de aplicaciones."
                helpTopic="inicio"
                actions={<Boton onClick={() => void fn_recargar()}>Reintentar</Boton>}
            />
        );
    if (v_catalogo && Object.keys(v_catalogo).length) return <DirectorioApps catalog={v_catalogo} />;
    return (
        <CuadriculaApps
            title="Aplicaciones autorizadas"
            showHeading={false}
            description=""
            apps={fn_obtenerAppsPrincipales(v_catalogo || {}).map((app) => ({
                icon: fn_resolverArchivoIcono(app.iconName),
                iconLabel: app.label,
                title: app.title,
                onButtonClick: () => v_enrutador.push(`/home/${app.id}`),
            }))}
        />
    );
}
