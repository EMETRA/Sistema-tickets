import React from "react";
import classNames from "classnames";
import { Boton } from "@/components/atoms/Boton";
import { Icono } from "@/components/atoms/Icono";
import { Texto } from "@/components/atoms/Texto";
import type { PropsTarjetaResultadoNoticias } from "./tipos";
import styles from "./TarjetaResultadoNoticias.module.scss";
import { AvisoEstado } from "@/components/molecules/AvisoEstado";

/**
 * Componente NewsResultCard - Resultado de publicar, programar o guardar una noticia (éxito o error).
 */
const TarjetaResultadoNoticias: React.FC<PropsTarjetaResultadoNoticias> = ({
    status,
    title,
    description,
    badge,
    note,
    reference,
    primaryAction,
    secondaryAction,
    className,
}) => {
    const v_esExito = status === "success";
    return (
        <AvisoEstado
            tone={v_esExito ? "success" : "error"}
            title={title}
            description={description}
            reference={typeof reference === "string" ? reference : undefined}
            helpTopic={v_esExito ? undefined : "comunicacion"}
            actions={
                <>
                    <Boton onClick={primaryAction.onClick}>{primaryAction.label}</Boton>
                    {secondaryAction && (
                        <Boton variant="outlined" onClick={secondaryAction.onClick}>
                            {secondaryAction.label}
                        </Boton>
                    )}
                </>
            }
        >
            <div className={classNames(styles.extra, className)}>
                {badge && (
                    <span className={styles.badge}>
                        <Icono name="clock-rotate-left-solid" size={11} color="currentColor" />
                        {badge}
                    </span>
                )}
                {note && (
                    <Texto variant="caption" className={styles.note}>
                        {note}
                    </Texto>
                )}
                {reference && typeof reference !== "string" && (
                    <div className={styles.reference}>{reference}</div>
                )}
            </div>
        </AvisoEstado>
    );
};

export default TarjetaResultadoNoticias;
