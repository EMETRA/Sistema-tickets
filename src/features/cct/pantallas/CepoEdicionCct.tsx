"use client";
import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { VentanaEmergente } from "@/components/atoms/VentanaEmergente";
import { Boton } from "@/components/atoms/Boton";
import { fn_ejecutarComandoPlataforma } from "@/compartido/plataforma/cliente";
import {
    fn_obtenerCctCivilAhora,
    ESQUEMA_EDICION_CCT,
    type CepoCct,
    type ValoresEdicionCct,
} from "@/features/cct/servicios/cct";
import { SelectorCct, fn_obtenerErrorCct } from "./PartesCct";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import local from "./EspacioCct.module.scss";
export function CepoEdicionCct({
    detail,
    admin,
    onDone,
    onCancel,
}: {
    detail: CepoCct;
    admin: boolean;
    onDone: () => void;
    onCancel: () => void;
}) {
    const v_d = detail.datos;
    const {
        register: fn_registrar,
        handleSubmit: fn_manejarEnvio,
        setValue: fn_asignarValor,
        control: v_control,
        formState: v_estadoFormulario,
    } = useForm<ValoresEdicionCct>({
        resolver: zodResolver(ESQUEMA_EDICION_CCT),
        defaultValues: {
            crucero: v_d.CRUCERO || "",
            tipoAgente: v_d.TIPO_AGENTE || "",
            agente: v_d.AGENTE || "",
            delegacion: v_d.DELEGACION || "",
            motivo: v_d.MOTIVO || "",
            cepoFisico: v_d.CEPO_FISICO || "",
            fecha: v_d.FECHA || "",
            observaciones: v_d.OBSERVACIONES || "",
        },
    });
    const v_errores = v_estadoFormulario.errors;
    const v_selectores = useWatch({
        control: v_control,
        name: ["crucero", "motivo", "delegacion", "tipoAgente"],
    });
    const [v_estaOcupado, fn_asignarEstaOcupado] = useState(false),
        [v_esAceptado, fn_asignarEsAceptado] = useState(false),
        [v_error, fn_asignarError] = useState("");
    const v_activo = useRef(true),
        v_enCurso = useRef(false);
    useEffect(() => {
        v_activo.current = true;
        return () => {
            v_activo.current = false;
        };
    }, []);
    // Cualquier cambio pide volver a confirmar la revisión.
    const v_cambiado = { onChange: () => fn_asignarEsAceptado(false) };
    const fn_enviar = fn_manejarEnvio(async (form) => {
        if (!v_esAceptado || v_enCurso.current) return;
        v_enCurso.current = true;
        fn_asignarEstaOcupado(true);
        fn_asignarError("");
        try {
            await fn_ejecutarComandoPlataforma(
                "/cct/cepos/" + v_d.AVISO + "/editar",
                "POST",
                { version: detail.version, data: form },
                admin,
                "Editar colocación del aviso " + v_d.AVISO,
            );
            if (v_activo.current) onDone();
        } catch (e) {
            if (v_activo.current) fn_asignarError(fn_obtenerErrorCct(e));
        } finally {
            v_enCurso.current = false;
            if (v_activo.current) fn_asignarEstaOcupado(false);
        }
    });
    const fn_fallar = (id: string, message?: string) =>
        message ? (
            <p role="alert" id={id + "-error"} className={styles.error}>
                {message}
            </p>
        ) : null;
    return (
        <VentanaEmergente
            isOpen
            onClose={() => {
                if (!v_enCurso.current) onCancel();
            }}
            ariaLabel="Editar colocación"
            className={local.formDialog}
        >
            <section className={local.dialogBody} aria-label="Editar colocación">
                <div className={styles.toolbar}>
                    <h3>Editar colocación · Aviso {v_d.AVISO}</h3>
                    <Boton
                        variant="outlined"
                        onClick={onCancel}
                        state={v_estaOcupado ? "disabled" : "default"}
                    >
                        Cancelar edición
                    </Boton>
                </div>
                <p className={local.hint}>
                    Revisa lugar, motivo, agente y fecha. Se conserva el número del aviso y su vehículo. La
                    edición queda registrada en la auditoría.
                </p>
                <form onSubmit={fn_enviar} noValidate>
                    <div className={local.form}>
                        {(
                            [
                                ["crucero", "cruceros", "Crucero"],
                                ["motivo", "motivos", "Motivo"],
                                ["delegacion", "delegaciones", "Delegación"],
                                ["tipoAgente", "agentes", "Tipo de agente"],
                            ] as const
                        ).map(([key, kind, label], i) => (
                            <div key={key}>
                                <SelectorCct
                                    kind={kind}
                                    label={label}
                                    value={v_selectores[i]}
                                    onChange={(v) => {
                                        fn_asignarValor(key, v, {
                                            shouldValidate: v_estadoFormulario.isSubmitted,
                                        });
                                        fn_asignarEsAceptado(false);
                                    }}
                                    disabled={v_estaOcupado}
                                />
                                {fn_fallar("cct-edit-" + key, v_errores[key]?.message)}
                            </div>
                        ))}
                        <div>
                            <label htmlFor="cct-edit-agent">Chapa del agente *</label>
                            <input
                                id="cct-edit-agent"
                                className={styles.control}
                                inputMode="numeric"
                                {...fn_registrar("agente", v_cambiado)}
                                aria-invalid={!!v_errores.agente}
                                aria-describedby={v_errores.agente ? "cct-edit-agent-error" : undefined}
                                readOnly={v_estaOcupado}
                            />
                            {fn_fallar("cct-edit-agent", v_errores.agente?.message)}
                        </div>
                        <div>
                            <label htmlFor="cct-edit-physical">Número de cepo físico *</label>
                            <input
                                id="cct-edit-physical"
                                className={styles.control}
                                inputMode="numeric"
                                {...fn_registrar("cepoFisico", v_cambiado)}
                                aria-invalid={!!v_errores.cepoFisico}
                                aria-describedby={
                                    v_errores.cepoFisico ? "cct-edit-physical-error" : undefined
                                }
                                readOnly={v_estaOcupado}
                            />
                            {fn_fallar("cct-edit-physical", v_errores.cepoFisico?.message)}
                        </div>
                        <div>
                            <label htmlFor="cct-edit-date">Fecha de colocación *</label>
                            <input
                                id="cct-edit-date"
                                className={styles.control}
                                type="datetime-local"
                                max={fn_obtenerCctCivilAhora()}
                                {...fn_registrar("fecha", v_cambiado)}
                                aria-invalid={!!v_errores.fecha}
                                aria-describedby={v_errores.fecha ? "cct-edit-date-error" : undefined}
                                readOnly={v_estaOcupado}
                            />
                            {fn_fallar("cct-edit-date", v_errores.fecha?.message)}
                        </div>
                        <div>
                            <label htmlFor="cct-edit-note">Observaciones</label>
                            <textarea
                                id="cct-edit-note"
                                className={styles.control}
                                maxLength={300}
                                {...fn_registrar("observaciones", v_cambiado)}
                                aria-invalid={!!v_errores.observaciones}
                                aria-describedby={v_errores.observaciones ? "cct-edit-note-error" : undefined}
                                readOnly={v_estaOcupado}
                            />
                            {fn_fallar("cct-edit-note", v_errores.observaciones?.message)}
                        </div>
                    </div>
                    <label className={local.check}>
                        <input
                            type="checkbox"
                            checked={v_esAceptado}
                            onChange={(e) => fn_asignarEsAceptado(e.target.checked)}
                            required
                            disabled={v_estaOcupado}
                        />
                        Revisé los datos de colocación.
                    </label>
                    <Boton type="submit" state={v_estaOcupado || !v_esAceptado ? "disabled" : "default"}>
                        {v_estaOcupado ? "Guardando…" : "Guardar cambios de colocación"}
                    </Boton>
                </form>
                {v_error && (
                    <p role="alert" className={styles.error}>
                        {v_error} Conservamos los datos; actualiza la ficha antes de cambiar la solicitud.
                    </p>
                )}
            </section>
        </VentanaEmergente>
    );
}
