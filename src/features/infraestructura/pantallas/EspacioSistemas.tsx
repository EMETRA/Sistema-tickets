"use client";
import { fn_obtenerMensajeErrorConsulta, useConsultaPlataforma } from "@/compartido/plataforma/consulta";
import { useEffect, useState } from "react";
import { Boton } from "@/components/atoms/Boton";
import { EstadoRepositorio } from "@/features/infraestructura/componentes/EstadoRepositorio/EstadoRepositorio";
import { CatalogoFuente } from "@/features/infraestructura/componentes/CatalogoFuente/CatalogoFuente";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import { CampoPlataforma } from "@/components/molecules/CampoPlataforma/CampoPlataforma";
import { EspacioRecurso } from "@/features/registros/componentes/EspacioRecurso/EspacioRecurso";
import { fn_obtenerFechaVisualizacion } from "@/compartido/utilidades/obtenerFechaVisualizacion";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import { PortafolioSistemas } from "@/features/infraestructura/componentes/PanelSistemas";
import { Esqueleto } from "@/components/atoms/Esqueleto";
type Objetos = {
    owner: string;
    consultadoEn: string;
    alcance: string;
    limite: number;
    limitado?: boolean;
    restriccionesLimitadas?: boolean;
    objects: {
        nombre: string;
        tipo: string;
        estado: string;
        ultimaModificacion: string;
    }[];
    constraints: {
        tabla: string;
        nombre: string;
        tipo: string;
        estado: string;
        validado: string;
    }[];
};
export function EspacioSistemas() {
    const { data: v_datos } = usePlataforma();
    const [v_pestana, fn_asignarPestana] = useState("portafolio"),
        [v_esquema, fn_asignarEsquema] = useState<unknown>(""),
        [v_repositorio, fn_asignarRepositorio] = useState("");
    const [v_consulta, fn_asignarConsulta] = useState("");
    const [v_esFuenteOracle, fn_asignarEsFuenteOracle] = useState(false),
        [v_esFuenteGithub, fn_asignarEsFuenteGithub] = useState(false),
        [v_mensaje, fn_asignarMensaje] = useState("");
    // Objetos del esquema Oracle elegido; la búsqueda se aplica 250 ms después de escribir.
    const [v_terminoObjetos, fn_asignarTerminoObjetos] = useState("");
    useEffect(() => {
        const v_temporizador = setTimeout(() => fn_asignarTerminoObjetos(v_consulta.trim()), 250);
        return () => clearTimeout(v_temporizador);
    }, [v_consulta]);
    const v_objetos = useConsultaPlataforma<Objetos>(
        v_esquema && v_pestana === "oracle"
            ? "/objects/" + v_esquema + "?q=" + encodeURIComponent(v_terminoObjetos)
            : null,
    );
    const v_resultado = v_objetos.data ?? null;
    const v_estaCargando = v_objetos.isFetching;
    const v_error = v_objetos.error
        ? fn_obtenerMensajeErrorConsulta(v_objetos.error, "No se pudieron consultar los objetos")
        : "";
    return (
        <section className={styles.page}>
            <nav className={styles.tabs} aria-label="Aplicaciones y fuentes técnicas">
                {
                    <button
                        aria-current={v_pestana === "portafolio" ? "page" : undefined}
                        onClick={() => {
                            fn_asignarPestana("portafolio");
                            fn_asignarMensaje("");
                        }}
                    >
                        Portafolio
                    </button>
                }
                <button
                    aria-current={v_pestana === "catalogo" ? "page" : undefined}
                    onClick={() => {
                        fn_asignarPestana("catalogo");
                        fn_asignarMensaje("");
                    }}
                >
                    {"Registros"}
                </button>
                {!!v_datos?.definitions.repositorios?.actions.LEER && (
                    <button
                        aria-current={v_pestana === "repositorios" ? "page" : undefined}
                        onClick={() => {
                            fn_asignarPestana("repositorios");
                            fn_asignarMensaje("");
                        }}
                    >
                        Estado de repositorios
                    </button>
                )}
                {!!v_datos?.definitions.esquemas?.actions.LEER && (
                    <button
                        aria-current={v_pestana === "oracle" ? "page" : undefined}
                        onClick={() => {
                            fn_asignarPestana("oracle");
                            fn_asignarMensaje("");
                        }}
                    >
                        Objetos de Oracle
                    </button>
                )}
            </nav>
            {v_mensaje && (
                <p role="status" className={styles.card}>
                    {v_mensaje}
                </p>
            )}
            {v_pestana === "portafolio" ? (
                <PortafolioSistemas onShowRecords={() => fn_asignarPestana("catalogo")} />
            ) : v_pestana === "catalogo" ? (
                <EspacioRecurso group="sistemas" />
            ) : v_pestana === "repositorios" ? (
                <>
                    {v_datos?.actor.admin && (
                        <div className={styles.toolbar}>
                            <p className={styles.muted}>
                                Consulta los vínculos existentes o agrega repositorios desde la organización.
                            </p>
                            <Boton variant="outlined" onClick={() => fn_asignarEsFuenteGithub((v) => !v)}>
                                {v_esFuenteGithub
                                    ? "Cerrar catálogo GitHub"
                                    : "Buscar y vincular desde GitHub"}
                            </Boton>
                        </div>
                    )}
                    {v_esFuenteGithub && (
                        <CatalogoFuente
                            kind="github"
                            onLinked={(record) => {
                                fn_asignarRepositorio(record.id);
                                fn_asignarEsFuenteGithub(false);
                                fn_asignarMensaje(
                                    `Repositorio ${record.nombre} vinculado. Ya puedes consultar su estado.`,
                                );
                            }}
                        />
                    )}
                    <EstadoRepositorio key={v_repositorio || "vinculados"} initialId={v_repositorio} />
                </>
            ) : (
                <>
                    {v_datos?.actor.admin && (
                        <div className={styles.toolbar}>
                            <p className={styles.muted}>
                                Cada esquema se vincula con la aplicación que lo utiliza.
                            </p>
                            <Boton variant="outlined" onClick={() => fn_asignarEsFuenteOracle((v) => !v)}>
                                {v_esFuenteOracle
                                    ? "Cerrar catálogo Oracle"
                                    : "Buscar y vincular desde Oracle"}
                            </Boton>
                        </div>
                    )}
                    {v_esFuenteOracle && (
                        <CatalogoFuente
                            kind="oracle"
                            onLinked={(record) => {
                                fn_asignarEsquema(record.id);
                                fn_asignarConsulta("");
                                fn_asignarEsFuenteOracle(false);
                                fn_asignarMensaje(`Esquema ${record.nombre} vinculado.`);
                            }}
                        />
                    )}
                    <section className={styles.card}>
                        <div className={styles.toolbar}>
                            <div className={styles.search}>
                                <CampoPlataforma
                                    field={{
                                        key: "esquemaId",
                                        label: "Esquema registrado",
                                        type: "ref",
                                        resource: "esquemas",
                                    }}
                                    value={v_esquema}
                                    onChange={(value) => {
                                        fn_asignarEsquema(value);
                                        fn_asignarConsulta("");
                                    }}
                                />
                            </div>
                            <Boton
                                variant="outlined"
                                state={!v_esquema || v_estaCargando ? "disabled" : "default"}
                                onClick={() => void v_objetos.refetch()}
                            >
                                Actualizar objetos
                            </Boton>
                        </div>
                        {!v_esquema && (
                            <p className={styles.muted}>
                                Selecciona un esquema vinculado para consultar sus objetos.{" "}
                                {v_datos?.actor.admin &&
                                    "Si aún no aparece, usa «Buscar y vincular desde Oracle»."}
                            </p>
                        )}
                        {!!v_esquema && (
                            <label className={`${styles.search} ${styles.field}`}>
                                Filtrar nombres
                                <input
                                    className={styles.control}
                                    value={v_consulta}
                                    maxLength={128}
                                    onChange={(e) => fn_asignarConsulta(e.target.value)}
                                    placeholder="Nombre de objeto, tabla o restricción"
                                />
                            </label>
                        )}
                    </section>
                    {v_estaCargando && (
                        <Esqueleto variant="table" rows={6} label="Consultando objetos de Oracle…" />
                    )}
                    {v_error && (
                        <p className={styles.error} role="alert">
                            {v_error}
                        </p>
                    )}
                    {v_resultado && (
                        <>
                            <section className={styles.card}>
                                <h2>{v_resultado.owner}</h2>
                                <p className={styles.muted}>
                                    Consultado {fn_obtenerFechaVisualizacion(v_resultado.consultadoEn)}. Solo
                                    se muestran metadatos visibles para la cuenta del API.
                                </p>
                                {!v_resultado.objects.length && !v_resultado.constraints.length && (
                                    <p role="status">
                                        No se encontraron objetos visibles con este filtro. Revisa el nombre
                                        del esquema y sus permisos de lectura.
                                    </p>
                                )}
                                <p>
                                    {v_resultado.objects.length} objetos · {v_resultado.constraints.length}{" "}
                                    restricciones en esta consulta
                                </p>
                            </section>
                            <div className={styles.grid}>
                                <section className={styles.card}>
                                    <h2>Tablas y objetos</h2>
                                    {v_resultado.limitado && (
                                        <p className={styles.muted}>
                                            Se muestran {v_resultado.limite} objetos. Filtra el nombre para
                                            consultar los demás.
                                        </p>
                                    )}
                                    <div className={styles.tableRegion}>
                                        <table className={styles.table}>
                                            <thead>
                                                <tr>
                                                    <th>Objeto</th>
                                                    <th>Tipo</th>
                                                    <th>Estado</th>
                                                    <th>Última modificación</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {v_resultado.objects.map((o) => (
                                                    <tr key={o.tipo + ":" + o.nombre}>
                                                        <td>{o.nombre}</td>
                                                        <td>{o.tipo}</td>
                                                        <td>{o.estado}</td>
                                                        <td>
                                                            {fn_obtenerFechaVisualizacion(
                                                                o.ultimaModificacion,
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </section>
                                <section className={styles.card}>
                                    <h2>Restricciones</h2>
                                    {v_resultado.restriccionesLimitadas && (
                                        <p className={styles.muted}>
                                            Se muestran {v_resultado.limite} restricciones. Filtra el nombre
                                            para consultar las demás.
                                        </p>
                                    )}
                                    <div className={styles.tableRegion}>
                                        <table className={styles.table}>
                                            <thead>
                                                <tr>
                                                    <th>Tabla / restricción</th>
                                                    <th>Tipo</th>
                                                    <th>Estado</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {v_resultado.constraints.map((o) => (
                                                    <tr key={o.nombre}>
                                                        <td>
                                                            {o.tabla}
                                                            <br />
                                                            {o.nombre}
                                                        </td>
                                                        <td>{o.tipo}</td>
                                                        <td>
                                                            {o.estado} · {o.validado}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </section>
                            </div>
                        </>
                    )}
                </>
            )}
        </section>
    );
}
