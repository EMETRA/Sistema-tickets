"use client";
import Link from "next/link";
import { useState } from "react";
import { IconoEspacio } from "@/components/atoms/WorkspaceIcon/WorkspaceIcon";
import type { CatalogoApps } from "@/compartido/configuracion/apps-catalog";
import { fn_construirRutaModulo, fn_construirRutaSeccion } from "@/compartido/configuracion/apps-catalog";
import { fn_obtenerAcentoArea, fn_obtenerNombreArea } from "@/compartido/configuracion/app-areas";
import styles from "./AppsDirectory.module.scss";

const fn_obtenerNorma = (v: string) => v.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Directorio de aplicaciones institucionales: todas las áreas, secciones y módulos de un vistazo. */
export function DirectorioApps({ catalog }: { catalog: CatalogoApps }) {
    const [v_consulta, fn_asignarConsulta] = useState("");
    const v_busquedaNormalizada = fn_obtenerNorma(v_consulta.trim());
    const v_areas = Object.values(catalog)
        .map((app) => {
            const v_nombre = fn_obtenerNombreArea(app.meta.title);
            const v_coincideArea =
                !v_busquedaNormalizada || fn_obtenerNorma(v_nombre).includes(v_busquedaNormalizada);
            const v_secciones = Object.values(app.sections)
                .map((s) => ({
                    ...s,
                    modules: s.modules.filter(
                        (m) =>
                            v_coincideArea ||
                            fn_obtenerNorma(`${m.title} ${m.label} ${s.meta.title}`).includes(
                                v_busquedaNormalizada,
                            ),
                    ),
                }))
                .filter((s) => s.modules.length);
            return { app, name: v_nombre, sections: v_secciones };
        })
        .filter((a) => a.sections.length);
    const v_total = Object.values(catalog).reduce(
        (n, a) => n + Object.values(a.sections).reduce((m, s) => m + s.modules.length, 0),
        0,
    );
    return (
        <div className={styles.directory}>
            <div className={styles.toolbar}>
                <p>
                    {Object.keys(catalog).length} áreas · {v_total} módulos autorizados para tu perfil
                </p>
                <label className={styles.filter}>
                    <span className={styles.srOnly}>Filtrar aplicaciones</span>
                    <input
                        type="search"
                        placeholder="Filtrar por área o módulo…"
                        value={v_consulta}
                        onChange={(e) => fn_asignarConsulta(e.target.value)}
                    />
                </label>
            </div>
            <div className={styles.grid}>
                {v_areas.map(({ app, name, sections }) => (
                    <section
                        key={app.meta.id}
                        className={styles.area}
                        style={{ "--accent": fn_obtenerAcentoArea(app.meta.id) } as React.CSSProperties}
                        aria-labelledby={"area-" + app.meta.id}
                    >
                        <Link href={`/home/${app.meta.id}`} className={styles.head}>
                            <span className={styles.icon}>
                                <IconoEspacio name={app.meta.iconName} size={20} />
                            </span>
                            <span>
                                <strong id={"area-" + app.meta.id}>{name}</strong>
                                <small>
                                    {sections.length} {sections.length === 1 ? "sección" : "secciones"}
                                </small>
                            </span>
                            <span className={styles.arrow} aria-hidden="true">
                                →
                            </span>
                        </Link>
                        <div className={styles.sections}>
                            {sections.map((s) => (
                                <div key={s.meta.id}>
                                    <Link
                                        href={fn_construirRutaSeccion(app.meta.id, s.meta.id)}
                                        className={styles.sectionName}
                                    >
                                        {s.meta.title}
                                    </Link>
                                    <ul>
                                        {s.modules.map((m) => (
                                            <li key={m.id}>
                                                <Link
                                                    href={fn_construirRutaModulo(
                                                        app.meta.id,
                                                        s.meta.id,
                                                        m.id,
                                                    )}
                                                >
                                                    {m.title}
                                                    <small>{m.label}</small>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </section>
                ))}
            </div>
            {!v_areas.length && (
                <p className={styles.empty}>Ningún área o módulo coincide con «{v_consulta}».</p>
            )}
        </div>
    );
}
export default DirectorioApps;
