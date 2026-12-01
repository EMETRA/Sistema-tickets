"use client";
import { useQueryClient } from "@tanstack/react-query";
import { fn_obtenerClavePlataforma, useConsultaPlataforma } from "@/compartido/plataforma/consulta";
import { useEffect, useState, useMemo } from "react";
import { Boton } from "@/components/atoms/Boton";
import { fn_ejecutarComandoPlataforma, ErrorPlataforma } from "@/compartido/plataforma/cliente";
import { CambioAdministrativoCancelado } from "@/compartido/api/confirmacionAdministrativa";
import { EntradaEtiqueta } from "@/components/molecules/EntradaEtiqueta/EntradaEtiqueta";
import styles from "./ClasificacionTicket.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";
type Etiqueta = { id: string; nombre: string; color?: string | null };
export function ClasificacionTicket({
    ticketId,
    catalog,
    editable,
    admin,
    onSaved,
    onDirtyChange,
    onBusyChange,
    onCountChange,
    onCatalogChanged,
    catalogReady = true,
}: {
    ticketId: string;
    catalog: Etiqueta[];
    editable: boolean;
    admin: boolean;
    onSaved: () => Promise<void>;
    onDirtyChange: (dirty: boolean) => void;
    onBusyChange: (busy: boolean) => void;
    onCountChange: (count: number | null) => void;
    onCatalogChanged?: () => Promise<unknown>;
    catalogReady?: boolean;
}) {
    const v_clienteConsulta = useQueryClient();
    const [v_borrador, fn_asignarBorrador] = useState<string[] | null>(null),
        [v_estaOcupado, fn_asignarEstaOcupado] = useState(false),
        [v_errorAccion, fn_asignarErrorAccion] = useState("");
    const [v_etiquetasCreadas, fn_asignarEtiquetasCreadas] = useState<Etiqueta[]>([]),
        [v_mensajeCatalogo, fn_asignarMensajeCatalogo] = useState("");
    const [v_referenciaAccion, fn_asignarReferenciaAccion] = useState<string>();
    const [v_estaGuardado, fn_asignarEstaGuardado] = useState(false);
    type EtiquetasCrudas = {
        version: number;
        etiquetas: { id: number; nombre: string; color: string | null }[];
        puedeEditar: boolean;
    };
    const v_rutaEtiquetas = `/tickets/${ticketId}/tags`;
    const v_consultaEtiquetas = useConsultaPlataforma<EtiquetasCrudas>(v_rutaEtiquetas);
    const v_aplicado = useMemo(
        () =>
            v_consultaEtiquetas.data
                ? {
                      ...v_consultaEtiquetas.data,
                      etiquetas: v_consultaEtiquetas.data.etiquetas.map((tag) => ({
                          ...tag,
                          id: String(tag.id),
                      })),
                  }
                : null,
        [v_consultaEtiquetas.data],
    );
    // Selección en edición; sin cambios, coincide con las etiquetas guardadas.
    const v_seleccionado = v_borrador ?? v_aplicado?.etiquetas.map((tag) => tag.id) ?? [];
    const v_estaCargando = v_consultaEtiquetas.isPending;
    const v_falloCarga = v_consultaEtiquetas.error;
    const v_error =
        v_errorAccion ||
        (v_falloCarga
            ? v_falloCarga instanceof Error
                ? v_falloCarga.message
                : "No se pudieron consultar las etiquetas."
            : "");
    const v_referencia =
        v_referenciaAccion ?? (v_falloCarga instanceof ErrorPlataforma ? v_falloCarga.reference : undefined);
    // Avisa al detalle del ticket cuántas etiquetas tiene y que no hay cambios pendientes.
    useEffect(() => {
        onCountChange(v_aplicado ? v_aplicado.etiquetas.length : null);
        if (v_aplicado) onDirtyChange(false);
    }, [v_aplicado, onCountChange, onDirtyChange]);
    const v_etiquetasGuardadas = v_aplicado?.etiquetas || [];
    const fn_esMismo = (ids: string[]) =>
        ids.length === v_etiquetasGuardadas.length &&
        v_etiquetasGuardadas.every((tag) => ids.includes(tag.id));
    const v_estaModificado = !fn_esMismo(v_seleccionado);
    const v_opciones = [
        ...new Map(
            [...v_etiquetasGuardadas, ...v_etiquetasCreadas, ...catalog].map((tag) => [tag.id, tag]),
        ).values(),
    ];
    const fn_plegar = (value: string) =>
        value
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLocaleLowerCase("es")
            .trim()
            .replace(/\s+/g, " ");
    function fn_seleccionar(next: string[]) {
        fn_asignarBorrador(next);
        fn_asignarEstaGuardado(false);
        onDirtyChange(!fn_esMismo(next));
        fn_asignarErrorAccion("");
    }
    async function fn_guardar() {
        if (!v_aplicado) return;
        fn_asignarEstaOcupado(true);
        onBusyChange(true);
        fn_asignarErrorAccion("");
        fn_asignarReferenciaAccion(undefined);
        try {
            const v_resultado = await fn_ejecutarComandoPlataforma<{
                version: number;
                etiquetas: {
                    id: number;
                    nombre: string;
                    color: string | null;
                }[];
            }>(
                `/tickets/${Number(ticketId)}/tags`,
                "POST",
                {
                    version: v_aplicado.version,
                    tagIds: v_seleccionado.map(Number).sort((a, b) => a - b),
                },
                admin,
                `Clasificar ticket #${ticketId}: ${
                    v_opciones
                        .filter((tag) => v_seleccionado.includes(tag.id))
                        .map((tag) => tag.nombre)
                        .join(", ") || "Sin etiquetas"
                }`,
            );
            // La ficha guarda la clasificación aplicada; la edición vuelve a «sin cambios».
            v_clienteConsulta.setQueryData<EtiquetasCrudas>(
                fn_obtenerClavePlataforma(v_rutaEtiquetas),
                (previous) =>
                    previous
                        ? { ...previous, version: v_resultado.version, etiquetas: v_resultado.etiquetas }
                        : previous,
            );
            fn_asignarBorrador(null);
            onDirtyChange(false);
            onCountChange(v_resultado.etiquetas.length);
            await onSaved();
            fn_asignarMensajeCatalogo("");
            fn_asignarEstaGuardado(true);
        } catch (failure) {
            if (!(failure instanceof CambioAdministrativoCancelado)) {
                fn_asignarErrorAccion(
                    failure instanceof Error
                        ? failure.message
                        : "No se pudieron guardar las etiquetas. Conservamos tu selección para reintentar.",
                );
                fn_asignarReferenciaAccion(
                    failure instanceof ErrorPlataforma ? failure.reference : undefined,
                );
            }
        } finally {
            fn_asignarEstaOcupado(false);
            onBusyChange(false);
        }
    }
    async function fn_gestionarCatalogo(initial = false, name = "") {
        fn_asignarEstaOcupado(true);
        onBusyChange(true);
        fn_asignarErrorAccion("");
        fn_asignarMensajeCatalogo("");
        fn_asignarReferenciaAccion(undefined);
        try {
            const v_resultado = await fn_ejecutarComandoPlataforma<{
                etiquetas: {
                    id: number;
                    nombre: string;
                    color: string | null;
                }[];
            }>(
                "/tickets/tag-catalog" + (initial ? "/initialize" : ""),
                "POST",
                initial ? {} : { nombre: name, color: "#4763E4" },
                true,
                initial ? "Crear etiquetas iniciales de trabajo" : "Crear etiqueta " + name,
            );
            if (!initial) {
                const v_etiqueta = v_resultado.etiquetas.find(
                    (t) => fn_plegar(t.nombre.trim()) === fn_plegar(name.trim()),
                );
                if (!v_etiqueta)
                    throw new Error(
                        "La etiqueta se creó pero no pudo seleccionarse. Actualiza el catálogo antes de continuar.",
                    );
                const v_creado = { ...v_etiqueta, id: String(v_etiqueta.id) };
                fn_asignarEtiquetasCreadas((previous) => [
                    ...previous.filter((t) => t.id !== v_creado.id),
                    v_creado,
                ]);
                if (!v_seleccionado.includes(v_creado.id)) fn_seleccionar([...v_seleccionado, v_creado.id]);
            }
            await onCatalogChanged?.();
            fn_asignarMensajeCatalogo(
                initial
                    ? "Catálogo inicial disponible. Ya puedes escoger etiquetas."
                    : "Etiqueta creada y seleccionada. Guarda las etiquetas para aplicarla al ticket.",
            );
            return true;
        } catch (failure) {
            if (!(failure instanceof CambioAdministrativoCancelado)) {
                fn_asignarErrorAccion(
                    failure instanceof Error ? failure.message : "No se pudo actualizar el catálogo",
                );
                fn_asignarReferenciaAccion(
                    failure instanceof ErrorPlataforma ? failure.reference : undefined,
                );
            }
            return false;
        } finally {
            fn_asignarEstaOcupado(false);
            onBusyChange(false);
        }
    }
    return (
        <div className={styles.classification}>
            {admin && catalogReady && !catalog.length && (
                <section aria-label="Administrar catálogo de etiquetas">
                    <p>
                        El catálogo está vacío. Puedes cargar Mantenimiento, Reporte, Formulario, Instalación,
                        Limpieza y Diagnóstico.
                    </p>
                    <Boton
                        type="button"
                        variant="outlined"
                        state={v_estaOcupado ? "loading" : "default"}
                        onClick={() => void fn_gestionarCatalogo(true)}
                    >
                        Crear etiquetas iniciales
                    </Boton>
                </section>
            )}
            {v_mensajeCatalogo && <p role="status">{v_mensajeCatalogo}</p>}
            {v_error && v_aplicado && !(editable && v_aplicado.puedeEditar) && (
                <p role="alert">
                    {v_error}
                    {v_referencia ? " Referencia: " + v_referencia : ""}
                </p>
            )}
            {!(v_aplicado && editable && v_aplicado.puedeEditar) && (
                <div className={styles.applied} aria-label="Etiquetas guardadas">
                    {v_etiquetasGuardadas.length ? (
                        v_etiquetasGuardadas.map((tag) => <span key={tag.id}>{tag.nombre}</span>)
                    ) : (
                        <p>Sin etiquetas guardadas.</p>
                    )}
                </div>
            )}
            {v_estaCargando && <Esqueleto variant="lines" rows={2} label="Consultando clasificación…" />}
            {!v_estaCargando && v_error && !v_aplicado && (
                <div role="alert">
                    <p>{v_error}</p>
                    {v_referencia && <p>Referencia: {v_referencia}</p>}
                    <Boton
                        variant="outlined"
                        onClick={() => {
                            fn_asignarBorrador(null);
                            fn_asignarErrorAccion("");
                            fn_asignarReferenciaAccion(undefined);
                            void v_consultaEtiquetas.refetch();
                        }}
                    >
                        Reintentar etiquetas
                    </Boton>
                </div>
            )}
            {!v_estaCargando && v_aplicado && editable && v_aplicado.puedeEditar ? (
                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        void fn_guardar();
                    }}
                >
                    <p>
                        Clasifica el trabajo realizado. Guarda al menos una etiqueta antes de resolver el
                        ticket.
                    </p>
                    <EntradaEtiqueta
                        options={v_opciones}
                        value={v_seleccionado}
                        onChange={fn_seleccionar}
                        disabled={v_estaOcupado || !catalogReady}
                        onCreate={
                            admin && catalogReady ? (name) => fn_gestionarCatalogo(false, name) : undefined
                        }
                    />
                    <p className={styles.count}>
                        {v_seleccionado.length} de 10 seleccionadas
                        {v_estaModificado ? " · Cambios sin guardar" : ""}
                    </p>
                    {v_estaGuardado && <p role="status">Etiquetas guardadas.</p>}
                    {v_error && (
                        <div role="alert">
                            <p>{v_error}</p>
                            {v_referencia && <p>Referencia: {v_referencia}</p>}
                            <Boton
                                type="button"
                                variant="outlined"
                                state={v_estaOcupado ? "disabled" : "default"}
                                onClick={() => {
                                    fn_asignarBorrador(null);
                                    fn_asignarErrorAccion("");
                                    fn_asignarReferenciaAccion(undefined);
                                    void v_consultaEtiquetas.refetch();
                                }}
                            >
                                Actualizar etiquetas guardadas
                            </Boton>
                            <p>
                                Actualizar recupera la clasificación del servidor y descarta la selección
                                pendiente.
                            </p>
                        </div>
                    )}
                    <Boton
                        type="submit"
                        fullWidth
                        state={v_estaOcupado ? "loading" : !v_estaModificado ? "disabled" : "default"}
                    >
                        Guardar etiquetas
                    </Boton>
                </form>
            ) : (
                !v_estaCargando &&
                v_aplicado && (
                    <p>
                        Las etiquetas se gestionan por el responsable después de la asignación, mientras el
                        ticket está abierto.
                    </p>
                )
            )}
        </div>
    );
}
