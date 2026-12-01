import { PropsTexto } from "./tipos";
import styles from "./Texto.module.scss";
import classNames from "classnames";

export const Texto = ({ children, variant = "body", className }: PropsTexto) => {
    return <p className={classNames(styles.text, styles[variant], className)}>{children}</p>;
};
export default Texto;
