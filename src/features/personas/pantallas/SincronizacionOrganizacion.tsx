"use client";
import { useState } from "react";
import { Boton } from "@/components/atoms/Boton";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import { fn_ejecutarComandoPlataforma, fn_consultarPlataforma } from "@/compartido/plataforma/cliente";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import type { PersonaOrganizacion } from "@/features/personas/componentes/PanelPersonas/tipos";
type Plan = {
    huella: string;
    empresa: number;
    sinUsuario: number;
    sinUnidad: number;
    personal: PersonaOrganizacion[];
    cuentaActualVinculada: boolean;
    unidades: {
        clave: string;
        nombre: string;
        empleados: number;
        usuarios: number;
    }[];
    cambios: {
        id: string;
        tipo: string;
        accion: string;
        nombre: string;
        unidad: string;
        puesto: string;
        funcion: string | null;
    }[];
};
export function SincronizacionOrganizacion({ onApplied }: { onApplied: () => void }) {
    const { data: v_datos, refresh: fn_actualizar } = usePlataforma();
    const [v_plan, fn_asignarPlan] = useState<Plan | null>(null),
        [v_estaOcupado, fn_asignarEstaOcupado] = useState(false),
        [v_error, fn_asignarError] = useState(""),
        [v_mensaje, fn_asignarMensaje] = useState("");
    async function fn_obtenerVistaPrevia() {
        fn_asignarEstaOcupado(true);
        fn_asignarError("");
        fn_asignarMensaje("");
        try {
            fn_asignarPlan(await fn_consultarPlataforma<Plan>("/organization/preview"));
        } catch (e) {
            fn_asignarError(e instanceof Error ? e.message : "No se pudo consultar RRHH.");
        } finally {
            fn_asignarEstaOcupado(false);
        }
    }
    async function fn_aplicar() {
        if (!v_plan || v_estaOcupado) return;
        fn_asignarEstaOcupado(true);
        fn_asignarError("");
        try {
            const v_resultado = await fn_ejecutarComandoPlataforma<{ aplicados: number }>(
                "/organization/sync",
                "POST",
                { data: { huella: v_plan.huella } },
                true,
                "Generar equipos y actualizar membresías desde RRHH",
            );
            fn_asignarMensaje(
                `${v_resultado.aplicados} cambios aplicados. La trazabilidad se conserva en el historial.`,
            );
            fn_asignarPlan(null);
            await fn_actualizar();
            onApplied();
        } catch (e) {
            fn_asignarError(e instanceof Error ? e.message : "No se pudo generar los equipos.");
        } finally {
            fn_asignarEstaOcupado(false);
        }
    }
    return (
        <section className={styles.page}>
            {v_datos?.actor.admin && (
                <section className={styles.card} aria-label="Generación de equipos desde RRHH">
                    <div className={styles.toolbar}>
                        <div>
                            <h2>Sincronizar equipos con RRHH</h2>
                            <p className={styles.muted}>
                                Una unidad institucional forma un equipo; los empleados activos aparecen en la
                                vista previa. Para incorporarse como miembros con acceso necesitan una cuenta
                                habilitada.
                            </p>
                        </div>
                        <Boton
                            variant="outlined"
                            onClick={() => void fn_obtenerVistaPrevia()}
                            state={v_estaOcupado ? "disabled" : "default"}
                        >
                            Consultar cambios de RRHH
                        </Boton>
                    </div>
                    <p className={styles.muted}>
                        Los puestos se muestran para revisar responsabilidades. Los miembros nuevos ingresan
                        como MIEMBRO; las jefaturas y funciones especiales se revisan en la ficha del miembro.
                    </p>
                    {v_error && (
                        <p role="alert" className={styles.error}>
                            {v_error}
                        </p>
                    )}
                    {v_mensaje && <p role="status">{v_mensaje}</p>}
                    {v_plan && (
                        <div className={styles.page}>
                            <p>
                                Unidades con nombre: {v_plan.unidades.length} · Cambios:{" "}
                                {v_plan.cambios.length} · Empleados sin cuenta habilitada: {v_plan.sinUsuario}
                                . Las unidades identificadas se incluyen; podrán incorporarse como miembros
                                cuando tengan cuenta habilitada.
                            </p>
                            <p className={styles.muted}>
                                La vista previa incluye altas, actualizaciones y bajas de membresías
                                gestionadas desde RRHH. Conserva las membresías manuales y los equipos con
                                historial.
                            </p>
                            {!!v_plan.sinUnidad && (
                                <p role="status" className={styles.card}>
                                    Unidad pendiente para {v_plan.sinUnidad} empleados. Se conservan sus
                                    asignaciones anteriores; revisa los datos de RRHH antes de incorporarlos a
                                    un equipo.
                                </p>
                            )}
                            {v_plan.cuentaActualVinculada === false && (
                                <p role="status" className={styles.card}>
                                    Tu cuenta no está vinculada a un empleado activo en esta lectura de RRHH.
                                    Para incluirte como miembro, revisa el código de empleado asociado a tu
                                    cuenta.
                                </p>
                            )}

                            <div className={styles.tableRegion}>
                                <table className={styles.table}>
                                    <thead>
                                        <tr>
                                            <th>Unidad</th>
                                            <th>Empleados activos</th>
                                            <th>Cuentas habilitadas</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {v_plan.unidades.map((unit) => (
                                            <tr key={unit.clave}>
                                                <td>{unit.nombre}</td>
                                                <td>{unit.empleados}</td>
                                                <td>{unit.usuarios}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className={styles.tableRegion} style={{ maxHeight: 420, overflow: "auto" }}>
                                <table className={styles.table}>
                                    <thead>
                                        <tr>
                                            <th>Acción</th>
                                            <th>Registro</th>
                                            <th>Unidad</th>
                                            <th>Puesto</th>
                                            <th>Responsabilidad</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {v_plan.cambios.map((change, index) => (
                                            <tr key={change.id + index}>
                                                <td>{change.accion}</td>
                                                <td>{change.nombre}</td>
                                                <td>{change.unidad}</td>
                                                <td>{change.puesto || "—"}</td>
                                                <td>{change.funcion || "Equipo"}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <Boton
                                onClick={() => void fn_aplicar()}
                                state={
                                    v_estaOcupado
                                        ? "loading"
                                        : !v_plan.cambios.length
                                          ? "disabled"
                                          : "default"
                                }
                            >
                                Confirmar sincronización de equipos
                            </Boton>
                        </div>
                    )}
                </section>
            )}
        </section>
    );
}
