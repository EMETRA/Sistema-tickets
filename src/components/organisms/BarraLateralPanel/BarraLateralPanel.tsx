"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import classNames from "classnames";
import { IconoEspacio } from "../../atoms/IconoEspacio/IconoEspacio";
import styles from "./BarraLateralPanel.module.scss";

export type EnlacePanel = { path: string; label: string; iconName: string; badge?: number };
export type AppPanel = {
    id: string;
    label: string;
    path: string;
    iconName: string;
    accent: string;
    sections?: EnlacePanel[];
};

const CLAVE_GRUPOS = "panel-grupos";

function fn_esActivo(activePath: string, path: string) {
    return activePath === path || (path !== "/home" && activePath.startsWith(path + "/"));
}

/**
 * Navegación del «Panel institucional»: el trabajo personal,
 * las aplicaciones institucionales (sistemas migrados) y las herramientas
 * de Informática, cada una en su espacio.
 */
export function BarraLateralPanel({
    primary,
    apps,
    tools,
    toolsLabel = "Informática",
    activePath,
    open,
    onClose,
    onLogout,
    onSearch,
    helpPath = "/ayuda",
    catalogPath = "/aplicaciones",
}: {
    primary: EnlacePanel[];
    apps: AppPanel[];
    tools: EnlacePanel[];
    toolsLabel?: string;
    activePath: string;
    open?: boolean;
    onClose?: () => void;
    onLogout?: () => void;
    onSearch?: () => void;
    helpPath?: string;
    catalogPath?: string;
}) {
    const [v_contraido, fn_asignarContraido] = useState<Record<string, boolean>>({});
    useEffect(() => {
        try {
            // Preferencia guardada en este navegador; se aplica tras montar.
            // eslint-disable-next-line react-hooks/set-state-in-effect
            fn_asignarContraido(JSON.parse(localStorage.getItem(CLAVE_GRUPOS) || "{}"));
        } catch {
            /* sin almacenamiento: grupos abiertos */
        }
    }, []);
    const fn_alternar = (id: string) =>
        fn_asignarContraido((current) => {
            const v_siguiente = { ...current, [id]: !current[id] };
            try {
                localStorage.setItem(CLAVE_GRUPOS, JSON.stringify(v_siguiente));
            } catch {
                /* preferencia no persistente */
            }
            return v_siguiente;
        });
    // El activo es el enlace más específico que coincide con la ruta.
    const v_todasRutas = [
        ...primary.map((p) => p.path),
        ...apps.flatMap((a) => [a.path, ...(a.sections || []).map((s) => s.path)]),
        ...tools.map((t) => t.path),
        catalogPath,
    ];
    const v_activo = v_todasRutas
        .filter((p) => fn_esActivo(activePath, p))
        .sort((a, b) => b.length - a.length)[0];
    const v_estaHerramientasAbiertas = !v_contraido.tools || tools.some((t) => t.path === v_activo);
    const v_estaAppsAbiertas = !v_contraido.apps || apps.some((a) => activePath.startsWith(a.path));

    const fn_obtenerEnlace = (item: EnlacePanel, compact = false) => (
        <Link
            key={item.path}
            href={item.path}
            onClick={onClose}
            title={item.label}
            aria-current={v_activo === item.path ? "page" : undefined}
            className={classNames(styles.item, { [styles.compact]: compact })}
        >
            <span className={styles.icon}>
                <IconoEspacio name={item.iconName} size={compact ? 18 : 20} />
            </span>
            <span className={styles.label}>{item.label}</span>
            {!!item.badge && <span className={styles.badge}>{item.badge}</span>}
        </Link>
    );

    return (
        <>
            {open && (
                <button
                    type="button"
                    className={styles.backdrop}
                    onClick={onClose}
                    aria-label="Cerrar menú"
                />
            )}
            <aside
                id="system-navigation"
                aria-label="Navegación del panel institucional"
                className={classNames(styles.sidebar, { [styles.open]: open })}
            >
                <Link href="/home" className={styles.brand} onClick={onClose}>
                    <span className={styles.mark} aria-hidden="true">
                        E
                    </span>
                    <span>
                        <strong>EMETRA</strong>
                        <small>Panel institucional</small>
                    </span>
                </Link>
                {onSearch && (
                    <button type="button" className={styles.search} onClick={onSearch}>
                        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                            <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
                            <path
                                d="m20 20-3.5-3.5"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                            />
                        </svg>
                        <span>Buscar o ir a…</span>
                        <kbd>⌘K</kbd>
                    </button>
                )}
                <nav className={styles.nav} aria-label="Menú principal">
                    <div className={styles.group} data-tour="nav-principal">
                        {primary.map((item) => fn_obtenerEnlace(item))}
                    </div>

                    <section
                        className={styles.group}
                        aria-labelledby="grupo-aplicaciones"
                        data-tour="nav-aplicaciones"
                    >
                        <button
                            type="button"
                            id="grupo-aplicaciones"
                            className={styles.groupToggle}
                            aria-expanded={v_estaAppsAbiertas}
                            onClick={() => fn_alternar("apps")}
                        >
                            <span>Aplicaciones</span>
                            <span className={styles.chevron} aria-hidden="true" />
                        </button>
                        {v_estaAppsAbiertas && (
                            <div className={styles.groupBody}>
                                {apps.map((app) => {
                                    const v_esInterior = activePath.startsWith(app.path);
                                    return (
                                        <div key={app.id} className={styles.app}>
                                            <Link
                                                href={app.path}
                                                onClick={onClose}
                                                title={app.label}
                                                aria-current={v_activo === app.path ? "page" : undefined}
                                                className={classNames(styles.item, styles.compact, {
                                                    [styles.inside]: v_esInterior,
                                                })}
                                                style={{ "--accent": app.accent } as React.CSSProperties}
                                            >
                                                <span className={styles.appIcon}>
                                                    <IconoEspacio name={app.iconName} size={14} />
                                                </span>
                                                <span className={styles.label}>{app.label}</span>
                                            </Link>
                                            {v_esInterior && !!app.sections?.length && (
                                                <div className={styles.sections}>
                                                    {app.sections.map((section) => (
                                                        <Link
                                                            key={section.path}
                                                            href={section.path}
                                                            onClick={onClose}
                                                            aria-current={
                                                                v_activo === section.path ? "page" : undefined
                                                            }
                                                            className={styles.section}
                                                        >
                                                            {section.label}
                                                        </Link>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                                <Link
                                    href={catalogPath}
                                    onClick={onClose}
                                    aria-current={v_activo === catalogPath ? "page" : undefined}
                                    className={classNames(styles.item, styles.compact, styles.catalog)}
                                >
                                    <span className={styles.icon}>
                                        <IconoEspacio name="table-cells-large-solid" size={18} />
                                    </span>
                                    <span className={styles.label}>
                                        {apps.length ? "Todas las aplicaciones" : "Catálogo de aplicaciones"}
                                    </span>
                                </Link>
                            </div>
                        )}
                    </section>

                    {tools.length > 0 && (
                        <section
                            className={styles.group}
                            aria-labelledby="grupo-herramientas"
                            data-tour="nav-herramientas"
                        >
                            <button
                                type="button"
                                id="grupo-herramientas"
                                className={styles.groupToggle}
                                aria-expanded={v_estaHerramientasAbiertas}
                                onClick={() => fn_alternar("tools")}
                            >
                                <span>{toolsLabel}</span>
                                <span className={styles.chevron} aria-hidden="true" />
                            </button>
                            {v_estaHerramientasAbiertas && (
                                <div className={styles.groupBody}>
                                    {tools.map((item) => fn_obtenerEnlace(item, true))}
                                </div>
                            )}
                        </section>
                    )}
                </nav>
                <div className={styles.footer}>
                    <Link href={helpPath} onClick={onClose} data-tour="ayuda">
                        <IconoEspacio name="help" size={18} />
                        <span>Ayuda</span>
                    </Link>
                    {onLogout && (
                        <button
                            type="button"
                            onClick={() => {
                                onClose?.();
                                onLogout();
                            }}
                        >
                            <IconoEspacio name="right-from-bracket-solid" size={18} />
                            <span>Cerrar sesión</span>
                        </button>
                    )}
                </div>
            </aside>
        </>
    );
}
export default BarraLateralPanel;
