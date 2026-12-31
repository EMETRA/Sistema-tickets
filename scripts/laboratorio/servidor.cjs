// Adaptador HTTP local: simula contratos del Panel, no la persistencia/seguridad de Oracle.
const http = require("node:http");
const { randomUUID, createHash } = require("node:crypto");
const { parse, getOperationAST, valueFromASTUntyped } = require("graphql");
const { State: Estado, definitions: DEFINICIONES, clone: fn_clonar, now: fn_obtenerAhora } = require("./estado.cjs");
const ETIQUETAS_TICKET = require('./etiquetas-ticket.cjs');
const ACTIVOS = require('./activos-ejemplo.cjs');
const fn_fallar = (status, message) => {
  throw Object.assign(new Error(message), { status });
};
const fn_obtenerEstable = (v) =>
  JSON.stringify(
    v && typeof v === "object"
      ? Array.isArray(v)
        ? v.map((x) => JSON.parse(fn_obtenerEstable(x)))
        : Object.fromEntries(
            Object.keys(v)
              .sort()
              .map((k) => [k, JSON.parse(fn_obtenerEstable(v[k] ?? null))]),
          )
      : (v ?? null),
  );
const fn_obtenerHash = (v) => createHash("sha256").update(fn_obtenerEstable(v)).digest("hex");
const fn_obtenerPagina = (items, q) => {
  const v_desplazamiento = Math.max(0, Math.min(1000000, Number(q.get("offset")) || 0)),
    v_limite = Math.max(1, Math.min(100, Number(q.get("limit")) || 25));
  return {
    items: items.slice(v_desplazamiento, v_desplazamiento + v_limite),
    total: items.length,
    offset: v_desplazamiento,
    limit: v_limite,
  };
};
const ESTADOS = [
  "",
  "Sin asignar",
  "Asignado",
  "En atención",
  "Cancelado",
  "Resuelto",
];
function fn_obtenerEfectivo(s, id) {
  const v_u = s.users.find((u) => u.id === Number(id));
  if (!v_u) fn_fallar(404, "Usuario ficticio no encontrado.");
  const v_roles = [
    ...new Set([
      ...s.catalog.profileRoles
        .filter((x) => x.perfilId === v_u.perfilId)
        .map((x) => x.rolId),
      ...v_u.roles,
    ]),
  ];
  const v_ids = new Set([
    ...s.catalog.rolePermissions
      .filter((x) => v_roles.includes(x.rolId))
      .map((x) => x.permisoId),
    ...v_u.permisos,
  ]);
  return {
    usuarioId: v_u.id,
    perfilId: v_u.perfilId,
    roles: v_roles,
    rolesAdicionales: v_u.roles,
    permisosAdicionales: v_u.permisos,
    permisos: s.catalog.permissions.filter((p) => v_ids.has(p.id)),
  };
}
function fn_obtenerActor(s, id) {
  const v_u = s.users.find((x) => x.id === Number(id));
  if (!v_u) fn_fallar(401, "Elige un perfil en el laboratorio.");
  const v_tieneAcceso = fn_obtenerEfectivo(s, v_u.id);
  return {
    ...v_u,
    permissions: new Set(v_tieneAcceso.permisos.map((p) => p.nombre)),
    admin: v_tieneAcceso.permisos.some((p) => p.nombre === "TICKETS_ADMINISTRAR"),
  };
}
const fn_tiene = (a, p) => a.admin || a.permissions.has(p);
const fn_obtenerGestor = (a) => a.admin || a.mode === "JEFATURA";
function fn_estaPermitido(a, type, op) {
  const v_d = DEFINICIONES[type];
  if (!v_d) return false;
  if (a.admin) return !(v_d.immutable && ["EDITAR", "ELIMINAR"].includes(op));
  if (v_d.adminOnly && op !== "LEER") return false;
  return (
    (v_d.audience === "everyone" && op === "LEER") ||
    (type === "solicitudes" && op === "INSERTAR" && fn_obtenerGestor(a)) ||
    fn_tiene(a, v_d.permission + "_" + op)
  );
}
function fn_esVisible(a, r) {
  return (
    !r.eliminadoEn &&
    (a.admin ||
      r.visibilidad === "EMPRESA" ||
      (r.visibilidad === "PRIVADA"
        ? r.usuarioId === a.id
        : r.equipoId === a.equipoId))
  );
}
function fn_obtener(s, a, type, id, op = "LEER") {
  if (!fn_estaPermitido(a, type, op))
    fn_fallar(403, "Sin permiso para esta operación en el perfil de prueba.");
  const v_r = s.resources[type]?.find((x) => x.id === id);
  if (!v_r || !fn_esVisible(a, v_r))
    fn_fallar(404, "Registro no disponible en el alcance del perfil de prueba.");
  return v_r;
}
function fn_exigirAdministrador(a) {
  if (!a.admin) fn_fallar(403, "Administración requerida.");
}
function fn_obtenerAuditoria(s, a, tipo, registroId, accion, antes, despues, body, proof) {
  s.audit.unshift({
    id: randomUUID(),
    actor: a.nombre,
    actorId: a.id,
    tipo,
    registroId,
    accion,
    antes: fn_clonar(antes ?? null),
    despues: fn_clonar(despues ?? null),
    resultado: "CORRECTO",
    fecha: fn_obtenerAhora(),
    solicitudId: body.requestId,
    revisadoEn: proof?.revisadoEn ?? null,
    confirmadoEn: proof?.confirmadoEn ?? null,
  });
}
function fn_obtenerComando(s, a, req, p, body, fn) {
  if (!/^[a-f0-9-]{36}$/i.test(body.requestId || ""))
    fn_fallar(400, "La acción requiere un requestId.");
  const v_resumen = fn_obtenerHash({ method: req.method, path: p, body }),
    v_comandoPrevio = s.commands[body.requestId];
  if (v_comandoPrevio) {
    if (v_comandoPrevio.actor !== a.id || v_comandoPrevio.hash !== v_resumen)
      fn_fallar(409, "El identificador ya fue usado con otra acción.");
    return fn_clonar(v_comandoPrevio.result);
  }
  const v_prueba = s.confirmations[req.headers["x-ticket-confirmation"]];
  if (
    a.admin &&
    (!v_prueba ||
      v_prueba.actor !== a.id ||
      v_prueba.hash !== v_resumen ||
      v_prueba.paso !== 2 ||
      v_prueba.usado ||
      Date.now() > v_prueba.expira)
  )
    fn_fallar(409, "Se requieren las dos confirmaciones vigentes para esta acción.");
  const v_resultado = fn(v_prueba);
  if (v_resultado instanceof Promise)
    fn_fallar(500, "Acción local asíncrona no permitida.");
  if (v_prueba) v_prueba.usado = true;
  s.commands[body.requestId] = {
    actor: a.id,
    hash: v_resumen,
    result: fn_clonar(v_resultado),
  };
  return v_resultado;
}
function fn_verificarVersion(row, body) {
  if (Number(body.version) !== row.version)
    fn_fallar(409, "El registro cambió. Actualiza antes de guardar.");
}
// Mismas reglas que el API (api-tickets: platform.validation.ts validData y records.save),
// para que lo que pasa en el laboratorio también pase en QA. Normaliza data en el lugar.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function fn_validar(type, data, { request = false } = {}) {
  const v_d = DEFINICIONES[type];
  if (!v_d) fn_fallar(404, "Recurso no encontrado.");
  if (!data || typeof data !== "object" || Array.isArray(data)) fn_fallar(400, "Datos inválidos");
  const v_permitido = ["nombre", "equipoId", "visibilidad", "estado", "datos"];
  if (request && Object.keys(data).some((k) => !v_permitido.includes(k)))
    fn_fallar(400, "La solicitud contiene campos no permitidos");
  const v_nombre = String(data.nombre || "").trim();
  // Como el API: NOMBRE es VARCHAR2(200 BYTE), se mide en bytes UTF-8.
  if (!v_nombre || Buffer.byteLength(v_nombre, "utf8") > 200)
    fn_fallar(400, "Ingresa un nombre de hasta 200 caracteres (las letras con tilde o ñ cuentan como dos)");
  data.nombre = v_nombre;
  if (!data.equipoId && !["equipos", "modulos"].includes(type))
    fn_fallar(400, "Selecciona el equipo de trabajo");
  const v_visibilidad = String(data.visibilidad || "EQUIPO");
  if (
    !["PRIVADA", "EQUIPO", "EMPRESA"].includes(v_visibilidad) ||
    (v_visibilidad === "EMPRESA" && type !== "actividades") ||
    (type === "solicitudes" && v_visibilidad !== "PRIVADA")
  )
    fn_fallar(400, "Visibilidad no permitida para este módulo");
  const v_crudo = data.datos && typeof data.datos === "object" && !Array.isArray(data.datos) ? { ...data.datos } : fn_fallar(400, "Datos inválidos");
  delete v_crudo._rrhh;
  delete v_crudo._automatico;
  delete v_crudo._inventario;
  const v_claves = v_d.fields.map((f) => f.key);
  if (Object.keys(v_crudo).some((k) => !v_claves.includes(k)))
    fn_fallar(400, "La solicitud contiene campos no permitidos");
  const v_salida = {};
  for (const v_f of v_d.fields) {
    let v_v = v_crudo[v_f.key];
    if (v_v === "" || v_v === null || v_v === undefined) {
      if (v_f.required) fn_fallar(400, "Completa " + v_f.label);
      continue;
    }
    if (v_f.type === "boolean") {
      if (typeof v_v !== "boolean") fn_fallar(400, "Revisa " + v_f.label);
    } else if (v_f.type === "number" || v_f.type === "user") {
      const v_n = Number(v_v);
      if (!Number.isSafeInteger(v_n) || v_n < (v_f.min ?? 1) || v_n > (v_f.max ?? Number.MAX_SAFE_INTEGER))
        fn_fallar(400, "Valor numérico inválido");
      v_v = v_n;
    } else if (v_f.type === "list") {
      if (!Array.isArray(v_v) || v_v.length > 100 || v_v.some((x) => !Number.isSafeInteger(x) || x <= 0))
        fn_fallar(400, "Revisa " + v_f.label);
      v_v = [...new Set(v_v)];
    } else {
      if (typeof v_v !== "string" || v_v.length > (v_f.type === "textarea" ? 8000 : 500))
        fn_fallar(400, "Revisa " + v_f.label);
      v_v = v_v.trim();
      if (v_f.required && !v_v) fn_fallar(400, "Completa " + v_f.label);
      if (v_f.type === "select" && !v_f.options?.includes(v_v)) fn_fallar(400, "Opción no permitida: " + v_f.label);
      if (v_f.type === "ref" && !UUID.test(v_v)) fn_fallar(400, "Identificador inválido");
      if (v_f.type === "datetime") {
        if (!/^\d{4}-\d\d-\d\dT/.test(v_v) || !Number.isFinite(Date.parse(v_v))) fn_fallar(400, "Fecha inválida");
        v_v = new Date(v_v).toISOString();
      }
      if (
        v_f.type === "date" &&
        (!/^\d{4}-\d\d-\d\d$/.test(v_v) || !Number.isFinite(Date.parse(v_v)) || new Date(v_v).toISOString().slice(0, 10) !== v_v)
      )
        fn_fallar(400, "Fecha inválida");
      if (v_f.type === "url" && v_v) {
        let v_url;
        try {
          v_url = new URL(v_v);
        } catch {
          fn_fallar(400, "URL inválida");
        }
        if (!["https:", "http:"].includes(v_url.protocol) || v_url.username || v_url.password) fn_fallar(400, "URL inválida");
      }
    }
    v_salida[v_f.key] = v_v;
  }
  if (JSON.stringify(v_salida).length > 24000) fn_fallar(400, "El registro supera el tamaño permitido");
  if (type === "actividades" && Date.parse(v_salida.fin) <= Date.parse(v_salida.inicio))
    fn_fallar(400, "La finalización debe ser posterior al inicio");
  // Se conservan las claves internas que el servidor mantiene (RRHH, inventario, detección automática).
  for (const v_k of ["_rrhh", "_automatico", "_inventario"]) if (data.datos[v_k] !== undefined) v_salida[v_k] = data.datos[v_k];
  data.datos = v_salida;
}
function fn_obtenerCatalogo(s) {
  return {
    ...s.catalog,
    users: s.users.map((u) => ({
      id: u.id,
      nombre: u.nombre,
      perfilId: u.perfilId,
    })),
    userRoles: s.users.flatMap((u) =>
      u.roles.map((rolId) => ({ usuarioId: u.id, rolId })),
    ),
    userPermissions: s.users.flatMap((u) =>
      u.permisos.map((permisoId) => ({ usuarioId: u.id, permisoId })),
    ),
    usersTruncated: false,
  };
}
function fn_obtenerEtiquetas(s, r) {
  const v_resultado = {};
  for (const [v_k, v_v] of Object.entries(r.datos)) {
    const v_campo = Object.values(DEFINICIONES)
      .flatMap((d) => d.fields)
      .find((f) => f.key === v_k);
    if (v_campo?.type === "user")
      v_resultado[v_k] = s.users.find((u) => u.id === Number(v_v))?.nombre;
    else if (v_campo?.resource)
      v_resultado[v_k] = s.resources[v_campo.resource]?.find((x) => x.id === v_v)?.nombre;
  }
  return v_resultado;
}
function fn_obtenerDtoTicket(s, t) {
  const fn_aNumero = (id) =>
    s.users.find((x) => x.id === id)?.nombre || "Usuario ficticio";
  return {
    ...t,
    id: String(t.id),
    creador: {
      id: String(t.usuarioCreadorId),
      nombre: fn_aNumero(t.usuarioCreadorId),
      avatar: null,
    },
    asignado: t.usuarioAsignadoId
      ? {
          id: String(t.usuarioAsignadoId),
          nombre: fn_aNumero(t.usuarioAsignadoId),
          avatar: null,
        }
      : null,
    usuarioCreadorNombre: fn_aNumero(t.usuarioCreadorId),
    usuarioAsignadoNombre: t.usuarioAsignadoId ? fn_aNumero(t.usuarioAsignadoId) : null,
    categoriaNombre: "Soporte local",
    prioridadNombre: "Normal",
    estadoNombre: ESTADOS[t.estadoId],
    fechaCierre: t.estadoId >= 4 ? t.fechaActualizacion : null,
  };
}
const fn_puedeTicket = (a, t, s) =>
  a.admin ||
  a.mode === "ASIGNACION" ||
  t.usuarioCreadorId === a.id ||
  t.usuarioAsignadoId === a.id ||
  (fn_obtenerGestor(a) &&
    s.users.some(
      (u) => u.id === t.usuarioCreadorId && u.equipoId === a.equipoId,
    ));
