"use client";

import React, { useEffect, useMemo, useState } from "react";
import classNames from "classnames";
import { VentanaEmergente } from "@/components/atoms/VentanaEmergente";
import { Titulo } from "@/components/atoms/Titulo";
import { Texto } from "@/components/atoms/Texto";
import { Entrada } from "@/components/atoms/Entrada";
import { Icono } from "@/components/atoms/Icono";
import { ChipUsuario } from "@/components/atoms/ChipUsuario";
import { Boton } from "@/components/atoms/Boton";
import { Divisor } from "@/components/atoms/Divisor";
import { useObtenerUsuarios } from "@/features/tickets/hooks/useObtenerUsuarios";
import type { Usuario } from "@/features/tickets/servicios/graphql/usuarios.tipos";

import { useAlmacenAutenticacion } from "@/compartido/estado/useAlmacenAutenticacion";

import { PropsModalSeleccionUsuario } from "./tipos";
import styles from "./ModalSeleccionUsuario.module.scss";

export const ModalSeleccionUsuario = ({ isOpen, onClose, onConfirm }: PropsModalSeleccionUsuario) => {
    const [v_idUsuarioSeleccionado, fn_asignarIdUsuarioSeleccionado] = useState("");
    const [v_terminoBusqueda, fn_asignarTerminoBusqueda] = useState("");
    // Término con espera de 300 ms para no filtrar en cada tecla.
    const [v_terminoRetardado, fn_asignarTerminoRetardado] = useState("");
    const {
        data: v_listaUsuarios,
        loading: v_estaCargandoUsuarios,
        error: v_errorConsultaUsuarios,
    } = useObtenerUsuarios();
    const v_errorUsuarios = v_errorConsultaUsuarios?.message || "";

    const { getUserId: fn_obtenerIdUsuario } = useAlmacenAutenticacion();
    const v_idUsuarioActual = fn_obtenerIdUsuario() || "1";

    useEffect(() => {
        const v_idRetardo = setTimeout(
            () => fn_asignarTerminoRetardado(v_terminoBusqueda.trim().toLowerCase()),
            300,
        );
        return () => clearTimeout(v_idRetardo);
    }, [v_terminoBusqueda]);

    const v_usuarios: Usuario[] = useMemo(() => {
        const v_usuariosTecnico = v_listaUsuarios.filter(
            (user) => user.rol === "TECNICO" || user.rol === "DESARROLLADOR",
        );
        return v_terminoRetardado
            ? v_usuariosTecnico.filter(
                  (u) =>
                      u.name.toLowerCase().includes(v_terminoRetardado) ||
                      u.email.toLowerCase().includes(v_terminoRetardado),
              )
            : v_usuariosTecnico;
    }, [v_listaUsuarios, v_terminoRetardado]);
    // La selección solo vale si la persona sigue en la lista filtrada.
    const v_idSeleccionadoEfectivo = v_usuarios.some((user) => user.id === v_idUsuarioSeleccionado)
        ? v_idUsuarioSeleccionado
        : "";

    const fn_manejarConfirmacion = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();

        if (v_idSeleccionadoEfectivo) {
            onConfirm(v_idSeleccionadoEfectivo);
            fn_asignarIdUsuarioSeleccionado("");
            fn_asignarTerminoBusqueda("");
        }
    };

    return (
        <VentanaEmergente isOpen={isOpen} onClose={onClose} position="center" className={styles.popOver}>
            <div className={styles.modalCard}>
                <div className={styles.header}>
                    <Titulo variant="mid">Asignar a un usuario</Titulo>
                    <Texto variant="caption">
                        El usuario seleccionado sera asignado a este ticket, se le enviara un correo para
                        informale.
                    </Texto>
                    <Entrada
                        placeholder="Buscar"
                        value={v_terminoBusqueda}
                        onChange={(event) => fn_asignarTerminoBusqueda(event.target.value)}
                        icon={<Icono name="magnifying-glass-solid" variant="status" size={15} />}
                        showIconLeft
                    />
                </div>
                <div className={styles.usersContainer}>
                    {v_estaCargandoUsuarios && <Texto variant="caption">Buscando usuarios...</Texto>}
                    {!v_estaCargandoUsuarios && v_errorUsuarios && (
                        <Texto variant="caption">{v_errorUsuarios}</Texto>
                    )}
                    {!v_estaCargandoUsuarios && !v_errorUsuarios && !v_usuarios && (
                        <Texto variant="caption">No se encontraron usuarios para tu busqueda.</Texto>
                    )}
                    {v_usuarios && v_usuarios.length > 0
                        ? v_usuarios.map((user) => (
                              <div
                                  key={user.id}
                                  onClick={() => fn_asignarIdUsuarioSeleccionado(user.id)}
                                  className={classNames(styles.userItem, {
                                      [styles.selected]: v_idSeleccionadoEfectivo === user.id,
                                  })}
                              >
                                  <ChipUsuario
                                      userName={user.name}
                                      avatarProps={
                                          user.avatar
                                              ? { src: user.avatar }
                                              : { initials: user.name?.charAt(0) ?? "U" }
                                      }
                                  />
                                  {v_idUsuarioActual === user.id && <Texto variant="caption">(Tu)</Texto>}
                                  <Texto variant="body">{user.email}</Texto>
                              </div>
                          ))
                        : !v_estaCargandoUsuarios && (
                              <Texto variant="caption">No se encontraron usuarios para tu busqueda.</Texto>
                          )}
                </div>
                <Divisor />
                <div className={styles.actions}>
                    <Boton variant="outlined" color="cancel" onClick={onClose}>
                        Cancelar
                    </Boton>
                    <Boton
                        onClick={fn_manejarConfirmacion}
                        state={v_idSeleccionadoEfectivo && !v_estaCargandoUsuarios ? "default" : "disabled"}
                    >
                        Asignar
                    </Boton>
                </div>
            </div>
        </VentanaEmergente>
    );
};

export default ModalSeleccionUsuario;
