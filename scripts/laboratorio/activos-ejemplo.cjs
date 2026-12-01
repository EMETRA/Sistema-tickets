// Activos de ejemplo para el laboratorio: fichas, mantenimientos, ubicaciones,
// movimientos y una simulación de Activos Fijos. Todo es ficticio y solo se
// activa desde «Cambiar perfil / controles»; el laboratorio por defecto no cambia.
const { randomUUID } = require("node:crypto");

const DAY = 86400000;
const fn_obtenerIso = (days) => new Date(Date.now() + days * DAY).toISOString();
const fn_obtenerDia = (days) => fn_obtenerIso(days).slice(0, 10);

// Bienes en Activos Fijos (origen oficial). fichaId se completa al sembrar.
const SOURCE = [
  ["61148", "1802", 9000101, "Personal ficticio de ventanilla", "Computadora de ventanilla 2", "DEM-0148", "ThinkCentre M70", "COMPUTADORA"],
  ["61147", "1803", 9000102, "Coordinación ficticia", "Portátil de coordinación", "DEM-0147", "Latitude 5450", "PORTATIL"],
  ["61146", "1804", 9000103, "Recepción ficticia", "Impresora de recepción", "DEM-0146", "LaserJet Pro", "IMPRESORA"],
  ["61145", "1805", 9000104, "Mesa de ayuda ficticia", "Monitor de mesa de ayuda", "DEM-0145", "P24h", null],
  ["61144", "1806", 9000101, "Personal ficticio de ventanilla", "Computadora de ventanilla 1", "DEM-0144", "ThinkCentre M70", "COMPUTADORA"],
  ["61143", "1807", 9000105, "Archivo ficticio", "Escáner de archivo", "DEM-0143", "ScanJet 3000", null],
  ["61142", "1808", 9000106, "Informática ficticia", "Servidor de respaldo", "DEM-0142", "PowerEdge T150", "SERVIDOR"],
  ["61141", "1809", 9000102, "Coordinación ficticia", "Impresora de coordinación", "DEM-0141", "LaserJet M404", "IMPRESORA"],
];

