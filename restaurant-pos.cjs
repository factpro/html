// Restaurant orders are operational drafts, not sales or financial movements.
function restaurantModel(storage, company) {
 const key='orden.restaurant.orders.v1.'+company;
 let data={seq:0,orders:[]}, persisted=true,lastRaw;
 function refresh(){try{const raw=storage.getItem(key)||null;if(raw===lastRaw)return false;const parsed=JSON.parse(raw);data=parsed&&Array.isArray(parsed.orders)?parsed:{seq:0,orders:[]};lastRaw=raw;persisted=true;return true}catch{return false}}
 refresh();
 const copy=x=>JSON.parse(JSON.stringify(x)),now=()=>new Date().toISOString(),num=x=>Number(x)||0,round=x=>Math.round(x*1e6)/1e6;
 const signature=s=>JSON.stringify([s.fields.customer,s.fields.currency,s.fields.doctype,s.fields.globaldiscount,s.fields.globaldiscounttype,s.items.map(i=>[i.id,i.sku,i.name,i.description,i.unit,i.qty,i.price,i.discount,i.discountType,i.tax,i.free]),s.total]);
 const rows=sig=>{try{return JSON.parse(sig)[5]||[]}catch{return []}};
 const lineKey=r=>JSON.stringify(r.slice(0,5)), activeQty=i=>Math.max(0,round(i.qty-num(i.cancelledQty)));
 const get=id=>data.orders.find(o=>o.id===id);
 const live=o=>o.status!=='cancelled'&&!o.sale;
 const table=(site,room,n)=>data.orders.find(o=>o.kind==='table'&&live(o)&&o.site===site&&o.room===room&&o.table===n);
 const write=()=>{try{const raw=JSON.stringify(data);storage.setItem(key,raw);lastRaw=raw;persisted=true}catch{persisted=false}return persisted};
 const clean=s=>copy({...s,attachments:[]});
 const changed=o=>!!o.confirmed&&signature(o.draft)!==o.confirmed.signature;
 const ready=o=>!!o.confirmed&&!changed(o)&&o.status!=='cancelled';
 function history(o){
  if(!Array.isArray(o.history)){o.history=[{at:o.created,type:'created',text:'Orden creada'}];if(o.confirmed)o.history.push({at:o.confirmed.at,type:'confirmed',text:'Orden confirmada (registro anterior)'});if(o.sale)o.history.push({at:null,type:'sale',text:'Venta registrada · '+o.sale.no});if(o.status==='cancelled')o.history.push({at:null,type:'cancelled',text:'Orden cancelada'})}
  return o.history
 }
 function event(o,type,text,at=now(),extra={}){history(o).push({at,type,text,...extra})}
 function commands(o){
  if(Array.isArray(o.commands))return o.commands;
  o.commands=[];if(!o.confirmed)return o.commands;
  const rr=rows(o.confirmed.signature),old=o.confirmed.kitchen;
  const status=old?.status||(o.kind!=='table'&&['ready','dispatch','delivered'].includes(o.status)?'ready':o.status==='preparing'?'preparing':'pending');
  o.commands.push({revision:o.confirmed.revision,at:o.confirmed.at,status,startedAt:null,finishedAt:null,items:rr.map((r,n)=>({key:lineKey(r),name:String(r[2]||''),description:String(r[3]||''),unit:String(r[4]||''),qty:num(r[5]),cancelledQty:0,done:old?.items?.[n]?.done??status==='ready',startedAt:null,finishedAt:null}))});
  return o.commands
 }
 const validItems=c=>c.items.filter(i=>activeQty(i)>0);
 function commandStatus(c){return !validItems(c).length?'cancelled':c.status==='ready'?'ready':c.status==='preparing'||validItems(c).some(i=>i.startedAt||i.done)?'preparing':'pending'}
 function kitchenStatus(o){
  if(!o.confirmed)return null;let cc=commands(o).filter(c=>commandStatus(c)!=='cancelled');if(!cc.length)return null;
  return cc.every(c=>commandStatus(c)==='ready')?'ready':cc.some(c=>commandStatus(c)!=='pending')?'preparing':'pending'
 }
 // Old table payment used delivered as a storage flag, not evidence that food was served.
 function served(o){return !!o.servedAt||(o.kind!=='table'&&o.status==='delivered')}
 function syncStage(o){
  if(o.status==='cancelled'||o.status==='dispatch'||served(o))return;
  o.status=kitchenStatus(o)||'pending'
 }
 function create(meta,state){
  refresh();if(meta.kind==='table'&&table(meta.site,meta.room,meta.table))return null;
  let n=++data.seq,at=now(),o={...meta,id:'R-'+n,number:n,created:at,status:'pending',draft:clean(state),confirmed:null,sale:null,commands:[],history:[{at,type:'created',text:'Orden creada'}]};
  data.orders.push(o);write();return o;
 }
 function save(id,state){refresh();let o=get(id);if(!o||!live(o)||o.kind!=='table'&&['dispatch','delivered'].includes(o.status))return false;o.draft=clean(state);write();return true}
 function confirm(id,state){
  refresh();let o=get(id);if(!o||!live(o)||o.kind!=='table'&&['dispatch','delivered'].includes(o.status)||!state.items.length||state.items.some(i=>!String(i.name||'').trim()||!(Number(i.qty)>0)))return false;
  const sig=signature(state);if(o.confirmed?.signature===sig){o.draft=clean(state);write();return true}
  history(o);const cc=commands(o),at=now(),revision=(o.confirmed?.revision||0)+1,desired=new Map();
  for(const r of rows(sig)){let k=lineKey(r),prev=desired.get(k);desired.set(k,{key:k,name:String(r[2]),description:String(r[3]||''),unit:String(r[4]||''),qty:round(num(r[5])+(prev?.qty||0))})}
  const current=new Map();for(const c of cc)for(const i of c.items){const q=activeQty(i);if(q>0){let group=current.get(i.key)||[];group.push(i);current.set(i.key,group)}}
  // Reductions retain the original preparation history. Cancel unprepared quantities first.
  for(const [k,items] of current){
   let decrease=round(items.reduce((n,i)=>n+activeQty(i),0)-(desired.get(k)?.qty||0));
   for(const i of [...items].reverse().sort((a,b)=>Number(a.done)-Number(b.done))){if(decrease<=0)break;const q=Math.min(decrease,activeQty(i));i.cancelledQty=round(num(i.cancelledQty)+q);decrease=round(decrease-q);event(o,'adjusted','Retirado '+q+' × '+i.name,at,{revision})}
  }
  const additions=[];for(const [k,d] of desired){const have=(current.get(k)||[]).reduce((n,i)=>n+activeQty(i),0),qty=round(d.qty-have);if(qty>0)additions.push({...d,qty,cancelledQty:0,done:false,startedAt:null,finishedAt:null})}
  if(additions.length)cc.push({revision,at,status:'pending',startedAt:null,finishedAt:null,items:additions});
  const had=!!o.confirmed;o.draft=clean(state);o.confirmed={signature:sig,at,revision};if(had&&additions.length&&o.kind==='table')o.servedAt=null;
  event(o,'confirmed',had?'Cambios confirmados · revisión '+revision:'Orden enviada a cocina',at,{revision});
  if(additions.length&&had)event(o,'command','Nueva comanda · '+additions.map(i=>i.qty+' × '+i.name).join(', '),at,{revision});
  syncStage(o);write();return true
 }
 function begin(o,c,i,at){
  if(!i.startedAt){i.startedAt=at;event(o,'item_start','Inicio · '+activeQty(i)+' × '+i.name,at,{revision:c.revision})}
  c.startedAt=c.startedAt||at;c.status='preparing'
 }
 function finishItem(o,c,i,at){
  if(i.done)return;begin(o,c,i,at);i.done=true;i.finishedAt=at;event(o,'item_done','Listo · '+activeQty(i)+' × '+i.name,at,{revision:c.revision})
 }
 function finishCommand(o,c,at){if(commandStatus(c)==='ready')return;c.status='ready';c.finishedAt=at;event(o,'kitchen_ready','Preparación finalizada · comanda '+c.revision,at,{revision:c.revision})}
 function kitchenAction(id,revision,action,index){
  refresh();const o=get(id),c=o&&commands(o).find(c=>c.revision===revision);
  if(!c||o.status==='cancelled'||['ready','cancelled'].includes(commandStatus(c)))return false;
  const at=now(),items=validItems(c);
  if(action==='item'){let i=c.items[index];if(!Number.isInteger(index)||!i||!activeQty(i)||i.done)return false;if(i.startedAt)finishItem(o,c,i,at);else begin(o,c,i,at)}
  else if(action==='startAll'){items.filter(i=>!i.done).forEach(i=>begin(o,c,i,at))}
  else if(action==='all'){items.forEach(i=>finishItem(o,c,i,at))}
  else if(action==='finish'){if(!items.length||!items.every(i=>i.done))return false;finishCommand(o,c,at)}
  else return false;
  syncStage(o);write();return true
 }
 function kitchenTickets(){
  refresh();return data.orders.filter(o=>o.status!=='cancelled'&&o.confirmed).flatMap(o=>commands(o).filter(c=>commandStatus(c)!=='cancelled').map(c=>({id:o.id,number:o.number,kind:o.kind,site:o.site,room:o.room,table:o.table,waiter:o.waiter,note:o.note,at:c.at,revision:c.revision,status:commandStatus(c),startedAt:c.startedAt,finishedAt:c.finishedAt,items:c.items.map((i,index)=>({index,name:i.name,description:i.description,qty:activeQty(i),done:i.done,startedAt:i.startedAt,finishedAt:i.finishedAt})).filter(i=>i.qty>0)})))
 }
 function serviceAdvance(id){
  refresh();let o=get(id);if(!o||!ready(o)||served(o)||kitchenStatus(o)!=='ready')return false;
  if(o.kind==='delivery'&&o.status!=='dispatch'){o.status='dispatch';o.dispatchedAt=now();event(o,'dispatch','Pedido en reparto',o.dispatchedAt)}
  else{history(o);o.servedAt=now();o.status='delivered';event(o,'served',o.kind==='table'?'Orden servida':'Pedido entregado',o.servedAt);if(o.sale)event(o,'finalized','Orden finalizada',o.servedAt)}
  write();return true
 }
 function advance(id){
  refresh();let o=get(id);if(!o||o.kind==='table'||!ready(o))return false;
  if(['ready','dispatch'].includes(o.status))return serviceAdvance(id);
  if(!['pending','preparing'].includes(o.status))return false;
  const at=now(),finish=o.status==='preparing';for(const c of commands(o).filter(c=>!['cancelled','ready'].includes(commandStatus(c)))){for(const i of validItems(c).filter(i=>!i.done))finish?finishItem(o,c,i,at):begin(o,c,i,at);if(finish)finishCommand(o,c,at)}
  syncStage(o);write();return true
 }
 function cancel(id){refresh();let o=get(id);if(!o||!live(o)||o.kind!=='table'&&['dispatch','delivered'].includes(o.status))return false;history(o);o.status='cancelled';event(o,'cancelled','Orden cancelada');write();return true}
 function settle(id,doc,at=now()){refresh();let o=get(id);if(!o||o.sale||o.status==='cancelled'||!doc?.id)return false;history(o);o.sale={id:doc.id,no:doc.no};event(o,'sale','Venta registrada · '+doc.no,at);if(served(o))event(o,'finalized','Orden finalizada',at);write();return true}
 function summary(o){
  const cc=commands(o),items=cc.flatMap(c=>validItems(c)),qty=round(items.reduce((n,i)=>n+activeQty(i),0)),done=round(items.filter(i=>i.done).reduce((n,i)=>n+activeQty(i),0)),kitchen=kitchenStatus(o);
  const state=o.status==='cancelled'?'cancelled':served(o)?o.sale?'finalized':'delivered':o.status==='dispatch'?'dispatch':kitchen==='ready'?'ready':kitchen==='preparing'?'preparing':'pending';
  return {state,kitchen,qty,done,progress:qty?Math.round(done/qty*100):0,commands:copy(cc),history:copy(history(o)),startedAt:cc.map(c=>c.startedAt).filter(Boolean).sort()[0]||null,finishedAt:kitchen==='ready'?cc.filter(c=>commandStatus(c)==='ready').map(c=>c.finishedAt).filter(Boolean).sort().at(-1)||null:null}
 }
 return {key,refresh,kitchenTickets,kitchenAction,kitchenStatus,summary,serviceAdvance,list:()=>data.orders,get,table,create,save,confirm,advance,cancel,settle,changed,ready,live,signature,stored:()=>persisted};
}

