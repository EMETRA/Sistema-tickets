const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const load = require('./load-ts.cjs')(root);
const { fn_obtenerNavegacionInicio, fn_obtenerSeccionesPlataforma } = load('src/compartido/plataforma/navegacion.ts');
const { useDialogoCrearTicket } = load('src/compartido/estado/useDialogoCrearTicket.ts');
const { VALORES_SOLICITUD_ACCESO } = load('src/compartido/configuracion/solicitudAcceso.ts');

const datos = (actor, capabilities = {}) => ({
  actor: { id: 7, nombre: 'Cuenta de prueba', ...actor },
  capabilities: { assign: false, attend: false, audit: false, logs: false, teamMetrics: false, ...capabilities },
  definitions: { solicitudes: { group: 'accesos' } },
  teams: [],
  memberships: [],
});
const rutas = (d) => Object.values(fn_obtenerNavegacionInicio(d)).flat().map((item) => item.path);

test('el usuario básico ve una sola bandeja (Mis tickets) y no las solicitudes de acceso', () => {
  const v_rutas = rutas(datos({ admin: false, mode: 'USUARIO' }));
  assert.ok(v_rutas.includes('/mis-tickets'));
  assert.ok(!v_rutas.includes('/espacio/asignacion'));
  assert.ok(!v_rutas.includes('/espacio/solicitudes'));
});

test('quien atiende o asigna conserva su bandeja; solo administración ve las solicitudes de acceso', () => {
  const v_secciones = (d) => fn_obtenerSeccionesPlataforma(d).map((s) => s.id);
  assert.ok(v_secciones(datos({ admin: false, mode: 'TECNICO' }, { attend: true })).includes('asignacion'));
  assert.ok(v_secciones(datos({ admin: false, mode: 'ASIGNACION' }, { assign: true })).includes('asignacion'));
  assert.ok(!v_secciones(datos({ admin: false, mode: 'JEFATURA' })).includes('solicitudes'));
  const v_admin = v_secciones(datos({ admin: true, mode: 'ADMINISTRADOR' }, { assign: true }));
  assert.ok(v_admin.includes('asignacion') && v_admin.includes('solicitudes'));
});

test('pedir acceso abre el ticket con asunto, área y descripción; el botón normal lo abre vacío', () => {
  const v_estado = () => useDialogoCrearTicket.getState();
  v_estado().showWithValues(VALORES_SOLICITUD_ACCESO);
  assert.equal(v_estado().open, true);
  assert.deepEqual(v_estado().initialValues, VALORES_SOLICITUD_ACCESO);
  const v_apertura = v_estado().openedVersion;
  v_estado().hide();
  // Como onClick, `show` recibe el evento del clic: no debe tomarlo como valores iniciales.
  v_estado().show({ type: 'click' });
  assert.equal(v_estado().initialValues, null);
  assert.ok(v_estado().openedVersion > v_apertura);
});

test('la solicitud de acceso va al área «Desarrollador» y guía los datos necesarios', () => {
  const v_fuente = fs.readFileSync(path.join(root, 'src/features/tickets/pantallas/CreacionTickets/useEnviarTicket.ts'), 'utf8');
  const v_area = v_fuente.match(/\{\s*label:\s*"Desarrollador",\s*value:\s*"(\d+)"\s*\}/);
  assert.ok(v_area, 'DEPARTAMENTOS_TICKET debe conservar el área Desarrollador');
  assert.equal(VALORES_SOLICITUD_ACCESO.departmentId, v_area[1]);
  assert.ok(VALORES_SOLICITUD_ACCESO.subject.length <= 150);
  for (const v_dato of ['Aplicación:', 'Módulos o funciones', 'Para qué lo necesito'])
    assert.ok(VALORES_SOLICITUD_ACCESO.description.includes(v_dato));
});
