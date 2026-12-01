/** Campos con aria-invalid o mensajes de error marcados con data-error="true" */
const SELECTOR_ERROR = '[aria-invalid="true"], [data-error="true"]';

/**
 * Lleva a la vista el primer campo con error dentro del contenedor (en orden del documento)
 * y, si es un campo editable, le pasa el foco.
 * Devuelve false si no encontró ningún error.
 */
export function fn_desplazarAPrimerError(container: HTMLElement | null): boolean {
    const v_elemento = container?.querySelector<HTMLElement>(SELECTOR_ERROR);
    if (!v_elemento) return false;

    v_elemento.scrollIntoView({ behavior: "smooth", block: "center" });

    if (v_elemento.matches("input, textarea, select")) {
        v_elemento.focus({ preventScroll: true });
    }

    return true;
}
