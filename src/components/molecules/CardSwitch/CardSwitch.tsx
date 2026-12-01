import { PropsTarjetaInterruptor } from "./types";
import styles from "./CardSwitch.module.scss";
import classNames from "classnames";
import { Boton } from "../../atoms/Button";

export const TarjetaInterruptor = ({
    options,
    value,
    onChange,
    className,
    fullWidth = false,
}: PropsTarjetaInterruptor) => {
    return (
        <div className={classNames(styles.cardSwitch, { [styles.fullWidth]: fullWidth }, className)}>
            {options.map((option) => {
                const v_estaActivo = value === option.value;

                return (
                    <Boton
                        key={option.value}
                        variant={v_estaActivo ? "contained" : "outlined"}
                        color={v_estaActivo ? "default" : "cancel"}
                        onClick={() => onChange(option.value)}
                        className={classNames(styles.switchButton, { [styles.active]: v_estaActivo })}
                        fullWidth={fullWidth}
                    >
                        {option.label}
                    </Boton>
                );
            })}
        </div>
    );
};

export default TarjetaInterruptor;
