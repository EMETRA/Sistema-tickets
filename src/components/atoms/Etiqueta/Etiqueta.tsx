import React from "react";
import styles from "./Etiqueta.module.scss";
import classNames from "classnames";

interface PropsEtiqueta {
    children: React.ReactNode;
    htmlFor: string;
    className?: string;
}

export const Etiqueta = ({ children, htmlFor, className }: PropsEtiqueta) => {
    return (
        <label htmlFor={htmlFor} className={classNames(styles.label, className)}>
            {children}
        </label>
    );
};

export default Etiqueta;
