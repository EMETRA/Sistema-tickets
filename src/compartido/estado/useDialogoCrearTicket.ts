import { create } from "zustand";

/** Asunto, área y descripción con que se abre el formulario (por ejemplo, para pedir acceso). */
export type ValoresInicialesTicket = {
    subject: string;
    departmentId: string;
    description: string;
};

/**
 * Abre el formulario de "Crear ticket" como ventana desde cualquier vista
 * (barra superior, Mis tickets, Inicio) y avisa a las listas cuando se creó uno.
 */
interface EstadoDialogoCrearTicket {
    open: boolean;
    /** Valores con que se abrió la ventana; `null` abre el formulario vacío. */
    initialValues: ValoresInicialesTicket | null;
    /** Aumenta con cada apertura para que el formulario tome los valores iniciales. */
    openedVersion: number;
    /** Aumenta con cada ticket creado; las listas lo observan para refrescarse. */
    createdVersion: number;
    /** Formulario vacío. No recibe argumentos: se usa directamente como `onClick`. */
    show: () => void;
    /** Formulario con asunto, área y descripción ya cargados; la persona puede editarlos. */
    showWithValues: (valores: ValoresInicialesTicket) => void;
    hide: () => void;
    notifyCreated: () => void;
}

export const useDialogoCrearTicket = create<EstadoDialogoCrearTicket>((set) => ({
    open: false,
    initialValues: null,
    openedVersion: 0,
    createdVersion: 0,
    show: () => set((s) => ({ open: true, initialValues: null, openedVersion: s.openedVersion + 1 })),
    showWithValues: (valores) =>
        set((s) => ({ open: true, initialValues: valores, openedVersion: s.openedVersion + 1 })),
    hide: () => set({ open: false }),
    notifyCreated: () => set((s) => ({ createdVersion: s.createdVersion + 1 })),
}));
