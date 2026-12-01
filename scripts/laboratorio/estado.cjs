// Datos exclusivamente ficticios. Este adaptador no sustituye Oracle ni la autorización del API.
const { randomUUID } = require("node:crypto");
const fs = require("node:fs/promises");
const path = require("node:path");
const DEFINICIONES = require("../../test/fixtures/platform-definitions.json");
const fn_clonar = (value) => structuredClone(value);
const fn_obtenerAhora = () => new Date().toISOString();
const OPERACIONES = ["LEER", "INSERTAR", "EDITAR", "ELIMINAR"];
function fn_sembrar() {
  const v_ids = Object.fromEntries(
    [
      "it",
      "finanzas",
      "sitio",
      "activo",
      "switch",
      "router",
      "enlace",
      "app",
      "repo",
      "servidor",
      "esquema",
    ].map((k) => [k, randomUUID()]),
  );
  const v_permisos = [
    ...new Set([
      "TICKETS_ADMINISTRAR",
      "TICKETS_ASIGNAR",
      "TICKETS_ATENDER",
      "TICKETS_AUDITORIA_LEER",
      "TICKETS_LOGS_LEER",
      "TICKETS_METRICAS_EQUIPO",
      ...Object.values(DEFINICIONES).flatMap((d) =>
        OPERACIONES.map((o) => d.permission + "_" + o),
      ),
    ]),
  ].map((nombre, i) => ({
    id: i + 1,
    nombre,
    descripcion: nombre.replaceAll("_", " "),
  }));
  const v_personas = [
    [
      "admin",
      "Administración ficticia",
      "ADMINISTRADOR",
      "ADMINISTRADOR",
      v_ids.it,
    ],
    ["secretaria", "Secretaría ficticia", "ASIGNACION", "USUARIO", v_ids.it],
    [
      "jefatura",
      "Jefatura ficticia de Contabilidad",
      "JEFATURA",
      "USUARIO",
      v_ids.finanzas,
    ],
    ["tecnico", "Técnico ficticio", "TECNICO", "TECNICO", v_ids.it],
    [
      "desarrollador",
      "Desarrolladora ficticia",
      "DESARROLLADOR",
      "DESARROLLADOR",
      v_ids.it,
    ],
    ["devops", "Operación ficticia", "DEVOPS", "TECNICO", v_ids.it],
    [
      "usuario",
      "Analista ficticio de Contabilidad",
      "USUARIO",
      "USUARIO",
      v_ids.finanzas,
    ],
  ];
  const v_usuarios = v_personas.map(([alias, nombre, mode, rol, equipoId], i) => ({
    id: i + 1,
    alias,
    nombre,
    mode,
    rol,
    equipoId,
    email: alias + "@laboratorio.invalid",
    perfilId: i + 1,
    roles: [],
    permisos: [],
  }));
  const v_catalogo = {
    version: 1,
    profiles: v_usuarios.map((u) => ({
      id: u.id,
      nombre: "Perfil local: " + u.alias,
      descripcion: "Solo laboratorio",
    })),
    roles: v_usuarios.map((u) => ({
      id: u.id,
      nombre: "Rol local: " + u.alias,
      descripcion: "Solo laboratorio",
    })),
    permissions: v_permisos,
    profileRoles: v_usuarios.map((u) => ({ perfilId: u.id, rolId: u.id })),
    rolePermissions: [],
  };
  for (const v_u of v_usuarios) {
    const fn_estaPermitido = (p) =>
      v_u.mode === "ADMINISTRADOR"
        ? true
        : p === "TICKETS_ATENDER"
          ? ["TECNICO", "DESARROLLADOR", "DEVOPS"].includes(v_u.mode)
          : p === "TICKETS_ASIGNAR"
            ? v_u.mode === "ASIGNACION"
            : p === "TICKETS_LOGS_LEER"
              ? v_u.mode === "DEVOPS"
              : p === "TICKETS_METRICAS_EQUIPO"
                ? v_u.mode === "JEFATURA"
                : p === "TICKETS_AUDITORIA_LEER"
                  ? false
                  : v_u.mode === "JEFATURA"
                    ? /^TICKETS_(ACTIVIDADES|SOLICITUDES)_/.test(p)
                    : v_u.mode === "TECNICO"
                      ? /^TICKETS_(INSTALACIONES|ACTIVOS|INTERVENCIONES|MOVIMIENTOS|DISPOSITIVOS|CONEXIONES)_/.test(
                          p,
                        )
                      : ["DESARROLLADOR", "DEVOPS"].includes(v_u.mode)
                        ? /^TICKETS_(APLICACIONES|REPOSITORIOS|DESPLIEGUES|INCIDENCIAS|SERVIDORES|CONTENEDORES|ESQUEMAS)_/.test(
                            p,
                          )
                        : false;
    v_catalogo.rolePermissions.push(
      ...v_permisos
        .filter((p) => fn_estaPermitido(p.nombre))
        .map((p) => ({ rolId: v_u.id, permisoId: p.id })),
    );
  }
  const v_recursos = Object.fromEntries(
    Object.keys(DEFINICIONES).map((k) => [k, []]),
  );
  const fn_crearRegistro = (type, id, nombre, datos = {}, extra = {}) => {
    const v_fila = {
      id,
      nombre,
      equipoId: v_ids.it,
      usuarioId: 1,
      visibilidad: "EQUIPO",
      estado: "ACTIVO",
      version: 1,
      creadoEn: fn_obtenerAhora(),
      actualizadoEn: fn_obtenerAhora(),
      datos,
      ...extra,
    };
    v_recursos[type].push(v_fila);
    return v_fila;
  };
  fn_crearRegistro("equipos", v_ids.it, "Informática · ficticio", {
    informatica: true,
    minutosAlerta: 60,
  });
  fn_crearRegistro("equipos", v_ids.finanzas, "Contabilidad · ficticio", {
    informatica: false,
    minutosAlerta: 60,
  });
  for (const v_u of v_usuarios)
    fn_crearRegistro(
      "miembros",
      randomUUID(),
      v_u.nombre,
      {
        usuarioId: v_u.id,
        funcion:
          v_u.mode === "ADMINISTRADOR"
            ? "JEFATURA"
            : v_u.mode === "ASIGNACION"
              ? "ASIGNADOR"
              : v_u.mode === "USUARIO"
                ? "MIEMBRO"
                : v_u.mode,
      },
      { usuarioId: v_u.id, equipoId: v_u.equipoId },
    );
  fn_crearRegistro("instalaciones", v_ids.sitio, "Edificio de prueba · Nivel 1", {
    direccion: "Dirección ficticia",
    nivel: "1",
    responsableId: 4,
  });
  fn_crearRegistro("activos", v_ids.activo, "Computadora ficticia de soporte", {
    numeroInventario: "LAB-001",
    clase: "COMPUTADORA",
    marca: "Equipo de prueba",
    modelo: "Local",
    serie: "FICTICIA-001",
    instalacionId: v_ids.sitio,
    responsableId: 4,
  });
  fn_crearRegistro("dispositivos", v_ids.switch, "Switch de prueba", {
    clase: "SWITCH",
    numeroInventario: "LAB-RED-001",
    puertos: 24,
    instalacionId: v_ids.sitio,
    x: 180,
    y: 160,
    planoX: 180,
    planoY: 160,
    ultimaRevision: new Date().toISOString().slice(0, 10),
  });
  fn_crearRegistro("dispositivos", v_ids.router, "Router de prueba", {
    clase: "ROUTER",
    numeroInventario: "LAB-RED-002",
    puertos: 4,
    instalacionId: v_ids.sitio,
    x: 500,
    y: 220,
    planoX: 500,
    planoY: 220,
  });
  fn_crearRegistro("conexiones", v_ids.enlace, "Enlace ficticio", {
    origenId: v_ids.switch,
    puertoOrigen: 1,
    destinoId: v_ids.router,
    puertoDestino: 1,
    medio: "UTP",
  });
  fn_crearRegistro("servidores", v_ids.servidor, "Servidor simulado", {
    identificador: "servidor-local-ficticio",
    entorno: "QA",
    responsableId: 6,
  });
  fn_crearRegistro("aplicaciones", v_ids.app, "Contabilidad de prueba", {
    codigo: "CONTABILIDAD_LAB",
    responsableId: 5,
    servidorId: v_ids.servidor,
    operacionesMetricas: "RECIBO_REVISADO,RECIBO_GRABADO",
    frontUrl: "http://127.0.0.1:3030",
    backUrl: "http://127.0.0.1:3032",
  });
  fn_crearRegistro("repositorios", v_ids.repo, "Repositorio ficticio", {
    aplicacionId: v_ids.app,
    url: "https://example.invalid/repositorio-ficticio",
    rama: "pruebas",
    componente: "BACK",
  });
  fn_crearRegistro("esquemas", v_ids.esquema, "Esquema ficticio", {
    owner: "ADMEMETRAIT",
    aplicacionId: v_ids.app,
  });
  fn_crearRegistro("contenedores", randomUUID(), "Contenedor ficticio", {
    servidorId: v_ids.servidor,
    identificador: "servicio-ficticio",
    aplicacionId: v_ids.app,
  });
  fn_crearRegistro(
    "incidencias",
    randomUUID(),
    "Error de prueba con contexto",
    {
      aplicacionId: v_ids.app,
      severidad: "MEDIA",
      detalle: "Incidente ficticio para revisar el flujo.",
    },
    { estado: "ABIERTO" },
  );
  fn_crearRegistro("despliegues", randomUUID(), "Despliegue ficticio", {
    aplicacionId: v_ids.app,
    repositorioId: v_ids.repo,
    revision: "lab-1",
    fecha: fn_obtenerAhora(),
    entorno: "QA",
    resultado: "CORRECTO",
  });
  fn_crearRegistro("intervenciones", randomUUID(), "Mantenimiento ficticio", {
    activoId: v_ids.activo,
    instalacionId: v_ids.sitio,
    tipo: "PREVENTIVO",
    fecha: fn_obtenerAhora(),
    detalle: "Revisión ficticia de equipo.",
    responsableId: 4,
  });
  for (const [v_nombre, v_visibilidad, v_equipoId, v_usuarioId] of [
    ["Actividad general ficticia", "EMPRESA", v_ids.it, 1],
    ["Actividad de Contabilidad ficticia", "EQUIPO", v_ids.finanzas, 3],
    ["Actividad privada de ejemplo", "PRIVADA", v_ids.finanzas, 3],
  ])
    fn_crearRegistro(
      "actividades",
      randomUUID(),
      v_nombre,
      {
        inicio: fn_obtenerAhora(),
        fin: new Date(Date.now() + 3600000).toISOString(),
        lugar: "Sala ficticia",
        descripcion: "Solo datos de laboratorio",
      },
      { visibilidad: v_visibilidad, equipoId: v_equipoId, usuarioId: v_usuarioId },
    );
  const v_tickets = [
    {
      id: 1,
      titulo: "Impresora de prueba sin conexión",
      usuarioCreadorId: 7,
      usuarioAsignadoId: null,
      estadoId: 1,
    },
    {
      id: 2,
      titulo: "Revisión ficticia de computadora",
      usuarioCreadorId: 7,
      usuarioAsignadoId: 4,
      estadoId: 2,
    },
    {
      id: 3,
      titulo: "Error de prueba en aplicación",
      usuarioCreadorId: 3,
      usuarioAsignadoId: 5,
      estadoId: 3,
    },
  ].map((t) => ({
    ...t,
    codigo: "LAB-" + String(t.id).padStart(4, "0"),
    descripcion: "Ticket ficticio. Puedes modificarlo para recorrer el flujo.",
    categoriaId: 1,
    prioridadId: 2,
    tiempoEstimado: 30,
    version: 1,
    fechaCreacion: fn_obtenerAhora(),
    fechaActualizacion: fn_obtenerAhora(),
    asignadoEn: t.usuarioAsignadoId
      ? new Date(Date.now() - 7200000).toISOString()
      : null,
    atendidoEn: t.estadoId === 3 ? fn_obtenerAhora() : null,
  }));
  return {
    format: 1,
    ids: v_ids,
    users: v_usuarios,
    catalog: v_catalogo,
    resources: v_recursos,
    tickets: v_tickets,
    files: [],
    audit: [],
    commands: {},
    confirmations: {},
    messages: [],
    comments: [],
    ticketHistory: [],
    events: [
      {
        id: randomUUID(),
        aplicacionId: v_ids.app,
        aplicacionNombre: "Contabilidad de prueba",
        usuarioId: 7,
        equipoId: v_ids.finanzas,
        operacion: "RECIBO_REVISADO",
        recurso: "FICTICIO-001",
        cantidad: 1,
        fecha: fn_obtenerAhora(),
      },
      {
        id: randomUUID(),
        aplicacionId: v_ids.app,
        aplicacionNombre: "Contabilidad de prueba",
        usuarioId: 7,
        equipoId: v_ids.finanzas,
        operacion: "RECIBO_GRABADO",
        recurso: "FICTICIO-002",
        cantidad: 1,
        fecha: fn_obtenerAhora(),
      },
    ],
  };
}
class Estado {
  constructor(file) {
    this.file = file;
    this.pending = Promise.resolve();
  }
  async open() {
    try {
      this.data = JSON.parse(await fs.readFile(this.file, "utf8"));
      if (this.data.format !== 1)
        throw Error(
          "Versión de estado no compatible; conserva el archivo y revisa la guía.",
        );
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
      this.data = fn_sembrar();
      await this.save();
    }
    return this;
  }
  async save() {
    await fs.mkdir(path.dirname(this.file), { recursive: true, mode: 0o700 });
    await fs.writeFile(this.file + ".tmp", JSON.stringify(this.data), {
      mode: 0o600,
    });
    await fs.rename(this.file + ".tmp", this.file);
  }
  change(fn) {
    const v_tarea = this.pending.then(async () => {
      const v_previo = fn_clonar(this.data);
      try {
        const v_resultado = await fn(this.data);
        await this.save();
        return fn_clonar(v_resultado);
      } catch (e) {
        this.data = v_previo;
        throw e;
      }
    });
    this.pending = v_tarea.catch(() => {});
    return v_tarea;
  }
  reset() {
    return this.change(() => {
      this.data = fn_sembrar();
      return { reiniciado: true };
    });
  }
}
module.exports = { State: Estado, seed: fn_sembrar, definitions: DEFINICIONES, clone: fn_clonar, now: fn_obtenerAhora };
