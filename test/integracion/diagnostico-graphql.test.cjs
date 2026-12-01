const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const loader = require('./load-ts.cjs');

test('el diagnóstico distingue red, plazo, contrato y respuesta incompleta sin registrar mensajes privados', () => {
  const { fn_obtenerDiagnosticoErrorGraphql } = loader(root)('src/compartido/api/graphql/errorServidor.ts');
  const secret = 'Bearer JWT-PRIVADO SELECT * FROM TABLA_INTERNA';
  const cases = [
    [Object.assign(new TypeError(secret), {cause: {code: 'ENOTFOUND'}}), 'DNS', null, ['ENOTFOUND']],
    [Object.assign(new TypeError(secret), {cause: {code: 'ECONNREFUSED'}}), 'CONEXION', null, ['ECONNREFUSED']],
    [Object.assign(new TypeError(secret), {cause: {code: 'UNABLE_TO_VERIFY_LEAF_SIGNATURE'}}), 'TLS', null, ['UNABLE_TO_VERIFY_LEAF_SIGNATURE']],
    [Object.assign(new Error(secret), {name: 'AbortError'}), 'TIEMPO_AGOTADO', null, []],
    [Object.assign(new TypeError(secret), {cause: {code: 'UND_ERR_CONNECT_TIMEOUT'}}), 'TIEMPO_AGOTADO', null, ['UND_ERR_CONNECT_TIMEOUT']],
    [Object.assign(new Error(secret), {response: {status: 400, errors: [{message: secret, extensions: {code: 'GRAPHQL_VALIDATION_FAILED'}}]}}), 'CONTRATO_GRAPHQL', 400, []],
    [Object.assign(new Error(secret), {response: {status: 502}}), 'HTTP', 502, []],
    [new SyntaxError(secret), 'RESPUESTA_NO_JSON', null, []],
    [new Error('RESPUESTA_INICIO_INCOMPLETA'), 'RESPUESTA_INCOMPLETA', null, []],
  ];
  for (const [error, tipoFallo, httpOrigen, codigosTransporte] of cases) {
    const result = fn_obtenerDiagnosticoErrorGraphql(error);
    assert.equal(result.tipoFallo, tipoFallo);
    assert.equal(result.httpOrigen, httpOrigen);
    assert.deepEqual(result.codigosTransporte, codigosTransporte);
    assert(!JSON.stringify(result).includes(secret));
  }
  const untrusted = Object.assign(new Error(secret), {code: secret, cause: {code: secret},
    response: {status: secret, errors: [{message: 'ORA-01031 '+secret, extensions: {code: secret}}]}});
  assert.deepEqual(fn_obtenerDiagnosticoErrorGraphql(untrusted), {tipoFallo:'ORACLE',httpOrigen:null,
    codigosGraphql:[],codigosTransporte:[],codigosOracle:['ORA-01031']});
});
