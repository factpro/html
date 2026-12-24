/* V72.26 — calculation inputs, official period parameters, draft snapshots and review. */
const PM=window.PersonalPayroll;
const pmMonth=m=>/^\d{4}-(0[1-9]|1[0-2])$/.test(m);
const pmNovelFields=[['commission','Comisiones remunerativas'],['bonus','Bonos remunerativos'],['nonRemTax','No remunerativos afectos a quinta (movilidad, etc.)'],['nonRemNoTax','No remunerativos no afectos a quinta'],['holiday','Feriado / descanso no sustituido · ajuste revisado'],['night','Nocturnidad mixta / ajuste revisado'],['subsidy','Subsidio revisado'],['dso','Descuento DSO revisado'],['judicial','Retención judicial autorizada'],['epsCredit','Crédito EPS revisado'],['epsCost','Costo EPS del empleador']];
const pmApproved=p=>['Aprobada','Pago parcial','Pagada'].includes(p.status);
const pmProfiles=()=>state.payProfiles||(state.payProfiles=[]);
function pmProfile(e,date=today()){
 const r=state.comps.filter(x=>x.employee===e.id&&x.start<=date).sort((a,b)=>b.start.localeCompare(a.start))[0]||comp(e.id)||{},regime=pWorkerRegimeAt(e.id,date);
 const old=pmProfiles().filter(x=>x.employee===e.id&&x.start<=date).sort((a,b)=>b.start.localeCompare(a.start))[0]||{};
 return {family:'NO',familySpecial:'NO',fixed:0,health:regime==='Microempresa (REMYPE)'?(e.personalDemo?'SIS':'Por definir'):'EsSalud',sis:e.personalDemo?15:0,life:0,sctr:0,night:'NO',afp:'',afpMode:'',cuspp:'',ctsBank:'',ctsAccount:'',openingVacation:0,openingCTS:0,openingGross:0,openingTax:0,openingTaxBase:0,openingTaxBaseMonth:'',openingMonth:'',openingGrat:0,openingNote:'',...old,pension:r.pension||'Por definir'};
}
function pmWorkerFields(e){
 let p=e.id?pmProfile(e):{family:'NO',familySpecial:'NO',fixed:0,health:'Por definir',night:'NO'};
 return card('Horario de trabajo',sel('Días laborables por semana','pmDays',['1','2','3','4','5','6'],String(e.weekDays||6),'w4')+field('Entrada','pmEntry',e.shiftStart||'08:00','time','w4','required')+field('Salida','pmExit',e.shiftEnd||'17:00','time','w4','required')+field('Refrigerio (minutos)','pmBreak',e.breakDefault??60,'number','w4','min="0" max="300" required'),'clock')+'<details class="p-form-details p-worker-advanced"><summary>Configuración adicional de planilla</summary>'+card('Configuración de planilla',field('Código interno','pmCode',e.employeeCode||'','text','w4')+field('Motivo de cese','pmExitReason',e.exitReason||'','text','w4')+
 field('Vigencia de condiciones','pmStart',p.start||today(),'date','w4','required')+
 sel('Asignación familiar acreditada','pmFamily',['NO','SI'],p.family||'NO','w4')+sel('Derecho especial conservado (si aplica)','pmFamilySpecial',['NO','SI'],p.familySpecial||'NO','w4')+
 field('Otros remunerativos fijos (S/mes)','pmFixed',p.fixed||0,'number','w4','min="0" step="0.01"')+
 sel('Salud','pmHealth',['Por definir','EsSalud','EPS','SIS'],p.health||'Por definir','w4')+field('Cuota SIS confirmada (S/mes)','pmSis',p.sis||0,'number','w4','min="0" step="0.01"')+
 sel('AFP','pmAFP',['','Habitat','Integra','Prima','Profuturo'],p.afp||'','w4')+sel('Comisión AFP','pmAFPMode',['','Flujo','Saldo'],p.afpMode||'','w4')+
 field('CUSPP','pmCUSPP',p.cuspp||'','text','w4')+sel('Jornada íntegramente nocturna','pmNight',['NO','SI'],p.night||'NO','w4')+
 field('Vida Ley (costo mensual confirmado)','pmLife',p.life||0,'number','w4','min="0" step="0.01"')+field('SCTR (costo mensual confirmado)','pmSctr',p.sctr||0,'number','w4','min="0" step="0.01"')+
 field('Banco CTS','pmCTSBank',p.ctsBank||'','text','w4')+field('Cuenta CTS','pmCTSAccount',p.ctsAccount||'','text','w4'),'wallet')+
 card('Saldos iniciales (solo migración / ejercicio)',field('Mes hasta el que se migró el historial','pmOpeningMonth',p.openingMonth||'','month','w4')+
 field('Vacaciones ya adquiridas pendientes (días)','pmOpeningVacation',p.openingVacation||0,'number','w4','min="0" step="0.01"')+field('CTS histórica pequeña empresa (días remuneración)','pmOpeningCTS',p.openingCTS||0,'number','w4','min="0" step="0.01"')+
 field('Remuneración afecta a quinta acumulada (S/)','pmOpeningGross',p.openingGross||0,'number','w4','min="0" step="0.01"')+field('Retención quinta acumulada (S/)','pmOpeningTax',p.openingTax||0,'number','w4','min="0" step="0.01"')+field('Retenciones hasta corte anterior SUNAT (si aplica)','pmOpeningTaxBase',p.openingTaxBase||0,'number','w4','min="0" step="0.01"')+field('Mes de ese corte anterior','pmOpeningTaxBaseMonth',p.openingTaxBaseMonth||'','month','w4')+field('Última gratificación percibida (sin bonificación)','pmOpeningGrat',p.openingGrat||0,'number','w4','min="0" step="0.01"')+area('Sustento de saldos previos / otros empleadores','pmOpeningNote',p.openingNote||''),'file')+'</details>';
}
function pmReadProfile(v){
 let p={start:v.pmStart,family:v.pmFamily,familySpecial:v.pmFamilySpecial,fixed:Number(v.pmFixed||0),health:v.pmHealth,sis:Number(v.pmSis||0),afp:v.pmAFP,afpMode:v.pmAFPMode,cuspp:v.pmCUSPP,night:v.pmNight,life:Number(v.pmLife||0),sctr:Number(v.pmSctr||0),ctsBank:v.pmCTSBank,ctsAccount:v.pmCTSAccount,openingMonth:v.pmOpeningMonth,openingVacation:Number(v.pmOpeningVacation||0),openingCTS:Number(v.pmOpeningCTS||0),openingGross:Number(v.pmOpeningGross||0),openingTax:Number(v.pmOpeningTax||0),openingTaxBase:Number(v.pmOpeningTaxBase||0),openingTaxBaseMonth:v.pmOpeningTaxBaseMonth||'',openingGrat:Number(v.pmOpeningGrat||0),openingNote:v.pmOpeningNote||''};
 if(!p.start||Object.values(p).some(x=>typeof x==='number'&&(!Number.isFinite(x)||x<0)))throw Error('Revisa vigencia y montos de planilla.');
 if(p.openingTaxBase>p.openingTax||p.openingTaxBase&&(!pmMonth(p.openingTaxBaseMonth)||p.openingTaxBaseMonth>p.openingMonth))throw Error('Revisa retenciones acumuladas al corte SUNAT.');
 if((p.openingGross||p.openingTax||p.openingVacation||p.openingCTS||p.openingGrat)&&(!pmMonth(p.openingMonth)||!p.openingNote.trim()))throw Error('Indica mes de corte y sustento de saldos iniciales.');
 return p;
}
function pmValidateProfile(v,id){
 try{const p=pmReadProfile(v);let hp=(mins(v.pmExit)-mins(v.pmEntry)-Number(v.pmBreak))/60,wd=Number(v.pmDays);if(!v.pmEntry||!v.pmExit||!Number.isFinite(hp)||hp<=0||hp>8||wd<1||wd>6||hp*wd>48)return err('Revisa el horario diurno y las horas de trabajo de la semana.')||false;if(!id&&v.hours&&Math.abs(Number(v.hours)-hp*wd)>.01)throw Error('Las horas semanales del contrato deben coincidir con la jornada.');if(v.pmCode&&state.employees.some(e=>e.id!==id&&e.employeeCode===v.pmCode))throw Error('Código de trabajador duplicado.');
  if(id){const prior=pmProfile(emp(id),p.start),changed=Object.entries(p).some(([k,x])=>k!=='start'&&String(prior[k]??'')!==String(x??''));if(changed&&state.runs.some(r=>pmApproved(r)&&r.month>=p.start.slice(0,7)&&r.lines.some(l=>l.employee===id)))throw Error('Registra una vigencia posterior a las planillas aprobadas.');}
  return true
 }catch(e){err(e.message);return false}
}
function pmSaveProfile(v,e){let hours=(mins(v.pmExit)-mins(v.pmEntry)-Number(v.pmBreak))/60,days=Number(v.pmDays);if(e.weekDays!==days||!e.daysOfWeek)e.daysOfWeek=Array.from({length:days},(_,i)=>i+1);Object.assign(e,{weekDays:days,dailyHours:hours,shiftStart:v.pmEntry,shiftEnd:v.pmExit,breakDefault:Number(v.pmBreak)});const p={...pmReadProfile(v),employee:e.id};if(v.pmCode)e.employeeCode=v.pmCode;if(v.pmExitReason)e.exitReason=v.pmExitReason;
 const old=pmProfiles().find(x=>x.employee===e.id&&x.start===p.start);if(!old||Object.entries(p).some(([k,x])=>String(old[k]??'')!==String(x??''))){state.payProfiles=pmProfiles().filter(x=>x.employee!==e.id||x.start!==p.start);state.payProfiles.push(p)}
}
const pmNovel=()=>state.payNovelties||(state.payNovelties=[]);
function pmNoveltyForm(worker=pPayrollWorker||pWorkerObj()?.id,month=pMonth){
 state=api.read();const e=emp(worker),x=pmNovel().find(x=>x.employee===worker&&x.month===month)||{};
 modal('Novedades de planilla','<form id="form" onsubmit="event.preventDefault();pmSaveNovelty()"><div class="fields">'+sel('Trabajador','employee',byEmployee(),worker,'w6')+field('Período','month',month,'month','w6','required')+pmNovelFields.map(([k,t])=>field(t,k,x[k]||0,'number','w6','min="0" step="0.01"')).join('')+area('Sustento y naturaleza de conceptos','note',x.note||'')+'</div><p class="p-note">No dupliques horas extra provenientes de asistencia. Movilidad, condiciones de trabajo, subsidios y EPS requieren sustento y clasificación fiscal. Estas novedades no crean movimientos.</p><div id="error" class="error"></div></form>','<button onclick="closeModal()">Cancelar</button><button class="primary" type="submit" form="form">Guardar novedades</button>',true);
 $('form').elements.employee.onchange=()=>pmNoveltyForm($('form').elements.employee.value,$('form').elements.month.value);$('form').elements.month.onchange=()=>pmNoveltyForm($('form').elements.employee.value,$('form').elements.month.value);
}
function pmSaveNovelty(){const v=fv();state=api.read();if(!emp(v.employee)||!pmMonth(v.month)||pLocked(v.month))return err('Revisa trabajador y período abierto.');
 const x={employee:v.employee,month:v.month,note:v.note||''};for(const [k] of pmNovelFields){x[k]=Number(v[k]||0);if(!Number.isFinite(x[k])||x[k]<0)return err('Importe inválido.')}state.payNovelties=pmNovel().filter(a=>a.employee!==x.employee||a.month!==x.month);state.payNovelties.push(x);persist();closeModal();render();toast('Novedades guardadas. Los borradores se actualizan automáticamente.')}
