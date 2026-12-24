const vm = require('node:vm');
const fs = require('node:fs');
const navLinks = [
 ['rrhh-empleados','Trabajadores','M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M16 3a4 4 0 0 1 0 8m6 10v-2a4 4 0 0 0-3-4M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8'],
 ['rrhh-remuneraciones','Remuneraciones','M3 5h18v14H3zM3 9h18m-5 5h2'],
 ['rrhh-nomina','Pagos','M3 5h18v14H3zM3 9h18m-5 5h2'],
 ['rrhh-asistencia','Asistencia','M12 6v6l4 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18'],
 ['rrhh-vacaciones','Vacaciones y permisos','M3 6h18v15H3zM7 3v6m10-6v6M3 11h18m-12 5 2 2 4-4'],
 ['rrhh-beneficios','Beneficios y liquidaciones','M6 3h12v18H6zM9 8h6m-6 4h6m-6 4h4'],
 ['rrhh-adelantos','Adelantos y préstamos','M3 12h18m-6-6 6 6-6 6M3 5h6M3 19h6'],
 ['rrhh-ajustes','Configuración','M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2']
];
function icon(d){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'}
function navButton(k,t,d){return '<button class="navdirect" type="button" data-view="'+k+'" title="'+t+'"><span class="navico">'+icon(d)+'</span><span class="navlabel">'+t+'</span></button>'}
// Reuse the original worker form and save validations inside the shared dialog.
function patchWorkerModal(h){
 const start=h.indexOf('function newEmployee(){'),end=h.indexOf('function employeeDetail(',start);
 if(start<0||end<0)throw Error('Personal: formulario de trabajador ausente');
 let block=h.slice(start,end);
 const formStart=block.indexOf('function employeeForm(){'),saveStart=block.indexOf('function saveEmployee(){');
 const bodyStart=block.indexOf('app.innerHTML=`<form',formStart);
 const footerStart=block.indexOf('<div id="error" class="error"></div><div class="formfoot">',bodyStart);
 if(formStart<0||saveStart<0||bodyStart<0||footerStart<0||footerStart>saveStart)throw Error('Personal: estructura de formulario inesperada');
 // Keep the original person/contract fields; remuneration is now configured independently.
 const regimeSelect="sel('Régimen laboral','regime',['General','Microempresa (REMYPE)','Pequeña empresa (REMYPE)','Otro / por verificar'],'General','w4')";
 const rawBody=block.slice(bodyStart+'app.innerHTML='.length,footerStart)+'</form>`';
 if(!rawBody.includes(regimeSelect))throw Error('Personal: régimen inicial no encontrado');
 const salaryAt=rawBody.indexOf("+card('Remuneración inicial'");
 const editAt=rawBody.indexOf(':`<section class="card"><div class="head"><h2>Contrato y remuneración',salaryAt);
 const editEnd=rawBody.indexOf('</section>`}',editAt);
 if(salaryAt<0||editAt<0||editEnd<0)throw Error('Personal: bloque inicial de remuneración ausente');
 const workerBody=rawBody.slice(0,salaryAt)+":''}"+rawBody.slice(editEnd+'</section>`}'.length);
 const body=workerBody.replace('${card(editing?', '${pWorkerTypeSelector(\'planilla\',!!editing)}${card(editing?').replace(regimeSelect,"pRegimeReadout(null,today(),'w4')").replace('</form>`','${pmWorkerFields(e)}</form>`');
 const opener="function newEmployee(){pResetWorkerDrafts();employeeForm(null)}function editEmployee(id){employeeForm(id)}function employeeForm(id=null){state=api.read();if(id&&!emp(id))return toast('Trabajador no encontrado.');editing=id;api.edit=null;let e=emp(editing)||{},c=contract(editing)||{},r=comp(editing)||{};const body="+body+";modal(editing?'Editar trabajador':'Nuevo trabajador',body,'<div id=\"error\" role=\"alert\" class=\"error p-worker-error\"></div><button type=\"button\" onclick=\"closeModal()\">Cancelar</button><button class=\"primary\" type=\"submit\" form=\"form\">'+(editing?'Guardar cambios':'Crear trabajador')+'</button>',true);$('modal').classList.add('p-worker-modal');if(!editing)pBindRegimeReadout(null,'cstart');}";
 let save=block.slice(saveStart);
 const tail="persist();api.edit=null;go('rrhh-empleados')";
 if(!save.includes(tail))throw Error('Personal: guardado de trabajador inesperado');
 const initialComp="state.comps.push({id:uid(),employee:id,start:v.rstart,amount:round(v.amount),frequency:v.frequency,pension:v.pension,pensionRef:v.pensionRef,method:v.method,account:v.account,bank:v.bank})";
 if(!save.includes(initialComp))throw Error('Personal: guardado inicial de remuneración ausente');
 save=save.replace(initialComp,'');
 save=save.replace("function saveEmployee(){let v=fv();","function saveEmployee(){let v=fv();state=api.read();if(editing&&!emp(editing))return err('El trabajador ya no está disponible.');if(!pmValidateProfile(v,editing))return;")
   .replace("let id=editing||uid(),e=","let inherited=!editing?pContractRegime(null,v.cstart):null;if(!editing&&(!v.cstart||!pRegimeValid(inherited.regime)))return err('Configura el régimen laboral de empresa vigente para la fecha del contrato en Personal > Configuración.');if(!editing)pEnsureCompanyHistory();let id=editing||uid(),e=")
   .replace("regime:v.regime,start:v.cstart","regime:inherited.regime,regimeOrigin:'empresa',start:v.cstart")
   .replace(tail,"pmSaveProfile(v,e);const wasEditing=!!editing;persist();api.edit=null;editing=null;closeModal();render();toast(wasEditing?'Trabajador actualizado.':'Trabajador creado.');if(!wasEditing)employeeDetail(id,'Remuneración')");
 return h.slice(0,start)+opener+save+h.slice(end);
}
function patchLaborForms(h){
 const replace=(a,b)=>{if(h.split(a).length!==2)throw Error('Personal: régimen, ancla inesperada '+a.slice(0,90));h=h.replace(a,()=>b)};
 replace("sel('Régimen','regime',['General','Microempresa (REMYPE)','Pequeña empresa (REMYPE)','Otro / por verificar'],contract(id)?.regime||'General','w6')","pRegimeReadout(id,today(),'w6')");
 replace("form=\"form\">Guardar contrato</button>')}", "form=\"form\">Guardar contrato</button>');pBindRegimeReadout(id,'start')}");
 replace("function saveContract(id){let v=fv();","function saveContract(id){let v=fv();state=api.read();if(!emp(id)||!v.start)return err('Revisa trabajador y fecha de inicio.');");
 replace("state.contracts.push({...v,id:uid(),employee:id});persist();employeeDetail(id,'Contratos')","let inherited=pContractRegime(id,v.start);if(!pRegimeValid(inherited.regime))return err('Revisa el régimen laboral aplicable antes de registrar el contrato.');pEnsureCompanyHistory();state.contracts.push({...v,id:uid(),employee:id,regime:inherited.regime,regimeOrigin:inherited.source,hours:Number(v.hours)});persist();employeeDetail(id,'Contratos')");
 // Unified display only: RH profiles remain outside the labor employee array.
 replace("'Ingreso','Régimen','Remuneración base'","'Ingreso','Tipo de personal','Remuneración / honorarios'");
 replace("esc(contract(e.id)?.regime||'—')","badge('Planilla','blue')");
 const start=h.indexOf('function employees(){'),end=h.indexOf('function newEmployee(){',start);
 if(start<0||end<0)throw Error('Personal: listado no encontrado');
 let roster=h.slice(start,end);
 const rr=(a,b)=>{if(roster.split(a).length!==2)throw Error('Personal: listado RH, ancla '+a);roster=roster.replace(a,()=>b)};
 rr("let a=state.employees.filter(e=>matches(e)&&(filter==='Todos'||e.status===filter));","let a=state.employees.filter(e=>matches({...e,kind:'Planilla'})&&(filter==='Todos'||e.status===filter)),rh=pRhRoster(),shownRH=rh.filter(e=>pRhMatches(e));");
 rr("metric('Trabajadores',state.employees.length,'Total registrados','users')","metric('Personal',state.employees.length+rh.length,'Planilla y RH','users')");
 rr("metric('Activos',activeEmps().length,'Personal vigente','check','green')","metric('Activos',activeEmps().length+rh.filter(e=>e.status==='Activo').length,'Personal vigente','check','green')");
 rr(")).join(''))}${footer(a.length)}",")).join('')+shownRH.map(pRhRosterRow).join(''))}${footer(a.length+shownRH.length)}");
 h=h.slice(0,start)+roster+h.slice(end);
 replace("<dt>Régimen</dt><dd>${esc(c?.regime||'—')}</dd>","<dt>Régimen aplicable</dt><dd>${esc(pWorkerRegimeAt(id))} <button class=\"link\" onclick=\"pWorkerRegimeSettings('${id}')\">Revisar régimen</button></dd>");
 return h;
}
module.exports=function patchPersonal(s){
 const replace=(a,b)=>{if(s.split(a).length!==2)throw Error('Personal: ancla no única '+a.slice(0,90));s=s.replace(a,()=>b)};
 const line=s.split('\n').find(x=>x.startsWith('const views='));
 const v=JSON.parse(line.slice(12,line.lastIndexOf('};')+1));
 const original=v['rrhh-empleados'];
 const source=fs.readFileSync(__dirname+'/personal-rules.js','utf8')+'\n'+fs.readFileSync(__dirname+'/personal-ui.js','utf8')+'\n'+fs.readFileSync(__dirname+'/personal-integracion.js','utf8')+'\n'+fs.readFileSync(__dirname+'/personal-payroll-engine.js','utf8')+'\n'+fs.readFileSync(__dirname+'/personal-payroll-ui.js','utf8');
 const guide=fs.readFileSync(__dirname+'/docs/personal-peru.md','utf8');
 const htmlGuide=guide.split('\n').map(line=>line).join('\n');
 const css=fs.readFileSync(__dirname+'/personal-ui.css','utf8');
 new vm.Script(source);
 const names={'personal':'personal','rrhh-remuneraciones':'remuneraciones','rrhh-vacaciones':'vacaciones','rrhh-adelantos':'adelantos','rrhh-ajustes':'ajustes','rrhh-formulas':'formulas'};
 const tidy=h=>h.replace(/Recursos humanos/g,'Personal').replaceAll('RR. HH.','Personal').replace(/Nóminas/g,'Planillas').replace(/nóminas/g,'planillas').replace(/Nómina/g,'Planilla').replace(/nómina/g,'planilla').replaceAll('Nuevo empleado','Nuevo trabajador').replaceAll('Crear empleado','Crear trabajador').replaceAll("listbar('Empleado'","listbar('Trabajador'").replaceAll("'Empleado','Área","'Trabajador','Área");
 for(const k of [...Object.keys(v).filter(k=>k.startsWith('rrhh-')),...Object.keys(names)]){
   let h=names[k]?original.replace("const MODE='empleados'","const MODE='"+names[k]+"'"):v[k];
   h=patchLaborForms(patchWorkerModal(tidy(h)));
   // After the native dialog opens, measure its fixed regions; block-flow content
   // never depends on an indefinite flex basis for its intrinsic height.
   const modalOpen="if(!$('modal').open)$('modal').showModal();$('mb').scrollTop=0";
   if(h.split(modalOpen).length!==2)throw Error('Personal: modal común no encontrado '+k);
   h=h.replace(modalOpen,modalOpen+";pLayoutModal();$('modal').scrollTop=0");

   h=h.replace("metric('Contratos con fecha fin',activeEmps().filter(e=>contract(e.id)?.end).length,'Ver seguimiento en Contratos','calendar','amber')","metric('Con remuneración',activeEmps().filter(e=>pCompAt(e.id)).length,'Solo planilla','calendar','amber')")
    .replace("s+(comp(e.id)?.amount||0)","s+Number(pCompAt(e.id)?.amount||0)")
    .replace("'Suma referencial de bases'","'Base mensual de planilla'")
    .replace('<td class="num">${money(comp(e.id)?.amount)}</td>','<td class="num">${pWorkerSalaryCell(e)}</td>')
    .replace("let c=contract(id),r=comp(id);let tabs=","let c=contract(id),r=pCompAt(id);let tabs=")
    .replace("<dd>${money(r?.amount)}</dd>","<dd>${r?money(r.amount):'Sin remuneración vigente'}</dd>")
    .replace("'Trabajador','Área / cargo','Ingreso'","'Trabajador','Área / centro de costo','Ingreso'")
    .replace("${esc(e.role||'—')}<span class=\"sub\">${esc(e.area||'—')}</span>","${esc(e.area||'Sin área')}<span class=\"sub\">${esc(e.center||'Sin centro de costo')}</span>")
    .replace("<button class=\"link end\" onclick=\"compForm('${id}')\">+ Nueva remuneración</button>","${pSalaryHistoryActions(e,r)}")
    .replace("state.comps.filter(x=>x.employee===id).map(x=>","(state.comps.filter(x=>x.employee===id).sort((a,b)=>b.start.localeCompare(a.start)).map(x=>")
    .replace("${badge(x.id===r?.id?'Última registrada':'Histórica',x.id===r?.id?'blue':'')}</div>`).join('')","${badge(x.id===r?.id?'Vigente':x.start>today()?'Programada':'Histórica',x.id===r?.id?'green':x.start>today()?'blue':'')}</div>`).join('')||'<p class=\"empty\">Sin remuneraciones registradas. Selecciona Nueva remuneración para configurar el sueldo.</p>')");h=h.replace('cost=l=>round(l.base+l.income+l.employer)','cost=l=>l.calc?.motor?.cost??round(l.base+l.income+l.employer)');
   // The live engine validates clean lines automatically; explicit review is reserved for actual alerts.
   h=h.replace("if(p.lines.some(l=>!l.reviewed))return err('Debes revisar todos los trabajadores antes de aprobar.');","if(p.lines.some(l=>!l.reviewed&&!l.calc?.motor))return err('Revisa los registros históricos sin cálculo vigente.');");
   h=h.replace("p.lines.filter(l=>l.reviewed).length+' / '+p.lines.length+' revisados'","p.lines.filter(l=>l.calc?.motor&&!l.calc.motor.issues.length&&(!l.calc.motor.warnings.length||l.reviewed)).length+' / '+p.lines.length+' validados'");
   h=h.replace('Revisa cada trabajador antes de aprobar. Los cálculos son preliminares; las incidencias especiales y las tasas AFP/quinta requieren confirmación.','Los importes se validan automáticamente. Revisa únicamente las incidencias y los datos pendientes antes de aprobar.');
   h=h.replaceAll("p.status!=='Borrador'&&p.month","!['Borrador','Anulada'].includes(p.status)&&p.month").replace("approved=state.runs.filter(p=>p.status!=='Borrador')","approved=state.runs.filter(p=>!['Borrador','Anulada'].includes(p.status))");
   // The list shows accumulated payroll only; period-specific figures live in Pagos > General.
   h=h.replace("'Neto pendiente aprobado','wallet'","'Neto aprobado · todos los períodos','wallet'").replace("'Pagos registrados en Personal','check'","'Abonos · todos los períodos','check'").replace("'Ingresos + aportes empleador','users'","'Costo aprobado · todos los períodos','users'").replace("['Todos','Borrador','Aprobada','Pagada'],'Buscar período…'","['Todos','Borrador','Aprobada','Pagada','Anulada'],'Buscar período…'");
   h=h.replace('</head>','<style id="personalUI">'+css+'</style></head>');
   const last=h.lastIndexOf('\nrender();');
   if(last<0)throw Error('Personal: render no encontrado '+k);
   h=h.slice(0,last)+'\nconst pRulesGuide='+JSON.stringify(k==='rrhh-formulas'?htmlGuide:'').replace(/</g,'\\u003c')+';\n'+source+'\n'+h.slice(last);
   // Keep JS syntactically valid before embedding.
   for(const m of h.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
   v[k]=h;
 }
 const encoded='const views='+JSON.stringify(v).replace(/</g,'\\u003c')+';';
 replace(line,encoded);
 // Rename HR tool and module without touching financial or sales views.
 s=s.replaceAll('Recursos humanos','Personal');
 const navStart='<details class="navgroup" data-group="Personal" hidden style="--nav-accent:#a6d8b0">';
 const start=s.indexOf(navStart),end=s.indexOf('</details>',start)+10;
 if(start<0||end<10)throw Error('Personal: menú previo ausente');
 const launcher='<div class="navgroup" data-group="Personal" style="--nav-accent:#a6d8b0" hidden>'+navButton('personal','Personal',navLinks[0][2])+'</div>';
 s=s.slice(0,start)+launcher+s.slice(end);
 replace('<div class="navscroll" id="navScroll">','<div id="personalNav" class="navscroll"><div class="personal-exit navgroup">'+navButton('inicio','Volver','M19 12H5m7-7-7 7 7 7')+'</div><div class="personal-caption">PERSONAL</div>'+navLinks.map(([k,t,d])=>'<div class="navgroup" style="--nav-accent:#a6d8b0">'+navButton(k,t,d)+'</div>').join('')+'</div><div class="navscroll" id="navScroll">');
 const meta='const routeMeta={';
 replace(meta,meta+Object.entries({'personal':'Resumen','rrhh-remuneraciones':'Remuneraciones','rrhh-vacaciones':'Vacaciones y permisos','rrhh-adelantos':'Adelantos y préstamos','rrhh-ajustes':'Configuración','rrhh-formulas':'Fórmulas y reglas'}).map(([k,t])=>JSON.stringify(k)+':'+JSON.stringify(['Personal',t,'V3'])+',').join(''));
 s=s.replace('"rrhh-empleados":["Personal","Empleados","V2"]','"rrhh-empleados":["Personal","Trabajadores","V3"]').replace('"rrhh-empleado-crear":["Personal","Nuevo empleado","V2"]','"rrhh-empleado-crear":["Personal","Nuevo trabajador","V3"]').replace('"rrhh-asistencia":["Personal","Asistencia e incidencias","V2"]','"rrhh-asistencia":["Personal","Asistencia","V4"]').replace('"rrhh-nomina":["Personal","Nómina","V2"]','"rrhh-nomina":["Personal","Pagos al personal","V3"]');
 replace('function show(key){','function show(key){if(key==="personal")key="rrhh-empleados";if(key==="rrhh-plame")key="rrhh-ajustes";const openWorkerModal=key==="rrhh-empleado-crear";if(openWorkerModal)key="rrhh-empleados";if(key==="personal"||key.startsWith("rrhh-")){if(!window.OrdenHRTool?.enabled()){key="marketplace"}}');
 replace("f.contentWindow.dispatchEvent(new f.contentWindow.Event('orden-funds-change'))}catch(err){console.warn(err)}})}","f.contentWindow.dispatchEvent(new f.contentWindow.Event('orden-funds-change'));if(openWorkerModal&&key==='rrhh-empleados')f.contentWindow.newEmployee()}catch(err){console.warn(err)}})}");
 replace('currentRoute=key;document.body.classList.toggle','currentRoute=key;document.body.classList.toggle("personal-route",key==="personal"||key.startsWith("rrhh-"));document.body.classList.toggle');
 // Personal active by default for new companies; users retain explicit disabled preference.
 const hrStart=s.indexOf('window.OrdenHRTool=(()=>'),hrEnd=s.indexOf('window.OrdenHRTool.refresh();',hrStart);
 if(hrStart<0||hrEnd<0)throw Error('Personal: herramienta anterior ausente');
 let tool=s.slice(hrStart,hrEnd).replace("(localStorage.getItem(key())??cache[key()])==='true'","(localStorage.getItem(key())??cache[key()]??'true')==='true'").replace("return cache[key()]==='true'","return (cache[key()]??'true')==='true'").replace("currentRoute?.startsWith('rrhh-')","(currentRoute==='personal'||currentRoute?.startsWith('rrhh-'))");
 s=s.slice(0,hrStart)+tool+s.slice(hrEnd);
 // Direct entry from /personal, while preserving existing hash navigation.
 replace("return Object.hasOwn(routeMeta,key)?key:'inicio'","return Object.hasOwn(routeMeta,key)?key:(!key&&/^\\/personal\\/?$/.test(location.pathname)?'personal':'inicio')");
 // Preserve historical hash routes while exposing readable Personal routes.
 const alias={'personal':'personal','rrhh-empleados':'personal/trabajadores','rrhh-empleado-crear':'personal/trabajadores/nuevo','rrhh-asistencia':'personal/asistencia','rrhh-nomina':'personal/pagos','rrhh-remuneraciones':'personal/remuneraciones','rrhh-vacaciones':'personal/vacaciones','rrhh-adelantos':'personal/adelantos','rrhh-ajustes':'personal/configuracion','rrhh-contratos':'personal/contratos','rrhh-conceptos':'personal/conceptos','rrhh-organizacion':'personal/organizacion','rrhh-beneficios':'personal/beneficios','rrhh-plame':'personal/plame','rrhh-formulas':'personal/formulas'};
 replace("function routeFromURL(){try{let key=decodeURIComponent(location.hash.replace(/^#\\/?/,''));","const personalRouteAliases="+JSON.stringify(alias)+";function routeFromURL(){try{let key=decodeURIComponent(location.hash.replace(/^#\\/?/,''));if(key==='personal/planillas')key='rrhh-nomina';key=Object.keys(personalRouteAliases).find(k=>personalRouteAliases[k]===key)||key;");
 replace("function routeURL(key){return '#/'+encodeURIComponent(key)}","function routeURL(key){return '#/'+(personalRouteAliases[key]||encodeURIComponent(key))}");
 // Dedicated nav preserves mobile menu and rest of app unchanged.
 const dockMarker='<button type="button" data-dock="mas"';
 const personalDock=navLinks.filter(([k])=>['rrhh-empleados','rrhh-asistencia','rrhh-nomina'].includes(k)).map(([k,t,d])=>'<button type="button" data-dock="'+k+'" data-personal-dock aria-label="'+t+'"><span class="dock-icon">'+icon(d)+'</span><span class="dock-label">'+t+'</span></button>').join('');
 replace(dockMarker,personalDock+dockMarker);
 const dockKey="const key=currentRoute==='inicio'?'inicio':currentRoute==='venta'?'venta':group==='Productos'?'productos':group==='Ventas'?'documentos':'mas';";
 replace(dockKey,"const key=(currentRoute==='personal'||currentRoute?.startsWith('rrhh-'))?(['rrhh-empleados','rrhh-asistencia','rrhh-nomina'].includes(currentRoute)?currentRoute:'mas'):currentRoute==='inicio'?'inicio':currentRoute==='venta'?'venta':group==='Productos'?'productos':group==='Ventas'?'documentos':'mas';");
 const hostCSS='<style id="personalNavStyle">.personal-route .createanchor{display:none!important}#ordenMobileDock [data-personal-dock]{display:none!important}.personal-route #ordenMobileDock button:not([data-personal-dock]):not([data-dock="mas"]){display:none!important}@media(max-width:599px){.personal-route #ordenMobileDock [data-personal-dock]{display:flex!important}}#personalNav{display:none}.personal-route #personalNav{display:block}.personal-route #navScroll,.personal-route #nav>.navfixed>.navgroup{display:none!important}#personalNav .personal-exit{padding:4px 0 12px;margin-bottom:12px;border-bottom:1px solid #ffffff24}#personalNav .personal-caption{font-size:10px;letter-spacing:.09em;color:#aab3bd;margin:7px 12px}#personalNav .navgroup{margin:3px 0}#personalNav .navlabel{white-space:normal}.navcollapsed:not(.navpeek) #personalNav .personal-caption{display:none}</style>';
 s=s.replace('</head><body',()=>hostCSS+'</head><body');
 // Seed existing repository demo only on new storage, and expose an additive demo in UI for prior data.
 const seedStart=s.indexOf("const seed=()=>({employees:",s.indexOf("window.OrdenHR=(()=>"));
 const seedEnd=s.indexOf('function read(){',seedStart);
 if(seedStart<0||seedEnd<0)throw Error('Personal: seed ausente');
 const seed=s.slice(seedStart,seedEnd);
 let changed=seed.replace("area:'Administración',role:'Asistente administrativa',center:'Administración',site:'Oficina principal',access:''","area:'Administración',role:'Asistente administrativa',center:'Administración',site:'Oficina principal',access:'',dailyHours:8,shiftStart:'08:00',shiftEnd:'17:00',breakDefault:60,weekDays:5,daysOfWeek:[1,2,3,4,5],personalDemo:true").replace("type:'Plazo fijo',regime:'Pequeña empresa (REMYPE)',start:'2026-04-01',end:'2026-12-31',schedule:'Completa',hours:48","type:'Indeterminado',regime:'Microempresa (REMYPE)',start:'2026-04-01',end:'',schedule:'Completa',hours:40").replace("amount:2000,frequency:'Mensual',pension:'AFP'","amount:1500,frequency:'Mensual',pension:'ONP'").replace("amount:1800,frequency:'Mensual',pension:'Por definir'","amount:1800,frequency:'Mensual',pension:'ONP'");
 changed=changed.replace("site:'Oficina principal',access:''},{id:'demo3'", "site:'Oficina principal',access:'',dailyHours:8,shiftStart:'08:00',shiftEnd:'17:00',breakDefault:60,weekDays:5,daysOfWeek:[1,2,3,4,5]},{id:'demo3'").replace("site:'Oficina principal',access:''}],contracts:", "site:'Oficina principal',access:'',dailyHours:8,shiftStart:'08:00',shiftEnd:'17:00',breakDefault:60,weekDays:5,daysOfWeek:[1,2,3,4,5]}],contracts:");
 const marks=Array.from({length:30},(_,i)=>new Date(Date.UTC(2026,10,i+1))).filter(d=>d.getUTCDay()>=1&&d.getUTCDay()<=5).map(d=>({employee:'demo1',date:d.toISOString().slice(0,10),status:'Presente',entry:'08:00',lunchOut:'13:00',lunchIn:'14:00',out:'17:00',breakMin:60,plannedBreak:60,ordinary:8,ot:0,late:0,early:0,approved:true,note:'Ejemplo precargado',plannedStart:'08:00',plannedEnd:'17:00',plannedHours:8}));
 // Additional daily board examples are pending review, not approved payroll inputs.
 const samples=[['demo1','08:00','13:00','14:00','17:00'],['demo2','08:18','12:50','14:05','16:40'],['demo3','08:00','12:15','13:15','18:20']];
 for(const [employee,entry,lunchOut,lunchIn,out] of samples){const m=t=>Number(t.slice(0,2))*60+Number(t.slice(3));marks.push({employee,date:'2026-12-15',status:'Presente',entry,lunchOut,lunchIn,out,breakMin:m(lunchIn)-m(lunchOut),plannedBreak:60,ordinary:0,ot:0,late:Math.max(0,m(entry)-480),early:Math.max(0,1020-m(out)),approved:false,note:'Ejemplo de tablero',plannedStart:'08:00',plannedEnd:'17:00',plannedHours:8,punches:[['entry',entry],['lunchOut',lunchOut],['lunchIn',lunchIn],['out',out]].map(([type,time])=>({type,time,source:employee==='demo2'?'Kiosko':'PersonalPRO',demo:true}))})}
 if(!changed.includes('personalDemo:true'))throw Error('Personal: no se pudo adaptar el ejemplo');
 changed=changed.replace('runs:[],attendance:[],benefits:[]','runs:[],attendance:[],benefits:[],loans:[],laborRegimes:[{start:"2026-01-01",regime:"Microempresa (REMYPE)",reference:"Ejemplo · sin acreditación real",note:"Configuración de demostración",demo:true}],marksPE:'+JSON.stringify(marks));
 // The original seed may already declare marksPE later.
 changed=changed.replace(/,marksPE:\[\]/g,'');
 s=s.slice(0,seedStart)+changed+s.slice(seedEnd);
 return s.replace('Sistema integrado V71.96','Sistema integrado V72.02').replace("+' · V71.96'","+' · V72.02'").replace('<small>V71.96</small>','<small>V72.02</small>');
}

