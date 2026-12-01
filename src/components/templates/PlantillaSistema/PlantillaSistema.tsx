"use client";

import { DialogoCrearTicket } from "@/features/tickets/componentes/DialogoCrearTicket";
import { PaletaComando, type ElementoPaleta } from "@/features/navegacion/componentes/PaletaComando";
import { BarraLateralPanel, type EnlacePanel } from "@/components/organisms/BarraLateralPanel";
import { usePaletaComando } from "@/compartido/estado/usePaletaComando";
import { fn_recordarModulo } from "@/compartido/plataforma/recientes";
import { fn_obtenerAcentoArea, fn_obtenerNombreArea } from "@/compartido/configuracion/areasApp";
import { fn_obtenerMetaEspacio } from "@/compartido/plataforma/espacios";
import { useSincronizarAccesibilidad, useSincronizarTema } from "@/compartido/plataforma/tema";
import { ContenedorRecorridoGuiado } from "@/features/recorrido/componentes/RecorridoGuiado";
import { EncabezadoEspacio } from "../../molecules/EncabezadoEspacio";
import { useDialogoCrearTicket } from "@/compartido/estado/useDialogoCrearTicket";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import { SECCIONES_PLATAFORMA, fn_obtenerSeccionesPlataforma } from "@/compartido/plataforma/navegacion";
import { usePathname, useRouter } from "next/navigation";
import { Boton } from "../../atoms/Boton";
import { AvisoObligatorioRrhh } from "@/compartido/plataforma/notificacionesRrhh";
import { BarraSuperior } from "../../organisms/BarraSuperior";
import { CONFIGURACION_PAGINAS, fn_obtenerMenuPorRol } from "@/compartido/configuracion/navegacion";
import { fn_puedeAccederRuta } from "@/compartido/configuracion/accesoRuta";
import { fn_puedeAccederRutaApp } from "@/compartido/configuracion/accesoApps";
import {
    fn_resolverRutaApp,
    fn_obtenerMetaRutaApp,
    fn_construirRutaSeccion,
    fn_construirRutaModulo,
} from "@/compartido/configuracion/catalogoApps";
import styles from "./PlantillaSistema.module.scss";
import classNames from "classnames";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ProveedorRol } from "@/compartido/contexto/ContextoRol";
import { useContextoCatalogoApps } from "@/compartido/contexto/ContextoCatalogoApps";
import { useAlmacenAutenticacion } from "@/compartido/estado/useAlmacenAutenticacion";
import { ErrorCargaAplicacion } from "../../organisms/ErrorCargaAplicacion/ErrorCargaAplicacion";
import { TituloPagina } from "../../molecules/TituloPagina/TituloPagina";
import { ConfirmacionAdministrativa } from "../../organisms/ConfirmacionAdministrativa/ConfirmacionAdministrativa";
import { useVistaEspacio } from "@/compartido/plataforma/contextoPresentacion";
import { VISTAS_ESPACIO, fn_obtenerNavegacionVistaEspacio } from "@/compartido/plataforma/presentacion";
import { SelectorVistaEspacio } from "../../organisms/SelectorVistaEspacio/SelectorVistaEspacio";
import { Esqueleto } from "@/components/atoms/Esqueleto";

