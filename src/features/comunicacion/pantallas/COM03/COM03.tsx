"use client";

import { Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useObtenerPermisosNoticias } from "@/features/comunicacion/hooks/useObtenerPermisosNoticias";
import { Titulo } from "@/components/atoms/Titulo";
import { TarjetaResultadoNoticias } from "@/features/comunicacion/componentes/TarjetaResultadoNoticias";
import VistaListaNoticias from "./VistaListaNoticias/VistaListaNoticias";
import VistaFormularioNoticias from "./VistaFormularioNoticias/VistaFormularioNoticias";
import { fn_obtenerPermisosParaUI } from "./utilidades/permisos";
import styles from "./COM03.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";

/**
 * Pantallas sin permiso. TODO [COM03-FLUJO]: textos y diseño propuestos (no están en el Figma).
 * El mensaje nombra el permiso que falta, como el 403 del backend (PERMISOS_PANEL.md, sección 6).
 */
const SIN_PERMISO = {
    leer: {
        title: "No tienes acceso a las noticias",
        description: "Pide a un administrador el permiso VIVI_NOTICIAS_LEER para ver las noticias.",
    },
    editar: {
        title: "No puedes crear ni editar noticias",
        description: "Pide a un administrador el permiso VIVI_NOTICIAS_EDITAR.",
    },
};

/**
 * COM03 - Comunicación / Noticias.
 * APP_REGISTRY no tiene subrutas, así que la pantalla se elige con parámetros de URL:
 * - (sin parámetros)        → listado
 * - ?vista=crear            → formulario de creación
 * - ?vista=editar&id=<id>   → formulario de edición
 *
 * Los botones se muestran según `usuario.permisos` (README "Noticias CMS", sección 2). Ocultarlos no
 * autoriza: el backend verifica cada operación. Si los permisos no se pueden consultar, se permite reintentar la consulta.
 */
function ContenidoCOM03() {
    const v_enrutador = useRouter();
    const v_ruta = usePathname();
    const v_parametrosBusqueda = useSearchParams();
    const {
        data: v_permisos,
        loading: v_estaCargandoPermisos,
        error: v_errorPermisos,
        refetch: fn_recargarPermisos,
    } = useObtenerPermisosNoticias();

    const v_vista = v_parametrosBusqueda.get("vista");
    const v_id = v_parametrosBusqueda.get("id");

    const fn_irALista = () => v_enrutador.push(v_ruta);
    const fn_irACreacion = () => v_enrutador.push(`${v_ruta}?vista=crear`);
    const fn_irAEdicion = (noticiaId: string) =>
        v_enrutador.push(`${v_ruta}?vista=editar&id=${encodeURIComponent(noticiaId)}`);

    const v_esFormulario = v_vista === "crear" || (v_vista === "editar" && Boolean(v_id));

    // Se espera a los permisos para no mostrar botones que luego desaparecen.
    if (v_estaCargandoPermisos) {
        return (
            <div className={styles.content}>
                <Esqueleto variant="table" rows={5} label="Cargando noticias…" />
            </div>
        );
    }

    if (v_errorPermisos)
        return (
            <div className={styles.content}>
                <TarjetaResultadoNoticias
                    status="error"
                    title="No se pudieron consultar los permisos"
                    description="Intenta consultar de nuevo para continuar."
                    primaryAction={{ label: "Reintentar", onClick: () => void fn_recargarPermisos() }}
                />
            </div>
        );
    const {
        puedeLeer: v_puedeLeer,
        puedeEditar: v_puedeEditar,
        puedePublicar: v_puedePublicar,
    } = fn_obtenerPermisosParaUI(v_permisos);

    const v_sinPermiso = !v_puedeLeer
        ? { ...SIN_PERMISO.leer, action: { label: "Ir al inicio", onClick: () => v_enrutador.push("/home") } }
        : v_esFormulario && !v_puedeEditar
          ? { ...SIN_PERMISO.editar, action: { label: "Ver listado de noticias", onClick: fn_irALista } }
          : null;

    if (v_sinPermiso) {
        return (
            <div className={styles.content}>
                <Titulo variant="mid" tag="h1" className={styles.heading}>
                    Comunicación
                </Titulo>
                <TarjetaResultadoNoticias
                    status="error"
                    title={v_sinPermiso.title}
                    description={v_sinPermiso.description}
                    primaryAction={v_sinPermiso.action}
                />
            </div>
        );
    }

    return (
        <div className={styles.content}>
            {v_esFormulario ? (
                <VistaFormularioNoticias
                    noticiaId={v_vista === "editar" ? v_id : null}
                    onBack={fn_irALista}
                    canPublish={v_puedePublicar}
                />
            ) : (
                <VistaListaNoticias
                    onCreate={fn_irACreacion}
                    onEdit={fn_irAEdicion}
                    canEdit={v_puedeEditar}
                />
            )}
        </div>
    );
}

export default function COM03() {
    return (
        <Suspense fallback={null}>
            <ContenidoCOM03 />
        </Suspense>
    );
}
