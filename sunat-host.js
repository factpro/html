(function(){
 const R=window.OrdenSunatRules, company=()=>window.OrdenMassCompany(), key=()=> 'orden.sunat.demo.v1.'+company().id;
 const mem={};let alertSelection=null;
 function demo(){
  let d;try{d=JSON.parse(localStorage.getItem(key())||'null')}catch{}d=d||mem[key()];
  if(d)return d;
  // Anchor the simulator to its first opening, so outstanding records age naturally.
  const now=R.today(), a=(n)=>R.add(now,n), prev=now.slice(0,7);
  const mk=(no,type,date,status,extra={})=>({no,type,date,status,client:'Cliente de ejemplo',fixture:true,...extra});
  d=[mk('FDE1-0001','Factura',a(-3),'Por enviar'),mk('FDE1-0002','Factura',a(-2),'Rechazado',{error:'Ejemplo: validar información del comprobante'}),
     mk('FDE1-0003','Factura',a(-5),'Por enviar'),mk('FDE1-0004','Factura',a(-1),'Aceptado'),mk('FDE1-0005','Factura',a(-4),'Anulado'),
     mk('BDE1-0001','Boleta',a(-5),'Por enviar',{channel:'individual'}),mk('BDE1-0002','Boleta',a(-6),'Por enviar',{channel:'individual'}),
     mk('BDE1-0003','Boleta',a(-2),'Aceptado'),mk('BDE1-0004','Boleta',a(-7),'Rechazado',{channel:'summary',error:'Ejemplo: revisar resumen diario'}),
     mk('FCDE-0001','Nota de crédito',a(-1),'Por enviar',{ref:'FDE1-0004',refType:'Factura'}),
     mk('BCDE-0001','Nota de crédito',a(-2),'Aceptado',{ref:'BDE1-0003',refType:'Boleta'}),
     mk('FDDE-0001','Nota de débito',a(-1),'En proceso',{ref:'FDE1-0004',refType:'Factura'}),
     mk('TDE1-0001','Guía de remisión',a(-1),'Por enviar',{shipDate:now}),
     mk('TDE1-0002','Guía de remisión',a(0),'Por enviar',{shipDate:a(1)}),
     mk('TDE1-0003','Guía de remisión',a(-2),'Aceptado',{shipDate:a(-1)})];
  mem[key()]=d;try{localStorage.setItem(key(),JSON.stringify(d))}catch{}return d;
 }
 function rows(){
   // The existing document list is a shared demo source; never claim a SUNAT lookup.
   // Keep it in the initial example company because that prototype source is not tenant-scoped.
   const d=company().id===1?window.OrdenMassDocuments().map(x=>({...x,source:'documentos'})):[];
   const g=(window.OrdenGuides?.read()?.guides||[]).map(x=>({...x,type:'Guía de remisión',source:'guias-lista'}));
   return R.sort([...d,...g,...demo()].map(x=>R.classify(x)).filter(Boolean))
 }
 function refresh(){const all=rows(); const gr=R.group(all), specs=[['late','Documentos vencidos','red'],['today','Último día para enviar','red'],['summary','Boletas: solo resumen diario','amber'],['soon','Documentos por vencer','amber'],['review','Documentos por verificar','amber'],['wait','CDR pendiente de respuesta','amber']];
  const events=specs.map(([stage,title,color])=>{const list=gr[stage];let by={};for(const x of list)by[x.type]=(by[x.type]||0)+1;
  return {id:'sunat-tower-'+stage,company:company().id,stage,cat:'SUNAT',title,body:list.length+' · '+Object.entries(by).map(([k,v])=>v+' '+k.toLowerCase()).join(' · ')+' · Demostración',members:list.map(x=>x.no+'|'+x.date).sort(),priority:['late','today'].includes(stage)?'high':'normal',color,icon:'file',route:'sunat-control',action:'Ver incidencias'}});
  window.OrdenNotifications?.syncSunat?.(events);
 }
 function signal(){window.dispatchEvent(new Event('orden-sunat-change'));const f=document.querySelector('#views iframe[title="sunat-control"]');try{f?.contentWindow.dispatchEvent(new Event('orden-sunat-change'))}catch{}}
 window.OrdenSunat={rows,company,refresh,select(stage){alertSelection=stage;signal()},consume(){let v=alertSelection;alertSelection=null;return v},signal};
 // Re-evaluate across all months while the app is active; the persistent center is shared.
 let lastCompany=null;function tick(){try{if(company().id!==lastCompany){lastCompany=company().id;alertSelection=null;signal()}refresh()}catch(e){console.warn('Torre SUNAT',e)}}
 setTimeout(tick,500);setInterval(tick,30000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
 new MutationObserver(tick).observe(document.getElementById('headerName'),{childList:true,subtree:true,characterData:true});
 window.addEventListener('storage',tick);
})();
