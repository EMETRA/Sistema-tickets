const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const load = require('./load-ts.cjs')(root);
const {fn_obtenerPresentacionEspacio, fn_obtenerNavegacionVistaEspacio, VISTAS_ESPACIO} = load('src/compartido/plataforma/presentation.ts');
const {fn_obtenerEntornoPlataforma, fn_asignarEntornoPlataforma} = load('src/compartido/plataforma/runtime.ts');
const groups = ['accesos', 'auditoria', 'inventario', 'red', 'sistemas', 'infraestructura', 'solicitudes', 'organizacion'];
const source = () => ({enabled:true,actor:{id:1,nombre:'Cuenta de prueba',admin:true,mode:'ADMINISTRADOR'},
 capabilities:{assign:true,attend:true,audit:true,logs:true,teamMetrics:true,corporateAccess:true},
 definitions:Object.fromEntries(groups.map(group=>[group,{group,actions:{LEER:true,EDITAR:true}}])),
 teams:[{id:'team',nombre:'Equipo autorizado'}],memberships:[],timezone:'America/Guatemala'});

test('las seis vistas cambian la presentación conservando el bootstrap y el runtime de permisos',()=>{
 const original=source(),before=JSON.stringify(original);fn_asignarEntornoPlataforma(original);
 for(const view of VISTAS_ESPACIO){
  const projected=fn_obtenerPresentacionEspacio(original,view.id);
  assert.equal(projected.actor.id,1);assert.equal(projected.actor.mode,view.id);assert.equal(projected.actor.admin,false);
  assert.equal(projected.teams,original.teams);assert.equal(projected.memberships,original.memberships);
  assert.equal(projected.capabilities.audit,false);assert.equal(projected.capabilities.corporateAccess,false);
  const paths=Object.values(fn_obtenerNavegacionVistaEspacio(original,view.id)).flat().map(item=>item.path);
  assert.ok(!paths.includes('/espacio/accesos'));assert.ok(!paths.includes('/espacio/auditoria'));
  assert.equal(fn_obtenerEntornoPlataforma(),original);assert.equal(JSON.stringify(original),before);
 }
 assert.equal(fn_obtenerPresentacionEspacio(original,'ACTUAL'),original);
 assert.equal(fn_obtenerPresentacionEspacio(original,'ADMINISTRADOR'),original);
});
test('un nombre USER_ADMIN sin administración efectiva no habilita la presentación',()=>{
 const ordinary={...source(),actor:{id:1,nombre:'USER_ADMIN',admin:false,mode:'USUARIO'}};
 for(const selection of ['TECNICO','DEVOPS','ADMINISTRADOR','ACTUAL','otro'])
  assert.equal(fn_obtenerPresentacionEspacio(ordinary,selection),ordinary);
});
test('cada vista ofrece su navegación y capacidades sin inventar autorizaciones',()=>{
 const original=source();
 const personal=fn_obtenerPresentacionEspacio(original,'USUARIO');
 assert.equal(personal.capabilities.assign,false);assert.equal(personal.capabilities.attend,false);
 assert.equal(personal.capabilities.teamMetrics,false);assert.deepEqual(Object.keys(personal.definitions),['solicitudes']);
 const paths=mode=>Object.values(fn_obtenerNavegacionVistaEspacio(original,mode)).flat().map(item=>item.path);
 assert.ok(!paths('USUARIO').includes('/espacio/asignacion'));
 assert.ok(paths('TECNICO').includes('/espacio/red'));
 assert.ok(!paths('TECNICO').includes('/espacio/infraestructura'));
 assert.ok(paths('DEVOPS').includes('/espacio/infraestructura'));
 assert.ok(paths('JEFATURA').includes('/espacio/organizacion'));
 assert.ok(fn_obtenerPresentacionEspacio(original,'ASIGNACION').capabilities.assign);
 const limited={...original,capabilities:{...original.capabilities,attend:false,logs:false}};
 assert.equal(fn_obtenerPresentacionEspacio(limited,'DEVOPS').capabilities.attend,false);
 assert.equal(fn_obtenerPresentacionEspacio(limited,'DEVOPS').capabilities.logs,false);
});
