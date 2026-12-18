const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {restaurantModel}=require('./restaurant-pos.cjs');
const db=new Map(),store={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)};
const item=(id,name,qty)=>({id,sku:'SKU'+id,name,description:'',unit:'Unidad',qty,price:10});
const state=(...items)=>({fields:{customer:'Cliente varios',currency:'PEN',doctype:'boleta'},items,total:'S/ '+items.reduce((n,i)=>n+i.qty*10,0),payments:[],attachments:[]});
const p=restaurantModel(store,'1'),k=restaurantModel(store,'1'),other=restaurantModel(store,'2');
const t=p.create({kind:'table',site:'Principal',room:'Salón',table:1},state());assert.equal(p.summary(t).state,'pending');
assert.ok(p.confirm(t.id,state(item(1,'Plato',2),item(2,'Bebida',1))));
assert.equal(k.kitchenTickets().length,1);assert.equal(other.kitchenTickets().length,0);
assert.ok(k.kitchenAction(t.id,1,'item',0));assert.ok(k.kitchenAction(t.id,1,'item',0));
p.refresh();let s=p.summary(p.get(t.id));assert.equal(s.progress,67);assert.equal(s.kitchen,'preparing');assert.ok(s.startedAt);assert.equal(s.finishedAt,null);assert.ok(s.commands[0].items[0].startedAt&&s.commands[0].items[0].finishedAt);
assert.ok(p.save(t.id,state(item(1,'Plato',3),item(2,'Bebida',1))));assert.equal(k.kitchenTickets().length,1);assert.equal(k.kitchenTickets()[0].items[0].qty,2);
assert.ok(p.confirm(t.id,state(item(1,'Plato',3),item(2,'Bebida',1))));let tickets=k.kitchenTickets();assert.equal(tickets.length,2);assert.equal(tickets[0].items[0].done,true);assert.equal(tickets[1].items[0].qty,1);
assert.equal(p.serviceAdvance(t.id),false);
assert.ok(k.kitchenAction(t.id,1,'all'));assert.ok(k.kitchenAction(t.id,1,'finish'));assert.ok(k.kitchenAction(t.id,2,'startAll'));assert.ok(k.kitchenAction(t.id,2,'all'));assert.ok(k.kitchenAction(t.id,2,'finish'));
p.refresh();s=p.summary(p.get(t.id));assert.equal(s.kitchen,'ready');assert.equal(s.progress,100);assert.ok(s.finishedAt);assert.ok(p.serviceAdvance(t.id));assert.equal(p.summary(p.get(t.id)).state,'delivered');assert.ok(p.table('Principal','Salón',1));
assert.ok(p.confirm(t.id,state(item(1,'Plato',3),item(2,'Bebida',1),item(3,'Postre',1))));s=p.summary(p.get(t.id));assert.equal(s.kitchen,'preparing');assert.equal(s.commands.length,3);assert.equal(s.commands[2].items[0].name,'Postre');
assert.ok(p.confirm(t.id,state(item(1,'Plato',3),item(2,'Bebida',1))));s=p.summary(p.get(t.id));assert.equal(s.kitchen,'ready');assert.equal(s.commands[2].items[0].cancelledQty,1);assert.ok(!k.kitchenTickets().some(x=>x.revision===3));
assert.ok(p.serviceAdvance(t.id));assert.ok(p.settle(t.id,{id:'S1',no:'B001-1'}));assert.equal(p.summary(p.get(t.id)).state,'finalized');assert.equal(p.table('Principal','Salón',1),undefined);assert.equal(p.settle(t.id,{id:'S2'}),false);
assert.ok(p.summary(p.get(t.id)).history.some(x=>x.type==='adjusted'));assert.ok(p.summary(p.get(t.id)).history.some(x=>x.type==='finalized'));
const d=p.create({kind:'delivery',site:'Principal'},state());p.confirm(d.id,state(item(1,'Plato',1)));p.advance(d.id);p.advance(d.id);assert.ok(p.serviceAdvance(d.id));assert.equal(p.summary(p.get(d.id)).state,'dispatch');assert.equal(p.save(d.id,state(item(1,'Plato',2))),false);assert.ok(p.serviceAdvance(d.id));assert.equal(p.summary(p.get(d.id)).state,'delivered');assert.ok(p.settle(d.id,{id:'S2',no:'B1'}));assert.equal(p.summary(p.get(d.id)).state,'finalized');
const u=p.create({kind:'pickup',site:'Sucursal'},state());p.confirm(u.id,state(item(1,'Plato',1)));assert.ok(p.cancel(u.id));assert.equal(p.summary(p.get(u.id)).state,'cancelled');
const html=fs.readFileSync('dist/index.html','utf8'),views=JSON.parse(html.match(/const views=(.*?);\n/)[1]),orders=views['restaurante-pedidos'];new vm.Script(orders.match(/<script id="ordersInit">([\s\S]*?)<\/script>/)[1]);
for(const needle of ['Kanban','Historial','Preparación de cocina','Historial de actividad','Listado','@media(max-width:700px)','OrdenOpenRestaurantOrder','OrdenNewRestaurantPedido','OrdenOpenKitchenTab','Pago parcial','Preparar','Marcar listo','data-advance','Marcar servida','Buscar pedido'])assert.ok(orders.includes(needle),needle);
assert.ok(html.includes('data-view="restaurante-pedidos"'));assert.ok(!html.includes('data-view="restaurante-ordenes"'));assert.equal(views['restaurante-ordenes'],undefined);assert.ok(html.includes('"restaurante-pedidos":"restaurante/pedidos"'));assert.ok(html.includes("window.open(routeURL('restaurante-cocina'),'_blank','noopener')"));assert.ok(views.venta.includes('OrdenRestaurantOpenOrder=id=>enabled&&restaurant.openById(id)'));
console.log('Órdenes: comanda incremental, retiro, horas reales, progreso, historial, servicio y pago independientes, reapertura, entrega, cancelación, persistencia y ruta compartida.');

