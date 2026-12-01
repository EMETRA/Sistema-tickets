"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { PasoRecorrido } from "@/compartido/configuracion/recorridoGuiado";
import { fn_medirEscalaUi } from "@/compartido/plataforma/tema";
import styles from "./RecorridoGuiado.module.scss";

const ESPACIO = 14;
const RELLENO = 6;

/** Elemento visible en pantalla para el selector (o null si no aplica). */
function fn_buscarDestino(selector?: string) {
    if (!selector) return null;
    const v_el = document.querySelector<HTMLElement>(selector);
    if (!v_el) return null;
    const v_r = v_el.getBoundingClientRect();
    if (v_r.width < 2 || v_r.height < 2) return null;
    if (v_r.right < 0 || v_r.left > window.innerWidth) return null;
    const v_estilo = getComputedStyle(v_el);
    if (v_estilo.visibility === "hidden" || v_estilo.display === "none") return null;
    return v_el;
}

/**
 * Recorrido guiado: oscurece la pantalla, resalta un elemento y explica para
 * qué sirve. Se maneja con mouse, teclado (← → Esc) o lector de pantalla.
 * Los pasos sin elemento visible se omiten; los pasos sin `target` se centran.
 */
export function RecorridoGuiado({
    steps,
    open,
    onClose,
}: {
    steps: PasoRecorrido[];
    open: boolean;
    /** `completed` es false si la persona eligió «Saltar recorrido». */
    onClose: (completed: boolean) => void;
}) {
    // Cada apertura monta el recorrido de nuevo: pasos y posición desde cero.
    return open ? <DialogoRecorrido steps={steps} onClose={onClose} /> : null;
}