function pmParamStatus(m){
 const q=PM.params(m,state.payParameters||{});return pLocked(m)?'Cerrado':q.afpStatus;
}
function pmParameters(month=pMonth){
 state=api.read();if(!pmMonth(month))month=today().slice(0,7);
 const q=PM.params(month,state.payParameters||{}),o=state.payParameters?.[month]||{},reference=!q.afp&&!o.verified?PM.referenceAfp(month):null,a=q.afp||reference||{},closed=pLocked(month),pct=x=>x==null?'':Number((x*100).toFixed(4)),attrs='min="0" max="100" step="0.0001"';
 const status=pmParamStatus(month),year=month.slice(0,4),history=Array.from({length:12},(_,i)=>year+'-'+String(i+1).padStart(2,'0')).map(m=>'<button type="button" class="pm-param-month '+(m===month?'active':'')+'" onclick="pmParameters(\''+m+'\')"><b>'+esc(m)+'</b><small>'+esc(pmParamStatus(m))+'</small></button>').join('');
 const source=o.source||(q.afp&&q.confirmed?q.source:'');
 const common='<div class="fields">'+field('Mes de devengo','month',month,'month','w4','required')+field('RMV (S/)','rmv',q.rmv||'','number','w4','min="0.01" step="0.01" required')+field('UIT del ejercicio (S/)','uit',q.uit||'','number','w4','min="0.01" step="0.01" required')+field('ONP (%)','onp',pct(q.onp),'number','w4',attrs+' required')+field('EsSalud (%)','essalud',pct(q.essalud),'number','w4',attrs+' required')+field('Asignación familiar (% RMV)','family',pct(q.family),'number','w4',attrs+' required')+'</div>';
 const rows=PM.AFP_NAMES.map(k=>'<tr><th scope="row">'+esc(k)+'</th><td>'+field('',''+k,pct(a.flujo?.[k]),'number','w12',attrs+' aria-label="'+k+' comisión flujo (%)"')+'</td><td>'+field('','saldo_'+k,pct(a.saldo?.[k]),'number','w12',attrs+' aria-label="'+k+' comisión saldo anual (%)"')+'</td></tr>').join('');
 modal('Tasas y parámetros legales','<form id="form" onsubmit="event.preventDefault();pmSaveParams()"><div class="p-top"><div><b>Vigencia '+esc(month)+'</b><p>'+esc(status)+(o.revision?' · Revisión '+o.revision:'')+'</p></div><a target="_blank" rel="noopener" href="'+PM.SBS_URL+'">Consultar SBS ↗</a></div>'+common+'<section class="p-card pm-afp-card"><div class="p-top"><div><h2>Tasas AFP</h2><p>Elige el mes en SBS y verifica los valores antes de confirmar.</p></div></div>'+(reference?'<p class="p-note">Referencia histórica precargada: no se aplica a la planilla hasta confirmar el mes con SBS.</p>':'')+'<div class="fields">'+field('Aporte a fondo (%)','aporte',pct(a.aporte),'number','w4',attrs)+field('Prima de seguro (%)','prima',pct(a.prima),'number','w4',attrs)+field('Tope asegurable (S/)','tope',a.tope??'','number','w4','min="0.01" step="0.01"')+'</div><div class="p-scroll"><table class="p-gridtable pm-afp-table"><thead><tr><th>AFP</th><th>Flujo mensual (%)</th><th>Saldo anual (%)</th></tr></thead><tbody>'+rows+'</tbody></table></div><p class="p-note">Saldo anual es informativo; no se descuenta del sueldo. El tope sólo limita la prima.</p></section><div class="fields">'+area('Fuente oficial del período (SBS / norma)','source',source)+'</div><p class="p-note">'+(closed?'Período cerrado: consulta histórica sin edición.':'Confirma los datos de este mes. Los borradores se recalculan; las planillas aprobadas y los demás meses no cambian. Las tasas no se trasladan automáticamente al mes siguiente.')+'</p><div id="error" class="error"></div></form><details class="p-card pm-param-history"><summary>Consultar vigencias de '+esc(year)+'</summary><div class="pm-param-months">'+history+'</div></details>','<button onclick="closeModal()">Cerrar</button>'+(closed?'':'<button class="primary" type="submit" form="form">Confirmar tasas del mes</button>'),true);
 const f=$('form');f.elements.month.onchange=()=>pmParameters(f.elements.month.value);
 if(closed)for(const el of f.elements)if(el.name!=='month')el.disabled=true;
}
function pmSaveParams(){
 const v=fv();state=api.read();
 try{
  if(!pmMonth(v.month)||pLocked(v.month))throw Error('Selecciona un período abierto.');
  const {month,...q}=PM.periodParameters(v),old=state.payParameters?.[month],revision=(old?.revision|| (old?.verified?1:0))+1;
  const {revisions:priorRevisions=[],...prior}=old||{};
  state.payParameters=state.payParameters||{};state.payParameters[month]={...q,revision,updatedAt:new Date().toISOString(),revisions:old?[...priorRevisions,prior]:[]};
  persist();closeModal();render();toast('Tasas '+month+' guardadas. Los borradores del período se actualizaron.');
 }catch(e){err(e.message)}
}
function pmPaidGrat(e,m,p){
 const year=m.slice(0,4),cutoff=p.openingMonth||'',rows=[],warnings=[];
 for(const b of state.benefits.filter(b=>b.employee===e.id&&b.type==='Gratificación'&&b.rule&&b.status!=='Anulado'&&b.status!=='Borrador')){
  const entries=pCashEntries('benefit',b.id,e.id).filter(x=>x.date&&x.date.slice(0,7)<=m).sort((a,b)=>a.date.localeCompare(b.date));
  const paid=PM.money(entries.reduce((a,x)=>a+x.amount,0)),date=entries.at(-1)?.date?.slice(0,7);
  if(!date||!date.startsWith(year)||date<=cutoff)continue;
  if(paid>=b.amount&&entries.every(x=>x.date.slice(0,7)===date))rows.push({benefit:b.id,month:date,gross:Number(b.calc?.gross??b.amount)});
  else warnings.push('Gratificación con pagos parciales o en varios meses: revisar renta de quinta y retenciones.');
 }
 return {rows,warnings};
}
function pmPrior(e,m,p){

 let y=m.slice(0,4),cutoff=p.openingMonth||'',rows=state.runs.filter(r=>pmApproved(r)&&r.month>=y+'-01'&&r.month<m&&r.month>cutoff).flatMap(r=>r.lines.filter(l=>l.employee===e.id).map(l=>({month:r.month,line:l})));
 let previousGross=rows.reduce((s,x)=>s+Number(x.line.calc?.motor?.taxable5??(x.line.base+x.line.income-(x.line.items.find(a=>a.id==='c108')?.amount||0))),0),retentions=rows.map(x=>({month:x.month,amount:Number(x.line.items.find(a=>a.id==='c105')?.amount||0)}));
 if(cutoff.startsWith(y)&&cutoff<m){previousGross+=p.openingGross||0;let split=p.openingTaxBaseMonth&&p.openingTaxBaseMonth<cutoff?Number(p.openingTaxBase||0):0;if(split)retentions.push({month:p.openingTaxBaseMonth,amount:split});retentions.push({month:cutoff,amount:Number(p.openingTax||0)-split})}
 const paidGrat=pmPaidGrat(e,m,p);previousGross+=paidGrat.rows.filter(b=>b.month<m).reduce((a,b)=>a+b.gross,0);
 return {previousGross,retentions,rows,paidGrat};
}
// Manual incidences are dated inputs of the same motor, never stored as clock marks.
function pmManualFacts(e,m,input,begin,finish,strict=false){
 const facts=[],issues=[],seen=new Set(),hours=dailyHours(e);
 for(const a of input.manualIncidents||[]){
  const date=a.date,valid=typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&date.slice(0,7)===m&&date>=begin&&date<=finish&&Number(date.slice(8))>=1&&Number(date.slice(8))<=daysMonth(m)&&pPlanned(e,date);
  const msg=!valid?'Fecha fuera de la jornada o período: '+date:seen.has(date)?'Incidencia duplicada: '+date:pLeave(e,date)?'Incidencia coincide con vacaciones o permiso: '+date:!['Falta','Minutos'].includes(a.kind)||a.kind==='Minutos'&&(!Number.isInteger(+a.minutes)||+a.minutes<=0||+a.minutes>=hours*60)?'Revisa el tipo y los minutos: '+date:'';
  if(msg){if(strict)throw Error(msg);issues.push(msg);continue}
  seen.add(date);facts.push(a.kind==='Falta'?{date,status:'Falta'}:{date,status:'Presente',shortage:+a.minutes,ot:0});
 }
 return {facts,issues};
}
const pmPreviousCalc=payrollCalc;
payrollCalc=function(e,m,source='Asistencia',options={}){
 let l=pmPreviousCalc(e,m,source);if(!l)return null;
 const end=PM.dateEnd(m),input=options.input??pmMonthInput(e.id,m),master=pmProfile(e,end),p=pmEffectiveProfile(e,m,input),params=PM.params(m,state.payParameters||{}),c=l.calc||{},n=options.novelties??(pmNovel().find(x=>x.employee===e.id&&x.month===m)||{}),prev=pmPrior(e,m,p);
 let begin=e.join>m+'-01'?e.join:m+'-01',finish=e.exit&&e.exit<end?e.exit:end;
 const ct=state.contracts.filter(x=>x.employee===e.id&&x.start<=end&&(!x.end||x.end>=begin)).sort((a,b)=>b.start.localeCompare(a.start))[0];
 if(ct?.start>begin)begin=ct.start;if(ct?.end&&ct.end<finish)finish=ct.end;
 const manual=source==='Manual'?pmManualFacts(e,m,input,begin,finish):{facts:[],issues:[]},marks=source==='Manual'?manual.facts:(state.marksPE||[]).filter(x=>x.employee===e.id&&x.date>=begin&&x.date<=finish&&x.approved&&!pLeave(e,x.date));
 const salaryHistory=state.comps.filter(a=>a.employee===e.id),segments=PM.salarySegments(m,begin,finish,salaryHistory),period=PM.periodSalary(segments,c.salary,input.base),salaryAt=d=>period.manual?period.salary:salaryHistory.filter(a=>a.start<=d).sort((a,b)=>b.start.localeCompare(a.start))[0]?.amount??c.salary,days=segments.days,regime=c.regime,month=+m.slice(5),r=PM.R[regime],futureMonths=e.exit&&e.exit.startsWith(m.slice(0,4))?Math.max(0,+e.exit.slice(5,7)-month):12-month;
 const annualSalary=c.salary+Number(master.fixed||0)+(master.family==='SI'&&(regime==='General'||master.familySpecial==='SI')?Number(params.rmv||0)*params.family:0);
 // Future ordinary and gratifications use only projected service months; historical payments already enter priorGross.
 let gratProjected=prev.paidGrat.rows.filter(b=>b.month===m).reduce((a,b)=>a+b.gross,0);
 for(const payMonth of [7,12])if(payMonth>=month&&r?.grat){
  const semStart=payMonth===7?1:7,semEnd=payMonth===7?6:12;let count=0;
  for(let mm=semStart;mm<=semEnd;mm++){const d=m.slice(0,4)+'-'+String(mm).padStart(2,'0');if(e.join<=d+'-01'&&(!e.exit||e.exit>=PM.dateEnd(d)))count++}
  const period=m.slice(0,4)+'-'+String(payMonth===7?1:7).padStart(2,'0');
  const exists=state.benefits.some(b=>b.employee===e.id&&b.type==='Gratificación'&&b.period?.startsWith(period)&&prev.paidGrat.rows.some(x=>x.benefit===b.id));
  if(!exists)gratProjected+=annualSalary*r.grat*count/6*(p.health==='EPS'?1.0675:1.09);
 }
 const unpaidDates=[];for(let dt=begin;dt<=finish;dt=PR.shift(dt,1)){let leave=pLeave(e,dt);if(leave&&pLeaveEffect(leave)==='unpaid')unpaidDates.push(dt)}
 const x=PM.payroll({params,regime,profile:p,salary:period.salary,base:period.base,salaryAt,hours:c.hours,days,marks,manualHours:source==='Manual'?{h25:input.manual25||0,h35:input.manual35||0}:null,unpaidDates,unpaidDays:unpaidDates.length,novelties:n,previousGross:prev.previousGross,retentions:prev.retentions,futureOrdinary:annualSalary*futureMonths,gratProjected});
 x.issues.push(...manual.issues);x.warnings.push(...prev.paidGrat.warnings);if(source==='Asistencia'&&(input.manualIncidents?.length||input.manual25||input.manual35))x.warnings.push('Las incidencias y horas manuales guardadas no se aplican al usar Asistencia');x.salarySegments=segments.segments;x.periodBaseOverride=period.manual;x.monthlyEquivalent=PM.money(period.salary);x.profile={pension:p.pension,afp:p.afp,afpMode:p.afpMode,health:p.health,family:p.family,familySpecial:p.familySpecial,fixed:p.fixed,sis:p.sis,life:p.life,sctr:p.sctr,night:p.night};if(['nonRemTax','nonRemNoTax','holiday','night','subsidy','dso','judicial','epsCredit','epsCost'].some(k=>Number(n[k]||0)>0)&&!String(n.note||'').trim())x.issues.push('Documenta el sustento de los conceptos especiales');if(days!==PM.monthDays(m,begin,finish))x.issues.push('Faltan vigencias salariales: revisa cobertura del período');if(pmProfiles().some(a=>a.employee===e.id&&a.start>begin&&a.start<=finish))x.warnings.push('Cambio de parámetros personales dentro del mes: revisar prorrateo de asignaciones y seguros');
 const cutoff=month<=3?0:month===4?3:month<=7?4:month===8?7:month<=11?8:11;if(p.openingMonth?.startsWith(m.slice(0,4))&&Number(p.openingMonth.slice(5))>cutoff&&cutoff>0&&p.openingTax>0&&Number(p.openingTaxBaseMonth?.slice(5))!==cutoff)x.issues.push('Indica las retenciones acumuladas hasta el mes base SUNAT '+cutoff);
 if(p.openingMonth&&p.openingMonth>=m)x.issues.push('El mes ya está cubierto por los saldos migrados');
 const expected=Math.max(0,month-Math.max(1,e.join.startsWith(m.slice(0,4))?+e.join.slice(5,7):1));if(prev.rows.length<expected&&!(p.openingMonth&&p.openingMonth.startsWith(m.slice(0,4)))&&!pmDemoWorker(e))x.warnings.push('Historial anual incompleto: revisar ingresos y retenciones previos');
 if(c.leaveReview?.length)x.warnings.push('Revisar licencias y subsidios: '+c.leaveReview.join(', '));
 if(source==='Asistencia'&&(state.marksPE||[]).some(a=>a.employee===e.id&&a.date.startsWith(m)&&!a.approved))x.issues.push('Hay marcaciones pendientes de revisión');
 // The base and automatic concepts come from one motor; retain the existing loan links.
 let loans=l.items.filter(a=>['c106','c107'].includes(a.id));l.base=x.base;l.items=x.lines.map(a=>({id:a.id,code:state.concepts.find(z=>z.id===a.id)?.code||'Interno',name:a.label,type:a.type,amount:a.amount,fixed:true,base:a.base})).concat(loans);
 for(const item of l.items)if(!state.concepts.some(a=>a.id===item.id))state.concepts.push({id:item.id,code:'Interno',name:item.name,type:item.type,fixed:true});
 l.calc={...c,pension:p.pension,days,rmv:params.rmv,uit:params.uit,extra:x.lines.find(a=>a.id==='c002')?.amount||0,ot25:x.he25,ot35:x.he35,absence:x.absence,motor:x,rule:'PE-motor-2026.12'};return recalcTotals(l)
};
// Only positively identified sample records are eligible for the explicit demo preparation.
function pmDemoWorker(e){return !!e&&((/^demo[123]$/.test(e.id)&&e.doc==='DEMO00'+e.id.slice(-1)&&e.last?.endsWith('(demo)'))||(e.personalDemo===true&&e.doc==='DEMO-PERSONAL'&&e.last?.endsWith('(demo)')))}
function pmDemoMark(x){return x.note==='Ejemplo de tablero'&&!x.audit?.length&&x.punches?.length===4&&x.punches.every(p=>p.demo===true&&!p.photo)&&pComplete(x)&&x.lunchOut&&x.lunchIn&&mins(x.entry)<=mins(x.lunchOut)&&mins(x.lunchOut)<=mins(x.lunchIn)&&mins(x.lunchIn)<=mins(x.out)}
function pmDemoChanges(e,m,source){
 if(!pmDemoWorker(e)||pLocked(m)||state.runs.some(r=>pmApproved(r)&&r.month>=m&&r.lines.some(l=>l.employee===e.id)))return null;
 const end=PM.dateEnd(m),p=pmEffectiveProfile(e,m),q=PM.params(m,state.payParameters||{}),r=state.comps.filter(x=>x.employee===e.id&&x.start<=end).sort((a,b)=>b.start.localeCompare(a.start))[0];
 const pension=r&&(!r.pension||r.pension==='Por definir')?'ONP':null;
 const afp=r?.pension==='AFP'&&q.afp?(!p.afp&&Object.hasOwn(q.afp.flujo,'Habitat')?'Habitat':null):null;
 const afpMode=r?.pension==='AFP'&&q.afp&&!p.afpMode?'Flujo':null;
 const marks=source==='Asistencia'?(state.marksPE||[]).filter(x=>x.employee===e.id&&x.date.startsWith(m)&&!x.approved&&pmDemoMark(x)):[];
 return pension||afp||afpMode||marks.length?{e,r,pension,afp,afpMode,marks,profile:p}:null;
}
function pmFixDemo(id,m,runId=''){
 state=api.read();const run=runId&&state.runs.find(r=>r.id===runId&&r.status==='Borrador'&&r.month===m&&r.lines.some(l=>l.employee===id));if(runId&&!run)return toast('Borrador no disponible.');
 const e=emp(id),c=pmDemoChanges(e,m,run?run.source||'Asistencia':pSource);if(!c)return toast('No hay datos de ejemplo que completar. Revisa los datos pendientes manualmente.');
 const changes=[c.pension?'sistema pensionario ONP (ejemplo)':'',c.afp?'AFP '+c.afp+' (ejemplo)':'',c.afpMode?'comisión '+c.afpMode+' (ejemplo)':'',c.marks.length?'revisar y aprobar '+c.marks.length+' marcaciones precargadas de ejemplo (sin autorizar horas extra)':''].filter(Boolean);
 if(!confirm('Preparar '+name(e)+' · '+m+': '+changes.join('; ')+'. Solo datos de demostración. No se registrarán pagos. ¿Continuar?'))return;
 if(c.pension){const start=c.r.start>m+'-01'?c.r.start:m+'-01';if(c.r.start===start)c.r.pension=c.pension;else state.comps.push({...c.r,id:uid(),start,pension:c.pension});}
 if(c.afp||c.afpMode){const {pension,...profile}=c.profile,start=profile.start&&profile.start>m+'-01'?profile.start:m+'-01';state.payProfiles=pmProfiles().filter(x=>x.employee!==id||x.start!==start);state.payProfiles.push({...profile,employee:id,start,...(c.afp?{afp:c.afp}:{}),...(c.afpMode?{afpMode:c.afpMode}:{})});}
 for(const x of c.marks)Object.assign(x,pMarkCalc(e,x),{approved:true,ot:0,audit:[{date:new Date().toISOString(),note:'Revisión explícita de marcación de demostración'}]});
 if(run){run.lines=run.lines.map(l=>l.employee===id?payrollCalc(e,m,run.source||'Asistencia')||l:l);}
 persist();render();if(run)runDetail(run.id);toast('Datos de ejemplo preparados. Revisa el cálculo y aprueba la planilla.');
}
function pmReviewAttendance(id,m){closeModal();api.personalSelection={company:api.company(),target:'asistencia',month:m,worker:id};go('rrhh-asistencia')}
function pmRecalculateRun(id){state=api.read();const r=state.runs.find(x=>x.id===id&&x.status==='Borrador');if(!r)return;if(!confirm('¿Recalcular el borrador con los datos vigentes?'))return;const lines=r.lines.map(l=>{const e=emp(l.employee);return e&&payrollCalc(e,r.month,r.source||'Asistencia')});if(lines.some(l=>!l))return err('Revisa trabajadores y remuneraciones vigentes.');r.lines=lines;persist();render();runDetail(id)}
function pmAlertRows(lines,m,source,runId=''){
 return lines.map(l=>{const e=emp(l.employee),x=l.calc?.motor;if(!x)return '<div>Recalcula el borrador con el motor vigente.</div>';if(!x.issues.length&&!x.warnings.length)return '';const a="'"+esc(l.employee)+"','"+m+"'";let actions='';if(x.issues.some(t=>/AFP|pensionario|salud|SIS/.test(t)))actions+='<button type="button" onclick="editEmployee(\''+esc(l.employee)+'\')">Editar ficha</button>';if(x.issues.some(t=>/marcaciones/.test(t)))actions+='<button type="button" onclick="pmReviewAttendance('+a+')">Revisar asistencia</button>';if(x.issues.some(t=>/parámetros|AFP:/.test(t)))actions+='<button type="button" onclick="pmParameters(\''+m+'\')">Tablas legales</button>';if(pmDemoChanges(e,m,source))actions+='<button type="button" class="primary" onclick="pmFixDemo('+a+',\''+esc(runId)+'\')">Preparar ejemplo</button>';return '<div style="margin:7px 0"><b>'+esc(l.name)+'</b> · '+esc([...x.issues,...x.warnings].join('; '))+(actions?'<div class="p-actions" style="margin-top:6px">'+actions+'</div>':'')+'</div>'}).join('');
}
// One editor, one motor. Monthly overrides are explicit and never alter approved snapshots or the worker master.
const pmInputFields=[['pension','Sistema pensionario',['Por definir','ONP','AFP','No aplica']],['afp','AFP',[['','Seleccionar AFP'],'Habitat','Integra','Prima','Profuturo']],['afpMode','Tipo de comisión',[['','Seleccionar modalidad'],'Flujo','Saldo']],['health','Salud',['Por definir','EsSalud','EPS','SIS']],['family','Asignación familiar acreditada',['NO','SI']],['familySpecial','Derecho especial conservado',['NO','SI']],['night','Jornada íntegramente nocturna',['NO','SI']]];
const pmInputMoney=[['fixed','Otros remunerativos fijos (S/mes)'],['sis','Cuota SIS confirmada'],['life','Costo Vida Ley'],['sctr','Costo SCTR']];
function pmMonthInput(employee,month){return (state.payInputs||[]).find(a=>a.employee===employee&&a.month===month)||{}}
function pmEffectiveProfile(e,m,input=pmMonthInput(e.id,m)){return {...pmProfile(e,PM.dateEnd(m)),...(input.profile||{})}}
function pmLineNorm(l){return JSON.stringify([l.base,l.items,l.loanAlloc,l.calc,l.income,l.deduct,l.employer])}
function pmRefreshRun(r){
 if(r.status!=='Borrador')return false;let changed=false;
 r.lines=r.lines.map(l=>{const e=emp(l.employee),next=e&&payrollCalc(e,r.month,r.source||'Asistencia');if(!next){if(l.calc?.motor&&!l.calc.motor.issues.includes('No hay remuneración o contrato vigente')){changed=true;return {...l,reviewed:false,calc:{...l.calc,motor:{...l.calc.motor,issues:[...l.calc.motor.issues,'No hay remuneración o contrato vigente']}}}}return l;}
  if(pmLineNorm(l)===pmLineNorm(next))return l;changed=true;return {...next,note:l.note||'',reviewed:false};});
 return changed;
}
function pmRefreshDrafts(){let changed=false;for(const r of state.runs)if(pmRefreshRun(r))changed=true;if(changed)persist();return changed}
const pmOriginalPersist=persist;
persist=function(){for(const r of state.runs)if(r.status==='Borrador')pmRefreshRun(r);pmOriginalPersist()};
const pmBeforeApprove=approveRun;
approveRun=function(id){
 state=api.read();const run=state.runs.find(r=>r.id===id);if(!run||run.status!=='Borrador')return;
 if(pmRefreshRun(run)){persist();render();runDetail(id);return toast('Se actualizaron los importes. Revísalos antes de aprobar.')}
 for(const l of run.lines){if(!l.calc?.motor||!emp(l.employee))return err('Revisa los datos vigentes del trabajador.');const x=l.calc.motor;
  if(!payrollCalc(emp(l.employee),run.month,run.source||'Asistencia'))return err('Revisa la remuneración o el contrato del trabajador.');if(x.issues.length)return err(l.name+': '+x.issues.join('; '));if(x.warnings.length&&!l.reviewed)return err('Revisa las alertas del trabajador y confirma su detalle.');}
 pmBeforeApprove(id);
};
function pmLineData(r,l){
 const e=emp(l.employee),m=r.month,source=r.source||'Asistencia',master=pmProfile(e,PM.dateEnd(m)),input=pmMonthInput(e.id,m),profile=pmEffectiveProfile(e,m,input),nov=pmNovel().find(n=>n.employee===e.id&&n.month===m)||{},reference=payrollCalc(e,m,source,{input:{},novelties:nov});
 return {r,l,e,m,source,master,input,profile,nov,reference};
}
function pmNumber(label,k,value,w='w4'){return field(label,k,value,'number',w,'min="0" step="0.01" required')}
function pmLineRead(d,v,strict=true){
 const pending=[],input={employee:d.e.id,month:d.m,profile:{}},nov={...d.nov,employee:d.e.id,month:d.m,note:String(v.note||'').trim()};
 const number=k=>{const x=v[k];if(x==null||x===''||!Number.isFinite(+x)||+x<0)throw Error('Completa los importes con valores válidos.');return PM.money(+x)};
 const base=number('base');if(base!==d.reference.base)input.base=base;
 for(const [key,,vals] of pmInputFields){const a=v['pi_'+key];if(!vals.some(x=>(Array.isArray(x)?x[0]:x)===a))throw Error('Selecciona una opción válida.');if(a!==d.master[key])input.profile[key]=a}
 for(const [key] of pmInputMoney){const a=number('pi_'+key);if(a!==Number(d.master[key]||0))input.profile[key]=a}
 for(const [key] of pmNovelFields)nov[key]=number('pn_'+key);
 if(d.source==='Manual'){
  input.manual25=number('manual25');input.manual35=number('manual35');
  const incidents=Object.keys(v).filter(k=>k.startsWith('inc_date_')).map(k=>{const i=k.slice(9),date=v[k],kind=v['inc_kind_'+i];return {date,kind,minutes:kind==='Falta'?0:Number(v['inc_minutes_'+i])}});
  if(incidents.some(a=>!a.date)){const msg='Selecciona la fecha de cada incidencia o quita la fila vacía.';if(strict)throw Error(msg);pending.push(msg)}
  input.manualIncidents=incidents.filter(a=>a.date);
  if(input.manualIncidents.length){
   if(!nov.note){const msg='Indica el sustento de las incidencias antes de guardar.';if(strict)throw Error(msg);pending.push(msg)}
   if(strict){let begin=d.e.join>d.m+'-01'?d.e.join:d.m+'-01',finish=d.e.exit&&d.e.exit<PM.dateEnd(d.m)?d.e.exit:PM.dateEnd(d.m),ct=state.contracts.filter(x=>x.employee===d.e.id&&x.start<=finish&&(!x.end||x.end>=begin)).sort((a,b)=>b.start.localeCompare(a.start))[0];if(ct?.start>begin)begin=ct.start;if(ct?.end&&ct.end<finish)finish=ct.end;pmManualFacts(d.e,d.m,input,begin,finish,true);}
  }
 }else{input.manual25=d.input.manual25||0;input.manual35=d.input.manual35||0;input.manualIncidents=d.input.manualIncidents||[]}
 return {input,nov,pending};
}
let pmEditor=null,pmIncIndex=0;
function pmIncidentRow(a={}){
 const i=pmIncIndex++,date=a.date||'',kind=a.kind||'Falta',minutes=a.minutes||0;
 const bounds=pmEditor?'min="'+esc(pmEditor.m+'-01')+'" max="'+esc(PM.dateEnd(pmEditor.m))+'"':'';
 return '<div class="p-inc-row">'+field('Fecha','inc_date_'+i,date,'date','w4',bounds)+sel('Incidencia','inc_kind_'+i,[['Falta','Falta día completo'],['Minutos','Tardanza / retiro (minutos)']],kind,'w4')+field('Minutos','inc_minutes_'+i,minutes,'number','w4','min="0" step="1"')+'<div class="p-inc-amount"><span>Descuento estimado</span><b id="pmIncAmount_'+i+'">—</b></div><button type="button" title="Quitar incidencia" onclick="this.parentElement.remove();document.getElementById(\'form\').elements.reviewed.checked=false;pmLinePreview()">Quitar</button></div>';
}
function pmAddIncident(){ $('pmIncidents').insertAdjacentHTML('beforeend',pmIncidentRow());$('form').elements.reviewed.checked=false;pmLinePreview() }
function pmPrepareEdit(id){
 state=api.read();const e=emp(id),l=e&&payrollCalc(e,pMonth,pSource);
 if(!e)return;if(!l)return modal(name(e)+' · Datos pendientes','<p class="p-note">Falta contrato o remuneración vigente en '+esc(pMonth)+'.</p><div class="p-actions"><button onclick="editEmployee('+esc(JSON.stringify(id))+')">Editar ficha</button><button onclick="go(\'rrhh-remuneraciones\')">Remuneraciones</button><button onclick="go(\'rrhh-contratos\')">Contratos</button></div>','<button onclick="closeModal()">Volver</button>');
 if(pLocked(pMonth)){const r=state.runs.find(r=>r.month===pMonth&&pmApproved(r));if(r){pPrepareRun=false;render();return runDetail(r.id)}return}
 const d=pmLineData({id:'',month:pMonth,source:pSource,status:'Borrador'},pmApplyPrepareReview(l,pMonth,pSource));d.prepare=true;pmOpenLineEditor(d);
}
lineForm=function(id,i){
 state=api.read();const r=state.runs.find(x=>x.id===id&&x.status==='Borrador'),l=r?.lines[i];if(!l||!emp(l.employee))return;
 pmOpenLineEditor(pmLineData(r,l));
};
function pmOpenLineEditor(d){
 if(!d.reference)return toast('Revisa el contrato y remuneración del trabajador.');pmEditor=d;pmIncIndex=0;
 const {l,profile:p,source}=d,current=payrollCalc(d.e,d.m,d.source),id=d.r.id;
 const section=(title,body)=>'<section class="p-card p-line-section"><h2>'+title+'</h2>'+body+'</section>';
 const selectField=([k,title,opts])=>sel(title,'pi_'+k,opts,p[k]||'','w4');
 const common=section('Novedades del período','<div class="fields">'+pmNovelFields.slice(0,2).map(([k,t])=>pmNumber(t,'pn_'+k,d.nov[k]||0,'w6')).join('')+(source==='Manual'?pmNumber('Horas extra autorizadas · 25%','manual25',d.input.manual25||0,'w6')+pmNumber('Horas extra autorizadas · 35%','manual35',d.input.manual35||0,'w6'):'')+'</div>'+
 (source==='Manual'?'<div class="p-inc-top"><b>Faltas y minutos no trabajados</b><button type="button" onclick="pmAddIncident()">+ Incidencia</button></div><div id="pmIncidents">'+(d.input.manualIncidents||[]).map(pmIncidentRow).join('')+'</div><p class="p-note">El descuento se calcula automáticamente según la fecha y la jornada. No registres permisos o vacaciones aquí. El total aplica el redondeo y los límites del motor; descanso semanal (DSO) se revisa por separado.</p>':'<p class="p-note">Horas extra, faltas y tardanzas provienen únicamente de Asistencia aprobada.</p>')+
 '<details class="p-line-advanced" '+(pmNovelFields.slice(2).some(([k])=>Number(d.nov[k]||0)>0)?'open':'')+'><summary>Otros ingresos, descuentos y ajustes</summary><div class="fields">'+pmNovelFields.slice(2).map(([k,t])=>pmNumber(t,'pn_'+k,d.nov[k]||0,'w6')).join('')+'</div></details><div class="fields">'+area('Observación / sustento','note',d.nov.note||l.note||'')+'</div>');
 const advanced='<details class="p-card p-line-advanced" '+(current.calc?.motor?.issues.some(t=>/pensionario|AFP|salud|SIS/.test(t))?'open':'')+'><summary>Remuneración, pensión y salud</summary><div class="fields">'+pmNumber('Base del período (S/)','base',current.base,'w6')+field('Remuneración según vigencia','reference',d.reference.base,'number','w6','readonly')+
 pmNumber('Otros remunerativos fijos (S/mes)','pi_fixed',p.fixed||0)+selectField(pmInputFields[4])+selectField(pmInputFields[5])+selectField(pmInputFields[6])+pmInputFields.slice(0,4).map(selectField).join('')+pmInputMoney.slice(1).map(([k,t])=>pmNumber(t,'pi_'+k,p[k]||0)).join('')+'</div><p class="p-note">Ajustes solo para este mes; no modifican la ficha salarial.</p><div id="pmLineRates" class="p-form-preview"></div><button type="button" onclick="pmResetLine()">Usar datos de ficha</button></details>';
 modal(l.name+' · Detalle de planilla','<form id="form" onsubmit="event.preventDefault();pmSaveLine()"><div id="pmLineTotals" class="p-form-preview"></div><div id="pmPreviewStatus" class="p-preview-status" role="status" hidden></div><div class="p-line-layout"><div>'+common+advanced+'</div><div id="pmLineCalc"></div></div>'+'<label id="pmLineReview" class="p-inline" style="margin:12px 0" hidden><input type="checkbox" name="reviewed" '+(l.reviewed?'checked':'')+'> Confirmo haber revisado las alertas del cálculo.</label><div id="error" class="error"></div></form>',(d.prepare?'<button onclick="closeModal()">Volver</button>':'<button onclick="runDetail(\''+id+'\')">Volver</button>')+'<button class="primary" type="submit" form="form">'+(d.prepare?'Guardar ajustes':'Guardar')+'</button>',true);
 $('form').oninput=ev=>{if(ev.target.name!=='reviewed')$('form').elements.reviewed.checked=false;pmLinePreview()};$('form').onchange=pmLinePreview;pmLinePreview();
}

