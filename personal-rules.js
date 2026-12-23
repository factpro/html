/* Orden Personal — rules & allocation primitives. Demo; rates are dated, not tax advice. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PersonalRules=api})(typeof window!=='undefined'?window:globalThis,function(){
 const R={
  General:{vac:30,cts:1,grat:1,indemnDays:45,indemnCap:360},
  'Pequeña empresa (REMYPE)':{vac:15,cts:.5,grat:.5,ctsCap:90,indemnDays:20,indemnCap:120},
  'Microempresa (REMYPE)':{vac:15,cts:0,grat:0,indemnDays:10,indemnCap:90}
 };
 const cent=n=>Math.round(Number(n)*100),money=n=>cent(n)/100,toNum=n=>Number(n||0),isAmount=n=>Number.isFinite(+n)&&+n>=0;
 const leaves=['Vacaciones','Permiso remunerado','Permiso sin goce','Descanso médico','Licencia por maternidad','Licencia por paternidad','Licencia por fallecimiento','Licencia por adopción','Otra licencia'];
 const approved=x=>['Programado','Gozado'].includes(x.status);
 const days=(a,b)=>Math.max(0,Math.floor((Date.parse(b)-Date.parse(a))/86400000)+1);
 const iso=d=>new Date(d).toISOString().slice(0,10);
 const shift=(d,n)=>iso(Date.parse(d)+n*86400000);
 const endMonth=m=>iso(Date.UTC(+m.slice(0,4),+m.slice(5),0));
 function intersect(a,b,c,d){return days(a>c?a:c,b<d?b:d)}
 function benefit(x){
  const r=R[x.regime];if(!r)throw Error('Régimen por verificar.');
  const s=toNum(x.base),m=toNum(x.months),d=toNum(x.days),bonus=toNum(x.bonus),previous=toNum(x.previous),ded=toNum(x.deduction);
  if(![s,m,d,bonus,previous,ded].every(isAmount)||m%1||d%1||m>6||d>29)throw Error('Revisa bases, meses y días computables.');
  let lines=[];
  if(x.type==='CTS'){
   const raw=money(s*r.cts*(m/12+d/360)),cap=r.ctsCap?money(s/30*Math.max(0,r.ctsCap-toNum(x.priorCtsDays))):Infinity;
   lines=[{label:'CTS del período',amount:Math.min(raw,cap)}];
  }else if(x.type==='Gratificación'){
   const g=money(Math.max(0,s*r.grat*(m/6-toNum(x.nonComputable)/180)));lines=[{label:'Gratificación',amount:g},{label:'Bonificación extraordinaria',amount:money(g*bonus/100)}];
  }else if(x.type==='Liquidación'){
   for(let [key,label] of [['salary','Remuneración pendiente no planillada'],['cts','CTS pendiente/trunca'],['grat','Gratificación trunca'],['extra','Bonificación extraordinaria'],['vac','Vacaciones pendientes/truncas'],['indemn','Indemnización sustentada'],['other','Otros beneficios sustentados']]){if(!isAmount(x[key]))throw Error('Revisa '+label);lines.push({label,amount:money(x[key])})}
   if((!r.cts&&toNum(x.cts))||(!r.grat&&(toNum(x.grat)||toNum(x.extra))))throw Error('CTS y gratificación no corresponden al régimen especial registrado. Revisa derechos conservados.');
  }else if(x.type==='Utilidades'||x.type==='Otro beneficio'){lines=[{label:x.type,amount:money(s)}];if(x.type==='Utilidades'&&x.regime==='Microempresa (REMYPE)')throw Error('No corresponde automáticamente al régimen microempresa.')}
  else throw Error('Concepto no admitido.');
  let gross=money(lines.reduce((a,l)=>a+l.amount,0)),net=money(gross-previous-ded);
  if(net<0)throw Error('Pagos previos y descuentos superan el importe.');
  return{lines,gross,previous,deduction:ded,net,rule:'PE-2026-12',regime:x.regime};
 }
 function vacationEstimate(regime,months,daysWorked=0){let v=R[regime]?.vac;if(!v)return null;return Math.max(0,v*(months/12+daysWorked/360))}
 function vacationTrunca(regime,base,months,daysWorked){return money(Number(base)*vacationEstimate(regime,months,daysWorked)/30)}
 function indemnification(regime,base,years){let r=R[regime];if(!r)return null;return money(base/30*Math.min(r.indemnDays*years,r.indemnCap))}
 function fifthAnnual(gross,uit){let base=Math.max(0,gross-7*uit),last=0,tax=0;for(let [lim,rate] of [[5,.08],[20,.14],[35,.17],[45,.20],[Infinity,.30]]){let amount=Math.max(0,Math.min(base,lim*uit)-last);tax+=amount*rate;last=lim*uit}return money(tax)}
 // Ledger is source of truth. HR links are exact allocations in integer cents and company scoped.
 function entries(ledger,company,kind,id,employee){return (ledger.movements||[]).filter(m=>m.status!=='void'&&m.hrCompany===company).flatMap(m=>(m.hrLinks||[]).filter(x=>x.kind===kind&&x.id===id&&(!employee||x.employee===employee)).map(x=>({...x,movementId:m.id,date:m.date,method:m.method,op:m.operation,amount:x.cents/100})))}
 function totalEntries(ledger,c,k,id,e){return money(entries(ledger,c,k,id,e).reduce((a,x)=>a+x.amount,0))}
 function lineNet(l){return money(toNum(l.base)+toNum(l.income)-toNum(l.deduct))}
 function legacyPaid(l){return money(l.legacyPaid??((l.payments||[]).length?(l.payments||[]).filter(p=>!p.movementId).reduce((s,p)=>s+toNum(p.amount),0):toNum(l.paid)))}
 function paid(ledger,c,run,l){return money(legacyPaid(l)+totalEntries(ledger,c,'payroll',run.id,l.employee))}
 function loanApplied(s,id){return money((s.loans||[]).find(x=>x.id===id)?.applied?.reduce((a,x)=>a+toNum(x.amount),0)||0)}
 function loanBalance(s,ledger,c,l){return Math.max(0,money(l.amount-loanApplied(s,l.id)-totalEntries(ledger,c,'recovery',l.id)))}
 function loanFunded(s,ledger,c,l){return totalEntries(ledger,c,'disbursement',l.id)>=l.amount||loanApplied(s,l.id)>0}
 function due(s,ledger,c,l,m){if(!loanFunded(s,ledger,c,l)||l.status==='Cancelado'||l.firstMonth>m||l.date>endMonth(m))return 0;const funded=entries(ledger,c,'disbursement',l.id)[0];if(funded&&funded.date>endMonth(m))return 0;return money(Math.min(loanBalance(s,ledger,c,l),l.type==='Adelanto'?l.amount:l.installment))}
 function authorityRows(s,ledger,c,runId){
  return (s.runs||[]).filter(r=>(!runId||r.id===runId)&&['Aprobada','Pagada','Pago parcial'].includes(r.status)).flatMap(r=>(r.lines||[]).flatMap(l=>(l.items||[]).filter(a=>a.type==='Aporte empleador'||['c101','c102','c103','c104','c105','pe-judicial'].includes(a.id)).map(a=>{let id=r.id+':'+a.id,amount=money(a.amount),paid=totalEntries(ledger,c,'authority',id,l.employee);return {id,run:r.id,month:r.month,employee:l.employee,name:l.name,label:a.name,concept:a.id,type:a.type,amount,paid,balance:Math.max(0,money(amount-paid))}})));
 }
 // Honorarios: a receipt obligation, never a payroll line. Integer-cent balances derive from the same Egreso ledger.
 function honorNet(h){return money(h.gross-h.retained)}
 function honorPaid(ledger,c,h){return totalEntries(ledger,c,'honorarios',h.id,h.provider)}
 function honorBalance(ledger,c,h){return Math.max(0,money(honorNet(h)-honorPaid(ledger,c,h)))}
 function honorStatus(ledger,c,h){return h.status==='Anulado'?'Anulado':honorBalance(ledger,c,h)===0?'Pagado':honorPaid(ledger,c,h)>0?'Pago parcial':'Pendiente'}
 function honorReceiptKey(provider,receipt){return String(provider).trim()+'|'+String(receipt).toUpperCase().replace(/\s/g,'').replace(/-(0+)(?=\d+$)/,'-')}
 function honorValidate(s,h){if(!/^\d{11}$/.test(h.provider||'')||!h.name||!/^\d{4}-\d{2}-\d{2}$/.test(h.date)||!/^\d{4}-\d{2}-\d{2}$/.test(h.due)||h.due<h.date||!String(h.receipt||'').trim()||!isAmount(h.gross)||!isAmount(h.retained)||cent(h.gross)<=0||cent(h.retained)>=cent(h.gross))throw Error('Revisa prestador, recibo, fechas e importes.');if((s.honorarios||[]).some(a=>a.id!==h.id&&honorReceiptKey(a.provider,a.receipt)===honorReceiptKey(h.provider,h.receipt)))throw Error('El recibo ya existe en Personal.');return true}
 function financeSummary(s,ledger,c,from,to){
  let cash=(ledger.movements||[]).filter(m=>m.status!=='void'&&m.hrCompany===c&&m.date>=from&&m.date<=to).flatMap(m=>(m.hrLinks||[]).map(l=>({...l,date:m.date,type:m.type,movementId:m.id,amount:l.cents/100})));
  const approved=(s.runs||[]).filter(r=>['Aprobada','Pagada','Pago parcial'].includes(r.status)),wages=approved.filter(r=>r.month>=from.slice(0,7)&&r.month<=to.slice(0,7)).flatMap(r=>r.lines||[]);
  const benefits=(s.benefits||[]).filter(b=>b.rule&&['Aprobado','Pago parcial','Pagado'].includes(b.status));
  const receipts=(s.honorarios||[]).filter(h=>h.status!=='Anulado');
  let due=approved.flatMap(r=>r.lines.map(l=>({kind:'Planilla',label:l.name,period:r.month,id:r.id,employee:l.employee,balance:Math.max(0,money(lineNet(l)-paid(ledger,c,r,l)))}))).concat(benefits.map(b=>({kind:'Beneficio',label:b.type,period:b.period,id:b.id,employee:b.employee,balance:Math.max(0,money(b.amount-totalEntries(ledger,c,'benefit',b.id)))})),authorityRows(s,ledger,c).map(a=>({...a,kind:'Retención / aporte',period:a.month})),receipts.map(h=>({kind:'Honorarios',label:h.name+' · '+h.receipt,period:h.due,id:h.id,employee:h.provider,balance:honorBalance(ledger,c,h)}))).filter(x=>x.balance>0);
  return {cash,due,honorCost:money(receipts.filter(h=>h.date>=from&&h.date<=to).reduce((a,h)=>a+h.gross,0)),incoming:money(cash.filter(x=>x.type==='in').reduce((a,x)=>a+x.amount,0)),outgoing:money(cash.filter(x=>x.type==='out').reduce((a,x)=>a+x.amount,0)),wageCost:money(wages.reduce((a,l)=>a+(l.calc?.motor?.cost??(l.base+l.income+l.employer-(l.items||[]).filter(x=>x.id==='c108').reduce((a,x)=>a+x.amount,0))),0)),benefitCost:money(benefits.filter(b=>b.date>=from&&b.date<=to).reduce((a,b)=>a+Math.max(0,(b.calc?.gross??b.amount)-(b.calc?.previous||0)),0))};
 }
 // Period reporting: obligational balances are as of the current ledger, while cash is filtered by actual payment date.
 // Do not count employee retentions as an additional expense; no estimated amounts enter booked totals.
 function paymentOverview(s,ledger,c,month){
  const from=month+'-01',to=endMonth(month),base=financeSummary(s,ledger,c,from,to);
  const runs=(s.runs||[]).filter(r=>r.month===month&&['Aprobada','Pagada','Pago parcial'].includes(r.status));
  const lines=runs.flatMap(r=>(r.lines||[]).map(l=>({run:r,line:l})));
  const receipts=(s.honorarios||[]).filter(h=>h.status!=='Anulado'&&h.date>=from&&h.date<=to);
  const benefits=(s.benefits||[]).filter(b=>b.rule&&['Aprobado','Pago parcial','Pagado'].includes(b.status)&&b.date>=from&&b.date<=to);
  const pensionGroup=a=>['c101','c102','c103'].includes(a.concept)?'AFP':a.concept==='c104'?'ONP':a.concept==='c105'?'Impuesto de quinta categoría':a.label;
  const grouped=new Map();
  function add(label,category,amount,applied){
   const key=category+'|'+label,row=grouped.get(key)||{label,category,amount:0,paid:0,balance:0};
   row.amount=money(row.amount+amount);row.paid=money(row.paid+applied);row.balance=money(row.balance+Math.max(0,money(amount-applied)));grouped.set(key,row);
  }
  lines.forEach(({run,line})=>add('Neto de planillas','Trabajadores',lineNet(line),paid(ledger,c,run,line)));
  receipts.forEach(h=>add('Neto de honorarios','Prestadores',honorNet(h),honorPaid(ledger,c,h)));
  benefits.forEach(b=>add(b.type,'Beneficios',money(b.amount),totalEntries(ledger,c,'benefit',b.id)));
  authorityRows(s,ledger,c).filter(a=>a.month===month).forEach(a=>add(pensionGroup(a),a.type==='Aporte empleador'?'Aportes de empresa':'Retenciones del trabajador',a.amount,a.paid));
  const obligations=[...grouped.values()],employer=money(lines.reduce((a,x)=>a+toNum(x.line.employer),0)),remuneration=money(base.wageCost-employer);
  const costRows=[{label:'Remuneraciones y conceptos laborales',amount:remuneration},...obligations.filter(a=>a.category==='Aportes de empresa').map(a=>({label:a.label,amount:a.amount}))];
  const identified=money(costRows.slice(1).reduce((a,x)=>a+x.amount,0)),unclassified=money(employer-identified);
  if(unclassified)costRows.push({label:'Otros aportes del empleador sin desglose',amount:unclassified});
  costRows.push({label:'Beneficios registrados por separado',amount:base.benefitCost},{label:'Recibos por honorarios registrados',amount:base.honorCost});
  const movementMap=new Map();
  base.cash.filter(a=>a.type==='out').forEach(a=>{let r=movementMap.get(a.movementId)||{id:a.movementId,date:a.date,labels:[],kinds:[],amount:0};if(!r.labels.includes(a.label))r.labels.push(a.label);if(!r.kinds.includes(a.kind))r.kinds.push(a.kind);r.amount=money(r.amount+a.amount);movementMap.set(a.movementId,r)});
  const movements=[...movementMap.values()].sort((a,b)=>b.date.localeCompare(a.date));
  const outstanding=money(obligations.reduce((a,x)=>a+x.balance,0)),legacy=money(lines.reduce((a,x)=>a+legacyPaid(x.line),0));
  return {month,costTotal:money(base.wageCost+base.benefitCost+base.honorCost),costRows,obligations,outstanding,allOutstanding:money(base.due.reduce((a,x)=>a+x.balance,0)),cashOut:base.outgoing,cashIn:base.incoming,movements,legacy,receiptRetention:money(receipts.reduce((a,h)=>a+h.retained,0)),drafts:(s.runs||[]).filter(r=>r.month===month&&r.status==='Borrador').length};
 }
 // Inverse access from Egresos: derive candidates only from eligible source obligations and the existing ledger.
 const paymentKey=x=>JSON.stringify([x.kind,x.id,x.employee]);
 function paymentCandidates(s,ledger,c,type='out'){
  const result=[],person=id=>{const e=(s.employees||[]).find(a=>a.id===id);return e?[e.first,e.last].filter(Boolean).join(' ')||id:id};
  const add=(x,balance)=>{let cents=cent(balance);if(Number.isSafeInteger(cents)&&cents>0)result.push({...x,searchDoc:(s.employees||[]).find(a=>a.id===x.employee)?.doc||x.employee,cents,key:paymentKey(x)})};
  if(type==='out'){
   for(const r of (s.runs||[]).filter(r=>['Aprobada','Pagada','Pago parcial'].includes(r.status)))for(const l of r.lines||[]){const name=l.name||person(l.employee);add({kind:'payroll',id:r.id,employee:l.employee,recipient:name,label:'Planilla · '+name,ref:'PL '+r.month,period:r.month,detail:'Neto de planilla',group:'payroll',category:'Planilla'},lineNet(l)-paid(ledger,c,r,l))}
   for(const h of (s.honorarios||[]).filter(h=>h.status!=='Anulado')){try{honorValidate(s,h)}catch{continue}add({kind:'honorarios',id:h.id,employee:h.provider,recipient:h.name,label:'Honorarios · '+h.name,ref:h.receipt,period:h.date.slice(0,7),detail:h.service||'',group:'honorarios',category:'Honorarios (RH)'},honorBalance(ledger,c,h))}
   for(const a of authorityRows(s,ledger,c)){add({kind:'authority',id:a.id,employee:a.employee,recipient:a.name||person(a.employee),label:a.label+' · '+(a.name||person(a.employee)),ref:a.month,period:a.month,detail:a.label,group:'authority:'+a.label,category:'Aportes y retenciones'},a.balance)}
   for(const b of (s.benefits||[]).filter(b=>b.rule&&['Aprobado','Pago parcial','Pagado'].includes(b.status))){const name=person(b.employee);add({kind:'benefit',id:b.id,employee:b.employee,recipient:name,label:b.type+' · '+name,ref:b.type+' '+(b.period||b.date),period:(b.date||'').slice(0,7),detail:b.type,group:'benefit:'+b.type,category:'Beneficios'},b.amount-totalEntries(ledger,c,'benefit',b.id))}
  }
  // Disbursements/recoveries can continue from their original source, not from payroll search.
  for(const l of (s.loans||[]).filter(l=>l.status!=='Cancelado')){
   const name=person(l.employee),kind=type==='in'?'recovery':'disbursement',funded=loanFunded(s,ledger,c,l);
   if(type==='in'?funded:l.rule&&!funded)add({kind,id:l.id,employee:l.employee,recipient:name,label:(type==='in'?'Devolución ':'')+l.type+' · '+name,ref:'PR '+l.id.slice(0,8),period:(l.date||'').slice(0,7),detail:l.type,group:kind+':'+l.id,category:l.type,sourceOnly:true},type==='in'?loanBalance(s,ledger,c,l):l.amount)
  }
  return result.sort((a,b)=>b.period.localeCompare(a.period)||a.recipient.localeCompare(b.recipient));
 }
 function paymentDefaultConcept(kind,catalog){const wanted=kind==='payroll'?['Sueldo','Sueldos','Remuneraciones','Planilla']:kind==='honorarios'?['Honorarios','Honorarios (RH)']:[];return wanted.map(n=>catalog.find(x=>String(x).toLowerCase()===n.toLowerCase())).find(Boolean)||''}
 function validate(s,ledger,c,links,type,date){
  if(!Array.isArray(links)||!links.length||!date||!['in','out'].includes(type))throw Error('Movimiento incompleto.');
  const keys=new Set();let total=0;
  for(const x of links){const key=[x.kind,x.id,x.employee].join('|');if(keys.has(key)||!Number.isSafeInteger(x.cents)||x.cents<=0)throw Error('Importe o referencia duplicada.');keys.add(key);let max=0,minDate='';
   if(x.kind==='payroll'&&type==='out'){let run=s.runs.find(r=>r.id===x.id),l=run?.lines.find(l=>l.employee===x.employee);if(!l||!['Aprobada','Pagada','Pago parcial'].includes(run.status))throw Error('Planilla no aprobada.');max=cent(lineNet(l)-paid(ledger,c,run,l));minDate=run.month+'-01';}
   else if(x.kind==='honorarios'&&type==='out'){const h=(s.honorarios||[]).find(h=>h.id===x.id&&h.provider===x.employee&&h.status!=='Anulado');if(!h)throw Error('Recibo de honorarios no disponible.');honorValidate(s,h);max=cent(honorBalance(ledger,c,h));minDate=h.date;}
   else if(x.kind==='authority'&&type==='out'){const row=authorityRows(s,ledger,c).find(a=>a.id===x.id&&a.employee===x.employee);if(!row)throw Error('Retención o aporte no disponible.');max=cent(row.balance);minDate=row.month+'-01';}
   else if(x.kind==='benefit'&&type==='out'){let b=s.benefits.find(b=>b.id===x.id&&b.employee===x.employee);if(!b||!['Aprobado','Pagado','Pago parcial'].includes(b.status))throw Error('Beneficio no aprobado.');max=cent(b.amount-totalEntries(ledger,c,'benefit',b.id));minDate=b.date;}
   else if(['disbursement','recovery'].includes(x.kind)){let l=s.loans.find(l=>l.id===x.id&&l.employee===x.employee);if(!l||l.status==='Cancelado')throw Error('Préstamo no disponible.');minDate=l.date;
    if(x.kind==='disbursement'&&type==='out'){if(!l.rule||loanFunded(s,ledger,c,l)||x.cents!==cent(l.amount))throw Error('El desembolso ya existe o no coincide con el total.');max=cent(l.amount)}
    else if(x.kind==='recovery'&&type==='in'&&loanFunded(s,ledger,c,l)){max=cent(loanBalance(s,ledger,c,l));const f=entries(ledger,c,'disbursement',l.id)[0];if(f&&f.date>minDate)minDate=f.date}
    else throw Error('Tipo de movimiento no válido.');
   }else throw Error('Origen de Personal no válido.');
   if(x.cents>max||date<minDate)throw Error('El saldo cambió o la fecha es anterior al origen. Actualiza el registro.');total+=x.cents;
  }return total
 }
 function canVoid(s,m){for(const x of m.hrLinks||[]){if(x.kind==='disbursement'&&loanApplied(s,x.id)>0)return false;}return true}
 return {R,cent,money,leaves,approved,days,shift,endMonth,intersect,benefit,vacationEstimate,vacationTrunca,indemnification,fifthAnnual,entries,totalEntries,lineNet,legacyPaid,paid,loanApplied,loanBalance,loanFunded,due,validate,canVoid,authorityRows,financeSummary,paymentCandidates,paymentKey,paymentDefaultConcept,honorNet,honorPaid,honorBalance,honorStatus,honorReceiptKey,honorValidate,paymentOverview};
});