export const PlantillaSistema = ({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) => {
    const v_ruta = usePathname();
    const v_enrutador = useRouter();
    useEffect(() => {
        document.getElementById("main-content")?.scrollTo({ top: 0, left: 0 });
    }, [v_ruta]);
    const fn_obtenerRol = useAlmacenAutenticacion((state) => state.getRole);
    const v_usuario = useAlmacenAutenticacion((state) => state.user);
    const v_estaHidratado = useAlmacenAutenticacion((state) => state.isHydrated);
    const v_token = useAlmacenAutenticacion((state) => state.token);
    const fn_cerrarSesion = useAlmacenAutenticacion((state) => state.logout);
    const [v_estaMenuAbierto, fn_asignarEstaMenuAbierto] = useState(false);
    const [v_estaDialogoVistaAbierto, fn_asignarEstaDialogoVistaAbierto] = useState(false);
    const v_vistaEspacio = useVistaEspacio();
    const fn_cerrarDialogoVista = () => {
        fn_asignarEstaDialogoVistaAbierto(false);
        requestAnimationFrame(() =>
            document.querySelector<HTMLButtonElement>('[aria-label="Menú de usuario"]')?.focus(),
        );
    };
    useEffect(() => {
        const fn_cerrar = (event: KeyboardEvent) => {
            if (event.key === "Escape") fn_asignarEstaMenuAbierto(false);
        };
        window.addEventListener("keydown", fn_cerrar);
        return () => window.removeEventListener("keydown", fn_cerrar);
    }, []);
    const {
        catalog: v_catalogo,
        loading: v_estaCargandoCatalogo,
        error: v_errorCatalogo,
    } = useContextoCatalogoApps();

    const v_rolActual = fn_obtenerRol();
    const v_contextoApp = v_ruta ? fn_resolverRutaApp(v_ruta) : null;
    const v_idApp = v_contextoApp?.appId;

    useEffect(() => {
        if (!v_estaHidratado || !v_ruta) return;

        if (!v_token) {
            v_enrutador.replace("/login");
            return;
        }

        if (!fn_puedeAccederRuta(v_rolActual, v_ruta)) {
            v_enrutador.replace("/unauthorized");
            return;
        }

        if (v_idApp && (v_estaCargandoCatalogo || v_errorCatalogo)) return;

        if (!fn_puedeAccederRutaApp(v_ruta, v_catalogo)) {
            v_enrutador.replace("/unauthorized");
        }
    }, [
        v_estaHidratado,
        v_token,
        v_rolActual,
        v_ruta,
        v_enrutador,
        v_catalogo,
        v_estaCargandoCatalogo,
        v_errorCatalogo,
        v_idApp,
    ]);

    const v_plataforma = usePlataforma();
    useSincronizarTema();
    useSincronizarAccesibilidad();
    const fn_mostrarTicketCreacion = useDialogoCrearTicket((s) => s.show);
    const v_puedeCrearTicket = fn_puedeAccederRuta(v_rolActual, "/tickets-creation");
    const v_elementosNavegacion = fn_obtenerMenuPorRol(v_rolActual)
        .filter(
            (page) =>
                page.path !== "/tickets-creation" &&
                !(
                    page.path === "/equipo" &&
                    v_plataforma.data &&
                    fn_obtenerSeccionesPlataforma(v_plataforma.data).some((s) => s.id === "organizacion")
                ) &&
                (!v_plataforma.data || !["/tickets", "/config", "/usuarios"].includes(page.path)),
        )
        .map((page) => ({
            path: page.path,
            label: page.label,
            iconName: page.iconName,
        }));
    const v_navegacionEspacio = v_plataforma.data
        ? fn_obtenerNavegacionVistaEspacio(v_plataforma.data, v_vistaEspacio.mode)
        : null;

    // ── Navegación del Panel institucional ──
    const fn_mostrarPaleta = usePaletaComando((s) => s.show);
    const v_enlacesEspacio = v_navegacionEspacio
        ? [...v_navegacionEspacio.primary, ...v_navegacionEspacio.secondary]
        : [];
    const fn_elegir = (path: string, label?: string) => {
        const v_encontrado = v_enlacesEspacio.find((l) => l.path === path);
        return v_encontrado ? [{ ...v_encontrado, label: label || v_encontrado.label }] : [];
    };
    const v_esPersonal =
        !!v_plataforma.data && (v_plataforma.data.actor.admin || v_plataforma.data.actor.mode !== "USUARIO");
    const v_panelPrimario: EnlacePanel[] = [
        { path: "/home", label: "Inicio", iconName: "house-solid" },
        ...(v_plataforma.data?.capabilities.assign || v_plataforma.data?.capabilities.attend
            ? fn_elegir(
                  "/espacio/asignacion",
                  v_plataforma.data.capabilities.assign ? "Mesa de servicio" : "Mis asignados",
              )
            : []),
        { path: "/mis-tickets", label: "Mis solicitudes", iconName: "ticket-solid" },
        ...fn_elegir("/espacio/calendario"),
    ];
    const v_herramientasPanel: EnlacePanel[] = v_plataforma.data
        ? v_enlacesEspacio.filter(
              (l) =>
                  l.path.startsWith("/espacio/") &&
                  !v_panelPrimario.some((p) => p.path === l.path) &&
                  l.path !== "/espacio/calendario",
          )
        : // Sin espacio de trabajo (deshabilitado o con error): las páginas del perfil.
          v_plataforma.loading
          ? []
          : v_elementosNavegacion.filter(
                (item) => !["/home", "/mis-tickets", "/aplicaciones"].includes(item.path),
            );
    const v_appsPanel = v_catalogo
        ? Object.values(v_catalogo).map((app) => ({
              id: app.meta.id,
              label: fn_obtenerNombreArea(app.meta.title),
              path: `/home/${app.meta.id}`,
              iconName: app.meta.iconName,
              accent: fn_obtenerAcentoArea(app.meta.id),
              sections: Object.values(app.sections).map((section) => ({
                  path: fn_construirRutaSeccion(app.meta.id, section.meta.id),
                  label: section.meta.title,
                  iconName: section.meta.iconName,
              })),
          }))
        : [];
    const v_elementosPaleta: ElementoPaleta[] = [
        ...(v_puedeCrearTicket
            ? [
                  {
                      id: "accion-crear",
                      label: "Crear ticket",
                      hint: "Nueva solicitud a Informática",
                      group: "Acciones" as const,
                      icon: "ticket-solid",
                      run: fn_mostrarTicketCreacion,
                      keywords: "nuevo solicitud soporte ayuda reportar",
                  },
              ]
            : []),
        ...v_panelPrimario.map((l) => ({
            id: "ir-" + l.path,
            label: l.label,
            group: "Ir a" as const,
            icon: l.iconName,
            href: l.path,
        })),
        ...v_herramientasPanel.map((l) => ({
            id: "it-" + l.path,
            label: l.label,
            group: "Informática" as const,
            icon: l.iconName,
            href: l.path,
            hint: v_esPersonal ? "Informática" : undefined,
        })),
        ...v_appsPanel.map((a) => ({
            id: "app-" + a.id,
            label: a.label,
            hint: `${a.sections.length} secciones`,
            group: "Aplicaciones" as const,
            icon: a.iconName,
            catalogIcon: true,
            accent: a.accent,
            href: a.path,
            keywords: "aplicaciones sistema",
        })),
        ...(v_catalogo
            ? Object.values(v_catalogo).flatMap((app) =>
                  Object.values(app.sections).flatMap((section) => [
                      ...section.modules.map((module) => ({
                          id: `mod-${app.meta.id}-${section.meta.id}-${module.id}`,
                          label: module.title,
                          hint: `${fn_obtenerNombreArea(app.meta.title)} › ${section.meta.title}`,
                          group: "Módulos" as const,
                          icon: module.iconName,
                          catalogIcon: true,
                          accent: fn_obtenerAcentoArea(app.meta.id),
                          href: fn_construirRutaModulo(app.meta.id, section.meta.id, module.id),
                          keywords: `${module.label} ${app.meta.label}`,
                      })),
                  ]),
              )
            : []),
    ];
    const v_alcanceTicket = v_plataforma.data
        ? v_plataforma.data.capabilities.assign
            ? "cola"
            : v_plataforma.data.capabilities.attend
              ? "asignados"
              : "creados"
        : undefined;
    // Recientes: los módulos de aplicaciones que la persona abre.
    useEffect(() => {
        if (!v_catalogo || !v_ruta) return;
        const [, v_inicio, v_claveApp, v_claveSeccion, v_claveModulo] = v_ruta.split("/");
        if (v_inicio !== "home" || !v_claveApp || !v_claveSeccion || !v_claveModulo) return;
        const v_encontrado = v_catalogo[v_claveApp]?.sections[v_claveSeccion]?.modules.find(
            (m) => m.id === v_claveModulo,
        );
        if (v_encontrado)
            fn_recordarModulo({
                path: v_ruta,
                title: v_encontrado.title,
                area: `${fn_obtenerNombreArea(v_catalogo[v_claveApp].meta.title)} › ${v_catalogo[v_claveApp].sections[v_claveSeccion].meta.title}`,
            });
    }, [v_catalogo, v_ruta]);

    const v_paginaActiva = (() => {
        if (!v_ruta) return CONFIGURACION_PAGINAS.home;
        if (/^\/mis-tickets\/[^/]+$/.test(v_ruta))
            return { title: "Detalle del ticket", iconName: "ticket-solid" };
        const v_espacio = SECCIONES_PLATAFORMA.find((s) => v_ruta === "/espacio/" + s.id);
        if (v_espacio) return { title: v_espacio.label, iconName: v_espacio.iconName };

        if (v_catalogo) {
            const v_metaApp = fn_obtenerMetaRutaApp(v_ruta, v_catalogo);
            if (v_metaApp) {
                return {
                    title: v_metaApp.title,
                    iconName: v_metaApp.iconName,
                };
            }
        }

        const v_exacto = Object.values(CONFIGURACION_PAGINAS).find((p) => p.path === v_ruta);
        if (v_exacto) return v_exacto;

        const v_coincidenciaPrefijo = Object.values(CONFIGURACION_PAGINAS).find(
            (p) => v_ruta.startsWith(`${p.path}/`) && p.path !== "/home",
        );
        if (v_coincidenciaPrefijo) return v_coincidenciaPrefijo;

        return CONFIGURACION_PAGINAS.home;
    })();

    // Encabezado de espacio (solo pantallas con propósito conocido).
    const v_infoEspacio = v_ruta ? fn_obtenerMetaEspacio(v_ruta, v_esPersonal) : null;
    const v_tituloEspacio =
        v_ruta === "/espacio/asignacion"
            ? v_plataforma.data?.capabilities.assign
                ? "Mesa de servicio"
                : "Mis asignados"
            : v_infoEspacio?.title || v_paginaActiva.title;
    const v_iconoEspacio =
        [...v_panelPrimario, ...v_herramientasPanel].find((l) => l.path === v_ruta)?.iconName ||
        (v_ruta === "/aplicaciones" ? "table-cells-large-solid" : v_paginaActiva.iconName);

    const v_tieneAcceso =
        Boolean(v_token) &&
        fn_puedeAccederRuta(v_rolActual, v_ruta ?? "/home") &&
        (!v_idApp || (!v_estaCargandoCatalogo && fn_puedeAccederRutaApp(v_ruta ?? "/home", v_catalogo)));

    if (!v_estaHidratado || (v_idApp && v_estaCargandoCatalogo)) {
        return <Esqueleto variant="detail" label="Cargando tu espacio de trabajo…" />;
    }

    if (v_token && v_idApp && v_errorCatalogo && fn_puedeAccederRuta(v_rolActual, v_ruta ?? "/home")) {
        return (
            <div className={styles.loading}>
                <ErrorCargaAplicacion onRetry={() => window.location.reload()} />
            </div>
        );
    }

    if (!v_tieneAcceso) {
        return null;
    }

    return (
        <ProveedorRol role={v_rolActual}>
            <ConfirmacionAdministrativa />
            <ContenedorRecorridoGuiado autoStart />
            {v_vistaEspacio.canChangeView && (
                <SelectorVistaEspacio
                    key={v_vistaEspacio.mode + String(v_estaDialogoVistaAbierto)}
                    open={v_estaDialogoVistaAbierto}
                    mode={v_vistaEspacio.mode}
                    onClose={fn_cerrarDialogoVista}
                    onApply={v_vistaEspacio.setMode}
                />
            )}
            <div data-workspace-shell className={classNames(styles.layout, className)}>
                <a href="#main-content" className={styles.skipLink}>
                    Ir al contenido
                </a>
                <BarraLateralPanel
                    primary={v_panelPrimario}
                    apps={v_appsPanel}
                    tools={v_herramientasPanel}
                    toolsLabel={
                        v_plataforma.data?.actor.admin ||
                        ["TECNICO", "DESARROLLADOR", "DEVOPS", "ASIGNACION"].includes(
                            v_plataforma.data?.actor.mode || "",
                        )
                            ? "Informática"
                            : "Herramientas"
                    }
                    activePath={v_ruta || "/home"}
                    open={v_estaMenuAbierto}
                    onClose={() => fn_asignarEstaMenuAbierto(false)}
                    onLogout={fn_cerrarSesion}
                />

                <div className={styles.container}>
                    <BarraSuperior
                        onChangeView={
                            v_vistaEspacio.canChangeView
                                ? () => fn_asignarEstaDialogoVistaAbierto(true)
                                : undefined
                        }
                        profilePath="/mi-perfil"
                        createTicketPath={v_puedeCrearTicket ? "/tickets-creation" : undefined}
                        onSearch={fn_mostrarPaleta}
                        onCreateTicket={v_ruta === "/tickets-creation" ? undefined : fn_mostrarTicketCreacion}
                        notificationsPath="/notificaciones"
                        // Ajustes personales para todos (apariencia); la administración se enlaza desde ahí.
                        settingsPath="/ajustes"
                        unit={v_usuario?.departamento || undefined}
                        menuOpen={v_estaMenuAbierto}
                        onMenuClick={() => fn_asignarEstaMenuAbierto((open) => !open)}
                        title={v_infoEspacio ? v_tituloEspacio : v_paginaActiva.title}
                        iconName={v_paginaActiva.iconName}
                        userName={v_usuario?.nombre || "Usuario"}
                        userRole={
                            (v_vistaEspacio.active
                                ? VISTAS_ESPACIO.find((view) => view.id === v_vistaEspacio.mode)?.label
                                : undefined) ||
                            v_usuario?.rol?.trim() ||
                            v_rolActual.charAt(0).toUpperCase() + v_rolActual.slice(1).toLowerCase()
                        }
                        userAvatarUrl={v_usuario?.avatar}
                        userStatus="online"
                    />

                    {v_vistaEspacio.active && (
                        <div className={styles.presentation} role="status">
                            <div>
                                <strong>
                                    Vista de presentación:{" "}
                                    {VISTAS_ESPACIO.find((view) => view.id === v_vistaEspacio.mode)?.label}
                                </strong>
                                <span>Los datos y permisos corresponden a tu cuenta.</span>
                            </div>
                            <div>
                                <Link href="/home">Ver inicio de esta vista</Link>
                                <button type="button" onClick={() => v_vistaEspacio.setMode("ACTUAL")}>
                                    Volver a mi vista
                                </button>
                            </div>
                        </div>
                    )}

                    <AvisoObligatorioRrhh />
                    <main id="main-content" tabIndex={-1} className={styles.main}>
                        {v_contextoApp && v_catalogo && (
                            <nav aria-label="Ruta de navegación" className={styles.breadcrumb}>
                                <Link href="/home">Inicio</Link>
                                <span aria-hidden="true">/</span>
                                <Link href={`/home/${v_contextoApp.appId}`}>
                                    {fn_obtenerNombreArea(v_catalogo[v_contextoApp.appId]?.meta.title || "")}
                                </Link>
                                {v_contextoApp.sectionId &&
                                    (!v_contextoApp.moduleId ||
                                        v_catalogo[v_contextoApp.appId]?.sections[
                                            v_contextoApp.sectionId
                                        ]?.meta.label
                                            .trim()
                                            .toLocaleLowerCase() !==
                                            v_paginaActiva.title.trim().toLocaleLowerCase()) && (
                                        <>
                                            <span aria-hidden="true">/</span>
                                            <Link
                                                href={fn_construirRutaSeccion(
                                                    v_contextoApp.appId,
                                                    v_contextoApp.sectionId,
                                                )}
                                            >
                                                {
                                                    v_catalogo[v_contextoApp.appId]?.sections[
                                                        v_contextoApp.sectionId
                                                    ]?.meta.title
                                                }
                                            </Link>
                                        </>
                                    )}
                                {v_contextoApp.moduleId && (
                                    <>
                                        <span aria-hidden="true">/</span>
                                        <span aria-current="page">{v_paginaActiva.title}</span>
                                    </>
                                )}
                            </nav>
                        )}
                        <div
                            className={classNames(styles.pageContent, {
                                [styles.standardPage]: !v_contextoApp && v_ruta !== "/home",
                            })}
                        >
                            {!v_contextoApp &&
                                v_ruta !== "/home" &&
                                !/^\/mis-tickets\/[^/]+$/.test(v_ruta || "") &&
                                v_infoEspacio && (
                                    <EncabezadoEspacio
                                        space={v_infoEspacio.space}
                                        title={v_tituloEspacio}
                                        description={v_infoEspacio.description}
                                        iconName={v_iconoEspacio}
                                        actions={
                                            ["/mis-tickets", "/tickets"].includes(v_ruta || "") &&
                                            v_puedeCrearTicket ? (
                                                <Boton onClick={fn_mostrarTicketCreacion}>
                                                    + Crear ticket
                                                </Boton>
                                            ) : undefined
                                        }
                                    />
                                )}
                            {!v_contextoApp &&
                                v_ruta !== "/home" &&
                                !/^\/mis-tickets\/[^/]+$/.test(v_ruta || "") &&
                                !v_infoEspacio && (
                                    <TituloPagina
                                        title={v_paginaActiva.title}
                                        description={
                                            v_ruta === "/mis-tickets"
                                                ? "Solicitudes relacionadas con tu cuenta."
                                                : v_ruta === "/tickets"
                                                  ? "Consulta y organiza los tickets dentro de tu alcance."
                                                  : v_ruta === "/aplicaciones"
                                                    ? "Accesos disponibles según tu perfil."
                                                    : undefined
                                        }
                                        actions={
                                            ["/mis-tickets", "/tickets"].includes(v_ruta || "") &&
                                            v_puedeCrearTicket ? (
                                                <Boton onClick={fn_mostrarTicketCreacion}>
                                                    + Crear ticket
                                                </Boton>
                                            ) : undefined
                                        }
                                    />
                                )}
                            <div
                                className={
                                    !v_contextoApp && v_ruta !== "/home" ? styles.standardContent : undefined
                                }
                            >
                                {children}
                            </div>
                        </div>
                    </main>
                </div>
            </div>
            {v_puedeCrearTicket && <DialogoCrearTicket />}
            <PaletaComando items={v_elementosPaleta} ticketScope={v_alcanceTicket} />
        </ProveedorRol>
    );
};
