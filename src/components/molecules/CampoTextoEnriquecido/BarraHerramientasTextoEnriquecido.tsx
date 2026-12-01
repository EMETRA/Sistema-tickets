"use client";

import React, { useEffect, useState } from "react";
import { Editor } from "@tiptap/react";
import { Icono } from "../../atoms/Icono";
import classNames from "classnames";
import styles from "./CampoTextoEnriquecido.module.scss";

export const BarraHerramientasTextoEnriquecido = ({ editor }: { editor: Editor }) => {
    const [, fn_asignarActualizacion] = useState(0);

    useEffect(() => {
        if (!editor) return;

        const fn_obtenerManejador = () => fn_asignarActualizacion((prev) => prev + 1);

        // Escuchamos transacciones para actualizar el estado visual de los botones
        editor.on("transaction", fn_obtenerManejador);
        return () => {
            editor.off("transaction", fn_obtenerManejador);
        };
    }, [editor]);

    if (!editor) return null;

    const v_botones = [
        { icon: "letra-b", action: () => editor.chain().focus().toggleBold().run(), name: "bold" },
        { icon: "fuente-cursiva", action: () => editor.chain().focus().toggleItalic().run(), name: "italic" },
        { icon: "subrayar", action: () => editor.chain().focus().toggleUnderline().run(), name: "underline" },
        { icon: "tachado", action: () => editor.chain().focus().toggleStrike().run(), name: "strike" },
        {
            icon: "bullet-list",
            action: () => editor.chain().focus().toggleBulletList().run(),
            name: "bulletList",
        },
    ];

    return (
        <div className={styles.toolbar}>
            {v_botones.map((btn, i) => (
                <button
                    key={i}
                    type="button"
                    onClick={btn.action}
                    className={classNames(styles.toolBtn, {
                        [styles.active]: editor.isActive(btn.name),
                    })}
                >
                    <Icono name={btn.icon} size={10} />
                </button>
            ))}
        </div>
    );
};
