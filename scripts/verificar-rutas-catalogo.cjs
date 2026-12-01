const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const ts=require('typescript');
const RAIZ=path.resolve(__dirname,'..');
const fn_cargar=require('../test/integracion/load-ts.cjs')(RAIZ);
// El catálogo que ve la persona: sin módulos retirados o trasladados (publicAppsCatalog).
const {fn_obtenerCatalogoAppsPublico,fn_obtenerDestinoAplicacionHeredado}=fn_cargar('src/compartido/configuracion/catalogoApps.ts');
const CATALOGO=fn_obtenerCatalogoAppsPublico(fn_cargar('src/compartido/api/graphql/aplicaciones/catalogoApps.ficticio.ts').CATALOGO_FICTICIO_APPS);
const FUENTE=ts.createSourceFile('registroApp.ts',fs.readFileSync(path.join(RAIZ,'src/compartido/configuracion/registroApp.ts'),'utf8'),ts.ScriptTarget.Latest,true);
let v_modulos=[];
function fn_visitar(node){if(ts.isVariableDeclaration(node)&&node.name.getText(FUENTE)==='REGISTRO_APP'&&ts.isObjectLiteralExpression(node.initializer)){v_modulos=node.initializer.properties.filter(ts.isPropertyAssignment).map(p=>p.name.text);}ts.forEachChild(node,fn_visitar);}
fn_visitar(FUENTE);assert.ok(v_modulos.length>0);
const RUTAS=[];
for(const[v_idApp,v_app]of Object.entries(CATALOGO))for(const[v_idSeccion,v_seccion]of Object.entries(v_app.sections))for(const v_modulo of v_seccion.modules){assert.ok(v_modulos.includes(v_modulo.id),'Módulo sin vista registrada: '+v_modulo.id);RUTAS.push({module:v_modulo.id,title:v_modulo.title,path:`/home/${v_idApp}/${v_idSeccion}/${v_modulo.id}`});}
// Módulos de la plataforma que solo publica el catálogo del API (api-tickets: platform.modules.ts);
// el catálogo de ejemplo es el respaldo del laboratorio y no los incluye.
const SOLO_CATALOGO_API=['rh-boletas','worker-notificaciones','pmt-avisame','cct-consultas','cct-cepos','cct-reportes'];
for(const v_id of v_modulos)assert.ok(RUTAS.some(r=>r.module===v_id)||fn_obtenerDestinoAplicacionHeredado('/home/a/s/'+v_id)||SOLO_CATALOGO_API.includes(v_id),'Vista registrada sin ruta en el catálogo: '+v_id);
const {CONFIGURACION_PAGINAS,PLANTILLAS_ROL}=fn_cargar('src/compartido/configuracion/navegacion.ts');
for(const v_ids of Object.values(PLANTILLAS_ROL))for(const v_id of v_ids){const v_ruta=CONFIGURACION_PAGINAS[v_id];assert.ok(v_ruta,'Metadata faltante: '+v_id);const v_pagina=path.join(RAIZ,'src/app/(dashboard)',v_ruta.path.slice(1),'page.tsx');assert.ok(fs.existsSync(v_pagina),'Enlace de menú sin página: '+v_ruta.path);}
const {SECCIONES_PLATAFORMA}=fn_cargar('src/compartido/plataforma/navegacion.ts');assert.equal(new Set(SECCIONES_PLATAFORMA.map(s=>s.id)).size,SECCIONES_PLATAFORMA.length);for(const _v_seccion of SECCIONES_PLATAFORMA)assert.ok(fs.existsSync(path.join(RAIZ,'src/app/(dashboard)/espacio/[section]/page.tsx')));
const RESULTADO={seccionesPlataforma:SECCIONES_PLATAFORMA.map(s=>s.id),modules:v_modulos.length,moduleRoutes:RUTAS,roleMenus:Object.fromEntries(Object.entries(PLANTILLAS_ROL).map(([role,ids])=>[role,ids.map(id=>CONFIGURACION_PAGINAS[id].path)])),catalogStatus:'API_AUTORIZADO_CON_FLAG; MANIFIESTO_ESTATICO_SOLO_LEGADO'};
if(process.argv.includes('--json'))process.stdout.write(JSON.stringify(RESULTADO,null,2));else console.log(`COBERTURA_RUTAS_OK; modulos=${v_modulos.length}; rutas=${RUTAS.length}; roles=${Object.keys(PLANTILLAS_ROL).length}`);
