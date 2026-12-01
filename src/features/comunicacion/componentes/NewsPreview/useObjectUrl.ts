"use client";

import { useEffect, useState } from "react";

/**
 * Crea una URL temporal (blob:) para mostrar un archivo local y la libera al desmontar
 * o cuando cambia el archivo, para no dejar memoria retenida.
 */
export function useUrlObjeto(file: File | null): string | null {
    const [v_entrada, fn_asignarEntrada] = useState<{ file: File; url: string } | null>(null);

    useEffect(() => {
        if (!file) return;

        const v_url = URL.createObjectURL(file);
        // La URL es un recurso externo: se crea y se libera en el mismo efecto para que
        // funcione con el doble montaje de StrictMode. Por eso se guarda en estado aquí.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fn_asignarEntrada({ file, url: v_url });
        return () => URL.revokeObjectURL(v_url);
    }, [file]);

    // Si el archivo cambió y el efecto aún no corre, no se devuelve la URL anterior.
    return file && v_entrada?.file === file ? v_entrada.url : null;
}
