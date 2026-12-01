"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fn_obtenerClavePlataforma, fn_obtenerMensajeErrorConsulta } from "@/compartido/plataforma/consulta";
import { Boton } from "@/components/atoms/Boton";
import { fn_consultarPlataforma } from "@/compartido/plataforma/cliente";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import type { RegistroPlataforma } from "@/compartido/plataforma/tipos";
import { EditorRegistro } from "@/features/registros/componentes/EspacioRecurso/EditorRegistro";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";

import localStyles from "./CatalogoFuente.module.scss";

type Elemento = {
    owner?: string;
    objetos?: number;
    invalidos?: number;
    nombre?: string;
    nombreCompleto?: string;
    url?: string;
    descripcion?: string;
    ramaPredeterminada?: string;
    privado?: boolean;
    archivado?: boolean;
};
type Catalogo = {
    items: Elemento[];
    disponible?: boolean;
    estado?: string;
    organizaciones?: string[];
    organizacion?: string;
    limitado?: boolean;
    hayMas?: boolean;
};
const ERRORES: Record<string, string> = {
    SIN_CREDENCIAL:
        "GitHub aún no está conectado. Configura la credencial de solo lectura en api-tickets; después vuelve a consultar.",
    SIN_ACCESO:
        "La credencial no tiene acceso a la organización. Revisa sus repositorios autorizados y la autorización de la organización.",
    NO_ENCONTRADO_O_SIN_ACCESO:
        "La organización no está disponible para la integración. Revisa el nombre y su acceso.",
    LIMITE_GITHUB: "GitHub alcanzó el límite de consultas. Intenta más tarde.",
    NO_DISPONIBLE: "No se pudo consultar GitHub. Vuelve a intentar.",
};
export function CatalogoFuente({
    kind,
    onLinked,
}: {
    kind: "oracle" | "github";
    onLinked: (record: RegistroPlataforma) => void;
}) {
    const { data: v_datos } = usePlataforma();
    const [v_borrador, fn_asignarBorrador] = useState(""),
        [v_consulta, fn_asignarConsulta] = useState(""),
        [v_pagina, fn_asignarPagina] = useState(1),
        [v_organizacion, fn_asignarOrganizacion] = useState("");
    const [v_editando, fn_asignarEditando] = useState<Elemento | null>(null);
    const v_tipo = kind === "oracle" ? "esquemas" : "repositorios";
    const v_parametrosFuente = new URLSearchParams({ q: v_consulta });
    if (kind === "github") {
        v_parametrosFuente.set("pagina", String(v_pagina));
        if (v_organizacion) v_parametrosFuente.set("organizacion", v_organizacion);
    }
    const v_fuente = useQuery({
        queryKey: fn_obtenerClavePlataforma("/sources/" + kind + "?" + v_parametrosFuente),
        enabled: !!v_datos?.actor.admin,
        queryFn: async ({ signal }) => {
            const v_valor = await fn_consultarPlataforma<Catalogo>(
                "/sources/" + kind + "?" + v_parametrosFuente,
                { signal },
            );
            if (!Array.isArray(v_valor.items))
                throw new Error("La fuente devolvió un formato inesperado. Reintenta la consulta.");
            return v_valor;
        },
    });
    const v_resultado = v_fuente.data ?? null;
    const v_estaCargando = v_fuente.isFetching;
    const v_error = v_fuente.error
        ? fn_obtenerMensajeErrorConsulta(v_fuente.error, "No se pudo consultar la fuente")
        : "";
    if (!v_datos?.actor.admin) return null;
    const v_estaConectado = v_resultado && v_resultado.disponible !== false;
    return (
        <section
            className={styles.card}
            aria-label={
                kind === "oracle" ? "Esquemas disponibles en Oracle" : "Repositorios disponibles en GitHub"
            }
        >
            <h2>
                {kind === "oracle" ? "Esquemas disponibles en Oracle" : "Repositorios disponibles en GitHub"}
            </h2>
            <p className={styles.muted}>
                {kind === "oracle"
                    ? "Consulta los esquemas de aplicaciones visibles para la cuenta del API, sin vistas DBA ni lectura de datos de sus tablas."
                    : "Consulta los repositorios que autoriza la credencial de la organización. Vincular uno no cambia su código ni sus permisos en GitHub."}
            </p>
            <form
                className={styles.toolbar}
                onSubmit={(e) => {
                    e.preventDefault();
                    fn_asignarConsulta(v_borrador.trim());
                    fn_asignarPagina(1);
                    void v_fuente.refetch();
                }}
            >
                {!!v_resultado?.organizaciones && v_resultado.organizaciones.length > 1 && (
                    <label className={`${styles.search} ${localStyles.queryField}`}>
                        Organización
                        <select
                            className={styles.control}
                            value={v_organizacion || v_resultado.organizacion}
                            onChange={(e) => {
                                fn_asignarOrganizacion(e.target.value);
                                fn_asignarPagina(1);
                            }}
                        >
                            {v_resultado.organizaciones.map((value) => (
                                <option key={value}>{value}</option>
                            ))}
                        </select>
                    </label>
                )}
                <label className={`${styles.search} ${localStyles.queryField}`}>
                    {kind === "oracle" ? "Buscar esquema" : "Buscar repositorio"}
                    <input
                        className={styles.control}
                        value={v_borrador}
                        maxLength={kind === "oracle" ? 128 : 100}
                        onChange={(e) => fn_asignarBorrador(e.target.value)}
                        placeholder={kind === "oracle" ? "Ej. ADMEMETRAIT" : "Ej. api-tickets"}
                    />
                </label>
                <Boton type="submit" variant="outlined" state={v_estaCargando ? "disabled" : "default"}>
                    Consultar fuente
                </Boton>
            </form>
            {v_estaCargando && <p role="status">Consultando {kind === "oracle" ? "Oracle" : "GitHub"}…</p>}
            {v_error && (
                <p role="alert" className={styles.error}>
                    {v_error}
                </p>
            )}
            {v_resultado?.disponible === false && (
                <p role="status" className={localStyles.notice}>
                    {ERRORES[v_resultado.estado || ""] || ERRORES.NO_DISPONIBLE}
                </p>
            )}
            {v_estaConectado && (
                <>
                    {!v_resultado.items.length ? (
                        <p role="status">
                            No se encontraron{" "}
                            {kind === "oracle" ? "esquemas visibles" : "repositorios accesibles"} con este
                            filtro.
                        </p>
                    ) : (
                        <div className={`${styles.tableRegion} ${localStyles.sourceRegion}`}>
                            <table className={`${styles.table} ${localStyles.sourceTable}`}>
                                <caption className={styles.muted}>
                                    {kind === "oracle"
                                        ? "Esquemas de aplicaciones"
                                        : "Repositorios de " + v_resultado.organizacion}
                                </caption>
                                <thead>
                                    <tr>
                                        <th>{kind === "oracle" ? "Esquema" : "Repositorio"}</th>
                                        <th>
                                            {kind === "oracle" ? "Objetos visibles" : "Rama predeterminada"}
                                        </th>
                                        <th>Estado</th>
                                        <th>Acción</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {v_resultado.items.map((item) => (
                                        <tr key={item.owner || item.nombreCompleto}>
                                            <td data-label={kind === "oracle" ? "Esquema" : "Repositorio"}>
                                                {item.url ? (
                                                    <>
                                                        <a
                                                            className={styles.link}
                                                            href={item.url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                        >
                                                            {item.nombreCompleto}
                                                        </a>
                                                        {item.descripcion && (
                                                            <p className={styles.muted}>{item.descripcion}</p>
                                                        )}
                                                    </>
                                                ) : (
                                                    <strong>{item.owner}</strong>
                                                )}
                                            </td>
                                            <td
                                                data-label={
                                                    kind === "oracle"
                                                        ? "Objetos visibles"
                                                        : "Rama predeterminada"
                                                }
                                            >
                                                {kind === "oracle"
                                                    ? item.objetos
                                                    : item.ramaPredeterminada || "Sin rama informada"}
                                            </td>
                                            <td data-label="Estado">
                                                {kind === "oracle"
                                                    ? item.invalidos
                                                        ? `${item.invalidos} inválidos`
                                                        : "Sin objetos inválidos"
                                                    : item.archivado
                                                      ? "Archivado"
                                                      : item.privado
                                                        ? "Privado"
                                                        : "Público"}
                                            </td>
                                            <td className={localStyles.linkAction}>
                                                {v_datos.definitions[v_tipo]?.actions.INSERTAR && (
                                                    <Boton
                                                        variant="outlined"
                                                        aria-label={`Vincular ${item.owner || item.nombreCompleto}`}
                                                        onClick={() => fn_asignarEditando(item)}
                                                    >
                                                        Vincular a una aplicación
                                                    </Boton>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    {v_resultado.limitado && (
                        <p className={styles.muted}>
                            Se muestran hasta 100 esquemas. Filtra el nombre para encontrar los restantes.
                        </p>
                    )}
                    {kind === "github" && (
                        <div className={localStyles.pagination}>
                            <Boton
                                variant="outlined"
                                state={v_pagina === 1 ? "disabled" : "default"}
                                onClick={() => fn_asignarPagina((n) => n - 1)}
                            >
                                Anterior
                            </Boton>
                            <span>Página {v_pagina}</span>
                            <Boton
                                variant="outlined"
                                state={!v_resultado.hayMas ? "disabled" : "default"}
                                onClick={() => fn_asignarPagina((n) => n + 1)}
                            >
                                Siguiente
                            </Boton>
                        </div>
                    )}
                </>
            )}
            {v_editando && (
                <EditorRegistro
                    type={v_tipo}
                    initialName={v_editando.owner || v_editando.nombre || ""}
                    initial={kind === "oracle" ? { owner: v_editando.owner } : { url: v_editando.url }}
                    onClose={() => fn_asignarEditando(null)}
                    onSaved={(record) => {
                        fn_asignarEditando(null);
                        onLinked(record);
                    }}
                />
            )}
            <p className={styles.muted}>
                Al vincular, selecciona la aplicación, el equipo y la visibilidad.{" "}
                {kind === "github" &&
                    "Indica la rama realmente desplegada; la rama predeterminada no la confirma."}{" "}
                Se conserva el historial y las confirmaciones administrativas.
            </p>
        </section>
    );
}
