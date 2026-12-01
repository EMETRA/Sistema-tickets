"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { MENSAJES } from "@/compartido/plataforma/formularios";
import { fn_obtenerClienteSolicitudGraphql } from "@/compartido/api/graphql/cliente";
import { PlantillaAcceso } from "@/components/templates/PlantillaAcceso/PlantillaAcceso";
import { CampoFormulario } from "@/components/molecules/CampoFormulario";
import { Entrada } from "@/components/atoms/Entrada";
import { Boton } from "@/components/atoms/Boton";
import styles from "./InicioSesion.module.scss";

const SOLICITAR = `mutation SolicitarActivacionEmpleado($input: SolicitarActivacionEmpleadoInput!) {
    solicitarActivacionEmpleado(input: $input) { tokenActivacion venceEnSegundos reenviarEnSegundos }
}`;
const CONFIRMAR = `mutation ConfirmarActivacionEmpleado($input: ConfirmarActivacionEmpleadoInput!) {
    confirmarActivacionEmpleado(input: $input)
}`;

// Reglas que se muestran en pantalla: código de 6 dígitos y contraseña de 10 a 72 caracteres.
const ESQUEMA_ACTIVACION = z
    .object({
        otp: z.string().regex(/^\d{6}$/, "Escribe los 6 dígitos del código que recibiste."),
        clave: z
            .string()
            .min(10, "La contraseña necesita al menos 10 caracteres.")
            .max(72, "La contraseña admite hasta 72 caracteres."),
        confirmacion: z.string().min(1, MENSAJES.requerido("Confirma la contraseña")),
    })
    .refine((v) => v.clave === v.confirmacion, {
        path: ["confirmacion"],
        message: "Las contraseñas deben coincidir.",
    });
type ValoresActivacion = z.infer<typeof ESQUEMA_ACTIVACION>;

