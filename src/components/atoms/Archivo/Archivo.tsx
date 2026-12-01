import React from "react";

import { Icono } from "@/components/atoms/Icono";
import { Texto } from "@/components/atoms/Texto";

import classNames from "classnames";
import styles from "./Archivo.module.scss";
import { PropsArchivo } from "./tipos";

const fn_obtenerIconoArchivo = (filename: string): { icon: string; color?: string } => {
    const v_externo = filename.split(".").pop()?.toLowerCase();
    switch (v_externo) {
        case "pdf":
            return { icon: "file-pdf-solid-full", color: "#E63946" };
        case "doc":
        case "docx":
            return { icon: "docx" };
        case "xls":
        case "xlsx":
        case "csv":
            return { icon: "xlsx" };
        case "ppt":
        case "pptx":
            return { icon: "ppt" };
        case "jpg":
        case "jpeg":
        case "png":
        case "gif":
            return { icon: "image" };
        default:
            return { icon: "archivo" };
    }
};

const Archivo: React.FC<PropsArchivo> = ({
    id,
    name,
    onClick,
    variant = "contained",
    download = false,
    className,
}) => {
    const { icon: v_icono, color: v_color } = fn_obtenerIconoArchivo(name);

    return (
        <button
            type="button"
            aria-label={name}
            className={classNames(styles.File, { [styles.outlined]: variant === "outlined" }, className)}
            onClick={() => onClick(id)}
        >
            <Icono name={v_icono} color={v_color} raw />
            <Texto variant="body">{name}</Texto>
            {download && <Icono name="download-solid" color="currentColor" size={24} raw />}
        </button>
    );
};

export default Archivo;
