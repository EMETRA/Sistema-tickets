import React from "react";
import { PropsTitulo } from "./tipos";
import styles from "./Titulo.module.scss";
import classNames from "classnames";

export const Titulo = ({ children, variant = "mid", tag: Tag = "h2", className, id }: PropsTitulo) => {
    return (
        <Tag id={id} className={classNames(styles.title, styles[variant], className)}>
            {children}
        </Tag>
    );
};
export default Titulo;
