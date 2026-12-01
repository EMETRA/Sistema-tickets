"use client";
import { queryErrorMessage, usePlatformQuery } from "@/compartido/plataforma/query";
import { useEffect, useState } from "react";
import { Button } from "@/components/atoms/Button";
import { RepositoryStatus } from "@/features/infraestructura/componentes/RepositoryStatus/RepositoryStatus";
import { SourceCatalog } from "@/features/infraestructura/componentes/SourceCatalog/SourceCatalog";
import { usePlatform } from "@/compartido/plataforma/context";
import { PlatformField } from "@/components/molecules/PlatformField/PlatformField";
import { ResourceWorkspace } from "@/features/registros/componentes/ResourceWorkspace/ResourceWorkspace";
import { displayDate } from "@/compartido/utilidades/displayDate";
import styles from "@/components/templates/PlatformPage/PlatformPage.module.scss";
import { SystemsPortfolio } from "@/features/infraestructura/componentes/SystemsPanel";
import { Skeleton } from "@/components/atoms/Skeleton";
type Objects = {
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
export function SystemsWorkspace() {
    const { data } = usePlatform();
    const [tab, setTab] = useState("portafolio"),
        [schema, setSchema] = useState<unknown>(""),
        [repo, setRepo] = useState("");
    const [query, setQuery] = useState("");
    const [oracleSource, setOracleSource] = useState(false),
        [githubSource, setGithubSource] = useState(false),
        [message, setMessage] = useState("");
    // Objetos del esquema Oracle elegido; la búsqueda se aplica 250 ms después de escribir.
    const [objectsTerm, setObjectsTerm] = useState("");
    useEffect(() => {
        const timer = setTimeout(() => setObjectsTerm(query.trim()), 250);
        return () => clearTimeout(timer);
    }, [query]);
    const objects = usePlatformQuery<Objects>(
        schema && tab === "oracle" ? "/objects/" + schema + "?q=" + encodeURIComponent(objectsTerm) : null,
    );
    const result = objects.data ?? null;
    const loading = objects.isFetching;
    const error = objects.error
        ? queryErrorMessage(objects.error, "No se pudieron consultar los objetos")
        : "";
    return (
        <section className={styles.page}>
            <nav className={styles.tabs} aria-label="Aplicaciones y fuentes técnicas">
                {
                    <button
                        aria-current={tab === "portafolio" ? "page" : undefined}
                        onClick={() => {
                            setTab("portafolio");
                            setMessage("");
                        }}
                    >
                        Portafolio
                    </button>
                }
                <button
                    aria-current={tab === "catalogo" ? "page" : undefined}
                    onClick={() => {
                        setTab("catalogo");
                        setMessage("");
                    }}
                >
                    {"Registros"}
                </button>
                {!!data?.definitions.repositorios?.actions.LEER && (
                    <button
                        aria-current={tab === "repositorios" ? "page" : undefined}
                        onClick={() => {
                            setTab("repositorios");
                            setMessage("");
                        }}
                    >
                        Estado de repositorios
                    </button>
                )}
                {!!data?.definitions.esquemas?.actions.LEER && (
                    <button
                        aria-current={tab === "oracle" ? "page" : undefined}
                        onClick={() => {
                            setTab("oracle");
                            setMessage("");
                        }}
                    >
                        Objetos de Oracle
                    </button>
                )}
            </nav>
            {message && (
                <p role="status" className={styles.card}>
                    {message}
                </p>
            )}
            {tab === "portafolio" ? (
                <SystemsPortfolio onShowRecords={() => setTab("catalogo")} />
            ) : tab === "catalogo" ? (
                <ResourceWorkspace group="sistemas" />
            ) : tab === "repositorios" ? (
                <>
                    {data?.actor.admin && (
                        <div className={styles.toolbar}>
                            <p className={styles.muted}>
                                Consulta los vínculos existentes o agrega repositorios desde la organización.
                            </p>
                            <Button variant="outlined" onClick={() => setGithubSource((v) => !v)}>
                                {githubSource ? "Cerrar catálogo GitHub" : "Buscar y vincular desde GitHub"}
                            </Button>
                        </div>
                    )}
                    {githubSource && (
                        <SourceCatalog
                            kind="github"
                            onLinked={(record) => {
                                setRepo(record.id);
                                setGithubSource(false);
                                setMessage(
                                    `Repositorio ${record.nombre} vinculado. Ya puedes consultar su estado.`,
                                );
                            }}
                        />
                    )}
                    <RepositoryStatus key={repo || "vinculados"} initialId={repo} />
                </>
            ) : (
                <>
                    {data?.actor.admin && (
                        <div className={styles.toolbar}>
                            <p className={styles.muted}>
                                Cada esquema se vincula con la aplicación que lo utiliza.
                            </p>
                            <Button variant="outlined" onClick={() => setOracleSource((v) => !v)}>
                                {oracleSource ? "Cerrar catálogo Oracle" : "Buscar y vincular desde Oracle"}
                            </Button>
                        </div>
                    )}
                    {oracleSource && (
                        <SourceCatalog
                            kind="oracle"
                            onLinked={(record) => {
                                setSchema(record.id);
                                setQuery("");
                                setOracleSource(false);
                                setMessage(`Esquema ${record.nombre} vinculado.`);
                            }}
                        />
                    )}
                    <section className={styles.card}>
                        <div className={styles.toolbar}>
                            <div className={styles.search}>
                                <PlatformField
                                    field={{
                                        key: "esquemaId",
                                        label: "Esquema registrado",
                                        type: "ref",
                                        resource: "esquemas",
                                    }}
                                    value={schema}
                                    onChange={(value) => {
                                        setSchema(value);
                                        setQuery("");
                                    }}
                                />
                            </div>
                            <Button
                                variant="outlined"
                                state={!schema || loading ? "disabled" : "default"}
                                onClick={() => void objects.refetch()}
                            >
                                Actualizar objetos
                            </Button>
                        </div>
                        {!schema && (
                            <p className={styles.muted}>
                                Selecciona un esquema vinculado para consultar sus objetos.{" "}
                                {data?.actor.admin &&
                                    "Si aún no aparece, usa «Buscar y vincular desde Oracle»."}
                            </p>
                        )}
                        {!!schema && (
                            <label className={`${styles.search} ${styles.field}`}>
                                Filtrar nombres
                                <input
                                    className={styles.control}
                                    value={query}
                                    maxLength={128}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder="Nombre de objeto, tabla o restricción"
                                />
                            </label>
                        )}
                    </section>
                    {loading && <Skeleton variant="table" rows={6} label="Consultando objetos de Oracle…" />}
                    {error && (
                        <p className={styles.error} role="alert">
                            {error}
                        </p>
                    )}
                    {result && (
                        <>
                            <section className={styles.card}>
                                <h2>{result.owner}</h2>
                                <p className={styles.muted}>
                                    Consultado {displayDate(result.consultadoEn)}. Solo se muestran metadatos
                                    visibles para la cuenta del API.
                                </p>
                                {!result.objects.length && !result.constraints.length && (
                                    <p role="status">
                                        No se encontraron objetos visibles con este filtro. Revisa el nombre
                                        del esquema y sus permisos de lectura.
                                    </p>
                                )}
                                <p>
                                    {result.objects.length} objetos · {result.constraints.length}{" "}
                                    restricciones en esta consulta
                                </p>
                            </section>
                            <div className={styles.grid}>
                                <section className={styles.card}>
                                    <h2>Tablas y objetos</h2>
                                    {result.limitado && (
                                        <p className={styles.muted}>
                                            Se muestran {result.limite} objetos. Filtra el nombre para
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
                                                {result.objects.map((o) => (
                                                    <tr key={o.tipo + ":" + o.nombre}>
                                                        <td>{o.nombre}</td>
                                                        <td>{o.tipo}</td>
                                                        <td>{o.estado}</td>
                                                        <td>{displayDate(o.ultimaModificacion)}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </section>
                                <section className={styles.card}>
                                    <h2>Restricciones</h2>
                                    {result.restriccionesLimitadas && (
                                        <p className={styles.muted}>
                                            Se muestran {result.limite} restricciones. Filtra el nombre para
                                            consultar las demás.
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
                                                {result.constraints.map((o) => (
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
