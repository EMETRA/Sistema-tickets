import type { ReactNode } from "react";
import { IconoEspacio } from "../../atoms/IconoEspacio/IconoEspacio";
import styles from "./EncabezadoEspacio.module.scss";

/** Encabezado de pantalla: espacio, título, propósito y acciones. */
export function EncabezadoEspacio({
    space,
    title,
    description,
    iconName,
    actions,
}: {
    space: string;
    title: string;
    description?: string;
    iconName?: string;
    actions?: ReactNode;
}) {
    return (
        <header className={styles.header}>
            {iconName && (
                <span className={styles.icon} aria-hidden="true">
                    <IconoEspacio name={iconName} size={22} />
                </span>
            )}
            <div className={styles.text}>
                <p className={styles.space}>{space}</p>
                <h1>{title}</h1>
                {description && <p className={styles.description}>{description}</p>}
            </div>
            {actions && <div className={styles.actions}>{actions}</div>}
        </header>
    );
}
export default EncabezadoEspacio;
