"use client";

import React, { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { MENSAJES, fn_crearEsquemaTexto } from "@/compartido/plataforma/formularios";
import classNames from "classnames";
import { Titulo } from "@/components/atoms/Titulo";
import { CampoFormulario } from "@/components/molecules/CampoFormulario";
import { Entrada } from "@/components/atoms/Entrada";
import { Selector } from "@/components/atoms/Selector";
import { ZonaArrastreArchivo } from "@/components/molecules/ZonaArrastreArchivo";
import { ElementoArchivo } from "@/components/molecules/ElementoArchivo";
import { AccionesFormulario } from "@/components/molecules/AccionesFormulario";
import { Boton } from "@/components/atoms/Boton";
import type { PropsPanelCreacionTicket, DatosFormularioTicket, ArchivoSubido } from "./tipos";
import styles from "./PanelCreacionTicket.module.scss";
import { CampoTextoEnriquecido } from "@/components/molecules/CampoTextoEnriquecido";

/** Texto visible de la descripción (el editor guarda HTML). */
const fn_obtenerTextoSimple = (html: string) =>
    html
        .replace(/<[^>]*>/g, " ")
        .replace(/&nbsp;/g, " ")
        .trim();
const ESQUEMA_TICKET = z.object({
    subject: fn_crearEsquemaTexto("Asunto", { requerido: true, max: 150 }),
    departmentId: z.string().min(1, MENSAJES.opcion("Área que atiende")),
    description: z
        .string()
        .max(24000, MENSAJES.maximo("Descripción del problema", 24000))
        .refine((v) => fn_obtenerTextoSimple(v).length > 0, MENSAJES.requerido("Descripción del problema")),
});
type ValoresTicket = z.infer<typeof ESQUEMA_TICKET>;

/**
 * Componente TicketCreationPanel - Formulario completo para crear un ticket
 *
 * @param {TicketCreationPanelProps} props - Las propiedades del componente
 * @returns {JSX.Element} El componente TicketCreationPanel renderizado
 */
export const PanelCreacionTicket: React.FC<PropsPanelCreacionTicket> = ({
    departments,
    onSubmit,
    onCancel,
    loading = false,
    uploadProgress = 0,
    initialValues,
    className,
    variant = "page",
}) => {
    // Campos validados con las mismas reglas del API (asunto ≤ 150, descripción con texto ≤ 24 000).
    const {
        control: v_control,
        setValue: fn_asignarValor,
        handleSubmit: fn_validar,
        formState: { errors: v_errores, isSubmitted: v_esEnviado },
    } = useForm<ValoresTicket>({
        resolver: zodResolver(ESQUEMA_TICKET),
        defaultValues: {
            subject: initialValues?.subject || "",
            departmentId: initialValues?.departmentId?.toString() || "",
            description: initialValues?.description || "",
        },
    });
    const [v_asunto, v_idDepartamento, v_descripcion] = useWatch({
        control: v_control,
        name: ["subject", "departmentId", "description"],
    });
    // Después del primer intento, cada cambio vuelve a validar y quita el mensaje al corregir.
    const fn_actualizar = (name: keyof ValoresTicket, value: string) =>
        fn_asignarValor(name, value, { shouldValidate: v_esEnviado, shouldDirty: true });
    const fn_asignarAsunto = (value: string) => fn_actualizar("subject", value);
    const fn_asignarIdDepartamento = (value: string) => fn_actualizar("departmentId", value);
    const fn_asignarDescripcion = (value: string) => fn_actualizar("description", value);
    const [v_archivosSubidos, fn_asignarArchivosSubidos] = useState<ArchivoSubido[]>(
        initialValues?.files || [],
    );
    const [v_archivosRechazados, fn_asignarArchivosRechazados] = useState<string[]>([]);
    const v_extensionesPermitidas = [
        "pdf",
        "doc",
        "docx",
        "xls",
        "xlsx",
        "csv",
        "ppt",
        "pptx",
        "jpg",
        "jpeg",
        "png",
        "gif",
    ];

    const fn_manejarArchivos = (files: File[]) => {
        const v_rechazado: string[] = [];

        const v_archivosValidos = files.filter((file) => {
            const v_externo = file.name.split(".").pop()?.toLowerCase();
            if (!v_externo || !v_extensionesPermitidas.includes(v_externo)) {
                v_rechazado.push(file.name);
                return false;
            }
            return true;
        });

        fn_asignarArchivosRechazados(v_rechazado);

        if (v_archivosValidos.length === 0) return;

        const v_nuevosArchivos: ArchivoSubido[] = v_archivosValidos.map((file, index) => ({
            id: Date.now() + index,
            name: file.name,
            status: "ready" as const,
            progress: 0,
            file,
        }));

        fn_asignarArchivosSubidos((prev) => [...prev, ...v_nuevosArchivos]);
    };
    // Eliminar archivo
    const fn_manejarEliminacionArchivo = (fileId: string | number) => {
        fn_asignarArchivosSubidos((prev) => prev.filter((file) => file.id !== fileId));
    };

    // Manejar envío del formulario
    const fn_manejarEnvio = fn_validar((values) => {
        if (loading) return;
        const v_datosFormulario: DatosFormularioTicket = {
            subject: values.subject.trim(),
            departmentId: values.departmentId,
            description: values.description,
            files: v_archivosSubidos,
        };
        onSubmit?.(v_datosFormulario);
    });

    // Manejar cancelación
    const fn_manejarCancelacion = () => {
        onCancel?.();
    };

    const v_departamento = departments.find((option) => String(option.value) === v_idDepartamento)?.label;
    const v_listaArchivos = v_archivosSubidos.length > 0 && (
        <div className={styles.filesList}>
            {v_archivosSubidos.map((file) => (
                <ElementoArchivo
                    key={file.id}
                    name={file.name}
                    status={loading ? "uploading" : "ready"}
                    progress={loading ? uploadProgress : 0}
                    description={loading ? undefined : "Seleccionado · se enviará al guardar"}
                    onRemove={loading ? undefined : () => fn_manejarEliminacionArchivo(file.id)}
                />
            ))}
        </div>
    );
    if (variant === "dialog")
        return (
            <form
                onSubmit={fn_manejarEnvio}
                noValidate
                className={classNames(styles.dialogForm, className)}
                aria-label="Nuevo ticket"
            >
                <div className={styles.dialogBody}>
                    <div className={styles.fieldsRow}>
                        <CampoFormulario
                            label="Asunto"
                            htmlFor="subject"
                            required
                            className={styles.fieldAsunto}
                            error={v_errores.subject?.message}
                        >
                            <Entrada
                                id="subject"
                                maxLength={150}
                                type="text"
                                value={v_asunto}
                                autoFocus
                                onChange={(e) => fn_asignarAsunto(e.target.value)}
                                placeholder="Ej. La impresora de recepción no imprime"
                                state={loading ? "disabled" : "default"}
                                required
                            />
                        </CampoFormulario>
                        <CampoFormulario
                            label="Área que atiende"
                            htmlFor="department"
                            required
                            error={v_errores.departmentId?.message}
                            className={styles.fieldDepartamento}
                        >
                            <Selector
                                id="department"
                                value={v_idDepartamento}
                                onChange={(e) => fn_asignarIdDepartamento(e.target.value)}
                                options={departments}
                                placeholder="Selecciona un área"
                                state={loading ? "disabled" : "default"}
                                required
                            />
                        </CampoFormulario>
                    </div>
                    <CampoFormulario
                        label="Descripción del problema"
                        htmlFor="description"
                        required
                        error={v_errores.description?.message}
                    >
                        <CampoTextoEnriquecido
                            id="description"
                            readOnly={loading}
                            value={v_descripcion}
                            onChange={fn_asignarDescripcion}
                            placeholder="Qué ocurre, desde cuándo y qué ya intentaste…"
                        />
                    </CampoFormulario>
                    <div className={styles.dialogFiles}>
                        <span className={styles.dialogLabel}>
                            Archivos adjuntos <small>· opcional</small>
                        </span>
                        <ZonaArrastreArchivo
                            subtitle="PDF, Office o imágenes. Se envían al crear el ticket."
                            accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.ppt,.pptx,.jpg,.jpeg,.png,.gif"
                            onFiles={loading ? () => {} : fn_manejarArchivos}
                            rejectedFiles={v_archivosRechazados}
                        />
                        {v_listaArchivos}
                    </div>
                </div>
                <footer className={styles.dialogFooter}>
                    <p className={styles.help}>
                        {v_departamento
                            ? `Lo recibirá ${v_departamento}`
                            : "Los campos con * son obligatorios."}
                        {v_archivosSubidos.length > 0 &&
                            ` · ${v_archivosSubidos.length} ${v_archivosSubidos.length === 1 ? "adjunto" : "adjuntos"}`}
                    </p>
                    <div className={styles.dialogActions}>
                        <Boton
                            type="button"
                            variant="outlined"
                            color="cancel"
                            onClick={fn_manejarCancelacion}
                            state={loading ? "disabled" : "default"}
                        >
                            Cancelar
                        </Boton>
                        <Boton
                            type="submit"
                            variant="contained"
                            color="default"
                            state={loading ? "loading" : "default"}
                            loadingText="Enviando..."
                        >
                            Crear ticket
                        </Boton>
                    </div>
                </footer>
            </form>
        );
    return (
        <div className={classNames(styles.TicketCreationPanel, className)}>
            <form onSubmit={fn_manejarEnvio} noValidate className={styles.form}>
                <section className={styles.details} aria-labelledby="ticket-details-title">
                    <Titulo variant="mid" tag="h2" id="ticket-details-title" className={styles.title}>
                        Detalles del ticket
                    </Titulo>
                    <p className={styles.help}>Los campos con * son obligatorios.</p>
                    <div className={styles.fieldsRow}>
                        <CampoFormulario
                            label="Asunto"
                            htmlFor="subject"
                            required
                            className={styles.fieldAsunto}
                            error={v_errores.subject?.message}
                        >
                            <Entrada
                                id="subject"
                                maxLength={150}
                                type="text"
                                value={v_asunto}
                                onChange={(e) => fn_asignarAsunto(e.target.value)}
                                placeholder="Ingresa el asunto"
                                state={loading ? "disabled" : "default"}
                                required
                            />
                        </CampoFormulario>
                        <CampoFormulario
                            label="Departamento"
                            htmlFor="department"
                            required
                            error={v_errores.departmentId?.message}
                            className={styles.fieldDepartamento}
                        >
                            <Selector
                                id="department"
                                value={v_idDepartamento}
                                onChange={(e) => fn_asignarIdDepartamento(e.target.value)}
                                options={departments}
                                placeholder="Selecciona un departamento"
                                state={loading ? "disabled" : "default"}
                                required
                            />
                        </CampoFormulario>
                    </div>
                    <CampoFormulario
                        label="Descripción del problema"
                        htmlFor="description"
                        required
                        error={v_errores.description?.message}
                    >
                        <CampoTextoEnriquecido
                            id="description"
                            readOnly={loading}
                            value={v_descripcion}
                            onChange={fn_asignarDescripcion}
                            placeholder="Describe el problema detalladamente..."
                        />
                    </CampoFormulario>
                </section>
                <section className={styles.filesSection} aria-labelledby="ticket-files-title">
                    <Titulo variant="mid" tag="h2" id="ticket-files-title">
                        Archivos adjuntos
                    </Titulo>
                    <ZonaArrastreArchivo
                        subtitle="PDF, documentos de Office e imágenes. Se enviarán al guardar."
                        accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.ppt,.pptx,.jpg,.jpeg,.png,.gif"
                        onFiles={loading ? () => {} : fn_manejarArchivos}
                        rejectedFiles={v_archivosRechazados}
                    />
                    {v_listaArchivos}
                </section>
                <aside className={styles.summary} aria-labelledby="ticket-summary-title">
                    <Titulo variant="mid" tag="h2" id="ticket-summary-title">
                        Resumen de la solicitud
                    </Titulo>
                    <p className={styles.help}>Verifica los datos antes de crear el ticket.</p>
                    <dl>
                        <div>
                            <dt>Departamento</dt>
                            <dd>{v_departamento || "Sin seleccionar"}</dd>
                        </div>
                        <div>
                            <dt>Asunto</dt>
                            <dd>{v_asunto.trim() || "Sin asunto"}</dd>
                        </div>
                        <div>
                            <dt>Archivos</dt>
                            <dd>
                                {v_archivosSubidos.length}{" "}
                                {v_archivosSubidos.length === 1 ? "adjunto" : "adjuntos"}
                            </dd>
                        </div>
                    </dl>
                </aside>
                <AccionesFormulario align="right" className={styles.formActions}>
                    <Boton
                        type="button"
                        variant="outlined"
                        color="cancel"
                        onClick={fn_manejarCancelacion}
                        state={loading ? "disabled" : "default"}
                    >
                        Cancelar
                    </Boton>
                    <Boton
                        type="submit"
                        variant="contained"
                        color="default"
                        icon="plus-solid"
                        state={loading ? "loading" : "default"}
                        loadingText="Enviando..."
                    >
                        Crear ticket
                    </Boton>
                </AccionesFormulario>
            </form>
        </div>
    );
};
export default PanelCreacionTicket;
