import type { RegistroPlataforma } from "../../../compartido/plataforma/tipos";
import { fn_obtenerDiaGuatemala } from "../../../compartido/plataforma/fechas";

export type VistaCalendario = "week" | "month" | "agenda";
export type SegmentoActividad = {
    record: RegistroPlataforma;
    start: number;
    end: number;
    multipleDays: boolean;
};
export type ActividadColocada = SegmentoActividad & { lane: number; lanes: number };
const DIA = 86400000;
const fn_obtenerMedianocheLocal = (day: string) => Date.parse(day + "T00:00:00-06:00");

export function fn_desplazarDiaCalendario(day: string, amount: number): string {
    return new Date(Date.parse(day + "T12:00:00Z") + amount * DIA).toISOString().slice(0, 10);
}
export function fn_obtenerInicioDeSemanaCalendario(day: string): string {
    const v_diaSemana = new Date(day + "T12:00:00Z").getUTCDay();
    return fn_desplazarDiaCalendario(day, -((v_diaSemana + 6) % 7));
}
export function fn_obtenerDiasSemana(day: string): string[] {
    const v_inicio = fn_obtenerInicioDeSemanaCalendario(day);
    return Array.from({ length: 7 }, (_, index) => fn_desplazarDiaCalendario(v_inicio, index));
}
export function fn_obtenerPeriodoCalendario(day: string, view: VistaCalendario) {
    const v_primero = view === "month" ? day.slice(0, 7) + "-01" : fn_obtenerInicioDeSemanaCalendario(day);
    const v_limite =
        view === "month"
            ? new Date(Date.UTC(Number(day.slice(0, 4)), Number(day.slice(5, 7)), 1))
                  .toISOString()
                  .slice(0, 10)
            : fn_desplazarDiaCalendario(v_primero, 7);
    return {
        first: v_primero,
        until: v_limite,
        from: new Date(fn_obtenerMedianocheLocal(v_primero)).toISOString(),
        to: new Date(fn_obtenerMedianocheLocal(v_limite)).toISOString(),
    };
}
export function fn_moverCalendario(day: string, view: VistaCalendario, amount: number): string {
    if (view !== "month") return fn_desplazarDiaCalendario(day, amount * 7);
    // Navegar meses no salta otro mes cuando el ancla era un día 29, 30 o 31.
    return new Date(Date.UTC(Number(day.slice(0, 4)), Number(day.slice(5, 7)) - 1 + amount, 1))
        .toISOString()
        .slice(0, 10);
}
export function fn_obtenerCeldasMes(day: string): (string | null)[] {
    const v_primero = day.slice(0, 7) + "-01";
    const v_diaSemana = (new Date(v_primero + "T12:00:00Z").getUTCDay() + 6) % 7;
    const v_conteo = new Date(Date.UTC(Number(day.slice(0, 4)), Number(day.slice(5, 7)), 0)).getUTCDate();
    return Array.from({ length: Math.ceil((v_diaSemana + v_conteo) / 7) * 7 }, (_, i) =>
        i < v_diaSemana || i >= v_diaSemana + v_conteo
            ? null
            : fn_desplazarDiaCalendario(v_primero, i - v_diaSemana),
    );
}
export function fn_esActividadValida(record: RegistroPlataforma): boolean {
    const v_inicio = Date.parse(String(record.datos.inicio));
    const v_fin = Date.parse(String(record.datos.fin));
    return (
        Number.isFinite(v_inicio) &&
        Number.isFinite(v_fin) &&
        v_fin > v_inicio &&
        record.estado !== "CANCELADO"
    );
}
export function fn_obtenerActividadesParaDia(
    records: RegistroPlataforma[],
    day: string,
): SegmentoActividad[] {
    const v_desde = fn_obtenerMedianocheLocal(day),
        v_hasta = v_desde + DIA;
    return records
        .filter(fn_esActividadValida)
        .flatMap((record) => {
            const v_inicio = Date.parse(String(record.datos.inicio)),
                v_fin = Date.parse(String(record.datos.fin));
            if (v_inicio >= v_hasta || v_fin <= v_desde) return [];
            return [
                {
                    record,
                    start: (Math.max(v_inicio, v_desde) - v_desde) / 60000,
                    end: (Math.min(v_fin, v_hasta) - v_desde) / 60000,
                    multipleDays:
                        fn_obtenerDiaGuatemala(new Date(v_inicio)) !==
                        fn_obtenerDiaGuatemala(new Date(v_fin - 1)),
                },
            ];
        })
        .sort((a, b) => a.start - b.start || b.end - a.end || a.record.id.localeCompare(b.record.id));
}
/** Reparte actividades solapadas sin ocultar ninguna detrás de otra. */
export function fn_obtenerActividadesLugar(segments: SegmentoActividad[]): ActividadColocada[] {
    const v_resultado: ActividadColocada[] = [];
    let v_grupo: ActividadColocada[] = [],
        v_finalesCarril: number[] = [],
        v_limite = -1;
    const fn_terminar = () => {
        v_resultado.push(...v_grupo.map((item) => ({ ...item, lanes: v_finalesCarril.length })));
        v_grupo = [];
        v_finalesCarril = [];
        v_limite = -1;
    };
    for (const v_elemento of [...segments].sort((a, b) => a.start - b.start || b.end - a.end)) {
        if (v_elemento.start >= v_limite) fn_terminar();
        let v_carril = v_finalesCarril.findIndex((end) => end <= v_elemento.start);
        if (v_carril === -1) v_carril = v_finalesCarril.length;
        // También reserva espacio para la altura mínima legible de una tarjeta.
        const v_finColision = Math.max(v_elemento.end, v_elemento.start + 30);
        v_finalesCarril[v_carril] = v_finColision;
        v_limite = Math.max(v_limite, v_finColision);
        v_grupo.push({ ...v_elemento, lane: v_carril, lanes: 1 });
    }
    fn_terminar();
    return v_resultado;
}
export function fn_obtenerHorasActividad(segments: SegmentoActividad[]) {
    const v_temporizado = segments.filter((item) => !item.multipleDays);
    return {
        first: Math.min(9, ...v_temporizado.map((item) => Math.floor(item.start / 60))),
        last: Math.max(17, ...v_temporizado.map((item) => Math.ceil(item.end / 60))),
    };
}
export function fn_obtenerAlcanceActividad(record: RegistroPlataforma): "EMPRESA" | "PRIVADA" | "EQUIPO" {
    return record.visibilidad === "EMPRESA"
        ? "EMPRESA"
        : record.visibilidad === "PRIVADA"
          ? "PRIVADA"
          : "EQUIPO";
}
export function fn_obtenerFechaCalendario(day: string, options: Intl.DateTimeFormatOptions) {
    return new Intl.DateTimeFormat("es-GT", {
        ...options,
        timeZone: "America/Guatemala",
    }).format(new Date(day + "T12:00:00-06:00"));
}
export function fn_obtenerHoraActividad(value: unknown) {
    return new Intl.DateTimeFormat("es-GT", {
        timeZone: "America/Guatemala",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
    }).format(new Date(String(value)));
}
