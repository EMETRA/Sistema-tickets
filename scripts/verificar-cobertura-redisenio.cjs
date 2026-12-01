const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const ts=require('typescript');
const root=path.resolve(__dirname,'..');
const load=require('../test/integracion/load-ts.cjs')(root);
// El catálogo que ve la persona: sin módulos retirados o trasladados (publicAppsCatalog).
const {fn_obtenerCatalogoAppsPublico,fn_obtenerDestinoAplicacionHeredado}=load('src/compartido/configuracion/catalogoApps.ts');
const catalog=fn_obtenerCatalogoAppsPublico(load('src/compartido/api/graphql/aplicaciones/catalogoApps.ficticio.ts').CATALOGO_FICTICIO_APPS);
const source=ts.createSourceFile('registroApp.ts',fs.readFileSync(path.join(root,'src/compartido/configuracion/registroApp.ts'),'utf8'),ts.ScriptTarget.Latest,true);
let modules=[];
function visit(node){if(ts.isVariableDeclaration(node)&&node.name.getText(source)==='REGISTRO_APP'&&ts.isObjectLiteralExpression(node.initializer)){modules=node.initializer.properties.filter(ts.isPropertyAssignment).map(p=>p.name.text);}ts.forEachChild(node,visit);}
visit(source);assert.ok(modules.length>0);
const routes=[];
for(const[appId,app]of Object.entries(catalog))for(const[sectionId,section]of Object.entries(app.sections))for(const module of section.modules){assert.ok(modules.includes(module.id),'Módulo sin vista registrada: '+module.id);routes.push({module:module.id,title:module.title,path:`/home/${appId}/${sectionId}/${module.id}`});}
// Módulos de la plataforma que solo publica el catálogo del API (api-tickets: platform.modules.ts);
// el catálogo de ejemplo es el respaldo del laboratorio y no los incluye.
const SOLO_CATALOGO_API=['rh-boletas','worker-notificaciones','pmt-avisame','cct-consultas','cct-cepos','cct-reportes'];
for(const id of modules)assert.ok(routes.some(r=>r.module===id)||fn_obtenerDestinoAplicacionHeredado('/home/a/s/'+id)||SOLO_CATALOGO_API.includes(id),'Vista registrada sin ruta en el catálogo: '+id);
const {CONFIGURACION_PAGINAS,PLANTILLAS_ROL}=load('src/compartido/configuracion/navegacion.ts');
for(const ids of Object.values(PLANTILLAS_ROL))for(const id of ids){const route=CONFIGURACION_PAGINAS[id];assert.ok(route,'Metadata faltante: '+id);const page=path.join(root,'src/app/(dashboard)',route.path.slice(1),'page.tsx');assert.ok(fs.existsSync(page),'Enlace de menú sin página: '+route.path);}
const {SECCIONES_PLATAFORMA}=load('src/compartido/plataforma/navegacion.ts');assert.equal(new Set(SECCIONES_PLATAFORMA.map(s=>s.id)).size,SECCIONES_PLATAFORMA.length);for(const _s of SECCIONES_PLATAFORMA)assert.ok(fs.existsSync(path.join(root,'src/app/(dashboard)/espacio/[section]/page.tsx')));
const result={fn_obtenerSeccionesPlataforma:SECCIONES_PLATAFORMA.map(s=>s.id),modules:modules.length,moduleRoutes:routes,roleMenus:Object.fromEntries(Object.entries(PLANTILLAS_ROL).map(([role,ids])=>[role,ids.map(id=>CONFIGURACION_PAGINAS[id].path)])),catalogStatus:'API_AUTORIZADO_CON_FLAG; MANIFIESTO_ESTATICO_SOLO_LEGADO'};
if(process.argv.includes('--json'))process.stdout.write(JSON.stringify(result,null,2));else console.log(`COBERTURA_RUTAS_OK; modulos=${modules.length}; rutas=${routes.length}; roles=${Object.keys(PLANTILLAS_ROL).length}`);
