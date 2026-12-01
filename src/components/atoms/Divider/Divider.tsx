import React from "react";
import styles from "./Divider.module.scss";
import classNames from "classnames";

interface PropsDivisor {
    orientation?: "horizontal" | "vertical";
    className?: string;
}

export const Divisor = ({ orientation = "horizontal", className }: PropsDivisor) => {
    return <div className={classNames(styles.divider, styles[orientation], className)} role="separator" />;
};

export default Divisor;
