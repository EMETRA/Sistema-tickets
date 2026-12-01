"use client";

import React, { useEffect, useRef } from "react";

import { TextoMensaje } from "@/features/tickets/componentes/TextoMensaje";
import { EnviarMensaje } from "@/features/tickets/componentes/EnviarMensaje";
import { VisorArchivo, type ArchivoVisto } from "@/components/organisms/VisorArchivo/VisorArchivo";
import { useState } from "react";

import styles from "./Chat.module.scss";
import { PropsChat } from "./tipos";

import { useObtenerMensajesTicket } from "@/features/tickets/hooks/useObtenerMensajesTicket";
import { useEnviarMensajeTicket } from "@/features/tickets/hooks/useEnviarMensajeTicket";
import { useAlmacenAutenticacion } from "@/compartido/estado/useAlmacenAutenticacion";
import { Esqueleto } from "@/components/atoms/Esqueleto";

const Chat: React.FC<PropsChat> = ({ ticketId, classname, onOpenFile }) => {
    const [v_archivoVisto, fn_asignarArchivoVisto] = useState<ArchivoVisto | null>(null);
    const v_idUsuario = useAlmacenAutenticacion((state) => state.getUserId());
    const v_refContenedorMensajes = useRef<HTMLDivElement>(null);
    const {
        data: v_mensajesTicket,
        loading: v_estaCargandoMensajesTicket,
        error: v_errorMensajes,
        refetch: fn_recargar,
    } = useObtenerMensajesTicket(ticketId);
    const { sendMessage: fn_enviarMensaje, loading: v_estaEnviando } = useEnviarMensajeTicket();

    useEffect(() => {
        if (v_refContenedorMensajes.current && v_mensajesTicket.length > 0) {
            v_refContenedorMensajes.current.scrollTop = v_refContenedorMensajes.current.scrollHeight;
        }
    }, [v_mensajesTicket]);

    const fn_manejarEnvioMensaje = async (message: string, files: File[]) => {
        if (!message.trim()) return;

        try {
            await fn_enviarMensaje(
                {
                    ticketId: Number(ticketId),
                    usuarioId: Number(v_idUsuario),
                    textoMensaje: message,
                },
                files.length > 0 ? files : undefined,
            );
            await fn_recargar();
        } catch (err) {
            console.error("Error al enviar mensaje:", err);
            throw err;
        }
    };

    return (
        <div className={`${styles.chatContainer} ${classname}`}>
            {v_archivoVisto && (
                <VisorArchivo
                    key={v_archivoVisto.id}
                    ticketId={ticketId}
                    file={v_archivoVisto}
                    onClose={() => fn_asignarArchivoVisto(null)}
                />
            )}
            {v_errorMensajes && (
                <p role="alert" className={styles.error}>
                    No se pudo cargar la conversación.{" "}
                    <button onClick={() => void fn_recargar()}>Reintentar conversación</button>
                </p>
            )}
            <div className={styles.messagesContainer} ref={v_refContenedorMensajes}>
                {v_estaCargandoMensajesTicket ? (
                    <Esqueleto variant="list" rows={3} label="Cargando mensajes…" />
                ) : v_mensajesTicket.length === 0 ? (
                    !v_errorMensajes && (
                        <p className={styles.empty}>Todavía no hay comentarios en este ticket.</p>
                    )
                ) : (
                    v_mensajesTicket.map((message, index) => {
                        const v_nombre = message.nombre_usuario?.trim() || `Usuario ${message.usuario}`;
                        return (
                            <TextoMensaje
                                key={index}
                                text={message.textoMensaje}
                                files={message.archivos.map((archivo) => ({
                                    id: archivo.id,
                                    name: archivo.nombreArchivo || "Archivo adjunto",
                                    onClick: () =>
                                        (onOpenFile || fn_asignarArchivoVisto)({
                                            id: archivo.id,
                                            name: archivo.nombreArchivo || "Archivo adjunto",
                                        }),
                                }))}
                                timestamp={message.fechaEnvio}
                                userName={v_nombre}
                                avatarProps={{
                                    initials:
                                        v_nombre.charAt(0).toUpperCase() +
                                        (v_nombre.split(" ")[1]?.charAt(0).toUpperCase() || ""),
                                }}
                            />
                        );
                    })
                )}
            </div>
            <EnviarMensaje
                onSend={fn_manejarEnvioMensaje}
                className={styles.inputContainer}
                disabled={v_estaEnviando}
            />
        </div>
    );
};

export default Chat;
