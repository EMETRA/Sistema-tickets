import Link from "next/link";
import React, { useState, useRef, useEffect } from "react";
import { PropsMenuUsuario } from "./tipos";
import { Avatar } from "../../atoms/Avatar";
import { Texto } from "../../atoms/Texto";
import { BotonIcono } from "../../atoms/BotonIcono";
import { useAlmacenAutenticacion } from "@/compartido/estado/useAlmacenAutenticacion";
import styles from "./MenuUsuario.module.scss";
import classNames from "classnames";

export const MenuUsuario = ({
    name,
    role,
    avatarUrl,
    status,
    className,
    profilePath,
    settingsPath,
    onChangeView,
}: PropsMenuUsuario) => {
    const [v_estaMenuAbierto, fn_asignarEstaMenuAbierto] = useState(false);
    const fn_cerrarSesion = useAlmacenAutenticacion((state) => state.logout);
    const v_refMenu = useRef<HTMLDivElement>(null);

    // Close on click outside
    useEffect(() => {
        const fn_manejarClicExterior = (e: MouseEvent) => {
            if (v_refMenu.current && !v_refMenu.current.contains(e.target as Node)) {
                fn_asignarEstaMenuAbierto(false);
            }
        };
        document.addEventListener("mousedown", fn_manejarClicExterior);
        return () => document.removeEventListener("mousedown", fn_manejarClicExterior);
    }, []);

    return (
        <div className={classNames(styles.userMenu, className)} ref={v_refMenu}>
            <Avatar
                src={avatarUrl}
                initials={name.charAt(0)}
                status={status}
                ringed={status ? true : false}
                size="sm"
            />

            <div className={styles.info}>
                <Texto variant="body" className={styles.name}>
                    {name}
                </Texto>
                <Texto variant="caption" className={styles.role}>
                    {role}
                </Texto>
            </div>

            <div className={styles.menuWrapper}>
                <BotonIcono
                    icon="angle-down-solid"
                    borderless
                    onClick={() => {
                        fn_asignarEstaMenuAbierto((prev) => !prev);
                    }}
                    aria-label="Menú de usuario"
                    aria-expanded={v_estaMenuAbierto}
                    size={20}
                    iconColor="var(--tickets-text)"
                    className={classNames(styles.chevron, {
                        [styles.chevronOpen]: v_estaMenuAbierto,
                    })}
                />
                {v_estaMenuAbierto && (
                    <ul className={styles.menu}>
                        {onChangeView && (
                            <li>
                                <button
                                    type="button"
                                    className={styles.menuItem}
                                    onClick={() => {
                                        fn_asignarEstaMenuAbierto(false);
                                        onChangeView();
                                    }}
                                >
                                    Cambiar vista
                                </button>
                            </li>
                        )}
                        {profilePath && (
                            <li>
                                <Link
                                    href={profilePath}
                                    className={styles.menuItem}
                                    onClick={() => fn_asignarEstaMenuAbierto(false)}
                                >
                                    Mi perfil
                                </Link>
                            </li>
                        )}
                        {settingsPath && (
                            <li>
                                <Link
                                    href={settingsPath}
                                    className={styles.menuItem}
                                    onClick={() => fn_asignarEstaMenuAbierto(false)}
                                >
                                    Ajustes y apariencia
                                </Link>
                            </li>
                        )}
                        <li>
                            <button
                                type="button"
                                className={styles.menuItem}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    fn_cerrarSesion();
                                }}
                            >
                                <Texto>Cerrar sesión</Texto>
                            </button>
                        </li>
                    </ul>
                )}
            </div>
        </div>
    );
};
