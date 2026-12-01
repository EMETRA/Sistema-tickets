import { create } from "zustand";

interface EstadoPaletaComando {
    open: boolean;
    show: () => void;
    hide: () => void;
    toggle: () => void;
}

export const usePaletaComando = create<EstadoPaletaComando>((set) => ({
    open: false,
    show: () => set({ open: true }),
    hide: () => set({ open: false }),
    toggle: () => set((s) => ({ open: !s.open })),
}));
