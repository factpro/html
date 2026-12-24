// Personal V3: extend the existing HR state, forms and payroll calculations.
const personalRender=render, basePayrollCalc=payrollCalc, previousApprove=approveRun;
const pMode=MODE, pMonthDefault='2026-11', pDays=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
let pMonth=state.employees.some(e=>e.personalDemo)?pMonthDefault:today().slice(0,7), pWorker='',pAttTab='Calendario', pPayrollWorker='',pSource='Asistencia',pPreview=null,pPaymentTab='resumen',pPrepareRun=false,pOverviewMonth=today().slice(0,7);
// One shared sizing routine for every Personal modal, including native WebKit dialogs.
function pModalBodyLimit(height,edge,head,foot,borders=2){
 return Math.max(48,Math.floor(height-2*edge-head-foot-borders));
}
let pModalObserver=null,pModalWatching=false;
function pLayoutModal(){
 const dialog=$('modal'),head=$('mt')?.parentElement,foot=$('mf');
 if(!dialog?.open||!head||!foot||!dialog.style?.setProperty||!window.innerHeight||!window.getComputedStyle)return;
 const viewport=Math.min(window.innerHeight,window.visualViewport?.height||window.innerHeight);
 const css=window.getComputedStyle(dialog),edge=parseFloat(css.getPropertyValue('--p-modal-edge'))||12;
 const borders=(parseFloat(css.borderTopWidth)||0)+(parseFloat(css.borderBottomWidth)||0);
 const max=pModalBodyLimit(viewport,edge,head.offsetHeight,foot.offsetHeight,borders)+'px';
 if(dialog.style.getPropertyValue('--p-modal-body-max')!==max)dialog.style.setProperty('--p-modal-body-max',max);
 if(!pModalWatching){
   pModalWatching=true;
   window.addEventListener('resize',pLayoutModal);
   window.visualViewport?.addEventListener('resize',pLayoutModal);
   if(typeof window.ResizeObserver==='function'){pModalObserver=new window.ResizeObserver(pLayoutModal);pModalObserver.observe(head);pModalObserver.observe(foot)}
 }
}
function pDates(m){return Array.from({length:daysMonth(m)},(_,i)=>m+'-'+String(i+1).padStart(2,'0'))}
function pDow(d){return new Date(d+'T12:00:00Z').getUTCDay()}
function pWeek(e){return e.daysOfWeek||Array.from({length:e.weekDays||6},(_,i)=>i+1)}
function pPlanned(e,d){return pWeek(e).includes(pDow(d))&&d>=e.join&&(!e.exit||d<=e.exit)}
function pTime(n){return String(Math.floor(n/60)%24).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function pEnd(e){return e.shiftEnd||pTime(mins(e.shiftStart||'08:00')+dailyHours(e)*60+(e.breakDefault??60))}
function pMark(e,d){return (state.marksPE||[]).find(x=>x.employee===e.id&&x.date===d)}
function pLeave(e,d){return state.benefits.find(x=>x.employee===e.id&&['Vacaciones','Permiso remunerado','Descanso médico'].includes(x.type)&&['Programado','Gozado'].includes(x.status)&&x.date<=d&&(x.endDate||x.date)>=d)}
function pLocked(m){return state.runs.some(p=>p.month===m&&p.status!=='Borrador')}
function pGoPayroll(){api.personalSelection={company:api.company(),target:'nomina',month:pMonth,worker:pWorkerObj()?.id||''};go('rrhh-nomina')}
function pGoAttendance(){api.personalSelection={company:api.company(),target:'asistencia',month:pMonth,worker:pPayrollWorker};go('rrhh-asistencia')}
function pWorkerObj(){return emp(pWorker)||activeEmps().find(e=>e.personalDemo)||activeEmps()[0]}
function pWorkerSelect(value,fn,all=false){return '<select aria-label="Trabajador" onchange="'+fn+'">'+(all?'<option value="">Todos los trabajadores</option>':'')+activeEmps().map(e=>'<option value="'+esc(e.id)+'" '+(e.id===value?'selected':'')+'>'+esc(name(e))+'</option>').join('')+'</select>'}
function pMoney(n){return money(n)}
function pStat(t,v,sub='',c='',action=''){return '<div class="p-stat '+c+'"><div class="p-stat-head"><small>'+t+'</small>'+action+'</div><b>'+v+'</b><small>'+sub+'</small></div>'}
function pStatus(t,c=''){return '<span class="p-status '+c+'">'+esc(t)+'</span>'}
function pWithListActions(html,actions){return html.replace('<button class="black"',actions+'<button class="black"')}
function pKv(label,val){return '<div class="p-kv"><span>'+label+'</span><b>'+val+'</b></div>'}
function pCard(title,body){return '<div class="p-card"><h2>'+title+'</h2>'+body+'</div>'}
function pNoWorker(){app.innerHTML='<div class="p-card"><p>Registra un trabajador para comenzar.</p><div class="p-actions" style="margin-top:10px"><button onclick="pLoadDemo()">Cargar trabajador de ejemplo</button><button class="primary" onclick="newEmployee()">+ Nuevo trabajador</button></div></div>'}
function pMonthLabel(m){return new Intl.DateTimeFormat('es-PE',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(m+'-15T12:00:00Z'))}
function pMonthStep(delta){let d=new Date(pMonth+'-01T12:00:00Z');d.setUTCMonth(d.getUTCMonth()+delta);pMonth=d.toISOString().slice(0,7);render()}
function pMonthControl(){return '<div class="p-monthcontrols"><button onclick="pMonthStep(-1)" aria-label="Mes anterior">‹</button><input type="month" value="'+pMonth+'" aria-label="Periodo" onchange="if(this.value){pMonth=this.value;render()}"><button onclick="pMonthStep(1)" aria-label="Mes siguiente">›</button></div>'}
// Company-level labor regime history; worker/contract regimes are protected snapshots.
const pRegimeOptions=['General','Microempresa (REMYPE)','Pequeña empresa (REMYPE)','Otro / por verificar'];
const pRegimeRank={'Microempresa (REMYPE)':1,'Pequeña empresa (REMYPE)':2,General:3};
const pRegimeValid=r=>Object.hasOwn(pRegimeRank,r);
function pCompanyHistory(){
 if(Array.isArray(state.laborRegimes))return state.laborRegimes;
 if(state.employees.length&&state.employees.every(e=>e.personalDemo||/^demo[123]$/.test(e.id)))return [{start:'2026-01-01',regime:'Microempresa (REMYPE)',reference:'Ejemplo · sin acreditación real',note:'Configuración de demostración',demo:true}];
 return [];
}
function pEnsureCompanyHistory(){if(!Array.isArray(state.laborRegimes))state.laborRegimes=pCompanyHistory().map(x=>({...x}));return state.laborRegimes}
function pCompanyRegimeAt(date=today()){return pCompanyHistory().filter(x=>x.start<=date).slice().sort((a,b)=>b.start.localeCompare(a.start))[0]}
function pWorkerRegimeRecord(id,date=today()){
 return (state.workerRegimes||[]).filter(x=>x.employee===id&&x.start<=date).slice().sort((a,b)=>b.start.localeCompare(a.start))[0];
}
function pWorkerRegimeAt(id,date=today()){
 const override=pWorkerRegimeRecord(id,date);if(override)return override.regime;
 const ct=state.contracts.filter(x=>x.employee===id&&x.start<=date).slice().sort((a,b)=>b.start.localeCompare(a.start)||b.id.localeCompare(a.id))[0];
 return ct?.regime||pCompanyRegimeAt(date)?.regime||'Otro / por verificar';
}
function pContractRegime(id,date){
 const company=pCompanyRegimeAt(date),existing=id?state.contracts.some(x=>x.employee===id&&x.start<=date):false,override=id&&pWorkerRegimeRecord(id,date);
 if(override)return {regime:override.regime,source:'Regularización documentada'};
 if(existing)return {regime:pWorkerRegimeAt(id,date),source:'Régimen laboral vigente del trabajador'};
 return {regime:company?.regime||'',source:company?.demo?'Régimen de empresa · ejemplo':'Heredado de la empresa'};
}
function pRegimeReadout(id,date,width='w4'){return '<div class="field '+width+'" id="pContractRegimeInfo">'+pRegimeReadoutBody(id,date)+'</div>'}
function pRegimeReadoutBody(id,date){let r=pContractRegime(id,date);return '<b>Régimen aplicable</b><div class="p-regime-value">'+esc(r.regime||'Por configurar')+'</div><small class="p-regime-origin">'+esc(r.regime?r.source:'Configura el régimen de empresa para esta fecha')+'</small>'}
function pBindRegimeReadout(id,fieldName){let f=$('form'),v=$('pContractRegimeInfo');if(!f||!v)return;const update=()=>{let date=f.elements[fieldName]?.value;if(date)v.innerHTML=pRegimeReadoutBody(id,date)};f.elements[fieldName]?.addEventListener('change',update);update()}
function pCompanyLaborCard(){
 const c=pCompanyRegimeAt();return '<button class="p-shortcut p-company-labor" onclick="pCompanyRegimeSettings()"><span class="glyph">'+ic('file')+'</span><div><strong>Régimen laboral de empresa</strong><small>'+esc(c?.regime||'Por configurar')+(c?.demo?' · Ejemplo':'')+(c?' · Desde '+fmt(c.start):'')+'</small></div></button>'
}
function pCompanyRegimeSettings(){
 state=api.read();const c=pCompanyRegimeAt(),history=pCompanyHistory().slice().sort((a,b)=>b.start.localeCompare(a.start));
 modal('Régimen laboral de empresa','<form id="form" onsubmit="event.preventDefault();pSaveCompanyRegime()"><div class="p-regime-banner"><div><small>Régimen vigente de la empresa</small><strong>'+esc(c?.regime||'Por configurar')+'</strong><small>'+esc(c?.demo?'Configuración de demostración, no acreditación REMYPE real.':c?'Vigente desde '+fmt(c.start):'Define el régimen conforme a la situación de tu empresa.')+'</small></div><span class="p-status '+(c?'blue':'warn')+'">'+(c?'Vigente':'Pendiente')+'</span></div><div class="fields" style="margin:14px 0">'+sel('Régimen laboral','regime',pRegimeOptions,c?.regime||'General','w6')+field('Vigencia desde *','start',today(),'date','w6','required')+field('Referencia / constancia REMYPE','reference','','text','w12','maxlength="150"')+area('Sustento de la vigencia o cambio *','note','')+'</div><p class="p-note">Registra el régimen laboral, no el tributario. El nuevo régimen se propone para nuevas incorporaciones desde su vigencia. Los contratos existentes, derechos reconocidos y planillas aprobadas no se modifican automáticamente. Verifica la acreditación y la situación laboral aplicable antes de registrar el cambio.</p><h3 style="margin:14px 0 8px">Historial de vigencias</h3><div class="p-scroll"><table class="p-gridtable" style="min-width:480px"><thead><tr><th>Desde</th><th>Régimen</th><th>Referencia / sustento</th></tr></thead><tbody>'+(history.map(x=>'<tr><td>'+fmt(x.start)+'</td><td>'+esc(x.regime)+(x.demo?' · Demo':'')+'</td><td>'+esc(x.reference||'—')+'<small class="sub">'+esc(x.note||'')+'</small></td></tr>').join('')||'<tr><td colspan="3" class="empty">Sin configuración registrada.</td></tr>')+'</tbody></table></div><div id="error" class="error"></div></form>','<button onclick="closeModal()">Cerrar</button><button class="primary" form="form" type="submit">Registrar vigencia</button>',true)
}
function pSaveCompanyRegime(){
 state=api.read();let v=fv(),start=v.start,note=String(v.note||'').trim(),reference=String(v.reference||'').trim(),history=pCompanyHistory();
 if(!pRegimeOptions.includes(v.regime)||!start||!note)return err('Indica régimen, vigencia y sustento.');
 if(v.regime.includes('REMYPE')&&!reference)return err('Indica la referencia de acreditación REMYPE.');
 if(history.some(x=>x.start===start&&!x.demo))return err('Ya existe una vigencia para esa fecha. Registra otra fecha o revisa el historial.');
 state.laborRegimes=[...history.filter(x=>x.start!==start),{start,regime:v.regime,reference,note,recordedAt:new Date().toISOString()}].sort((a,b)=>a.start.localeCompare(b.start));persist();closeModal();render();toast('Vigencia registrada. Los contratos existentes no cambiaron.')
}
function pWorkerRegimeSettings(id){
 state=api.read();let e=emp(id);if(!e)return toast('Trabajador no disponible.');let r=pWorkerRegimeAt(id),c=pCompanyRegimeAt(),history=(state.workerRegimes||[]).filter(x=>x.employee===id).slice().sort((a,b)=>b.start.localeCompare(a.start)),m=today().slice(0,7)+'-01';
 modal('Régimen aplicable · '+name(e),'<form id="form" onsubmit="event.preventDefault();pSaveWorkerRegime(\''+id+'\')"><div class="p-regime-banner"><div><small>Régimen registrado del trabajador</small><strong>'+esc(r)+'</strong><small>Empresa: '+esc(c?.regime||'Por configurar')+'</small></div><span class="p-status blue">Revisión</span></div><p class="p-note" style="margin:12px 0">Usa esta regularización solo para reconocer derechos conservados o un régimen más favorable cuando corresponda. No reemplaza un contrato ni reduce beneficios. No se modifica una planilla aprobada.</p><div class="fields">'+sel('Régimen reconocido','regime',pRegimeOptions.filter(x=>pRegimeValid(x)&&(!pRegimeValid(r)||pRegimeRank[x]>=pRegimeRank[r])),pRegimeValid(r)?r:'General','w6')+field('Vigente desde el día 1 del mes','start',m,'date','w6','required')+area('Motivo y sustento *','note','')+'</div><h3 style="margin:14px 0 6px">Regularizaciones registradas</h3><div class="p-scroll"><table class="p-gridtable" style="min-width:440px"><thead><tr><th>Vigencia</th><th>Régimen</th><th>Sustento</th></tr></thead><tbody>'+(history.map(x=>'<tr><td>'+fmt(x.start)+'</td><td>'+esc(x.regime)+'</td><td>'+esc(x.note)+'</td></tr>').join('')||'<tr><td colspan="3" class="empty">Sin regularizaciones. Se conserva el registro de contratos.</td></tr>')+'</tbody></table></div><div id="error" class="error"></div></form>','<button onclick="employeeDetail(\''+id+'\')">Volver</button><button class="primary" form="form" type="submit">Registrar regularización</button>',true)
}
function pSaveWorkerRegime(id){
 state=api.read();let v=fv(),e=emp(id),note=String(v.note||'').trim(),old=pWorkerRegimeAt(id,v.start);
 if(!e||!pRegimeValid(v.regime)||!/^\d{4}-\d{2}-01$/.test(v.start||'')||v.start<(e.join||'').slice(0,7)+'-01'||!note)return err('Indica régimen, vigencia mensual desde el ingreso y sustento.');
 if(pRegimeValid(old)&&pRegimeRank[v.regime]<pRegimeRank[old])return err('No se permite reducir el régimen registrado del trabajador desde esta opción.');
 if((state.workerRegimes||[]).some(x=>x.employee===id&&x.start>=v.start))return err('La vigencia debe ser posterior a las regularizaciones existentes.');
 if(state.runs.some(p=>!['Borrador','Anulada'].includes(p.status)&&p.month>=v.start.slice(0,7)&&p.lines.some(l=>l.employee===id)))return err('La vigencia debe ser posterior a las planillas aprobadas del trabajador.');
 (state.workerRegimes||(state.workerRegimes=[])).push({employee:id,regime:v.regime,start:v.start,note,recordedAt:new Date().toISOString()});persist();render();employeeDetail(id);toast('Regularización guardada; recalcula los borradores si corresponde.')
}
function pLoadDemo(){
 state=api.read();if(state.employees.some(e=>e.personalDemo)){toast('El ejemplo ya está disponible.');return}
 const e={id:uid(),first:'Andrea',last:'Torres (demo)',docType:'DNI',doc:'DEMO-PERSONAL',join:'2026-01-01',status:'Activo',area:'Administración',role:'Asistente administrativa',center:'Administración',site:'Oficina principal',access:'',personalDemo:true,daysOfWeek:[1,2,3,4,5],weekDays:5,dailyHours:8,shiftStart:'08:00',shiftEnd:'17:00',breakDefault:60};
 if(!pCompanyRegimeAt(e.join)){if(!state.employees.length&&!pCompanyHistory().length)state.laborRegimes=[{start:e.join,regime:'Microempresa (REMYPE)',reference:'Ejemplo · sin acreditación real',note:'Configuración de demostración',demo:true}];else return toast('Configura primero una vigencia de empresa para el ejemplo.')};let inherited=pCompanyRegimeAt(e.join);if(!pRegimeValid(inherited?.regime))return toast('Verifica el régimen de empresa antes de cargar el ejemplo.');pEnsureCompanyHistory();state.employees.push(e);state.contracts.push({id:uid(),employee:e.id,type:'Indeterminado',regime:inherited.regime,regimeOrigin:'empresa',start:e.join,end:'',schedule:'Completa',hours:40});
 state.comps.push({id:uid(),employee:e.id,start:e.join,amount:1500,frequency:'Mensual',pension:'ONP',method:'Transferencia bancaria'});
 state.marksPE=state.marksPE||[];for(const d of pDates(pMonthDefault).filter(d=>pPlanned(e,d)))state.marksPE.push(pStandardMark(e,d));
 pMonth=pMonthDefault;pWorker=e.id;pPayrollWorker=e.id;persist();render();toast('Ejemplo de noviembre cargado.');
}
function pStandardMark(e,d){return {employee:e.id,date:d,status:'Presente',entry:e.shiftStart||'08:00',out:pEnd(e),breakMin:e.breakDefault??60,ordinary:dailyHours(e),ot:0,late:0,early:0,approved:true,note:'Simulación de horario',plannedStart:e.shiftStart||'08:00',plannedEnd:pEnd(e),plannedHours:dailyHours(e)}}
function pOverview(){
 const e=activeEmps().find(x=>x.personalDemo)||pWorkerObj();
 if(!e)return pNoWorker();
 const period=e.personalDemo?pMonthDefault:today().slice(0,7),calc=payrollCalc(e,period),marks=(state.marksPE||[]).filter(x=>x.employee===e.id&&x.date.startsWith(period)&&x.approved);
 app.innerHTML='<div class="p-summary">'+pStat('Trabajadores',activeEmps().length,'Activos','blue','<button class="p-stat-action" onclick="newEmployee()" title="Nuevo trabajador" aria-label="Nuevo trabajador">+ Nuevo</button>')+pStat('Asistencia',marks.filter(x=>x.status==='Presente').length,'Días del período','ok','<button class="p-stat-action" onclick="go(\'rrhh-asistencia\')" title="Ver asistencia" aria-label="Ver asistencia">Ver</button>')+pStat('Faltas',marks.filter(x=>x.status==='Falta').length,'Aprobadas','bad')+pStat('Planillas',state.runs.length,'Períodos registrados')+pStat('Por pagar',money(state.runs.filter(x=>x.status!=='Borrador').reduce((a,p)=>a+sum(p,l=>Math.max(0,net(l)-l.paid)),0)),'Saldo en Personal','warn')+'</div>'+
 '<div class="p-dashboard"><div class="p-card"><div class="p-top"><div><h2>'+(e.personalDemo?'Trabajador de ejemplo':'Trabajador seleccionado')+'</h2><p>'+esc(pMonthLabel(period))+' · '+esc(pWorkerRegimeAt(e.id,period+'-'+daysMonth(period)))+'</p></div><span class="p-demo">'+(e.personalDemo?'Simulación':'Vista previa')+'</span></div><div class="p-person" style="margin-top:15px">'+person(e)+'</div><div class="p-salary">'+money(comp(e.id)?.amount)+'</div>'+pKv('Jornada',pWeek(e).map(d=>pDays[(d+6)%7]).join(' · '))+pKv('Horario',esc(e.shiftStart||'08:00')+' — '+esc(pEnd(e))+' · '+dailyHours(e)+' h')+pKv('Vínculo laboral','Planilla · '+esc(comp(e.id)?.frequency||'Mensual'))+pKv('Pensión',esc(comp(e.id)?.pension||'Por definir'))+'<div class="p-actions" style="margin-top:14px"><button class="primary" onclick="go(\'rrhh-nomina\')">Simular planilla</button><button onclick="employeeDetail(\''+e.id+'\')">Ver trabajador</button>'+(!e.personalDemo?'<button onclick="pLoadDemo()">Cargar ejemplo S/ 1,500</button>':'')+'</div></div>'+
 '<div class="p-card"><h2>Estimación de pago</h2><p>Con las marcaciones aprobadas del mes</p>'+pKv('Sueldo base',money(calc?.base))+pKv('Ingresos adicionales',money(calc?.income))+pKv('Descuentos',money(calc?.deduct))+'<div class="p-total"><span>Neto estimado</span><b>'+money(calc?net(calc):0)+'</b></div><p class="p-note">ONP elegido para el ejemplo; es editable. Cobertura de salud y otros conceptos requieren confirmar la situación de cada trabajador.</p></div></div>'+
 '<div class="p-shortcuts">'+[['rrhh-empleados','Trabajadores','Ficha laboral, contratos y pagos','users'],['rrhh-asistencia','Asistencia','Calendario, marcaciones y horarios','clock'],['rrhh-nomina','Planillas','Calcular, revisar y aprobar','file'],['rrhh-remuneraciones','Remuneraciones','Sueldos y conceptos','wallet'],['rrhh-vacaciones','Vacaciones y permisos','Solicitudes y fechas','calendar'],['rrhh-adelantos','Adelantos y préstamos','Desembolsos y cuotas','wallet']].map(([k,t,d,i])=>'<button class="p-shortcut" onclick="go(\''+k+'\')"><span class="glyph">'+ic(i)+'</span><div><strong>'+t+'</strong><small>'+d+'</small></div></button>').join('')+'</div>';
}
function pInfo(e,d){let x=pMark(e,d),leave=pLeave(e,d),plan=pPlanned(e,d);if(x){let c=x.status==='Falta'?'bad':x.status==='Presente'?(x.late||x.early||!x.approved?'warn':'ok'):'blue';return {x,plan,tag:!x.approved?'Por aprobar':x.status==='Presente'?(x.late||x.early?'Incidencia':'Presente'):x.status,c}}if(leave)return{plan,tag:leave.type,c:'blue'};return{plan,tag:plan?'Sin marca':'Libre',c:plan?'':'off'}}
function pAttendanceIndividual(){
 const e=pWorkerObj();if(!e)return pNoWorker();pWorker=e.id;
 const dates=pDates(pMonth),marks=(state.marksPE||[]).filter(x=>x.employee===e.id&&x.date.startsWith(pMonth)),a=marks.filter(x=>x.approved),planned=dates.filter(d=>pPlanned(e,d)).length;
 const stats='<div class="p-summary">'+pStat('Días presentes',a.filter(x=>x.status==='Presente').length+' / '+planned,'Días programados','ok')+pStat('Horas efectivas',pHrs(a.filter(pComplete).reduce((s,x)=>s+pMarkCalc(e,x).worked,0)),'Aprobadas','blue')+pStat('Horas extra',round(a.reduce((s,x)=>s+Number(x.ot||0),0))+' h','Autorizadas','ok')+pStat('Tardanzas / retiros',a.reduce((s,x)=>s+Number(x.late||0)+Number(x.early||0),0)+' min','Aprobados','warn')+pStat('Faltas',a.filter(x=>x.status==='Falta').length,'Pendientes: '+marks.filter(x=>!x.approved).length,'bad')+'</div>';
 const workerActions='<button onclick="pSchedule(\''+e.id+'\')">Editar horario</button><button class="primary" onclick="pEditMark(\''+e.id+'\',\''+pMonth+'-01\')">+ Marcación</button>';
 const filters='<div class="p-panel"><div class="p-top"><div class="p-actions">'+pWorkerSelect(e.id,'pWorker=this.value;render()')+pMonthControl()+'</div><div class="p-actions"><button onclick="pFillMonth()" '+(pLocked(pMonth)?'disabled':'')+'>Simular mes completo</button>'+(marks.some(x=>!x.approved&&(x.status!=='Presente'||pComplete(x)))&&!pLocked(pMonth)?'<button onclick="pApproveMarks()">Aprobar pendientes</button>':'')+'<button onclick="pGoPayroll()">Ver planilla</button>'+workerActions+'</div></div><div class="p-tabs">'+['Calendario','Detalle diario','Horarios','Incidencias'].map(t=>'<button class="'+(pAttTab===t?'on':'')+'" onclick="pAttTab=\''+t+'\';render()">'+t+'</button>').join('')+'</div></div>';
 let content='';
 if(pAttTab==='Calendario'){
  let before=(pDow(dates[0])+6)%7;
  const cells=pDays.map(d=>'<div class="p-weekday">'+d+'</div>').join('')+'<div></div>'.repeat(before)+dates.map(d=>{let a=pInfo(e,d);return '<button class="p-day '+a.c+'" title="'+d+' · '+esc(a.tag)+'" onclick="pEditMark(\''+e.id+'\',\''+d+'\')"><b>'+Number(d.slice(-2))+'</b>'+pStatus(a.tag,a.c)+(a.x?.status==='Presente'?'<small>'+esc(a.x.entry)+' – '+esc(a.x.out)+'</small>':a.plan&&a.c===''?'<small>'+esc(e.shiftStart||'08:00')+'</small>':'')+'</button>'}).join('');
  content='<div class="p-calendar-layout"><div class="p-panel"><div class="p-top"><h2 style="text-transform:capitalize">'+esc(pMonthLabel(pMonth))+'</h2><span class="p-demo">'+(pLocked(pMonth)?'Período cerrado':'Selecciona un día para editar')+'</span></div><div class="p-daygrid">'+cells+'</div><div class="p-legend">'+pStatus('Presente','ok')+pStatus('Incidencia','warn')+pStatus('Falta','bad')+pStatus('Vacaciones / licencia','blue')+pStatus('Libre')+'</div></div>'+pCard('Horario del trabajador',person(e)+pKv('Entrada',esc(e.shiftStart||'08:00'))+pKv('Salida',esc(pEnd(e)))+pKv('Refrigerio',(e.breakDefault??60)+' min')+pKv('Jornada',dailyHours(e)+' h / día')+pKv('Días',pWeek(e).map(d=>pDays[(d+6)%7]).join(', '))+'<button class="primary" style="width:100%;margin-top:12px" onclick="pSchedule(\''+e.id+'\')">Modificar horario</button><p class="p-note">Selecciona una fecha para simular una falta, tardanza, salida anticipada u horas extra. Solo las marcaciones aprobadas afectan el cálculo.</p>')+'</div>';
 }else if(pAttTab==='Detalle diario'){
  content='<div class="p-panel"><div class="p-top"><h2>Marcaciones e incidencias</h2><span class="muted">'+dates.length+' días</span></div><div class="p-scroll"><table class="p-gridtable"><thead><tr>'+['Fecha','Horario','Entrada','Sale a refrigerio','Retorna','Salida','Horas efectivas','Extras aprob.','Tardanza (min)','Retiro (min)','Estado',''].map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+dates.map(d=>{let a=pInfo(e,d),x=a.x;return '<tr><td><b>'+fmt(d)+'</b><small class="sub">'+pDays[(pDow(d)+6)%7]+'</small></td><td>'+(a.plan?esc(x?.plannedStart||e.shiftStart||'08:00')+' – '+esc(x?.plannedEnd||pEnd(e)):'Libre')+'</td><td>'+esc(x?.entry||'—')+'</td><td>'+esc(x?.lunchOut||'—')+'</td><td>'+esc(x?.lunchIn||'—')+'</td><td>'+esc(x?.out||'—')+'</td><td>'+(pComplete(x)?pHrs(pMarkCalc(e,x).worked):'—')+'</td><td>'+esc(x?.ot??'—')+'</td><td>'+esc(x?.late??'—')+'</td><td>'+esc(x?.early??'—')+'</td><td>'+pStatus(a.tag,a.c)+'</td><td><button class="p-rowbutton" onclick="pEditMark(\''+e.id+'\',\''+d+'\')">Editar</button></td></tr>'}).join('')+'</tbody></table></div></div>';
 }else if(pAttTab==='Horarios'){
  content='<div class="p-panel"><div class="p-top"><h2>Horarios semanales</h2></div><div class="p-scroll"><table class="p-gridtable"><thead><tr><th class="freeze">Trabajador</th>'+pDays.map(x=>'<th>'+x+'</th>').join('')+'<th>Hrs/sem.</th><th></th></tr></thead><tbody>'+activeEmps().map(w=>'<tr><td class="freeze">'+person(w)+'</td>'+[1,2,3,4,5,6,0].map(day=>'<td>'+pStatus(pWeek(w).includes(day)?(w.shiftStart||'08:00')+'–'+pEnd(w):'Libre',pWeek(w).includes(day)?'blue':'')+'</td>').join('')+'<td>'+dailyHours(w)*pWeek(w).length+'</td><td><button class="p-rowbutton" onclick="pSchedule(\''+w.id+'\')">Editar</button></td></tr>').join('')+'</tbody></table></div></div>';
 }else{
  const inc=state.attendance.filter(x=>x.employee===e.id&&x.date.startsWith(pMonth));
  content='<div class="p-panel"><div class="p-top"><h2>Incidencias registradas</h2><button onclick="attendanceForm()">+ Incidencia</button></div><div class="p-scroll"><table class="p-gridtable"><thead><tr><th>Fecha</th><th>Tipo</th><th>Detalle</th><th>Estado</th><th>Acción</th></tr></thead><tbody>'+marks.filter(x=>x.status==='Falta'||x.late||x.early||x.ot||!x.approved).map(x=>'<tr><td>'+fmt(x.date)+'</td><td>'+esc(x.status)+'</td><td>'+x.late+' min tarde · '+(x.early||0)+' min retiro · '+x.ot+' h extra</td><td>'+pStatus(x.approved?'Aprobada':'Pendiente',x.approved?'ok':'warn')+'</td><td><button class="p-rowbutton" onclick="pEditMark(\''+e.id+'\',\''+x.date+'\')">Editar</button></td></tr>').join('')+inc.map(x=>'<tr><td>'+fmt(x.date)+'</td><td>'+esc(x.type)+'</td><td>'+x.qty+' '+esc(x.unit)+'</td><td>'+pStatus(x.approved?'Aprobada':'Pendiente',x.approved?'ok':'warn')+'</td><td><button onclick="attendanceForm(\''+x.id+'\')">Editar</button><button onclick="approveInc(\''+x.id+'\')">'+(x.approved?'Reabrir':'Aprobar')+'</button></td></tr>').join('')+(!inc.length&&!marks.some(x=>x.status==='Falta'||x.late||x.early||x.ot||!x.approved)?'<tr><td colspan="5" class="empty">Sin incidencias en el período.</td></tr>':'')+'</tbody></table></div><p class="p-note" style="padding:0 12px 12px">Las incidencias manuales de licencia y otros ajustes requieren revisión en planilla. Las faltas y el sobretiempo se calculan desde las marcaciones.</p></div>';
 }
 app.innerHTML=stats+filters+content;
}
function pSchedule(id){let e=emp(id);modal('Horario · '+name(e),'<form id="form" onsubmit="event.preventDefault();pSaveSchedule(\''+id+'\')"><div class="fields">'+field('Entrada','shiftStart',e.shiftStart||'08:00','time','w4','required')+field('Salida','shiftEnd',pEnd(e),'time','w4','required')+field('Refrigerio (min)','breakDefault',e.breakDefault??60,'number','w4','min="0" max="300" required')+'</div><h3 style="margin:14px 0 8px">Días laborables</h3><div class="p-days">'+[1,2,3,4,5,6,0].map(d=>'<label><input type="checkbox" name="day" value="'+d+'" '+(pWeek(e).includes(d)?'checked':'')+'>'+pDays[(d+6)%7]+'</label>').join('')+'</div><div id="pSchedulePreview" class="p-form-preview"></div><p class="p-note">El horario se aplica a nuevas marcaciones. Puedes conservar los registros históricos o aplicar el horario al mes de simulación.</p><label class="p-inline"><input type="checkbox" name="apply" '+(pLocked(pMonth)?'disabled':'')+'> Recalcular incidencias del horario en '+esc(pMonthLabel(pMonth))+'</label><div id="error" class="error"></div></form>','<button onclick="closeModal()">Cancelar</button><button class="primary" form="form" type="submit">Guardar horario</button>');$('form').oninput=pSchedulePreview;pSchedulePreview()}
function pSchedulePreview(){let f=$('form'),v=fv(),d=new FormData(f).getAll('day').length,h=(mins(v.shiftEnd)-mins(v.shiftStart)-Number(v.breakDefault))/60;$('pSchedulePreview').innerHTML='<div><span>Horas por día</span><b>'+round(Math.max(0,h))+' h</b></div><div><span>Horas por semana</span><b>'+round(Math.max(0,h*d))+' h</b></div>'}
function pSaveSchedule(id){let v=fv(),e=emp(id),days=new FormData($('form')).getAll('day').map(Number),hours=(mins(v.shiftEnd)-mins(v.shiftStart)-Number(v.breakDefault))/60;if(!days.length||!Number.isFinite(hours)||hours<=0||hours>8||hours*days.length>48)return err('Revisa días, horario y jornada máxima de 48 horas semanales.');Object.assign(e,{shiftStart:v.shiftStart,shiftEnd:v.shiftEnd,breakDefault:Number(v.breakDefault),dailyHours:hours,weekDays:days.length,daysOfWeek:days});if(v.apply&&!pLocked(pMonth)){for(let x of (state.marksPE||[]).filter(x=>x.employee===id&&x.date.startsWith(pMonth))){if(x.status==='Presente'){let q=pMarkCalc(e,{...x,plannedStart:e.shiftStart,plannedEnd:e.shiftEnd,plannedHours:hours,plannedBreak:e.breakDefault});Object.assign(x,q,{ot:Math.min(Number(x.ot)||0,q.availableExtra),plannedStart:e.shiftStart,plannedEnd:e.shiftEnd,plannedHours:hours,plannedBreak:e.breakDefault,approved:false,note:'Horario modificado; requiere aprobación'})}}}persist();closeModal();render();toast('Horario guardado.')}
function pFillMonth(){let e=pWorkerObj();if(!e||pLocked(pMonth))return;let dates=pDates(pMonth).filter(d=>pPlanned(e,d)&&!pMark(e,d)&&!pLeave(e,d));if(!dates.length)return toast('No hay días programados sin marcación.');if(!confirm('¿Crear '+dates.length+' marcaciones de ejemplo aprobadas para '+name(e)+'? No se alteran los registros existentes.'))return;state.marksPE=state.marksPE||[];dates.forEach(d=>state.marksPE.push(pStandardMark(e,d)));persist();render();toast(dates.length+' marcaciones simuladas.')}
function pApproveMarks(){let e=pWorkerObj(),a=(state.marksPE||[]).filter(x=>x.employee===e.id&&x.date.startsWith(pMonth)&&!x.approved&&(x.status!=='Presente'||pComplete(x)));if(!a.length||pLocked(pMonth))return;if(!confirm('¿Aprobar las '+a.length+' marcaciones pendientes del período?'))return;for(let x of a)x.approved=true;persist();render();toast('Marcaciones aprobadas.')}
function pMarkCalc(e,v){
 let hours=Number(v.plannedHours)||dailyHours(e),start=v.plannedStart||e.shiftStart||'08:00',end=v.plannedEnd||pEnd(e),plannedBreak=Number(v.plannedBreak??e.breakDefault??60);
 const blank={ordinary:0,worked:0,late:0,early:0,availableExtra:0,breakOver:0,shortage:0,fulfilled:false};
 if(v.status!=='Presente'||!v.entry)return blank;
 let a=mins(v.entry),late=Math.max(0,a-mins(start));if(!v.out)return {...blank,late};
 let b=mins(v.out),refrigerio=v.lunchOut&&v.lunchIn?mins(v.lunchIn)-mins(v.lunchOut):Number(v.breakMin||0),duration=b-a-refrigerio;
 if(!Number.isFinite(duration)||duration<0)return blank;
 return {ordinary:round(Math.max(0,Math.min(duration/60,hours))),worked:round(duration/60),late,early:Math.max(0,mins(end)-b),availableExtra:round(Math.max(0,duration/60-hours)),breakOver:Math.max(0,refrigerio-plannedBreak),shortage:Math.max(0,Math.round(hours*60-duration)),fulfilled:duration>=Math.round(hours*60)};
}
function pEditMark(id,d){
 let e=emp(id),existing=pMark(e,d),x=existing||{},closed=pLocked(d.slice(0,7)),leave=pLeave(e,d);
 modal('Asistencia · '+fmt(d),'<form id="form" onsubmit="event.preventDefault();pSaveMark(\''+id+'\',\''+d+'\')"><div class="p-inline">'+person(e)+' '+pStatus(closed?'Período cerrado':x.approved?'Aprobada':'Por revisar',closed?'warn':'blue')+'</div><div class="fields" style="margin-top:12px">'+field('Fecha','date',d,'date','w6','readonly')+sel('Tipo de jornada','workKind',['Ordinaria','Feriado sin sustitución','Descanso sin sustitución','Feriado compensado','Descanso compensado'],x.workKind||'Ordinaria','w6')+sel('Estado','status',['Presente','Falta','Descanso','Licencia','Vacaciones','Feriado'],x.status||(leave?'Vacaciones':pPlanned(e,d)?'Presente':'Descanso'),'w6')+field('Entrada','entry',existing?(x.entry||''):(e.shiftStart||'08:00'),'time','w6')+field('Salida del trabajo','out',existing?(x.out||''):pEnd(e),'time','w6')+field('Salida a refrigerio','lunchOut',x.lunchOut||'','time','w6')+field('Retorno de refrigerio','lunchIn',x.lunchIn||'','time','w6')+field('Refrigerio manual (min)','breakMin',x.breakMin??e.breakDefault??60,'number','w12','min="0" max="300"')+'</div><p class="p-note">Cuando registres ambas horas de refrigerio, la duración se calcula automáticamente. Si no hay horas registradas, puedes consignar los minutos manualmente.</p><div id="pMarkPreview" class="p-form-preview"></div><label class="p-inline" style="margin-top:12px"><input type="checkbox" name="authorizeExtra" '+(x.ot>0?'checked':'')+'> Autorizar horas extra detectadas</label><label class="p-inline" style="margin-top:12px"><input type="checkbox" name="approved" '+(x.approved===true?'checked':'')+'> Aprobar marcación completa</label>'+area('Observación (motivo del ajuste)','note',existing?'':'')+(x.punches?.length?'<p class="p-note">Marcaciones originales: '+x.punches.map(p=>esc(p.time)).join(' · ')+'</p>':'')+'<div id="error" class="error"></div></form>','<button onclick="closeModal()">'+(closed?'Cerrar':'Cancelar')+'</button>'+(closed?'':'<button class="primary" form="form" type="submit">Guardar asistencia</button>'),true);
 $('form').oninput=()=>pMarkPreview(e,x);pMarkPreview(e,x);
}
function pMarkPreview(e,x){
 let f=$('form'),present=f.elements.status.value==='Presente';
 for(let n of ['entry','out','lunchOut','lunchIn','authorizeExtra'])f.elements[n].disabled=!present;
 let a=f.elements.lunchOut.value,b=f.elements.lunchIn.value;
 if(a&&b)f.elements.breakMin.value=Math.max(0,mins(b)-mins(a));
 f.elements.breakMin.disabled=!present||!!(a&&b);
 let v=fv();v.breakMin=f.elements.breakMin.value;let q=pMarkCalc(e,{...x,...v}),full=present&&v.entry&&v.out;
 f.elements.approved.disabled=present&&!full;if(f.elements.approved.disabled)f.elements.approved.checked=false;
 $('pMarkPreview').innerHTML=[['Refrigerio',present?Number(v.breakMin||0)+' min':'—'],['Horas efectivas',full?pHrs(q.worked):'—'],['Jornada',full?(q.fulfilled?'Cumplida':'Incompleta'):'—'],['Tardanza',q.late+' min'],['Retiro temprano',q.early+' min'],['Extra detectada',pHrs(q.availableExtra)]].map(([t,n])=>'<div><span>'+t+'</span><b>'+n+'</b></div>').join('');
}
function pSaveMark(id,d){
 if(pLocked(d.slice(0,7)))return err('Período cerrado.');
 let e=emp(id),v=fv(),old=pMark(e,d),form=$('form'),p={plannedStart:old?.plannedStart||e.shiftStart||'08:00',plannedEnd:old?.plannedEnd||pEnd(e),plannedHours:old?.plannedHours||dailyHours(e),plannedBreak:old?.plannedBreak??e.breakDefault??60},present=v.status==='Presente';
 if(old&&!v.note?.trim())return err('Indica el motivo del ajuste.');
 if(present){
  v.breakMin=Number(form.elements.breakMin.value||0);
  if(!v.entry||(!v.out&&v.approved))return err('La entrada es obligatoria; para aprobar debe existir salida.');
  let a=mins(v.entry),b=v.out?mins(v.out):null,lo=v.lunchOut?mins(v.lunchOut):null,li=v.lunchIn?mins(v.lunchIn):null;
  if(li!==null&&lo===null)return err('Registra primero la salida a refrigerio.');
  if(lo!==null&&(lo<a||(b!==null&&lo>b)))return err('Revisa la hora de salida a refrigerio.');
  if(li!==null&&(li<lo||(b!==null&&li>b)))return err('Revisa la hora de retorno de refrigerio.');
  if(b!==null&&lo!==null&&li===null)return err('Falta el retorno de refrigerio antes de la salida.');
  if(lo!==null&&li!==null)v.breakMin=li-lo;
  if(b!==null&&(b<a||b-a<v.breakMin))return err('Revisa entrada, salida y refrigerio.');
 }
 if(v.status==='Falta'&&!pPlanned(e,d))return err('El día no está programado.');
 if(v.status==='Falta'&&pLeave(e,d))return err('Hay una licencia o vacaciones programadas para esa fecha.');
 let q=pMarkCalc(e,{...p,...v});
 let x={...old,employee:id,date:d,status:v.status,workKind:v.workKind||'Ordinaria',entry:present?v.entry:'',lunchOut:present?v.lunchOut||'':'',lunchIn:present?v.lunchIn||'':'',out:present?v.out||'':'',breakMin:present?Number(v.breakMin||0):0,...p,...q,ot:present&&v.out&&v.authorizeExtra?q.availableExtra:0,approved:!!v.approved&&(!present||!!v.out),note:v.note,audit:[...(old?.audit||[]),{date:new Date().toISOString(),before:old?{entry:old.entry,lunchOut:old.lunchOut,lunchIn:old.lunchIn,out:old.out,status:old.status,ot:old.ot,approved:old.approved}:null,note:v.note}]};
 state.marksPE=(state.marksPE||[]).filter(x=>x.employee!==id||x.date!==d);state.marksPE.push(x);persist();closeModal();render();toast('Asistencia guardada.');
}
// Remunerations are effective-dated agreements; the same editor is used from the worker and list.
function pCompAt(id,date=today()){return state.comps.filter(x=>x.employee===id&&x.start<=date).sort((a,b)=>b.start.localeCompare(a.start))[0]}
function pWorkerSalaryCell(e){let r=pCompAt(e.id);return r?money(r.amount):e.status==='Activo'?'<button class="link" onclick="event.stopPropagation();pEditSalary(\''+esc(e.id)+'\',\'new\')">Configurar</button>':'—'}
function pRemunerations(){
 let es=state.employees.filter(e=>matches(e)&&(filter==='Todos'||filter==='Con remuneración'&&e.status==='Activo'&&pCompAt(e.id)||filter==='Sin remuneración'&&e.status==='Activo'&&!pCompAt(e.id)||filter==='Cesados'&&e.status==='Cesado'));
 let active=activeEmps(),configured=active.filter(e=>pCompAt(e.id)),missing=active.length-configured.length;
 const rh=pRhRoster().filter(e=>matches(e)&&(filter==='Todos'||filter==='Con remuneración'&&e.status==='Activo'&&e.amount!=null||filter==='Sin remuneración'&&e.status==='Activo'&&e.amount==null||filter==='Cesados'&&e.status==='Finalizado'));
 const bar=listbar('Remuneración','pChooseSalary()',['Todos','Con remuneración','Sin remuneración','Cesados'],'Buscar trabajador, documento o área…').replace('<button class="black"','<button onclick="go(\'rrhh-empleados\')">Trabajadores</button><button onclick="pPreparePayment()">Preparar pago</button><button class="black"');
 app.innerHTML=metrics(metric('Sueldo base mensual',money(configured.reduce((s,e)=>s+Number(pCompAt(e.id).amount||0),0)),'Solo planilla · bases vigentes','wallet'),metric('Con remuneración',configured.length,'Planilla activa','users','green'),metric('Sin remuneración',missing,'Planilla por configurar','file','amber'),metric('Programadas',active.filter(e=>state.comps.some(r=>r.employee===e.id&&r.start>today())).length,'Vigencias futuras','calendar'))+'<section class="card listcard p-salary-list">'+bar+table(['Trabajador','Tipo de personal','Importe pactado','Frecuencia / condición','Vigente desde','Estado',''],es.map(e=>{
  let r=pCompAt(e.id),future=state.comps.some(x=>x.employee===e.id&&x.start>today()),status=e.status==='Cesado'?badge('Cesado'):r?badge('Vigente','green'):future?badge('Programada','blue'):badge('Sin remuneración','amber');
  return rowClick(e.id,'pSalaryDetail','<td>'+person(e)+'<span class="sub p-salary-area">'+esc(e.area||'Sin área')+'</span></td><td>'+badge('Planilla','blue')+'</td><td><b>'+(r?money(r.amount):'—')+'</b></td><td>'+esc(r?.frequency||'—')+'</td><td>'+(r?fmt(r.start):'—')+'</td><td>'+status+'</td><td><div class="p-salary-actions">'+(e.status==='Activo'?'<button class="link" onclick="event.stopPropagation();pEditSalary(\''+esc(e.id)+'\',\''+(r?'edit':'new')+'\')">'+(r?'Editar':'Configurar')+'</button>':'')+'<button class="link" onclick="event.stopPropagation();pSalaryDetail(\''+esc(e.id)+'\')">Historial</button>'+(e.status==='Activo'&&r?'<button class="link p-pay-link" onclick="event.stopPropagation();pPreparePayment(\''+esc(e.id)+'\')">Preparar pago</button>':'')+'</div></td>');
 }).join('')+rh.map(pRhSalaryRow).join(''))+footer(es.length+rh.length)+'</section>';
}
function pSalaryDetail(id){employeeDetail(id,'Remuneración')}
function pSalaryHistoryActions(e,r){
 if(e.status!=='Activo')return '';
 return '<div class="p-salary-actions end">'+(r?'<button type="button" class="link" onclick="pEditSalary(\''+esc(e.id)+'\',\'edit\',true)">Editar vigente</button><button type="button" class="link p-pay-link" onclick="pPreparePayment(\''+esc(e.id)+'\')">Preparar pago</button>':'')+'<button type="button" class="link" onclick="compForm(\''+esc(e.id)+'\')">+ '+(r?'Nueva vigencia':'Nueva remuneración')+'</button></div>'
}

function pChooseSalary(){
 state=api.read();let es=activeEmps(),rh=pRhRoster().filter(x=>x.status==='Activo'||x.status==='Sin ficha');
 if(!es.length&&!rh.length){modal('Nueva remuneración','<p class="empty">Primero registra un trabajador activo.</p>','<button onclick="closeModal()">Cancelar</button><button class="primary" onclick="closeModal();go(\'rrhh-empleados\')">Ir a trabajadores</button>');return}
 modal('Nueva remuneración','<div class="fields">'+sel('Trabajador','salaryWorker',[['','Seleccionar trabajador'],...es.map(e=>[e.id,name(e)+' · '+e.doc+' · Planilla']),...rh.map(e=>['rh:'+e.provider,e.displayName+' · '+e.provider+' · RH'])],'','w12')+'</div>','<button onclick="closeModal()">Cancelar</button><button class="primary" id="pSalaryContinue" disabled>Continuar</button>');
 $('modal').classList.add('p-salary-modal');
 let input=$('mb').querySelector('[name="salaryWorker"]'),button=$('pSalaryContinue');if(input&&button){input.onchange=()=>button.disabled=!input.value;button.onclick=()=>{if(input.value.startsWith('rh:'))pRhForm(input.value.slice(3));else if(input.value)pEditSalary(input.value,'new')}}
}
function pEditSalary(id,mode='edit',fromDetail=false){
 state=api.read();let e=emp(id);if(!e||e.status!=='Activo')return toast('Selecciona un trabajador activo.');let current=pCompAt(id),prior=current||comp(id)||{},edit=mode==='edit'&&!!current;
 let start=edit?current.start:[today(),e.join||today()].sort().at(-1);if(!edit&&state.comps.some(r=>r.employee===id&&r.start===start))start=PR.shift(start,1);
 const form='<form id="form" onsubmit="event.preventDefault();pSaveSalary(\''+esc(id)+'\',\''+(edit?'edit':'new')+'\','+fromDetail+')"><div class="p-salary-worker">'+person(e)+'<button type="button" class="link" onclick="pSalaryDetail(\''+esc(id)+'\')">Historial</button></div><div class="fields">'+
  field('Sueldo base mensual (S/)','amount',prior.amount??'','number','w6','required min="0" step="0.01"')+
  field('Vigente desde','start',start,'date','w6',edit?'required readonly':'required')+
  sel('Frecuencia de pago','frequency',['Mensual','Quincenal','Semanal'],prior.frequency||'Mensual','w6')+
  sel('Sistema pensionario','pension',['Por definir','ONP','AFP','No aplica'],prior.pension||'Por definir','w6')+
  sel('Medio de pago habitual','method',['Transferencia bancaria','Efectivo','Otro'],prior.method||'Transferencia bancaria','w6')+
  field('Moneda','currency','PEN · Sol peruano','text','w6','readonly')+'</div>'+
  '<details class="p-form-details"><summary>Datos adicionales de pago</summary><div class="fields">'+field('AFP / CUSPP (referencia)','pensionRef',prior.pensionRef||'','text','w4')+field('Banco del trabajador','bank',prior.bank||'','text','w4')+field('Cuenta del trabajador','account',prior.account||'','text','w4')+'</div></details>'+
  '<div class="p-form-preview" id="pSalaryPreview"></div><p class="p-note">Configura el sueldo acordado. El neto se calcula al preparar la planilla; guardar no genera un pago.</p><div id="error" class="error" role="alert"></div></form>';
 modal((edit?'Editar remuneración':'Nueva remuneración'),form,'<button type="button" onclick="'+(fromDetail?'pSalaryDetail(\''+esc(id)+'\')':'closeModal()')+'">Cancelar</button>'+(edit?'<button type="button" onclick="pEditSalary(\''+esc(id)+'\',\'new\','+fromDetail+')">Nueva vigencia</button>':'')+'<button class="primary" form="form" type="submit">Guardar remuneración</button>',true);
 $('modal').classList.add('p-salary-modal');$('form').oninput=pSalaryPreview;pSalaryPreview();
}
function pSalaryPreview(){
 let v=fv(),n=Number(v.amount);$('pSalaryPreview').innerHTML='<div><span>Base mensual</span><b>'+(v.amount!==''&&Number.isFinite(n)?money(n):'—')+'</b></div><div><span>Frecuencia de pago</span><b>'+esc(v.frequency||'—')+'</b></div><div><span>Neto por pagar</span><b>En planilla</b></div>'
}
function pSaveSalary(id,mode='new',fromDetail=false){
 let v=fv();state=api.read();let e=emp(id),r=pCompAt(id)||comp(id)||{};
 if(!e||e.status!=='Activo'||!v.start||v.start<e.join||v.amount===''||!Number.isFinite(+v.amount)||+v.amount<0||!['Mensual','Quincenal','Semanal'].includes(v.frequency)||!['Por definir','ONP','AFP','No aplica'].includes(v.pension))return err('Revisa el trabajador, la remuneración y la fecha de vigencia.');
 const existing=state.comps.find(x=>x.employee===id&&x.start===v.start);
 if(mode==='edit'&&(!existing||existing.id!==pCompAt(id)?.id))return err('Cambió la remuneración vigente. Vuelve a abrir el registro.');
 if(mode==='new'&&existing)return err('Ya existe una remuneración con esta vigencia. Edita ese registro si aún no está cerrado.');
 if(state.runs.some(p=>!['Borrador','Anulada'].includes(p.status)&&p.month>=v.start.slice(0,7)&&p.lines.some(l=>l.employee===id)))return err('La vigencia debe ser posterior a las planillas aprobadas.');
 let record={...r,...v,id:existing?.id||uid(),employee:id,amount:round(v.amount)};delete record.regime;delete record.currency;
 if(existing)state.comps=state.comps.map(x=>x.id===existing.id?record:x);else state.comps.push(record);
 persist();closeModal();render();toast('Remuneración guardada.');if(fromDetail)pSalaryDetail(id)
}
compForm=function(id){pEditSalary(id,'new',true)};
function pPreparePayment(id=''){
 state=api.read();if(id&&!pCompAt(id))return toast('Configura primero una remuneración vigente.');
 api.personalSelection={company:api.company(),target:'nomina',month:today().slice(0,7),worker:id,source:'Manual'};closeModal();go('rrhh-nomina')
}
function pLoans(){return state.loans||(state.loans=[])}
function pBalance(l){return round(l.amount-(l.applied||[]).reduce((s,x)=>s+x.amount,0))}
function pLoanDue(l,m){if(l.firstMonth>m||l.date>m+'-'+daysMonth(m)||l.status==='Cancelado')return 0;return Math.max(0,Math.min(pBalance(l),l.type==='Adelanto'?pBalance(l):l.installment))}
function pLoanPage(){let a=pLoans(),pending=a.filter(x=>x.status!=='Cancelado');const shown=a.filter(x=>matches({...x,workerName:name(emp(x.employee))}));app.innerHTML=metrics(metric('Adelantos pendientes',money(pending.filter(x=>x.type==='Adelanto').reduce((s,x)=>s+pBalance(x),0)),'Por descontar','wallet'),metric('Préstamos pendientes',money(pending.filter(x=>x.type==='Préstamo').reduce((s,x)=>s+pBalance(x),0)),'Saldo de capital','wallet'),metric('Recuperado',money(pending.reduce((s,x)=>s+x.amount-pBalance(x),0)),'Descuentos aprobados','check','green'),metric('Registros',a.length,'Desembolsos simulados','file'))+'<section class="card listcard">'+ listbar('Nuevo registro','pLoanForm()',[],'Buscar trabajador, tipo o estado…')+table(['Trabajador','Tipo','Fecha entrega','Importe','Cuota','Desde','Saldo','Estado',''],shown.map(x=>'<tr><td>'+(emp(x.employee)?person(emp(x.employee)):'Trabajador no disponible')+'</td><td>'+esc(x.type)+'</td><td>'+fmt(x.date)+'</td><td>'+money(x.amount)+'</td><td>'+money(x.installment)+'</td><td>'+esc(x.firstMonth)+'</td><td><b>'+money(pBalance(x))+'</b></td><td>'+pStatus(x.status==='Cancelado'?'Cancelado':pBalance(x)>0?'Pendiente':'Liquidado',pBalance(x)>0?'warn':'ok')+'</td><td><button class="link" onclick="pLoanForm(\''+x.id+'\')">Ver</button></td></tr>').join(''))+footer(shown.length)+'</section><p class="p-note">Los desembolsos son registros de demostración. Se consideran para descuento al generar o recalcular una planilla. El saldo se reduce al aprobar el descuento, sin registrar un egreso bancario real.</p>'}
function pLoanForm(id){let x=pLoans().find(l=>l.id===id)||{},locked=(x.applied||[]).length>0;modal(id?'Detalle de '+x.type.toLowerCase():'Nuevo adelanto o préstamo','<form id="form" onsubmit="event.preventDefault();pSaveLoan(\''+(id||'')+'\')"><div class="fields">'+sel('Trabajador','employee',byEmployee(),x.employee||pWorkerObj()?.id||'','w6')+sel('Tipo','type',['Adelanto','Préstamo'],x.type||'Adelanto','w6')+field('Fecha de desembolso','date',x.date||pMonthDefault+'-01','date','w6','required')+field('Importe (S/)','amount',x.amount||100,'number','w6','min="0.01" step="0.01" required')+field('Descontar desde','firstMonth',x.firstMonth||pMonthDefault,'month','w6','required')+field('Cuota mensual (S/)','installment',x.installment||100,'number','w6','min="0.01" step="0.01" required')+area('Motivo','note',x.note)+'</div><p class="p-note">Adelanto: se propone descontar el saldo completo. Préstamo: se propone la cuota mensual. La deducción requiere revisión en planilla.</p><div id="error" class="error"></div></form>','<button onclick="closeModal()">Cerrar</button>'+(!locked&&x.status!=='Cancelado'?'<button class="primary" form="form" type="submit">Guardar</button>':''));if(locked||x.status==='Cancelado')for(let f of $('form').elements)f.disabled=true}
function pSaveLoan(id){let v=fv(),old=pLoans().find(x=>x.id===id);if(old?.applied?.length||old?.status==='Cancelado')return err('Registro con descuentos aplicados.');if(!emp(v.employee)||!v.firstMonth||v.firstMonth<v.date.slice(0,7)||+v.amount<=0||+v.installment<=0)return err('Revisa trabajador, importe y período.');let x={...v,id:id||uid(),amount:round(v.amount),installment:v.type==='Adelanto'?round(v.amount):round(Math.min(+v.installment,+v.amount)),applied:old?.applied||[],status:'Pendiente'};state.loans=pLoans().filter(y=>y.id!==id);state.loans.unshift(x);persist();closeModal();render();toast('Registro guardado.')}
let pVacWorker='';
function pVacationReference(){
 let e=emp(pVacWorker)||activeEmps().find(x=>x.personalDemo)||activeEmps()[0];if(!e)return '';
 pVacWorker=e.id;let regime=pWorkerRegimeAt(e.id),todayISO=today(),annual=regime==='General'?30:['Microempresa (REMYPE)','Pequeña empresa (REMYPE)'].includes(regime)?15:0;
 let anniversary=new Date(e.join+'T12:00:00Z'),date=new Date(todayISO+'T12:00:00Z'),years=Math.max(0,date.getUTCFullYear()-anniversary.getUTCFullYear());anniversary.setUTCFullYear(anniversary.getUTCFullYear()+years);if(anniversary>date)years=Math.max(0,years-1);
 let used=state.benefits.filter(x=>x.employee===e.id&&x.type==='Vacaciones'&&['Gozado','Programado'].includes(x.status)).reduce((a,x)=>a+Number(x.days||0),0),estimate=Math.max(0,annual*years-used);
 return '<div class="p-card"><div class="p-top"><div><h2>Descanso vacacional</h2><p>'+esc(regime)+'</p></div><div class="p-actions">'+pWorkerSelect(e.id,'pVacWorker=this.value;render()')+'</div></div><div class="p-summary" style="margin-top:12px;grid-template-columns:repeat(auto-fit,minmax(125px,1fr))">'+pStat('Días por año',annual||'Por verificar','Referencia según régimen','blue')+pStat('Años completos',years,'Desde '+fmt(e.join))+pStat('Programados / gozados',used,'Días registrados')+pStat('Saldo teórico',annual?estimate:'—','Por confirmar','ok')+'</div><p class="p-note">Referencia por años completos de servicio; confirma récord vacacional, derechos anteriores y régimen aplicable. <a target="_blank" rel="noopener" href="https://www.gob.pe/institucion/sunafil/noticias/1159072-trabajas-en-una-mype-conoce-tus-derechos-laborales">Guía SUNAFIL</a>.</p></div>'
}
function pVacations(){let a=state.benefits.filter(x=>['Vacaciones','Permiso remunerado','Permiso sin goce','Descanso médico'].includes(x.type));const shown=a.filter(x=>matches({...x,workerName:name(emp(x.employee))}));app.innerHTML=metrics(metric('Programados',a.filter(x=>x.status==='Programado').length,'Aprobados','calendar','blue'),metric('Pendientes',a.filter(x=>x.status==='Pendiente').length,'Por revisar','clock','amber'),metric('Gozados',a.filter(x=>x.status==='Gozado').reduce((s,x)=>s+x.days,0)+' días','Descansos registrados','check','green'),metric('Solicitudes',a.length,'Todos los registros','users'))+pVacationReference()+'<section class="card listcard">'+ pWithListActions(listbar('Solicitud','pLeaveForm()',[],'Buscar trabajador, tipo o estado…'),'<button onclick="go(\'rrhh-beneficios\')">Otros beneficios</button>')+table(['Trabajador','Tipo','Desde','Hasta','Días calendario','Estado',''],shown.map(x=>'<tr><td>'+(emp(x.employee)?person(emp(x.employee)):'Trabajador no disponible')+'</td><td>'+esc(x.type)+'</td><td>'+fmt(x.date)+'</td><td>'+fmt(x.endDate||x.date)+'</td><td>'+x.days+'</td><td>'+pStatus(x.status,x.status==='Pendiente'?'warn':x.status==='Programado'||x.status==='Gozado'?'ok':'')+'</td><td><button class="link" onclick="pLeaveForm(\''+x.id+'\')">Ver / editar</button></td></tr>').join(''))+footer(shown.length)+'</section><p class="p-note">Las vacaciones pagadas aparecen en el calendario y no generan una falta automática. Se debe confirmar el derecho, saldo y efecto remunerativo de los permisos antes de aprobar la planilla.</p>'}
function pLeaveForm(id){let x=state.benefits.find(x=>x.id===id)||{};modal(id?'Detalle de solicitud':'Nueva solicitud','<form id="form" onsubmit="event.preventDefault();pSaveLeave(\''+(id||'')+'\')"><div class="fields">'+sel('Trabajador','employee',byEmployee(),x.employee||pWorkerObj()?.id||'','w6')+sel('Tipo','type',['Vacaciones','Permiso remunerado','Permiso sin goce','Descanso médico'],x.type||'Vacaciones','w6')+field('Desde','date',x.date||today(),'date','w6','required')+field('Hasta','endDate',x.endDate||x.date||today(),'date','w6','required')+sel('Estado','status',['Pendiente','Programado','Gozado','Rechazado'],x.status||'Pendiente','w6')+area('Observación','note',x.note)+'</div><div class="p-form-preview" id="pLeavePreview"></div><div id="error" class="error"></div></form>','<button onclick="closeModal()">Cancelar</button><button class="primary" form="form" type="submit">Guardar solicitud</button>');$('form').oninput=pLeavePreview;pLeavePreview()}
function pLeaveDays(v){return Math.floor((Date.parse(v.endDate)-Date.parse(v.date))/86400000)+1}
function pLeavePreview(){let d=pLeaveDays(fv());$('pLeavePreview').innerHTML='<div><span>Días calendario</span><b>'+Math.max(0,d||0)+'</b></div>'}
function pSaveLeave(id){let v=fv(),d=pLeaveDays(v);if(!emp(v.employee)||!Number.isFinite(d)||d<=0)return err('Revisa el trabajador y las fechas.');if(['Programado','Gozado'].includes(v.status)){if(state.benefits.some(x=>x.id!==id&&x.employee===v.employee&&['Vacaciones','Permiso remunerado','Permiso sin goce','Descanso médico'].includes(x.type)&&['Programado','Gozado'].includes(x.status)&&x.date<=v.endDate&&(x.endDate||x.date)>=v.date))return err('Hay una solicitud aprobada que se cruza con esas fechas.');if(state.runs.some(p=>!['Borrador','Anulada'].includes(p.status)&&p.month>=v.date.slice(0,7)&&p.month<=v.endDate.slice(0,7)))return err('Las fechas incluyen una planilla cerrada.');if((state.marksPE||[]).some(x=>x.employee===v.employee&&x.date>=v.date&&x.date<=v.endDate&&x.status==='Falta'&&x.approved))return err('Revisa primero las faltas aprobadas que se cruzan con esta solicitud.');}state.benefits=state.benefits.filter(x=>x.id!==id);state.benefits.unshift({...v,id:id||uid(),days:d,period:v.date.slice(0,7),amount:0});persist();closeModal();render();toast('Solicitud guardada.')}
function pSettings(){app.innerHTML='<div class="p-shortcuts">'+pCompanyLaborCard()+'<button class="p-shortcut" onclick="pMarkingSettings()"><span class="glyph">'+ic('clock')+'</span><div><strong>Marcaciones</strong><small>PersonalPRO, Kiosko y códigos</small></div></button>'+[['rrhh-contratos','Contratos','Tipos, fechas y jornadas','file'],['rrhh-conceptos','Conceptos de planilla','Ingresos, descuentos y aportes','wallet'],['rrhh-organizacion','Áreas y centros de costo','Asignación de personal','settings'],['rrhh-beneficios','Beneficios y liquidaciones','CTS, gratificaciones y bajas','calendar'],['rrhh-formulas','Fórmulas y reglas','Guía de cálculo y conexión de módulos','file']].map(([k,t,d,i])=>'<button class="p-shortcut" onclick="go(\''+k+'\')"><span class="glyph">'+ic(i)+'</span><div><strong>'+t+'</strong><small>'+d+'</small></div></button>').join('')+'</div>'}
// Preserve the existing Peruvian payroll review workflow and calculation snapshots.
payrollCalc=function(e,m,source='Asistencia'){
 if(!e)return null;
 let marks=state.marksPE||[],filtered=source==='Manual'?[]:marks.filter(x=>x.employee!==e.id||x.status!=='Falta'||!pLeave(e,x.date));
 const old=state.marksPE,originalContracts=state.contracts;state.marksPE=filtered;
 const adjustment=pWorkerRegimeRecord(e.id,m+'-'+daysMonth(m));
 if(adjustment)state.contracts=originalContracts.map(ct=>ct.employee===e.id?{...ct,regime:adjustment.regime}:ct);
 let l;try{l=basePayrollCalc(e,m)}finally{state.marksPE=old;state.contracts=originalContracts}
 if(!l)return null;
 let calc=l.calc||{},valid=filtered.filter(x=>x.employee===e.id&&x.approved&&x.date.startsWith(m)),early=valid.reduce((s,x)=>s+Number(x.early||0),0);
 // The existing engine handles absences and overtime. Deduct only non-overlapping early exits for approved marks.
 if(early){let deduction=l.items.find(x=>x.id==='c108')?.amount||0,rate=calc.salary/30/(calc.hours||8);setConcept(l,'c108',Math.min(l.base,deduction+early*rate/60));let affected=Math.max(0,l.base-(l.items.find(x=>x.id==='c108')?.amount||0)+(l.items.find(x=>x.id==='c002')?.amount||0));if(calc.pension==='ONP')setConcept(l,'c104',affected*.13);if(calc.pension==='AFP')setConcept(l,'c101',affected*.10);if(calc.regime!=='Microempresa (REMYPE)')setConcept(l,'c201',affected>0?Math.max(affected,calc.rmv)*.09:0);}
 calc.early=early;calc.source=source;
 const due=pLoans().filter(x=>x.employee===e.id).map(x=>({id:x.id,type:x.type,amount:pLoanDue(x,m)})).filter(x=>x.amount>0);
 l.loanAlloc=due;
 setConcept(l,'c106',due.filter(x=>x.type==='Adelanto').reduce((s,x)=>s+x.amount,0));
 setConcept(l,'c107',due.filter(x=>x.type==='Préstamo').reduce((s,x)=>s+x.amount,0));
 return recalcTotals(l)
};
function pPeriodWorkers(m=pMonth){const end=PR.endMonth(m),start=m+'-01';return state.employees.filter(e=>e.join<=end&&(!e.exit||e.exit>=start)&&!(e.status==='Cesado'&&!e.exit))}
function pRunCandidates(){return pPeriodWorkers().filter(e=>!pPayrollWorker||e.id===pPayrollWorker).map(e=>payrollCalc(e,pMonth,pSource)).filter(Boolean).map(l=>pmApplyPrepareReview(l,pMonth,pSource))}
function pPreviewBox(lines=pRunCandidates()){return pmCompactPreview(lines)}

const originalPayrollList=payroll;
payroll=function(){if(pPayrollWorker&&!emp(pPayrollWorker)){pPayrollWorker='';pInitialPayroll=false;}if(pPayrollWorker===''){let e=activeEmps().find(x=>x.personalDemo);if(e&&!pInitialPayroll){pPayrollWorker=e.id;}}pInitialPayroll=true;originalPayrollList();app.innerHTML=pPreviewBox()+app.innerHTML;}
let pInitialPayroll=true;
function pGenerateRun(){
 state=api.read();const existingApproved=state.runs.find(p=>p.month===pMonth&&!['Borrador','Anulada'].includes(p.status));const candidates=existingApproved?[]:pRunCandidates();if(!existingApproved&&(pPrepareRows(candidates).some(r=>!r.line)||!candidates.length))return toast('Completa la remuneración y contrato de los trabajadores seleccionados.');
 let existing=state.runs.find(p=>p.month===pMonth&&p.status!=='Anulada');if(existing){
   if(existing.status!=='Borrador'){pPrepareRun=false;render();runDetail(existing.id);return toast('El período ya está aprobado.')}
   if(!confirm('Ya existe una planilla en borrador. ¿Actualizar los trabajadores seleccionados con los datos y novedades vigentes?'))return;
   let lines=candidates;if(lines.some(l=>net(l)<0)||!lines.length)return toast('Revisa los importes de los trabajadores.');
   if(pPayrollWorker){let other=existing.lines.filter(l=>l.employee!==pPayrollWorker);if(other.length&&(existing.source||'Asistencia')!==pSource)return toast('La planilla existente usa otra fuente. Selecciona la misma fuente o recalcula todos los trabajadores.');lines=[...other,...lines];}Object.assign(existing,{source:pSource,lines,label:'Mensual'});persist();pPrepareRun=false;render();runDetail(existing.id);return;
 }
 let lines=candidates;if(!lines.length||lines.some(l=>net(l)<0))return toast('Revisa los trabajadores e importes.');let p={id:uid(),month:pMonth,label:'Mensual',source:pSource,status:'Borrador',lines};state.runs.unshift(p);persist();pPrepareRun=false;render();runDetail(p.id);
}
newRun=function(){pmPrepareReviews.clear();pPaymentTab='planillas';pPrepareRun=true;pMonth=today().slice(0,7);pPayrollWorker='';pSource='Manual';render();}
const pExistingRunDetail=runDetail;
runDetail=function(id){pExistingRunDetail(id);let p=state.runs.find(x=>x.id===id);if(!p||p.status!=='Borrador')return;let b=[...$('mf').querySelectorAll('button')].find(x=>x.textContent==='Actualizar desde asistencia');if(b){b.textContent='Recalcular borrador';b.onclick=()=>{if(!confirm('¿Recalcular la planilla con los datos vigentes? Se reemplazarán los ajustes manuales del borrador.'))return;p.lines=p.lines.map(l=>payrollCalc(emp(l.employee),p.month,p.source||'Asistencia')||l);persist();render();runDetail(id)}}}
approveRun=function(id){
 state=api.read();let p=state.runs.find(x=>x.id===id);if(!p||p.status!=='Borrador')return;
 if(p.lines.some(l=>{const r=pWorkerRegimeRecord(l.employee,p.month+'-'+daysMonth(p.month));return r&&l.calc?.regime!==r.regime}))return err('El régimen aplicable cambió. Recalcula el borrador antes de aprobar.');
 // Prevent a scheduled deduction from being posted twice or a loan balance from being overdrawn.
 for(let line of p.lines){let due=line.loanAlloc||[];for(let [type,code] of [['Adelanto','c106'],['Préstamo','c107']]){let value=round(line.items.find(x=>x.id===code)?.amount||0),sumDue=round(due.filter(x=>x.type===type).reduce((s,x)=>s+x.amount,0));if(due.some(x=>x.type===type)&&value!==sumDue)return err('Recalcula la planilla o conserva el descuento programado de '+type.toLowerCase()+'.');}if(due.some(x=>{let loan=pLoans().find(y=>y.id===x.id);return !loan||pLoanDue(loan,p.month)<x.amount}))return err('El saldo de adelantos o préstamos cambió. Recalcula el borrador.');}
 previousApprove(id);
 if(p.status!=='Borrador'){
  // previousApprove renders again and reloads state, so re-fetch the approved run.
  state=api.read();let approved=state.runs.find(x=>x.id===id);
  for(let line of approved.lines)for(let x of line.loanAlloc||[]){let loan=pLoans().find(y=>y.id===x.id);if(loan&&!loan.applied?.some(a=>a.run===id)){loan.applied=loan.applied||[];loan.applied.push({run:id,month:approved.month,amount:x.amount})}}
  persist();render();runDetail(id)
 }
};
// Keep existing advanced sections and routes, with a compact Personal navigation.
// Global attendance and sequential punches. Local prototype; no worker authentication.
let pAttView='Tablero',pAttSearch='',pAttSite='',pAttArea='',pAttStatus='',pAttShift='',pAttDay=state.employees.length&&state.employees.every(e=>e.personalDemo||/^demo[123]$/.test(e.id))&&(state.marksPE||[]).some(x=>x.date==='2026-12-15'&&x.note==='Ejemplo de tablero')?'2026-12-15':pLimaClock().date,pKioskWorker='',pKioskDemoTime='08:00',pKioskDemoDate='',pKioskUseDemo=false;
function pLimaClock(){
 const bits=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Lima',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
 return {date:bits.year+'-'+bits.month+'-'+bits.day,time:bits.hour+':'+bits.minute};
}
function pHrs(n){let m=Math.max(0,Math.round((Number(n)||0)*60));return Math.floor(m/60)+' h'+(m%60?' '+(m%60)+' m':'')}
function pComplete(x){return !!(x&&x.status==='Presente'&&x.entry&&x.out)}
function pCalcRecord(e,x){return pMarkCalc(e,x||{})}
function pAttendancePeople(m){return state.employees.filter(e=>(e.join||'')<=m+'-31'&&(!e.exit||e.exit>=m+'-01'))}
function pGlobalPeople(m){let q=pAttSearch.toLowerCase().trim();return pAttendancePeople(m).filter(e=>(!pAttSite||(e.site||'')===pAttSite)&&(!pAttArea||e.area===pAttArea)&&(pAttView!=='Tablero'||!pAttShift||(e.shiftStart||'08:00')+' – '+pEnd(e)===pAttShift)&&(!q||[name(e),e.doc,e.area,e.role,pEmployeeCode(e)].join(' ').toLowerCase().includes(q)))}
function pEmployeeCode(e){return e.employeeCode||({demo1:'1001',demo2:'1002',demo3:'1003'}[e.id])||(e.personalDemo?'1004':e.doc)||''}
function pAttendanceNav(){return '<div class="p-panel p-att-nav"><div class="p-att-bar"><div class="p-tabs">'+[['Tablero','Tablero de marcaciones'],['Mensual','Mensual'],['Por trabajador','Por trabajador'],['Incidencias','Incidencias'],['Horarios','Horarios']].map(([t,label])=>'<button class="'+(pAttView===t?'on':'')+'" onclick="pAttView=\''+t+'\';'+(t==='Horarios'?'pAttTab=\'Horarios\';':'')+(t==='Por trabajador'?'pAttTab=\'Calendario\';':'')+'render()">'+label+'</button>').join('')+'</div><div class="p-actions"><button onclick="pMarkingSettings()" title="Configurar canales de marcación">'+ic('settings')+' Configuración</button><button onclick="pLaunchPersonal(false)">PersonalPRO</button><button onclick="pLaunchPersonal(true)">Kiosko</button><button class="black" onclick="pNewMarkDialog()">+ Registro manual</button></div></div></div>'}
function pBoardSelect(label,values,value,variable){return '<select aria-label="'+label+'" onchange="'+variable+'=this.value;render()"><option value="">'+label+'</option>'+values.map(v=>'<option value="'+esc(v)+'" '+(v===value?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select>'}
function pAttendance(){
 if(!state.employees.length)return pNoWorker();
 if(pAttView==='Por trabajador'||pAttView==='Horarios'){
  if(pAttView==='Horarios')pAttTab='Horarios';
  pAttendanceIndividual();app.insertAdjacentHTML('afterbegin',pAttendanceNav());return;
 }
 const board=pAttView==='Tablero',m=board?pAttDay.slice(0,7):pMonth,es=pGlobalPeople(m),people=pAttendancePeople(m);
 const opts=k=>[...new Set(people.map(e=>e[k]).filter(Boolean))];
 const filters='<div class="p-panel p-att-filter"><div class="p-top"><div class="p-actions p-board-filters">'+(board?'<input type="date" aria-label="Fecha" value="'+esc(pAttDay)+'" onchange="if(this.value){pAttDay=this.value;render()}"><button onclick="pAttDay=pLimaClock().date;render()">Hoy</button>':pMonthControl())+'<input id="pAttSearch" aria-label="Buscar trabajador" placeholder="Buscar trabajador o código" value="'+esc(pAttSearch)+'" oninput="pFilterAttendance(this)">'+pBoardSelect('Todas las sedes',opts('site'),pAttSite,'pAttSite')+pBoardSelect('Todas las áreas',opts('area'),pAttArea,'pAttArea')+(board?pBoardSelect('Todos los horarios',[...new Set(people.map(e=>(e.shiftStart||'08:00')+' – '+pEnd(e)))],pAttShift,'pAttShift')+pBoardSelect('Todos los estados',['En jornada','En refrigerio','Finalizado','Pendiente','Por revisar','Sin marcación','Falta','Vacaciones / permiso','Descanso'],pAttStatus,'pAttStatus'):'')+'</div><div class="p-actions"><span class="muted">'+es.length+' trabajadores'+(pLocked(m)?' · Período cerrado':'')+'</span>'+(board?'<button onclick="pExportBoard()">Exportar CSV</button><button onclick="render()" title="Actualizar marcaciones">Actualizar</button>':'')+'</div></div></div>';
 app.innerHTML=pAttendanceNav()+filters+(pAttView==='Mensual'?pGlobalMonthly(es):board?pGlobalToday(es):pGlobalIncidents(es));
}
function pLaunchPersonal(kiosk){state=api.read();persist();const root=parent.location.origin==='null'?'':parent.location.origin;window.open(root+'/personalpro/'+(kiosk?'kiosko/':'')+'?empresa='+encodeURIComponent(api.company()),'_blank','noopener')}
function pMarkingSettings(){let c=state.markingConfig||{};modal('Configuración de marcaciones','<form id="form" onsubmit="event.preventDefault();pSaveMarkingSettings()"><div class="fields">'+sel('PersonalPRO (app y web)','personal',[['simple','Marcación directa'],['selfie','Selfie obligatoria'],['disabled','Deshabilitado']],c.personal||'simple','w6')+sel('PersonalPRO Kiosko','kiosk',[['selfie','Selfie obligatoria'],['simple','Marcación directa'],['disabled','Deshabilitado']],c.kiosk||'selfie','w6')+sel('Sede del kiosko','kioskSite',[...new Set(['Oficina principal',...activeEmps().map(e=>e.site).filter(Boolean)])],c.kioskSite||'Oficina principal','w12')+'</div><p class="p-note">La configuración se aplica a cada canal de esta empresa. Las fotos de la demo se conservan únicamente en este navegador; no se realiza reconocimiento facial.</p><h3 style="margin:14px 0 8px">Códigos de trabajadores</h3><div class="p-scroll"><table class="p-gridtable" style="min-width:0"><thead><tr><th>Trabajador</th><th>Código de empleado</th></tr></thead><tbody>'+activeEmps().map(e=>'<tr><td>'+person(e)+'</td><td><input aria-label="Código de '+esc(name(e))+'" name="code_'+esc(e.id)+'" value="'+esc(pEmployeeCode(e))+'" required maxlength="32"></td></tr>').join('')+'</tbody></table></div><div id="error" class="error"></div></form>','<button onclick="closeModal()">Cancelar</button><button class="primary" form="form" type="submit">Guardar configuración</button>',true)}
function pSaveMarkingSettings(){state=api.read();let v=fv(),es=activeEmps(),codes=es.map(e=>String(v['code_'+e.id]||'').trim().toUpperCase());if(codes.some(c=>!c)||new Set(codes).size!==codes.length)return err('Los códigos deben ser únicos y no pueden estar vacíos.');es.forEach((e,i)=>e.employeeCode=codes[i]);state.markingConfig={personal:v.personal,kiosk:v.kiosk,kioskSite:v.kioskSite};persist();closeModal();render();toast('Configuración guardada.')}
function pFilterAttendance(el){let pos=el.selectionStart;pAttSearch=el.value;render();let f=$('pAttSearch');if(f){f.focus();f.setSelectionRange(pos,pos)}}
function pOpenWorker(id){pWorker=id;pAttView='Por trabajador';pAttTab='Calendario';render()}
function pCellInfo(e,d,x=pMark(e,d)){
 const future=d>pLimaClock().date;
 if(x){
  if(x.status==='Falta')return {code:'F',tag:x.approved?'Falta':'Falta por aprobar',c:'bad'};
  if(x.status!=='Presente')return {code:x.status==='Vacaciones'?'V':x.status==='Licencia'?'L':'—',tag:x.status,c:'blue'};
  if(!pComplete(x))return {code:x.lunchOut&&!x.lunchIn?'R':'E',tag:d<pLimaClock().date?'Marcación incompleta':x.lunchOut&&!x.lunchIn?'En refrigerio':'En jornada',c:d<pLimaClock().date?'warn':'blue'};
  const q=pCalcRecord(e,x),issues=[];
  if(q.late)issues.push('Tardanza '+q.late+' min');
  if(q.early)issues.push('Salida anticipada '+q.early+' min');
  if(q.breakOver)issues.push('Exceso de refrigerio '+q.breakOver+' min');
  if(!q.fulfilled)issues.push('Horas pendientes '+(q.shortage||0)+' min');
  if(!x.approved)issues.push('Por aprobar');
  return {code:!x.approved?'P':q.late||q.early||q.breakOver||!q.fulfilled?'!':'✓',tag:issues.join(' · ')||'Jornada cumplida',c:issues.length?'warn':'ok'};
 }
 let leave=pLeave(e,d);if(leave)return {code:leave.type==='Vacaciones'?'V':'L',tag:leave.type,c:'blue'};
 if(!pPlanned(e,d))return {code:'—',tag:'Descanso / no programado',c:'off'};
 return {code:future?'·':'S',tag:future?'Programado':'Sin marcación',c:future?'off':''};
}
pInfo=function(e,d){let x=pMark(e,d),a=pCellInfo(e,d,x),labels={'✓':'Cumplida','!':'Incidencia','P':'Por aprobar','E':'En jornada','R':'Refrigerio','F':'Falta','V':'Vacaciones','L':'Licencia','S':'Sin marca','·':'Programado','—':'Libre'};return {x,plan:pPlanned(e,d),tag:labels[a.code]||a.tag,c:a.c}}
function pGlobalMonthly(es){
 const ds=pDates(pMonth),all=(state.marksPE||[]).filter(x=>es.some(e=>e.id===x.employee)&&x.date.startsWith(pMonth)),completed=all.filter(pComplete),approved=completed.filter(x=>x.approved),late=completed.filter(x=>pCalcRecord(emp(x.employee),x).late>0),early=completed.filter(x=>pCalcRecord(emp(x.employee),x).early>0);
 const totals='<div class="p-summary">'+pStat('Trabajadores',es.length,'En el período','blue')+pStat('Horas efectivas',pHrs(completed.reduce((s,x)=>s+pCalcRecord(emp(x.employee),x).worked,0)),pHrs(approved.reduce((s,x)=>s+pCalcRecord(emp(x.employee),x).worked,0))+' aprobadas','ok')+pStat('Tardanzas',late.length,'Jornadas completas','warn')+pStat('Salidas anticipadas',early.length,'Jornadas completas','warn')+pStat('Faltas',all.filter(x=>x.status==='Falta'&&x.approved).length,all.filter(x=>!x.approved).length+' registros por revisar','bad')+'</div>';
 const rows=es.map(e=>{let marks=completed.filter(x=>x.employee===e.id),a=marks.filter(x=>x.approved),n=ds.filter(d=>pPlanned(e,d)).length,hrs=marks.reduce((s,x)=>s+pCalcRecord(e,x).worked,0);return '<tr><td class="freeze p-worker-cell"><button class="p-worker-link" onclick="pOpenWorker(\''+e.id+'\')">'+person(e)+'</button></td><td class="num p-m-total"><b>'+pHrs(hrs)+'</b><small class="sub">'+a.length+' / '+n+' días aprob.</small></td>'+ds.map(d=>{let cell=pCellInfo(e,d),label=name(e)+' · '+fmt(d)+' · '+cell.tag;return '<td class="p-m-day"><button class="p-m-cell '+cell.c+'" title="'+esc(label)+'" aria-label="'+esc(label)+'" onclick="pEditMark(\''+e.id+'\',\''+d+'\')">'+cell.code+'</button></td>'}).join('')+'</tr>'}).join('');
 return totals+'<div class="p-panel"><div class="p-top"><div><h2 style="text-transform:capitalize">'+esc(pMonthLabel(pMonth))+'</h2><p>Selecciona un día para revisar las marcaciones y horas.</p></div><button onclick="pGlobalPayroll()">Ver planilla</button></div><div class="p-scroll p-month-scroll"><table class="p-gridtable p-matrix"><thead><tr><th class="freeze">Trabajador</th><th>Total efectivo</th>'+ds.map(d=>'<th class="p-m-day '+(d===pLimaClock().date?'p-current':'')+'"><small>'+pDays[(pDow(d)+6)%7]+'</small><b>'+Number(d.slice(-2))+'</b></th>').join('')+'</tr></thead><tbody>'+ (rows||'<tr><td colspan="'+(ds.length+2)+'" class="empty">No hay trabajadores para este filtro.</td></tr>')+'</tbody></table></div><div class="p-legend p-m-legend">'+[['✓','Cumplida','ok'],['!','Incidencia','warn'],['P','Por aprobar','warn'],['E','En jornada','blue'],['R','Refrigerio','blue'],['F','Falta','bad'],['V/L','Vacaciones / licencia','blue'],['S','Sin marca',''],['—','Descanso','off'],['·','Programado','off']].map(([s,t,c])=>'<span><i class="p-m-cell '+c+'">'+s+'</i>'+t+'</span>').join('')+'</div><p class="p-note p-att-note">Las horas efectivas incluyen las extras detectadas; solo las marcaciones completas y aprobadas afectan planilla. Un día sin marca no se convierte automáticamente en falta.</p></div>';
}
function pGlobalPayroll(){api.personalSelection={company:api.company(),target:'nomina',month:pMonth,worker:''};go('rrhh-nomina')}
function pBoardState(e,d,x){if(x?.status==='Falta')return 'Falta';if(pLeave(e,d)||['Licencia','Vacaciones'].includes(x?.status))return 'Vacaciones / permiso';if(x?.status==='Descanso'||x?.status==='Feriado'||(!x&&!pPlanned(e,d)))return 'Descanso';if(x?.out)return 'Finalizado';if(x?.lunchOut&&!x.lunchIn)return d===pLimaClock().date?'En refrigerio':'Pendiente';if(x?.entry)return d===pLimaClock().date?'En jornada':'Pendiente';return 'Sin marcación'}
function pBoardRows(es){return es.map(e=>{let x=pMark(e,pAttDay),q=pCalcRecord(e,x);return {e,x,q,status:pBoardState(e,pAttDay,x)}}).filter(r=>!pAttStatus||(pAttStatus==='Por revisar'?!!r.x&&!r.x.approved:r.status===pAttStatus))}
function pBoardTime(t){return t?'<span class="p-punch-time">'+esc(t)+'</span>':'<span class="p-no-mark">—</span>'}
function pBoardMin(n){return n>0?Math.floor(n/60).toString().padStart(2,'0')+':'+String(n%60).padStart(2,'0'):'—'}
function pBreakWorked(x){return x?.lunchOut&&x.lunchIn?Math.max(0,mins(x.lunchIn)-mins(x.lunchOut)):x?.out?Number(x.breakMin)||0:0}
function pBoardSource(x){let sources=[...new Set((x?.punches||[]).map(p=>p.source||'Local'))];return sources.length?sources.join(' / '):x?'Manual / ejemplo':'—'}
function pGlobalToday(es){
 const d=pAttDay,ms=pBoardRows(es),has=(test)=>ms.filter(test).length,done=ms.filter(r=>pComplete(r.x)),pending=has(r=>r.x&&!r.x.approved);
 const stats=[['Asistencias',has(r=>!!r.x?.entry),'Con entrada','ok'],['En jornada',has(r=>r.status==='En jornada'),'Activos ahora','ok'],['En refrigerio',has(r=>r.status==='En refrigerio'),'Sin retorno','blue'],['Sin marcación',has(r=>r.status==='Sin marcación'),'Programados','warn'],['Tardanzas',has(r=>r.q.late>0),'Respecto al horario','warn'],['Retiro temprano',has(r=>r.q.early>0),'Salidas anticipadas','warn'],['Horas extra',pHrs(done.reduce((a,r)=>a+r.q.availableExtra,0)),'Detectadas','blue'],['Faltas',has(r=>r.x?.status==='Falta'),'Registradas','bad'],['Vacaciones / permisos',has(r=>r.status==='Vacaciones / permiso'),'Programados','blue'],['Exceso de break',has(r=>r.q.breakOver>0),'Jornadas con exceso','warn'],['Descanso',has(r=>r.status==='Descanso'),'Día no laborable','blue'],['Por revisar',pending,'Marcación pendiente','warn']];
 const headers=['Trabajador / código','Sede / área','Horario asignado','Entrada','Inicio break','Fin break','Salida','Refrigerio','Horas efectivas','Tardanza','Retiro temprano','Extra detectada','Estado','Origen / evidencia',''];
 let rows=ms.map(({e,x,q,status})=>{
 let c=pCellInfo(e,d,x),complete=pComplete(x),detail=complete?(q.fulfilled?'Horas cumplidas':'Horas pendientes')+(x.approved?'':' · Por aprobar'):(c.tag!==status?c.tag:''),photo=(x?.punches||[]).filter(p=>p.photo).length,shift=(x?.plannedStart||e.shiftStart||'08:00')+' – '+(x?.plannedEnd||pEnd(e)),review=pLocked(d.slice(0,7))?'Ver':'Revisar';
 return '<tr><td class="freeze"><button class="p-worker-link" onclick="pOpenWorker(\''+e.id+'\')">'+person(e)+'</button><small class="p-code">Código '+esc(pEmployeeCode(e))+'</small></td><td>'+esc(e.site||'—')+'<small class="sub">'+esc(e.area||'—')+' · '+esc(e.role||'—')+'</small></td><td><span class="p-shift">'+esc(shift)+'</span><small class="sub">'+esc(x?.plannedHours||dailyHours(e))+' h · break '+esc(x?.plannedBreak??e.breakDefault??60)+' min</small></td>'+['entry','lunchOut','lunchIn','out'].map(k=>'<td>'+pBoardTime(x?.[k])+'</td>').join('')+'<td>'+pBoardMin(pBreakWorked(x))+'</td><td><b>'+(complete?pHrs(q.worked):'—')+'</b></td><td class="'+(q.late?'p-warn-text':'')+'">'+pBoardMin(q.late)+'</td><td class="'+(q.early?'p-warn-text':'')+'">'+pBoardMin(q.early)+'</td><td>'+(complete&&q.availableExtra?pHrs(q.availableExtra):'—')+'</td><td>'+pStatus(status,c.c)+(detail?'<small class="sub p-board-detail" title="'+esc(c.tag)+'">'+esc(detail)+'</small>':'')+'</td><td>'+esc(pBoardSource(x))+(photo?'<br><button class="p-rowbutton" onclick="pEvidence(\''+e.id+'\',\''+d+'\')">Ver '+photo+' foto'+(photo===1?'':'s')+'</button>':x?.punches?.length?'<br><button class="p-rowbutton" onclick="pEvidence(\''+e.id+'\',\''+d+'\')">Ver registro</button>':'')+'</td><td><button class="p-rowbutton" onclick="pEditMark(\''+e.id+'\',\''+d+'\')">'+review+'</button></td></tr>';
 }).join('');
 return '<div class="p-board-stats">'+stats.map(t=>pStat(...t)).join('')+'</div><div class="p-panel p-board-panel"><div class="p-top"><div class="p-inline"><h2>'+fmt(d)+'</h2><span class="muted">'+ms.length+' / '+es.length+' trabajadores</span></div><div class="p-actions"><button onclick="pBoardExample()">Ver día de ejemplo</button></div></div><div class="p-scroll p-board-scroll"><table class="p-gridtable p-board-table"><thead><tr>'+headers.map((t,i)=>'<th '+(!i?'class="freeze"':'')+'>'+t+'</th>').join('')+'</tr></thead><tbody>'+(rows||'<tr><td colspan="'+headers.length+'" class="empty">No hay trabajadores con esos filtros.</td></tr>')+'</tbody></table></div><p class="p-note p-att-note">Horas extra detectadas no equivalen a horas autorizadas. Las marcas incompletas y los días sin marca requieren revisión; no generan faltas automáticas.</p></div>';
}
function pBoardExample(){state=api.read();let d='2026-12-15',es=activeEmps().filter(e=>e.personalDemo||/^demo[123]$/.test(e.id));if(!es.length)return toast('No hay trabajadores de ejemplo.');if(!pLocked(d.slice(0,7))){let examples=[['08:00','13:00','14:00','17:00'],['08:18','12:50','14:05','16:40'],['08:00','12:15','13:15','18:20']];es.forEach((e,i)=>{if(pMark(e,d)||!pPlanned(e,d)||pLeave(e,d))return;let [entry,lunchOut,lunchIn,out]=examples[i%3],x={...pStandardMark(e,d),entry,lunchOut,lunchIn,out,plannedBreak:e.breakDefault??60,breakMin:mins(lunchIn)-mins(lunchOut),approved:false,note:'Ejemplo de tablero',punches:['entry','lunchOut','lunchIn','out'].map((type,j)=>({type,time:examples[i%3][j],source:i%2?'Kiosko':'PersonalPRO',demo:true}))};Object.assign(x,pMarkCalc(e,x),{ot:0});(state.marksPE||(state.marksPE=[])).push(x)});persist()}pAttDay=d;pAttSearch=pAttSite=pAttArea=pAttShift=pAttStatus='';render()}
function pEvidence(id,d){let e=emp(id),x=pMark(e,d),labels={entry:'Entrada',lunchOut:'Inicio break',lunchIn:'Fin break',out:'Salida'};modal('Evidencia · '+name(e),'<div class="p-evidence-grid">'+(x?.punches||[]).map(p=>'<div class="p-card"><h2>'+esc(labels[p.type]||p.type)+' · '+esc(p.time)+'</h2><p>'+esc(p.source||'Local')+' · '+esc(p.demo?'Ejemplo':'Registro local')+'</p>'+(typeof p.photo==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.photo)?'<img class="p-evidence-photo" alt="Selfie de marcación" src="'+p.photo+'">':'<p>Sin foto</p>')+'</div>').join('')+'</div>','<button onclick="closeModal()">Cerrar</button>',true)}
function pExportBoard(){let rows=pBoardRows(pGlobalPeople(pAttDay.slice(0,7))),csv=[['Fecha','Código','Trabajador','Sede','Área','Entrada programada','Salida programada','Entrada','Inicio break','Fin break','Salida','Minutos refrigerio','Horas efectivas','Tardanza min','Retiro min','Extra horas','Estado','Origen'],...rows.map(({e,x,q,status})=>[pAttDay,pEmployeeCode(e),name(e),e.site,e.area,x?.plannedStart||e.shiftStart||'08:00',x?.plannedEnd||pEnd(e),x?.entry,x?.lunchOut,x?.lunchIn,x?.out,pBreakWorked(x),pComplete(x)?q.worked:'',q.late,q.early,q.availableExtra,status,pBoardSource(x)])].map(row=>row.map(v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"').join(',')).join('\r\n'),url=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='Marcaciones-'+pAttDay+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function pGlobalIncidents(es){
 let ids=new Set(es.map(e=>e.id));let rows=(state.marksPE||[]).filter(x=>ids.has(x.employee)&&x.date.startsWith(pMonth)).filter(x=>{const q=pCalcRecord(emp(x.employee),x);return !x.approved||x.status==='Falta'||q.late||q.early||q.breakOver||q.shortage||q.availableExtra}).sort((a,b)=>b.date.localeCompare(a.date));
 let manual=state.attendance.filter(x=>ids.has(x.employee)&&x.date.startsWith(pMonth));
 return '<div class="p-panel"><div class="p-top"><h2>Incidencias de todo el equipo</h2><button onclick="attendanceForm()">+ Incidencia</button></div><div class="p-scroll"><table class="p-gridtable"><thead><tr><th>Trabajador</th><th>Fecha</th><th>Incidencia</th><th>Horas efectivas</th><th>Revisión</th><th></th></tr></thead><tbody>'+rows.map(x=>{let e=emp(x.employee),q=pCalcRecord(e,x);return '<tr><td>'+person(e)+'</td><td>'+fmt(x.date)+'</td><td>'+esc(pCellInfo(e,x.date,x).tag)+(q.availableExtra?' · '+pHrs(q.availableExtra)+' extra detectada':'')+'</td><td>'+(pComplete(x)?pHrs(q.worked):'—')+'</td><td>'+pStatus(x.approved?'Aprobada':'Pendiente',x.approved?'ok':'warn')+'</td><td><button class="p-rowbutton" onclick="pEditMark(\''+e.id+'\',\''+x.date+'\')">Revisar</button></td></tr>'}).join('')+manual.map(x=>'<tr><td>'+person(emp(x.employee))+'</td><td>'+fmt(x.date)+'</td><td>'+esc(x.type)+' · '+x.qty+' '+esc(x.unit)+'</td><td>—</td><td>'+pStatus(x.approved?'Aprobada':'Pendiente',x.approved?'ok':'warn')+'</td><td><button class="p-rowbutton" onclick="attendanceForm(\''+x.id+'\')">Revisar</button></td></tr>').join('')+(!rows.length&&!manual.length?'<tr><td colspan="6" class="empty">Sin incidencias en el período.</td></tr>':'')+'</tbody></table></div></div>';
}
function pNewMarkDialog(){let es=activeEmps();if(!es.length)return toast('No hay trabajadores activos.');modal('Registro manual','<form id="form" onsubmit="event.preventDefault();let v=fv();pEditMark(v.employee,v.date)"><div class="fields">'+sel('Trabajador','employee',es.map(e=>[e.id,name(e)]),pWorker||es[0].id,'w12')+field('Fecha','date',pAttView==='Tablero'?pAttDay:pMonth===pLimaClock().date.slice(0,7)?pLimaClock().date:pMonth+'-01','date','w12','required')+'</div></form>','<button onclick="closeModal()">Cancelar</button><button type="submit" form="form" class="primary">Continuar</button>')}
function pOpenKiosk(){let es=activeEmps();if(!es.length)return toast('No hay trabajadores activos.');pKioskWorker=es.some(e=>e.id===pKioskWorker)?pKioskWorker:es[0].id;pKioskUseDemo=false;pKioskDemoDate=pMonth+'-01';pKioskDemoTime='08:00';pKioskRender()}
function pKioskRender(){
 let e=emp(pKioskWorker),clock=pKioskUseDemo?{date:pKioskDemoDate,time:pKioskDemoTime}:pLimaClock(),x=pMark(e,clock.date)||{},stage=x.out?4:x.lunchIn?3:x.lunchOut?2:x.entry?1:0,labels=['Marcar entrada','Salir a refrigerio','Retornar del refrigerio','Marcar salida','Jornada finalizada'],key=['entry','lunchOut','lunchIn','out'],blocked=pLocked(clock.date.slice(0,7))||!!(x.status&&x.status!=='Presente')||!!pLeave(e,clock.date)||!pPlanned(e,clock.date),canDemo=!!(e.personalDemo||e.id?.startsWith('demo')),q=pCalcRecord(e,x);
 modal('Marcación de asistencia','<div class="p-kiosk"><label class="field"><b>Trabajador</b>'+pWorkerSelect(e.id,'pKioskWorker=this.value;pKioskUseDemo=false;pKioskRender()')+'</label><div class="p-kiosk-clock"><span>'+fmt(clock.date)+'</span><strong>'+clock.time+'</strong><span>Hora de Lima · '+(pKioskUseDemo?'Simulación':'Registro local')+'</span></div><div class="p-kiosk-person">'+person(e)+'<span>'+esc(e.shiftStart||'08:00')+' – '+esc(pEnd(e))+' · '+dailyHours(e)+' h</span></div><div class="p-kiosk-steps">'+['Entrada','Salida a refrigerio','Retorno de refrigerio','Salida de trabajo'].map((t,i)=>'<div><span class="p-kiosk-dot '+(x[key[i]]?'done':'')+'">'+(x[key[i]]?'✓':i+1)+'</span><span>'+t+'</span><b>'+esc(x[key[i]]||'—')+'</b></div>').join('')+'</div>'+(canDemo?'<label class="p-inline"><input type="checkbox" '+(pKioskUseDemo?'checked':'')+' onchange="pKioskUseDemo=this.checked;pKioskRender()"> Simular fecha y hora (solo trabajador demo)</label>':'')+(pKioskUseDemo?'<div class="fields"><label class="field w6"><b>Fecha simulada</b><input type="date" value="'+esc(clock.date)+'" onchange="if(this.value){pKioskDemoDate=this.value;pKioskRender()}"></label><label class="field w6"><b>Hora simulada</b><input type="time" value="'+esc(clock.time)+'" onchange="if(this.value){pKioskDemoTime=this.value;pKioskRender()}"></label></div>':'')+(blocked?'<p class="p-note">Registro bloqueado: fecha no laborable, licencia, incidencia o período cerrado.</p>':stage===4?'<div class="p-form-preview"><div><span>Horas efectivas</span><b>'+pHrs(q.worked)+'</b></div><div><span>Jornada</span><b>'+(q.fulfilled?'Cumplida':'Incompleta')+'</b></div><div><span>Salida anticipada</span><b>'+q.early+' min</b></div></div><p class="p-note">'+(x.approved?'Marcación aprobada.':'Pendiente de revisión.')+'</p>':'')+'<div id="error" class="error"></div><p class="p-note">Prototipo local: en producción la identidad y la hora deben validarse en el servidor.</p></div>','<button onclick="closeModal()">Cerrar</button>'+(stage<4&&!blocked?'<button class="primary" onclick="pPunch(\''+key[stage]+'\')">'+labels[stage]+'</button>':'')+(stage===1&&!blocked?'<button onclick="pPunch(\'out\',true)">Salir sin refrigerio</button>':''));
}
function pPunch(key,skip=false){
 state=api.read();let e=emp(pKioskWorker),clock=pKioskUseDemo?{date:pKioskDemoDate,time:pKioskDemoTime}:pLimaClock(),d=clock.date,t=clock.time;if(!e||!d||!t||pLocked(d.slice(0,7))||!pPlanned(e,d)||pLeave(e,d))return err('No se puede marcar en esta fecha.');
 if(pKioskUseDemo&&!(e.personalDemo||e.id?.startsWith('demo')))return err('La simulación solo permite personal demo.');
 let old=pMark(e,d),x=old?{...old}:{employee:e.id,date:d,status:'Presente',approved:false,plannedStart:e.shiftStart||'08:00',plannedEnd:pEnd(e),plannedHours:dailyHours(e),plannedBreak:e.breakDefault??60,entry:'',lunchOut:'',lunchIn:'',out:'',breakMin:0,ordinary:0,ot:0,late:0,early:0,note:'Marcación local',punches:[]};
 if(x.status!=='Presente'||x.out||x.approved)return err('El registro ya fue cerrado o requiere revisión.');
 const expected=!x.entry?'entry':!x.lunchOut?'lunchOut':!x.lunchIn?'lunchIn':'out';
 if(!(key===expected||(skip&&expected==='lunchOut'&&key==='out')))return err('La secuencia de marcación no es válida.');
 let prev=x.lunchIn||x.lunchOut||x.entry;if(prev&&mins(t)<mins(prev))return err('La hora debe ser igual o posterior a la última marcación.');
 if(skip&&!confirm('¿Confirmar salida sin refrigerio registrado? Quedará pendiente de revisión.'))return;
 x[key]=t;x.punches=[...(x.punches||[]),{type:key,time:t,recordedAt:new Date().toISOString(),demo:pKioskUseDemo}];x.approved=false;x.breakMin=x.lunchOut&&x.lunchIn?mins(x.lunchIn)-mins(x.lunchOut):0;
 if(x.out){let q=pMarkCalc(e,x);Object.assign(x,q,{ot:0});}
 else{x.late=Math.max(0,mins(x.entry)-mins(x.plannedStart));x.ordinary=0;x.ot=0;}
 state.marksPE=(state.marksPE||[]).filter(a=>a.employee!==e.id||a.date!==d);state.marksPE.push(x);persist();pMonth=d.slice(0,7);pAttDay=d;render();pKioskRender();toast('Marcación registrada.');
}

render=function(){state=api.read();let choice=api.personalSelection;if(choice&&choice.company===api.company()&&choice.target===pMode){if(choice.kind==='honorarios'&&pMode==='nomina'){pPaymentTab='honorarios';pPrepareRun=false;filter='Todos';query=choice.provider||'';pHonorEntry=choice.create?choice.provider:null}else{pMonth=choice.month;if(pMode==='asistencia'){pWorker=choice.worker;pAttView=choice.worker?'Por trabajador':'Mensual'}if(pMode==='nomina'){pPaymentTab='planillas';pPrepareRun=true;filter='Todos';query='';pPayrollWorker=choice.worker;pInitialPayroll=true;pSource=choice.source==='Manual'?'Manual':'Asistencia'}}api.personalSelection=null}if(pMode==='personal')return pOverview();if(pMode==='asistencia')return pAttendance();if(pMode==='remuneraciones')return pRemunerations();if(pMode==='vacaciones')return pVacations();if(pMode==='adelantos')return pLoanPage();if(pMode==='ajustes')return pSettings();if(pMode==='formulas')return pFormulas();personalRender();if(pMode==='empleados'){app.innerHTML=pWithListActions(app.innerHTML,'<button onclick="go(\'rrhh-remuneraciones\')">Remuneraciones</button>'+(!state.employees.some(e=>e.personalDemo)?'<button onclick="pLoadDemo()">Cargar ejemplo</button>':''));}}


// Keep the existing list controls on the first row, as in Orden's standard lists.
// Move the original node (not a copy): search/filter focus, IDs, handlers and modals stay intact.
function pRaiseListToolbar(root){
 const list=root.querySelector?.(':scope > .listcard');
 const bar=list?.querySelector(':scope > .toolbar');
 if(!bar)return;
 bar.classList.add('card','p-list-toolbar');
 const tabs=root.firstElementChild;
 if(tabs?.classList?.contains('p-payment-tabs'))tabs.after(bar);else root.prepend(bar);
}
const pRenderBeforeListToolbar=render;
render=function(){pRenderBeforeListToolbar();pRaiseListToolbar(app)};


window.addEventListener('storage',ev=>{if(pMode==='asistencia'&&ev.key==='orden.hr.demo.v1.'+api.company()&&!$('modal').open&&!document.hidden)render()});

// V72.69 — RH identity belongs to Personal, independently of the supplier catalogue.
let pWorkerDrafts={},pWorkerFormKind='planilla',pHonorEntry=null;
function pResetWorkerDrafts(){pWorkerDrafts={};pWorkerFormKind='planilla'}
function pWorkerTypeSelector(kind,locked=false){
 pWorkerFormKind=kind;
 const label=kind==='rh'?'RH (Honorarios)':'Planilla';
 return '<section class="card p-worker-type"><b>Tipo de personal</b>'+(locked?badge(label,kind==='rh'?'amber':'blue'):'<div class="seg" role="group" aria-label="Tipo de personal">'+[['planilla','Planilla'],['rh','RH (Honorarios)']].map(([k,t])=>'<button type="button" class="'+(kind===k?'on':'')+'" aria-pressed="'+(kind===k)+'" onclick="pChangeWorkerType(\''+k+'\')">'+t+'</button>').join('')+'</div>')+'</section>';
}
function pChangeWorkerType(kind){
 if(!['planilla','rh'].includes(kind)||pWorkerFormKind===kind)return;
 if($('form'))pWorkerDrafts[pWorkerFormKind]=fv();
 if(kind==='planilla')employeeForm(null);else pRhForm();
 const draft=pWorkerDrafts[kind]||{},f=$('form');
 for(const [k,v] of Object.entries(draft)){const el=f?.elements?.[k];if(!el)continue;if(el.type==='checkbox')el.checked=!!v;else el.value=v}
 if(kind==='rh')pRhTermSync();else if(f?.elements?.cstart?.value&&$('pContractRegimeInfo'))$('pContractRegimeInfo').innerHTML=pRegimeReadoutBody(null,f.elements.cstart.value);
}
function pRhProfiles(){return Array.isArray(state.rhProfiles)?state.rhProfiles:[]}
function pRhRoster(){
 const out=new Map(pRhProfiles().filter(p=>/^\d{11}$/.test(p.provider||'')).map(p=>[p.provider,{...p,displayName:p.name||p.provider,configured:true,kind:'RH'}]));
 // Legacy receipts identify the relationship, not its start date or agreed remuneration.
 for(const h of (state.honorarios||[]))if(h.status!=='Anulado'&&/^\d{11}$/.test(h.provider||'')&&!out.has(h.provider))out.set(h.provider,{provider:h.provider,displayName:h.name||h.provider,status:'Sin ficha',configured:false,kind:'RH'});
 return [...out.values()].sort((a,b)=>a.displayName.localeCompare(b.displayName,'es'));
}
function pRhMatches(e){return matches(e)&&(filter==='Todos'||(filter==='Activo'&&e.status==='Activo')||(filter==='Cesado'&&e.status==='Finalizado'))}
function pRhRosterRow(e){
 const id=e.provider,avatar=e.displayName.split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toUpperCase();
 const identity='<div class="person"><span class="avatar">'+esc(avatar)+'</span><div><b>'+esc(e.displayName)+'</b><small>RUC · '+esc(id)+'</small></div></div>';
 return rowClick(id,'pRhDetail','<td>'+identity+'</td><td>'+esc(e.area||'Sin área')+'<span class="sub">'+esc(e.center||'Sin centro de costo')+'</span></td><td>'+(e.start?fmt(e.start):'—')+'</td><td>'+badge('RH','amber')+'</td><td class="num">'+(e.amount==null?'—':money(e.amount)+'<small class="sub">Pactado</small>')+'</td><td>'+badge(e.status,e.status==='Activo'?'green':e.status==='Sin ficha'?'amber':'')+'</td><td><button type="button" class="link" onclick="event.stopPropagation();pRhForm(\''+esc(id)+'\')">'+(e.configured?'Editar':'Configurar')+'</button></td>');
}
function pRhSalaryRow(e){
 const id=e.provider,term=e.paymentTerm==='Crédito'?'Crédito · '+e.paymentDays+' días':e.paymentTerm||'—';
 return rowClick(id,'pRhDetail','<td><b>'+esc(e.displayName)+'</b><small class="sub">RUC · '+esc(id)+'</small></td><td>'+badge('RH','amber')+'</td><td><b>'+(e.amount==null?'—':money(e.amount))+'</b></td><td>'+esc(term)+'</td><td>'+(e.start?fmt(e.start):'—')+'</td><td>'+badge(e.status,e.status==='Activo'?'green':'amber')+'</td><td><div class="p-salary-actions">'+(e.status!=='Finalizado'?'<button class="link" onclick="event.stopPropagation();pRhForm(\''+esc(id)+'\')">'+(e.amount==null?'Configurar':'Editar')+'</button>':'')+(e.configured?'<button class="link p-pay-link" onclick="event.stopPropagation();pRhOpenReceipts(\''+esc(id)+'\',true)">Registrar recibo</button>':'')+'</div></td>');
}
function pRhCreateFromReceipt(){pResetWorkerDrafts();pRhForm('',true)}
function pRhForm(ruc='',fromReceipt=false){
 state=api.read();const old=pRhProfiles().find(p=>p.provider===ruc),legacy=pRhRoster().find(p=>p.provider===ruc),x=old||{},draft=ruc?{}:pWorkerDrafts.planilla||{};
 if(ruc&&!legacy)return toast('Trabajador RH no encontrado.');
 const contact=field('Nombres y apellidos *','personName',x.name||legacy?.displayName||[draft.first,draft.last].filter(Boolean).join(' '),'text','w6','required')+
 field('Tipo de documento','docType','RUC','text','w3','readonly')+field('N.º de RUC *','provider',ruc,'text','w3','required inputmode="numeric" maxlength="11" pattern="[0-9]{11}"'+(ruc?' readonly':''))+
 field('Correo','email',x.email||draft.email||'','email','w4')+field('Teléfono','phone',x.phone||draft.phone||'','tel','w4')+field('Dirección','address',x.address||draft.address||'','text','w12');
 const body='<form id="form" class="stack p-rh-form" onsubmit="event.preventDefault();pRhSave(\''+esc(ruc)+'\','+fromReceipt+')">'+pWorkerTypeSelector('rh',!!ruc||fromReceipt)+card('Datos personales',contact,'users')+
 card('Información del servicio',field('Fecha de inicio *','start',x.start||today(),'date','w4','required')+sel('Estado','status',['Activo','Finalizado'],x.status||'Activo','w4')+field('Fecha de finalización','end',x.end||'','date','w4')+sel('Área','area',[['','Sin área'],...state.areas],x.area||'','w6')+sel('Centro de costo','center',[['','Sin asignar'],...state.centers],x.center||'','w6')+field('Servicio / concepto *','service',x.service||'','text','w12','required'),'file')+
 card('Honorarios y pago',field('Importe pactado (S/)','amount',x.amount??'','number','w4','min="0.01" step="0.01"')+sel('Condición de pago','paymentTerm',['Contado','Crédito'],x.paymentTerm||'Contado','w4')+'<div id="pRhDays" class="w4">'+field('Plazo (días)','paymentDays',x.paymentDays||'','number','','min="1" max="3650" step="1"')+'</div>','wallet')+
 '<p class="p-note">Acuerdo referencial. El recibo, retención y pago se registran en Honorarios (RH).</p></form>';
 modal(old?'Editar personal RH':'Nuevo personal RH',body,'<div id="error" role="alert" class="error p-worker-error"></div><button type="button" onclick="closeModal()">Cancelar</button><button class="primary" type="submit" form="form">'+(old?'Guardar cambios':'Crear personal RH')+'</button>',true);
 $('modal').classList.add('p-worker-modal');
 $('form')?.elements?.paymentTerm?.addEventListener?.('change',pRhTermSync);pRhTermSync();pLayoutModal();
}
function pRhTermSync(){
 const f=$('form'),days=f?.elements?.paymentDays,wrap=$('pRhDays'),credit=f?.elements?.paymentTerm?.value==='Crédito';
 if(wrap)wrap.hidden=!credit;if(days){days.disabled=!credit;days.required=credit;}
}
function pRhSave(lockedRuc='',fromReceipt=false){
 const v=fv();state=api.read();
 const ruc=String(v.provider||'').trim(),personName=String(v.personName||'').trim();
 const old=pRhProfiles().find(p=>p.provider===ruc);
 const iso=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!Number.isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
 const service=String(v.service||'').trim(),amount=v.amount===''||v.amount==null?null:Number(v.amount),days=Number(v.paymentDays);
 if(!/^\d{11}$/.test(ruc)||(!lockedRuc&&ruc.startsWith('20'))||!personName)return err('Indica nombres y apellidos y un RUC de persona de 11 dígitos.');
 if(lockedRuc&&lockedRuc!==ruc)return err('El RUC de la ficha no se puede cambiar.');
 if(old&&!lockedRuc)return err('Ya existe una ficha RH para ese RUC. Edítala desde Trabajadores.');
 if(!iso(v.start)||!service||!['Activo','Finalizado'].includes(v.status))return err('Indica fecha de inicio, estado y servicio.');
 if((v.status==='Finalizado'&&!v.end)||(v.end&&(!iso(v.end)||v.end<v.start)))return err('Revisa la fecha de finalización.');
 if(amount!==null&&(!Number.isFinite(amount)||amount<.01||!Number.isSafeInteger(Math.round(amount*100))))return err('Revisa el importe pactado.');
 if(!['Contado','Crédito'].includes(v.paymentTerm)||v.paymentTerm==='Crédito'&&(!Number.isInteger(days)||days<1||days>3650))return err('Revisa la condición y el plazo de pago.');
 const profile={...old,provider:ruc,name:personName,docType:'RUC',email:String(v.email||'').trim(),phone:String(v.phone||'').trim(),address:String(v.address||'').trim(),start:v.start,end:v.end||'',status:v.status,area:v.area||'',center:v.center||'',service,amount:amount===null?null:round(amount),paymentTerm:v.paymentTerm,paymentDays:v.paymentTerm==='Crédito'?days:0};
 state.rhProfiles=[...pRhProfiles().filter(p=>p.provider!==profile.provider),profile];persist();pResetWorkerDrafts();closeModal();render();toast(old?'Ficha RH actualizada.':'Personal RH registrado.');if(fromReceipt)pHonorForm(null,profile.provider);else pRhDetail(profile.provider);
}
function pRhDetail(ruc){
 state=api.read();const e=pRhRoster().find(p=>p.provider===ruc);if(!e)return toast('Trabajador RH no encontrado.');
 const canRegister=e.configured;
 const records=(state.honorarios||[]).filter(h=>h.provider===ruc&&h.status!=='Anulado');
 modal('Personal RH · '+e.displayName,pKv('Tipo de personal',badge('RH','amber'))+pKv('RUC',esc(ruc))+pKv('Correo',esc(e.email||'—'))+pKv('Teléfono',esc(e.phone||'—'))+pKv('Dirección',esc(e.address||'—'))+pKv('Estado',esc(e.status))+
 pKv('Fecha de inicio',e.start?fmt(e.start):'—')+pKv('Fecha de finalización',e.end?fmt(e.end):'—')+pKv('Área / centro de costo',esc([e.area,e.center].filter(Boolean).join(' · ')||'—'))+
 pKv('Servicio',esc(e.service||'—'))+pKv('Honorario pactado',e.amount==null?'—':money(e.amount))+pKv('Condición de pago',esc(e.paymentTerm==='Crédito'?'Crédito · '+e.paymentDays+' días':e.paymentTerm||'—'))+
 pKv('Recibos registrados',records.length),'<button type="button" onclick="closeModal()">Cerrar</button><button type="button" onclick="pRhForm(\''+esc(ruc)+'\')">'+(e.configured?'Editar ficha':'Configurar ficha')+'</button><button type="button" onclick="pRhOpenReceipts(\''+esc(ruc)+'\')">Ver honorarios</button>'+(canRegister?'<button class="primary" type="button" onclick="pRhOpenReceipts(\''+esc(ruc)+'\',true)">Registrar recibo</button>':''),true);
 $('modal').classList.add('p-worker-detail');
}
function pRhOpenReceipts(ruc,create=false){
 api.personalSelection={company:api.company(),target:'nomina',kind:'honorarios',provider:ruc,create:Boolean(create)};closeModal();go('rrhh-nomina');
}
