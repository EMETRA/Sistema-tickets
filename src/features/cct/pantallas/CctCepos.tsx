"use client";
import { useEffect, useRef, useState } from "react";
import { VentanaEmergente } from "@/components/atoms/VentanaEmergente";
import { Boton } from "@/components/atoms/Boton";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import { fn_ejecutarComandoPlataforma, fn_consultarPlataforma } from "@/compartido/plataforma/cliente";
import {
    ESTADOS_CCT,
    fn_obtenerCctCivilAhora,
    fn_obtenerConsultaCct,
    type ArranqueCct,
    type CepoCct,
    type PaginaCct,
    type FilaCct,
} from "@/features/cct/servicios/cct";
import { CepoEdicionCct } from "./CepoEdicionCct";
import { DatosCct, PaginadorCct, SelectorCct, TablaCct, fn_obtenerErrorCct } from "./PartesCct";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import local from "./EspacioCct.module.scss";
const NOMBRES_ORIGEN = [
    "MUNIINGRESOS",
    "CAFÉ",
    "BI",
    "GYT",
    "UNO",
    "Origen 6",
    "VISA",
    "BANRURAL",
    "BANCREDIT",
    "PRONET",
    "BANTRAB",
];
function CrearCepo({
    admin,
    onDone,
    onCancel,
}: {
    admin: boolean;
    onDone: (id: string) => void;
    onCancel: () => void;
}) {
    const [v_placa, fn_asignarPlaca] = useState({ tipoPlaca: "P", placa: "" }),
        [v_coincidencias, fn_asignarCoincidencias] = useState<FilaCct[] | null>(null),
        [v_vehiculo, fn_asignarVehiculo] = useState<FilaCct | null>(null),
        [v_esRegistro, fn_asignarEsRegistro] = useState(false),
        [v_datosVehiculo, fn_asignarDatosVehiculoDirecto] = useState<Record<string, string>>({
            tipoVehiculo: "",
            marca: "",
            color: "",
            modelo: "",
            chassis: "",
            vin: "",
        }),
        [v_formulario, fn_asignarFormularioDirecto] = useState<Record<string, string>>({
            aviso: "",
            crucero: "",
            tipoAgente: "",
            agente: "",
            delegacion: "",
            motivo: "",
            cepoFisico: "",
            fecha: fn_obtenerCctCivilAhora(),
            observaciones: "",
        }),
        [v_esAceptado, fn_asignarEsAceptado] = useState(false),
        [v_estaOcupado, fn_asignarEstaOcupado] = useState(false),
        [v_error, fn_asignarError] = useState(""),
        [v_mensaje, fn_asignarMensaje] = useState("");
    function fn_asignarDatosVehiculo(value: React.SetStateAction<Record<string, string>>) {
        fn_asignarDatosVehiculoDirecto(value);
        fn_asignarEsAceptado(false);
    }
    function fn_asignarFormulario(value: React.SetStateAction<Record<string, string>>) {
        fn_asignarFormularioDirecto(value);
        fn_asignarEsAceptado(false);
    }
    const v_enCurso = useRef(false),
        v_solicitud = useRef<AbortController | null>(null),
        v_activo = useRef(true);
    useEffect(() => {
        v_activo.current = true;
        return () => {
            v_activo.current = false;
            v_solicitud.current?.abort();
        };
    }, []);
    async function fn_buscarVehiculo() {
        v_solicitud.current?.abort();
        const v_ctl = new AbortController();
        v_solicitud.current = v_ctl;
        fn_asignarEstaOcupado(true);
        fn_asignarError("");
        try {
            const v_r = await fn_consultarPlataforma<{ items: FilaCct[] }>(
                "/cct/vehiculos/referencias?" + fn_obtenerConsultaCct(v_placa),
                { signal: v_ctl.signal },
            );
            if (v_ctl.signal.aborted) return;
            fn_asignarCoincidencias(v_r.items);
            fn_asignarVehiculo(null);
            fn_asignarEsAceptado(false);
            fn_asignarEsRegistro(false);
        } catch (e) {
            if (!v_ctl.signal.aborted) fn_asignarError(fn_obtenerErrorCct(e));
        } finally {
            if (!v_ctl.signal.aborted) fn_asignarEstaOcupado(false);
        }
    }
    async function fn_obtenerSat() {
        fn_asignarEstaOcupado(true);
        fn_asignarError("");
        try {
            const v_r = await fn_consultarPlataforma<Record<string, string>>(
                "/cct/vehiculos/sat?" +
                    fn_obtenerConsultaCct({
                        uso: v_placa.tipoPlaca.length === 1 ? v_placa.tipoPlaca + "0" : v_placa.tipoPlaca,
                        placa: v_placa.placa,
                    }),
            );
            if (v_activo.current) {
                fn_asignarDatosVehiculo((c) => ({
                    ...c,
                    marca: v_r.marca || "",
                    color: v_r.color || "",
                    modelo: v_r.modelo || "",
                }));
                fn_asignarMensaje(
                    "Datos SAT recuperados. Revisa el tipo de vehículo y los datos antes de registrar.",
                );
            }
        } catch (e) {
            if (v_activo.current) fn_asignarError(fn_obtenerErrorCct(e));
        } finally {
            if (v_activo.current) fn_asignarEstaOcupado(false);
        }
    }
    async function fn_guardarVehiculo(e: React.FormEvent) {
        e.preventDefault();
        if (v_enCurso.current || !v_esAceptado) return;
        v_enCurso.current = true;
        fn_asignarEstaOcupado(true);
        fn_asignarError("");
        try {
            const v_r = await fn_ejecutarComandoPlataforma<{
                tipoVehiculo: string;
                vehiculo: string;
            }>(
                "/cct/vehiculos/registrar",
                "POST",
                { data: { ...v_placa, ...v_datosVehiculo } },
                admin,
                "Registrar vehículo en CCT",
            );
            if (!v_activo.current) return;
            const v_seleccionado = {
                ...v_datosVehiculo,
                TIPO_VEHICULO: v_r.tipoVehiculo,
                VEHICULO: v_r.vehiculo,
                TPLACA: v_placa.tipoPlaca,
                NPLACA: v_placa.placa,
                MARCA: v_datosVehiculo.marca,
                COLOR: v_datosVehiculo.color,
                MODELO: v_datosVehiculo.modelo,
            };
            fn_asignarCoincidencias([v_seleccionado]);
            fn_asignarVehiculo(v_seleccionado);
            fn_asignarEsRegistro(false);
            fn_asignarEsAceptado(false);
            fn_asignarMensaje("Vehículo registrado. Completa los datos del cepo.");
        } catch (e) {
            if (v_activo.current) fn_asignarError(fn_obtenerErrorCct(e));
        } finally {
            v_enCurso.current = false;
            if (v_activo.current) fn_asignarEstaOcupado(false);
        }
    }
    async function fn_crear(e: React.FormEvent) {
        e.preventDefault();
        if (v_enCurso.current || !v_esAceptado || !v_vehiculo) return;
        v_enCurso.current = true;
        fn_asignarEstaOcupado(true);
        fn_asignarError("");
        try {
            const v_r = await fn_ejecutarComandoPlataforma<{ aviso: string }>(
                "/cct/cepos/crear",
                "POST",
                {
                    data: {
                        ...v_formulario,
                        tipoVehiculo: v_vehiculo.TIPO_VEHICULO,
                        vehiculo: v_vehiculo.VEHICULO,
                    },
                },
                admin,
                "Registrar nuevo aviso de cepo",
            );
            if (v_activo.current) onDone(v_r.aviso);
        } catch (e) {
            if (v_activo.current) fn_asignarError(fn_obtenerErrorCct(e));
        } finally {
            v_enCurso.current = false;
            if (v_activo.current) fn_asignarEstaOcupado(false);
        }
    }
    return (
        <VentanaEmergente
            isOpen
            onClose={() => {
                if (!v_enCurso.current) onCancel();
            }}
            ariaLabel="Registrar nuevo cepo"
            className={local.formDialog}
        >
            <section className={local.dialogBody} aria-label="Registrar nuevo cepo">
                <div className={styles.toolbar}>
                    <h2>Registrar nuevo aviso de cepo</h2>
                    <Boton
                        variant="outlined"
                        state={v_estaOcupado ? "disabled" : "default"}
                        onClick={onCancel}
                    >
                        Cerrar formulario
                    </Boton>
                </div>
                <p className={local.hint}>
                    Primero identifica el vehículo. Después completa la colocación y revisa los datos.
                </p>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        void fn_buscarVehiculo();
                    }}
                >
                    <div className={local.form}>
                        {[
                            ["tipoPlaca", "Tipo de placa"],
                            ["placa", "Placa"],
                        ].map(([key, label]) => (
                            <div key={key}>
                                <label htmlFor={"cct-new-" + key}>{label} *</label>
                                <input
                                    id={"cct-new-" + key}
                                    className={styles.control}
                                    required
                                    maxLength={key === "tipoPlaca" ? 3 : 20}
                                    value={v_placa[key as keyof typeof v_placa]}
                                    disabled={v_estaOcupado}
                                    onChange={(e) => {
                                        fn_asignarPlaca((p) => ({
                                            ...p,
                                            [key]: e.target.value.toUpperCase(),
                                        }));
                                        fn_asignarCoincidencias(null);
                                        fn_asignarVehiculo(null);
                                        fn_asignarEsAceptado(false);
                                        fn_asignarEsRegistro(false);
                                    }}
                                />
                            </div>
                        ))}
                    </div>
                    <Boton type="submit" variant="outlined" state={v_estaOcupado ? "disabled" : "default"}>
                        Buscar vehículo
                    </Boton>
                </form>
                {v_coincidencias && (
                    <section>
                        <h3>Selecciona el vehículo</h3>
                        {v_coincidencias.map((row) => (
                            <label className={local.vehicle} key={row.TIPO_VEHICULO + ":" + row.VEHICULO}>
                                <input
                                    type="radio"
                                    name="cct-vehicle"
                                    checked={v_vehiculo === row}
                                    onChange={() => {
                                        fn_asignarVehiculo(row);
                                        fn_asignarEsAceptado(false);
                                        fn_asignarEsRegistro(false);
                                    }}
                                />
                                {row.TPLACA} {row.NPLACA} · {row.MARCA} · {row.MODELO}
                                <small>
                                    Color: {row.COLOR} · Tipo {row.TIPO_VEHICULO} · Referencia {row.VEHICULO}
                                </small>
                            </label>
                        ))}
                        {!v_coincidencias.length && (
                            <>
                                <p className={local.empty}>No hay un vehículo registrado con esta placa.</p>
                                <Boton
                                    variant="outlined"
                                    onClick={() => {
                                        fn_asignarEsRegistro(true);
                                        fn_asignarEsAceptado(false);
                                    }}
                                >
                                    Registrar vehículo no encontrado
                                </Boton>
                            </>
                        )}
                    </section>
                )}
                {v_esRegistro && (
                    <section className={local.review}>
                        <h3>Registrar vehículo</h3>
                        <Boton
                            variant="outlined"
                            state={v_estaOcupado ? "disabled" : "default"}
                            onClick={() => void fn_obtenerSat()}
                        >
                            Consultar datos SAT
                        </Boton>
                        <form onSubmit={fn_guardarVehiculo}>
                            <div className={local.form}>
                                <SelectorCct
                                    kind="tipos"
                                    label="Tipo de vehículo"
                                    value={v_datosVehiculo.tipoVehiculo}
                                    onChange={(v) =>
                                        fn_asignarDatosVehiculo((c) => ({ ...c, tipoVehiculo: v }))
                                    }
                                    disabled={v_estaOcupado}
                                />
                                {[
                                    ["marca", "Marca", 30],
                                    ["color", "Color", 100],
                                    ["modelo", "Modelo", 4],
                                    ["chassis", "Chasis", 30],
                                    ["vin", "VIN", 30],
                                ].map(([key, label, max]) => (
                                    <div key={key}>
                                        <label htmlFor={"cct-car-" + key}>
                                            {label}
                                            {["marca", "color", "modelo"].includes(String(key)) ? " *" : ""}
                                        </label>
                                        <input
                                            id={"cct-car-" + key}
                                            className={styles.control}
                                            maxLength={Number(max)}
                                            required={["marca", "color", "modelo"].includes(String(key))}
                                            value={v_datosVehiculo[String(key)] || ""}
                                            disabled={v_estaOcupado}
                                            onChange={(e) =>
                                                fn_asignarDatosVehiculo((c) => ({
                                                    ...c,
                                                    [String(key)]: e.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                ))}
                            </div>
                            <label className={local.check}>
                                <input
                                    type="checkbox"
                                    required
                                    checked={v_esAceptado}
                                    onChange={(e) => fn_asignarEsAceptado(e.target.checked)}
                                    disabled={v_estaOcupado}
                                />
                                Revisé la placa, el tipo y los datos del vehículo.
                            </label>
                            <Boton
                                type="submit"
                                state={v_estaOcupado || !v_esAceptado ? "disabled" : "default"}
                            >
                                Registrar vehículo revisado
                            </Boton>
                        </form>
                    </section>
                )}
                {v_vehiculo && !v_esRegistro && (
                    <form onSubmit={fn_crear}>
                        <h3>Datos de colocación</h3>
                        <div className={local.form}>
                            <div>
                                <label htmlFor="cct-new-aviso">Número de aviso físico *</label>
                                <input
                                    id="cct-new-aviso"
                                    className={styles.control}
                                    inputMode="numeric"
                                    pattern="[0-9]{1,18}"
                                    maxLength={18}
                                    disabled={v_estaOcupado}
                                    required
                                    value={v_formulario.aviso}
                                    onChange={(e) =>
                                        fn_asignarFormulario((f) => ({
                                            ...f,
                                            aviso: e.target.value,
                                        }))
                                    }
                                    aria-describedby="cct-new-aviso-help"
                                />
                                <p id="cct-new-aviso-help" className={local.hint}>
                                    Ingresa el número del documento entregado por el agente. Si ya está
                                    registrado, se solicitará revisar ese aviso.
                                </p>
                            </div>
                            <SelectorCct
                                kind="cruceros"
                                label="Crucero"
                                value={v_formulario.crucero}
                                onChange={(v) => fn_asignarFormulario((f) => ({ ...f, crucero: v }))}
                                disabled={v_estaOcupado}
                            />
                            <SelectorCct
                                kind="motivos"
                                label="Motivo"
                                value={v_formulario.motivo}
                                onChange={(v) => fn_asignarFormulario((f) => ({ ...f, motivo: v }))}
                                disabled={v_estaOcupado}
                            />
                            <SelectorCct
                                kind="delegaciones"
                                label="Delegación"
                                value={v_formulario.delegacion}
                                onChange={(v) => fn_asignarFormulario((f) => ({ ...f, delegacion: v }))}
                                disabled={v_estaOcupado}
                            />
                            <SelectorCct
                                kind="agentes"
                                label="Tipo de agente"
                                value={v_formulario.tipoAgente}
                                onChange={(v) => fn_asignarFormulario((f) => ({ ...f, tipoAgente: v }))}
                                disabled={v_estaOcupado}
                            />
                            {[
                                ["agente", "Chapa del agente"],
                                ["cepoFisico", "Número de cepo físico"],
                            ].map(([key, label]) => (
                                <div key={key}>
                                    <label htmlFor={"cct-new-" + key}>{label} *</label>
                                    <input
                                        id={"cct-new-" + key}
                                        className={styles.control}
                                        required
                                        maxLength={18}
                                        inputMode="numeric"
                                        value={v_formulario[key]}
                                        disabled={v_estaOcupado}
                                        onChange={(e) =>
                                            fn_asignarFormulario((f) => ({
                                                ...f,
                                                [key]: e.target.value,
                                            }))
                                        }
                                    />
                                </div>
                            ))}
                            <div>
                                <label htmlFor="cct-colocado-fecha">Fecha y hora de colocación *</label>
                                <input
                                    id="cct-colocado-fecha"
                                    className={styles.control}
                                    type="datetime-local"
                                    required
                                    value={v_formulario.fecha}
                                    max={fn_obtenerCctCivilAhora()}
                                    onChange={(e) =>
                                        fn_asignarFormulario((f) => ({
                                            ...f,
                                            fecha: e.target.value,
                                        }))
                                    }
                                    disabled={v_estaOcupado}
                                />
                            </div>
                            <div>
                                <label htmlFor="cct-new-note">Observaciones</label>
                                <textarea
                                    id="cct-new-note"
                                    className={styles.control}
                                    value={v_formulario.observaciones}
                                    maxLength={300}
                                    disabled={v_estaOcupado}
                                    onChange={(e) =>
                                        fn_asignarFormulario((f) => ({
                                            ...f,
                                            observaciones: e.target.value,
                                        }))
                                    }
                                />
                            </div>
                        </div>
                        <label className={local.check}>
                            <input
                                type="checkbox"
                                checked={v_esAceptado}
                                required
                                disabled={v_estaOcupado}
                                onChange={(e) => fn_asignarEsAceptado(e.target.checked)}
                            />
                            Revisé el vehículo y los datos de colocación del aviso.
                        </label>
                        <Boton type="submit" state={v_estaOcupado || !v_esAceptado ? "disabled" : "default"}>
                            {v_estaOcupado ? "Registrando…" : "Registrar aviso revisado"}
                        </Boton>
                    </form>
                )}
                {v_error && (
                    <p className={styles.error} role="alert">
                        {v_error} Conservamos los datos para reintentar.
                    </p>
                )}
                {v_mensaje && (
                    <p className={local.success} role="status">
                        {v_mensaje}
                    </p>
                )}
            </section>
        </VentanaEmergente>
    );
}
function AccionCepo({
    detail,
    action,
    admin,
    onDone,
}: {
    detail: CepoCct;
    action: string;
    admin: boolean;
    onDone: (message: string) => void;
}) {
    const [v_valores, fn_asignarValoresDirecto] = useState<Record<string, string>>({
            origen: "",
            boleta: "",
            tipoAgente: "",
            agente: "",
            fecha: fn_obtenerCctCivilAhora(),
            observaciones: "",
        }),
        [v_esAceptado, fn_asignarEsAceptado] = useState(false),
        [v_estaOcupado, fn_asignarEstaOcupado] = useState(false),
        [v_error, fn_asignarError] = useState("");
    function fn_asignarValores(value: React.SetStateAction<Record<string, string>>) {
        fn_asignarValoresDirecto(value);
        fn_asignarEsAceptado(false);
    }
    const v_enCurso = useRef(false),
        v_activo = useRef(true);
    useEffect(() => {
        v_activo.current = true;
        return () => {
            v_activo.current = false;
        };
    }, []);
    const v_etiqueta =
        action === "PAGO"
            ? "Registrar pago"
            : action === "LIBERAR"
              ? "Registrar liberación"
              : action === "DANIO"
                ? "Registrar daño"
                : "Registrar robo";
    async function fn_enviar(e: React.FormEvent) {
        e.preventDefault();
        if (v_enCurso.current || !v_esAceptado) return;
        v_enCurso.current = true;
        fn_asignarEstaOcupado(true);
        fn_asignarError("");
        const v_datos =
            action === "PAGO"
                ? { origen: v_valores.origen, boleta: v_valores.boleta }
                : action === "LIBERAR"
                  ? {
                        tipoAgente: v_valores.tipoAgente,
                        agente: v_valores.agente,
                        fecha: v_valores.fecha,
                        observaciones: v_valores.observaciones,
                    }
                  : { observaciones: v_valores.observaciones };
        try {
            const v_resultado = await fn_ejecutarComandoPlataforma<{
                remision: { serie: string; numero: string } | null;
            }>(
                "/cct/cepos/" + detail.datos.AVISO + "/" + action.toLowerCase(),
                "POST",
                { version: detail.version, data: v_datos },
                admin,
                v_etiqueta,
            );
            if (v_activo.current)
                onDone(
                    v_etiqueta +
                        ": operación registrada." +
                        (v_resultado.remision
                            ? " Remisión generada " +
                              v_resultado.remision.serie +
                              "-" +
                              v_resultado.remision.numero +
                              "."
                            : ""),
                );
        } catch (e) {
            if (v_activo.current) fn_asignarError(fn_obtenerErrorCct(e));
        } finally {
            v_enCurso.current = false;
            if (v_activo.current) fn_asignarEstaOcupado(false);
        }
    }
    return (
        <section className={local.review} aria-label={v_etiqueta}>
            <h3>{v_etiqueta}</h3>
            {["DANIO", "ROBO"].includes(action) && (
                <p>
                    Se registrará el incidente y una remisión de Q{" "}
                    {detail.tarifas?.[action as "DANIO" | "ROBO"]} conforme a la regla {detail.tarifas?.regla}
                    .
                </p>
            )}
            <form onSubmit={fn_enviar}>
                <div className={local.form}>
                    {action === "PAGO" ? (
                        <>
                            <div>
                                <label htmlFor="cct-payment-origin">Origen de pago *</label>
                                <select
                                    id="cct-payment-origin"
                                    className={styles.control}
                                    required
                                    value={v_valores.origen}
                                    disabled={v_estaOcupado}
                                    onChange={(e) =>
                                        fn_asignarValores((v) => ({
                                            ...v,
                                            origen: e.target.value,
                                        }))
                                    }
                                >
                                    <option value="">Selecciona el origen</option>
                                    {NOMBRES_ORIGEN.map((label, i) => (
                                        <option key={i} value={i + 1}>
                                            {i + 1} · {label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="cct-payment-receipt">Número de boleta de pago *</label>
                                <input
                                    id="cct-payment-receipt"
                                    className={styles.control}
                                    required
                                    maxLength={18}
                                    value={v_valores.boleta}
                                    disabled={v_estaOcupado}
                                    inputMode="numeric"
                                    onChange={(e) =>
                                        fn_asignarValores((v) => ({
                                            ...v,
                                            boleta: e.target.value,
                                        }))
                                    }
                                />
                            </div>
                        </>
                    ) : action === "LIBERAR" ? (
                        <>
                            <SelectorCct
                                kind="agentes"
                                label="Tipo de agente que libera"
                                value={v_valores.tipoAgente}
                                onChange={(v) => fn_asignarValores((p) => ({ ...p, tipoAgente: v }))}
                                disabled={v_estaOcupado}
                            />
                            <div>
                                <label htmlFor="cct-release-agent">Chapa del agente que libera *</label>
                                <input
                                    id="cct-release-agent"
                                    className={styles.control}
                                    required
                                    maxLength={18}
                                    value={v_valores.agente}
                                    disabled={v_estaOcupado}
                                    onChange={(e) =>
                                        fn_asignarValores((v) => ({
                                            ...v,
                                            agente: e.target.value,
                                        }))
                                    }
                                />
                            </div>
                            <div>
                                <label htmlFor="cct-release-date">Fecha y hora de liberación *</label>
                                <input
                                    id="cct-release-date"
                                    className={styles.control}
                                    required
                                    type="datetime-local"
                                    value={v_valores.fecha}
                                    min={detail.datos.FECHA || undefined}
                                    max={fn_obtenerCctCivilAhora()}
                                    disabled={v_estaOcupado}
                                    onChange={(e) =>
                                        fn_asignarValores((v) => ({
                                            ...v,
                                            fecha: e.target.value,
                                        }))
                                    }
                                />
                            </div>
                        </>
                    ) : null}
                    {action !== "PAGO" && (
                        <div>
                            <label htmlFor="cct-action-note">
                                Observaciones{action === "LIBERAR" ? "" : " *"}
                            </label>
                            <textarea
                                id="cct-action-note"
                                className={styles.control}
                                value={v_valores.observaciones}
                                required={action !== "LIBERAR"}
                                maxLength={action === "LIBERAR" ? 300 : 250}
                                disabled={v_estaOcupado}
                                onChange={(e) =>
                                    fn_asignarValores((v) => ({
                                        ...v,
                                        observaciones: e.target.value,
                                    }))
                                }
                            />
                        </div>
                    )}
                </div>
                <label className={local.check}>
                    <input
                        type="checkbox"
                        required
                        checked={v_esAceptado}
                        onChange={(e) => fn_asignarEsAceptado(e.target.checked)}
                        disabled={v_estaOcupado}
                    />
                    Revisé el aviso y los datos de esta operación.
                </label>
                <Boton type="submit" state={v_estaOcupado || !v_esAceptado ? "disabled" : "default"}>
                    {v_estaOcupado ? "Registrando…" : v_etiqueta}
                </Boton>
            </form>
            {v_error && (
                <p className={styles.error} role="alert">
                    {v_error} Conservamos los datos. Consulta el estado del aviso antes de cambiar la
                    solicitud.
                </p>
            )}
        </section>
    );
}
export function CeposCct({ bootstrap }: { bootstrap: ArranqueCct }) {
    const { data: v_entorno } = usePlataforma(),
        v_esAdministrador = Boolean(v_entorno?.actor.admin);
    const [v_modo, fn_asignarModo] = useState("placa"),
        [v_campos, fn_asignarCampos] = useState({
            aviso: "",
            cepoFisico: "",
            tipoPlaca: "P",
            placa: "",
        }),
        [v_resultado, fn_asignarResultado] = useState<PaginaCct | null>(null),
        [v_aplicado, fn_asignarAplicado] = useState<Record<string, string> | null>(null),
        [v_detalle, fn_asignarDetalle] = useState<CepoCct | null>(null),
        [v_idDetalle, fn_asignarIdDetalle] = useState(""),
        [v_esCreacion, fn_asignarEsCreacion] = useState(false),
        [v_accion, fn_asignarAccion] = useState(""),
        [v_estaOcupado, fn_asignarEstaOcupado] = useState(false),
        [v_error, fn_asignarError] = useState(""),
        [v_mensaje, fn_asignarMensaje] = useState("");
    const v_solicitud = useRef<AbortController | null>(null),
        v_solicitudDetalle = useRef<AbortController | null>(null);
    useEffect(
        () => () => {
            v_solicitud.current?.abort();
            v_solicitudDetalle.current?.abort();
        },
        [],
    );
    function fn_obtenerConsulta(): Record<string, string> {
        return v_modo === "aviso"
            ? { aviso: v_campos.aviso }
            : v_modo === "cepoFisico"
              ? { cepoFisico: v_campos.cepoFisico }
              : { tipoPlaca: v_campos.tipoPlaca, placa: v_campos.placa };
    }
    async function fn_buscar(q: Record<string, string> = fn_obtenerConsulta(), offset = 0) {
        v_solicitud.current?.abort();
        const v_ctl = new AbortController();
        v_solicitud.current = v_ctl;
        fn_asignarEstaOcupado(true);
        fn_asignarError("");
        try {
            const v_p = await fn_consultarPlataforma<PaginaCct>(
                "/cct/cepos?" + fn_obtenerConsultaCct({ ...q, offset: String(offset) }),
                { signal: v_ctl.signal },
            );
            if (v_ctl.signal.aborted) return;
            fn_asignarResultado(v_p);
            fn_asignarAplicado(q);
            fn_asignarDetalle(null);
            fn_asignarIdDetalle("");
            fn_asignarAccion("");
        } catch (e) {
            if (!v_ctl.signal.aborted) fn_asignarError(fn_obtenerErrorCct(e));
        } finally {
            if (!v_ctl.signal.aborted) fn_asignarEstaOcupado(false);
        }
    }
    async function fn_abrir(id: string) {
        v_solicitudDetalle.current?.abort();
        const v_ctl = new AbortController();
        v_solicitudDetalle.current = v_ctl;
        fn_asignarIdDetalle(id);
        fn_asignarDetalle(null);
        fn_asignarEstaOcupado(true);
        fn_asignarError("");
        fn_asignarAccion("");
        try {
            const v_d = await fn_consultarPlataforma<CepoCct>("/cct/cepos/" + encodeURIComponent(id), {
                signal: v_ctl.signal,
            });
            if (!v_ctl.signal.aborted) fn_asignarDetalle(v_d);
        } catch (e) {
            if (!v_ctl.signal.aborted) fn_asignarError(fn_obtenerErrorCct(e));
        } finally {
            if (!v_ctl.signal.aborted) fn_asignarEstaOcupado(false);
        }
    }
    const v_etiquetas: Record<string, string> = {
        PAGO: "Registrar pago",
        LIBERAR: "Liberar cepo",
        DANIO: "Registrar daño",
        ROBO: "Registrar robo",
    };
    return (
        <>
            {v_esCreacion && (
                <CrearCepo
                    admin={v_esAdministrador}
                    onCancel={() => fn_asignarEsCreacion(false)}
                    onDone={(id) => {
                        fn_asignarEsCreacion(false);
                        fn_asignarMensaje("Aviso " + id + " registrado.");
                        void fn_abrir(id);
                    }}
                />
            )}
            <section className={styles.card} aria-label="Gestión de cepos">
                <div className={styles.toolbar}>
                    <div>
                        <h2>Cepos</h2>
                        <p className={local.hint}>
                            Busca una colocación para revisar su ficha, registrar una actuación o corregir sus
                            datos.
                        </p>
                    </div>
                    <Boton
                        state={bootstrap.disponibilidad.crear.habilitado ? "default" : "disabled"}
                        onClick={() => {
                            fn_asignarEsCreacion(true);
                            fn_asignarMensaje("");
                        }}
                        aria-describedby="cct-ingreso-disponibilidad"
                    >
                        Registrar nuevo cepo
                    </Boton>
                </div>
                <div id="cct-ingreso-disponibilidad">
                    {!bootstrap.disponibilidad.crear.habilitado && (
                        <details className={local.availability}>
                            <summary>Registro pendiente de habilitación · Ver requisitos</summary>
                            <ul className={local.readiness} aria-label="Disponibilidad del registro de cepos">
                                {[
                                    [bootstrap.acciones.crear, "Permiso para registrar cepos"],
                                    [bootstrap.operador, "Operador vinculado a tu cuenta"],
                                    [bootstrap.escrituras, "Registro de operaciones habilitado"],
                                    [bootstrap.numeracionLista, "Corte al nuevo CCT confirmado"],
                                ].map(([ready, label]) => (
                                    <li key={String(label)}>
                                        {ready ? "✓" : "Pendiente:"} {label}
                                    </li>
                                ))}
                            </ul>
                        </details>
                    )}
                </div>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        void fn_buscar();
                    }}
                >
                    <div className={local.form}>
                        <div>
                            <label htmlFor="cct-cepo-search">Buscar por</label>
                            <select
                                id="cct-cepo-search"
                                className={styles.control}
                                value={v_modo}
                                onChange={(e) => fn_asignarModo(e.target.value)}
                            >
                                <option value="aviso">Número de aviso</option>
                                <option value="placa">Placa</option>
                                <option value="cepoFisico">Cepo físico</option>
                            </select>
                        </div>
                        {(v_modo === "aviso"
                            ? [["aviso", "Número de aviso"]]
                            : v_modo === "cepoFisico"
                              ? [["cepoFisico", "Número de cepo físico"]]
                              : [
                                    ["tipoPlaca", "Tipo de placa"],
                                    ["placa", "Placa"],
                                ]
                        ).map(([key, label]) => (
                            <div key={key}>
                                <label htmlFor={"cct-cepo-" + key}>{label} *</label>
                                <input
                                    id={"cct-cepo-" + key}
                                    className={styles.control}
                                    value={v_campos[key as keyof typeof v_campos]}
                                    required
                                    maxLength={key === "tipoPlaca" ? 3 : 20}
                                    onChange={(e) =>
                                        fn_asignarCampos((f) => ({
                                            ...f,
                                            [key]: e.target.value.toUpperCase(),
                                        }))
                                    }
                                />
                            </div>
                        ))}
                    </div>
                    <Boton type="submit" state={v_estaOcupado ? "disabled" : "default"}>
                        Consultar cepos
                    </Boton>
                </form>
            </section>
            {v_mensaje && (
                <p className={local.success} role="status">
                    {v_mensaje}
                </p>
            )}
            {v_error && (
                <p className={styles.error} role="alert">
                    {v_error}
                    {v_idDetalle && (
                        <Boton variant="outlined" onClick={() => void fn_abrir(v_idDetalle)}>
                            Actualizar ficha
                        </Boton>
                    )}
                </p>
            )}
            {v_resultado && (
                <section className={styles.card}>
                    <TablaCct
                        label="Avisos de cepo encontrados"
                        items={v_resultado.items}
                        onSelect={(r) => void fn_abrir(r.AVISO!)}
                    />
                    <PaginadorCct
                        data={v_resultado}
                        disabled={v_estaOcupado}
                        onPage={(offset) => void fn_buscar(v_aplicado!, offset)}
                    />
                </section>
            )}
            {v_detalle && (
                <section className={styles.card} aria-label="Ficha de cepo">
                    <div className={styles.toolbar}>
                        <h2>
                            Aviso {v_detalle.datos.AVISO} ·{" "}
                            {ESTADOS_CCT[v_detalle.datos.ESTATUS || ""] || v_detalle.datos.ESTATUS}
                        </h2>
                        <Boton
                            variant="outlined"
                            state={v_estaOcupado ? "disabled" : "default"}
                            onClick={() => void fn_abrir(v_detalle.datos.AVISO!)}
                        >
                            Actualizar ficha
                        </Boton>
                    </div>
                    <DatosCct row={v_detalle.datos} />
                    <h3>Vehículo</h3>
                    {v_detalle.vehiculo ? (
                        <DatosCct row={v_detalle.vehiculo} />
                    ) : (
                        <p className={styles.error}>
                            La referencia de vehículo requiere revisión. El aviso conserva su historial.
                        </p>
                    )}
                    <div className={local.buttons}>
                        {v_detalle.datos.ESTATUS === "C" &&
                            !v_detalle.datos.BOLETA &&
                            bootstrap.acciones.editar && (
                                <Boton
                                    variant="outlined"
                                    state={
                                        bootstrap.disponibilidad.editar?.habilitado ? "default" : "disabled"
                                    }
                                    onClick={() => fn_asignarAccion("EDITAR")}
                                >
                                    Editar colocación
                                </Boton>
                            )}
                        {Object.entries(v_etiquetas)
                            .filter(([key]) =>
                                key === "LIBERAR"
                                    ? v_detalle.datos.ESTATUS === "P"
                                    : v_detalle.datos.ESTATUS === "C",
                            )
                            .map(([key, label]) => {
                                const v_capacidad =
                                        key === "PAGO"
                                            ? "pago"
                                            : key === "LIBERAR"
                                              ? "liberar"
                                              : "incidencia",
                                    v_permitido = bootstrap.disponibilidad[v_capacidad];
                                return bootstrap.acciones[v_capacidad] ? (
                                    <div key={key}>
                                        {v_capacidad === "incidencia" && v_detalle.vehiculoPendiente ? (
                                            <p className={local.hint}>
                                                Para generar la multa debe revisarse primero la referencia del
                                                vehículo.
                                            </p>
                                        ) : v_permitido.habilitado ? (
                                            <Boton
                                                variant="outlined"
                                                onClick={() => {
                                                    fn_asignarAccion(key);
                                                    fn_asignarMensaje("");
                                                }}
                                            >
                                                {label}
                                            </Boton>
                                        ) : (
                                            <p className={local.hint}>
                                                {label}: {v_permitido.motivo}
                                            </p>
                                        )}
                                    </div>
                                ) : null;
                            })}
                    </div>
                    {v_accion === "EDITAR" ? (
                        <CepoEdicionCct
                            key={v_detalle.version}
                            detail={v_detalle}
                            admin={v_esAdministrador}
                            onCancel={() => fn_asignarAccion("")}
                            onDone={() => {
                                fn_asignarMensaje("Colocación actualizada.");
                                fn_asignarAccion("");
                                void fn_abrir(v_detalle.datos.AVISO!);
                            }}
                        />
                    ) : (
                        v_accion && (
                            <AccionCepo
                                key={v_detalle.datos.AVISO + v_accion + v_detalle.version}
                                detail={v_detalle}
                                action={v_accion}
                                admin={v_esAdministrador}
                                onDone={(msg) => {
                                    fn_asignarMensaje(msg);
                                    fn_asignarAccion("");
                                    void fn_abrir(v_detalle.datos.AVISO!);
                                }}
                            />
                        )
                    )}
                </section>
            )}
        </>
    );
}
