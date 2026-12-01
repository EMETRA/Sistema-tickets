"use client";
import { EspacioPerfilRrhh } from "@/features/rrhh/pantallas/EspacioPerfilRrhh";
import { useMemo, useState } from "react";
import Link from "next/link";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import { fn_obtenerSeccionesPlataforma } from "@/compartido/plataforma/navegacion";
import { EncabezadoPerfil } from "@/features/personas/componentes/EncabezadoPerfil";
import { TarjetaMetrica } from "@/components/molecules/TarjetaMetrica/TarjetaMetrica";
import { useObtenerUsuarioPorId } from "@/features/personas/hooks/useObtenerUsuarioPorId";
import { useObtenerTicketsPorIdUsuario } from "@/features/personas/hooks/useObtenerTicketsPorIdUsuario";
import { useAlmacenAutenticacion } from "@/compartido/estado/useAlmacenAutenticacion";
import { CatalogoInventario } from "@/features/registros/componentes/EspacioRecurso/SelectorInventario";
import styles from "./Perfil.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";
import { AvisoEstado } from "@/components/molecules/AvisoEstado";
import { Boton } from "@/components/atoms/Boton";

function PerfilColega({ userId }: { userId?: string }) {
    const { data: v_plataforma } = usePlataforma();
    const v_idUsuarioActual = useAlmacenAutenticacion((state) => state.getUserId());
    const v_id = userId || v_idUsuarioActual || "";
    const [v_vista, fn_asignarVista] = useState("perfil");
    const {
        data: v_usuario,
        loading: v_estaCargando,
        error: v_error,
        refetch: fn_recargar,
    } = useObtenerUsuarioPorId(Number(v_id));
    const v_tickets = useObtenerTicketsPorIdUsuario(v_id);
    const v_estadisticas = useMemo(
        () => ({
            total: v_tickets.data.length,
            solved: v_tickets.data.filter((ticket) => Number(ticket.estadoId) === 5).length,
            working: v_tickets.data.filter((ticket) => Number(ticket.estadoId) === 3).length,
        }),
        [v_tickets.data],
    );
    if (v_estaCargando) return <Esqueleto variant="detail" label="Cargando el perfil…" />;
    if (v_error || !v_usuario)
        return (
            <AvisoEstado
                tone="error"
                title="No se pudo cargar el perfil."
                helpTopic="inicio"
                actions={<Boton onClick={() => void fn_recargar()}>Reintentar</Boton>}
            />
        );
    return (
        <div className={styles.container}>
            <Link
                href={
                    v_plataforma &&
                    fn_obtenerSeccionesPlataforma(v_plataforma).some((s) => s.id === "organizacion")
                        ? "/espacio/organizacion?view=personas"
                        : "/equipo"
                }
            >
                Volver al personal
            </Link>
            <EncabezadoPerfil
                bannerSrc="/images/city.png"
                avatarSrc={v_usuario.avatar}
                initials={v_usuario.nombre?.trim().charAt(0) || "U"}
                name={v_usuario.nombre}
                role={v_usuario.rol || "Usuario"}
                switchOptions={[
                    { label: "Perfil", value: "perfil" },
                    { label: "Bienes asignados", value: "mantenimiento" },
                ]}
                switchValue={v_vista}
                onSwitchChange={fn_asignarVista}
            />
            <div className={styles.viewLayout}>
                {v_vista === "perfil" ? (
                    <>
                        <section className={styles.identity}>
                            <h2>Información del colaborador</h2>
                            <dl>
                                <div>
                                    <dt>Correo</dt>
                                    <dd>{v_usuario.email || "No disponible"}</dd>
                                </div>
                                <div>
                                    <dt>Departamento</dt>
                                    <dd>{v_usuario.departamento || "No disponible"}</dd>
                                </div>
                                <div>
                                    <dt>Perfil</dt>
                                    <dd>{v_usuario.rol || "No disponible"}</dd>
                                </div>
                            </dl>
                        </section>
                        <section className={styles.identity}>
                            <h2>Solicitudes registradas</h2>
                            <p>Tickets creados por este colaborador.</p>
                            {v_tickets.loading ? (
                                <Esqueleto variant="cards" rows={3} label="Consultando solicitudes…" />
                            ) : v_tickets.error ? (
                                <AvisoEstado
                                    tone="error"
                                    title="No se pudo consultar el reporte de solicitudes."
                                    helpTopic="inicio"
                                    actions={
                                        <Boton onClick={() => void v_tickets.refetch()}>Reintentar</Boton>
                                    }
                                />
                            ) : (
                                <div className={styles.metrics}>
                                    <TarjetaMetrica label="Tickets creados" value={v_estadisticas.total} />
                                    <TarjetaMetrica label="Resueltos" value={v_estadisticas.solved} />
                                    <TarjetaMetrica label="En atención" value={v_estadisticas.working} />
                                </div>
                            )}
                        </section>
                    </>
                ) : (
                    <div className={styles.inventory}>
                        <CatalogoInventario
                            key={v_id}
                            usuarioId={String(v_id)}
                            title="Equipo asignado al colaborador"
                        />
                    </div>
                )}
            </div>
        </div>
    );
}

export default function Perfil({ userId }: { userId?: string }) {
    const v_propio = useAlmacenAutenticacion((s) => s.getUserId());
    return !userId || (v_propio && String(v_propio) === String(userId)) ? (
        <EspacioPerfilRrhh />
    ) : (
        <PerfilColega userId={userId} />
    );
}