function pmResetLine(){
 const d=pmEditor,f=$('form');if(!d||!f)return;
 f.elements.base.value=d.reference.base;for(const [k] of pmInputFields)f.elements['pi_'+k].value=d.master[k]||'';for(const [k] of pmInputMoney)f.elements['pi_'+k].value=d.master[k]||0;f.elements.reviewed.checked=false;pmLinePreview();
}
function pmLinePreview(){
 const d=pmEditor,f=$('form');if(!d||!f)return;const v=fv(),afp=v.pi_pension==='AFP';for(const k of Object.keys(v).filter(k=>k.startsWith('inc_kind_'))){const control=f.elements['inc_minutes_'+k.slice(9)];if(control){control.closest('label').hidden=v[k]==='Falta';}}
 for(const k of ['afp','afpMode'])f.elements['pi_'+k].closest('label').hidden=!afp;
 f.elements.pi_sis.closest('label').hidden=v.pi_health!=='SIS';
 try{const a=pmLineRead(d,v,false),l=payrollCalc(d.e,d.m,d.source,{input:a.input,novelties:a.nov});if(!l)throw Error('Revisa la remuneración y el contrato vigente.');const x=l.calc.motor,p=x.profile,rate=x.afp,q=x.params,pct=n=>n==null?'Pendiente':(n*100).toFixed(2)+'%';
  const blocks=[['Base pensionaria',money(x.pensionBase)],['Base salud',money(x.healthBase)],['Valor hora',money(x.rate)]];
  if(p.pension==='AFP')blocks.push(['Fondo obligatorio',pct(rate?.aporte)],['Prima seguro',pct(rate?.prima)],['Tope asegurable',rate?money(rate.tope):'Pendiente'],['Comisión sobre sueldo',pct(rate?.flujo)],...(p.afpMode==='Saldo'?[['Comisión sobre saldo anual',pct(rate?.saldo)]]:[]));
  if(p.pension==='ONP')blocks.push(['ONP',pct(q.onp)]);if(['EsSalud','EPS'].includes(p.health))blocks.push(['EsSalud',pct(q.essalud)]);
  $('pmLineRates').innerHTML=blocks.map(([t,n])=>'<div><span>'+t+'</span><b>'+n+'</b></div>').join('');
  const pending=x.issues.length>0||a.pending.length>0;
  const seen=new Set();
  for(const k of Object.keys(v).filter(k=>k.startsWith('inc_date_'))){
   const i=k.slice(9),date=v[k],kind=v['inc_kind_'+i],row=$('pmIncAmount_'+i);if(!row)continue;
   const detail=!seen.has(date)&&x.attendanceDetails?.find(t=>t.date===date&&t.kind===kind&&(kind==='Falta'||t.minutes===+v['inc_minutes_'+i]));
   row.textContent=!date?'Elige fecha':detail?money(detail.amount):'No aplicada';if(detail)seen.add(date);
  }
  $('pmPreviewStatus').hidden=!a.pending.length;$('pmPreviewStatus').textContent=a.pending.length?'Vista preliminar · '+a.pending.join(' '):'';
  $('pmLineTotals').innerHTML=[['Ingresos',money(l.base+l.income)],['Descuentos',money(l.deduct)],['Aportes empresa',money(l.employer)],[pending?'Neto provisional':'Neto a pagar',money(net(l))],['Costo empresa',money(x.cost)]].map(([t,n])=>'<div><span>'+t+'</span><b>'+n+'</b></div>').join('');
  const rows=[{name:'Remuneración base',type:'Ingreso',amount:l.base},...l.items];if(afp&&p.afpMode==='Saldo'&&rate)rows.push({name:'Comisión sobre sueldo (saldo)',type:'Descuento',amount:0});const missing=x.issues.map(t=>'<li>'+esc(t)+'</li>').join(''),warnings=x.warnings.map(t=>'<li>'+esc(t)+'</li>').join('');
  const alertActions=pmAlertRows([l],d.m,d.source,d.prepare?'':d.r.id);const note=afp&&p.afpMode==='Saldo'?'<p class="p-note">La comisión anual se cobra al fondo administrado, no al sueldo. En la planilla solo se retienen fondo y seguro.</p>':'';
  $('pmLineCalc').innerHTML='<section class="p-card" style="margin-top:10px"><div class="p-top"><div><h2>Detalle calculado</h2><p>'+esc(d.m)+' · '+esc(l.calc.regime)+' · '+esc(d.source)+'</p></div><button type="button" onclick="go(\'rrhh-formulas\')">Fórmulas</button></div><div class="p-inc-rates"><div><span>Valor día de referencia</span><b>'+money(x.dayRate)+'</b></div><div><span>Valor hora de referencia</span><b>'+money(x.rate)+'</b></div></div><div class="p-scroll"><table class="p-gridtable" style="min-width:360px"><thead><tr><th>Concepto</th><th>Tipo</th><th>Importe</th></tr></thead><tbody>'+rows.map(a=>'<tr><td>'+esc(a.name)+'</td><td>'+esc(a.type)+'</td><td><b>'+money(a.amount)+'</b></td></tr>').join('')+'</tbody></table></div>'+note+'<details class="p-line-advanced"><summary>Bases y cálculo tributario</summary><div class="p-form-preview">'+[['UIT',q.uit?money(q.uit):'Pendiente'],['Renta anual proyectada',x.tax?money(x.tax.projected):'Pendiente'],['Retenciones previas',x.tax?money(x.tax.retained):'Pendiente'],['Quinta del mes',x.tax?money(x.tax.withholding):'Pendiente'],['Horas 25%',x.he25],['Horas 35%',x.he35]].map(([t,n])=>'<div><span>'+t+'</span><b>'+n+'</b></div>').join('')+'</div></details>'+(missing||warnings?'<div class="p-note"><strong>'+(pending?'Datos pendientes antes de aprobar':'Revisión del cálculo')+'</strong>'+alertActions+'</div>':'')+'</section>';
  $('pmLineReview').hidden=!x.warnings.length;$('error').textContent='';d.preview=l;
 }catch(e){d.preview=null;$('error').textContent=e.message;$('pmPreviewStatus').hidden=false;$('pmPreviewStatus').textContent='Último cálculo disponible · completa los campos para actualizar. '+e.message;for(const k of Object.keys(v).filter(k=>k.startsWith('inc_date_'))){const row=$('pmIncAmount_'+k.slice(9));if(row)row.textContent='Pendiente';}}
}
function pmSaveLine(){
 const d=pmEditor;if(!d)return;const v=fv();state=api.read();const r=d.prepare?null:state.runs.find(x=>x.id===d.r.id&&x.status==='Borrador'&&x.month===d.m);const i=r?.lines.findIndex(x=>x.employee===d.e.id)??-1;
 if(pLocked(d.m)||!emp(d.e.id)||(!d.prepare&&(!r||i<0)))return err('El período o borrador ya no está disponible.');
 try{const current=payrollCalc(emp(d.e.id),d.m,d.source);if(!current)return err('Revisa la remuneración vigente.');const fresh=pmLineData(d.prepare?d.r:r,d.prepare?current:r.lines[i]);if(!fresh.reference||pmLineNorm(d.reference)!==pmLineNorm(fresh.reference))return err('Los datos de origen cambiaron. Vuelve a abrir el detalle para aplicar tus ajustes.');
  const a=pmLineRead(fresh,v),next=payrollCalc(fresh.e,d.m,fresh.source,{input:a.input,novelties:a.nov});if(!next||net(next)<0)return err('Revisa la remuneración y descuentos.');
  state.payInputs=(state.payInputs||[]).filter(x=>x.employee!==d.e.id||x.month!==d.m);if(a.input.base!=null||Object.keys(a.input.profile).length||a.input.manual25||a.input.manual35||a.input.manualIncidents?.length)state.payInputs.push(a.input);
  state.payNovelties=pmNovel().filter(x=>x.employee!==d.e.id||x.month!==d.m);if(pmNovelFields.some(([k])=>a.nov[k])||a.nov.note)state.payNovelties.push(a.nov);
  if(d.prepare){const key=pmReviewKey(d.e.id,d.m,d.source);if(v.reviewed&&!next.calc.motor.issues.length)pmPrepareReviews.set(key,pmLineNorm(next));else pmPrepareReviews.delete(key);}
  else r.lines[i]={...next,note:a.nov.note,reviewed:!!v.reviewed};
  persist();pmEditor=null;render();if(d.prepare){pOpenPrepareRun();toast('Ajustes del período guardados.')}else{runDetail(r.id);toast('Planilla recalculada.')}
 }catch(e){err(e.message)}
}
const pmLivePayroll=payroll;
payroll=function(){pmRefreshDrafts();pmLivePayroll()};
const pmPrevSettings=pSettings;
pSettings=function(){pmPrevSettings();app.insertAdjacentHTML('afterbegin','<div class="p-card" style="margin-bottom:10px"><div class="p-top"><div><h2>Parámetros de planilla</h2><p>AFP, ONP, EsSalud, RMV y UIT por mes de devengo.</p></div><div class="p-actions"><button onclick="pmParameters()">Tasas y parámetros legales</button><button onclick="pmHonorarios()">Simular honorarios</button></div></div></div>')};
function pmHonorarios(){modal('Honorarios · cuarta categoría','<form id="form" oninput="pmHonorPreview()"><div class="fields">'+field('Importe bruto (S/)','gross',2000,'number','w6','min="0" step="0.01"')+sel('Agente de retención','agent',['SI','NO'],'SI','w6')+sel('Suspensión vigente y sustentada','suspension',['NO','SI'],'NO','w6')+'</div><div id="pmHonor" class="p-form-preview"></div><p class="p-note">Solo simulación de recibo por honorarios: 8% cuando corresponde y supera S/ 1,500. No es quinta categoría ni trabajador en planilla. Si el recibo aún no está registrado, usa Pagos > Honorarios. No dupliques un compromiso ya registrado en Compras/Gastos.</p></form>','<button onclick="closeModal()">Cerrar</button>');pmHonorPreview()}
function pmHonorPreview(){let v=fv();try{let q=PM.honorarios({gross:v.gross,agent:v.agent==='SI',suspension:v.suspension==='SI'});$('pmHonor').innerHTML=pKv('Retención',money(q.retained))+pKv('Neto a pagar',money(q.net))}catch{$('pmHonor').textContent='Revisa el importe.'}}
// Historical benefit bases: one line per devengo; separate regular variable concepts.
function pmPeriodMonths(first,last){let a=[];for(let y=+first.slice(0,4),m=+first.slice(5);a.length<24;){let k=y+'-'+String(m).padStart(2,'0');if(k>last)break;a.push(k);if(++m===13){m=1;y++}}return a}
function pmBenefitHistory(e,first,last,cut=PM.dateEnd(last),baseCut=cut,variableFirst=first,variableLast=last){
 let months=pmPeriodMonths(first,last),rows=months.map(m=>state.runs.find(r=>r.month===m&&pmApproved(r))?.lines.find(l=>l.employee===e.id)),p=pmProfile(e,baseCut),r=PM.R[pWorkerRegimeAt(e.id,baseCut)],salary=state.comps.filter(x=>x.employee===e.id&&x.start<=baseCut).sort((a,b)=>b.start.localeCompare(a.start))[0]?.amount||0;
 let variableRows=pmPeriodMonths(variableFirst,variableLast).map(m=>state.runs.find(r=>r.month===m&&pmApproved(r))?.lines.find(l=>l.employee===e.id));
 let variable=['c002','c003','pe-holiday','pe-night','c004'].reduce((s,id)=>s+PM.regularAverage(variableRows.map(l=>l?.items.find(a=>a.id===id)?.amount||0)),0);
 let family=p.family==='SI'&&(pWorkerRegimeAt(e.id,baseCut)==='General'||p.familySpecial==='SI')?((q)=>Number(q.rmv||0)*q.family)(PM.params(baseCut.slice(0,7),state.payParameters||{})):0;
 let total=0,complete=0,excluded=0,gratExcluded=0;
 for(let m of months){let end=PM.dateEnd(m),a=e.join>m+'-01'?e.join:m+'-01',b=e.exit&&e.exit<end?e.exit:end;if(b>cut)b=cut;if(a>b)continue;total+=PM.monthDays(m,a,b);if(a===m+'-01'&&b===end)complete++;
 const l=rows[months.indexOf(m)],c=l?.calc;const missed=Number(c?.motor?.absence??c?.absence??0)+Number(c?.unpaidDays||0);excluded+=missed;if(a===m+'-01'&&b===end)gratExcluded+=missed;}
 return {base:PM.money(salary+Number(p.fixed||0)+family+variable),total,complete,excluded,gratExcluded,variable,p,historyCount:rows.filter(Boolean).length,r};
}
pBenefitSuggestion=function(t,x){
 let e=emp(x.employee),bounds=pPeriodBounds(t,x.period||pSuggestedPeriod(t,x.date||today()));if(!e||!bounds)return{salary:0,months:0,days:0,excluded:0,prior:0};
 let [first,last]=bounds,h=t==='Gratificación'&&last.endsWith('-12')?pmBenefitHistory(e,first,last,PM.dateEnd(last),last.slice(0,4)+'-11-30',last.slice(0,4)+'-06',last.slice(0,4)+'-11'):pmBenefitHistory(e,first,last),salary=h.base;
 let previous=0,prior=h.p.openingCTS||0;
 if(t==='CTS'){
  const grat=state.benefits.filter(b=>b.employee===e.id&&b.type==='Gratificación'&&b.date>=first+'-01'&&b.date<=PM.dateEnd(last)&&pBenefitStatus(b)==='Pagado').sort((a,b)=>b.date.localeCompare(a.date))[0];previous=grat?.calc?.lines?.find(l=>l.label==='Gratificación')?.amount??h.p.openingGrat??0;
  salary+=previous/6;for(const b of state.benefits.filter(b=>b.employee===e.id&&b.type==='CTS'&&b.date<first+'-01'&&pBenefitStatus(b)==='Pagado'))if(Number(b.inputs?.base)>0)prior+=Number(b.calc?.lines?.[0]?.amount||0)/Number(b.inputs.base)*30;
  const eligible=h.total>=30&&(Number(contract(e.id)?.hours||0)/Math.max(1,e.weekDays||5)>=4),service=eligible?Math.max(0,h.total-h.excluded):0;return {salary:PM.money(salary),months:Math.min(6,Math.floor(service/30)),days:service%30,prior:PM.money(prior),excluded:h.excluded,history:h.historyCount,variable:h.variable}
 }
 return {salary:PM.money(salary),months:h.complete,days:0,prior:0,excluded:h.gratExcluded,history:h.historyCount,variable:h.variable};
};
function pmSettlement(e,date){
 if(!e||!date||e.exit!==date)return{};
 const y=+date.slice(0,4),m=+date.slice(5,7),last=date.slice(0,7),regime=pWorkerRegimeAt(e.id,date),p=pmProfile(e,date),r=PM.R[regime];if(!r)return{};
 const ctsStart=m<=4?(y-1)+'-11':m<=10?y+'-05':y+'-11',gStart=m<=6?y+'-01':y+'-07';
 let ch=pmBenefitHistory(e,ctsStart,last,date),gh=pmBenefitHistory(e,gStart,last,date),grat=state.benefits.filter(b=>b.employee===e.id&&b.type==='Gratificación'&&b.date<date&&pBenefitStatus(b)==='Pagado').sort((a,b)=>b.date.localeCompare(a.date))[0],
  cts=PM.cts({regime,base:ch.base+Number(grat?.calc?.lines?.[0]?.amount??p.openingGrat??0)/6,months:Math.floor(ch.total/30),days:ch.total%30,excluded:ch.excluded,priorDays:p.openingCTS,eligible:ch.total>=30&&Number(contract(e.id)?.hours||0)/Math.max(1,e.weekDays||5)>=4});
 let g=PM.gratification({regime,base:gh.base,months:gh.complete,excluded:gh.gratExcluded,bonus:p.health==='EPS'?.0675:.09});
 // If already registered for this semester, do not include the same benefit.
 if(state.benefits.some(b=>b.employee===e.id&&b.type==='Gratificación'&&b.period?.startsWith(gStart)&&['Aprobado','Pago parcial','Pagado'].includes(pBenefitStatus(b))))g={gross:0,extra:0};
 if(state.benefits.some(b=>b.employee===e.id&&b.type==='CTS'&&b.period?.startsWith(ctsStart)&&['Aprobado','Pago parcial','Pagado'].includes(pBenefitStatus(b))))cts=0;
 let years=Math.max(0,+date.slice(0,4)-+e.join.slice(0,4)-(date.slice(5)<e.join.slice(5)?1:0)),anniversary=(+e.join.slice(0,4)+years)+e.join.slice(4),elapsed=PM.calendarDays(anniversary,date),earned=pmVacationBalanceAt(e,date).available;
 let vac=PM.vacation({regime,base:gh.base,acquired:earned,months:Math.min(11,Math.floor(elapsed/30)),days:elapsed%30,eligible:elapsed>=30||earned>0}).amount;
 const approved=state.runs.some(run=>pmApproved(run)&&run.month===last&&run.lines.some(l=>l.employee===e.id));const l=approved?null:payrollCalc(e,last,'Asistencia');
 return {salary:l?PM.money(l.base+l.income-(l.items.find(a=>a.id==='c108')?.amount||0)-(l.items.find(a=>a.id==='pe-dso')?.amount||0)):0,cts,grat:g.gross,extra:g.extra,vac,indemn:0,other:0};
}
const pmOldBenefitFields=pBenefitFields;
pBenefitFields=function(t,x={}){
 const sug=pBenefitSuggestion(t,x),e=emp(x.employee),p=e?pmProfile(e,x.date||today()):{};
 if(t==='Liquidación'){let a=pmSettlement(e,x.date),merged={...a,...Object.fromEntries(Object.entries(x).filter(([k,v])=>v!==undefined))};return pmOldBenefitFields(t,merged)+'<p class="p-note">Propuesta por fecha de cese: validar récord vacacional, períodos truncos, topes, pagos previos y retenciones por concepto. No se presume indemnización. Indemnización en régimen general, pequeña o micro requiere causal y revisión; consulta Fórmulas.</p>'}
 let html=pmOldBenefitFields(t,{...x,priorCtsDays:x.priorCtsDays??sug.prior,bonus:x.bonus??(p.health==='EPS'?6.75:9)});
 if(t==='Gratificación')html+='<div class="fields">'+field('Días no computables en meses completos','nonComputable',x.nonComputable??sug.excluded,'number','w6','min="0" max="180" step="1" required')+'</div>';
 if(['CTS','Gratificación'].includes(t))html+='<p class="p-note">Propuesta: '+sug.history+' meses con planilla aprobada; variables regulares '+money(sug.variable||0)+'. Validar saldos previos, descanso médico, subsidios y derechos antes de aprobar. La base y días son editables con sustento.</p>';
 return html;
};
const pmOldBenefitCompute=pBenefitCompute;
pBenefitCompute=function(v){if(v.type==='Gratificación'&&(!Number.isInteger(+v.nonComputable)||+v.nonComputable<0||+v.nonComputable>+v.months*30))throw Error('Revisa días no computables de meses completos.');return pmOldBenefitCompute(v)};
function pmVacationBalanceAt(e,date=today(),exclude){const p=pmProfile(e,date),r=PM.R[pWorkerRegimeAt(e.id,date)],annual=r?.vac||0;const yearsAt=d=>Math.max(0,+d.slice(0,4)-+e.join.slice(0,4)-(d.slice(5)<e.join.slice(5)?1:0));let start=p.openingMonth?PM.dateEnd(p.openingMonth):e.join,earned=(p.openingMonth?Number(p.openingVacation||0):0)+annual*Math.max(0,yearsAt(date)-yearsAt(start));const used=state.benefits.filter(b=>b.id!==exclude&&b.employee===e.id&&b.type==='Vacaciones'&&PR.approved(b)&&(!p.openingMonth||b.date>start)&&b.date<=date).reduce((a,b)=>a+Number(b.days||0),0);return{earned,approved:used,available:Math.max(0,earned-used)}}
pLeaveVacationBalance=function(e,exclude){return pmVacationBalanceAt(e,today(),exclude)};
const pmOldVacRef=pVacationReference;
pVacationReference=function(){let h=pmOldVacRef(),e=emp(pVacWorker)||pWorkerObj();if(!e)return h;let b=pmVacationBalanceAt(e);return h+'<div class="p-card" style="margin-top:8px">'+pKv('Saldo con historial migrado / utilizado',b.available+' días')+'<p class="p-note">Confirmar récord y períodos adquiridos; no se trata de una aprobación automática del descanso.</p></div>'};
// Pay employer contributions and withheld amounts as their own obligations in shared Movimientos.
const pmPrevRunDetail=runDetail;
runDetail=function(id){state=api.read();const draft=state.runs.find(x=>x.id===id&&x.status==='Borrador');if(draft&&pmRefreshRun(draft))persist();pmPrevRunDetail(id);let r=state.runs.find(r=>r.id===id);if(!r||!$('mf'))return;
 if(r.status==='Borrador'){const rows=r.lines.map((l,i)=>({employee:l.employee,name:l.name,line:l,index:i}));$('mb').innerHTML=pmValidationSummary(rows)+pmValidationTable(rows,'draft',id)+pmCompactTotals(rows)+'<div id="error" class="error"></div>';const pending=rows.some(a=>pmLineStatus(a.line)!=='valid');if(pending)$('mf').innerHTML=$('mf').innerHTML.replace('onclick="approveRun(', 'disabled title="Resuelve las observaciones pendientes" onclick="approveRun(');if(![...$('mf').querySelectorAll('button')].some(b=>b.textContent==='Recalcular borrador'))$('mf').insertAdjacentHTML('afterbegin','<button onclick="pmRecalculateRun(\''+id+'\')">Recalcular borrador</button>');pLayoutModal();return;}
 if(!pmApproved(r))return;let due=PR.authorityRows(state,pLedger(),pCo(),id);if(due.length)$('mf').insertAdjacentHTML('beforeend','<button onclick="pmAuthority(\''+id+'\')">Aportes y retenciones</button>')};
