"use client";
import { useState, type FormEvent } from "react";
import { CampoFormulario } from "@/components/molecules/CampoFormulario";
import { Entrada } from "@/components/atoms/Entrada";
import { Boton } from "@/components/atoms/Boton";
import { Selector } from "@/components/atoms/Selector";
import { useConsultaVehiculoMuni } from "@/features/vehiculos/hooks/useConsultaVehiculoMuni";
import { ManejadorError } from "@/compartido/api/graphql/errores";
import type { TipoUsoVehiculo, VehiculoMuni } from "@/features/vehiculos/servicios/graphql/tipos";
import { OPCIONES_USO_VEHICULO } from "./tipos";
import styles from "./ConsultaVehiculos.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";

const VEHICULO = [
    { key: "marca", label: "Marca" },
    { key: "color", label: "Color" },
    { key: "modelo", label: "Modelo" },
] as const;
const PROPIETARIO = [
    { key: "nombrePropietario", label: "Nombre" },
    { key: "nitPropietario", label: "NIT" },
    { key: "direccion", label: "Dirección" },
    { key: "correo", label: "Correo" },
    { key: "telefono", label: "Teléfono" },
] as const;

export default function ConsultaVehiculos() {
    const {
        consultarVehiculo: fn_consultarVehiculo,
        loading: v_estaCargando,
        error: v_error,
    } = useConsultaVehiculoMuni();
    const [v_uso, fn_asignarUso] = useState("");
    const [v_placa, fn_asignarPlaca] = useState("");
    const [v_validacion, fn_asignarValidacion] = useState("");
    const [v_resultado, fn_asignarResultado] = useState<VehiculoMuni | null>(null);
    const [v_consultado, fn_asignarConsultado] = useState("");
    const [v_estaBuscado, fn_asignarEstaBuscado] = useState(false);
    async function fn_enviar(event: FormEvent) {
        event.preventDefault();
        if (v_estaCargando) return;
        const v_normalizado = v_placa.trim().toUpperCase();
        if (!v_uso || !/^[A-Z0-9]{2,10}$/.test(v_normalizado)) {
            fn_asignarValidacion(
                "Selecciona el uso e ingresa una placa válida, de 2 a 10 letras o números sin prefijo.",
            );
            return;
        }
        fn_asignarValidacion("");
        fn_asignarResultado(null);
        fn_asignarEstaBuscado(true);
        fn_asignarPlaca(v_normalizado);
        fn_asignarConsultado(v_uso + " · " + v_normalizado);
        try {
            fn_asignarResultado(
                await fn_consultarVehiculo({ uso: v_uso as TipoUsoVehiculo, placa: v_normalizado }),
            );
        } catch {
            /* El error se presenta sin borrar los parámetros. */
        }
    }
    function fn_limpiar() {
        fn_asignarUso("");
        fn_asignarPlaca("");
        fn_asignarResultado(null);
        fn_asignarEstaBuscado(false);
        fn_asignarConsultado("");
        fn_asignarValidacion("");
    }
    const fn_obtenerCampos = (items: ReadonlyArray<{ key: keyof VehiculoMuni; label: string }>) => (
        <dl className={styles.fields}>
            {items.map((field) => (
                <div key={field.key}>
                    <dt>{field.label}</dt>
                    <dd>{v_resultado?.[field.key]?.trim() || "No disponible"}</dd>
                </div>
            ))}
        </dl>
    );
    const v_tieneDatos =
        v_resultado && Object.values(v_resultado).some((value) => typeof value === "string" && value.trim());
    return (
        <form className={styles.layout} onSubmit={fn_enviar} noValidate>
            <section className={styles.card} aria-label="Consulta de vehículos">
                <header>
                    <h2>Datos del vehículo</h2>
                    <p>Consulta la información por uso y placa.</p>
                </header>
                <div className={styles.inputs}>
                    <CampoFormulario label="Uso" htmlFor="sat-uso" required>
                        <Selector
                            id="sat-uso"
                            value={v_uso}
                            options={OPCIONES_USO_VEHICULO}
                            onChange={(event) => fn_asignarUso(event.target.value)}
                            placeholder="Seleccionar uso"
                            disabled={v_estaCargando}
                        />
                    </CampoFormulario>
                    <CampoFormulario label="Placa" htmlFor="sat-placa" required>
                        <Entrada
                            id="sat-placa"
                            value={v_placa}
                            onChange={(event) => fn_asignarPlaca(event.target.value.toUpperCase())}
                            maxLength={10}
                            placeholder="Ej. 000QA1"
                            disabled={v_estaCargando}
                        />
                    </CampoFormulario>
                </div>
                {v_validacion && (
                    <p role="alert" className={styles.error}>
                        {v_validacion}
                    </p>
                )}
                {v_estaBuscado && v_error && (
                    <p role="alert" className={styles.error}>
                        {ManejadorError.getUserMessage(v_error)} Los parámetros se conservaron para
                        reintentar.
                    </p>
                )}
                <section
                    className={styles.result}
                    aria-label="Resultado de la consulta"
                    aria-live="polite"
                    aria-busy={v_estaCargando}
                >
                    <h3>{v_resultado ? "Resultado de la consulta" : "Información del vehículo"}</h3>
                    {v_estaCargando ? (
                        <Esqueleto variant="detail" label="Consultando SAT…" />
                    ) : v_tieneDatos ? (
                        <>
                            <p className={styles.reference}>{v_consultado}</p>
                            {fn_obtenerCampos(VEHICULO)}
                            <h3>Datos del propietario</h3>
                            {fn_obtenerCampos(PROPIETARIO)}
                        </>
                    ) : (
                        <p>
                            {v_estaBuscado && !v_error
                                ? "SAT no devolvió datos para la placa consultada."
                                : "Los datos aparecerán aquí después de consultar."}
                        </p>
                    )}
                </section>
            </section>
            <aside className={styles.summary} aria-label="Resumen de la consulta">
                <h2>Resumen</h2>
                <p>Revisa los datos antes de consultar.</p>
                <dl>
                    <div>
                        <dt>Uso</dt>
                        <dd>
                            {OPCIONES_USO_VEHICULO.find((option) => option.value === v_uso)?.label ||
                                "Sin seleccionar"}
                        </dd>
                    </div>
                    <div>
                        <dt>Placa</dt>
                        <dd>{v_placa || "Sin ingresar"}</dd>
                    </div>
                </dl>
                <div className={styles.actions}>
                    <Boton
                        type="button"
                        variant="outlined"
                        onClick={fn_limpiar}
                        state={v_estaCargando ? "disabled" : "default"}
                    >
                        Limpiar
                    </Boton>
                    <Boton
                        type="submit"
                        state={v_estaCargando ? "loading" : "default"}
                        loadingText="Consultando…"
                    >
                        {v_estaBuscado && v_error ? "Reintentar consulta" : "Consultar"}
                    </Boton>
                </div>
            </aside>
        </form>
    );
}