function fn_solicitarPlan(s, r) {
  const v_d = r.datos,
    v_actual = v_d.usuarioDestinoId
      ? fn_obtenerEfectivo(s, v_d.usuarioDestinoId)
      : { permisos: [] },
    v_destino = v_d.copiarUsuarioId
      ? fn_obtenerEfectivo(s, v_d.copiarUsuarioId).permisos
      : s.catalog.permissions.filter(
          (p) =>
            (v_d.permisos || []).includes(p.id) ||
            s.catalog.rolePermissions.some(
              (x) =>
                x.permisoId === p.id &&
                [
                  ...(v_d.roles || []),
                  ...s.catalog.profileRoles
                    .filter((y) => y.perfilId === Number(v_d.perfilId))
                    .map((y) => y.rolId),
                ].includes(x.rolId),
            ),
        );
  return {
    accessVersion: s.catalog.version,
    agregar: v_destino.filter((p) => !v_actual.permisos.some((c) => c.id === p.id)),
    retirar: [],
    copiaIndependiente: !!v_d.copiarUsuarioId,
  };
}
async function fn_crearLab(file, options = {}) {
  const v_estado = await new Estado(file).open(),
    v_sesiones = new Map(),
    v_fallos = [];
  function fn_crearSesion(id) {
    fn_obtenerActor(v_estado.data, id);
    const v_token = "laboratorio-" + randomUUID();
    v_sesiones.set(v_token, Number(id));
    return { token: v_token, user: fn_obtenerPerfilUsuario(fn_obtenerActor(v_estado.data, id)) };
  }
  function fn_obtenerPerfilUsuario(a) {
    return {
      id_usuario: String(a.id),
      nombre: a.nombre,
      email: a.email,
      rol: a.rol,
      permisos: [...a.permissions],
      departamento:
        a.equipoId === v_estado.data.ids.it
          ? "Informática ficticia"
          : "Contabilidad ficticia",
      perfil: { id: a.perfilId, nombre: "Perfil de laboratorio" },
      roles: [],
      avatar: null,
    };
  }
  function fn_obtenerArranque(s, a) {
    return {
      enabled: true,
      inventoryConnected: !!s.assetExample,
      defaultTicketTeamId: s.ids.it,
      actor: { id: a.id, nombre: a.nombre, admin: a.admin, mode: a.mode },
      definitions: Object.fromEntries(
        Object.entries(DEFINICIONES)
          .filter(([k]) => fn_estaPermitido(a, k, "LEER"))
          .map(([k, d]) => [
            k,
            {
              ...d,
              table: undefined,
              actions: Object.fromEntries(
                ["LEER", "INSERTAR", "EDITAR", "ELIMINAR"].map((o) => [
                  o,
                  fn_estaPermitido(a, k, o),
                ]),
              ),
            },
          ]),
      ),
      teams: s.resources.equipos
        .filter((r) => a.admin || r.id === a.equipoId)
        .map((r) => ({ id: r.id, nombre: r.nombre })),
      memberships: [
        {
          equipoId: a.equipoId,
          funcion: a.admin
            ? "JEFATURA"
            : a.mode === "ASIGNACION"
              ? "ASIGNADOR"
              : a.mode === "USUARIO"
                ? "MIEMBRO"
                : a.mode,
        },
      ],
      capabilities: {
        assign: a.admin || a.mode === "ASIGNACION",
        attend: fn_tiene(a, "TICKETS_ATENDER"),
        audit: fn_tiene(a, "TICKETS_AUDITORIA_LEER"),
        logs: fn_tiene(a, "TICKETS_LOGS_LEER"),
        teamMetrics: fn_obtenerGestor(a),
        // Como platform.service.ts del API: «Personas y accesos» → permisos corporativos si tiene mod06.
        // Permisos corporativos (mod06) es sensible: solo administración o un permiso explícito.
        corporateAccess: !!(a.admin || s.moduleAccess?.[a.id]?.mod06?.allowed),
      },
      timezone: "America/Guatemala",
    };
  }
  // Acceso a un módulo del catálogo (como platform.service.ts moduleAccess del API).
  function fn_obtenerAccesoModulo(s, a, id) {
    const v_personalizado = s.moduleAccess?.[a.id]?.[id];
    if (v_personalizado) return { moduloId:id, ...v_personalizado };
    const v_estaVisible = Object.values(s.applicationCatalog || {}).some(app => Object.values(app.sections || {}).some(section => (section.modules || []).some(module => module.id===id)));
    const v_acciones = { LEER:!!(a.admin || v_estaVisible), INSERTAR:!!a.admin, EDITAR:!!a.admin, ELIMINAR:!!a.admin };
    return { moduloId:id, allowed:v_acciones.LEER && (!['proc01','mod01','mod10'].includes(id) || v_acciones.INSERTAR), actions: v_acciones };
  }
  // Bitácora ficticia de APP REM (api-tickets platform/apprem-soporte). Sin datos reales.
  function fn_obtenerSoporteAppRem(a, partes, consulta) {
    if (!a.admin) fn_fallar(403, "No tienes permiso para consultar el soporte de APP REM");
    const v_ahora = Date.now(), v_hora = 3600000;
    const v_eventos = [
      { id:"3", fecha:new Date(v_ahora - 0.2*v_hora).toISOString(), solicitud:"c0a8012e-0000-4000-8000-000000000003", origen:"APP", tipo:"APP", operacion:"payment", resultado:"ERROR", agente:"4321", usuario:null, idEmpleado:77, duracionMs:null, error:"Sin conexión con el servidor. Verifica tu conexión a internet.", appVersion:"2.0.1", dispositivo:"Teléfono · Ejemplo X1 · Android 15" },
      { id:"2", fecha:new Date(v_ahora - 0.5*v_hora).toISOString(), solicitud:"c0a8012e-0000-4000-8000-000000000002", origen:"API", tipo:"MUTATION", operacion:"payment", resultado:"RECHAZO", agente:"4321", usuario:null, idEmpleado:77, duracionMs:412, error:"NO SE COMPLETÓ EL PAGO: Caja cerrada para el usuario", appVersion:"2.0.1", dispositivo:"Teléfono · Ejemplo X1 · Android 15" },
      { id:"1", fecha:new Date(v_ahora - 2*v_hora).toISOString(), solicitud:"c0a8012e-0000-4000-8000-000000000001", origen:"API", tipo:"MUTATION", operacion:"createInfraction", resultado:"OK", agente:"4321", usuario:null, idEmpleado:77, duracionMs:980, error:null, appVersion:"2.0.1", dispositivo:"Teléfono · Ejemplo X1 · Android 15" },
      { id:"4", fecha:new Date(v_ahora - 3*v_hora).toISOString(), solicitud:"c0a8012e-0000-4000-8000-000000000004", origen:"API", tipo:"MUTATION", operacion:"login", resultado:"OK", agente:"5000", usuario:"agente.ejemplo", idEmpleado:78, duracionMs:150, error:null, appVersion:"2.0.0", dispositivo:"Sunmi P2" },
    ];
    if (partes[1] === "agentes") {
      const v_q = (consulta.get("q") || "").trim();
      const v_agentes = [...new Set(v_eventos.map(e => e.agente))].map(ag => {
        const v_suyos = v_eventos.filter(e => e.agente === ag);
        return { agente:ag, usuario:v_suyos.find(e=>e.usuario)?.usuario || null, idEmpleado:v_suyos[0].idEmpleado, total:v_suyos.length, rechazos:v_suyos.filter(e=>e.resultado==="RECHAZO").length, errores:v_suyos.filter(e=>e.resultado==="ERROR").length, ultimaActividad:v_suyos[0].fecha, appVersion:v_suyos[0].appVersion, dispositivo:v_suyos[0].dispositivo };
      }).filter(x => (!v_q || x.agente === v_q) && (consulta.get("conFallos") !== "S" || x.rechazos + x.errores > 0));
      return { items:v_agentes, offset:0, limite:50, hayMas:false };
    }
    if (partes[1] === "eventos" && partes[2]) {
      const v_e = v_eventos.find(e => e.id === partes[2]);
      if (!v_e) fn_fallar(404, "El evento no existe o ya venció");
      return { ...v_e, ip:null,
        entrada: v_e.operacion === "login" ? { input:{ username:"agente.ejemplo", password:"[OCULTO]" } } : { input:{ placa:"P000AAA", remision:"N-0000001", monto:150, numeroTarjeta:"[OCULTO]" } },
        respuesta: v_e.resultado === "RECHAZO" ? { payment:{ success:false, message:"NO SE COMPLETÓ EL PAGO", response:"Caja cerrada para el usuario" } } : null,
        detalle: v_e.resultado === "OK" ? null : "Causa: ORA-20012: El usuario no tiene caja abierta\n    at InfractionService.aplicarPagoSp (ejemplo)",
        relacionados: [] };
    }
    if (partes[1] === "eventos") {
      const v_lista = v_eventos.filter(e => ["agente","resultado","operacion","origen","solicitud"].every(k => !consulta.get(k) || e[k] === consulta.get(k) || (k === "resultado" && consulta.get(k) === "FALLOS" && e.resultado !== "OK")));
      const v_ops = [...new Set(v_lista.map(e => e.operacion))].map(op => ({ operacion:op, cantidad:v_lista.filter(e=>e.operacion===op).length, fallos:v_lista.filter(e=>e.operacion===op && e.resultado!=="OK").length }));
      return { resumen:{ total:v_lista.length, ok:v_lista.filter(e=>e.resultado==="OK").length, rechazos:v_lista.filter(e=>e.resultado==="RECHAZO").length, errores:v_lista.filter(e=>e.resultado==="ERROR").length, operaciones:v_ops }, items:v_lista, offset:0, limite:50, hayMas:false };
    }
    fn_fallar(404, "Ruta no disponible");
  }
  function fn_despachar(s, a, req, url, body, upload) {
    const v_p = url.pathname.replace(/^\/platform/, ""),
      v_partes = v_p.split("/").filter(Boolean),
      v_consulta = url.searchParams;
    if (v_p === "/bootstrap") return fn_obtenerArranque(s, a);
    if (v_p === "/organization/people") {
      if (!a.admin) fn_fallar(403, "Solo Informática consulta el directorio institucional.");
      return {empresa:97,personal:s.users.map(u=>({empresa:97,empleado:9000000+u.id,nombre:u.nombre,puesto:u.rol,unidadCodigo:u.equipoId===s.ids.it?1:2,unidad:u.equipoId===s.ids.it?'Informática ficticia':'Contabilidad ficticia',sinUnidad:false,cuentasHabilitadas:1,usuariosIds:[u.id]})).concat(s.assetExample?ACTIVOS.people():[])};
    }
    if (v_p === "/catalog") return s.applicationCatalog || {}; // Catálogo ficticio explícito de los recorridos; sin trámites externos.
    if (v_partes[0] === 'module-access') return fn_obtenerAccesoModulo(s, a, v_partes[1]);
    if (v_partes[0] === 'apprem-soporte') return fn_obtenerSoporteAppRem(a, v_partes, v_consulta);
    if (v_p === "/people")
      return s.users
        .filter(
          (u) =>
            (a.admin ||
              fn_obtenerGestor(a) ||
              u.equipoId === a.equipoId ||
              u.id === a.id) &&
            u.nombre.toLowerCase().includes((v_consulta.get("q") || "").toLowerCase()),
        )
        .map((u) => ({ id: u.id, nombre: u.nombre }));
    if (v_p === "/access-options") {
      if (!fn_obtenerGestor(a)) fn_fallar(403, "Jefatura requerida.");
      return fn_obtenerCatalogo(s);
    }
    if (v_p === "/confirmations/review") {
      fn_exigirAdministrador(a);
      const v_id = randomUUID();
      s.confirmations[v_id] = {
        actor: a.id,
        hash: fn_obtenerHash({
          method: body.method,
          path: body.path,
          body: body.body,
        }),
        paso: 1,
        expira: Date.now() + 600000,
        revisadoEn: fn_obtenerAhora(),
      };
      return { id: v_id, paso: 1 };
    }
    if (v_partes[0] === "confirmations" && v_partes[2] === "confirm") {
      const v_f = s.confirmations[v_partes[1]];
      if (
        !a.admin ||
        !v_f ||
        v_f.actor !== a.id ||
        v_f.paso !== 1 ||
        Date.now() > v_f.expira
      )
        fn_fallar(409, "La revisión no está vigente.");
      v_f.paso = 2;
      v_f.confirmadoEn = fn_obtenerAhora();
      return { id: v_partes[1], paso: 2 };
    }
    if (v_p === "/audit") {
      if (!fn_tiene(a, "TICKETS_AUDITORIA_LEER"))
        fn_fallar(403, "Sin acceso a auditoría.");
      return fn_obtenerPagina(
        s.audit.filter(
          (r) =>
            (a.admin || r.actorId === a.id) &&
            (!v_consulta.get("tipo") || v_consulta.get("tipo") === r.tipo) &&
            (!v_consulta.get("resultado") || v_consulta.get("resultado") === r.resultado),
        ),
        v_consulta,
      );
    }
    if (v_p === "/metrics") {
      const v_equipo = v_consulta.get("equipoId");
      if (v_equipo && (!fn_obtenerGestor(a) || (!a.admin && v_equipo !== a.equipoId)))
        fn_fallar(403, "Sin acceso al equipo.");
      const v_personas = v_equipo
          ? s.users.filter((u) => u.equipoId === v_equipo).map((u) => u.id)
          : [a.id],
        fn_esEnFecha = (date) => {
          const v_dia = new Intl.DateTimeFormat("fr-CA", {
            timeZone: "America/Guatemala",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
          }).format(new Date(date));
          return (
            (!v_consulta.get("desde") || v_dia >= v_consulta.get("desde")) &&
            (!v_consulta.get("hasta") || v_dia <= v_consulta.get("hasta"))
          );
        };
      const v_ts = s.tickets.filter(
          (t) => v_personas.includes(t.usuarioCreadorId) && fn_esEnFecha(t.fechaCreacion),
        ),
        v_eventos = s.events.filter(
          (e) => v_personas.includes(e.usuarioId) && fn_esEnFecha(e.fecha),
        ),
        v_grupos = {};
      for (const v_e of v_eventos) {
        const v_clave = v_e.aplicacionId + v_e.operacion;
        v_grupos[v_clave] ??= {
          aplicacionId: v_e.aplicacionId,
          aplicacionNombre: v_e.aplicacionNombre,
          operacion: v_e.operacion,
          eventos: 0,
          cantidad: 0,
        };
        v_grupos[v_clave].eventos++;
        v_grupos[v_clave].cantidad += v_e.cantidad;
      }
      return {
        tickets: {
          total: v_ts.length,
          resueltos: v_ts.filter((t) => t.estadoId === 5).length,
          enTrabajo: v_ts.filter((t) => t.estadoId === 3).length,
          asignados: v_ts.filter((t) => t.estadoId === 2).length,
          pendientesRespuesta: v_ts.filter((t) => [1,2].includes(t.estadoId) && !t.atendidoEn).length,
          sinAsignar: v_ts.filter((t) => t.estadoId === 1 && !t.usuarioAsignadoId).length,
          sinPrimeraAtencion: v_ts.filter((t) => t.estadoId === 2 && !t.atendidoEn).length,
        },
        aplicaciones: Object.values(v_grupos),
        registros: fn_obtenerPagina(v_eventos, v_consulta).items,
        totalRegistros: v_eventos.length,
        limiteDetalle: 100,
        actividadTickets: v_consulta.get("inicio") === "true" && !v_equipo ? s.tickets.filter(t=>t.usuarioCreadorId===a.id).sort((a,b)=>+new Date(b.fechaCreacion)-+new Date(a.fechaCreacion)).slice(0,3).map(t=>({id:String(t.id),codigo:t.codigo,fecha:t.fechaCreacion})) : [],
      };
    }
    if (v_partes[0] === "search")
      return {
        consulta: v_consulta.get("q"),
        grupos: Object.entries(DEFINICIONES)
          .filter(([type]) => fn_estaPermitido(a, type, "LEER"))
          .map(([type, d]) => {
            const v_elementos = s.resources[type].filter(
              (r) =>
                fn_esVisible(a, r) &&
                r.nombre
                  .toLowerCase()
                  .includes((v_consulta.get("q") || "").toLowerCase()),
            );
            return {
              tipo: type,
              titulo: d.title,
              grupo: d.group,
              items: v_elementos.slice(0, 10),
              total: v_elementos.length,
            };
          })
          .filter((g) => g.total),
        limitePorGrupo: 10,
      };
    if (v_partes[0] === "network") {
      const v_sitio = fn_obtener(s, a, "instalaciones", v_partes[1]);
      if (!fn_estaPermitido(a, "dispositivos", "LEER"))
        fn_fallar(403, "Sin permiso para la red.");
      const v_nodos = s.resources.dispositivos.filter(
        (r) => fn_esVisible(a, r) && r.datos.instalacionId === v_sitio.id,
      );
      return {
        instalacion: v_sitio,
        dispositivos: v_nodos,
        conexiones: s.resources.conexiones.filter(
          (r) =>
            fn_esVisible(a, r) &&
            v_nodos.some((n) => n.id === r.datos.origenId) &&
            v_nodos.some((n) => n.id === r.datos.destinoId),
        ),
      };
    }
    if (v_partes[0] === "monitor") {
      fn_obtener(s, a, "servidores", v_partes[1]);
      if (v_consulta.get("logs") === "1" && !fn_tiene(a, "TICKETS_LOGS_LEER"))
        fn_fallar(403, "Sin acceso a logs.");
      return {
        disponible: true,
        estado: v_consulta.get("obsoleto") === "1" ? "DESACTUALIZADO" : "ACTUAL",
        observadoEn: fn_obtenerAhora(),
        metricas: {
          cpuPorcentaje: 18,
          memoriaTotalBytes: 8589934592,
          memoriaUsadaBytes: 2147483648,
          discoTotalBytes: 100000000000,
          discoUsadoBytes: 36000000000,
          uptimeSegundos: 86400,
        },
        contenedores: [
          {
            nombre: "servicio-ficticio",
            estado: "running",
            salud: null,
            imagen: "imagen-ficticia:lab",
            ...(v_consulta.get("logs") === "1"
              ? {
                  logs: "[SIMULADO] Inicio de servicio ficticio. No se consultó ningún servidor.",
                }
              : {}),
          },
        ],
      };
    }
    if (v_partes[0] === "objects") {
      const v_r = fn_obtener(s, a, "esquemas", v_partes[1]);
      return {
        owner: v_r.datos.owner,
        consultadoEn: fn_obtenerAhora(),
        objects: [
          {
            nombre: "TB_EJEMPLO_FICTICIO",
            tipo: "TABLE",
            estado: "VALID",
          },
          {
            nombre: "TR_EJEMPLO_FICTICIO",
            tipo: "TRIGGER",
            estado: "VALID",
          },
        ],
        constraints: [
          {
            tabla: "TB_EJEMPLO_FICTICIO",
            nombre: "PK_EJEMPLO_FICTICIO",
            tipo: "P",
            estado: "ENABLED",
            validado: "VALIDATED",
          },
        ],
        limite: 500,
      };
    }
    if (v_partes[0] === "rbac") {
      fn_exigirAdministrador(a);
      if (v_partes.length === 1) return fn_obtenerCatalogo(s);
      if (v_partes[1] === "effective") return fn_obtenerEfectivo(s, v_consulta.get("user"));
      if (v_partes[1] === "preview") {
        const v_origen = fn_obtenerEfectivo(s, v_consulta.get("source")),
          v_destino = v_consulta.get("target")
            ? fn_obtenerEfectivo(s, v_consulta.get("target"))
            : { permisos: [] };
        return {
          origen: v_origen,
          agregar: v_origen.permisos.filter(
            (p) => !v_destino.permisos.some((t) => t.id === p.id),
          ),
          retirar: v_destino.permisos.filter(
            (p) => !v_origen.permisos.some((t) => t.id === p.id),
          ),
        };
      }
      return fn_obtenerComando(s, a, req, v_p, body, (proof) => {
        if (body.version !== s.catalog.version)
          fn_fallar(409, "El catálogo cambió; actualiza antes de guardar.");
        const v_previo = fn_clonar(fn_obtenerCatalogo(s)),
          v_datos = body.data || {},
          v_accion = v_partes[1];
        let v_resultado;
        if (v_accion === "user-access") {
          const v_u = s.users.find((u) => u.id === Number(v_datos.usuarioId));
          if (!v_u) fn_fallar(404, "Usuario no encontrado.");
          v_u.perfilId = v_datos.perfilId ? Number(v_datos.perfilId) : null;
          v_u.roles = (v_datos.roles || []).map(Number);
          v_u.permisos = (v_datos.permisos || []).map(Number);
          if (v_datos.copiarUsuarioId) {
            v_u.perfilId = null;
            v_u.roles = [];
            v_u.permisos = fn_obtenerEfectivo(s, v_datos.copiarUsuarioId).permisos.map(
              (p) => p.id,
            );
          }
          v_resultado = fn_obtenerEfectivo(s, v_u.id);
        } else if (v_accion === "profile-roles") {
          s.catalog.profileRoles = s.catalog.profileRoles.filter(
            (x) => x.perfilId !== Number(v_datos.perfilId),
          );
          s.catalog.profileRoles.push(
            ...(v_datos.roles || []).map((rolId) => ({
              perfilId: Number(v_datos.perfilId),
              rolId: Number(rolId),
            })),
          );
          v_resultado = { aplicado: true };
        } else if (v_accion === "role-permissions") {
          s.catalog.rolePermissions = s.catalog.rolePermissions.filter(
            (x) => x.rolId !== Number(v_datos.rolId),
          );
          s.catalog.rolePermissions.push(
            ...(v_datos.permisos || []).map((permisoId) => ({
              rolId: Number(v_datos.rolId),
              permisoId: Number(permisoId),
            })),
          );
          v_resultado = { aplicado: true };
        } else {
          const v_clave = {
            profiles: "profiles",
            roles: "roles",
            permissions: "permissions",
          }[v_accion];
          if (!v_clave) fn_fallar(501, "Operación de accesos no simulada.");
          const v_lista = s.catalog[v_clave];
          if (v_datos.eliminar) {
            const v_i = v_lista.findIndex((x) => x.id === Number(v_datos.id));
            if (v_i < 0) fn_fallar(404, "Entrada no encontrada.");
            v_lista.splice(v_i, 1);
            v_resultado = { eliminado: true };
          } else {
            if (!v_datos.nombre) fn_fallar(400, "Nombre requerido.");
            let v_r = v_lista.find((x) => x.id === Number(v_datos.id));
            if (!v_r) {
              v_r = {
                id: Math.max(0, ...v_lista.map((x) => x.id)) + 1,
              };
              v_lista.push(v_r);
            }
            Object.assign(v_r, {
              nombre: v_datos.nombre,
              descripcion: v_datos.descripcion || "",
            });
            v_resultado = v_r;
          }
        }
        if (!s.users.some((u) => fn_obtenerActor(s, u.id).admin))
          fn_fallar(409, "No se puede retirar al último administrador.");
        s.catalog.version++;
        fn_obtenerAuditoria(
          s,
          a,
          "accesos",
          String(v_datos.usuarioId || v_datos.id || ""),
          v_accion,
          v_previo,
          fn_obtenerCatalogo(s),
          body,
          proof,
        );
        return v_resultado;
      });
    }
    if (v_partes[0] === "tickets") {
      if(v_p==='/tickets/reports/labels') return ETIQUETAS_TICKET.report(s,a,v_consulta);
      if (v_partes.length === 1) {
        const v_alcance = v_consulta.get("scope") || "creados";
        if (v_alcance === "cola" && !a.admin && a.mode !== "ASIGNACION")
          fn_fallar(403, "Sin permiso para asignar.");
        let v_filas = s.tickets.filter((t) =>
          v_alcance === "cola"
            ? true
            : v_alcance === "asignados"
              ? t.usuarioAsignadoId === a.id
              : v_alcance === "equipo"
                ? fn_obtenerGestor(a) &&
                  s.users.some(
                    (u) =>
                      u.id === t.usuarioCreadorId &&
                      u.equipoId === (v_consulta.get("equipoId") || a.equipoId),
                  )
                : t.usuarioCreadorId === a.id,
        );
        if (v_consulta.get("estado") === "sin-asignar")
          v_filas = v_filas.filter((t) => !t.usuarioAsignadoId);
        if (v_consulta.get("estado") === "sin-atencion")
          v_filas = v_filas.filter((t) => t.usuarioAsignadoId && !t.atendidoEn);
        return fn_obtenerPagina(
          v_filas.map((t) => ({
            ...t,
            estado: t.estadoId,
            creador: s.users.find((u) => u.id === t.usuarioCreadorId)?.nombre,
            asignado:
              s.users.find((u) => u.id === t.usuarioAsignadoId)?.nombre || null,
            asignadoId: t.usuarioAsignadoId,
            equipoId: s.ids.it,
            minutosAlerta: 60,
            fechaAsignacionConocida: !!t.asignadoEn,
            alerta:
              t.estadoId === 2 && !t.atendidoEn ? "SIN_PRIMERA_ATENCION" : null,
          })),
          v_consulta,
        );
      }
      const v_t = s.tickets.find((t) => t.id === Number(v_partes[1]));
      if (!v_t || !fn_puedeTicket(a, v_t, s)) fn_fallar(404, "Ticket no disponible.");
      if (v_partes[2] === "assignees") {
        if (!a.admin && a.mode !== "ASIGNACION")
          fn_fallar(403, "Sin permiso para asignar.");
        return s.users
          .filter((u) =>
            ["TECNICO", "DESARROLLADOR", "DEVOPS"].includes(u.mode),
          )
          .map((u) => ({ id: u.id, nombre: u.nombre }));
      }
      if (v_partes.length === 2) return { ...v_t, id: v_t.id, estado: v_t.estadoId };
      if(v_partes[2]==='tags') {
        if(req.method==='GET')return {id:v_t.id,version:v_t.version,puedeEditar:ETIQUETAS_TICKET.canEdit(a,v_t),etiquetas:ETIQUETAS_TICKET.labels(v_t).map(tag=>({...tag,id:Number(tag.id)}))};
        return fn_obtenerComando(s,a,req,v_p,body,proof=>{
          fn_verificarVersion(v_t,body);
          if(!ETIQUETAS_TICKET.canEdit(a,v_t))fn_fallar(403,'Solo el responsable o el administrador puede clasificar un ticket abierto y asignado.');
          if(!Array.isArray(body.tagIds)||body.tagIds.length>10||new Set(body.tagIds).size!==body.tagIds.length||body.tagIds.some(id=>!ETIQUETAS_TICKET.catalog.some(tag=>Number(tag.id)===id)))fn_fallar(400,'Etiquetas inválidas.');
          const v_previo=ETIQUETAS_TICKET.labels(v_t);v_t.tagIds=[...body.tagIds];v_t.version++;const v_posterior=ETIQUETAS_TICKET.labels(v_t);
          s.ticketHistory.push({id:randomUUID(),ticketId:v_t.id,usuarioId:a.id,accion:'ETIQUETAS',valorAnterior:v_previo.map(x=>x.nombre).join(', ')||'Sin etiquetas',valorNuevo:v_posterior.map(x=>x.nombre).join(', ')||'Sin etiquetas',tag:v_posterior.map(x=>x.nombre).join(', '),fecha:fn_obtenerAhora()});
          fn_obtenerAuditoria(s,a,'tickets',String(v_t.id),'ETIQUETAS',{etiquetas:v_previo},{etiquetas:v_posterior},body,proof);
          return {id:v_t.id,version:v_t.version,etiquetas:v_posterior.map(tag=>({...tag,id:Number(tag.id)}))};
        });
      }
      return fn_obtenerComando(s, a, req, v_p, body, (proof) => {
        fn_verificarVersion(v_t, body);
        const v_previo = fn_clonar(v_t),
          v_accion = v_partes[2];
        if (v_accion === "assign") {
          if (!a.admin && a.mode !== "ASIGNACION")
            fn_fallar(403, "Sin permiso para asignar.");
          const v_u = s.users.find((u) => u.id === Number(body.usuarioId));
          if (
            !v_u ||
            (!["TECNICO", "DESARROLLADOR", "DEVOPS"].includes(v_u.mode) &&
              !(a.admin && v_u.id === a.id && v_t.usuarioCreadorId === a.id))
          )
            fn_fallar(400, "Responsable no elegible.");
          v_t.usuarioAsignadoId = v_u.id;
          v_t.estadoId = 2;
          v_t.asignadoEn = fn_obtenerAhora();
        } else if (v_accion === "start" || v_accion === "resolve") {
          if (!a.admin && v_t.usuarioAsignadoId !== a.id)
            fn_fallar(403, "El ticket corresponde a otro responsable.");
          if((v_accion==='start'&&v_t.estadoId!==2)||(v_accion==='resolve'&&v_t.estadoId!==3))fn_fallar(409,'El estado no permite esta acción.');
          if(v_accion==='resolve'){
            const v_etiquetas=ETIQUETAS_TICKET.labels(v_t);
            if(!v_t.usuarioAsignadoId||!v_etiquetas.length)fn_fallar(409,'Asigna al menos una etiqueta antes de resolver el ticket.');
            v_t.clasificacionCierre={clasificacionVersion:1,usuarioAsignadoId:v_t.usuarioAsignadoId,etiquetas:v_etiquetas.map(tag=>({...tag,id:Number(tag.id)}))};v_t.fechaCierre=fn_obtenerAhora();
          }
          v_t.estadoId = v_accion === "start" ? 3 : 5;
          v_t.atendidoEn ??= fn_obtenerAhora();
        } else if (v_accion === "cancel") {
          if (!a.admin && v_t.usuarioCreadorId !== a.id)
            fn_fallar(403, "No puedes cancelar este ticket.");
          v_t.estadoId = 4;
        } else fn_fallar(501, "Acción no simulada.");
        v_t.version++;
        v_t.fechaActualizacion = fn_obtenerAhora();
        s.ticketHistory.push({
          id: randomUUID(),
          ticketId: v_t.id,
          usuarioId: a.id,
          accion: v_accion,
          valorAnterior: ESTADOS[v_previo.estadoId],
          valorNuevo: ESTADOS[v_t.estadoId],
          fecha: fn_obtenerAhora(),
        });
        fn_obtenerAuditoria(s, a, "tickets", String(v_t.id), v_accion, v_previo, v_t, body, proof);
        return { ...v_t, estado: v_t.estadoId };
      });
    }
    if (v_partes[0] === "requests") {
      fn_exigirAdministrador(a);
      const v_r = fn_obtener(s, a, "solicitudes", v_partes[1]);
      if (v_partes[2] === "preview") return fn_solicitarPlan(s, v_r);
      return fn_obtenerComando(s, a, req, v_p, body, (proof) => {
        fn_verificarVersion(v_r, body);
        const v_previo = fn_clonar(v_r);
        if (v_partes[2] === "decision") {
          if (v_r.estado !== "PENDIENTE")
            fn_fallar(409, "La solicitud ya fue resuelta.");
          const v_d = v_r.datos;
          if (body.decision === "RECHAZAR") v_r.estado = "RECHAZADA";
          else if (v_d.tipo === "USUARIO_NUEVO")
            v_r.estado = "APROBADA_PENDIENTE_CUENTA";
          else {
            const v_u = s.users.find((x) => x.id === Number(v_d.usuarioDestinoId));
            if (!v_u) fn_fallar(400, "Usuario destino requerido.");
            if (v_d.perfilId) v_u.perfilId = Number(v_d.perfilId);
            v_u.roles = [
              ...new Set([...v_u.roles, ...(v_d.roles || []).map(Number)]),
            ];
            v_u.permisos = [
              ...new Set([...v_u.permisos, ...(v_d.permisos || []).map(Number)]),
            ];
            v_r.estado = "ATENDIDA";
            s.catalog.version++;
          }
        } else if (v_partes[2] === "provision") {
          if (v_r.estado !== "APROBADA_PENDIENTE_CUENTA")
            fn_fallar(409, "Primero aprueba la solicitud.");
          const v_id = Math.max(...s.users.map((u) => u.id)) + 1;
          s.users.push({
            id: v_id,
            nombre: v_r.nombre + " · cuenta ficticia",
            alias: "nuevo-" + v_id,
            email: v_r.datos.correo || "nuevo@laboratorio.invalid",
            mode: "USUARIO",
            rol: "USUARIO",
            equipoId: v_r.equipoId,
            perfilId: Number(v_r.datos.perfilId) || null,
            roles: [],
            permisos: [],
          });
          v_r.datos.usuarioCreadoId = v_id;
          v_r.estado = "ATENDIDA";
          v_r.invitacion = {
            estado: "SIMULADA_SIN_ENVIO",
            intentadoEn: null,
            enviadoEn: null,
          };
        } else fn_fallar(501, "Acción no simulada.");
        v_r.version++;
        fn_obtenerAuditoria(s, a, "solicitudes", v_r.id, v_partes[2], v_previo, v_r, body, proof);
        return v_r;
      });
    }
    if (v_partes[0] === "files") {
      const v_f = s.files.find((f) => f.id === v_partes[1]);
      if (!v_f) fn_fallar(404, "Documento no encontrado.");
      fn_obtener(s, a, v_f.tipo, v_f.registroId);
      return {
        binary: Buffer.from(v_f.base64, "base64"),
        mime: v_f.mime,
        nombre: v_f.nombre,
      };
    }
    if (v_partes[0] === "records") {
      const v_tipo = v_partes[1],
        v_id = v_partes[2],
        v_sub = v_partes[3],
        v_definicion = DEFINICIONES[v_tipo];
      if (!v_definicion) fn_fallar(404, "Recurso no encontrado.");
      if (v_tipo === "dispositivos" && v_id === "layout")
        return fn_obtenerComando(s, a, req, v_p, body, (proof) => {
          for (const v_pos of body.placements || []) {
            const v_r = fn_obtener(s, a, v_tipo, v_pos.id, "EDITAR");
            fn_verificarVersion(v_r, v_pos);
            const v_previo = fn_clonar(v_r);
            Object.assign(
              v_r.datos,
              v_pos.planoX !== undefined
                ? { planoX: v_pos.planoX, planoY: v_pos.planoY }
                : { x: v_pos.x, y: v_pos.y },
            );
            v_r.version++;
            fn_obtenerAuditoria(s, a, v_tipo, v_r.id, "POSICION", v_previo, v_r, body, proof);
          }
          return {
            items: s.resources.dispositivos.filter((r) => fn_esVisible(a, r)),
          };
        });
      if (v_sub === "history") {
        fn_obtener(s, a, v_tipo, v_id);
        return s.audit.filter((r) => r.tipo === v_tipo && r.registroId === v_id);
      }
      if (v_sub === "files") {
        const v_fila = fn_obtener(s, a, v_tipo, v_id);
        if (req.method === "GET")
          return s.files
            .filter((f) => f.tipo === v_tipo && f.registroId === v_id)
            .map(({ base64: _base64, ...f }) => f);
        return fn_obtenerComando(s, a, req, v_p, body, (proof) => {
          if (!fn_estaPermitido(a, v_tipo, "EDITAR") && !fn_estaPermitido(a, v_tipo, "INSERTAR"))
            fn_fallar(403, "Sin permiso para adjuntar.");
          fn_verificarVersion(v_fila, body);
          if (
            !upload ||
            !["image/jpeg", "image/png", "application/pdf"].includes(
              upload.mime,
            ) ||
            upload.buffer.length > 2 * 1024 * 1024
          )
            fn_fallar(400, "El laboratorio admite PDF/JPEG/PNG de hasta 2 MB.");
          const v_resumen = createHash("sha256")
            .update(upload.buffer)
            .digest("hex");
          if (
            body.data?.hash !== v_resumen ||
            Number(body.data?.bytes) !== upload.buffer.length ||
            body.data?.mime !== upload.mime
          )
            fn_fallar(400, "El contenido no coincide con el documento confirmado.");
          const v_f = {
            id: randomUUID(),
            tipo: v_tipo,
            registroId: v_id,
            nombre: upload.nombre,
            mime: upload.mime,
            bytes: upload.buffer.length,
            fecha: fn_obtenerAhora(),
            creadoEn: fn_obtenerAhora(),
            base64: upload.buffer.toString("base64"),
          };
          s.files.push(v_f);
          fn_obtenerAuditoria(
            s,
            a,
            v_tipo,
            v_id,
            "ADJUNTAR",
            null,
            { nombre: v_f.nombre },
            body,
            proof,
          );
          return { id: v_f.id };
        });
      }
      if (req.method === "GET") {
        if (v_id) {
          const v_r = fn_obtener(s, a, v_tipo, v_id);
          return { ...v_r, labels: fn_obtenerEtiquetas(s, v_r) };
        }
        if (!fn_estaPermitido(a, v_tipo, "LEER")) fn_fallar(403, "Sin permiso para leer.");
        let v_elementos = s.resources[v_tipo].filter((r) => fn_esVisible(a, r));
        const v_termino = (v_consulta.get("q") || "").toLowerCase();
        if (v_termino)
          v_elementos = v_elementos.filter((r) => r.nombre.toLowerCase().includes(v_termino));
        if (v_consulta.get("equipoId"))
          v_elementos = v_elementos.filter((r) => r.equipoId === v_consulta.get("equipoId"));
        // Igual que el API real: filtro opcional por estado del registro.
        if (v_consulta.get("estado"))
          v_elementos = v_elementos.filter((r) => r.estado === v_consulta.get("estado"));
        if (v_tipo === "actividades")
          v_elementos = v_elementos.filter(
            (r) =>
              (!v_consulta.get("desde") || r.datos.fin >= v_consulta.get("desde")) &&
              (!v_consulta.get("hasta") || r.datos.inicio < v_consulta.get("hasta")),
          );
        return fn_obtenerPagina(v_elementos, v_consulta);
      }
      return fn_obtenerComando(s, a, req, v_p, body, (proof) => {
        const v_op =
          req.method === "DELETE" ? "ELIMINAR" : v_id ? "EDITAR" : "INSERTAR";
        if (!fn_estaPermitido(a, v_tipo, v_op))
          fn_fallar(403, "Sin permiso para " + v_op.toLowerCase() + ".");
        let v_r = v_id ? fn_obtener(s, a, v_tipo, v_id, v_op) : null;
        const v_previo = fn_clonar(v_r);
        if (v_r) fn_verificarVersion(v_r, body);
        if (req.method === "DELETE") {
          v_r.eliminadoEn = fn_obtenerAhora();
          v_r.version++;
          fn_obtenerAuditoria(s, a, v_tipo, v_id, "RETIRAR", v_previo, v_r, body, proof);
          return { id: v_id, retirado: true };
        }
        const v_datos = fn_clonar(body.data);
        fn_validar(v_tipo, v_datos, { request: true });
        if (
          !a.admin &&
          (v_datos.equipoId !== a.equipoId ||
            v_datos.visibilidad === "EMPRESA" ||
            ((v_tipo === "actividades" || v_tipo === "solicitudes") && !fn_obtenerGestor(a)))
        )
          fn_fallar(403, "El registro está fuera del alcance de tu perfil.");
        if (v_tipo === "conexiones")
          for (const [v_claveNodo, v_clavePuerto] of [
            ["origenId", "puertoOrigen"],
            ["destinoId", "puertoDestino"],
          ]) {
            const v_dispositivo = fn_obtener(s, a, "dispositivos", v_datos.datos[v_claveNodo]);
            const v_puerto = Number(v_datos.datos[v_clavePuerto]);
            if (v_puerto < 1 || v_puerto > Number(v_dispositivo.datos.puertos))
              fn_fallar(400, "Puerto fuera de rango.");
            if (
              s.resources.conexiones.some(
                (c) =>
                  !c.eliminadoEn &&
                  c.id !== v_id &&
                  [
                    ["origenId", "puertoOrigen"],
                    ["destinoId", "puertoDestino"],
                  ].some(
                    ([n, p]) =>
                      c.datos[n] === v_dispositivo.id && Number(c.datos[p]) === v_puerto,
                  ),
              )
            )
              fn_fallar(409, "Ese puerto ya está ocupado.");
          }
        if (v_tipo === "activos" || v_tipo === "dispositivos") {
          const v_num = v_datos.datos.numeroInventario?.trim().toUpperCase();
          v_datos.datos.numeroInventario = v_num;
          if (
            s.resources[v_tipo].some(
              (r) =>
                !r.eliminadoEn &&
                r.id !== v_id &&
                r.datos.numeroInventario === v_num,
            )
          )
            fn_fallar(409, "El número de inventario ya existe.");
        }
        if (!v_r) {
          v_r = {
            id: randomUUID(),
            usuarioId: a.id,
            creadoEn: fn_obtenerAhora(),
            version: 0,
          };
          s.resources[v_tipo].unshift(v_r);
        }
        Object.assign(v_r, v_datos, {
          id: v_r.id,
          usuarioId:
            v_tipo === "miembros" ? Number(v_datos.datos.usuarioId) : v_r.usuarioId,
          version: v_r.version + 1,
          actualizadoEn: fn_obtenerAhora(),
        });
        v_r.estado ??= v_tipo === "solicitudes" ? "PENDIENTE" : "ACTIVO";
        if (v_tipo === "movimientos-activos") {
          const v_destino = fn_obtener(s, a, "activos", v_r.datos.activoId),
            v_destinoPrevio = fn_clonar(v_destino);
          v_destino.estado = {
            BAJA: "BAJA",
            SALIDA: "FUERA",
            RETORNO: "ACTIVO",
          }[v_r.datos.tipo];
          v_destino.version++;
          fn_obtenerAuditoria(
            s,
            a,
            "activos",
            v_destino.id,
            "MOVIMIENTO",
            v_destinoPrevio,
            v_destino,
            body,
            proof,
          );
        }
        fn_obtenerAuditoria(s, a, v_tipo, v_r.id, v_op, v_previo, v_r, body, proof);
        return v_r;
      });
    }
    // Activos Fijos simulado solo cuando se cargaron los activos de ejemplo.
    if (v_partes[0] === "inventory" && s.assetExample) return ACTIVOS.inventory(s, v_consulta);
    fn_fallar(
      501,
      "Esta operación está fuera del laboratorio. No se consultó un servicio externo.",
    );
  }
  function fn_obtenerGraphql(s, a, req, raw) {
    // Límite de servicios sustituible para recorridos de contratos de módulos.
    // Solo existe en este laboratorio de loopback; no forma parte del Panel.
    const v_personalizado = options.graphql?.({ state: s, actor: a, request: req, ...raw });
    if (v_personalizado !== undefined) return v_personalizado;
    const v_op = getOperationAST(parse(raw.query || ""));
    if (!v_op) fn_fallar(400, "Consulta inválida.");
    const v_campos = v_op.selectionSet.selections;
    if (v_op.operation === "mutation" && v_campos.length !== 1)
      fn_fallar(400, "Una acción por solicitud.");
    const v_salida = {};
    for (const v_campo of v_campos) {
      if (v_campo.kind !== "Field") fn_fallar(501, "Fragmento no simulado.");
      const v_nombreCampo = v_campo.name.value,
        v_argumentos = Object.fromEntries(
          (v_campo.arguments || [])
            .filter((x) => x.name.value !== "files")
            .map((x) => [
              x.name.value,
              valueFromASTUntyped(x.value, raw.variables || {}),
            ]),
        );
      let v_resultado;
      const v_lecturas = {
        usuario: () => fn_obtenerPerfilUsuario(a),
        perfilequipo: () => [
          { id_departamento: "1", nombre: "Equipo ficticio" },
        ],
        ticketCategories: () => [
          {
            id: "1",
            nombre: "Soporte local",
            descripcion: "Solo laboratorio",
            activo: 1,
          },
        ],
        ticketPriorities: () =>
          [1, 2, 3].map((id, i) => ({
            id: String(id),
            nombre: ["Baja", "Normal", "Alta"][i],
            nivel: id,
            color: "#4560ee",
          })),
        ticketStatuses: () =>
          ESTADOS.slice(1).map((nombre, i) => ({
            id: String(i + 1),
            nombre,
            esFinal: i >= 3 ? 1 : 0,
          })),
        ticketTagCatalog: () => ETIQUETAS_TICKET.catalog,
        ticketTags: () => ETIQUETAS_TICKET.labels(s.tickets.find(t=>t.id===Number(v_argumentos.ticketId))||{}),
        ticketAttachments: () => [],
        ticketComments: () =>
          s.comments.filter((r) => r.ticketId === Number(v_argumentos.ticketId)),
        ticketMessages: () =>
          s.messages.filter((r) => r.ticketId === Number(v_argumentos.ticketId)),
        ticketHistory: () =>
          s.ticketHistory.filter((r) => r.ticketId === Number(v_argumentos.ticketId)),
        tickets: () =>
          s.tickets
            .filter((t) => fn_puedeTicket(a, t, s))
            .map((t) => fn_obtenerDtoTicket(s, t)),
        ticket: () => {
          const v_t = s.tickets.find((t) => t.id === Number(v_argumentos.id));
          if (!v_t || !fn_puedeTicket(a, v_t, s)) fn_fallar(404, "Ticket no disponible.");
          return fn_obtenerDtoTicket(s, v_t);
        },
        myActivity: () => [],
        myStats: () => ({
          tickets: {
            ingresados: 0,
            resueltos: 0,
            cerrados: 0,
            asignados: 0,
          },
          vacaciones: { dias_disponibles: 0, dias_usados: 0 },
          zonas_a_cargo: [],
          grafico_mensual: [],
        }),
      };
      if (v_op.operation === "query") {
        if (!Object.hasOwn(v_lecturas, v_nombreCampo))
          fn_fallar(501, "Consulta heredada no simulada: " + v_nombreCampo);
        if (
          [
            "ticketComments",
            "ticketMessages",
            "ticketHistory",
            "ticketAttachments",
            "ticketTags",
          ].includes(v_nombreCampo)
        ) {
          const v_t = s.tickets.find((t) => t.id === Number(v_argumentos.ticketId));
          if (!v_t || !fn_puedeTicket(a, v_t, s)) fn_fallar(404, "Ticket no disponible.");
        }
        v_resultado = v_lecturas[v_nombreCampo]();
      } else {
        const v_cuerpo = {
          requestId: req.headers["x-ticket-request-id"],
          args: v_argumentos,
        };
        v_resultado = fn_obtenerComando(
          s,
          a,
          { headers: req.headers, method: "POST" },
          "/graphql/" + v_nombreCampo,
          v_cuerpo,
          (proof) => {
            const v_entrada = v_argumentos.input || {};
            if (v_nombreCampo === "createTicket") {
              if (!v_entrada.titulo || !v_entrada.descripcion)
                fn_fallar(400, "Completa el ticket.");
              if (
                v_entrada.usuarioAsignadoId &&
                (!a.admin || Number(v_entrada.usuarioAsignadoId) !== a.id)
              )
                fn_fallar(
                  400,
                  "Solo el administrador puede autoasignarse su propio ticket.",
                );
              const v_id = Math.max(0, ...s.tickets.map((t) => t.id)) + 1,
                v_t = {
                  ...v_entrada,
                  id: v_id,
                  codigo: "LAB-" + String(v_id).padStart(4, "0"),
                  usuarioCreadorId: a.id,
                  usuarioAsignadoId: v_entrada.usuarioAsignadoId
                    ? Number(v_entrada.usuarioAsignadoId)
                    : null,
                  estadoId: v_entrada.usuarioAsignadoId ? 2 : 1,
                  version: 1,
                  fechaCreacion: fn_obtenerAhora(),
                  fechaActualizacion: fn_obtenerAhora(),
                };
              s.tickets.unshift(v_t);
              fn_obtenerAuditoria(s, a, "tickets", String(v_id), "CREAR", null, v_t, v_cuerpo, proof);
              return {
                ticket: fn_obtenerDtoTicket(s, v_t),
                adjuntos: [],
                departamentoCreador: {
                  id_departamento: "1",
                  nombre: "Equipo ficticio",
                },
              };
            }
            if (v_nombreCampo === "sendTicketMessage" || v_nombreCampo === "addTicketComment") {
              const v_t = s.tickets.find((t) => t.id === Number(v_entrada.ticketId));
              if (!v_t || !fn_puedeTicket(a, v_t, s)) fn_fallar(404, "Ticket no disponible.");
              const v_fila =
                v_nombreCampo === "sendTicketMessage"
                  ? {
                      ticketId: v_t.id,
                      usuario: a.id,
                      nombre_usuario: a.nombre,
                      fechaEnvio: fn_obtenerAhora(),
                      textoMensaje: v_entrada.textoMensaje,
                      archivos: [],
                    }
                  : {
                      id: randomUUID(),
                      ticketId: v_t.id,
                      usuarioId: a.id,
                      comentario: v_entrada.comentario,
                      esInterno: 0,
                      fecha: fn_obtenerAhora(),
                    };
              s[v_nombreCampo === "sendTicketMessage" ? "messages" : "comments"].push(
                v_fila,
              );
              fn_obtenerAuditoria(
                s,
                a,
                "tickets",
                String(v_t.id),
                v_nombreCampo,
                null,
                v_fila,
                v_cuerpo,
                proof,
              );
              return v_fila;
            }
            fn_fallar(501, "Escritura heredada no simulada: " + v_nombreCampo);
          },
        );
      }
      v_salida[v_campo.alias?.value || v_nombreCampo] = v_resultado;
    }
    return { data: v_salida };
  }
  const v_servidor = http.createServer(async (req, res) => {
    const fn_responder = (value, status = 200) => {
      res.writeHead(status, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
        "X-Tickets-Laboratorio": "datos-ficticios",
      });
      res.end(JSON.stringify(value));
    };
    try {
      const v_url = new URL(req.url, "http://127.0.0.1");
      if (v_url.pathname === "/health")
        return fn_responder({
          laboratorio: true,
          persistencia: "JSON local",
          usuarios: v_estado.data.users.length,
        });
      const v_id = v_sesiones.get(
          (req.headers.authorization || "").replace(/^Bearer\s+/i, ""),
        ),
        v_a = fn_obtenerActor(v_estado.data, typeof options.incident === 'function' && v_url.pathname === '/platform/integrations/panel-errors' && options.incidentToken && req.headers.authorization === 'Bearer '+options.incidentToken ? 1 : v_id);
      const v_inyectado = v_fallos.find(
        (f) => f.restantes > 0 && v_url.pathname.startsWith(f.ruta),
      );
      if (v_inyectado) {
        v_inyectado.restantes--;
        fn_fallar(503, "Fallo simulado para comprobar el reintento.");
      }
      let v_bufer = Buffer.alloc(0);
      for await (const v_chunk of req) {
        v_bufer = Buffer.concat([v_bufer, v_chunk]);
        if (v_bufer.length > 3 * 1024 * 1024)
          fn_fallar(413, "Solicitud demasiado grande para el laboratorio.");
      }
      let v_cuerpo = {},
        v_subida;
      if ((req.headers["content-type"] || "").includes("multipart/form-data")) {
        const v_formulario = await new Request("http://127.0.0.1/", {
          method: "POST",
          headers: req.headers,
          body: v_bufer,
        }).formData();
        if (v_url.pathname === "/graphql") {
          if (
            [...v_formulario.values()].some(
              (value) => typeof value !== "string" && value.size > 0,
            )
          )
            fn_fallar(
              501,
              "Los adjuntos de tickets quedan fuera de este laboratorio; puedes probar documentos desde las fichas técnicas.",
            );
          v_cuerpo = JSON.parse(v_formulario.get("operations") || "{}");
        } else {
          v_cuerpo = JSON.parse(v_formulario.get("command") || "{}");
          const v_f = v_formulario.get("file");
          if (v_f && typeof v_f !== "string")
            v_subida = {
              nombre: v_f.name,
              mime: v_f.type,
              buffer: Buffer.from(await v_f.arrayBuffer()),
            };
        }
      } else if (v_bufer.length) v_cuerpo = JSON.parse(v_bufer.toString("utf8"));
      const fn_ejecutarFuncion = (s) =>
        typeof options.incident === 'function' && ['/platform/integrations/panel-errors','/platform/client-errors'].includes(v_url.pathname) ? options.incident(s,v_cuerpo,v_url.pathname) :
        v_url.pathname === "/graphql"
          ? fn_obtenerGraphql(s, v_a, req, v_cuerpo)
          : fn_despachar(s, v_a, req, v_url, v_cuerpo, v_subida);
      const v_esMutates =
        !["GET", "HEAD"].includes(req.method) &&
        (v_url.pathname !== "/graphql" ||
          getOperationAST(parse(v_cuerpo.query || ""))?.operation === "mutation");
      const v_valor = v_esMutates ? await v_estado.change(fn_ejecutarFuncion) : fn_ejecutarFuncion(v_estado.data);
      if (v_valor?.binary) {
        res.writeHead(200, {
          "Content-Type": v_valor.mime,
          "Cache-Control": "no-store",
          "Content-Disposition":
            "attachment; filename*=UTF-8''" + encodeURIComponent(v_valor.nombre),
          "X-Tickets-Laboratorio": "datos-ficticios",
        });
        return res.end(v_valor.binary);
      }
      return fn_responder(v_valor);
    } catch (e) {
      return fn_responder(
        {
          codigo:
            e.status === 409
              ? "CONFLICTO"
              : e.status === 403
                ? "SIN_PERMISO"
                : "LABORATORIO",
          message: e.status
            ? e.message
            : "No se pudo procesar la solicitud en el laboratorio.",
        },
        e.status || 500,
      );
    }
  });
  return { server: v_servidor, state: v_estado, createSession: fn_crearSesion, failures: v_fallos, sessions: v_sesiones };
}
module.exports = { createLab: fn_crearLab, effective: fn_obtenerEfectivo, actor: fn_obtenerActor, allowed: fn_estaPermitido, validate: fn_validar, hash: fn_obtenerHash };