function pmAuthority(id){state=api.read();let rows=PR.authorityRows(state,pLedger(),pCo(),id);modal('Aportes y retenciones · '+esc(state.runs.find(r=>r.id===id)?.month||''),'<form id="form" onsubmit="event.preventDefault();pmPayAuthority(\''+id+'\')"><div class="p-scroll"><table class="p-gridtable"><thead><tr><th></th><th>Trabajador</th><th>Concepto</th><th>Obligación</th><th>Saldo</th></tr></thead><tbody>'+rows.map((r,i)=>'<tr><td><input type="checkbox" name="a_'+i+'" '+(r.balance>0?'':'disabled')+'></td><td>'+esc(r.name)+'</td><td>'+esc(r.label)+'</td><td>'+money(r.amount)+'</td><td>'+money(r.balance)+'</td></tr>').join('')+'</tbody></table></div><p class="p-note">Selecciona únicamente obligaciones pagadas con la misma constancia. No se paga de nuevo el neto del trabajador.</p><div id="error" class="error"></div></form>','<button onclick="runDetail(\''+id+'\')">Volver</button><button class="primary" type="submit" form="form">Continuar a egreso</button>',true)}
function pmPayAuthority(id){const v=fv();state=api.read();let rows=PR.authorityRows(state,pLedger(),pCo(),id),links=rows.flatMap((r,i)=>v['a_'+i]&&r.balance>0?[pLink('authority',r.id,r.employee,r.balance,r.label+' · '+r.name,r.month)]:[]);if(!links.length)return err('Selecciona una obligación pendiente.');if(new Set(rows.filter((r,i)=>v['a_'+i]&&r.balance>0).map(r=>r.label)).size>1)return err('Selecciona un mismo concepto para un egreso; no mezcles entidades.');pOpenCash('out',links,()=>pmAuthority(id))}


