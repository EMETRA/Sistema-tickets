"use client";

import classNames from "classnames";
import styles from "./AccionesFormulario.module.scss";
import { PropsAccionesFormulario } from "./tipos";

const AccionesFormulario: React.FC<PropsAccionesFormulario> = ({ children, align = "right", className }) => {
    return (
        <div className={classNames(styles.FormActions, styles[`FormActions--${align}`], className)}>
            {children}
        </div>
    );
};

export default AccionesFormulario;
