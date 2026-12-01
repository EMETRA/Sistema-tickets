"use client";

import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { MENSAJES, fn_crearEsquemaTexto } from "@/compartido/plataforma/formularios";
import { Titulo } from "@/components/atoms/Titulo";
import { Texto } from "@/components/atoms/Texto";
import { CampoFormulario } from "@/components/molecules/CampoFormulario";
import { AccionesFormulario } from "@/components/molecules/AccionesFormulario";
import { Entrada } from "@/components/atoms/Entrada";
import { Boton } from "@/components/atoms/Boton";
import { Enlace } from "@/components/atoms/Enlace";
import { PlantillaAcceso } from "@/components/templates/PlantillaAcceso/PlantillaAcceso";
// TODO: Turnstile desactivado en el login (indicación de Elías y Feyser, 2026-10-07). Para
// reactivarlo, descomentar el import, el estado captchaToken, la validación y el widget de abajo.
// import { Turnstile } from "@/components/atoms/Turnstile/Turnstile";
import { useIniciarSesion } from "@/features/sesion/hooks/useIniciarSesion";
import { useAlmacenAutenticacion } from "@/compartido/estado/useAlmacenAutenticacion";
import { fn_consultarApi } from "@/compartido/api/graphql/cliente";
import styles from "./InicioSesion.module.scss";
import { useRouter } from "next/dist/client/components/navigation";
import { ActivarCuenta } from "./ActivarCuenta";
import type { UsuarioPerfil } from "@/compartido/api/graphql/aplicaciones/tipos";

const ESQUEMA_INICIO_SESION = z.object({
    email: fn_crearEsquemaTexto("Usuario", { requerido: true, max: 254 }),
    clave: z.string().min(1, MENSAJES.requerido("Contraseña")),
});
type ValoresInicioSesion = z.infer<typeof ESQUEMA_INICIO_SESION>;

