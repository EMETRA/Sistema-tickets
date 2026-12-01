import React from "react";
import { PropsEncabezadoPerfil } from "./tipos";
import { Avatar } from "../../../../components/atoms/Avatar";
import { Texto } from "../../../../components/atoms/Texto";
import { Imagen } from "../../../../components/atoms/Imagen";
import { TarjetaInterruptor } from "../../../../components/molecules/TarjetaInterruptor";
import styles from "./EncabezadoPerfil.module.scss";

export const EncabezadoPerfil = ({
    bannerSrc,
    avatarSrc,
    initials,
    name,
    role,
    switchOptions,
    switchValue,
    onSwitchChange,
}: PropsEncabezadoPerfil) => {
    return (
        <header className={styles.headerContainer}>
            {/* Imagen de Portada (Banner) */}
            <div className={styles.bannerWrapper}>
                <Imagen
                    src={bannerSrc}
                    alt="Profile Banner"
                    width={1200}
                    height={300}
                    className={styles.bannerImage}
                />
            </div>

            <div className={styles.contentWrapper}>
                <div className={styles.profileInfo}>
                    {/* El Avatar usa 'lg' y 'ringed' para resaltar */}
                    <Avatar
                        src={avatarSrc}
                        initials={initials}
                        size="lg"
                        ringed
                        className={styles.avatarOverlap}
                    />

                    <div className={styles.textGroup}>
                        <Texto variant="body" className={styles.userName}>
                            {name}
                        </Texto>
                        <Texto variant="caption" className={styles.userRole}>
                            {role}
                        </Texto>
                    </div>
                </div>

                {/* Switch de navegación entre vistas */}
                <nav aria-label="Perfil del colaborador" className={styles.actions}>
                    <TarjetaInterruptor
                        options={switchOptions}
                        value={switchValue}
                        onChange={onSwitchChange}
                    />
                </nav>
            </div>
        </header>
    );
};

export default EncabezadoPerfil;
