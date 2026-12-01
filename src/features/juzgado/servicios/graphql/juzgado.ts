import {
    fn_obtenerClienteSolicitudGraphql,
    fn_consultarApi,
} from "../../../../compartido/api/graphql/cliente";
import { ErrorArchivoJuzgado, fn_obtenerReferenciaArchivo } from "./juzgadoArchivo";
export type CoincidenciaJuzgado = {
    codigoCaso: string;
    usoPlaca: string;
    placa: string;
    estado: string;
    registradaEn: string;
    remision?: string | null;
};
export async function fn_buscarCasosJuzgado(prefijo: string): Promise<CoincidenciaJuzgado[]> {
    const v_opciones = { variables: { prefijo } };
    const v_consulta = `query BuscarCasos($prefijo: String!) {
      viviJuzgadoBuscar(prefijo:$prefijo) { codigoCaso usoPlaca placa estado registradaEn remision }
    }`;
    try {
        return (
            await fn_obtenerClienteSolicitudGraphql<{ viviJuzgadoBuscar: CoincidenciaJuzgado[] }>(
                v_consulta,
                v_opciones,
            )
        ).viviJuzgadoBuscar;
    } catch (error) {
        if (
            !fn_esContratoAnterior(
                error,
                /^Cannot query field "remision" on type "ViviJuzgadoCoincidencia"\./,
            )
        )
            throw error;
        return (
            await fn_obtenerClienteSolicitudGraphql<{ viviJuzgadoBuscar: CoincidenciaJuzgado[] }>(
                v_consulta.replace(" registradaEn remision", " registradaEn"),
                v_opciones,
            )
        ).viviJuzgadoBuscar;
    }
}

export type EvidenciaJuzgado = {
    id: string;
    origen: string;
    mime: string;
    tamanoBytes: string;
    estado: string;
    capturadaEn?: string | null;
};
export type DocumentoJuzgado = {
    id: string;
    tipoDocumento: string;
    numeroVersion: string;
    versionPlantilla: string;
    mime: string;
    tamanoBytes: string;
    generadoEn: string;
};
export type SedeJuzgado = {
    codigo: string;
    nombre: string;
    direccion: string | null;
    horario: string | null;
};
export type VerificacionBanqueta = {
    version: string | null;
    ubicacionInicial: string | null;
    limiteAcera: string | null;
    ruedaDelantera: string | null;
    ruedaTrasera: string | null;
    estructuraSobreAcera: string | null;
};
export type AnalisisArchivo = {
    idEvidencia: string | null;
    decision: string | null;
    motivo: string | null;
    hecho: string | null;
    placa: string | null;
    comparacionPlaca: string | null;
    compatibilidad: string | null;
    marca: string | null;
    indicioMarca?: string | null;
    ubicacionVehiculo?: string | null;
    verificacionBanqueta?: VerificacionBanqueta | null;
    contenidoSensible: boolean | null;
    posiblePantalla: boolean | null;
    analizadoEn: string | null;
    fotogramas: number | null;
};
export type AnalisisEvidencias = {
    modo?: string | null;
    disponible: boolean;
    estado: string;
    modelo: string | null;
    versionPolitica: string | null;
    creadoEn: string | null;
    terminadoEn: string | null;
    referenciaEstado: string | null;
    referenciaFuente: string | null;
    errorReferencia: string | null;
    codigoError: string | null;
    esPoliticaConjunto: boolean;
    continuoConObservaciones?: boolean | null;
    criterioMotivo?: string | null;
    verificacionMotivo?: string | null;
    archivos: AnalisisArchivo[];
    intentos?: number | null;
    intentosPrevios?: { numero: number; estado: string }[] | null;
};
export type DetalleJuzgado = {
    codigoCaso: string;
    estadoCaso: string;
    caso: {
        id: string;
        codigoCaso: string;
        usoPlaca: string;
        placa: string;
        regla: string;
        observaciones: string | null;
        estado: string;
        registradaEn: string;
        procedimiento?: string | null;
        fechaHecho?: string | null;
        lugar?: string | null;
        latitud?: string | null;
        longitud?: string | null;
        multa?: {
            ciudad: string;
            serie: string;
            numero: string;
            placa: string;
            fecha: string | null;
            lugar: string | null;
            regla: string | null;
            monto: string | null;
            agente: string | null;
            fundamento: string | null;
            fechaPago: string | null;
        } | null;
        evidenciasDenuncia: EvidenciaJuzgado[];
        analisisEvidencias?: AnalisisEvidencias | null;
        defensa: {
            id: string;
            nombreDeclarado: string;
            argumentos: string;
            evidencias: EvidenciaJuzgado[];
        } | null;
    };
    expediente: {
        id: string;
        version: string | null;
        codigoJuzgado: string;
        nombreJuzgado: string;
        direccionJuzgado: string | null;
        horarioJuzgado: string | null;
        estado: string;
        idActorReceptor: string;
        recibidaEn: string;
        numeroInterno: string | null;
        observacion: string | null;
        gestiones: {
            id: string;
            idActor: string;
            tipoGestion: string;
            ocurridaEn: string;
            observacion: string | null;
        }[];
        resolucion: {
            id: string;
            decision: string;
            fundamento: string;
            autoridadSnapshot: string;
            versionPlantilla: string;
            resueltaEn: string;
            idActorJuez: string;
        } | null;
        remision: { ciudad: string; serie: string; numero: string } | null;
        documentos: DocumentoJuzgado[];
    } | null;
};
export type EntradaRecepcion = {
    codigoCaso: string;
    codigoJuzgado: string;
    requestId: string;
    numeroInterno?: string;
    observacion?: string;
};
export type EntradaResolucion = {
    idExpediente: string;
    fundamento: string;
    requestId: string;
    claveIdempotencia: string;
    versionExpediente?: string;
};
export type EntradaGestion = {
    idExpediente: string;
    tipoGestion: string;
    observacion: string;
    requestId: string;
};
export type ResultadoJudicial = {
    idResolucion: string;
    codigoCaso: string;
    estadoCaso: string;
    estadoExpediente: string;
    decision: string;
    reutilizada: boolean;
    estadoDocumento: "DISPONIBLE" | "ERROR_REINTENTABLE";
    documento: DocumentoJuzgado | null;
    remision?: { ciudad: string; serie: string; numero: string };
};

