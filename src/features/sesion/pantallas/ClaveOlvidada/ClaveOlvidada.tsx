"use client";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
    CODIGO_RECUPERACION,
    CORREO_RECUPERACION,
    CLAVE_RECUPERACION,
} from "@/compartido/autenticacion/reglasRecuperacion";
import Link from "next/link";
import { PlantillaAcceso } from "@/components/templates/PlantillaAcceso/PlantillaAcceso";
import { CampoFormulario } from "@/components/molecules/CampoFormulario";
import { Entrada } from "@/components/atoms/Entrada";
import { Boton } from "@/components/atoms/Boton";
import styles from "./ClaveOlvidada.module.scss";

const ESQUEMA_CODIGO = z
    .object({
        otp: CODIGO_RECUPERACION,
        password: CLAVE_RECUPERACION,
        repeatPassword: z.string().min(1, "Repite la contraseña nueva."),
    })
    .refine((v) => v.password === v.repeatPassword, {
        path: ["repeatPassword"],
        message: "Las contraseñas no coinciden.",
    });
type ValoresCodigo = z.infer<typeof ESQUEMA_CODIGO>;

export default function ClaveOlvidada() {
    // Un formulario por paso; las reglas son las mismas que valida el servidor.
    const v_formularioCorreo = useForm<{ email: string }>({
        resolver: zodResolver(z.object({ email: CORREO_RECUPERACION })),
        defaultValues: { email: "" },
    });
    const v_formularioCodigo = useForm<ValoresCodigo>({
        resolver: zodResolver(ESQUEMA_CODIGO),
        defaultValues: { otp: "", password: "", repeatPassword: "" },
    });
    const [v_paso, fn_asignarPaso] = useState<"email" | "code" | "done">("email");
    const [v_estaOcupado, fn_asignarEstaOcupado] = useState(false);
    const [v_error, fn_asignarError] = useState("");
    const [v_mensaje, fn_asignarMensaje] = useState("");
    const v_enviando = useRef(false);
    const fn_enviarSolicitud = async (body: object) => {
        if (v_enviando.current) return;
        fn_asignarError("");
        v_enviando.current = true;
        fn_asignarEstaOcupado(true);
        try {
            const v_respuesta = await fetch("/api/auth/recovery", {
                method: v_paso === "email" ? "POST" : "PUT",
                headers: { "Content-Type": "application/json" },
                signal: AbortSignal.timeout(20000),
                body: JSON.stringify(body),
            });
            const v_datos = (await v_respuesta.json()) as { message?: string };
            if (!v_respuesta.ok) throw new Error(v_datos.message || "No se pudo completar la recuperación.");
            fn_asignarMensaje(v_datos.message || "Solicitud procesada.");
            fn_asignarPaso(v_paso === "email" ? "code" : "done");
            v_formularioCodigo.reset({ otp: "", password: "", repeatPassword: "" });
        } catch (error) {
            fn_asignarError(error instanceof Error ? error.message : "No se pudo completar la recuperación.");
        } finally {
            v_enviando.current = false;
            fn_asignarEstaOcupado(false);
        }
    };
    const fn_enviar =
        v_paso === "email"
            ? v_formularioCorreo.handleSubmit(({ email }) => fn_enviarSolicitud({ correo: email.trim() }))
            : v_formularioCodigo.handleSubmit(({ otp, password }) =>
                  fn_enviarSolicitud({ OTP: otp, clave: password }),
              );
    return (
        <PlantillaAcceso>
            <div className={styles.header}>
                <span>Acceso institucional</span>
                <h2>{v_paso === "done" ? "Acceso recuperado" : "Recuperar contraseña"}</h2>
                <p>
                    {v_paso === "email"
                        ? "Solicita un código para restablecer tu acceso con tu correo institucional."
                        : v_paso === "code"
                          ? "Escribe el código recibido y una nueva contraseña."
                          : "Regresa al inicio de sesión para ingresar con tu nueva contraseña."}
                </p>
            </div>
            {v_mensaje && (
                <p className={styles.message} role="status">
                    {v_mensaje}
                </p>
            )}
            {v_paso !== "done" && (
                <form onSubmit={fn_enviar} noValidate className={styles.form}>
                    {v_paso === "email" ? (
                        <CampoFormulario
                            label="Correo institucional"
                            htmlFor="recovery-email"
                            required
                            error={v_formularioCorreo.formState.errors.email?.message}
                        >
                            <Entrada
                                id="recovery-email"
                                type="email"
                                autoComplete="email"
                                {...v_formularioCorreo.register("email")}
                                readOnly={v_estaOcupado}
                                aria-invalid={!!v_formularioCorreo.formState.errors.email}
                            />
                        </CampoFormulario>
                    ) : (
                        <>
                            <CampoFormulario
                                label="Código de recuperación"
                                htmlFor="recovery-code"
                                required
                                error={v_formularioCodigo.formState.errors.otp?.message}
                            >
                                <Entrada
                                    id="recovery-code"
                                    inputMode="numeric"
                                    maxLength={6}
                                    autoComplete="one-time-code"
                                    {...v_formularioCodigo.register("otp", {
                                        setValueAs: (v) => String(v).replace(/[^0-9]/g, ""),
                                    })}
                                    readOnly={v_estaOcupado}
                                    aria-invalid={!!v_formularioCodigo.formState.errors.otp}
                                />
                            </CampoFormulario>
                            <CampoFormulario
                                label="Nueva contraseña"
                                htmlFor="recovery-password"
                                required
                                error={v_formularioCodigo.formState.errors.password?.message}
                            >
                                <Entrada
                                    id="recovery-password"
                                    type="password"
                                    autoComplete="new-password"
                                    maxLength={128}
                                    {...v_formularioCodigo.register("password")}
                                    readOnly={v_estaOcupado}
                                    aria-invalid={!!v_formularioCodigo.formState.errors.password}
                                />
                            </CampoFormulario>
                            <p className={styles.hint}>
                                Usa al menos 8 caracteres, mayúsculas, minúsculas, un número y un símbolo
                                (@$!%*?&amp;ñáéíóú).
                            </p>
                            <CampoFormulario
                                label="Repetir contraseña"
                                htmlFor="recovery-repeat"
                                required
                                error={v_formularioCodigo.formState.errors.repeatPassword?.message}
                            >
                                <Entrada
                                    id="recovery-repeat"
                                    type="password"
                                    autoComplete="new-password"
                                    {...v_formularioCodigo.register("repeatPassword")}
                                    readOnly={v_estaOcupado}
                                    aria-invalid={!!v_formularioCodigo.formState.errors.repeatPassword}
                                />
                            </CampoFormulario>
                        </>
                    )}
                    {v_error && (
                        <p role="alert" className={styles.error}>
                            {v_error}
                        </p>
                    )}
                    <Boton fullWidth type="submit" state={v_estaOcupado ? "loading" : "default"}>
                        {v_paso === "email" ? "Solicitar recuperación" : "Actualizar contraseña"}
                    </Boton>
                    {v_paso === "code" && (
                        <button
                            type="button"
                            className={styles.retry}
                            disabled={v_estaOcupado}
                            onClick={() => {
                                fn_asignarPaso("email");
                                fn_asignarMensaje("");
                                v_formularioCodigo.reset({ otp: "", password: "", repeatPassword: "" });
                            }}
                        >
                            Solicitar otro código
                        </button>
                    )}
                </form>
            )}
            <Link href="/login" className={styles.back}>
                Volver a iniciar sesión
            </Link>
        </PlantillaAcceso>
    );
}
