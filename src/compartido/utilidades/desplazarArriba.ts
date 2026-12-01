/**
 * Sube al inicio el contenedor con scroll más cercano al elemento.
 * En el layout del sistema el scroll no es de `window` sino del <main> de SystemLayout,
 * así que se busca el ancestro que realmente hace scroll. Si no hay ninguno, usa `window`.
 */
export function fn_desplazarArriba(element: HTMLElement | null): void {
    let v_actual = element?.parentElement ?? null;

    while (v_actual) {
        const { overflowY: v_desbordeY } = window.getComputedStyle(v_actual);
        const v_esDesplazable = v_desbordeY === "auto" || v_desbordeY === "scroll";
        if (v_esDesplazable && v_actual.scrollHeight > v_actual.clientHeight) {
            v_actual.scrollTo({ top: 0 });
            return;
        }
        v_actual = v_actual.parentElement;
    }

    window.scrollTo({ top: 0 });
}
