import { TituloPagina } from "../../molecules/TituloPagina/TituloPagina";
import styles from "./EspacioModulo.module.scss";
import { CompuertaAccesoModulo } from "@/components/organisms/CompuertaAccesoModulo/CompuertaAccesoModulo";

/** Uses the real catalog metadata; it never invents module routes or permissions. */
export function EspacioModulo({
    title,
    children,
    showHeading = true,
    moduleId,
}: {
    title: string;
    showHeading?: boolean;
    children: React.ReactNode;
    moduleId: string;
}) {
    return (
        <div className={styles.workspace}>
            {showHeading && <TituloPagina title={title} />}
            <div className={styles.content}>
                <CompuertaAccesoModulo key={moduleId} moduleId={moduleId}>
                    {children}
                </CompuertaAccesoModulo>
            </div>
        </div>
    );
}