// Embedded inside the existing pos() closure; uses its cart, tabs, capture, totals and checkout.
function restaurantController(){
 let model=null,company='',on=false,view='mesas',site='',room='Salón principal',timer=null,nav,editorNav,reviewNav,board,dialog,bar;
 const rooms={'Salón principal':8,'Terraza':4};
 const stages={pending:'Pendiente',preparing:'En preparación',ready:'Listo',dispatch:'En reparto',delivered:'Entregado'};
 const tab=()=>tabs.find(t=>t.id===activeTab);
 const activeOrder=()=>on&&model?.get(tab()?.restaurantId);
 const label=o=>o.kind==='table'?'Mesa '+o.table:'Pedido '+String(o.number).padStart(3,'0');
 const type=o=>o.kind==='table'?'Mesa':o.kind==='delivery'?'Delivery':'Para llevar';
 const available=()=>{try{return !!parent.OrdenRestaurant?.enabled()}catch{return false}};
 const message=()=>{if(!model.stored())toast('Pedido en memoria: almacenamiento local no disponible')};
 const saveNow=()=>{clearTimeout(timer);timer=null;const o=activeOrder();if(view==='orden'&&o&&model.live(o)&&!switching&&!demoSaleSaved){model.save(o.id,capture());message()}};
 function queueSave(){if(!on||view!=='orden'||switching||!activeOrder()||demoSaleSaved)return;clearTimeout(timer);timer=setTimeout(()=>{saveNow();actions()},170)}
 function mount(){
  function makeNav(id){const n=document.createElement('nav');n.id=id;n.className='rSwitch';n.hidden=true;n.setAttribute('aria-label','Operación de restaurante');
   n.innerHTML='<button type="button" data-rview="ordenes">Órdenes</button><button type="button" data-rview="mesas">Mesas</button><button type="button" data-rview="pedidos">Pedidos</button>';
   n.onclick=e=>{const b=e.target.closest('[data-rview]');if(b)navigate(b.dataset.rview)};return n}
  nav=makeNav('rNav');editorNav=makeNav('rEditorNav');reviewNav=makeNav('rReviewNav');
  board=document.createElement('section');board.id='rBoard';board.hidden=true;root.after(board);
  root.querySelector('.pt').prepend(editorNav);p('pFields').before(reviewNav);
  bar=document.createElement('div');bar.id='rOrderBar';bar.hidden=true;p('pFields').after(bar);
  bar.innerHTML='<div class="rorder-head"><div><strong id="rOrderTitle"></strong><small id="rOrderMeta"></small></div><span id="rOrderStatus"></span></div><div class="rorder-actions"><button type="button" id="rConfirm">Confirmar orden</button><button type="button" id="rPrecount">Precuenta</button><button type="button" id="rCancel">Cancelar</button></div>';
  dialog=document.createElement('dialog');dialog.id='rDialog';document.body.append(dialog);
  p('rConfirm').onclick=confirmOrder;p('rPrecount').onclick=precount;p('rCancel').onclick=cancelOrder;
  root.addEventListener('input',queueSave);root.addEventListener('change',queueSave);
  window.addEventListener('pagehide',saveNow);
  window.addEventListener('storage',e=>{if(model&&(e.key===model.key||e.key===null)&&model.refresh()&&on&&enabled){if(!board.hidden)drawBoard();else actions()}});
  board.addEventListener('change',e=>{if(e.target.id==='rSite')site=e.target.value;if(e.target.id==='rRoom')room=e.target.value;drawBoard()});
  board.onclick=e=>{let b=e.target.closest('button');if(!b)return;const {rtable,rorder,radvance,rnew}=b.dataset;
   if(rtable){const n=Number(rtable),o=model.table(site,room,n);if(o)open(o);else openDialog('table',n)}
   else if(rorder){let o=model.get(rorder);if(o)open(o)}
   else if(radvance){if(model.advance(radvance)){message();drawBoard()}else toast('Confirma la orden antes de cambiar su estado')}
   else if(rnew)openDialog('delivery')
  };
 }
 function sync(nextView){
  if(!root||!nav)return;
  const next=available(),key=workspaceCompany;
  if(key!==company){clearTimeout(timer);company=key;model=restaurantModel(localStorage,key);site=p('establishment').options[0]?.value||'';room='Salón principal';view='mesas'}
  if(next!==on){
   if(!next){saveNow();const current=tab();tabs=tabs.filter(t=>!t.restaurantId);on=false;if(current?.restaurantId||!tabs.length){let t=tabs[0]||newTab(emptyState());activeTab=t.id;restoreState(t.state)}}
   else{on=true;view='mesas'}
  }
  model?.refresh();reconcile();
  if(!next){nav.hidden=editorNav.hidden=reviewNav.hidden=board.hidden=bar.hidden=true;root.hidden=!enabled;document.body.classList.remove('restaurant-pos');p('pNewTab').hidden=false;p('pTabs').setAttribute('aria-label','Ventas abiertas');drawTabs();return}
  document.body.classList.toggle('restaurant-pos',enabled);p('pNewTab').hidden=true;p('pTabs').setAttribute('aria-label','Órdenes abiertas');
  if(enabled)select(nextView||view||'mesas');
 }
 function reconcile(){if(!on||!model)return;try{for(const s of OrdenFunds.read().sales){if(s.restaurantOrderId&&model.get(s.restaurantOrderId)&&!model.get(s.restaurantOrderId).sale)model.settle(s.restaurantOrderId,s,null)}}catch{}}
 function suspend(){saveNow();nav.hidden=editorNav.hidden=reviewNav.hidden=board.hidden=bar.hidden=true;dialog.close();document.body.classList.remove('restaurant-pos')}
 function navigate(v){
  // Route through the shell so title, history and mobile dock follow the selected board.
  try{if(typeof parent.OrdenShow==='function'){if(view==='orden')remember();if(v==='ordenes'){view='mesas';overlay.hidden=true;root.classList.remove('review')}parent.OrdenShow(v==='ordenes'?'restaurante-ordenes':v==='pedidos'?'restaurante-pedidos':'restaurante-mesas');return}}catch{}
  select(v)
 }
 function select(v){if(!on||!enabled)return;saveNow();view=v==='orden'&&activeOrder()?'orden':v==='pedidos'?'pedidos':'mesas';const editing=view==='orden';
  root.hidden=!editing;board.hidden=editing;nav.hidden=editing;editorNav.hidden=reviewNav.hidden=!editing;
  syncNav();
  if(editing){drawCart();actions()}else{overlay.hidden=true;root.classList.remove('review');drawBoard()}
 }
 // Keep the active section visible also while editing an order; both buttons remain actionable.
 function syncNav(){
  const current=view==='orden'?(activeOrder()?.kind==='table'?'mesas':'pedidos'):view;
  for(const n of [nav,editorNav,reviewNav])n.querySelectorAll('[data-rview]').forEach(b=>{const selected=b.dataset.rview===current;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected));b.title='Volver a '+b.textContent.toLowerCase()});
 }
 function siteSelect(){return '<label>Establecimiento<select id="rSite">'+[...p('establishment').options].map(o=>'<option value="'+esc(o.value)+'" '+(o.value===site?'selected':'')+'>'+esc(o.label)+'</option>').join('')+'</select></label>'}
 const time=o=>new Date(o.created).toLocaleTimeString('es-PE',{hour:'2-digit',minute:'2-digit',timeZone:'America/Lima'});
 function drawBoard(){
  if(!on||board.hidden)return;model.refresh();reconcile();
  if(view==='mesas'){
   const counts={free:0,open:0,occupied:0},cards=[];
   for(let n=1;n<=rooms[room];n++){let o=model.table(site,room,n),state=!o?'free':o.confirmed?'occupied':'open';counts[state]++;
    cards.push('<button type="button" class="rtable '+state+'" data-rtable="'+n+'"><span class="rtable-name">Mesa '+n+'</span><span class="rtable-status"><i></i>'+(!o?'Libre':o.confirmed?(model.kitchenStatus(o)==='ready'?'Listo para servir':model.kitchenStatus(o)==='preparing'?'Preparando':'En atención'):'Abierta')+'</span><strong>'+ (o?esc(o.draft.total):'')+'</strong><small>'+ (o?esc(o.waiter||'Sin mesero')+' · '+time(o):'')+'</small></button>')}
   board.innerHTML='<div class="rboard-top"><div class="rboard-main"><div class="rfilters">'+siteSelect()+'<label>Salón<select id="rRoom">'+Object.keys(rooms).map(n=>'<option '+(room===n?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label></div></div><div class="rlegend"><span><i class="free"></i>Libres '+counts.free+'</span><span><i class="open"></i>Abiertas '+counts.open+'</span><span><i class="occupied"></i>En atención '+counts.occupied+'</span></div></div><div class="rtable-grid">'+cards.join('')+'</div>';
  }else{
   const orders=model.list().filter(o=>o.kind!=='table'&&o.site===site&&o.status!=='cancelled').slice().reverse();
   const next={pending:'Preparar',preparing:'Marcar listo',ready:'Entregar',dispatch:'Entregar'};
   board.innerHTML='<div class="rboard-top"><div class="rboard-main"><div class="rfilters">'+siteSelect()+'</div></div><button type="button" class="rprimary" data-rnew="1">+ Crear pedido</button></div><div class="rkanban">'+Object.entries(stages).map(([k,title])=>{let a=orders.filter(o=>o.status===k);return '<section class="rcolumn '+k+'"><h3>'+title+' <span>'+a.length+'</span></h3><div class="rcolumn-body">'+(a.length?a.map(o=>'<article class="rorder-card"><button type="button" class="rorder-open" data-rorder="'+esc(o.id)+'"><strong>'+esc(label(o))+' <span>'+esc(o.draft.total)+'</span></strong><small>'+esc(type(o))+' · '+time(o)+'</small><small>'+esc(o.draft.fields.customer||'Cliente varios')+'</small>'+(o.address?'<small>'+esc(o.address)+'</small>':'')+'<span class="rpayment '+(o.sale?'paid':'')+'">'+(o.sale?'Cobrado · '+esc(o.sale.no):!o.confirmed?'Sin confirmar':model.changed(o)?'Cambios sin confirmar':'Por cobrar')+'</span></button>'+(next[k]&&model.ready(o)?'<button type="button" class="radvance" data-radvance="'+esc(o.id)+'">'+(k==='ready'&&o.kind==='delivery'?'Despachar':next[k])+' →</button>':'')+'</article>').join(''):'<div class="rnone">Sin pedidos</div>')+'</div></section>'}).join('')+'</div>';
  }
  board.querySelector('.rboard-main').prepend(nav);
 }
 function openDialog(kind,n){
  const tableMode=kind==='table';const sellers=[...p('seller').options];
  dialog.innerHTML='<form method="dialog" id="rForm"><header><strong>'+ (tableMode?'Abrir mesa '+n:'Crear pedido')+'</strong><button type="button" aria-label="Cerrar" id="rDialogClose">×</button></header><div class="rDialogBody">'+(tableMode?'<small>'+esc(site)+' · '+esc(room)+'</small><label>Mesero<select name="waiter">'+sellers.map(o=>'<option>'+esc(o.label)+'</option>').join('')+'</select></label>':'<label>Tipo de pedido<select name="kind" id="rKind"><option value="delivery">Delivery</option><option value="pickup">Para llevar</option></select></label><label>Teléfono<input name="phone" type="tel" autocomplete="off"></label><label id="rAddressLabel">Dirección<input name="address" required autocomplete="off"></label>')+'<label>Comentario<textarea name="note" rows="2"></textarea></label></div><footer><button type="button" id="rDialogCancel">Cancelar</button><button type="submit" class="rprimary">'+(tableMode?'Abrir mesa':'Crear pedido')+'</button></footer></form>';
  p('rDialogClose').onclick=p('rDialogCancel').onclick=()=>dialog.close();
  if(!tableMode)p('rKind').onchange=()=>{const visible=p('rKind').value==='delivery';p('rAddressLabel').hidden=!visible;p('rAddressLabel').querySelector('input').required=visible};
  p('rForm').onsubmit=e=>{e.preventDefault();const f=new FormData(e.currentTarget),state=emptyState();state.fields.establishment=site;if(tableMode){const seller=sellers.find(o=>o.label===f.get('waiter'));if(seller)state.fields.seller=seller.value}
   let o=model.create({kind:tableMode?'table':f.get('kind'),site,room:tableMode?room:'',table:tableMode?n:null,waiter:tableMode?f.get('waiter'):'',address:f.get('kind')==='delivery'?String(f.get('address')||''):'',phone:String(f.get('phone')||''),note:String(f.get('note')||'')},state);
   if(!o){toast('La mesa ya está abierta');drawBoard();dialog.close();return}message();dialog.close();open(o);toast(tableMode?'Mesa abierta. Agrega productos.':'Pedido creado. Agrega productos.')
  };
  dialog.showModal()
 }
 function open(o){
  if(o.status==='cancelled')return;
  remember();let t=tabs.find(t=>t.restaurantId===o.id);
  // Read-only paid order can be reviewed, but never charged a second time.
  let state={...structuredClone(o.draft),done:!!o.sale};
  if(!t){t=newTab(state);t.restaurantId=o.id;t.name=label(o)}else t.state={...state,attachments:t.state.attachments||[]};
  activeTab=t.id;restoreState(t.state);select('orden')
 }
 function openById(id){model?.refresh();const o=model?.get(id);if(!on||!enabled||!o||o.status==='cancelled')return false;open(o);return true}
 function newPedido(){if(!on||!enabled)return false;openDialog('delivery');return true}
 function locked(o){return !!o.sale||(o.kind!=='table'&&['dispatch','delivered'].includes(o.status))}
 function actions(){
  if(!bar||!enabled)return;
  const o=activeOrder();bar.hidden=!o;if(!o)return;syncNav();
  const differs=o.confirmed&&model.signature(capture())!==o.confirmed.signature;
  p('rOrderTitle').textContent=label(o)+(o.kind==='table'?' · '+o.room:' · '+type(o));
  p('rOrderMeta').textContent=[o.kind==='table'?o.waiter:o.address,o.phone,o.note].filter(Boolean).join(' · ')||o.site;
  p('rOrderStatus').textContent=o.sale?'Venta registrada':o.status==='dispatch'?'En reparto':o.status==='delivered'?(o.kind==='table'?'Servida':'Entregado'):differs?'Cambios sin confirmar':o.confirmed?(model.kitchenStatus(o)==='ready'?'Cocina: listo':model.kitchenStatus(o)==='preparing'?'En preparación':'Confirmada'):'Sin confirmar';
  p('rConfirm').hidden=locked(o);p('rConfirm').textContent=o.confirmed?(differs?'Confirmar cambios':'Orden confirmada'):'Confirmar orden';p('rConfirm').disabled=!items.length||!!o.confirmed&&!differs;
  p('rPrecount').disabled=!items.length||!o.confirmed||!!differs;p('rCancel').hidden=locked(o);p('rCancel').textContent=o.kind==='table'&&!items.length?'Desocupar mesa':'Cancelar orden';
  if(locked(o)){p('mobileRows').inert=true;p('pFields').inert=true;p('pTestLoad').disabled=true}
  if(!o.sale)p('pCharge').disabled=!items.length||!o.confirmed||!!differs;
  if(o.sale)p('pCharge').textContent='Nueva venta';
  if(!o.sale)p('pReview').textContent='Ver orden · '+money(grand);
 }
 function confirmOrder(){let o=activeOrder();if(!o||!model.confirm(o.id,capture()))return toast('Completa los productos de la orden');message();actions();toast('Orden enviada a cocina. Sin movimiento de caja.')}
 function precount(){
  const o=activeOrder();if(!o||!o.confirmed||model.signature(capture())!==o.confirmed.signature)return;
  const ticket=document.createElement('dialog');ticket.id='rTicket';ticket.innerHTML='<div class="rticket"><header><strong>Precuenta</strong><button type="button" aria-label="Cerrar">×</button></header><p>'+esc(label(o))+' · '+esc(type(o))+'</p><p>'+esc(val('customer'))+' · '+esc(o.site)+'</p><table><thead><tr><th>Cant.</th><th>Descripción</th><th>Importe</th></tr></thead><tbody>'+items.map(i=>'<tr><td>'+esc(String(i.qty))+'</td><td>'+esc(i.name)+'</td><td>'+money(calc(i).total)+'</td></tr>').join('')+'</tbody></table><h3>Total '+money(grand)+'</h3><small>Precuenta de referencia · No es comprobante de pago</small><footer><button type="button">Cerrar</button><button type="button" class="rprimary">Imprimir</button></footer></div>';
  document.body.append(ticket);ticket.querySelectorAll('button').forEach((b,i)=>b.onclick=i===2?()=>window.print():()=>ticket.close());ticket.onclose=()=>ticket.remove();ticket.showModal()
 }
 function cancelOrder(){const o=activeOrder();if(!o||!confirm('¿Cancelar '+label(o)+'? No se registrará ninguna venta.'))return;if(model.cancel(o.id)){message();finishTab(o);toast('Orden cancelada')}}
 function finishTab(o){let t=tab();if(!t?.restaurantId)return;clearTimeout(timer);tabs=tabs.filter(x=>x!==t);let next=tabs.find(x=>!x.restaurantId)||newTab(emptyState());activeTab=next.id;restoreState(next.state);navigate(o.kind==='table'?'mesas':'pedidos')}
 function canPay(){let o=activeOrder();if(!o)return !on;if(o.sale)return false;if(!o.confirmed||model.signature(capture())!==o.confirmed.signature){toast('Confirma la orden antes de cobrar');return false}return true}
 function context(){let o=activeOrder();return o&&!o.sale?o.id:null}
 function record(){let o=activeOrder();if(!o)return;clearTimeout(timer);try{const s=OrdenFunds.read().sales.find(x=>x.restaurantOrderId===o.id);if(s){model.settle(o.id,s);message()}}catch{toast('Venta registrada; vuelve a abrir el pedido para sincronizarlo')}}
 function blockedEdit(){const o=activeOrder();return on&&(!o||locked(o))}
 function closeCurrent(t){if(!t?.restaurantId)return false;if(t.id===activeTab)saveNow();return true}
 function returnBoard(t){const o=model?.get(t?.restaurantId);if(on&&o)navigate(o.kind==='table'?'mesas':'pedidos')}
 function afterSuccess(){const o=activeOrder();if(o?.sale){finishTab(o);return true}return false}
 return {mount,sync,suspend,select,openById,newPedido,saveNow,queueSave,actions,canPay,context,record,blockedEdit,closeCurrent,afterSuccess,activeOrder,returnBoard,isOn:()=>on};
}
module.exports={restaurantModel,restaurantController};