export const DETALLE_JUZGADO = `query ViviJuzgadoDetalle($codigoCaso: String!) {
 viviJuzgadoDetalle(codigoCaso: $codigoCaso) { codigoCaso estadoCaso
  caso { id codigoCaso usoPlaca placa regla observaciones estado registradaEn
   analisisEvidencias { disponible estado modo modelo versionPolitica creadoEn terminadoEn referenciaEstado referenciaFuente errorReferencia codigoError esPoliticaConjunto
    archivos { idEvidencia decision motivo hecho placa comparacionPlaca compatibilidad marca indicioMarca contenidoSensible posiblePantalla analizadoEn fotogramas }
   }
   evidenciasDenuncia { id origen mime tamanoBytes estado }
   defensa { id nombreDeclarado argumentos evidencias { id origen mime tamanoBytes estado } }
  }
  expediente { id version codigoJuzgado nombreJuzgado direccionJuzgado horarioJuzgado estado idActorReceptor recibidaEn numeroInterno observacion
   gestiones { id idActor tipoGestion ocurridaEn observacion }
   resolucion { id decision fundamento autoridadSnapshot versionPlantilla resueltaEn idActorJuez }
   remision { ciudad serie numero }
   documentos { id tipoDocumento numeroVersion versionPlantilla mime tamanoBytes generadoEn }
  }
 }
}`;
// Contrato ampliado con una unica lectura de compatibilidad si el API aun
// no se ha actualizado. No repetir mutaciones ni ocultar otros errores.
export const DETALLE_JUZGADO_ANALISIS = DETALLE_JUZGADO.replace(
    "esPoliticaConjunto",
    "esPoliticaConjunto continuoConObservaciones criterioMotivo verificacionMotivo",
).replace(
    "indicioMarca",
    "indicioMarca ubicacionVehiculo verificacionBanqueta { version ubicacionInicial limiteAcera ruedaDelantera ruedaTrasera estructuraSobreAcera }",
);

export const DETALLE_JUZGADO_PMT = DETALLE_JUZGADO_ANALISIS.replace(
    "caso { id codigoCaso usoPlaca placa regla observaciones estado registradaEn",
    `caso { id codigoCaso usoPlaca placa regla observaciones estado registradaEn
      procedimiento fechaHecho lugar latitud longitud
      multa { ciudad serie numero placa fecha lugar regla monto agente fundamento fechaPago }`,
)
    .replace(
        "analisisEvidencias { disponible",
        "analisisEvidencias { intentos intentosPrevios { numero estado } disponible",
    )
    .replace(
        "evidenciasDenuncia { id origen mime tamanoBytes estado }",
        "evidenciasDenuncia { id origen mime tamanoBytes estado capturadaEn }",
    );

