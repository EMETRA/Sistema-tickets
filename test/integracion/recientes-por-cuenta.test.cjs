const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');

// Navegador mínimo: almacenamiento local y eventos de ventana.
const v_almacen = new Map();
global.localStorage = {
  getItem: (k) => (v_almacen.has(k) ? v_almacen.get(k) : null),
  setItem: (k, v) => v_almacen.set(k, String(v)),
  removeItem: (k) => v_almacen.delete(k),
};
global.window = { dispatchEvent() {}, addEventListener() {}, removeEventListener() {} };

let v_idUsuario = null;
const v_sesion = Object.assign((selector) => selector({ userId: v_idUsuario }), {
  getState: () => ({ getUserId: () => v_idUsuario }),
});
const load = require('./load-ts.cjs')(root, {
  '@/compartido/estado/useAlmacenAutenticacion': { useAlmacenAutenticacion: v_sesion },
});
const r = load('src/compartido/plataforma/recientes.ts');

const MODULO = { path: '/home/financiero/caja/arqueo', title: 'Arqueo', area: 'Financiero › Caja' };
const CATALOGO = { financiero: { sections: { caja: { modules: [{ id: 'arqueo' }] } } } };

test('cada cuenta ve solo los módulos que ella abrió en este navegador', () => {
  v_almacen.clear();
  v_idUsuario = 1;
  r.fn_recordarModulo(MODULO);
  assert.deepEqual(r.fn_leerRecientes().map((x) => x.path), [MODULO.path]);
  v_idUsuario = 2;
  assert.deepEqual(r.fn_leerRecientes(), []);
  v_idUsuario = null;
  r.fn_recordarModulo(MODULO);
  assert.deepEqual(r.fn_leerRecientes(), []);
  assert.ok(!v_almacen.has('panel-recientes:null'));
});

test('la lista anterior, compartida por todas las cuentas, se descarta', () => {
  v_almacen.clear();
  v_almacen.set('panel-recientes', JSON.stringify([{ ...MODULO, at: 1 }]));
  v_idUsuario = 2;
  assert.deepEqual(r.fn_leerRecientes(), []);
  assert.ok(!v_almacen.has('panel-recientes'));
});

test('solo se ofrecen recientes que siguen en el catálogo de la cuenta', () => {
  const v_recientes = [
    { ...MODULO, at: 2 },
    { path: '/home/juzgado/boletas/reimpresion', title: 'Reimpresión', area: 'Juzgado', at: 1 },
  ];
  assert.deepEqual(r.fn_filtrarRecientesDelCatalogo(v_recientes, CATALOGO).map((x) => x.path), [MODULO.path]);
  assert.deepEqual(r.fn_filtrarRecientesDelCatalogo(v_recientes, null), []);
  assert.deepEqual(r.fn_filtrarRecientesDelCatalogo(v_recientes, {}), []);
});
