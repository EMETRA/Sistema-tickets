const test=require('node:test');const assert=require('node:assert/strict');const path=require('node:path');const loader=require('./load-ts.cjs');
const root=path.resolve(__dirname,'../..');
const {PRESENTACION_RECURSO,fn_obtenerValorRecurso}=loader(root)('src/compartido/plataforma/resources.ts');
const {fn_obtenerNavegacionInicio}=loader(root)('src/compartido/plataforma/navigation.ts');
test('cada sección usa nombres de personas, bienes y red sin ambigüedad',()=>{
 const d={actor:{admin:false,mode:'TECNICO'},capabilities:{teamMetrics:false},definitions:{activos:{group:'inventario'},dispositivos:{group:'red'},equipos:{group:'organizacion'}},teams:[],memberships:[]};
 const menu=fn_obtenerNavegacionInicio(d),all=[...menu.primary,...menu.secondary];assert.equal(all.find(x=>x.path==='/espacio/inventario').label,'Activos y mantenimiento');assert.equal(all.find(x=>x.path==='/espacio/red').label,'Red y cableado');assert.equal(all.find(x=>x.path==='/espacio/organizacion').label,'Personal y equipos');
 assert.equal(PRESENTACION_RECURSO.dispositivos.columns.some(c=>c.key==='puertos'),true);assert.equal(PRESENTACION_RECURSO.conexiones.columns.some(c=>c.key==='puertoDestino'),true);
});
test('las tablas muestran nombres autorizados y evitan usar UUID como datos del usuario',()=>{
 const row={equipoId:'team',datos:{instalacionId:'7d398874-017b-4136-8836-b9e33ba3d414',puertos:0,informatica:false},labels:{}};
 assert.equal(fn_obtenerValorRecurso(row,'instalacionId',[]),'Consultar detalle');row.labels.instalacionId='Ubicación de prueba';assert.equal(fn_obtenerValorRecurso(row,'instalacionId',[]),'Ubicación de prueba');assert.equal(fn_obtenerValorRecurso(row,'puertos',[]),'0');assert.equal(fn_obtenerValorRecurso(row,'informatica',[]),'No');assert.equal(fn_obtenerValorRecurso(row,'equipoId',[{id:'team',nombre:'Equipo de personas'}]),'Equipo de personas');
});