function DialogoRecorrido({
    steps,
    onClose,
}: {
    steps: PasoRecorrido[];
    onClose: (completed: boolean) => void;
}) {
    const v_dialogo = useRef<HTMLDialogElement>(null),
        v_tarjeta = useRef<HTMLDivElement>(null),
        v_punto = useRef<HTMLDivElement>(null),
        v_sombra = useRef<HTMLDivElement>(null),
        v_siguiente = useRef<HTMLButtonElement>(null);
    // Pasos que aplican en esta pantalla (se calcula una vez, al abrir).
    const [v_disponible] = useState(() => steps.filter((s) => !s.target || fn_buscarDestino(s.target)));
    const [v_indice, fn_asignarIndice] = useState(0);
    const v_paso = v_disponible[v_indice];
    const v_esUltimo = v_indice === v_disponible.length - 1;

    useEffect(() => {
        const v_d = v_dialogo.current;
        if (v_d && !v_d.open) v_d.showModal();
        // showModal enfoca el diálogo: llevar el foco al botón principal.
        const v_temporizador = setTimeout(() => v_siguiente.current?.focus(), 80);
        return () => {
            clearTimeout(v_temporizador);
            if (v_d?.open) v_d.close();
        };
    }, []);

    /** Coloca el resaltado y la tarjeta (estilos directos: sin re-render). */
    const fn_obtenerLugar = useCallback(() => {
        const v_c = v_tarjeta.current,
            v_sp = v_punto.current,
            v_sh = v_sombra.current;
        if (!v_paso || !v_c || !v_sp || !v_sh) return;
        const { scale: v_escala } = fn_medirEscalaUi();
        const v_vw = window.innerWidth / v_escala,
            v_vh = window.innerHeight / v_escala;
        const v_el = fn_buscarDestino(v_paso.target);
        const v_cw = v_c.offsetWidth || 360,
            v_ch = v_c.offsetHeight || 220;
        if (!v_el) {
            v_sp.hidden = true;
            v_sh.dataset.full = "true";
            v_c.style.left = Math.max(16, (v_vw - v_cw) / 2) + "px";
            v_c.style.top = Math.max(16, (v_vh - v_ch) / 2) + "px";
            v_c.style.visibility = "visible";
            return;
        }
        const v_r = v_el.getBoundingClientRect();
        const v_caja = {
            left: v_r.left / v_escala - RELLENO,
            top: v_r.top / v_escala - RELLENO,
            width: v_r.width / v_escala + RELLENO * 2,
            height: v_r.height / v_escala + RELLENO * 2,
        };
        v_sp.hidden = false;
        delete v_sh.dataset.full;
        Object.assign(v_sp.style, {
            left: v_caja.left + "px",
            top: v_caja.top + "px",
            width: v_caja.width + "px",
            height: v_caja.height + "px",
        });
        const fn_acotarX = (x: number) => Math.min(Math.max(16, x), v_vw - v_cw - 16);
        const fn_acotarY = (y: number) => Math.min(Math.max(16, y), v_vh - v_ch - 16);
        let v_izquierdo: number, v_superior: number;
        if (v_caja.left + v_caja.width + ESPACIO + v_cw <= v_vw - 16) {
            v_izquierdo = v_caja.left + v_caja.width + ESPACIO;
            v_superior = fn_acotarY(v_caja.top + v_caja.height / 2 - v_ch / 2);
        } else if (v_caja.top + v_caja.height + ESPACIO + v_ch <= v_vh - 16) {
            v_izquierdo = fn_acotarX(v_caja.left + v_caja.width / 2 - v_cw / 2);
            v_superior = v_caja.top + v_caja.height + ESPACIO;
        } else if (v_caja.left - ESPACIO - v_cw >= 16) {
            v_izquierdo = v_caja.left - ESPACIO - v_cw;
            v_superior = fn_acotarY(v_caja.top + v_caja.height / 2 - v_ch / 2);
        } else {
            v_izquierdo = fn_acotarX(v_caja.left + v_caja.width / 2 - v_cw / 2);
            v_superior = fn_acotarY(v_caja.top - ESPACIO - v_ch);
        }
        v_c.style.left = v_izquierdo + "px";
        v_c.style.top = v_superior + "px";
        v_c.style.visibility = "visible";
    }, [v_paso]);

    useLayoutEffect(() => {
        if (!v_paso) return;
        fn_buscarDestino(v_paso.target)?.scrollIntoView({ block: "nearest", inline: "nearest" });
        fn_obtenerLugar();
        v_siguiente.current?.focus();
        window.addEventListener("resize", fn_obtenerLugar);
        window.addEventListener("scroll", fn_obtenerLugar, true);
        return () => {
            window.removeEventListener("resize", fn_obtenerLugar);
            window.removeEventListener("scroll", fn_obtenerLugar, true);
        };
    }, [v_paso, fn_obtenerLugar]);

    return (
        <dialog
            ref={v_dialogo}
            className={styles.tour}
            aria-labelledby="recorrido-titulo"
            aria-describedby="recorrido-texto"
            onCancel={(e) => {
                e.preventDefault();
                onClose(false);
            }}
            onKeyDown={(e) => {
                if (e.key === "ArrowRight" && !v_esUltimo) fn_asignarIndice((i) => i + 1);
                if (e.key === "ArrowLeft" && v_indice > 0) fn_asignarIndice((i) => i - 1);
            }}
        >
            <div ref={v_sombra} className={styles.shade} data-full="true" aria-hidden="true" />
            <div ref={v_punto} className={styles.spot} aria-hidden="true" hidden />
            {v_paso && (
                <div ref={v_tarjeta} className={styles.card} style={{ visibility: "hidden" }}>
                    <p className={styles.count} aria-live="polite">
                        Paso {v_indice + 1} de {v_disponible.length}
                    </p>
                    <h2 id="recorrido-titulo">{v_paso.title}</h2>
                    <p id="recorrido-texto" className={styles.body}>
                        {v_paso.body}
                    </p>
                    <div className={styles.dots} aria-hidden="true">
                        {v_disponible.map((s, i) => (
                            <span
                                key={s.id}
                                data-done={i < v_indice || undefined}
                                data-current={i === v_indice || undefined}
                            />
                        ))}
                    </div>
                    <div className={styles.actions}>
                        {!v_esUltimo && (
                            <button type="button" className={styles.skip} onClick={() => onClose(false)}>
                                Saltar recorrido
                            </button>
                        )}
                        <span className={styles.spacer} />
                        {v_indice > 0 && (
                            <button
                                type="button"
                                className={styles.secondary}
                                onClick={() => fn_asignarIndice((i) => i - 1)}
                            >
                                Anterior
                            </button>
                        )}
                        <button
                            ref={v_siguiente}
                            type="button"
                            className={styles.primary}
                            onClick={() => (v_esUltimo ? onClose(true) : fn_asignarIndice((i) => i + 1))}
                        >
                            {v_esUltimo ? "Terminar" : v_indice === 0 ? "Empezar" : "Siguiente"}
                        </button>
                    </div>
                </div>
            )}
        </dialog>
    );
}
export default RecorridoGuiado;