function fn_sembrarActivos(s, ids) {
  if (s.assetExample) return;
  const v_filas = { activos: [], intervenciones: [], instalaciones: [], "movimientos-activos": [], dispositivos: [], conexiones: [], servidores: [], aplicaciones: [], repositorios: [], despliegues: [], incidencias: [], esquemas: [], actividades: [] };
  const fn_crearRegistro = (type, nombre, datos, extra = {}) => {
    const v_fila = {
      id: randomUUID(),
      nombre,
      equipoId: ids.it,
      usuarioId: 1,
      visibilidad: "EQUIPO",
      estado: "ACTIVO",
      version: 1,
      creadoEn: fn_obtenerIso(-40),
      actualizadoEn: fn_obtenerIso(-2),
      datos,
      ejemploActivos: true,
      ...extra,
    };
    s.resources[type].push(v_fila);
    v_filas[type].push(v_fila);
    return v_fila;
  };
  const v_sede = fn_crearRegistro("instalaciones", "Sede central · Nivel 2", { direccion: "Dirección ficticia, zona 1", nivel: "2", responsableId: 4 });
  const v_ventanillas = fn_crearRegistro("instalaciones", "Agencia de ventanillas · Nivel 1", { direccion: "Dirección ficticia, zona 4", nivel: "1", responsableId: 4 });
  const v_fichas = {};
  for (const [v_numero, , , , v_descripcion, v_serie, v_modelo, v_clase] of SOURCE.slice(0, 5)) {
    if (!v_clase) continue;
    v_fichas[v_numero] = fn_crearRegistro("activos", v_descripcion, {
      numeroInventario: v_numero,
      clase: v_clase,
      marca: v_modelo.split(" ")[0],
      modelo: v_modelo,
      serie: v_serie,
      instalacionId: v_numero === "61147" ? v_sede.id : v_ventanillas.id,
      responsableId: 4,
      detalle: "Ficha técnica de ejemplo.",
    });
  }
  v_fichas["61142"] = fn_crearRegistro("activos", "Servidor de respaldo", {
    numeroInventario: "61142", clase: "SERVIDOR", marca: "PowerEdge", modelo: "PowerEdge T150", serie: "DEM-0142",
    instalacionId: v_sede.id, responsableId: 6, detalle: "Respaldo nocturno de archivos.",
  });
  s.assetFichas = Object.fromEntries(Object.entries(v_fichas).map(([n, r]) => [n, r.id]));
  const v_trabajo = [
    ["Limpieza y revisión preventiva", "PREVENTIVO", "61148", -60, -30],
    ["Cambio de fusor", "CORRECTIVO", "61146", -12, 20],
    ["Visita técnica por lentitud", "VISITA_TECNICA", "61147", -3, 45],
    ["Revisión de baterías UPS", "PREVENTIVO", "61142", -95, -5],
    ["Actualización de firmware", "PREVENTIVO", "61144", -20, 10],
    ["Reemplazo de disco", "CORRECTIVO", "61142", -1, 90],
  ];
  for (const [v_nombre, v_tipo, v_numero, v_fecha, v_proxima] of v_trabajo)
    fn_crearRegistro("intervenciones", v_nombre, {
      tipo: v_tipo,
      activoId: v_fichas[v_numero]?.id,
      instalacionId: v_numero === "61147" || v_numero === "61142" ? v_sede.id : v_ventanillas.id,
      fecha: fn_obtenerIso(v_fecha),
      responsableId: 4,
      detalle: "Trabajo de ejemplo registrado en el laboratorio.",
      proximaRevision: fn_obtenerDia(v_proxima),
    }, { creadoEn: fn_obtenerIso(v_fecha), actualizadoEn: fn_obtenerIso(v_fecha) });
  fn_crearRegistro("movimientos-activos", "Traslado a coordinación", {
    tipo: "SALIDA", activoId: v_fichas["61147"].id, fecha: fn_obtenerIso(-8), destino: "Sede central · Nivel 2", motivo: "Reasignación de puesto.", referencia: "OF-118",
  });
  fn_crearRegistro("movimientos-activos", "Baja de monitor dañado", {
    tipo: "BAJA", activoId: v_fichas["61148"].id, fecha: fn_obtenerIso(-25), destino: "Bodega", motivo: "Pantalla dañada sin reparación.", referencia: "OF-097",
  });
  // Red de ejemplo en la sede central: núcleo, acceso, router, puntos de acceso y panel.
  const fn_obtenerDesarrollo = (nombre, clase, numero, puertos, x, y, planoX, planoY, revision) =>
    fn_crearRegistro("dispositivos", nombre, {
      clase, numeroInventario: numero, instalacionId: v_sede.id, puertos, x, y, planoX, planoY,
      direccion: clase === "EQUIPO" ? "" : "10.10.2." + Math.round(x / 10), ultimaRevision: fn_obtenerDia(revision),
    });
  const v_enrutador = fn_obtenerDesarrollo("Router de borde", "ROUTER", "61201", 8, 540, 40, 560, 90, -40);
  const v_nucleo = fn_obtenerDesarrollo("Switch núcleo", "SWITCH", "61202", 48, 540, 200, 560, 260, -20);
  const v_accA = fn_obtenerDesarrollo("Switch acceso · Ala norte", "SWITCH", "61203", 24, 240, 380, 220, 420, -200);
  const v_accB = fn_obtenerDesarrollo("Switch acceso · Ala sur", "SWITCH", "61204", 24, 840, 380, 880, 420, -15);
  const v_panel = fn_obtenerDesarrollo("Panel de parcheo A", "PANEL", "61205", 24, 240, 540, 200, 600, -60);
  const v_ap1 = fn_obtenerDesarrollo("Punto de acceso · Recepción", "ACCESS_POINT", "61206", 1, 720, 560, 760, 610, -10);
  const v_ap2 = fn_obtenerDesarrollo("Punto de acceso · Sala de juntas", "ACCESS_POINT", "61207", 1, 960, 560, 1000, 610, -230);
  const v_servidor = fn_obtenerDesarrollo("Servidor de respaldo", "EQUIPO", "61142", 2, 380, 120, 360, 160, -5);
  const fn_obtenerEnlace = (nombre, a, pa, b, pb, medio, estado = "ACTIVO") =>
    fn_crearRegistro("conexiones", nombre, { origenId: a.id, puertoOrigen: pa, destinoId: b.id, puertoDestino: pb, medio, detalle: "Enlace de ejemplo." }, { estado });
  fn_obtenerEnlace("Enlace de salida", v_enrutador, 2, v_nucleo, 1, "FIBRA");
  fn_obtenerEnlace("Troncal ala norte", v_nucleo, 2, v_accA, 24, "FIBRA");
  fn_obtenerEnlace("Troncal ala sur", v_nucleo, 3, v_accB, 24, "FIBRA");
  fn_obtenerEnlace("Respaldo a núcleo", v_servidor, 1, v_nucleo, 10, "UTP");
  fn_obtenerEnlace("Panel A", v_accA, 1, v_panel, 1, "UTP");
  for (let v_p = 2; v_p <= 9; v_p++) fn_obtenerEnlace("Puesto " + v_p, v_accA, v_p, v_panel, v_p, "UTP");
  // Portafolio de sistemas de ejemplo: los sistemas migrados al panel y su operación.
  const v_produccion = fn_crearRegistro("servidores", "Servidor de aplicaciones · Producción", { identificador: "app-prod-ficticio", entorno: "PRODUCCION", responsableId: 6 });
  const fn_obtenerApp = (nombre, codigo, responsableId, servidorId, descripcion) =>
    fn_crearRegistro("aplicaciones", nombre, {
      codigo, responsableId, servidorId, descripcion,
      frontUrl: "https://" + codigo.toLowerCase().replaceAll("_", "-") + ".ejemplo.invalid",
      backUrl: "https://api-" + codigo.toLowerCase().replaceAll("_", "-") + ".ejemplo.invalid",
    });
  const v_tickets = fn_obtenerApp("Sistema Tickets", "TICKETS", 5, v_produccion.id, "Panel institucional: soporte, aplicaciones e Informática.");
  const v_recaudacion = fn_obtenerApp("Recaudación", "RECAUDACION", 5, v_produccion.id, "Cobro de multas y cierre de caja.");
  const v_personal = fn_obtenerApp("Gestión de personal", "RRHH", 1, ids.servidor, "Expedientes, campañas y entregas de RRHH.");
  const v_juzgado = fn_obtenerApp("Consulta de casos", "JUZGADO", 5, v_produccion.id, "Consulta y reimpresión de boletas del Juzgado.");
  const v_financiero = fn_obtenerApp("Reportes financieros", "FINANCIERO", 1, ids.servidor, "Recibos y tickets anulados.");
  const fn_obtenerRepositorio = (a, nombre, componente) =>
    fn_crearRegistro("repositorios", nombre, { aplicacionId: a.id, url: "https://example.invalid/emetra/" + nombre, rama: "main", componente });
  const v_repositorios = {};
  for (const [v_a, v_base] of [[v_tickets, "sistema-tickets"], [v_recaudacion, "recaudacion"], [v_personal, "gestion-personal"], [v_juzgado, "consulta-casos"], [v_financiero, "reportes-financieros"]]) {
    v_repositorios[v_a.id] = [fn_obtenerRepositorio(v_a, v_base + "-web", "FRONT"), fn_obtenerRepositorio(v_a, v_base + "-api", "BACK")];
  }
  const fn_obtenerDespliegue = (a, revision, entorno, dias, resultado) =>
    fn_crearRegistro("despliegues", `${a.nombre} ${revision}`, {
      aplicacionId: a.id, repositorioId: v_repositorios[a.id][1].id, revision, entorno, fecha: fn_obtenerIso(dias), resultado,
      detalle: "Despliegue de ejemplo.",
    }, { creadoEn: fn_obtenerIso(dias), actualizadoEn: fn_obtenerIso(dias) });
  fn_obtenerDespliegue(v_tickets, "v2.8.0", "PRODUCCION", -6, "CORRECTO");
  fn_obtenerDespliegue(v_tickets, "v2.9.0-rc1", "QA", -1, "CORRECTO");
  fn_obtenerDespliegue(v_recaudacion, "v4.2.1", "PRODUCCION", -14, "CORRECTO");
  fn_obtenerDespliegue(v_recaudacion, "v4.3.0", "PRODUCCION", -2, "REVERTIDO");
  fn_obtenerDespliegue(v_recaudacion, "v4.3.0", "QA", -4, "CORRECTO");
  fn_obtenerDespliegue(v_personal, "v1.12.0", "PRODUCCION", -30, "CORRECTO");
  fn_obtenerDespliegue(v_personal, "v1.13.0", "QA", -3, "FALLIDO");
  fn_obtenerDespliegue(v_juzgado, "v3.0.4", "PRODUCCION", -9, "CORRECTO");
  fn_obtenerDespliegue(v_financiero, "v0.9.2", "PRODUCCION", -60, "CORRECTO");
  const fn_obtenerIncidente = (a, nombre, severidad, estado, dias, ticketId) =>
    fn_crearRegistro("incidencias", nombre, { aplicacionId: a.id, severidad, detalle: "Incidente de ejemplo.", ticketId, referencia: "INC-" + Math.abs(dias) }, { estado, creadoEn: fn_obtenerIso(dias), actualizadoEn: fn_obtenerIso(dias) });
  fn_obtenerIncidente(v_recaudacion, "Cierre de caja duplica recibos tras v4.3.0", "CRITICA", "ACTIVO", -2, 148);
  fn_obtenerIncidente(v_recaudacion, "Lentitud al consultar multas por placa", "MEDIA", "ACTIVO", -7);
  fn_obtenerIncidente(v_personal, "Error al generar reporte de campañas", "ALTA", "ACTIVO", -3, 146);
  fn_obtenerIncidente(v_tickets, "Adjuntos grandes tardan en cargar", "BAJA", "ACTIVO", -10);
  fn_obtenerIncidente(v_juzgado, "Reimpresión sin logotipo", "MEDIA", "INACTIVO", -20);
  fn_crearRegistro("esquemas", "Esquema de Recaudación", { owner: "RECAUDA", aplicacionId: v_recaudacion.id, descripcion: "Multas, recibos y caja." });
  // Agenda de ejemplo de Informática (hora de Guatemala, alrededor de hoy).
  const fn_obtenerDiaGuatemala = (offset) => new Date(Date.now() - 6 * 3600000 + offset * DAY).toISOString().slice(0, 10);
  const fn_obtenerEn = (offset, h, m = 0) => new Date(`${fn_obtenerDiaGuatemala(offset)}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00-06:00`).toISOString();
  const fn_actuar = (nombre, offset, h, m, minutos, visibilidad, lugar, equipoId = ids.it, usuarioId = 1, participantes) =>
    fn_crearRegistro("actividades", nombre, { inicio: fn_obtenerEn(offset, h, m), fin: new Date(Date.parse(fn_obtenerEn(offset, h, m)) + minutos * 60000).toISOString(), lugar, descripcion: "Actividad de ejemplo.", ...(participantes ? { participantes } : {}) }, { visibilidad, equipoId, usuarioId });
  const v_equipo = s.users.filter((u) => u.equipoId === ids.it).map((u) => u.id).slice(0, 4);
  // Reuniones virtuales de ejemplo: el enlace va en «lugar» (sin cambiar el esquema).
  fn_actuar("Reunión virtual con Financiero", 0, 15, 0, 45, "EQUIPO", "https://teams.microsoft.com/l/meetup-join/ejemplo-financiero", ids.it, 1, v_equipo);
  fn_actuar("Seguimiento con Recaudación", 2, 11, 0, 45, "EQUIPO", "Sala de juntas · https://meet.google.com/abc-defg-hij", ids.it, 1, v_equipo.slice(0, 2));
  fn_actuar("Revisión diaria de la mesa de servicio", 0, 8, 0, 30, "EQUIPO", "Sala de Informática");
  fn_actuar("Comité de cambios", 0, 10, 30, 60, "EQUIPO", "Sala de juntas");
  fn_actuar("Ventana de despliegue · Recaudación v4.3.1", 0, 18, 0, 90, "EMPRESA", "Remoto");
  fn_actuar("Revisión diaria de la mesa de servicio", 1, 8, 0, 30, "EQUIPO", "Sala de Informática");
  fn_actuar("Capacitación: nuevo Panel institucional", 1, 14, 0, 120, "EMPRESA", "Auditorio");
  fn_actuar("Mantenimiento de red · Ala norte", 2, 7, 0, 120, "EMPRESA", "Sede central · Nivel 2");
  fn_actuar("Preparar informe mensual", 3, 9, 0, 120, "PRIVADA", "Escritorio");
  fn_actuar("Revisión de accesos pendientes", -1, 15, 0, 60, "EQUIPO", "Sala de Informática");
  fn_actuar("Cierre de caja asistido", -2, 16, 0, 60, "EMPRESA", "Agencia de ventanillas");
  fn_crearRegistro("esquemas", "Esquema de Tickets", { owner: "ADMEMETRAIT", aplicacionId: v_tickets.id, descripcion: "Tickets y panel." });
  fn_obtenerEnlace("AP recepción", v_accB, 1, v_ap1, 1, "UTP");
  fn_obtenerEnlace("AP sala de juntas", v_accB, 2, v_ap2, 1, "UTP", "INACTIVO");
  s.assetExample = true;
}

