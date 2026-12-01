"use client";

import React from "react";
import classNames from "classnames";
import { Boton } from "../Boton";
import { PropsPestanaBoton } from "./tipos";
import styles from "./PestanaBoton.module.scss";

export const PestanaBoton: React.FC<PropsPestanaBoton> = ({
    options,
    value,
    onChange,
    disabled = false,
    className,
}) => {
    const fn_manejarClic = (optionValue: string) => {
        if (!disabled) onChange(optionValue);
    };

    return (
        <div
            className={classNames(
                styles.group,
                {
                    [styles.disabled]: disabled,
                },
                className,
            )}
        >
            {options.map((option) => {
                const v_estaSeleccionado = option.value === value;

                return (
                    <Boton
                        key={option.value}
                        variant={v_estaSeleccionado ? "contained" : "text"}
                        color="default"
                        icon={option.icon}
                        left={Boolean(option.icon)}
                        onClick={() => fn_manejarClic(option.value)}
                        state={disabled ? "disabled" : "default"}
                        className={classNames(styles.button, {
                            [styles.selected]: v_estaSeleccionado,
                            [styles.unselected]: !v_estaSeleccionado,
                        })}
                    >
                        {option.label}
                    </Boton>
                );
            })}
        </div>
    );
};

export default PestanaBoton;