export function ActivarCuenta({
    correo,
    claveTemporal,
    salir,
}: {
    correo: string;
    claveTemporal: string;
    salir: (completado: boolean) => void;
}) {
    const [v_token, fn_asignarToken] = useState("");
    const {
        register: fn_registrar,
        handleSubmit: fn_manejarEnvio,
        resetField: fn_restablecerCampo,
        formState: { errors: v_errores },
    } = useForm<ValoresActivacion>({
        resolver: zodResolver(ESQUEMA_ACTIVACION),
        defaultValues: { otp: "", clave: "", confirmacion: "" },
    });
    const [v_error, fn_asignarError] = useState("");
    const [v_esOcupado, fn_asignarEsOcupado] = useState(false);
    const [v_espera, fn_asignarEspera] = useState(0);
    const v_enCurso = useRef(false);

    useEffect(() => {
        if (!v_espera) return;
        const v_temporizador = setTimeout(
            () => fn_asignarEspera((segundos) => Math.max(0, segundos - 1)),
            1000,
        );
        return () => clearTimeout(v_temporizador);
    }, [v_espera]);

    async function fn_ejecutar(accion: () => Promise<void>) {
        if (v_enCurso.current) return;
        v_enCurso.current = true;
        fn_asignarError("");
        fn_asignarEsOcupado(true);
        try {
            await accion();
        } catch (e) {
            fn_asignarError(e instanceof Error ? e.message : "Intenta nuevamente.");
        } finally {
            v_enCurso.current = false;
            fn_asignarEsOcupado(false);
        }
    }

    function fn_solicitar() {
        if (v_espera) return;
        void fn_ejecutar(async () => {
            const v_datos = await fn_obtenerClienteSolicitudGraphql<{
                solicitarActivacionEmpleado: { tokenActivacion: string; reenviarEnSegundos: number };
            }>(SOLICITAR, { variables: { input: { correo: correo.trim().toLowerCase(), claveTemporal } } });
            fn_asignarToken(v_datos.solicitarActivacionEmpleado.tokenActivacion);
            fn_asignarEspera(v_datos.solicitarActivacionEmpleado.reenviarEnSegundos);
            fn_restablecerCampo("otp");
        });
    }

    const fn_confirmar = fn_manejarEnvio(({ otp, clave }) => {
        void fn_ejecutar(async () => {
            const v_datos = await fn_obtenerClienteSolicitudGraphql<{ confirmarActivacionEmpleado: boolean }>(
                CONFIRMAR,
                {
                    variables: { input: { tokenActivacion: v_token, otp, clave } },
                },
            );
            if (!v_datos.confirmarActivacionEmpleado) throw new Error("No se confirmó la activación.");
            salir(true);
        });
    });

    return (
        <PlantillaAcceso>
            <div className={styles.formContainer}>
                <form onSubmit={fn_confirmar} noValidate className={styles.activationForm}>
                    <header className={styles.headerContainer}>
                        <h2>Activa tu cuenta</h2>
                        <p className={styles.headerText}>
                            Confirma el correo <strong>{correo}</strong> y crea una contraseña nueva.
                        </p>
                    </header>
                    {v_token && (
                        <div className={styles.formFieldsContainer}>
                            <CampoFormulario
                                label="Código de seis dígitos"
                                htmlFor="activacion-codigo"
                                required
                                error={v_errores.otp?.message}
                            >
                                <Entrada
                                    id="activacion-codigo"
                                    autoComplete="one-time-code"
                                    inputMode="numeric"
                                    maxLength={6}
                                    {...fn_registrar("otp", {
                                        setValueAs: (v) => String(v).replace(/[^0-9]/g, ""),
                                    })}
                                    readOnly={v_esOcupado}
                                    aria-invalid={!!v_errores.otp}
                                />
                            </CampoFormulario>
                            <CampoFormulario
                                label="Nueva contraseña"
                                htmlFor="activacion-clave"
                                required
                                error={v_errores.clave?.message}
                            >
                                <Entrada
                                    id="activacion-clave"
                                    type="password"
                                    autoComplete="new-password"
                                    maxLength={72}
                                    {...fn_registrar("clave")}
                                    readOnly={v_esOcupado}
                                    aria-invalid={!!v_errores.clave}
                                />
                            </CampoFormulario>
                            <CampoFormulario
                                label="Confirma la contraseña"
                                htmlFor="activacion-confirmar"
                                required
                                error={v_errores.confirmacion?.message}
                            >
                                <Entrada
                                    id="activacion-confirmar"
                                    type="password"
                                    autoComplete="new-password"
                                    maxLength={72}
                                    {...fn_registrar("confirmacion")}
                                    readOnly={v_esOcupado}
                                    aria-invalid={!!v_errores.confirmacion}
                                />
                            </CampoFormulario>
                            <p className={styles.headerText}>
                                El código vence en 10 minutos. Usa al menos 10 caracteres.
                            </p>
                        </div>
                    )}
                    {v_error && (
                        <p role="alert" className={styles.errorText}>
                            {v_error}
                        </p>
                    )}
                    <div className={styles.activationActions}>
                        {v_token && (
                            <Boton type="submit" state={v_esOcupado ? "disabled" : "default"}>
                                Activar cuenta
                            </Boton>
                        )}
                        <Boton
                            type="button"
                            variant={v_token ? "outlined" : "contained"}
                            onClick={fn_solicitar}
                            state={v_esOcupado || v_espera > 0 ? "disabled" : "default"}
                        >
                            {v_espera
                                ? `Reenviar en ${v_espera} s`
                                : v_token
                                  ? "Reenviar código"
                                  : "Enviar código"}
                        </Boton>
                        <Boton
                            type="button"
                            variant="text"
                            state={v_esOcupado ? "disabled" : "default"}
                            onClick={() => salir(false)}
                        >
                            Volver
                        </Boton>
                    </div>
                </form>
            </div>
        </PlantillaAcceso>
    );
}
