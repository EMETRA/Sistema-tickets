import { InsigniaNotificacionRrhh } from "@/compartido/plataforma/notificacionesRrhh";
import React from "react";
import Link from "next/link";
import { PropsBarraSuperior } from "./tipos";
import { MenuUsuario } from "../../molecules/MenuUsuario";
import { Icono } from "../../atoms/Icono";
import { IconoEspacio } from "../../atoms/IconoEspacio/IconoEspacio";
import { BotonIcono } from "../../atoms/BotonIcono";
import styles from "./BarraSuperior.module.scss";
import classNames from "classnames";

export const BarraSuperior = ({
    title,
    userName,
    userRole,
    userAvatarUrl,
    userStatus,
    onSettingsClick,
    onNotificationsClick,
    onProfileClick,
    className,
    createTicketPath,
    onCreateTicket,
    onSearch,
    settingsPath,
    notificationsPath,
    onMenuClick,
    menuOpen,
    unit,
    profilePath,
    onChangeView,
}: PropsBarraSuperior) => (
    <header className={classNames(styles.topBar, className)}>
        <div className={styles.pageContext}>
            {onMenuClick && (
                <button
                    type="button"
                    className={styles.menuButton}
                    aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
                    aria-expanded={Boolean(menuOpen)}
                    aria-controls="system-navigation"
                    onClick={onMenuClick}
                >
                    <Icono name="bars-solid" size={22} color="currentColor" />
                </button>
            )}
            <div className={styles.heading}>
                <strong>{title}</strong>
                {unit && <span>{unit}</span>}
            </div>
        </div>
        <div className={styles.globalActions}>
            <button type="button" className={styles.paletteTrigger} onClick={onSearch} data-tour="buscar">
                <Icono name="magnifying-glass-solid" size={14} color="currentColor" />
                <span>Buscar aplicaciones, módulos, tickets…</span>
                <kbd>⌘K</kbd>
            </button>
            {createTicketPath && (
                <Link
                    href={createTicketPath}
                    className={styles.createTicket}
                    data-tour="crear-ticket"
                    onClick={(event) => {
                        if (!onCreateTicket || event.metaKey || event.ctrlKey || event.shiftKey) return;
                        event.preventDefault();
                        onCreateTicket();
                    }}
                >
                    <Icono name="plus-solid" size={15} color="var(--tickets-on-primary)" />
                    <span>Crear ticket</span>
                </Link>
            )}
            {settingsPath ? (
                <Link
                    href={settingsPath}
                    aria-label="Ajustes"
                    title="Ajustes"
                    className={styles.settings}
                    data-tour="ajustes"
                >
                    <Icono name="gear-solid" size={19} color="var(--tickets-text-secondary)" />
                </Link>
            ) : (
                onSettingsClick && (
                    <BotonIcono
                        icon="gear-solid"
                        onClick={onSettingsClick}
                        borderless
                        aria-label="Configuración"
                    />
                )
            )}
            {notificationsPath && (
                <Link
                    href={notificationsPath}
                    className={styles.notification}
                    data-tour="notificaciones"
                    aria-label="Notificaciones"
                    title="Actualizaciones de RRHH y seguimiento de tickets"
                >
                    <span style={{ position: "relative", display: "inline-flex" }}>
                        <IconoEspacio name="bell-regular" size={21} />
                        <InsigniaNotificacionRrhh />
                    </span>
                </Link>
            )}
            {!notificationsPath && onNotificationsClick && (
                <BotonIcono
                    icon="bell-regular"
                    onClick={onNotificationsClick}
                    borderless
                    aria-label="Notificaciones"
                />
            )}
            <MenuUsuario
                name={userName}
                role={userRole}
                avatarUrl={userAvatarUrl}
                status={userStatus}
                onMenuClick={onProfileClick}
                profilePath={profilePath}
                settingsPath={settingsPath}
                onChangeView={onChangeView}
            />
        </div>
    </header>
);
export default BarraSuperior;
