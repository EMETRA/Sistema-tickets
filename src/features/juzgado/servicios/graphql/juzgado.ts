import { graphqlRequestClient, apiFetch } from "../../../../compartido/api/graphql/client";
import { ArchivoJuzgadoError, referenciaArchivo } from "./juzgado-archivo";
export type CoincidenciaJuzgado = {
    codigoCaso: string;
    usoPlaca: string;
    placa: string;
    estado: string;
    registradaEn: string;
    remision?: string | null;
};
export async function buscarCasosJuzgado(prefijo: string): Promise<CoincidenciaJuzgado[]> {
    const opciones = { variables: { prefijo } };
    const query = `query BuscarCasos($prefijo: String!) {
      viviJuzgadoBuscar(prefijo:$prefijo) { codigoCaso usoPlaca placa estado registradaEn remision }
    }`;
    try {
        return (await graphqlRequestClient<{ viviJuzgadoBuscar: CoincidenciaJuzgado[] }>(query, opciones))
            .viviJuzgadoBuscar;
    } catch (error) {
        if (!contratoAnterior(error, /^Cannot query field "remision" on type "ViviJuzgadoCoincidencia"\./))
            throw error;
        return (
            await graphqlRequestClient<{ viviJuzgadoBuscar: CoincidenciaJuzgado[] }>(
                query.replace(" registradaEn remision", " registradaEn"),
                opciones,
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
export type RecepcionInput = {
    codigoCaso: string;
    codigoJuzgado: string;
    requestId: string;
    numeroInterno?: string;
    observacion?: string;
};
export type ResolucionInput = {
    idExpediente: string;
    fundamento: string;
    requestId: string;
    claveIdempotencia: string;
    versionExpediente?: string;
};
export type GestionInput = {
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

function contratoAnterior(error: unknown, campos: RegExp): boolean {
    const errors = (
        error as {
            graphQLErrors?: { message?: string; extensions?: { code?: string } }[];
        }
    )?.graphQLErrors;
    return (
        !!errors?.length &&
        errors.every(
            (e) => e.extensions?.code === "GRAPHQL_VALIDATION_FAILED" && campos.test(e.message || ""),
        )
    );
}

export async function consultarCasoJuzgado(codigoCaso: string): Promise<DetalleJuzgado> {
    const opciones = { variables: { codigoCaso } };
    const leer = (query: string) =>
        graphqlRequestClient<{ viviJuzgadoDetalle: DetalleJuzgado }>(query, opciones);
    let data: { viviJuzgadoDetalle: DetalleJuzgado };
    const camposPmt =
        '^Cannot query field "(?:(?:procedimiento|fechaHecho|lugar|latitud|longitud|multa)" on type "ViviJuzgadoCaso|(?:intentos|intentosPrevios)" on type "ViviJuzgadoAnalisis|capturadaEn" on type "ViviJuzgadoEvidencia)"';
    const camposIa =
        '^Cannot query field "(continuoConObservaciones|criterioMotivo|verificacionMotivo|ubicacionVehiculo|verificacionBanqueta)" on type "ViviJuzgadoAnalisis(?:Archivo)?"';
    try {
        data = await leer(DETALLE_JUZGADO_PMT);
    } catch (error) {
        if (!contratoAnterior(error, new RegExp(camposPmt + "|" + camposIa))) throw error;
        data = await leer(
            contratoAnterior(error, new RegExp(camposPmt)) ? DETALLE_JUZGADO_ANALISIS : DETALLE_JUZGADO,
        );
    }
    if (data?.viviJuzgadoDetalle?.codigoCaso !== codigoCaso)
        throw new Error("No se recibió el caso solicitado");
    return data.viviJuzgadoDetalle;
}
export async function consultarSedesJuzgado(): Promise<SedeJuzgado[]> {
    const data = await graphqlRequestClient<{ viviJuzgadoSedes: SedeJuzgado[] }>(
        "query ViviJuzgadoSedes { viviJuzgadoSedes { codigo nombre direccion horario } }",
    );
    return data.viviJuzgadoSedes;
}
export async function recibirCasoJuzgado(input: RecepcionInput) {
    return graphqlRequestClient(
        `mutation RecibirCaso($input: RegistrarRecepcionJuzgadoInput!) { viviJuzgadoRegistrarRecepcion(input: $input) { idExpediente codigoCaso estado estadoCaso reutilizada } }`,
        { variables: { input } },
    );
}
export async function registrarGestionJuzgado(input: GestionInput) {
    return graphqlRequestClient(
        `mutation RegistrarGestion($input: RegistrarGestionJuzgadoInput!) { viviJuzgadoRegistrarGestion(input: $input) { idGestion idExpediente tipoGestion estadoExpediente reutilizada } }`,
        { variables: { input } },
    );
}
export async function resolverCasoJuzgado(
    decision: "ACOGIDA" | "NO_ACOGIDA",
    input: ResolucionInput,
): Promise<ResultadoJudicial> {
    const operation = decision === "ACOGIDA" ? "viviJuzgadoResolverAcogida" : "viviJuzgadoResolverNoAcogida";
    const type = decision === "ACOGIDA" ? "ResolverAcogidaInput" : "ResolverNoAcogidaInput";
    const data = await graphqlRequestClient<Record<string, ResultadoJudicial>>(
        `mutation ResolverCaso($input: ${type}!) { ${operation}(input: $input) { idResolucion codigoCaso estadoCaso estadoExpediente decision reutilizada estadoDocumento documento { id tipoDocumento numeroVersion versionPlantilla mime tamanoBytes generadoEn } ${decision === "NO_ACOGIDA" ? "remision { ciudad serie numero }" : ""} } }`,
        { variables: { input } },
    );
    return data[operation];
}
export function generarDocumentoJuzgado(id: string) {
    return apiFetch<DocumentoJuzgado>(
        `/api/JUZ01/resoluciones/${encodeURIComponent(id)}/documento/generar`,
        undefined,
        { method: "POST" },
    );
}
export async function obtenerArchivoJuzgado(
    tipo: "evidencias" | "documentos",
    id: string,
    signal?: AbortSignal,
) {
    const { useAuthStore } = await import("@/compartido/estado/useAuthStore");
    const token = useAuthStore.getState().token;
    const response = await fetch(`/api/JUZ01/${tipo}/${encodeURIComponent(id)}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        cache: "no-store",
        signal,
    });
    if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new ArchivoJuzgadoError(response.status, body.codigo, body.referencia);
    }
    if (
        !/^(image\/(jpeg|png)|video\/mp4|application\/(pdf|octet-stream))(;|$)/i.test(
            response.headers.get("content-type") || "",
        )
    ) {
        await response.body?.cancel();
        throw new ArchivoJuzgadoError(502);
    }
    return response.blob();
}
export async function descargarArchivoJuzgado(tipo: "evidencias" | "documentos", id: string, nombre: string) {
    const blob = await obtenerArchivoJuzgado(tipo, id);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = nombre;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function idSolicitudJuzgado(): string {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    return "juz-" + Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
export function mensajeJuzgado(
    error: unknown,
    contexto: "actuacion" | "busqueda" | "documento" = "actuacion",
): string {
    if (error instanceof ArchivoJuzgadoError) return error.message;
    const e = error as {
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
    const ext = e.graphQLErrors?.[0]?.extensions;
    const status = e.statusCode || ext?.statusCode || ext?.originalError?.statusCode;
    const ref =
        referenciaArchivo(ext?.referencia) ||
        referenciaArchivo(e.body?.referencia) ||
        referenciaArchivo(e.referencia);
    const referencia = ref ? ` Referencia: ${ref}.` : "";
    if (status === 401 || ext?.code === "UNAUTHENTICATED")
        return "La sesión venció. Vuelve a iniciar sesión.";
    if (status === 403 || ext?.code === "FORBIDDEN") return "Tu cuenta no tiene permiso para esta operación.";
    if (status === 404)
        return contexto === "documento"
            ? "No se encontró la resolución o el documento. Actualiza el caso para comprobar su estado."
            : "No se encontró el caso o expediente solicitado.";
    if (status === 409)
        return contexto === "documento"
            ? "Consulta el estado actual del documento antes de reenviar su generación."
            : "El expediente cambió o ya tiene otra actuación. Consulta su estado actual antes de continuar.";
    if (ext?.code === "BUSQUEDA_DEMASIADO_AMPLIA")
        return "Hay más de 20 coincidencias. Usa los primeros 6 caracteres o el código completo para precisar la búsqueda.";
    if (status === 400)
        return contexto === "busqueda"
            ? "Revisa el código. Debe tener entre 3 y 36 caracteres; puedes usar sus primeros 6 caracteres o pegarlo completo."
            : "Revisa los datos de la actuación y vuelve a intentar.";
    if (contexto === "documento")
        return (
            (e.body?.codigo === "ARCHIVO_ALMACENAMIENTO_NO_CONFIGURADO"
                ? "La resolución está registrada. Falta configurar el almacenamiento para generar su PDF."
                : "La resolución está registrada. No fue posible preparar el PDF; reintenta únicamente el documento.") +
            referencia
        );
    return (
        "No se pudo completar la operación. Puedes reintentar la misma solicitud o consultar el estado actual del caso." +
        referencia
    );
}
