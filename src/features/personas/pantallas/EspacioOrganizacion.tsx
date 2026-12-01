"use client";
import { fn_obtenerMensajeErrorConsulta, useConsultaPlataforma } from "@/compartido/plataforma/consulta";
import { useState } from "react";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import { EspacioRecurso } from "@/features/registros/componentes/EspacioRecurso/EspacioRecurso";
import type { PersonaOrganizacion } from "@/features/personas/componentes/PanelPersonas/tipos";
import { SincronizacionOrganizacion } from "./SincronizacionOrganizacion";
import {
    NavegacionEspacio,
    usePestanaEspacio,
    type PestanaEspacio,
} from "../../espacio/pantallas/NavegacionEspacio";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import { VistaDirectorioPersonas, TableroEquipos } from "@/features/personas/componentes/PanelPersonas";
import { Esqueleto } from "@/components/atoms/Esqueleto";
function DirectorioPersonas() {
    const v_consulta = useConsultaPlataforma<{ personal: PersonaOrganizacion[] }>("/organization/people");
    const v_personas = v_consulta.data?.personal ?? null;
    const v_error = v_consulta.error ? fn_obtenerMensajeErrorConsulta(v_consulta.error) : "";
    return v_error ? (
        <p role="alert" className={styles.error}>
            {v_error}
        </p>
    ) : v_personas ? (
        <VistaDirectorioPersonas people={v_personas} onRefresh={() => void v_consulta.refetch()} />
    ) : (
        <Esqueleto variant="cards" rows={6} label="Consultando el personal de RRHH…" />
    );
}
function Responsabilidades() {
    const { data: v_datos } = usePlataforma();
    const [v_equipo, fn_asignarEquipo] = useState("");
    return (
        <>
            <label className={styles.search}>
                Equipo de trabajo
                <select
                    className={styles.control}
                    aria-label="Equipo de trabajo"
                    value={v_equipo}
                    onChange={(e) => fn_asignarEquipo(e.target.value)}
                >
                    <option value="">Todos mis equipos disponibles</option>
                    {v_datos!.teams.map((t) => (
                        <option key={t.id} value={t.id}>
                            {t.nombre}
                        </option>
                    ))}
                </select>
            </label>
            <EspacioRecurso
                key={v_equipo}
                group="organizacion"
                types={["miembros"]}
                initialType="miembros"
                hideTabs
                hideDescription
                scopeEquipoId={v_equipo || undefined}
            />
        </>
    );
}
export function EspacioOrganizacion() {
    const { data: v_datos } = usePlataforma();
    const [v_revision, fn_asignarRevision] = useState(0);
    const [v_esTablaEquipos, fn_asignarEsTablaEquipos] = useState(false);
    const v_pestanas: PestanaEspacio[] = [];
    if (v_datos?.actor.admin)
        v_pestanas.push({
            id: "personas",
            label: "Personal de RRHH",
            description:
                "Consulta personas, puesto y unidad, y revisa sus bienes aunque todavía no tengan cuenta.",
        });
    if (v_datos?.definitions.equipos?.actions.LEER)
        v_pestanas.push({
            id: "equipos",
            label: "Equipos de trabajo",
            description:
                "Agrupa personas por unidad o grupo de atención. Los equipos informáticos físicos se consultan en Activos y mantenimiento.",
        });
    if (v_datos?.definitions.miembros?.actions.LEER)
        v_pestanas.push({
            id: "responsabilidades",
            label: "Responsabilidades",
            description:
                "Define qué función cumple cada miembro con cuenta dentro de su equipo. Los permisos del sistema se administran en Personas y accesos.",
        });
    const { current: v_actual, select: fn_seleccionar } = usePestanaEspacio(v_pestanas);
    if (!v_actual) return <p className={styles.card}>No tienes acceso a estos registros.</p>;
    return (
        <section className={`${styles.page} ${styles.workspace}`}>
            <NavegacionEspacio
                tabs={v_pestanas}
                current={v_actual}
                onSelect={fn_seleccionar}
                label="Personal y equipos"
            />
            {v_actual.id === "personas" ? (
                <DirectorioPersonas />
            ) : v_actual.id === "responsabilidades" ? (
                <Responsabilidades />
            ) : (
                <>
                    {v_datos?.actor.admin && (
                        <details className={styles.card}>
                            <summary>Sincronizar equipos desde RRHH</summary>
                            <SincronizacionOrganizacion onApplied={() => fn_asignarRevision((v) => v + 1)} />
                        </details>
                    )}
                    {!v_esTablaEquipos ? (
                        <TableroEquipos
                            revision={v_revision}
                            onShowTable={() => fn_asignarEsTablaEquipos(true)}
                        />
                    ) : (
                        <EspacioRecurso
                            key={v_revision}
                            group="organizacion"
                            types={["equipos"]}
                            initialType="equipos"
                            hideTabs
                            hideDescription
                        />
                    )}
                </>
            )}
        </section>
    );
}
