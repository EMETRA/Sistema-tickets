import type { Meta } from "@storybook/nextjs-vite";
import { ModalSeleccionUsuario } from "./ModalSeleccionUsuario";
import { Boton } from "../../../../components/atoms/Boton";
import { Texto } from "../../../../components/atoms/Texto";
import { useEffect, useState } from "react";

// El módulo de datos ficticios original ya no existe; la historia usa los suyos.
type UsuarioAsignable = { id: string; workstation: string; userInfo: { userName: string } };
const fn_obtenerUsuariosFicticiosAsignables = async (): Promise<UsuarioAsignable[]> => [
    { id: "1", workstation: "Soporte técnico", userInfo: { userName: "Técnico ficticio" } },
    { id: "2", workstation: "Desarrollo", userInfo: { userName: "Desarrolladora ficticia" } },
];

const META: Meta<typeof ModalSeleccionUsuario> = {
    title: "Molecules/ModalSeleccionUsuario",
    component: ModalSeleccionUsuario,
};

export default META;

export const EjemploInteractivo = () => {
    const [v_estaAbierto, fn_asignarEstaAbierto] = useState(false);
    const [v_todosUsuarios, fn_asignarTodosUsuarios] = useState<UsuarioAsignable[]>([]);
    const [v_usuarioAsignado, fn_asignarUsuarioAsignado] = useState<UsuarioAsignable | null>(null);

    useEffect(() => {
        const fn_cargarUsuarios = async () => {
            const v_usuarios = await fn_obtenerUsuariosFicticiosAsignables();
            fn_asignarTodosUsuarios(v_usuarios);
        };

        fn_cargarUsuarios();
    }, []);

    const fn_manejarConfirmacion = (selectedUserId: string) => {
        const v_usuario = v_todosUsuarios.find((item) => item.id === selectedUserId) || null;
        fn_asignarUsuarioAsignado(v_usuario);
        fn_asignarEstaAbierto(false);
    };

    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                gap: "20px",
                padding: "20px",
            }}
        >
            <Boton onClick={() => fn_asignarEstaAbierto(true)}>Asignar usuario</Boton>

            {v_usuarioAsignado ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    <Texto variant="caption">Usuario asignado:</Texto>
                    <Texto variant="body">
                        <strong>{v_usuarioAsignado.userInfo.userName}</strong> —{" "}
                        {v_usuarioAsignado.workstation}
                    </Texto>
                </div>
            ) : (
                <Texto variant="caption">Sin usuario asignado</Texto>
            )}

            <ModalSeleccionUsuario
                isOpen={v_estaAbierto}
                onClose={() => fn_asignarEstaAbierto(false)}
                onConfirm={fn_manejarConfirmacion}
            />
        </div>
    );
};
