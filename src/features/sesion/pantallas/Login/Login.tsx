"use client";

import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { mensajes, texto } from "@/compartido/plataforma/forms";
import { Title } from "@/components/atoms/Title";
import { Text } from "@/components/atoms/Text";
import { FormField } from "@/components/molecules/FormField";
import { FormActions } from "@/components/molecules/FormActions";
import { Input } from "@/components/atoms/Input";
import { Button } from "@/components/atoms/Button";
import { Link } from "@/components/atoms/Link";
import { AccessLayout } from "@/components/templates/AccessLayout/AccessLayout";
// TODO: Turnstile desactivado en el login (indicación de Elías y Feyser, 2026-10-07). Para
// reactivarlo, descomentar el import, el estado captchaToken, la validación y el widget de abajo.
// import { Turnstile } from "@/components/atoms/Turnstile/Turnstile";
import { useLogin } from "@/features/sesion/hooks/useLogin";
import { useAuthStore } from "@/compartido/estado/useAuthStore";
import { apiFetch } from "@/compartido/api/graphql/client";
import styles from "./Login.module.scss";
import { useRouter } from "next/dist/client/components/navigation";
import { ActivarCuenta } from "./ActivarCuenta";
import type { UsuarioPerfil } from "@/compartido/api/graphql/aplicaciones/types";

const loginSchema = z.object({
    email: texto("Usuario", { requerido: true, max: 254 }),
    clave: z.string().min(1, mensajes.requerido("Contraseña")),
});
type LoginValues = z.infer<typeof loginSchema>;

const Login: React.FC = () => {
    const router = useRouter();
    const { loading, error: loginError, login } = useLogin();
    const setAuth = useAuthStore((state) => state.setAuth);
    const {
        register,
        handleSubmit: validate,
        setValue,
        getValues,
        formState: { errors },
    } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", clave: "" } });
    const setClave = (value: string) => setValue("clave", value);
    const [error, setError] = useState<string | null>(null);
    const [activando, setActivando] = useState(false);
    const [activada, setActivada] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const submittingRef = useRef(false);
    const busy = loading || submitting;
    // const [captchaToken, setCaptchaToken] = useState<string | null>(null);

    /**
     * Obtener información del usuario desde el backend
     * El token se envía automáticamente via apiFetch
     */
    const fetchUserInfo = async (token: string): Promise<UsuarioPerfil | null> => {
        try {
            const response = await apiFetch<{ usuario: UsuarioPerfil }>("/api/usuario", token);
            return response.usuario || null;
        } catch (error) {
            const e = error as {
                statusCode?: number;
                body?: { referencia?: string };
            };
            const message =
                e.statusCode === 401
                    ? "La sesión no fue validada. Vuelve a iniciar sesión."
                    : e.statusCode === 403
                      ? "Tu cuenta no tiene permiso para consultar el perfil."
                      : "Se obtuvo la respuesta de acceso, pero no se pudo cargar tu perfil. Intenta nuevamente.";
            const referencia = e.body?.referencia;
            throw new Error(
                message +
                    (referencia && /^[a-f0-9-]{36}$/.test(referencia) ? ` Referencia: ${referencia}` : ""),
            );
        }
    };

    const handleSubmit = validate(async ({ email, clave }) => {
        if (submittingRef.current) return;
        submittingRef.current = true;
        setSubmitting(true);
        setError(null);
        setActivada(false);

        try {
            // if (!captchaToken) {
            //     setError("Por favor, completa el captcha para continuar.");
            //     return;
            // }

            const response = await login(email, clave);

            if (!response) {
                setClave("");
                return;
            }

            if (response.requiereActivacion) {
                setActivando(true);
                return;
            }
            if (!response.token) throw new Error("No se recibió token de autenticación.");
            const userInfo = await fetchUserInfo(response.token);

            if (!userInfo) {
                setError("No se recibió un perfil válido. Intenta nuevamente.");
                setClave("");
                return;
            }

            const userRole = userInfo.rol || "USUARIO";
            const normalizedUser: UsuarioPerfil = {
                ...userInfo,
                rol: userRole,
            };

            setAuth(response.token, normalizedUser);

            router.push("/home");
        } catch (err) {
            setError(err instanceof Error ? err.message : "No se pudo completar el inicio de sesión.");
            setClave("");
            // setCaptchaToken(null);
        } finally {
            submittingRef.current = false;
            setSubmitting(false);
        }
    });

    if (activando)
        return (
            <ActivarCuenta
                correo={getValues("email")}
                claveTemporal={getValues("clave")}
                salir={(completado) => {
                    setClave("");
                    setActivando(false);
                    setActivada(completado);
                }}
            />
        );

    return (
        <AccessLayout>
            <div className={styles.formContainer}>
                <form onSubmit={handleSubmit} noValidate>
                    <div className={styles.headerContainer}>
                        <Title variant="large">Iniciar Sesión</Title>
                        <Text variant="caption" className={styles.headerText}>
                            Tu perfil y tus permisos se cargan después de validar tu cuenta.
                        </Text>
                    </div>
                    {activada && (
                        <p role="status" className={styles.activationSuccess}>
                            Tu cuenta está activa. Inicia sesión con la nueva contraseña.
                        </p>
                    )}
                    <div className={styles.formFieldsContainer}>
                        <FormField htmlFor="email" label="Usuario" required error={errors.email?.message}>
                            <Input
                                id="email"
                                autoComplete="username"
                                placeholder="email@ejemplo.com"
                                {...register("email")}
                                readOnly={busy}
                                aria-invalid={!!errors.email}
                            />
                        </FormField>
                        <FormField htmlFor="clave" label="Contraseña" required error={errors.clave?.message}>
                            <Input
                                id="clave"
                                autoComplete="current-password"
                                type="password"
                                placeholder="Contraseña"
                                {...register("clave")}
                                readOnly={busy}
                                aria-invalid={!!errors.clave}
                                iconcolor="currentColor"
                            />
                        </FormField>
                        <Link href="/forgot-password" className={styles.forgotPasswordLink}>
                            ¿Olvidaste tu contraseña?
                        </Link>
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
                        {(loginError || error) && (
                            <p className={styles.errorText} role="alert">
                                {error || loginError}
                            </p>
                        )}
                    </div>
                    <FormActions className={styles.loginButton}>
                        <Button color="default" fullWidth type="submit" state={busy ? "loading" : "default"}>
                            {busy ? "Iniciando..." : "Iniciar Sesión"}
                        </Button>
                    </FormActions>
                </form>
            </div>
            <p className={styles.accessNote}>
                El acceso a cada aplicación depende de los permisos otorgados por Informática.
            </p>
        </AccessLayout>
    );
};

export default Login;
