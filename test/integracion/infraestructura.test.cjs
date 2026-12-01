const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { fn_registrarMensaje, fn_coincideContenedor, fn_necesitaAtencion, fn_obtenerEtiquetaSalud, fn_obtenerPorcentajeUso } = require('./load-ts.cjs')(path.resolve(__dirname, '../..'))('src/features/infraestructura/servicios/monitoring.ts');
const row = { nombre: 'portal-worker', imagen: 'worker:qa', version: 'abc123', estado: 'running', salud: null };
test('ejecución no implica salud y los filtros usan estado, comprobación y búsqueda', () => {
  assert.equal(fn_necesitaAtencion(row), false);
  assert.equal(fn_obtenerEtiquetaSalud(row.salud), 'Sin comprobación');
  assert.equal(fn_coincideContenedor(row, 'WORKER', 'running'), true);
  assert.equal(fn_coincideContenedor(row, 'otro', 'running'), false);
  assert.equal(fn_coincideContenedor({ ...row, salud: 'unhealthy' }, '', 'atencion'), true);
  assert.equal(fn_coincideContenedor({ ...row, estado: 'restarting' }, '', 'atencion'), true);
  assert.equal(fn_coincideContenedor({ ...row, estado: 'exited' }, '', 'detenidos'), true);
  assert.equal(fn_obtenerPorcentajeUso(undefined, 100), null);
  assert.equal(fn_obtenerPorcentajeUso(0, 100), 0);
});
test('los extractos vacíos distinguen configuración, inactividad, fallo y observador anterior', () => {
  assert.match(fn_registrarMensaje({ ...row, logsEstado: 'NO_HABILITADO' }), /no está habilitada/);
  assert.match(fn_registrarMensaje({ ...row, logsEstado: 'SIN_LINEAS' }), /no hubo líneas/);
  assert.match(fn_registrarMensaje({ ...row, logsEstado: 'ERROR_LECTURA' }), /no pudo leer/);
  assert.match(fn_registrarMensaje({ ...row, logsEstado: 'LIMITE_ALCANZADO' }), /límite/);
  assert.match(fn_registrarMensaje(row), /observador es anterior/);
  assert.equal(fn_registrarMensaje({ ...row, logs: 'trabajo completo' }), '');
});
