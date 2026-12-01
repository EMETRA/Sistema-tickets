import { ReactNode } from "react";
export type VarianteTexto = "body" | "muted" | "caption" | "overline" | "navLabel";
export interface PropsTexto {
    children: ReactNode;
    variant?: VarianteTexto;
    className?: string;
}