// V72.50 — one payment entry with two explicitly separate flows.
const pPaymentsPayroll=payroll;
function pPaymentTabs(){
 const tabs=[['resumen','General'],['planillas','Planillas'],['honorarios','Honorarios (RH)']];
 return '<div class="p-payment-tabs" role="group" aria-label="Tipo de pago"><div class="seg">'+tabs.map(([k,t])=>'<button class="'+(pPaymentTab===k?'on':'')+'" aria-pressed="'+(pPaymentTab===k)+'" onclick="pSetPaymentTab(\''+k+'\')">'+t+'</button>').join('')+'</div></div>';
}
function pSetPaymentTab(tab){if(!['resumen','planillas','honorarios'].includes(tab))return;pPaymentTab=tab;pPrepareRun=false;filter='Todos';query='';render()}
function pPaymentMonthStep(delta){pOverviewMonth=PR.shift(pOverviewMonth+'-01',delta<0?-1:32).slice(0,7);render()}
function pPaymentEstimate(m){
 const last=PR.endMonth(m),first=m+'-01',eligible=state.employees.filter(e=>e.join<=last&&(!e.exit||e.exit>=first));
 let base=0,estimate=0,unconfigured=0,incomplete=0,calculated=0,employer=0,afp=0,onp=0;
 for(const e of eligible){
  const r=pCompAt(e.id,last);
  if(!r){unconfigured++;continue;}
  base+=Number(r.amount||0);
  const l=payrollCalc(e,m,'Manual');
  if(l?.calc?.motor&&Number.isFinite(l.calc.motor.cost)){
    calculated++;estimate+=Number(l.calc.motor.cost);employer+=Number(l.employer||0);for(const a of l.items||[]){if(['c101','c102','c103'].includes(a.id))afp+=Number(a.amount||0);if(a.id==='c104')onp+=Number(a.amount||0);}if(l.calc.motor.issues?.length||l.calc.motor.warnings?.length)incomplete++;
  }else incomplete++;
 }
 return {base:money(base),estimate:money(estimate),employer:money(employer),afp:money(afp),onp:money(onp),eligible:eligible.length,calculated,unconfigured,incomplete};
}
function pPaymentOverview(){
 const m=pOverviewMonth,q=PR.paymentOverview(state,pLedger(),pCo(),m),forecast=pPaymentEstimate(m);
 const months='<div class="p-monthcontrols"><button onclick="pPaymentMonthStep(-1)" aria-label="Mes anterior">‹</button><input type="month" aria-label="Período de pagos" value="'+esc(m)+'" onchange="if(this.value){pOverviewMonth=this.value;render()}"><button onclick="pPaymentMonthStep(1)" aria-label="Mes siguiente">›</button></div>';
 const categories={'payroll':'Planilla','authority':'Aportes / retenciones','benefit':'Beneficios','honorarios':'Honorarios','disbursement':'Adelanto / préstamo'};
 const estimateNote=(forecast.unconfigured||forecast.incomplete)?' · '+(forecast.incomplete+forecast.unconfigured)+' con datos o revisión pendiente':'';
 app.innerHTML='<div class="p-card p-pay-period"><div class="p-top"><h2>Período de análisis</h2>'+months+'</div></div>'+
 '<div class="p-pay-kpis">'+pStat('Costo registrado',money(q.costTotal),'Planillas aprobadas, beneficios y RH','blue')+pStat('Egresos del mes',money(q.cashOut),'Por fecha efectiva de pago','ok')+pStat('Saldo del período',money(q.outstanding),'Obligaciones del mes, al día de hoy','warn')+pStat('Saldo total acumulado',money(q.allOutstanding),'Todos los períodos, al día de hoy')+'</div>'+
 '<div class="p-pay-overview-grid"><section class="p-card"><h2>Composición del costo registrado</h2><p class="p-note">Devengo registrado, no salida de caja.</p>'+q.costRows.map(r=>pKv(esc(r.label),money(r.amount))).join('')+'<div class="p-total"><span>Costo total registrado</span><b>'+money(q.costTotal)+'</b></div></section>'+
 '<section class="p-card"><h2>Estimación de planilla del mes</h2><p class="p-note">Referencia operativa, fuente Manual con novedades disponibles; no se suma al costo registrado.</p>'+pKv('Trabajadores del período',forecast.eligible)+pKv('Base mensual pactada (sin prorrateo)',forecast.base)+pKv('Remuneraciones calculadas',forecast.calculated+' / '+forecast.eligible)+pKv('Aportes patronales estimados',forecast.calculated?forecast.employer:'—')+pKv('AFP / ONP estimados (retenciones)',forecast.calculated?forecast.afp+' / '+forecast.onp:'—')+pKv('Borradores registrados',q.drafts)+'<div class="p-total"><span>Costo estimado'+((forecast.unconfigured||forecast.incomplete)?' parcial':'')+'</span><b>'+(forecast.calculated?forecast.estimate:'—')+'</b></div><p class="p-note">No incluye RH no registrados ni provisiones futuras de beneficios'+esc(estimateNote)+'.</p><button onclick="pSetPaymentTab(\'planillas\')">Ver planillas</button></section></div>'+
 '<section class="p-card p-pay-obligations"><div class="p-top"><div><h2>Obligaciones del período</h2><p>Importe reconocido, abonado a la fecha y saldo pendiente. AFP, ONP y otras retenciones del trabajador no son costo adicional.</p></div></div>'+
 table(['Concepto','Origen','Importe','Pagado a la fecha','Saldo'],q.obligations.map(a=>'<tr><td><b>'+esc(a.label)+'</b></td><td>'+esc(a.category)+'</td><td class="num">'+money(a.amount)+'</td><td class="num">'+money(a.paid)+'</td><td class="num"><b>'+money(a.balance)+'</b></td></tr>').join(''))+
 (q.legacy?'<p class="p-note">Incluye '+money(q.legacy)+' de abonos históricos sin egreso vinculado; no se suman a la caja del mes.</p>':'')+(q.receiptRetention?'<p class="p-note">Retenciones RH confirmadas en recibos: '+money(q.receiptRetention)+'. El seguimiento de su pago a la entidad aún no está integrado; no se incluye en el saldo operativo anterior.</p>':'')+'</section>'+
 '<section class="p-card p-pay-movements"><div class="p-top"><div><h2>Egresos realizados en el mes</h2><p>Una fila por egreso vinculado, aunque haya varios trabajadores o conceptos. Incluye adelantos y préstamos si efectivamente se desembolsaron; no son costo laboral adicional.</p></div><button onclick="go(\'movimientos\')">Movimientos</button></div>'+
 table(['Fecha','Tipo / concepto','N.º movimiento','Importe'],q.movements.map(r=>'<tr><td>'+fmt(r.date)+'</td><td><b>'+esc(r.kinds.map(k=>categories[k]||k).join(' · '))+'</b><small class="sub">'+esc(r.labels.join(' · '))+'</small></td><td>'+esc(r.id)+'</td><td class="num"><b>'+money(r.amount)+'</b></td></tr>').join(''))+'<div class="p-total"><span>Total egresos del mes</span><b>'+money(q.cashOut)+'</b></div></section>';
}
function pHonorWorkers(){return pRhRoster().filter(p=>p.configured)}
function pHonorRecords(){return state.honorarios||(state.honorarios=[])}
function pHonorPage(){
 const all=pHonorRecords(),ledger=pLedger(),c=pCo(),live=all.filter(h=>h.status!=='Anulado'),status=h=>PR.honorStatus(ledger,c,h),shown=all.filter(h=>matches(h)&&(filter==='Todos'||status(h)===filter)),sum=(fn)=>live.reduce((n,h)=>n+fn(h),0);
 let bar=listbar('Recibo por honorarios','pHonorForm()',['Todos','Pendiente','Pago parcial','Pagado','Anulado'],'Buscar trabajador, RUC o recibo…');
 app.innerHTML=metrics(metric('Recibos',live.length,'Vigentes','file'),metric('Bruto',money(sum(h=>h.gross)),'Honorarios registrados','wallet'),metric('Por pagar',money(sum(h=>PR.honorBalance(ledger,c,h))),'Neto pendiente','clock','amber'),metric('Pagado',money(sum(h=>PR.honorPaid(ledger,c,h))),'Egresos vinculados','check','green'))+
 '<section class="card listcard">'+bar+table(['Trabajador / RUC','Recibo','Fecha / vence','Bruto','Retención','Saldo','Estado',''],shown.map(h=>rowClick(h.id,'pHonorDetail','<td><b>'+esc(h.name)+'</b><small class="sub">'+esc(h.provider)+'</small></td><td>'+esc(h.receipt)+'</td><td>'+fmt(h.date)+'<small class="sub">'+fmt(h.due)+'</small></td><td class="num">'+money(h.gross)+'</td><td class="num">'+money(h.retained)+'</td><td class="num"><b>'+money(h.status==='Anulado'?0:PR.honorBalance(ledger,c,h))+'</b></td><td>'+badge(status(h),status(h)==='Pagado'?'green':status(h)==='Anulado'?'':'amber')+'</td><td>'+(h.status!=='Anulado'&&PR.honorBalance(ledger,c,h)>0?'<button class="link" onclick="event.stopPropagation();pHonorPayForm(\''+esc(h.id)+'\')">Pagar</button>':'<button class="link" onclick="event.stopPropagation();pHonorDetail(\''+esc(h.id)+'\')">Ver</button>')+'</td>')).join(''))+footer(shown.length)+'</section>';
}
function pHonorForm(id,profileRuc=''){
 state=api.read();const profile=!id&&profileRuc?pRhProfiles().find(p=>p.provider===profileRuc):null;let h=pHonorRecords().find(a=>a.id===id)||(!id&&profileRuc?{provider:profileRuc,service:profile?.service||'',gross:profile?.amount??'',date:today(),due:PR.shift(today(),profile?.paymentTerm==='Crédito'?profile.paymentDays:0)}:{}),workers=pHonorWorkers();if(id&&(!h.id||h.status==='Anulado'||pCashSum('honorarios',id,h.provider)>0))return pHonorDetail(id);
 if(id&&h.provider&&!workers.some(p=>p.provider===h.provider))workers.push({provider:h.provider,displayName:h.name||h.provider});
 const options=[['','Seleccionar trabajador RH'],...workers.map(p=>[p.provider,p.displayName+' · '+p.provider])];
 modal(id?'Editar recibo por honorarios':'Nuevo recibo por honorarios','<form id="form" class="p-honor-form" onsubmit="event.preventDefault();pSaveHonor(\''+(id||'')+'\')"><div class="fields">'+sel('Trabajador RH *','provider',options,h.provider||'','w12')+(!workers.length?'<div class="field w12"><button type="button" onclick="pRhCreateFromReceipt()">+ Crear trabajador RH</button></div>':'')+field('Número de recibo *','receipt',h.receipt||'','text','w4','required')+field('Fecha de emisión *','date',h.date||today(),'date','w4','required')+field('Vencimiento *','due',h.due||today(),'date','w4','required')+field('Servicio / concepto *','service',h.service||'','text','w12','required')+field('Importe bruto (S/) *','gross',h.gross??'','number','w6','required min="0.01" step="0.01"')+field('Retención confirmada (S/) *','retained',h.retained??'','number','w6','required min="0" step="0.01"')+'</div><div id="pHonorNet" class="p-total"></div><label class="p-inline" style="margin-top:12px"><input type="checkbox" name="verified" '+(id?'checked':'')+' required> Confirmo el importe y que el recibo no está registrado ni pagado en Compras o Gastos.</label><div id="error" class="error" role="alert"></div></form>','<button onclick="closeModal()">Cancelar</button><button class="primary" type="submit" form="form">Guardar recibo</button>',true);
 $('form').oninput=pHonorPreview;const form=$('form');if(!id&&form.elements?.provider)form.elements.provider.onchange=()=>{const chosen=pHonorWorkers().find(p=>p.provider===form.elements.provider.value);if(chosen){if(!form.elements.service.value)form.elements.service.value=chosen.service||'';if(!form.elements.gross.value&&chosen.amount!=null)form.elements.gross.value=chosen.amount;if(form.elements.date.value&&form.elements.due.value===form.elements.date.value&&chosen.paymentTerm==='Crédito')form.elements.due.value=PR.shift(form.elements.date.value,chosen.paymentDays||0)}pHonorPreview()};pHonorPreview();
}
function pHonorPreview(){let v=fv(),g=Number(v.gross),r=Number(v.retained);$('pHonorNet').innerHTML='<span>Neto por pagar</span><b>'+((v.gross!==''&&v.retained!==''&&g>0&&r>=0&&r<g)?money(round(g-r)):'—')+'</b>'}
function pSaveHonor(id){
 let v=fv();state=api.read();let old=id&&pHonorRecords().find(a=>a.id===id),worker=pHonorWorkers().find(a=>a.provider===v.provider)||(old&&old.provider===v.provider?{provider:old.provider,displayName:old.name}:null);if(id&&(!old||old.status==='Anulado'||pCashSum('honorarios',id,old.provider)>0))return err('El recibo tiene pagos o ya no está disponible.');
 const h={id:id||uid(),provider:worker?.provider,name:worker?.displayName,receipt:String(v.receipt||'').trim().toUpperCase(),date:v.date,due:v.due,gross:round(v.gross),retained:round(v.retained),service:String(v.service||'').trim(),status:'Registrado'};
 try{if(!worker)throw Error('Selecciona un trabajador RH registrado en Personal.');if(!v.verified||!h.service||v.gross===''||v.retained==='')throw Error('Confirma el recibo, la retención y el servicio.');PR.honorValidate(state,h);
 const key=PR.honorReceiptKey(h.provider,h.receipt),already=(parent.OrdenAccountSeeds?.('out')||[]).some(a=>PR.honorReceiptKey(a[2],a[0])===key);if(already)throw Error('El recibo ya figura en cuentas por pagar. Registra el pago desde esa obligación.');}
 catch(e){return err(e.message)}
 state.honorarios=pHonorRecords().filter(a=>a.id!==id);state.honorarios.unshift(h);persist();closeModal();render();toast('Recibo guardado sin generar egreso.');
}
function pHonorDetail(id){
 state=api.read();let h=pHonorRecords().find(a=>a.id===id);if(!h)return;let ledger=pLedger(),c=pCo(),status=PR.honorStatus(ledger,c,h),paid=PR.honorPaid(ledger,c,h),balance=PR.honorBalance(ledger,c,h),active=h.status!=='Anulado';
 modal('Honorarios · '+h.receipt,pKv('Trabajador RH',esc(h.name+' · '+h.provider))+pKv('Servicio',esc(h.service))+pKv('Emisión',fmt(h.date))+pKv('Vencimiento',fmt(h.due))+pKv('Estado',status)+pKv('Importe bruto',money(h.gross))+pKv('Retención confirmada',money(h.retained))+pKv('Neto al trabajador',money(PR.honorNet(h)))+pKv('Pagado',money(paid))+pKv('Saldo pendiente',money(active?balance:0))+(h.voidReason?pKv('Motivo de anulación',esc(h.voidReason)):'')+pFinanceHistory('honorarios',id,h.provider),'<button onclick="closeModal()">Cerrar</button>'+(active&&!paid?'<button onclick="pHonorForm(\''+id+'\')">Editar</button><button onclick="pHonorVoid(\''+id+'\')">Anular</button>':'')+(active&&balance>0?'<button class="primary" onclick="pHonorPayForm(\''+id+'\')">Pagar</button>':''),true);
}
function pHonorVoid(id){state=api.read();let h=pHonorRecords().find(a=>a.id===id);if(!h||h.status==='Anulado'||pCashSum('honorarios',id,h.provider)>0)return err('Anula primero los egresos vinculados.');modal('Anular recibo · '+h.receipt,'<form id="form" onsubmit="event.preventDefault();pHonorVoidSave(\''+id+'\')">'+area('Motivo de anulación *','note','')+'<div id="error" class="error"></div></form>','<button onclick="pHonorDetail(\''+id+'\')">Cancelar</button><button class="primary" type="submit" form="form">Confirmar anulación</button>')}
function pHonorVoidSave(id){const reason=String(fv().note||'').trim();state=api.read();let h=pHonorRecords().find(a=>a.id===id);if(!reason||!h||h.status==='Anulado'||pCashSum('honorarios',id,h.provider)>0)return err('Indica el motivo y revisa los pagos vinculados.');h.status='Anulado';h.voidReason=reason;persist();closeModal();render();toast('Recibo anulado.')}
function pHonorPayForm(id){state=api.read();let h=pHonorRecords().find(a=>a.id===id),balance=h&&PR.honorBalance(pLedger(),pCo(),h);if(!h||h.status==='Anulado'||balance<=0)return;modal('Pagar honorarios · '+h.receipt,'<form id="form" onsubmit="event.preventDefault();pHonorPay(\''+id+'\')">'+pKv('Trabajador RH',esc(h.name))+pKv('Saldo pendiente',money(balance))+'<div class="fields">'+field('Importe a pagar (S/)','amount',balance,'number','w12','required min="0.01" step="0.01" max="'+balance+'"')+'</div><div id="error" class="error"></div></form>','<button onclick="pHonorDetail(\''+id+'\')">Volver</button><button class="primary" type="submit" form="form">Continuar a egreso</button>')}
function pHonorPay(id){let v=fv();state=api.read();let h=pHonorRecords().find(a=>a.id===id),amount=round(v.amount);if(!h||h.status==='Anulado'||!(amount>0)||amount>PR.honorBalance(pLedger(),pCo(),h))return err('Importe fuera del saldo pendiente.');pOpenCash('out',[pLink('honorarios',h.id,h.provider,amount,'Honorarios · '+h.name,h.receipt,h.service)],()=>pHonorDetail(id))}
// V72.53 — use the common dialog, keep the list mounted, and return from auxiliary forms.
const pmPrepareReviews=new Map();
function pmReviewKey(id,m,source){return [pCo(),m,source,id].join('|')}
function pmApplyPrepareReview(l,m,source){
 const saved=state.runs.find(r=>r.month===m&&r.status==='Borrador'&&r.source===source)?.lines.find(a=>a.employee===l.employee);
 const reviewed=pmPrepareReviews.get(pmReviewKey(l.employee,m,source))===pmLineNorm(l)||!!(saved?.reviewed&&pmLineNorm(saved)===pmLineNorm(l));
 return reviewed?{...l,reviewed:true}:l;
}
function pmLineStatus(l){const x=l?.calc?.motor;return !l||!x||x.issues.length||net(l)<0?'blocked':x.warnings.length&&!l.reviewed?'review':'valid'}
function pPrepareRows(lines=pRunCandidates()){const byId=new Map(lines.map(l=>[l.employee,l]));return pPeriodWorkers().filter(e=>!pPayrollWorker||e.id===pPayrollWorker).map(e=>({employee:e.id,name:name(e),line:byId.get(e.id)||null}))}
function pmValidationSummary(rows){const good=rows.filter(r=>pmLineStatus(r.line)==='valid').length,blocked=rows.filter(r=>pmLineStatus(r.line)==='blocked').length;return '<div class="p-validation-summary">'+pStat('Trabajadores',rows.length,'')+pStat('Cálculo validado',good,'','ok')+pStat('Por revisar',rows.length-good,blocked?blocked+' con datos pendientes':'','warn')+'</div>'}
function pmValidationTable(rows,mode,id=''){
 const body=rows.map(r=>{const l=r.line,st=pmLineStatus(l),x=l?.calc?.motor,why=!l?'Sin contrato o remuneración vigente':!x?'Recalcular':net(l)<0?'Descuentos superiores a ingresos':(x.issues[0]||(!l.reviewed&&x.warnings[0])||'');const action=mode==='draft'?'lineForm('+JSON.stringify(id)+','+r.index+')':'pmPrepareEdit('+JSON.stringify(r.employee)+')';const label=st==='valid'?'Validado':st==='review'?'Revisar':'Pendiente';
 return '<tr data-vstatus="'+st+'" data-vsearch="'+esc(r.name.toLowerCase())+'" tabindex="0" onclick="'+esc(action)+'" onkeydown="if(event.key===\'Enter\'&&event.target===this)'+esc(action)+'"><td><button type="button" class="p-worker-link" onclick="event.stopPropagation();'+esc(action)+'">'+esc(r.name)+'</button><small class="sub">'+esc(l?.calc?.pension||'Sin cálculo')+'</small></td><td class="num">'+(l?money(l.base+l.income):'—')+'</td><td class="num">'+(l?money(l.deduct):'—')+'</td><td class="num"><b>'+(l?money(net(l)):'—')+'</b>'+(st==='blocked'&&l?'<small class="sub">Provisional</small>':'')+'</td><td>'+pStatus(label,st==='valid'?'ok':st==='blocked'?'bad':'warn')+(why?'<small class="sub p-validation-reason">'+esc(why)+'</small>':'')+'</td></tr>'}).join('');
 return '<div class="p-card p-validation-list"><div class="p-validation-tools"><div class="seg" role="group" aria-label="Validación"><button class="on" onclick="pmFilterValidation(this,\'all\')">Todos</button><button onclick="pmFilterValidation(this,\'pending\')">Por revisar</button><button onclick="pmFilterValidation(this,\'valid\')">Validados</button></div><input type="search" aria-label="Buscar trabajador" placeholder="Buscar trabajador…" oninput="pmFilterValidation(this)"></div><div class="p-scroll"><table class="p-gridtable p-validation-table"><thead><tr><th>Trabajador</th><th>Bruto</th><th>Descuentos</th><th>Neto</th><th>Validación</th></tr></thead><tbody>'+body+'</tbody></table><p class="p-empty-validation" '+(rows.length?'hidden':'')+'>No hay trabajadores para mostrar.</p></div></div>';
}
function pmFilterValidation(el,status){const root=el.closest('.p-validation-list');if(!root)return;if(status){root.dataset.filter=status;root.querySelectorAll('.seg button').forEach(b=>b.classList.toggle('on',b===el));}const q=root.querySelector('input').value.toLowerCase().trim(),filter=root.dataset.filter||'all';let count=0;root.querySelectorAll('tr[data-vstatus]').forEach(row=>{const v=row.dataset.vstatus,show=row.dataset.vsearch.includes(q)&&(filter==='all'||(filter==='pending'?v!=='valid':v==='valid'));row.hidden=!show;if(show)count++});root.querySelector('.p-empty-validation').hidden=!!count;}
function pmCompactTotals(rows){const lines=rows.map(r=>r.line).filter(Boolean),total=fn=>money(lines.reduce((a,l)=>a+fn(l),0)),pending=rows.some(r=>pmLineStatus(r.line)!=='valid');
 return '<div class="p-run-totalbar"><div><small>Bruto</small><b>'+total(l=>l.base+l.income)+'</b></div><div><small>Descuentos</small><b>'+total(l=>l.deduct)+'</b></div><div><small>Aportes empresa</small><b>'+total(l=>l.employer)+'</b></div><div><small>'+(pending?'Neto preliminar':'Neto por pagar')+'</small><b>'+total(net)+'</b></div></div>'+(pending?'<p class="p-note">Resuelve las observaciones antes de aprobar. Los importes con datos pendientes son provisionales.</p>':'') }