function fn_esContratoAnterior(error: unknown, campos: RegExp): boolean {
    const v_errores = (
        error as {
            graphQLErrors?: { message?: string; extensions?: { code?: string } }[];
        }
    )?.graphQLErrors;
    return (
        !!v_errores?.length &&
        v_errores.every(
            (e) => e.extensions?.code === "GRAPHQL_VALIDATION_FAILED" && campos.test(e.message || ""),
        )
    );
}

export async function fn_consultarCasoJuzgado(codigoCaso: string): Promise<DetalleJuzgado> {
    const v_opciones = { variables: { codigoCaso } };
    const fn_leer = (query: string) =>
        fn_obtenerClienteSolicitudGraphql<{ viviJuzgadoDetalle: DetalleJuzgado }>(query, v_opciones);
    let v_datos: { viviJuzgadoDetalle: DetalleJuzgado };
    const v_camposPmt =
        '^Cannot query field "(?:(?:procedimiento|fechaHecho|lugar|latitud|longitud|multa)" on type "ViviJuzgadoCaso|(?:intentos|intentosPrevios)" on type "ViviJuzgadoAnalisis|capturadaEn" on type "ViviJuzgadoEvidencia)"';
    const v_camposIa =
        '^Cannot query field "(continuoConObservaciones|criterioMotivo|verificacionMotivo|ubicacionVehiculo|verificacionBanqueta)" on type "ViviJuzgadoAnalisis(?:Archivo)?"';
    try {
        v_datos = await fn_leer(DETALLE_JUZGADO_PMT);
    } catch (error) {
        if (!fn_esContratoAnterior(error, new RegExp(v_camposPmt + "|" + v_camposIa))) throw error;
        v_datos = await fn_leer(
            fn_esContratoAnterior(error, new RegExp(v_camposPmt))
                ? DETALLE_JUZGADO_ANALISIS
                : DETALLE_JUZGADO,
        );
    }
    if (v_datos?.viviJuzgadoDetalle?.codigoCaso !== codigoCaso)
        throw new Error("No se recibió el caso solicitado");
    return v_datos.viviJuzgadoDetalle;
}
export async function fn_consultarSedesJuzgado(): Promise<SedeJuzgado[]> {
    const v_datos = await fn_obtenerClienteSolicitudGraphql<{ viviJuzgadoSedes: SedeJuzgado[] }>(
        "query ViviJuzgadoSedes { viviJuzgadoSedes { codigo nombre direccion horario } }",
    );
    return v_datos.viviJuzgadoSedes;
}
export async function fn_recibirCasoJuzgado(input: EntradaRecepcion) {
    return fn_obtenerClienteSolicitudGraphql(
        `mutation RecibirCaso($input: RegistrarRecepcionJuzgadoInput!) { viviJuzgadoRegistrarRecepcion(input: $input) { idExpediente codigoCaso estado estadoCaso reutilizada } }`,
        { variables: { input } },
    );
}
export async function fn_registrarGestionJuzgado(input: EntradaGestion) {
    return fn_obtenerClienteSolicitudGraphql(
        `mutation RegistrarGestion($input: RegistrarGestionJuzgadoInput!) { viviJuzgadoRegistrarGestion(input: $input) { idGestion idExpediente tipoGestion estadoExpediente reutilizada } }`,
        { variables: { input } },
    );
}
export async function fn_resolverCasoJuzgado(
    decision: "ACOGIDA" | "NO_ACOGIDA",
    input: EntradaResolucion,
): Promise<ResultadoJudicial> {
    const v_operacion =
        decision === "ACOGIDA" ? "viviJuzgadoResolverAcogida" : "viviJuzgadoResolverNoAcogida";
    const v_tipo = decision === "ACOGIDA" ? "ResolverAcogidaInput" : "ResolverNoAcogidaInput";
    const v_datos = await fn_obtenerClienteSolicitudGraphql<Record<string, ResultadoJudicial>>(
        `mutation ResolverCaso($input: ${v_tipo}!) { ${v_operacion}(input: $input) { idResolucion codigoCaso estadoCaso estadoExpediente decision reutilizada estadoDocumento documento { id tipoDocumento numeroVersion versionPlantilla mime tamanoBytes generadoEn } ${decision === "NO_ACOGIDA" ? "remision { ciudad serie numero }" : ""} } }`,
        { variables: { input } },
    );
    return v_datos[v_operacion];
}
export function fn_generarDocumentoJuzgado(id: string) {
    return fn_consultarApi<DocumentoJuzgado>(
        `/api/JUZ01/resoluciones/${encodeURIComponent(id)}/documento/generar`,
        undefined,
        { method: "POST" },
    );
}
export async function fn_obtenerArchivoJuzgado(
    tipo: "evidencias" | "documentos",
    id: string,
    signal?: AbortSignal,
) {
    const { useAlmacenAutenticacion } = await import("@/compartido/estado/useAlmacenAutenticacion");
    const v_token = useAlmacenAutenticacion.getState().token;
    const v_respuesta = await fetch(`/api/JUZ01/${tipo}/${encodeURIComponent(id)}`, {
        headers: v_token ? { Authorization: `Bearer ${v_token}` } : {},
        cache: "no-store",
        signal,
    });
    if (!v_respuesta.ok) {
        const v_cuerpo = await v_respuesta.json().catch(() => ({}));
        throw new ErrorArchivoJuzgado(v_respuesta.status, v_cuerpo.codigo, v_cuerpo.referencia);
    }
    if (
        !/^(image\/(jpeg|png)|video\/mp4|application\/(pdf|octet-stream))(;|$)/i.test(
            v_respuesta.headers.get("content-type") || "",
        )
    ) {
        await v_respuesta.body?.cancel();
        throw new ErrorArchivoJuzgado(502);
    }
    return v_respuesta.blob();
}
export async function fn_descargarArchivoJuzgado(
    tipo: "evidencias" | "documentos",
    id: string,
    nombre: string,
) {
    const v_blob = await fn_obtenerArchivoJuzgado(tipo, id);
    const v_url = URL.createObjectURL(v_blob);
    const v_enlace = document.createElement("a");
    v_enlace.href = v_url;
    v_enlace.download = nombre;
    document.body.appendChild(v_enlace);
    v_enlace.click();
    v_enlace.remove();
    setTimeout(() => URL.revokeObjectURL(v_url), 1000);
}
export function fn_obtenerIdSolicitudJuzgado(): string {
    const v_bytes = crypto.getRandomValues(new Uint8Array(16));
    return "juz-" + Array.from(v_bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
export function fn_obtenerMensajeJuzgado(
    error: unknown,
    contexto: "actuacion" | "busqueda" | "documento" = "actuacion",
): string {
    if (error instanceof ErrorArchivoJuzgado) return error.message;
    const v_e = error as {
        statusCode?: number;
        referencia?: unknown;
        body?: { referencia?: unknown; codigo?: unknown };
        graphQLErrors?: {
            extensions?: {
                code?: string;
                statusCode?: number;
                referencia?: string;
                originalError?: { statusCode?: number };
            };
        }[];
    };
    const v_externo = v_e.graphQLErrors?.[0]?.extensions;
    const v_estado = v_e.statusCode || v_externo?.statusCode || v_externo?.originalError?.statusCode;
    const v_ref =
        fn_obtenerReferenciaArchivo(v_externo?.referencia) ||
        fn_obtenerReferenciaArchivo(v_e.body?.referencia) ||
        fn_obtenerReferenciaArchivo(v_e.referencia);
    const v_referencia = v_ref ? ` Referencia: ${v_ref}.` : "";
    if (v_estado === 401 || v_externo?.code === "UNAUTHENTICATED")
        return "La sesión venció. Vuelve a iniciar sesión.";
    if (v_estado === 403 || v_externo?.code === "FORBIDDEN")
        return "Tu cuenta no tiene permiso para esta operación.";
    if (v_estado === 404)
        return contexto === "documento"
            ? "No se encontró la resolución o el documento. Actualiza el caso para comprobar su estado."
            : "No se encontró el caso o expediente solicitado.";
    if (v_estado === 409)
        return contexto === "documento"
            ? "Consulta el estado actual del documento antes de reenviar su generación."
            : "El expediente cambió o ya tiene otra actuación. Consulta su estado actual antes de continuar.";
    if (v_externo?.code === "BUSQUEDA_DEMASIADO_AMPLIA")
        return "Hay más de 20 coincidencias. Usa los primeros 6 caracteres o el código completo para precisar la búsqueda.";
    if (v_estado === 400)
        return contexto === "busqueda"
            ? "Revisa el código. Debe tener entre 3 y 36 caracteres; puedes usar sus primeros 6 caracteres o pegarlo completo."
            : "Revisa los datos de la actuación y vuelve a intentar.";
    if (contexto === "documento")
        return (
            (v_e.body?.codigo === "ARCHIVO_ALMACENAMIENTO_NO_CONFIGURADO"
                ? "La resolución está registrada. Falta configurar el almacenamiento para generar su PDF."
                : "La resolución está registrada. No fue posible preparar el PDF; reintenta únicamente el documento.") +
            v_referencia
        );
    return (
        "No se pudo completar la operación. Puedes reintentar la misma solicitud o consultar el estado actual del caso." +
        v_referencia
    );
}
