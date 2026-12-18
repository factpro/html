// Explicit operational stage notices. Only events created by this version are published.
function restaurantNoticeEvents(orders, company){
 const notices=[];
 for(const o of Array.isArray(orders)?orders:[]){
  for(const e of Array.isArray(o.history)?o.history:[]){
   if(e.type!=='kitchen_notice'||!['preparing','ready'].includes(e.stage)||!e.at||!e.noticeId)continue;
   const label=o.kind==='table'?'Mesa '+o.table:'Pedido '+String(o.number).padStart(3,'0');
   const where=[o.site,o.room,o.kind==='delivery'?'Delivery':o.kind==='pickup'?'Para llevar':''].filter(Boolean).join(' · ');
   notices.push({id:e.noticeId,company,cat:'Restaurante',title:e.stage==='ready'?label+' · Listo':label+' · En preparación',body:[where,e.stage==='ready'?'Preparación completa':('Comanda '+e.revision+' · Cocina inició')].filter(Boolean).join(' · '),at:e.at,icon:e.stage==='ready'?'check':'clock',color:e.stage==='ready'?'green':'amber',route:'restaurante-pedidos',action:'Ver pedido',restaurantOrderId:o.id});
  }
 }
 return notices.sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));
}

// Seed the existing tickets once per company; changing the filter never replays old commands.
function restaurantCommandTracker(){
 let initialized=false,seen=new Set();
 return {observe(tickets,site=''){
  const fresh=tickets.filter(t=>!seen.has(t.id+':'+t.revision)&&t.status!=='ready'&&(!site||t.site===site));
  for(const t of tickets)seen.add(t.id+':'+t.revision);
  if(!initialized){initialized=true;return []}
  return fresh;
 }};
}

// Share the existing company notification store, with a stable event ID and a cross-tab lock where available.
function restaurantNoticeBridge({storage,company,enabled,publish,locks,events}){
 let scheduled=false,lastCompany=null,lastRaw=null;
 function run(){
  const co=String(company());if(!enabled())return;
  let raw;try{raw=storage.getItem('orden.restaurant.orders.v1.'+co)}catch{return}
  if(lastCompany===co&&lastRaw===raw)return;
  let data;try{data=JSON.parse(raw||'null')}catch{return}
  if(String(company())!==co||!enabled())return;
  try{publish(events(data?.orders||[],co));lastCompany=co;lastRaw=raw}catch{}
 }
 function sync(){
  if(scheduled)return;scheduled=true;
  setTimeout(()=>{scheduled=false;const co=String(company());
   if(locks?.request){locks.request('orden.restaurant.notices.'+co,()=>{if(String(company())===co)run()}).catch(()=>{if(String(company())===co)run()})}
   else run();
  },25);
 }
 return {sync,run};
}
module.exports={restaurantNoticeEvents,restaurantCommandTracker,restaurantNoticeBridge};
