// Contratos ficticios del laboratorio local; sin Oracle ni cambios institucionales.
const CATALOGO=[['Mantenimiento','#4763E4'],['Reporte','#137F81'],['Formulario','#7955C4'],['Instalación','#1D7FBB'],['Limpieza','#19856C'],['Diagnóstico','#A86B17']].map(([nombre,color],i)=>({id:String(i+1),nombre,color}));
const fn_obtenerEtiquetas=t=>CATALOGO.filter(tag=>(t.tagIds||[]).includes(Number(tag.id)));
const fn_puedeEditar=(a,t)=>Boolean(t.usuarioAsignadoId && [2,3].includes(t.estadoId) && (a.admin || (t.usuarioAsignadoId===a.id && a.permissions.has('TICKETS_ATENDER'))));
function fn_reportar(s,a,q){
 if(!a.admin)throw Object.assign(Error('Administración requerida.'),{status:403});
 const v_desde=q.get('desde'),v_hasta=q.get('hasta'),v_usuario=q.get('tecnicoId'),v_etiqueta=q.get('etiqueta'),v_desplazamiento=Number(q.get('offset')||0);
 if(!Number.isFinite(Date.parse(v_desde))||!Number.isFinite(Date.parse(v_hasta))||+new Date(v_hasta)<=+new Date(v_desde)||+new Date(v_hasta)-+new Date(v_desde)>366*86400000||!Number.isInteger(v_desplazamiento)||v_desplazamiento<0)throw Object.assign(Error('Periodo o página inválidos.'),{status:400});
 const v_fuente=s.tickets.filter(t=>t.estadoId===5 && t.fechaCierre && +new Date(t.fechaCierre)>=+new Date(v_desde) && +new Date(t.fechaCierre)<+new Date(v_hasta)).map(t=>{
  const v_ajuste=t.clasificacionCierre,v_id=v_ajuste?.usuarioAsignadoId||null;
  return {id:t.id,codigo:t.codigo,titulo:t.titulo,resueltoEn:t.fechaCierre,tecnicoId:v_id,tecnico:s.users.find(u=>u.id===v_id)?.nombre||'Sin responsable registrado',etiquetas:v_ajuste?.clasificacionVersion===1?(v_ajuste.etiquetas.length?v_ajuste.etiquetas.map(x=>({id:String(x.id),nombre:x.nombre})):[{id:'sin-etiquetas',nombre:'Sin etiquetas'}]):[{id:'sin-historico',nombre:'Sin clasificación histórica'}]};
 });
 const v_seleccionado=v_fuente.filter(t=>(!v_usuario||String(t.tecnicoId)===v_usuario)&&(!v_etiqueta||t.etiquetas.some(item=>item.id===v_etiqueta)));
 const v_agrupado=new Map();
 for(const v_ticket of v_seleccionado)for(const v_elemento of v_ticket.etiquetas.filter(item=>!v_etiqueta||item.id===v_etiqueta)){
  const v_clave=JSON.stringify([v_ticket.tecnicoId,v_elemento.id,v_elemento.nombre]);
  if(!v_agrupado.has(v_clave))v_agrupado.set(v_clave,{tecnicoId:v_ticket.tecnicoId,tecnico:v_ticket.tecnico,etiquetaId:v_elemento.id,etiqueta:v_elemento.nombre,ids:new Set()});
  v_agrupado.get(v_clave).ids.add(v_ticket.id);
 }
 const v_usuarios=new Map(v_fuente.filter(t=>t.tecnicoId).map(t=>[t.tecnicoId,t.tecnico]));
 const v_opciones=new Map(CATALOGO.map(t=>[t.id,t.nombre]));v_opciones.set('sin-historico','Sin clasificación histórica');v_opciones.set('sin-etiquetas','Sin etiquetas');
 return {desde:v_desde,hasta:v_hasta,tecnicoId:v_usuario?Number(v_usuario):null,etiqueta:v_etiqueta,criterio:'RESUELTOS_POR_FECHA_CIERRE',resumen:{tickets:new Set(v_seleccionado.map(t=>t.id)).size,tecnicos:new Set(v_seleccionado.filter(t=>t.tecnicoId).map(t=>t.tecnicoId)).size,sinClasificacionHistorica:v_seleccionado.filter(t=>t.etiquetas.some(item=>item.id==='sin-historico')).length},grupos:[...v_agrupado.values()].map(({ids,...row})=>({...row,tickets:ids.size})).sort((a,b)=>a.tecnico.localeCompare(b.tecnico)||a.etiqueta.localeCompare(b.etiqueta)),opciones:{tecnicos:Array.from(v_usuarios,([id,nombre])=>({id,nombre})),etiquetas:Array.from(v_opciones,([id,nombre])=>({id,nombre}))},items:v_seleccionado.sort((a,b)=>b.resueltoEn.localeCompare(a.resueltoEn)||b.id-a.id).slice(v_desplazamiento,v_desplazamiento+50).map(t=>({...t,etiquetas:t.etiquetas.map(x=>x.nombre).join(', ')})),total:v_seleccionado.length,offset: v_desplazamiento,limit:50};
}
module.exports={catalog: CATALOGO,labels: fn_obtenerEtiquetas,canEdit: fn_puedeEditar,report: fn_reportar};
