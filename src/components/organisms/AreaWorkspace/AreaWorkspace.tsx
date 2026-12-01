"use client";
import Link from "next/link";
import { IconoEspacio } from "@/components/atoms/WorkspaceIcon/WorkspaceIcon";
import { useContextoCatalogoApps } from "@/compartido/contexto/AppsCatalogContext";
import { fn_construirRutaModulo, fn_construirRutaSeccion } from "@/compartido/configuracion/apps-catalog";
import { fn_obtenerAcentoArea, fn_obtenerNombreArea } from "@/compartido/configuracion/app-areas";
import { useDialogoCrearTicket } from "@/compartido/estado/useCreateTicketDialog";
import styles from "./AreaWorkspace.module.scss";

/** Portada de un área institucional: secciones como pestañas y módulos como accesos. */
export function EspacioArea({ appId, sectionId }: { appId: string; sectionId: string }) {
    const { catalog: v_catalogo } = useContextoCatalogoApps();
    const fn_mostrarCreacion = useDialogoCrearTicket((s) => s.show);
    const v_app = v_catalogo?.[appId];
    if (!v_app) return null;
    const v_secciones = Object.values(v_app.sections);
    const v_actual = v_app.sections[sectionId];
    const v_total = v_secciones.reduce((n, s) => n + s.modules.length, 0);
    const v_nombre = fn_obtenerNombreArea(v_app.meta.title);
    return (
        <div
            className={styles.area}
            style={{ "--accent": fn_obtenerAcentoArea(appId) } as React.CSSProperties}
        >
            <header className={styles.hero}>
                <span className={styles.icon}>
                    <IconoEspacio name={v_app.meta.iconName} size={26} />
                </span>
                <div>
                    <p className={styles.eyebrow}>Aplicación institucional</p>
                    <h1>{v_nombre}</h1>
                    <p className={styles.meta}>
                        {v_secciones.length} {v_secciones.length === 1 ? "sección" : "secciones"} · {v_total}{" "}
                        {v_total === 1 ? "módulo" : "módulos"} disponibles para tu perfil
                    </p>
                </div>
            </header>
            {v_secciones.length > 1 && (
                <nav className={styles.tabs} aria-label={`Secciones de ${v_nombre}`}>
                    {v_secciones.map((s) => (
                        <Link
                            key={s.meta.id}
                            href={fn_construirRutaSeccion(appId, s.meta.id)}
                            aria-current={s.meta.id === sectionId ? "page" : undefined}
                        >
                            {s.meta.title}
                            <span>{s.modules.length}</span>
                        </Link>
                    ))}
                </nav>
            )}
            <section aria-label={v_actual?.meta.title || "Módulos"}>
                <div className={styles.modules}>
                    {v_actual?.modules.map((m) => (
                        <Link
                            key={m.id}
                            href={fn_construirRutaModulo(appId, sectionId, m.id)}
                            className={styles.module}
                        >
                            <span className={styles.moduleIcon}>
                                <IconoEspacio name={m.iconName} size={18} />
                            </span>
                            <span className={styles.moduleText}>
                                <strong>{m.title}</strong>
                                <small>{m.label}</small>
                            </span>
                            <span className={styles.arrow} aria-hidden="true">
                                →
                            </span>
                        </Link>
                    ))}
                </div>
                {!v_actual?.modules.length && (
                    <p className={styles.empty}>Esta sección todavía no tiene módulos habilitados.</p>
                )}
            </section>
            <aside className={styles.help}>
                <div>
                    <strong>¿Algo no funciona en {v_nombre}?</strong>
                    <p>
                        Informática recibe tu reporte con el área ya identificada y le da seguimiento como
                        ticket.
                    </p>
                </div>
                <button type="button" onClick={fn_mostrarCreacion}>
                    Reportar un problema
                </button>
            </aside>
        </div>
    );
}
export default EspacioArea;
