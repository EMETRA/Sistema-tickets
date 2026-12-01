"use client";

import React from "react";
import { PropsBarraAlerta } from "./tipos";
import styles from "./BarraAlerta.module.scss";
import classNames from "classnames";

const BarraAlerta = ({ duration, color, className }: PropsBarraAlerta) => {
    const v_estilosDinamicos: React.CSSProperties = {
        animationDuration: `${duration}s`,
        ...(color && { backgroundColor: color }),
    };

    return (
        <div className={classNames(styles.container, className)} role="progressbar">
            <div className={styles.bar} style={v_estilosDinamicos} />
        </div>
    );
};

export default BarraAlerta;