// Exercise compact filter controls against the real render logic, not another filter store.
const labels={period:{all:'Todos los periodos',today:'Hoy'},kind:{'':'Todos los tipos',delivery:'Delivery'},site:{'':'Todos los establecimientos',Principal:'Principal'},status:{'':'Todos los estados',ready:'Lista'}};
const nodes=new Map(),handlers={},media={matches:true,addEventListener:(name,fn)=>handlers['media:'+name]=fn};
function el(id){
 if(!nodes.has(id)){const attrs=new Map(),o={id,value:id==='period'?'all':'',hidden:false,open:false,dataset:{},append(node){node.parentId=id},prepend(node){node.parentId=id},insertBefore(node){node.parentId=id},classList:{toggle(){}},setAttribute:(k,v)=>attrs.set(k,v),getAttribute:k=>attrs.get(k),close(){this.open=false},showModal(){this.open=true}};Object.defineProperty(o,'selectedOptions',{get:()=>[{textContent:labels[id]?.[o.value]||o.value}]});nodes.set(id,o)}
 return nodes.get(id)
}
const context={document:{getElementById:el,querySelectorAll:()=>[],addEventListener:(name,fn)=>handlers[name]=fn},window:{addEventListener(){},matchMedia:()=>media},localStorage:store,parent:{OrdenMassCompany:()=>({id:1}),OrdenDemoStore:{get:()=>null}},setInterval(){},setTimeout(){},clearTimeout(){}};
vm.runInNewContext(orders.match(/<script id="ordersInit">([\s\S]*?)<\/script>/)[1],context);
assert.equal(el('filterControls').dataset.expanded,'false');assert.equal(el('filterCount').hidden,true);
assert.equal(el('scopes').parentId,'mobileScope');assert.equal(el('viewSwitch').parentId,'mobileView');assert.equal(el('cocina').parentId,'mobileFooter');
assert.equal(el('scopeSummary').textContent,'En curso');
handlers['media:change']({matches:false});assert.equal(el('scopes').parentId,'desktopLeft');assert.equal(el('viewSwitch').parentId,'desktopRight');assert.equal(el('cocina').parentId,'desktopRight');
handlers['media:change']({matches:true});assert.equal(el('scopes').parentId,'mobileScope');assert.equal(el('viewSwitch').parentId,'mobileView');assert.equal(el('cocina').parentId,'mobileFooter');
el('filterToggle').onclick();assert.equal(el('filterToggle').getAttribute('aria-expanded'),'true');assert.equal(el('filterControls').dataset.expanded,'true');
el('kind').value='delivery';el('kind').onchange();el('period').value='today';el('period').onchange();
assert.equal(el('filterCount').textContent,2);assert.equal(el('filterSummary').textContent,'Hoy · Delivery');assert.equal(el('filterCount').hidden,false);
el('optionsDone').onclick();assert.equal(el('filterControls').dataset.expanded,'false');assert.equal(el('kind').value,'delivery');assert.equal(el('filterCount').textContent,2);
el('search').value='Cliente';el('filterClear').onclick();assert.equal(el('filterSummary').hidden,true);assert.equal(el('filterCount').hidden,true);assert.equal(el('period').value,'all');assert.equal(el('kind').value,'');assert.equal(el('search').value,'Cliente');
el('search').value='Sin coincidencias para prueba';el('search').oninput();assert.ok(el('board').innerHTML.includes('board-empty-mobile'));assert.ok(el('board').innerHTML.includes('data-empty="true"'));
for(const needle of ['grid-template-columns:minmax(0,1fr) auto','aria-controls="filterControls"','data-expanded="true"','@media(max-width:360px)','@media(max-width:540px)','id="optionsDone"','id="mobileScope"','id="mobileView"','id="mobileFooter"','id="scopeSummary"'])assert.ok(orders.includes(needle),needle);
console.log('Pedidos responsive: filtros plegables con indicadores, restablecimiento sin perder búsqueda, estados vacíos, opciones plegadas y controles reutilizados tras cambio de ancho.');
