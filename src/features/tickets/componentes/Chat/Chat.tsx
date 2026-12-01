"use client";

import React, { useEffect, useRef } from "react";

import { MessageText } from "@/features/tickets/componentes/MessageText";
import { SendMessage } from "@/features/tickets/componentes/SendMessage";
import { FileViewer, type ViewedFile } from "@/components/organisms/FileViewer/FileViewer";
import { useState } from "react";

import styles from "./Chat.module.scss";
import { ChatProps } from "./types";

import { useGetTicketMessages } from "@/features/tickets/hooks/useGetTicketMessages";
import { useSendTicketMessage } from "@/features/tickets/hooks/useSendTicketMessage";
import { useAuthStore } from "@/compartido/estado/useAuthStore";
import { Skeleton } from "@/components/atoms/Skeleton";

const Chat: React.FC<ChatProps> = ({ ticketId, classname, onOpenFile }) => {
    const [viewedFile, setViewedFile] = useState<ViewedFile | null>(null);
    const userId = useAuthStore((state) => state.getUserId());
    const messagesContainerRef = useRef<HTMLDivElement>(null);
    const {
        data: ticketMessages,
        loading: isTicketMessagesLoading,
        error: messagesError,
        refetch,
    } = useGetTicketMessages(ticketId);
    const { sendMessage, loading: isSending } = useSendTicketMessage();

    useEffect(() => {
        if (messagesContainerRef.current && ticketMessages.length > 0) {
            messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
        }
    }, [ticketMessages]);

    const handleSendMessage = async (message: string, files: File[]) => {
        if (!message.trim()) return;

        try {
            await sendMessage(
                {
                    ticketId: Number(ticketId),
                    usuarioId: Number(userId),
                    textoMensaje: message,
                },
                files.length > 0 ? files : undefined,
            );
            await refetch();
        } catch (err) {
            console.error("Error al enviar mensaje:", err);
            throw err;
        }
    };

    return (
        <div className={`${styles.chatContainer} ${classname}`}>
            {viewedFile && (
                <FileViewer
                    key={viewedFile.id}
                    ticketId={ticketId}
                    file={viewedFile}
                    onClose={() => setViewedFile(null)}
                />
            )}
            {messagesError && (
                <p role="alert" className={styles.error}>
                    No se pudo cargar la conversación.{" "}
                    <button onClick={() => void refetch()}>Reintentar conversación</button>
                </p>
            )}
            <div className={styles.messagesContainer} ref={messagesContainerRef}>
                {isTicketMessagesLoading ? (
                    <Skeleton variant="list" rows={3} label="Cargando mensajes…" />
                ) : ticketMessages.length === 0 ? (
                    !messagesError && (
                        <p className={styles.empty}>Todavía no hay comentarios en este ticket.</p>
                    )
                ) : (
                    ticketMessages.map((message, index) => {
                        const name = message.nombre_usuario?.trim() || `Usuario ${message.usuario}`;
                        return (
                            <MessageText
                                key={index}
                                text={message.textoMensaje}
                                files={message.archivos.map((archivo) => ({
                                    id: archivo.id,
                                    name: archivo.nombreArchivo || "Archivo adjunto",
                                    onClick: () =>
                                        (onOpenFile || setViewedFile)({
                                            id: archivo.id,
                                            name: archivo.nombreArchivo || "Archivo adjunto",
                                        }),
                                }))}
                                timestamp={message.fechaEnvio}
                                userName={name}
                                avatarProps={{
                                    initials:
                                        name.charAt(0).toUpperCase() +
                                        (name.split(" ")[1]?.charAt(0).toUpperCase() || ""),
                                }}
                            />
                        );
                    })
                )}
            </div>
            <SendMessage onSend={handleSendMessage} className={styles.inputContainer} disabled={isSending} />
        </div>
    );
};

export default Chat;
