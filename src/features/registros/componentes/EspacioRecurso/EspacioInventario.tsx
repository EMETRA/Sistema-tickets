"use client";
import { useState } from "react";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import { fn_consultarPlataforma } from "@/compartido/plataforma/cliente";
import type { RegistroPlataforma } from "@/compartido/plataforma/tipos";
import { fn_obtenerInventarioInicial, type ElementoInventario } from "./SelectorInventario";
import { EditorRegistro } from "./EditorRegistro";
import { InventarioActivos } from "@/features/infraestructura/componentes/PanelActivos/InventarioActivos";
import { DetalleRegistro } from "./DetalleRegistro";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
export function EspacioInventario({
    type = "activos",
    equipoId,
    usuarioId,
    empleado,
    onSaved,
}: {
    type?: string;
    equipoId?: string;
    usuarioId?: string;
    empleado?: number;
    onSaved?: () => void;
}) {
    const { data: v_datos } = usePlataforma();
    const [v_elemento, fn_asignarElemento] = useState<ElementoInventario | null>(null),
        [v_registro, fn_asignarRegistro] = useState<RegistroPlataforma | null>(null),
        [v_estaEditando, fn_asignarEstaEditando] = useState(false),
        [v_revision, fn_asignarRevision] = useState(0),
        [v_error, fn_asignarError] = useState("");
    const v_definicion = v_datos?.definitions[type];
    if (!v_definicion?.actions.LEER)
        return <p className={styles.muted}>No tienes permiso para consultar el inventario institucional.</p>;
    async function fn_abrir(id: string) {
        fn_asignarError("");
        try {
            fn_asignarRegistro(await fn_consultarPlataforma<RegistroPlataforma>(`/records/${type}/${id}`));
        } catch (e) {
            fn_asignarError(e instanceof Error ? e.message : "No se pudo abrir la ficha técnica.");
        }
    }
    return (
        <>
            {v_error && (
                <p role="alert" className={styles.error}>
                    {v_error}
                </p>
            )}
            {
                <InventarioActivos
                    key={v_revision}
                    type={type}
                    equipoId={equipoId}
                    usuarioId={usuarioId}
                    empleado={empleado}
                    onSelect={
                        v_definicion.actions.INSERTAR
                            ? (i) => {
                                  fn_asignarElemento(i);
                                  fn_asignarRegistro(null);
                                  fn_asignarEstaEditando(true);
                              }
                            : undefined
                    }
                    onOpen={(id) => void fn_abrir(id)}
                />
            }
            {v_estaEditando && (
                <EditorRegistro
                    type={type}
                    record={v_registro || undefined}
                    initial={v_elemento ? fn_obtenerInventarioInicial(v_elemento, type) : undefined}
                    initialName={
                        v_elemento
                            ? v_elemento.descripcion.slice(0, 200) || `Bien ${v_elemento.numeroInventario}`
                            : undefined
                    }
                    onClose={() => {
                        fn_asignarEstaEditando(false);
                        fn_asignarElemento(null);
                    }}
                    onSaved={() => {
                        fn_asignarEstaEditando(false);
                        fn_asignarElemento(null);
                        fn_asignarRegistro(null);
                        fn_asignarRevision((v) => v + 1);
                        onSaved?.();
                    }}
                />
            )}
            {v_registro && !v_estaEditando && (
                <DetalleRegistro
                    type={type}
                    record={v_registro}
                    onClose={() => fn_asignarRegistro(null)}
                    onEdit={(r) => {
                        fn_asignarElemento(null);
                        fn_asignarRegistro(r);
                        fn_asignarEstaEditando(true);
                    }}
                    onChanged={() => fn_asignarRevision((v) => v + 1)}
                />
            )}
        </>
    );
}
