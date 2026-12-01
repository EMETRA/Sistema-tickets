const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
const load=require('./load-ts.cjs')(path.resolve(__dirname,'../..'));
const {EsquemaJUZ01}=load('src/features/juzgado/pantallas/JUZ01/JUZ01.esquema.ts');
test('la búsqueda admite boleta, placa y prefijos de caso sin comodines',()=>{
 for(const code of ['', 'a ', 'abcde%', "abc'",'a'.repeat(37)])assert.equal(EsquemaJUZ01.safeParse({caseNumber:code}).success,false,code);
 for(const code of ['40','V-40','P-486KFV','123','c50','c503be','ABC123','ab_cd-','c503bec0-eff3-4466-b50e-96bbcecf6dd2'])assert.equal(EsquemaJUZ01.safeParse({caseNumber:code}).success,true,code);
 assert.deepEqual(EsquemaJUZ01.parse({caseNumber:' c503bec0-eff3-4466-b50e-96bbcecf6dd2 '}),{caseNumber:'c503bec0-eff3-4466-b50e-96bbcecf6dd2'});
});
