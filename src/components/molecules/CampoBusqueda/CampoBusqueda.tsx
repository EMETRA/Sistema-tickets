"use client";
import classNames from "classnames";
import styles from "./CampoBusqueda.module.scss";
import { PropsCampoBusqueda } from "./tipos";
import { Entrada } from "../../atoms/Entrada";
import { BotonIcono } from "../../atoms/BotonIcono";

const CampoBusqueda: React.FC<PropsCampoBusqueda> = ({
    value,
    placeholder,
    disabled = false,
    onChange,
    onSearch,
    className,
}) => {
    return (
        <form
            className={classNames(styles.SearchField, className)}
            onSubmit={(e) => {
                e.preventDefault();
                onSearch();
            }}
        >
            <div className={styles.inputWrapper}>
                <Entrada
                    value={value}
                    placeholder={placeholder}
                    onChange={(e) => onChange(e.target.value)}
                    className={styles.input}
                    disabled={disabled}
                />

                <BotonIcono
                    icon="magnifying-glass-solid"
                    iconColor="#000000"
                    borderless
                    type="submit"
                    disabled={disabled}
                    className={styles.searchButton}
                />
            </div>
        </form>
    );
};

export default CampoBusqueda;
