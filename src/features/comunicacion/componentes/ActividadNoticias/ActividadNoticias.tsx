import type { ActividadEditorialNoticia } from "@/features/comunicacion/servicios/graphql/COM03/tipos";
import styles from "./ActividadNoticias.module.scss";

const FORMATEADOR_FECHA = new Intl.DateTimeFormat("es-GT", {
    timeZone: "America/Guatemala",
    dateStyle: "short",
    timeStyle: "short",
});

export default function ActividadNoticias({
    activity,
    compact = false,
}: {
    activity?: ActividadEditorialNoticia;
    compact?: boolean;
}) {
    const v_filas = [
        {
            label: "Creada por",
            actor: activity?.creadoPor,
            date: activity?.creadoEn,
        },
        {
            label: "Última actualización",
            actor: activity?.actualizadoPor,
            date: activity?.actualizadoEn,
        },
    ];
    const v_contenido = (
        <dl className={compact ? styles.compact : styles.details}>
            {v_filas.map(({ label, actor, date }) => (
                <div key={label}>
                    <dt>{label}</dt>
                    <dd>
                        <span>
                            {actor?.nombre?.trim() || (actor ? `Usuario #${actor.id}` : "Sin registro")}
                        </span>
                        {date && Number.isFinite(Date.parse(date)) && (
                            <time dateTime={date}>{FORMATEADOR_FECHA.format(new Date(date))}</time>
                        )}
                    </dd>
                </div>
            ))}
        </dl>
    );
    return compact ? (
        v_contenido
    ) : (
        <section className={styles.card} aria-label="Responsables del registro">
            <h2>Responsables del registro</h2>
            {v_contenido}
        </section>
    );
}
