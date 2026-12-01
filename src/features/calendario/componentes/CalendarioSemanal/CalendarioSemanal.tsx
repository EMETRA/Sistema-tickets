import type { CSSProperties } from "react";
import { fn_obtenerEnlaceReunion } from "@/features/calendario/servicios/reunion";
import type { RegistroPlataforma } from "@/compartido/plataforma/tipos";
import {
    fn_obtenerActividadesParaDia,
    fn_obtenerHorasActividad,
    fn_obtenerAlcanceActividad,
    fn_obtenerHoraActividad,
    fn_obtenerFechaCalendario,
    fn_obtenerActividadesLugar,
} from "@/features/calendario/servicios/calendario";
import styles from "./CalendarioSemanal.module.scss";

const ALTURA_HORA = 56;
export function CalendarioSemanal({
    days,
    today,
    records,
    onSelect,
    onCreate,
    companyReadOnly = true,
}: {
    days: string[];
    today: string;
    records: RegistroPlataforma[];
    onSelect: (record: RegistroPlataforma) => void;
    onCreate?: (date: string, hour: number) => void;
    companyReadOnly?: boolean;
}) {
    const v_columnas = days.map((date) => ({
        date,
        items: fn_obtenerActividadesParaDia(records, date),
    }));
    const { first: v_primero, last: v_ultimo } = fn_obtenerHorasActividad(
        v_columnas.flatMap((column) => column.items),
    );
    const v_horas = Array.from({ length: v_ultimo - v_primero }, (_, index) => v_primero + index);
    const v_altura = v_horas.length * ALTURA_HORA;
    const v_esVariosDias = v_columnas.some((column) => column.items.some((item) => item.multipleDays));
    return (
        <div className={styles.scroll} role="region" aria-label="Calendario semanal" tabIndex={0}>
            <div className={styles.grid} style={{ "--calendar-days": days.length } as CSSProperties}>
                <div className={styles.corner}>Hora</div>
                {v_columnas.map(({ date }) => (
                    <div
                        className={styles.heading}
                        key={date}
                        aria-current={date === today ? "date" : undefined}
                    >
                        <span>{fn_obtenerFechaCalendario(date, { weekday: "short" })}</span>
                        <strong>{Number(date.slice(-2))}</strong>
                    </div>
                ))}
                {v_esVariosDias && (
                    <>
                        <div className={styles.severalLabel}>Varios días</div>
                        {v_columnas.map(({ date, items }) => (
                            <div className={styles.several} key={date}>
                                {items
                                    .filter((item) => item.multipleDays)
                                    .map(({ record }) => (
                                        <button
                                            key={record.id}
                                            className={styles.event}
                                            data-scope={fn_obtenerAlcanceActividad(record)}
                                            onClick={() => onSelect(record)}
                                        >
                                            <strong>
                                                {fn_obtenerEnlaceReunion(record.datos.lugar) && (
                                                    <MarcaVideo />
                                                )}
                                                {record.nombre}
                                            </strong>
                                            <small>Actividad de varios días</small>
                                        </button>
                                    ))}
                            </div>
                        ))}
                    </>
                )}
                <div className={styles.hours} style={{ height: v_altura }}>
                    {v_horas.map((hour) => (
                        <div key={hour} style={{ height: ALTURA_HORA }}>
                            <span>{String(hour).padStart(2, "0")}:00</span>
                        </div>
                    ))}
                </div>
                {v_columnas.map(({ date, items }) => (
                    <div
                        key={date}
                        className={styles.day}
                        style={{ height: v_altura }}
                        role="group"
                        aria-label={fn_obtenerFechaCalendario(date, {
                            weekday: "long",
                            day: "numeric",
                            month: "long",
                        })}
                    >
                        {onCreate &&
                            v_horas.map((hour) => (
                                <button
                                    key={hour}
                                    className={styles.slot}
                                    style={{
                                        top: (hour - v_primero) * ALTURA_HORA,
                                        height: ALTURA_HORA,
                                    }}
                                    aria-label={`Crear actividad el ${date} a las ${String(hour).padStart(2, "0")}:00`}
                                    onClick={() => onCreate(date, hour)}
                                >
                                    <span>+ Actividad</span>
                                </button>
                            ))}
                        {fn_obtenerActividadesLugar(items.filter((item) => !item.multipleDays)).map(
                            ({ record, start, end, lane, lanes }) => (
                                <button
                                    key={record.id}
                                    className={styles.event}
                                    data-scope={fn_obtenerAlcanceActividad(record)}
                                    data-duration={
                                        end - start < 40 ? "brief" : end - start < 90 ? "short" : "long"
                                    }
                                    style={{
                                        top: Math.min((start / 60 - v_primero) * ALTURA_HORA, v_altura - 28),
                                        height: Math.max(28, ((end - start) / 60) * ALTURA_HORA - 3),
                                        left: `calc(${(lane / lanes) * 100}% + 4px)`,
                                        width: `calc(${100 / lanes}% - 8px)`,
                                    }}
                                    title={`${record.nombre} · ${fn_obtenerHoraActividad(record.datos.inicio)}–${fn_obtenerHoraActividad(record.datos.fin)} · ${fn_obtenerAlcanceActividad(record)}`}
                                    onClick={() => onSelect(record)}
                                >
                                    <strong>
                                        {fn_obtenerEnlaceReunion(record.datos.lugar) && <MarcaVideo />}
                                        {record.nombre}
                                        {fn_obtenerEnlaceReunion(record.datos.lugar) && (
                                            <span className={styles.srOnly}> (reunión virtual)</span>
                                        )}
                                    </strong>
                                    <small>
                                        {fn_obtenerHoraActividad(record.datos.inicio)}–
                                        {fn_obtenerHoraActividad(record.datos.fin)}
                                    </small>
                                    <small>
                                        {record.visibilidad === "EMPRESA"
                                            ? companyReadOnly
                                                ? "General · Solo lectura"
                                                : "General de la empresa"
                                            : record.visibilidad === "PRIVADA"
                                              ? "Privada"
                                              : "De tu equipo"}
                                    </small>
                                </button>
                            ),
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

function MarcaVideo() {
    return (
        <svg
            viewBox="0 0 24 24"
            width="12"
            height="12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            style={{ marginRight: 4, verticalAlign: "-1px" }}
        >
            <rect x="3" y="6" width="13" height="12" rx="2.5" />
            <path d="m16 10.5 5-3v9l-5-3" />
        </svg>
    );
}
