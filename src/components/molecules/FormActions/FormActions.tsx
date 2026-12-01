"use client";

import classNames from "classnames";
import styles from "./FormActions.module.scss";
import { PropsAccionesFormulario } from "./types";

const AccionesFormulario: React.FC<PropsAccionesFormulario> = ({ children, align = "right", className }) => {
    return (
        <div className={classNames(styles.FormActions, styles[`FormActions--${align}`], className)}>
            {children}
        </div>
    );
};

export default AccionesFormulario;
