import classNames from "classnames";
import type { SkeletonProps } from "./types";
import styles from "./Skeleton.module.scss";

/**
 * Marcador de contenido mientras se consulta: muestra la forma de lo que va a aparecer
 * (líneas, tabla, tarjetas, lista o ficha) en lugar de un texto «Cargando…».
 * Para lectores de pantalla anuncia `label` una sola vez (role="status").
 * Para acciones en curso (guardar, enviar) usa el estado `loading` del botón.
 */
export default function Skeleton({
    variant = "lines",
    rows = 3,
    label = "Cargando…",
    className,
}: SkeletonProps) {
    const filas = Array.from({ length: Math.max(1, rows) });
    return (
        <div
            className={classNames(styles.skeleton, className)}
            data-variant={variant}
            role="status"
            aria-busy="true"
        >
            <span className={styles.srOnly}>{label}</span>
            <div aria-hidden="true" className={styles.shape}>
                {variant === "lines" && filas.map((_, i) => <span key={i} className={styles.line} />)}
                {variant === "block" && <span className={styles.block} />}
                {variant === "table" && (
                    <>
                        <span className={styles.tableHead} />
                        {filas.map((_, i) => (
                            <span key={i} className={styles.tableRow}>
                                <span />
                                <span />
                                <span />
                                <span />
                            </span>
                        ))}
                    </>
                )}
                {variant === "cards" &&
                    filas.map((_, i) => (
                        <span key={i} className={styles.card}>
                            <span className={styles.line} />
                            <span className={styles.line} />
                            <span className={styles.line} />
                        </span>
                    ))}
                {variant === "list" &&
                    filas.map((_, i) => (
                        <span key={i} className={styles.item}>
                            <span className={styles.avatar} />
                            <span className={styles.text}>
                                <span className={styles.line} />
                                <span className={styles.line} />
                            </span>
                        </span>
                    ))}
                {variant === "detail" && (
                    <>
                        <span className={styles.title} />
                        <span className={styles.line} />
                        <span className={styles.line} />
                        <span className={styles.block} />
                    </>
                )}
            </div>
        </div>
    );
}
