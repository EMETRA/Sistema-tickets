const test = require('node:test'), assert = require('node:assert/strict'), path = require('node:path');
const load = require('./load-ts.cjs')(path.resolve(__dirname, '../..'));
const {
    fn_obtenerConsultaAgentesAppRem,
    fn_obtenerConsultaEventosAppRem,
    fn_obtenerRutaEventoAppRem,
    fn_formatearJsonAppRem,
    fn_obtenerEtiquetaResultadoAppRem,
    AGENTES_APPREM_VACIOS,
    EVENTOS_APPREM_VACIOS,
} = load('src/features/apprem/servicios/soporteAppRem.ts');

test('agentes: busca por chapa con página y omite filtros vacíos', () => {
    const url = new URL(fn_obtenerConsultaAgentesAppRem({ ...AGENTES_APPREM_VACIOS, q: ' 4321 ', conFallos: 'S' }, 50), 'http://localhost');
    assert.equal(url.pathname, '/apprem-soporte/agentes');
    assert.equal(url.searchParams.get('q'), '4321');
    assert.equal(url.searchParams.get('conFallos'), 'S');
    assert.equal(url.searchParams.get('offset'), '50');
    assert.equal(url.searchParams.has('desde'), false);
});

test('eventos: codifica agente, resultado, texto y el identificador que muestra la app', () => {
    const url = new URL(
        fn_obtenerConsultaEventosAppRem({
            ...EVENTOS_APPREM_VACIOS,
            agente: '4321',
            resultado: 'ERROR',
            texto: 'P 123ABC',
            solicitud: 'b06f32ff-c167-4575-ad76-d5b5400ae908',
            desde: '2026-12-01',
            hasta: '2026-12-30',
        }),
        'http://localhost',
    );
    assert.equal(url.pathname, '/apprem-soporte/eventos');
    assert.equal(url.searchParams.get('texto'), 'P 123ABC');
    assert.equal(url.searchParams.get('solicitud'), 'b06f32ff-c167-4575-ad76-d5b5400ae908');
});

test('rechaza filtros inválidos antes de consultar', () => {
    for (const filtros of [
        { agente: "1' OR 1=1" },
        { operacion: 'pay ment' },
        { solicitud: 'a b' },
        { texto: 'ab' },
        { desde: '2026-02-30' },
        { desde: '2026-12-31', hasta: '2026-12-01' },
    ])
        assert.throws(() => fn_obtenerConsultaEventosAppRem({ ...EVENTOS_APPREM_VACIOS, ...filtros }));
    assert.throws(() => fn_obtenerConsultaAgentesAppRem({ ...AGENTES_APPREM_VACIOS, q: 'x'.repeat(51) }));
    assert.throws(() => fn_obtenerRutaEventoAppRem('1/../2'));
    assert.equal(fn_obtenerRutaEventoAppRem('10'), '/apprem-soporte/eventos/10');
});

test('muestra el JSON legible y las etiquetas del resultado', () => {
    assert.equal(fn_formatearJsonAppRem({ a: 1 }), '{\n  "a": 1\n}');
    assert.equal(fn_formatearJsonAppRem(null), '');
    assert.equal(fn_formatearJsonAppRem('texto'), 'texto');
    assert.equal(fn_obtenerEtiquetaResultadoAppRem('RECHAZO'), 'Rechazado');
});
