"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
export type PestanaEspacio = { id: string; label: string; description: string };
export function usePestanaEspacio(tabs: PestanaEspacio[]) {
    const v_consulta = useSearchParams(),
        v_ruta = usePathname(),
        v_enrutador = useRouter();
    const v_actual = tabs.find((t) => t.id === v_consulta.get("view")) || tabs[0];
    function fn_seleccionar(id: string) {
        if (id === v_actual?.id) return;
        const v_siguiente = new URLSearchParams(v_consulta);
        v_siguiente.set("view", id);
        v_enrutador.push(v_ruta + "?" + v_siguiente.toString(), { scroll: false });
    }
    return { current: v_actual, select: fn_seleccionar, query: v_consulta };
}
export function NavegacionEspacio({
    tabs,
    current,
    onSelect,
    label,
}: {
    tabs: PestanaEspacio[];
    current?: PestanaEspacio;
    onSelect: (id: string) => void;
    label: string;
}) {
    return (
        <>
            <nav className={styles.tabs} aria-label={label}>
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        aria-current={current?.id === tab.id ? "page" : undefined}
                        onClick={() => onSelect(tab.id)}
                    >
                        {tab.label}
                    </button>
                ))}
            </nav>
            {current && <p className={styles.muted}>{current.description}</p>}
        </>
    );
}
