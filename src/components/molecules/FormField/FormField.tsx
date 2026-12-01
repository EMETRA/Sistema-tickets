"use client";

import classNames from "classnames";
import styles from "./FormField.module.scss";
import { PropsCampoFormulario } from "./types";
import { Etiqueta } from "../../atoms/Label";

const CampoFormulario: React.FC<PropsCampoFormulario> = ({
    label,
    htmlFor,
    required = false,
    children,
    className,
    error,
}) => {
    return (
        <div className={classNames(styles.FormField, className)}>
            <Etiqueta htmlFor={htmlFor}>
                {label}
                {required && <span className={styles.required}>*</span>}
            </Etiqueta>

            <div className={styles.control}>{children}</div>
            {error && (
                <p role="alert" id={htmlFor + "-error"} className={styles.error}>
                    {error}
                </p>
            )}
        </div>
    );
};

export default CampoFormulario;
