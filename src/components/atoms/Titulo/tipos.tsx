import { ReactNode } from "react";
export type VarianteTitulo = "xlarge" | "large" | "mid";
export interface PropsTitulo {
    id?: string;
    children: ReactNode;
    variant?: VarianteTitulo;
    tag?: "h1" | "h2" | "h3" | "h4";
    className?: string;
}