const InicioSesion: React.FC = () => {
    const v_enrutador = useRouter();
    const {
        loading: v_estaCargando,
        error: v_errorInicioSesion,
        login: fn_iniciarSesion,
    } = useIniciarSesion();
    const fn_asignarAutenticacion = useAlmacenAutenticacion((state) => state.setAuth);
    const {
        register: fn_registrar,
        handleSubmit: fn_validar,
        setValue: fn_asignarValor,
        getValues: fn_obtenerValores,
        formState: { errors: v_errores },
    } = useForm<ValoresInicioSesion>({
        resolver: zodResolver(ESQUEMA_INICIO_SESION),
        defaultValues: { email: "", clave: "" },
    });
    const fn_asignarClave = (value: string) => fn_asignarValor("clave", value);
    const [v_error, fn_asignarError] = useState<string | null>(null);
    const [v_estaActivando, fn_asignarEstaActivando] = useState(false);
    const [v_esActivada, fn_asignarEsActivada] = useState(false);
    const [v_estaEnviando, fn_asignarEstaEnviando] = useState(false);
    const v_refEnviando = useRef(false);
    const v_estaOcupado = v_estaCargando || v_estaEnviando;
    // const [captchaToken, setCaptchaToken] = useState<string | null>(null);

    /**
     * Obtener información del usuario desde el backend
     * El token se envía automáticamente via apiFetch
     */
    const fn_obtenerInfoUsuario = async (token: string): Promise<UsuarioPerfil | null> => {
        try {
            const v_respuesta = await fn_consultarApi<{ usuario: UsuarioPerfil }>("/api/usuario", token);
            return v_respuesta.usuario || null;
        } catch (error) {
            const v_e = error as {
                statusCode?: number;
                body?: { referencia?: string };
            };
            const v_mensaje =
                v_e.statusCode === 401
                    ? "La sesión no fue validada. Vuelve a iniciar sesión."
                    : v_e.statusCode === 403
                      ? "Tu cuenta no tiene permiso para consultar el perfil."
                      : "Se obtuvo la respuesta de acceso, pero no se pudo cargar tu perfil. Intenta nuevamente.";
            const v_referencia = v_e.body?.referencia;
            throw new Error(
                v_mensaje +
                    (v_referencia && /^[a-f0-9-]{36}$/.test(v_referencia)
                        ? ` Referencia: ${v_referencia}`
                        : ""),
            );
        }
    };

    const fn_manejarEnvio = fn_validar(async ({ email, clave }) => {
        if (v_refEnviando.current) return;
        v_refEnviando.current = true;
        fn_asignarEstaEnviando(true);
        fn_asignarError(null);
        fn_asignarEsActivada(false);

        try {
            // if (!captchaToken) {
            //     setError("Por favor, completa el captcha para continuar.");
            //     return;
            // }

            const v_respuesta = await fn_iniciarSesion(email, clave);

            if (!v_respuesta) {
                fn_asignarClave("");
                return;
            }

            if (v_respuesta.requiereActivacion) {
                fn_asignarEstaActivando(true);
                return;
            }
            if (!v_respuesta.token) throw new Error("No se recibió token de autenticación.");
            const v_infoUsuario = await fn_obtenerInfoUsuario(v_respuesta.token);

            if (!v_infoUsuario) {
                fn_asignarError("No se recibió un perfil válido. Intenta nuevamente.");
                fn_asignarClave("");
                return;
            }

            const v_rolUsuario = v_infoUsuario.rol || "USUARIO";
            const v_usuarioNormalizado: UsuarioPerfil = {
                ...v_infoUsuario,
                rol: v_rolUsuario,
            };

            fn_asignarAutenticacion(v_respuesta.token, v_usuarioNormalizado);

            v_enrutador.push("/home");
        } catch (err) {
            fn_asignarError(err instanceof Error ? err.message : "No se pudo completar el inicio de sesión.");
            fn_asignarClave("");
            // setCaptchaToken(null);
        } finally {
            v_refEnviando.current = false;
            fn_asignarEstaEnviando(false);
        }
    });

    if (v_estaActivando)
        return (
            <ActivarCuenta
                correo={fn_obtenerValores("email")}
                claveTemporal={fn_obtenerValores("clave")}
                salir={(completado) => {
                    fn_asignarClave("");
                    fn_asignarEstaActivando(false);
                    fn_asignarEsActivada(completado);
                }}
            />
        );

    return (
        <PlantillaAcceso>
            <div className={styles.formContainer}>
                <form onSubmit={fn_manejarEnvio} noValidate>
                    <div className={styles.headerContainer}>
                        <Titulo variant="large">Iniciar Sesión</Titulo>
                        <Texto variant="caption" className={styles.headerText}>
                            Tu perfil y tus permisos se cargan después de validar tu cuenta.
                        </Texto>
                    </div>
                    {v_esActivada && (
                        <p role="status" className={styles.activationSuccess}>
                            Tu cuenta está activa. Inicia sesión con la nueva contraseña.
                        </p>
                    )}
                    <div className={styles.formFieldsContainer}>
                        <CampoFormulario
                            htmlFor="email"
                            label="Usuario"
                            required
                            error={v_errores.email?.message}
                        >
                            <Entrada
                                id="email"
                                autoComplete="username"
                                placeholder="email@ejemplo.com"
                                {...fn_registrar("email")}
                                readOnly={v_estaOcupado}
                                aria-invalid={!!v_errores.email}
                            />
                        </CampoFormulario>
                        <CampoFormulario
                            htmlFor="clave"
                            label="Contraseña"
                            required
                            error={v_errores.clave?.message}
                        >
                            <Entrada
                                id="clave"
                                autoComplete="current-password"
                                type="password"
                                placeholder="Contraseña"
                                {...fn_registrar("clave")}
                                readOnly={v_estaOcupado}
                                aria-invalid={!!v_errores.clave}
                                iconcolor="currentColor"
                            />
                        </CampoFormulario>
                        <Enlace href="/forgot-password" className={styles.forgotPasswordLink}>
                            ¿Olvidaste tu contraseña?
                        </Enlace>
                        {/* <div className={styles.captchaContainer}>
                                <Turnstile
                                    onSuccess={(token) => setCaptchaToken(token)}
                                    onError={(message) => {
                                        setCaptchaToken(null);
                                        setError(message);
                                    }}
                                    onExpire={() => setCaptchaToken(null)}
                                    disabled={loading}
                                />
                            </div> */}
                        {(v_errorInicioSesion || v_error) && (
                            <p className={styles.errorText} role="alert">
                                {v_error || v_errorInicioSesion}
                            </p>
                        )}
                    </div>
                    <AccionesFormulario className={styles.loginButton}>
                        <Boton
                            color="default"
                            fullWidth
                            type="submit"
                            state={v_estaOcupado ? "loading" : "default"}
                        >
                            {v_estaOcupado ? "Iniciando..." : "Iniciar Sesión"}
                        </Boton>
                    </AccionesFormulario>
                </form>
            </div>
            <p className={styles.accessNote}>
                El acceso a cada aplicación depende de los permisos otorgados por Informática.
            </p>
        </PlantillaAcceso>
    );
};

export default InicioSesion;
