/* Motor de referencia para planilla peruana. Datos por devengo, importes en soles.
   Independiente de DOM y de tesorería. Los parámetros futuros no son tasas certificadas. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PersonalPayroll=api})(typeof window!=='undefined'?window:globalThis,function(){
 const n=x=>Number(x||0),money=x=>Math.round(n(x)*100+1e-9)/100;
 const R={General:{vac:30,cts:1,grat:1,indemn:45,cap:360},'Pequeña empresa (REMYPE)':{vac:15,cts:.5,grat:.5,ctsCap:90,indemn:20,cap:120},'Microempresa (REMYPE)':{vac:15,cts:0,grat:0,indemn:10,cap:90}};
 const afp202612={aporte:.10,prima:.0137,tope:12732.70,flujo:{Habitat:.0147,Integra:.0155,Prima:.016,Profuturo:.0169},saldo:{Habitat:.0125,Integra:.0078,Prima:.0125,Profuturo:.0068}};
 const dateEnd=m=>new Date(Date.UTC(+m.slice(0,4),+m.slice(5),0)).toISOString().slice(0,10);
 const calendarDays=(a,b)=>Math.max(0,Math.round((Date.parse(b)-Date.parse(a))/86400000)+1);
 function monthDays(month,start,end){
  const a=start>month+'-01'?start:month+'-01',last=dateEnd(month),b=end&&end<last?end:last;
  if(a>b)return 0;
  return Math.max(0,(b===last?30:Math.min(30,+b.slice(8)))-Math.min(30,+a.slice(8))+1);
 }
 function salarySegments(month,begin,end,history){
  let last=dateEnd(month),a=begin>month+'-01'?begin:month+'-01',b=end<last?end:last,ordered=history.slice().sort((x,y)=>x.start.localeCompare(y.start)),segments=[];
  const at=d=>ordered.filter(x=>x.start<=d).at(-1)?.amount;
  for(let d=a;d<=b;d=new Date(Date.parse(d)+86400000).toISOString().slice(0,10)){
   const amount=at(d);if(amount==null)continue;let day=+d.slice(8),weight=day===31?(a===d?1:0):d===last?31-day:1;
   let row=segments.at(-1);if(!row||row.salary!==amount){row={start:d,end:d,salary:n(amount),days:0};segments.push(row)}row.end=d;row.days+=weight;
  }
  return {segments,days:segments.reduce((t,x)=>t+x.days,0),base:money(segments.reduce((t,x)=>t+x.salary*x.days/30,0))};
 }
 const AFP_NAMES=['Habitat','Integra','Prima','Profuturo'];
 const SBS_URL='https://www.sbs.gob.pe/app/spp/empleadores/comisiones_spp/Paginas/comision_prima.aspx';
 // Historical 2026 reference from the audited workbook and published quarterly ceilings.
 // Only the existing Nov/Dec verified catalog is used automatically. Other months require confirmation.
 function referenceAfp(month){
  if(!/^2026-(0[1-9]|1[0-2])$/.test(month))return null;
  const q=Math.floor((+month.slice(5)-1)/3);
  return {...afp202612,tope:[12209.11,12598.91,12672.65,12732.70][q],saldo:q===3?{...afp202612.saldo}:undefined,flujo:{...afp202612.flujo}};
 }
 function params(month,table={}){
  const y=month.slice(0,4),override=table[month]||{},confirmed=!!String(override.source||'').trim()&&override.verified===true;
  const rmv=month<'2025-01'?null:month<'2026-10'?1130:1230;
  const uit=y==='2026'?5500:y==='2025'?5350:null;
  const catalog=['2026-11','2026-12'].includes(month);
  const validRate=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=1;
  const rate=(k,def)=>confirmed&&validRate(override[k])?override[k]:def;
  const afp=confirmed?override.afp||null:catalog?referenceAfp(month):null;
  return {month,rmv:confirmed&&Number.isFinite(+override.rmv)&&+override.rmv>0?+override.rmv:rmv,uit:confirmed&&Number.isFinite(+override.uit)&&+override.uit>0?+override.uit:uit,
   afp,afpStatus:confirmed?(afp?'Confirmada':'Sin tabla AFP'):catalog?'Catálogo verificado':referenceAfp(month)?'Por confirmar':'Sin tabla AFP',
   onp:rate('onp',.13),essalud:rate('essalud',.09),family:rate('family',.10),he25:.25,he35:.35,nightMin:.35,
   confirmed: y==='2026'||y==='2025'||confirmed,revision:confirmed?override.revision||1:0,
   source:confirmed?override.source:catalog?'DS 015-2026-TR / DS 301-2025-EF; SBS devengo '+month+' · '+SBS_URL:'RMV y UIT: DS 006-2024-TR / DS 015-2026-TR / DS 301-2025-EF; sin AFP confirmada'};
 }
 function periodParameters(v){
  const has=k=>v[k]!==''&&v[k]!=null&&String(v[k]).trim()!=='';
  const num=(k,min,max)=>{const x=Number(v[k]);if(!has(k)||!Number.isFinite(x)||x<min||x>max)throw Error('Valor inválido: '+k);return x};
  const month=String(v.month||''),source=String(v.source||'').trim();
  if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)||!source)throw Error('Indica el mes de devengo y la fuente oficial.');
  const rmv=num('rmv',.01,Infinity),uit=num('uit',.01,Infinity);
  const rate=k=>Number((num(k,0,100)/100).toFixed(6));
  const onp=rate('onp'),essalud=rate('essalud'),family=rate('family');
  const keys=['aporte','prima','tope',...AFP_NAMES],saldoKeys=AFP_NAMES.map(k=>'saldo_'+k);
  let afp=null;
  if([...keys,...saldoKeys].some(has)){
   if(!keys.every(has))throw Error('Completa fondo, prima, tope y las cuatro comisiones sobre flujo.');
   afp={aporte:rate('aporte'),prima:rate('prima'),tope:num('tope',.01,Infinity),flujo:Object.fromEntries(AFP_NAMES.map(k=>[k,rate(k)]))};
   if(saldoKeys.some(has)){if(!saldoKeys.every(has))throw Error('Completa las cuatro comisiones sobre saldo o déjalas todas vacías.');afp.saldo=Object.fromEntries(AFP_NAMES.map(k=>[k,rate('saldo_'+k)]))}
  }
  return {month,rmv,uit,onp,essalud,family,afp,source,verified:true};
 }
 // Monthly exception does not overwrite the worker's contractual salary or future periods.
 function periodSalary(segments,contractSalary,baseOverride){
  const manual=baseOverride!==undefined&&baseOverride!==null;
  if(!manual)return {base:segments.base,salary:contractSalary,manual:false};
  if(!Number.isFinite(+baseOverride)||+baseOverride<0||!(segments.days>0))throw Error('Base del período no válida');
  return {base:money(baseOverride),salary:money(baseOverride)*30/segments.days,manual:true};
 }
 function afpRates(table,admin,mode){
  if(!table||!Object.hasOwn(table.flujo||{},admin)||!['Flujo','Saldo'].includes(mode))return null;
  const valid=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=1;
  if(!valid(table.aporte)||!valid(table.prima)||!valid(table.flujo[admin])||!Number.isFinite(table.tope)||table.tope<=0)return null;
  return {aporte:table.aporte,prima:table.prima,tope:table.tope,flujo:mode==='Flujo'?table.flujo[admin]:0,saldo:mode==='Saldo'&&valid(table.saldo?.[admin])?table.saldo[admin]:null};
 }
 function annualTax(gross,uit){if(!(uit>0))return null;let base=Math.max(0,n(gross)-7*uit),last=0,tax=0;for(const [upper,rate] of [[5,.08],[20,.14],[35,.17],[45,.20],[Infinity,.30]]){const lim=upper*uit;tax+=Math.max(0,Math.min(base,lim)-last)*rate;last=lim}return money(tax)}
 // Prior retentions are split at the statutory cutoff, not simply subtracted every month.
 function fifth({month,uit,previousGross=0,currentOrdinary=0,extra=0,futureOrdinary=0,gratProjected=0,retentions=[]}){
  if(!(uit>0))return null;let m=+month.slice(5),cut=m<=3?0:m===4?3:m<=7?4:m===8?7:m<=11?8:11,div=m<=3?12:m===4?9:m<=7?8:m===8?5:m<=11?4:1;
  const retained=retentions.filter(x=>+String(x.month).slice(-2)<=cut).reduce((a,x)=>a+n(x.amount),0);
  const projected=n(previousGross)+n(currentOrdinary)+n(futureOrdinary)+n(gratProjected),ordinaryTax=annualTax(projected,uit),allTax=annualTax(projected+n(extra),uit);
  const ordinary=(ordinaryTax-retained)/div,additional=Math.max(0,allTax-ordinaryTax);
  return {projected:money(projected+n(extra)),annual:allTax,retained:money(retained),divisor:div,ordinary:money(ordinary),additional:money(additional),withholding:money(Math.max(0,ordinary+additional)),refund:money(Math.max(0,-(ordinary+additional)))};
 }
 function regularAverage(values){const v=(values||[]).map(n);return v.filter(x=>x>0).length>=3?money(v.reduce((a,x)=>a+x,0)/6):0}
 function cts({regime,base,months,days=0,excluded=0,priorDays=0,eligible=true}){
  const r=R[regime];if(!r||!eligible)return 0;
  const service=Math.max(0,n(months)*30+n(days)-n(excluded)),ordinary=n(base)*service/360*r.cts;
  return money(Math.min(ordinary,r.ctsCap?n(base)/30*Math.max(0,r.ctsCap-n(priorDays)):Infinity));
 }
 function gratification({regime,base,months,excluded=0,bonus=.09,eligible=true}){
  const r=R[regime];const gross=eligible&&r?money(Math.max(0,n(base)*(n(months)/6-n(excluded)/180)*r.grat)):0;
  return {gross,extra:money(gross*n(bonus)),total:money(gross*(1+n(bonus)))};
 }
 function vacation({regime,base,acquired=0,months=0,days=0,eligible=true,annualDays}){
  let annual=annualDays??R[regime]?.vac;if(!eligible||!annual)return {earned:0,truncated:0,amount:0};
  const truncated=annual*(n(months)/12+n(days)/360);return {earned:n(acquired),truncated:money(truncated),amount:money(n(base)/30*(n(acquired)+truncated))};
 }
 function severance({regime,base,years=0,months=0,days=0,eligible=false,fixedMonths=null}){
  const r=R[regime];if(!eligible||!r)return 0;if(fixedMonths!==null&&regime==='General')return money(Math.min(n(base)*1.5*n(fixedMonths),n(base)*12));
  return money(n(base)/30*Math.min(r.cap,r.indemn*(n(years)+n(months)/12+n(days)/360)));
 }
 function honorarios({gross,agent=true,suspension=false}){const g=money(gross);if(g<0)throw Error('Importe no válido');const retained=agent&&!suspension&&g>1500?money(g*.08):0;return {gross:g,retained,net:money(g-retained)}}
 function payroll(i){
  const p=i.params,r=R[i.regime],profile=i.profile||{},issues=[],warnings=[],lines=[];
  const add=(id,label,type,amount,base)=>{amount=money(amount);if(amount)lines.push({id,label,type,amount,base:base==null?null:money(base)})};
  if(!r)issues.push('Régimen por verificar');
  if(!p.confirmed||!p.uit||!p.rmv)issues.push('Confirma parámetros legales del período, incluida UIT');
  const fullSalary=n(i.salary),days=n(i.days),salary=money(i.base??fullSalary*days/30),fixed=money(n(profile.fixed)*days/30);
  const family=profile.family==='SI'&&(i.regime==='General'||profile.familySpecial==='SI')?money(n(p.rmv)*p.family):0;
  if(profile.family==='SI'&&!family)warnings.push('Asignación familiar en régimen especial: validar derecho conservado o acuerdo');
  const hours=n(i.hours)||8,rate=(fullSalary+n(profile.fixed)+family)/30/hours,marks=i.marks||[],attendanceDetails=[];
  let missingMinutes=0,absence=0,he25=0,he35=0,holiday=0,unpaid=n(i.unpaidDays),attendanceDed=0,extraValue=0,afp=null;const salaryAt=d=>typeof i.salaryAt==='function'?n(i.salaryAt(d)):fullSalary,dayAt=d=>(salaryAt(d)+n(profile.fixed))/30,rateAt=d=>(salaryAt(d)+n(profile.fixed)+family)/30/hours;
  for(const m of marks){
   if(m.status==='Falta'){absence++;const amount=dayAt(m.date);attendanceDed+=amount;attendanceDetails.push({date:m.date,kind:'Falta',amount:money(amount),rate:money(amount)});continue}
   if(m.status!=='Presente')continue;
   const special=m.workKind==='Feriado sin sustitución'||m.workKind==='Descanso sin sustitución';
   if(special){holiday+=Math.min(hours,n(m.worked??m.ordinary))*rateAt(m.date)*2;if(n(m.worked)>hours)warnings.push('Revisar sobretiempo en feriado/descanso');continue}
   if(m.workKind==='Descanso compensado'||m.workKind==='Feriado compensado')continue;
   const missing=Math.max(0,n(m.shortage??(n(m.late)+n(m.early)+n(m.breakOver))),n(m.late)+n(m.early)+n(m.breakOver));missingMinutes+=missing;const amount=rateAt(m.date)*missing/60;attendanceDed+=amount;if(missing)attendanceDetails.push({date:m.date,kind:'Minutos',minutes:missing,amount:money(amount),rate:money(rateAt(m.date))});let h25=Math.min(2,n(m.ot)),h35=Math.max(0,n(m.ot)-2);he25+=h25;he35+=h35;extraValue+=rateAt(m.date)*(h25*1.25+h35*1.35)
  }
  const nov=i.novelties||{};if(i.manualHours){he25=n(i.manualHours.h25);he35=n(i.manualHours.h35);extraValue=rate*(he25*(1+p.he25)+he35*(1+p.he35))}const extra=money(i.extraAmount??extraValue);const unpaidValue=Array.isArray(i.unpaidDates)?i.unpaidDates.reduce((a,d)=>a+(salaryAt(d)+n(profile.fixed))/30,0):(fullSalary+n(profile.fixed))/30*unpaid;
  const absenceDed=money(Math.min(salary+fixed,attendanceDed+unpaidValue));
  add('c001','Asignación familiar','Ingreso',family);add('pe-fixed','Remunerativos fijos','Ingreso',fixed);
  add('c002','Horas extra','Ingreso',extra);add('pe-holiday','Feriados y descansos sin sustitución','Ingreso',holiday+n(nov.holiday));
  const night=profile.night==='SI'?money(Math.max(0,n(p.rmv)*1.35-fullSalary-n(profile.fixed))*days/30):0;
  add('pe-night','Complemento mínimo nocturno','Ingreso',night+n(nov.night));
  add('c003','Comisiones','Ingreso',nov.commission);add('c004','Bonos remunerativos','Ingreso',nov.bonus);
  add('pe-mobility','Otros no remunerativos afectos a quinta','Ingreso',nov.nonRemTax);add('pe-nontax','Otros no remunerativos no afectos a quinta','Ingreso',nov.nonRemNoTax);
  add('pe-subsidy','Subsidio revisado','Ingreso',nov.subsidy);
  add('c108','Faltas, permisos sin goce y minutos no trabajados','Descuento',absenceDed);add('pe-dso','Descanso semanal: descuento revisado','Descuento',nov.dso);
  add('pe-judicial','Retención judicial autorizada','Descuento',nov.judicial);
  const ordinary=money(salary+family+fixed-absenceDed-n(nov.dso)+night);
  const remunerative=money(Math.max(0,ordinary+extra+holiday+n(nov.holiday)+n(nov.night)+n(nov.commission)+n(nov.bonus)));
  const healthBase=remunerative,pensionBase=remunerative;
  if(profile.pension==='ONP')add('c104','ONP','Descuento',pensionBase*p.onp,pensionBase);
  else if(profile.pension==='AFP'){
   const admin=profile.afp,mode=profile.afpMode,a=afpRates(p.afp,admin,mode);
   afp=a;
   if(!a)issues.push('AFP: falta administradora, modalidad o tabla mensual verificada');
   else{add('c101','AFP '+admin+' · fondo','Descuento',pensionBase*a.aporte,pensionBase);add('c103','AFP '+admin+' · seguro','Descuento',Math.min(pensionBase,a.tope)*a.prima,Math.min(pensionBase,a.tope));add('c102','AFP '+admin+' · comisión flujo','Descuento',pensionBase*a.flujo,pensionBase)}
  }else if(profile.pension!=='No aplica')issues.push('Define sistema pensionario');
  if(profile.health==='SIS'){
   if(i.regime!=='Microempresa (REMYPE)'||!(n(profile.sis)>0))issues.push('SIS: confirma afiliación y cuota');
   else add('pe-sis','SIS empleador','Aporte empleador',profile.sis);
  }else if(['EsSalud','EPS'].includes(profile.health)){
   const ess=healthBase>0?Math.max(healthBase,n(p.rmv))*p.essalud:0;
   if(profile.health==='EPS'){let credit=n(nov.epsCredit);if(credit<0||credit>ess*.25+0.005)issues.push('Crédito EPS excede máximo referencial');add('c201','EsSalud','Aporte empleador',Math.max(0,ess-credit));add('pe-eps','Costo EPS revisado','Aporte empleador',nov.epsCost)}
   else add('c201','EsSalud','Aporte empleador',ess,healthBase);
  }else issues.push('Confirma cobertura de salud');
  add('pe-life','Vida Ley','Aporte empleador',profile.life);add('pe-sctr','SCTR salud / pensión','Aporte empleador',profile.sctr);
  const taxable5=money(remunerative+n(nov.nonRemTax));const tax=fifth({month:p.month,uit:p.uit,previousGross:i.previousGross,currentOrdinary:ordinary,futureOrdinary:i.futureOrdinary,gratProjected:i.gratProjected,extra:taxable5-ordinary,retentions:i.retentions||[]});
  if(tax){add('c105','Renta de quinta categoría','Descuento',tax.withholding,tax.projected);if(tax.refund>0)warnings.push('Posible devolución de quinta: revisar regularización antes de pagar')}
  if(nov.subsidy)warnings.push('Subsidio: revisar sustento y tratamiento tributario/pensionario');
  const deduction=lines.filter(x=>x.type==='Descuento').reduce((a,x)=>a+x.amount,0),income=lines.filter(x=>x.type==='Ingreso').reduce((a,x)=>a+x.amount,0),employer=lines.filter(x=>x.type==='Aporte empleador').reduce((a,x)=>a+x.amount,0);
  return {base:salary,lines,income:money(income),deduct:money(deduction),employer:money(employer),net:money(salary+income-deduction),cost:money(salary+income-absenceDed-n(nov.dso)+employer),rate:money(rate),dayRate:money((fullSalary+n(profile.fixed))/30),attendanceDetails,he25,he35,absence,missingMinutes,unpaid,taxable5,remunerative,pensionBase,healthBase,tax,afp,issues,warnings,params:p};
 }
 return {R,params,referenceAfp,periodParameters,AFP_NAMES,SBS_URL,periodSalary,afpRates,monthDays,salarySegments,calendarDays,dateEnd,annualTax,fifth,regularAverage,cts,gratification,vacation,severance,honorarios,payroll,money};
});
