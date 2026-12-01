"use client";
import classNames from "classnames";
import { PropsTarjetaApp } from "./tipos";
import { IconoEspacio } from "../../../../components/atoms/IconoEspacio/IconoEspacio";
import styles from "./TarjetaApp.module.scss";

export const TarjetaApp = ({
    icon,
    iconLabel,
    title,
    description,
    onButtonClick,
    className,
}: PropsTarjetaApp) => (
    <article className={classNames(styles.AppCard, className)}>
        <button
            type="button"
            className={styles.entry}
            onClick={onButtonClick}
            aria-label={"Ingresar a " + (title || iconLabel)}
        >
            <span className={styles.icon} aria-hidden="true">
                <IconoEspacio name={icon} size={20} />
            </span>
            <span className={styles.content}>
                <span className={styles.title}>{title}</span>
                {description && <span className={styles.description}>{description}</span>}
            </span>
            <span className={styles.arrow} aria-hidden="true">
                <IconoEspacio name="arrow-right-solid" size={16} />
            </span>
        </button>
    </article>
);
export default TarjetaApp;
