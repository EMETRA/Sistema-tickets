"use client";

import React, { useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import { Markdown } from "tiptap-markdown";
import classNames from "classnames";
import styles from "./CampoTextoEnriquecido.module.scss";
import { PropsCampoTextoEnriquecido } from "./tipos";
import { BarraHerramientasTextoEnriquecido } from "./BarraHerramientasTextoEnriquecido";

interface AlmacenamientoMarkdown {
    markdown: {
        getMarkdown: () => string;
    };
}

export const CampoTextoEnriquecido: React.FC<PropsCampoTextoEnriquecido> = ({
    value,
    onChange,
    className,
    placeholder,
    id,
    label,
    readOnly = false,
}) => {
    const v_editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: false,
                codeBlock: false,
                blockquote: false,
            }),
            Underline,
            Markdown.configure({
                bulletListMarker: "-", // Sincronizado con tu preferencia de guiones
            }),
        ],
        content: value,
        editable: !readOnly,
        immediatelyRender: false,
        editorProps: {
            attributes: {
                class: styles.editorContent,
                ...(id ? { id } : {}),
                "aria-label": label || "Descripción del problema",
            },
        },
        onUpdate: ({ editor }) => {
            const v_almacenamiento = editor.storage as unknown as AlmacenamientoMarkdown;
            const v_markdown = v_almacenamiento.markdown.getMarkdown();
            onChange(v_markdown);
        },
    });

    useEffect(() => {
        v_editor?.setEditable(!readOnly, false);
    }, [v_editor, readOnly]);

    // Sincronización robusta con el estado externo
    useEffect(() => {
        if (!v_editor) return;
        const v_almacenamiento = v_editor.storage as unknown as AlmacenamientoMarkdown;
        const v_markdown = v_almacenamiento.markdown.getMarkdown();

        // Solo actualizamos si el cambio viene de afuera y es distinto
        if (value !== v_markdown) {
            v_editor.commands.setContent(value);
        }
    }, [value, v_editor]);

    if (!v_editor) return null;

    return (
        <div className={classNames(styles.RichTextField, className)}>
            <fieldset disabled={readOnly} className={styles.toolbarControls}>
                <BarraHerramientasTextoEnriquecido editor={v_editor} />
            </fieldset>
            <div className={styles.editorContainer}>
                <EditorContent editor={v_editor} placeholder={placeholder} />
            </div>
        </div>
    );
};

export default CampoTextoEnriquecido;