function pmCompactPreview(lines){
 const rows=pPrepareRows(lines),workers='<select aria-label="Trabajador" onchange="pPayrollWorker=this.value;render()"><option value="">Todos los trabajadores</option>'+pPeriodWorkers().map(e=>'<option value="'+esc(e.id)+'" '+(pPayrollWorker===e.id?'selected':'')+'>'+esc(name(e))+'</option>').join('')+'</select>';
 const fields='<div class="p-run-inputs"><div class="p-run-field"><label>Trabajador</label>'+workers+'</div><div class="p-run-field"><label>Período</label>'+pMonthControl()+'</div><div class="p-run-field"><label>Fuente de cálculo</label><select aria-label="Fuente de cálculo" onchange="pSource=this.value;render()"><option '+(pSource==='Manual'?'selected':'')+'>Manual</option><option '+(pSource==='Asistencia'?'selected':'')+'>Asistencia</option></select></div></div>';
 if(pLocked(pMonth))return fields+'<div class="p-note">El período ya tiene una planilla aprobada. Consulta su detalle sin recalcular los importes históricos.</div>';
 return fields+'<div class="p-actions"><button type="button" onclick="pmParameters(pMonth)">Tasas legales · '+esc(pmParamStatus(pMonth))+'</button></div>'+pmValidationSummary(rows)+pmValidationTable(rows,'prepare')+pmCompactTotals(rows)+'<p class="p-note">'+(pSource==='Manual'?'Fuente Manual: se consideran únicamente las incidencias ingresadas y permisos registrados.':'Fuente Asistencia: solo marcaciones aprobadas y permisos registrados.')+' Selecciona un trabajador para revisar o ajustar sus conceptos.</p>';
}
function pOpenPrepareRun(){
 const closed=pLocked(pMonth),lines=closed?[]:pRunCandidates(),rows=pPrepareRows(lines),blocked=!closed&&(!lines.length||rows.some(r=>!r.line)||lines.some(l=>net(l)<0));
 modal('Nueva planilla',pPreviewBox(lines),'<button onclick="closeModal()">Cancelar</button><button class="primary" onclick="pGenerateRun()" '+(blocked?'disabled':'')+'>'+(closed?'Ver planilla':'Generar borrador')+'</button>',true);
 $('modal').classList.add('p-run-prepare');pLayoutModal();
}
const pCloseBeforePrepare=closeModal,pGoBeforePrepare=go;
closeModal=function(){
 if(pPrepareRun&&pPaymentTab==='planillas'){
  if($('mt').textContent==='Nueva planilla'){pPrepareRun=false;pmPrepareReviews.clear();return pCloseBeforePrepare();}
  state=api.read();pOpenPrepareRun();return;
 }
 return pCloseBeforePrepare();
};
$('modal').addEventListener('cancel',ev=>{if(pPrepareRun&&pPaymentTab==='planillas'){ev.preventDefault();closeModal()}});
go=function(route){if(pPrepareRun){pPrepareRun=false;if($('modal').open)pCloseBeforePrepare()}pGoBeforePrepare(route)};
payroll=function(){
 if(pPaymentTab==='resumen')pPaymentOverview();
 else if(pPaymentTab==='honorarios')pHonorPage();
 else {pmRefreshDrafts();pSyncCash();originalPayrollList();}
 app.insertAdjacentHTML('afterbegin',pPaymentTabs());
 if(pPaymentTab==='planillas'&&pPrepareRun)pOpenPrepareRun();
 if(pPaymentTab==='honorarios'&&pHonorEntry){const ruc=pHonorEntry;pHonorEntry=null;pHonorForm(null,ruc)}
};
