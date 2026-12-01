"use client";
import Link from "next/link";
import { useState } from "react";
import { ResumenActivos, TableroMantenimiento } from "@/features/infraestructura/componentes/AssetsPanel";
import { usePlataforma } from "@/compartido/plataforma/context";
import { EspacioInventario } from "@/features/registros/componentes/ResourceWorkspace/InventoryWorkspace";
import { EspacioRecurso } from "@/features/registros/componentes/ResourceWorkspace/ResourceWorkspace";
import {
    NavegacionEspacio,
    usePestanaEspacio,
    type PestanaEspacio,
} from "../../espacio/pantallas/WorkspaceNavigation";
import styles from "@/components/templates/PlatformPage/PlatformPage.module.scss";
const SECCIONES: (PestanaEspacio & { type: string })[] = [
    {
        id: "inventario",
        type: "activos",
        label: "Inventario de bienes",
        description:
            "Consulta tarjetas y bienes vigentes de Activos Fijos. Abre su ficha o prepara los datos técnicos que se gestionarán en Tickets.",
    },
    {
        id: "fichas",
        type: "activos",
        label: "Fichas técnicas",
        description:
            "Datos técnicos, ubicación y responsable de los bienes que ya se registraron en Tickets.",
    },
    {
        id: "mantenimientos",
        type: "intervenciones",
        label: "Mantenimientos y visitas",
        description: "Registra una revisión, reparación o visita y consulta el trabajo realizado.",
    },
    {
        id: "ubicaciones",
        type: "instalaciones",
        label: "Ubicaciones",
        description: "Un solo catálogo de sedes, edificios y niveles, compartido por activos y red.",
    },
    {
        id: "movimientos",
        type: "movimientos-activos",
        label: "Movimientos",
        description:
            "Documenta un traslado, salida o baja autorizada. La actualización oficial de la tarjeta se realiza en Activos Fijos.",
    },
];
export function EspacioActivos() {
    const { data: v_datos } = usePlataforma();
    const [v_esModoTabla, fn_asignarEsModoTabla] = useState(false);
    const [v_revision, fn_asignarRevision] = useState(0);
    const v_pestanas = SECCIONES.filter(
        (t) =>
            v_datos?.definitions[t.type]?.actions.LEER ||
            (t.id !== "inventario" && v_datos?.definitions[t.type]?.actions.INSERTAR),
    );
    const { current: v_actual, select: fn_seleccionar, query: v_consulta } = usePestanaEspacio(v_pestanas);
    const v_textoEmpleado = v_consulta.get("empleado")?.trim() || "";
    const v_empleado = v_textoEmpleado ? Number(v_textoEmpleado) : undefined;
    const v_usuarioId = v_consulta.get("usuarioId")?.trim() || undefined;
    const v_equipoId = v_consulta.get("equipoId")?.trim() || undefined;
    const v_esAcotado = !!(v_textoEmpleado || v_usuarioId || v_equipoId);
    if (!v_actual) return <p className={styles.card}>No tienes acceso a estos registros.</p>;
    const v_tipo = SECCIONES.find((t) => t.id === v_actual.id)!.type;
    return (
        <section className={`${styles.page} ${styles.workspace}`}>
            {
                <ResumenActivos
                    revision={v_revision}
                    onSelect={(id) => {
                        if (v_pestanas.some((t) => t.id === id)) fn_seleccionar(id);
                        fn_asignarEsModoTabla(false);
                    }}
                />
            }
            <NavegacionEspacio
                tabs={v_pestanas}
                current={v_actual}
                onSelect={fn_seleccionar}
                label="Activos y mantenimiento"
            />
            {v_actual.id === "inventario" ? (
                <>
                    {v_esAcotado && (
                        <div className={styles.toolbar}>
                            <p role="status">
                                {v_textoEmpleado
                                    ? "Bienes del empleado " + v_textoEmpleado
                                    : v_equipoId
                                      ? "Bienes del equipo seleccionado"
                                      : "Bienes del colaborador seleccionado"}
                            </p>
                            <Link className={styles.link} href="/espacio/inventario?view=inventario">
                                Ver inventario completo
                            </Link>
                        </div>
                    )}
                    {v_textoEmpleado && (!Number.isSafeInteger(v_empleado) || Number(v_empleado) <= 0) ? (
                        <p role="alert" className={styles.error}>
                            Revisa el código de empleado del enlace.
                        </p>
                    ) : (
                        <EspacioInventario
                            onSaved={() => fn_asignarRevision((v) => v + 1)}
                            key={[v_empleado, v_usuarioId, v_equipoId].join(":")}
                            type="activos"
                            empleado={v_empleado}
                            usuarioId={v_usuarioId}
                            equipoId={v_equipoId}
                        />
                    )}
                </>
            ) : v_actual.id === "mantenimientos" && !v_esModoTabla ? (
                <TableroMantenimiento
                    onShowTable={() => fn_asignarEsModoTabla(true)}
                    onChanged={() => fn_asignarRevision((v) => v + 1)}
                />
            ) : (
                <EspacioRecurso
                    key={v_tipo}
                    group="inventario"
                    initialType={v_tipo}
                    types={[v_tipo]}
                    hideTabs
                    hideDescription
                />
            )}
        </section>
    );
}