function fn_quitarActivos(s) {
  for (const v_tipo of ["activos", "intervenciones", "instalaciones", "movimientos-activos", "dispositivos", "conexiones", "servidores", "aplicaciones", "repositorios", "despliegues", "incidencias", "esquemas", "actividades"])
    s.resources[v_tipo] = s.resources[v_tipo].filter((r) => !r.ejemploActivos);
  delete s.assetFichas;
  s.assetExample = false;
}

/** Respuesta simulada de Activos Fijos con el mismo contrato que el Panel consume. */
function fn_obtenerInventario(s, q) {
  const v_texto = (q.get("q") || "").toLowerCase();
  const v_elementos = SOURCE.map(([numero, tarjeta, empleado, nombre, descripcion, serie, modelo]) => ({
    referencia: `97:97:${tarjeta}:${numero}`,
    numeroInventario: numero,
    tarjeta,
    empleado,
    nombreEmpleado: nombre,
    descripcion,
    serie,
    modelo,
    entrada: Number(numero) - 61000,
    fichaCompleta: numero !== "61145",
    fichaId: s.assetFichas?.[numero] || null,
  })).filter(
    (i) =>
      (!q.get("numero") || i.numeroInventario.includes(q.get("numero"))) &&
      (!q.get("tarjeta") || i.tarjeta.includes(q.get("tarjeta"))) &&
      (!q.get("empleado") || String(i.empleado) === q.get("empleado")) &&
      (!v_texto || `${i.descripcion} ${i.serie} ${i.modelo}`.toLowerCase().includes(v_texto)),
  );
  return { items: v_elementos, hayMas: false };
}

