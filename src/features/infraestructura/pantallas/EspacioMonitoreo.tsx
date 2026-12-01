"use client";
import { useState } from "react";
import { EspacioRecurso } from "@/features/registros/componentes/EspacioRecurso/EspacioRecurso";
import { MonitorServidor } from "@/features/infraestructura/componentes/MonitorServidor/MonitorServidor";
import { FlotaServidores } from "@/features/infraestructura/componentes/FlotaServidores";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";

export function EspacioMonitoreo() {
    const { data: v_datos } = usePlataforma();
    const [v_pestana, fn_asignarPestana] = useState("salud");
    const [v_servidor, fn_asignarServidor] = useState("");
    const [v_revision, fn_asignarRevision] = useState(0);
    return (
        <section className={styles.page}>
            <nav className={styles.tabs} aria-label="Vistas de infraestructura">
                <button
                    aria-current={v_pestana === "salud" ? "page" : undefined}
                    onClick={() => fn_asignarPestana("salud")}
                >
                    Monitoreo
                </button>
                <button
                    aria-current={v_pestana === "catalogo" ? "page" : undefined}
                    onClick={() => fn_asignarPestana("catalogo")}
                >
                    Servidores y contenedores
                </button>
            </nav>
            {
                <div hidden={v_pestana !== "salud"} className={styles.page}>
                    {/* La flota primero; el detalle se abre al elegir un servidor. */}
                    <FlotaServidores
                        selected={v_servidor}
                        onSelect={(id) => fn_asignarServidor(id === v_servidor ? "" : id)}
                        revision={v_revision}
                        onLoaded={(ids) => {
                            if (!v_servidor && ids[0]) fn_asignarServidor(ids[0]);
                        }}
                    />
                    {v_servidor && (
                        <MonitorServidor
                            key={v_servidor + ":" + v_revision}
                            initialServer={v_servidor}
                            hidePicker
                            active={v_pestana === "salud"}
                            canReadLogs={v_datos?.capabilities.logs === true}
                        />
                    )}
                    <p className={styles.muted}>
                        Elige un servidor para ver sus contenedores y registros.{" "}
                        <button className={styles.link} onClick={() => fn_asignarRevision((r) => r + 1)}>
                            Actualizar la flota
                        </button>
                    </p>
                </div>
            }
            {v_pestana === "catalogo" && <EspacioRecurso group="infraestructura" />}
        </section>
    );
}
