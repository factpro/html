// Torre SUNAT — pure date/status rules; prototype, not a tax submission service.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.OrdenSunatRules=api})(typeof window!=='undefined'?window:globalThis,()=>{
 const T=['Factura','Boleta','Nota de crédito','Nota de débito','Guía de remisión'];
 const statuses=['Registrado','Rechazado','Aceptado','Por anular','Anulado'];
 const stages={late:'Vencido',today:'Vence hoy',soon:'Por vencer',summary:'Solo resumen diario',review:'Revisar plazo',wait:'Anulación pendiente',ok:'Sin alerta'};
 const norm=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 function today(now=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Lima',year:'numeric',month:'2-digit',day:'2-digit'}).format(now)}
 function add(d,n){return new Date(Date.parse(d+'T12:00:00Z')+n*86400000).toISOString().slice(0,10)}
 function days(a,b){return Math.round((Date.parse(b+'T12:00:00Z')-Date.parse(a+'T12:00:00Z'))/86400000)}
 function valid(d){return /^\d{4}-\d{2}-\d{2}$/.test(d||'')&&!Number.isNaN(Date.parse(d+'T12:00:00Z'))&&add(d,0)===d}
 function type(d){let t=norm(d.type);if(t.includes('factura'))return 'Factura';if(t.includes('boleta'))return 'Boleta';if(t.includes('nota de credito'))return 'Nota de crédito';if(t.includes('nota de debito'))return 'Nota de débito';if(t.includes('guia'))return 'Guía de remisión';return null}
 function status(st){const t=norm(st).trim();if(t.includes('por anular'))return 'Por anular';if(t.includes('anulad')||t.includes('baja confirmada'))return 'Anulado';if(t.includes('aceptad'))return 'Aceptado';if(t.includes('rechazad'))return 'Rechazado';if(t.includes('registrad')||['por enviar','enviar sunat'].includes(t))return 'Registrado';return null}
 function canSend(d){return !!d&&T.includes(d.type)&&d.status==='Registrado'}
 function classify(input,now=today()){
  const d={...input,type:type(input),status:status(input.status)};if(!d.type)return null;
  const result={...d,deadline:null,stage:'ok',remaining:null,rule:''};
  let isGuide=d.type===T[4],base=d.type===T[0]?'factura':d.type===T[1]?'boleta':norm(d.refType)||(/^F/i.test(d.ref||'')?'factura':/^B/i.test(d.ref||'')?'boleta':'');
  if(isGuide){result.deadline=valid(d.shipDate)?d.shipDate:null;result.rule='CDR aceptada antes del inicio del traslado'}
  else if(valid(d.date)&&base==='factura'){result.deadline=add(d.date,3);result.rule='Emisión + 3 días calendario'}
  else if(valid(d.date)&&base==='boleta'){
   result.directDeadline=add(d.date,5);result.summaryDeadline=add(d.date,7);
   result.deadline=d.channel==='summary'?result.summaryDeadline:result.directDeadline;
   result.rule=d.channel==='summary'?'Resumen diario · emisión + 7 días':d.channel==='individual'?'Envío individual · emisión + 5 días':'Canal no informado · individual +5 / resumen +7';
  }else result.rule='Revisar documento vinculado o fecha';
  if(result.deadline)result.remaining=days(now,result.deadline);
  if(['Aceptado','Anulado'].includes(d.status))return result;
  if(d.status==='Por anular'){result.deadline=null;result.remaining=null;result.stage='wait';result.rule='Anulación pendiente de confirmación';return result}
  if(!d.status||!result.deadline){result.stage='review';return result}
  if(base==='boleta'&&d.channel!=='summary'&&result.remaining<0){
   result.deadline=result.summaryDeadline;result.remaining=days(now,result.deadline);result.stage=result.remaining<0?'late':result.remaining===0?'today':'summary';result.rule=result.remaining<0?'Vía individual y plazo de resumen diario vencidos':'Vía individual vencida · evaluar envío por resumen diario';return result
  }
  // For GRE, a calendar date alone cannot prove the transport has started.
  result.stage=result.remaining<0?'late':result.remaining===0?'today':result.remaining<=2?'soon':'ok';
  return result
 }
 const order={late:0,today:1,summary:2,soon:3,review:4,wait:5,ok:6};
 function sort(rows){return [...rows].sort((a,b)=>order[a.stage]-order[b.stage]||(a.deadline||'9999').localeCompare(b.deadline||'9999')||String(a.no).localeCompare(String(b.no)))}
 function group(rows){return Object.fromEntries(Object.keys(stages).map(k=>[k,rows.filter(r=>r.stage===k)]))}
 return {T,statuses,canSend,stages,today,add,days,classify,sort,group,valid}
});