// Personal de RRHH adicional (sin cuenta en el panel o sin unidad) para el directorio.
function fn_obtenerPersonas() {
  const fn_crearFila = (empleado, nombre, puesto, unidadCodigo, unidad, cuentas = 0) => ({
    empresa: 97, empleado, nombre, puesto, unidadCodigo, unidad, sinUnidad: !unidad, cuentasHabilitadas: cuentas, usuariosIds: [],
  });
  return [
    fn_crearFila(9000101, "Personal ficticio de ventanilla", "Cajero", 3, "Recaudación ficticia"),
    fn_crearFila(9000102, "Coordinación ficticia", "Coordinador de agencias", 3, "Recaudación ficticia"),
    fn_crearFila(9000103, "Recepción ficticia", "Recepcionista", 4, "Atención al vecino ficticia"),
    fn_crearFila(9000104, "Mesa de ayuda ficticia", "Auxiliar de soporte", 1, "Informática ficticia"),
    fn_crearFila(9000105, "Archivo ficticio", "Archivista", null, null),
    fn_crearFila(9000106, "Operación de respaldo ficticia", "Operador de centro de datos", 1, "Informática ficticia"),
    fn_crearFila(9000107, "Juez ficticio de asuntos municipales", "Juez", 5, "Juzgado ficticio"),
    fn_crearFila(9000108, "Secretaría ficticia del juzgado", "Secretaria", 5, "Juzgado ficticio"),
    fn_crearFila(9000109, "Notificador ficticio", "Notificador", 5, "Juzgado ficticio"),
    fn_crearFila(9000110, "Analista ficticia de cobro", "Analista", 3, "Recaudación ficticia"),
  ];
}

module.exports = { seedAssets: fn_sembrarActivos, removeAssets: fn_quitarActivos, inventory: fn_obtenerInventario, people: fn_obtenerPersonas };
