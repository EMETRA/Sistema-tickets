"use client";
import { useState } from "react";
import { fn_obtenerMensajeErrorConsulta, useConsultaPlataforma } from "@/compartido/plataforma/consulta";
import { useRouter } from "next/navigation";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import type { RegistroPlataforma } from "@/compartido/plataforma/tipos";
import { DetalleRegistro } from "@/features/registros/componentes/EspacioRecurso/DetalleRegistro";
import { EditorRegistro } from "@/features/registros/componentes/EspacioRecurso/EditorRegistro";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";
export function PaginaRegistro({ type, id }: { type: string; id: string }) {
    const { data: v_datos, loading: v_estaCargando, error: v_error } = usePlataforma(),
        v_enrutador = useRouter(),
        [v_estaEditando, fn_asignarEstaEditando] = useState(false);
    const v_consulta = useConsultaPlataforma<RegistroPlataforma>(
        v_datos?.definitions[type]?.actions?.LEER
            ? "/records/" + encodeURIComponent(type) + "/" + encodeURIComponent(id)
            : null,
    );
    const v_registro = v_consulta.data ?? null;
    const v_fallo = v_consulta.error ? fn_obtenerMensajeErrorConsulta(v_consulta.error) : "";
    if (v_estaCargando && !v_datos) return <Esqueleto variant="detail" label="Cargando ficha…" />;
    if (v_error || v_fallo || !v_datos?.definitions[type]?.actions?.LEER)
        return (
            <p className={styles.error} role="alert">
                {v_error || v_fallo || "No tienes permiso para consultar este registro."}
            </p>
        );
    const v_grupo =
            type === "modulos"
                ? "accesos"
                : type === "solicitudes"
                  ? "solicitudes"
                  : v_datos.definitions[type].group,
        fn_cerrar = () => v_enrutador.push("/espacio/" + v_grupo);
    return (
        <section>
            <h2>Ficha del registro</h2>
            {v_registro &&
                (!v_estaEditando ? (
                    <DetalleRegistro
                        type={type}
                        record={v_registro}
                        onClose={fn_cerrar}
                        onEdit={() => fn_asignarEstaEditando(true)}
                        onChanged={() => void v_consulta.refetch()}
                    />
                ) : (
                    <EditorRegistro
                        type={type}
                        record={v_registro}
                        onClose={() => fn_asignarEstaEditando(false)}
                        onSaved={() => fn_asignarEstaEditando(false)}
                    />
                ))}
        </section>
    );
}
