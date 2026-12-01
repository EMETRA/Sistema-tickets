export type ColeccionRrhh = {
    declaracion: "REGISTRADO" | "NINGUNO" | "";
    registros: Record<string, string>[];
};
type Columna = {
    key: string;
    label: string;
    max?: number;
    required?: boolean;
    type?: "date" | "number";
    options?: Record<string, string>;
};
export const COLECCIONES_RRHH: Record<
    string,
    { label: string; none: string; add: string; columns: Columna[] }
> = {
    RH_FAMILIARES: {
        label: "Padres, hijos y cónyuge",
        none: "No registro familiares",
        add: "Agregar familiar",
        columns: [
            {
                key: "parentesco",
                label: "Parentesco",
                required: true,
                options: {
                    PADRE: "Padre",
                    MADRE: "Madre",
                    HIJO: "Hijo",
                    HIJA: "Hija",
                    CONYUGE: "Cónyuge",
                },
            },
            {
                key: "nombre",
                label: "Nombre completo",
                required: true,
                max: 150,
            },
            { key: "nacimiento", label: "Fecha de nacimiento", type: "date" },
            { key: "telefono", label: "Teléfono", max: 30 },
        ],
    },
    RH_ESTUDIOS: {
        label: "Formación académica",
        none: "No registro formación académica",
        add: "Agregar estudio",
        columns: [
            {
                key: "nivel",
                label: "Nivel académico",
                required: true,
                options: {
                    PRIMARIA: "Primaria",
                    BASICOS: "Básicos",
                    DIVERSIFICADO: "Diversificado",
                    TECNICO: "Técnico",
                    PROFESORADO: "Profesorado",
                    LICENCIATURA: "Licenciatura",
                    MAESTRIA: "Maestría",
                    DOCTORADO: "Doctorado",
                    OTRO: "Otro",
                },
            },
            {
                key: "estado",
                label: "Estado del estudio",
                required: true,
                options: {
                    EN_CURSO: "En curso",
                    INCOMPLETO: "Incompleto",
                    CIERRE_PENSUM: "Cierre de pénsum",
                    GRADUADO: "Graduado / completado",
                },
            },
            { key: "carrera", label: "Carrera o especialidad", max: 150 },
            { key: "institucion", label: "Institución", max: 150 },
            {
                key: "anio",
                label: "Año alcanzado o de finalización",
                type: "number",
            },
        ],
    },
    RH_ALERGIAS: {
        label: "Alergias a medicamentos",
        none: "No conozco alergias a medicamentos",
        add: "Agregar alergia",
        columns: [
            {
                key: "medicamento",
                label: "Medicamento o sustancia",
                required: true,
                max: 150,
            },
            { key: "reaccion", label: "Reacción conocida", max: 300 },
            { key: "observacion", label: "Observación", max: 300 },
        ],
    },
};
export function fn_obtenerColeccionRrhh(raw: string | null | undefined): ColeccionRrhh | null {
    if (!raw) return null;
    try {
        const v_d = JSON.parse(raw);
        return v_d && ["REGISTRADO", "NINGUNO", ""].includes(v_d.declaracion) && Array.isArray(v_d.registros)
            ? v_d
            : null;
    } catch {
        return null;
    }
}
export function fn_obtenerTextoColeccionRrhh(code: string, raw: string | null | undefined): string | null {
    const v_configuracion = COLECCIONES_RRHH[code];
    if (!v_configuracion) return raw ?? null;
    const v_datos = fn_obtenerColeccionRrhh(raw);
    if (!v_datos) return "Sin declaración registrada";
    if (v_datos.declaracion === "NINGUNO") return v_configuracion.none;
    return v_datos.registros
        .map((row) =>
            v_configuracion.columns
                .filter((c) => row[c.key])
                .map((c) => c.label + ": " + (c.options?.[row[c.key]] || row[c.key]))
                .join(" · "),
        )
        .join("\n");
}
