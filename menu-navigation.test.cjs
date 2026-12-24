'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {appForRoute,normalizePins,APPS,MAX_PINS,defaultPins,MENU_KEY,PIN_KEY}=require('./menu-navigation.cjs');
assert.equal(appForRoute('venta'),'gestion');assert.equal(appForRoute('pos'),'pos');assert.equal(appForRoute('pos/documentos'),'pos');assert.equal(appForRoute('documentos'),'gestion');
assert.equal(appForRoute('restaurante-pedido-editar'),'restaurante');assert.equal(appForRoute('rrhh-nomina'),'personal');
assert.equal(appForRoute('almacenamiento'),'almacenamiento');assert.equal(appForRoute('analisis-ventas'),'gestion');
assert.deepEqual(normalizePins(['pos','pos','unknown','gestion','personal'],APPS,MAX_PINS),['gestion','pos','personal']);
assert.deepEqual(normalizePins([],APPS,MAX_PINS),['gestion']);
const html=fs.readFileSync('dist/index.html','utf8');
assert.ok(html.includes('Orden · Sistema integrado V72.65'));
assert.ok(html.includes('id="ordenAppRail" aria-label="Aplicaciones de Orden" hidden'));
for(const id of ['navScroll','personalNav','restaurantMenu','sideCollapse','sideToggle','navveil','ordenMobileDock'])assert.ok(html.includes('id="'+id+'"'),id);
const nav=html.slice(html.indexOf('id="navScroll"'),html.indexOf('<div class="navfixed">'));
for(const route of ['venta','documentos','nc','ingresos','pedidos','guias-crear','guias-lista','compras-crear','compras-lista','ordenes-crear','ordenes-lista','transferencias-crear','transferencias-lista','ajustes-crear','ajustes-lista','kardex','movimientos','cobranza','pagos','prestamos','bancos','clientes','proveedores','sunat-control','balance','flujo','descarga-masiva','config-apps'])assert.ok(nav.includes('data-view="'+route+'"'),route);
const line=html.split('\n').find(x=>x.startsWith('const views='));
const views=JSON.parse(line.slice(12,line.lastIndexOf('};')+1));
assert.ok(views['config-apps'].includes('<details id="ordenMenuPreference"'));
assert.ok(views['config-apps'].includes('name="ordenMenuVersion" value="v1"'));
assert.ok(views['config-apps'].includes('name="ordenMenuVersion" value="v2"'));
assert.ok(views['config-apps'].includes('name="ordenMenuVersion" value="v3"'));
const posMenu=html.slice(html.indexOf('id="ordenMenuPos"'),html.indexOf('id="ordenMenuStorage"'));
assert.deepEqual([...posMenu.matchAll(/data-menu-route="([^"]+)"/g)].map(m=>m[1]),['inicio','pos','pos/movimientos','pos/nc','pos/caja']);
assert.ok(posMenu.includes('>Movimientos de dinero</span>'));
assert.ok(!posMenu.includes('<details'));
assert.ok(!posMenu.includes('data-pos-stock'));
assert.equal(views['pos-movimientos'],undefined);
assert.ok(views.movimientos.includes('Nuevo ingreso'));
assert.ok(views.movimientos.includes("setFilter(g?'out':i?'in':'all')"));
assert.equal(APPS.find(a=>a.id==='pos').label,'Punto de venta');
assert.ok(html.includes('"pos":["Punto de venta","Punto de venta","V10"]'));
assert.ok(html.includes('body[data-orden-menu-app="pos"] #ordenMenuPos'));
const style=html.match(/<style id="ordenMenuNavigationV2">([\s\S]*?)<\/style>/)[1];
assert.match(style,/body\.orden-menu-v2\.navopen #ordenAppRail/);
assert.match(style,/body\.orden-menu-v2:not\(\.orden-pos-route\)\.navcollapsed:not\(\.navpeek\) \.worknav\{display:none\}/);
assert.match(style,/body\.kitchen-role #ordenAppRail/);
assert.match(style,/max-width:1100px/);
assert.match(style,/max-width:1366px.*pointer:coarse/);
assert.match(style,/prefers-reduced-motion:reduce/);
assert.match(style,/--orden-rail-width:72px;--orden-context-width:180px/);
assert.match(style,/--orden-rail-drawer:72px;--orden-drawer-width:184px/);
assert.match(style,/min-height:39px;padding:4px 5px;gap:6px;font-size:13px/);
assert.match(style,/--orden-rail-offset:calc\(8px \+ var\(--orden-rail-width\)\)/);
assert.match(style,/margin:8px 0 8px 8px;[^}]*border-radius:14px 0 0 14px/);
assert.match(style,/width:var\(--orden-context-width\);margin-left:0;[^}]*border-radius:0 14px 14px 0/);
assert.match(style,/navopen\.navcollapsed:not\(\.navpeek\) #nav details\[open\]>button:not\(\.navdirect\)\{display:flex!important\}/);
assert.equal(APPS.find(a=>a.id==='restaurante').label,'Restaurante');
assert.ok(html.includes('id="ordenAppRailFixed" role="group" aria-label="Accesos generales"'));
assert.equal([...html.matchAll(/id="navSupport"/g)].length,1);
assert.match(style,/#ordenAppRailFixed\{display:flex;flex-direction:column;[^}]*border-top/);
assert.ok(html.includes('id="ordenAppRailBrand" title="Orden"'));
for(const app of ['gestion','pos','restaurante','personal','almacenamiento'])assert.ok(style.includes('[data-menu-app="'+app+'"]{--app-accent:'));
assert.match(style,/\[aria-current=page\]\{color:var\(--app-accent,[^}]+box-shadow:none\}/);
assert.match(style,/\.personal-exit,\.restaurant-exit,\.personal-caption,\.restaurant-caption/);
assert.match(style,/--nav-accent:#b1b8c2!important/);
assert.match(style,/body\.orden-menu-v3\{--orden-rail-offset:var\(--orden-rail-width\)\}/);
assert.match(style,/body\.orden-menu-v3 #ordenAppRail:not\(\[hidden\]\),body\.orden-menu-v3 \.worknav,body\.orden-menu-v3\.navcollapsed \.worknav\{margin:0;border-radius:0\}/);
assert.match(style,/body\.orden-menu-v3:not\(\.orden-pos-route\)\.navcollapsed\.navpeek \.worknav\{inset:0 auto 0 0;margin:0;border-radius:0\}/);
assert.match(style,/body\.orden-menu-v3\.orden-menu-v2:not\(\.orden-pos-route\)\.navcollapsed\.navpeek \.worknav\{left:var\(--orden-rail-width\)\}/);




const start=html.indexOf('(function menuController(config)');
const end=html.indexOf('window.OrdenMenuNavigation.onRoute(currentRoute);</script>',start);
assert.ok(start>0&&end>start);
const src=html.slice(start,end);
new vm.Script(src);
for(const script of html.matchAll(/<script(?:\s[^>]*?)?>([\s\S]*?)<\/script>/gi))new vm.Script(script[1]);
for(const script of views['config-apps'].matchAll(/<script(?:\s[^>]*?)?>([\s\S]*?)<\/script>/gi))new vm.Script(script[1]);

// Simulate actual compiled controller and existing route handler, not a duplicate navigation model.
class Element{
 constructor(){this.hidden=true;this.children=[];this.parentNode=null;this.dataset={};this.attrs={};this.handlers={};this.textContent='';this.value='';this.style={};this.offsetWidth=300;this.offsetHeight=200;this.innerHTML='';this.classes=new Set();this.classList={contains:k=>this.classes.has(k),toggle:(k,force)=>{const on=force===undefined?!this.classes.has(k):force;on?this.classes.add(k):this.classes.delete(k);return on},remove:(...k)=>k.forEach(x=>this.classes.delete(x))};}
 setAttribute(k,v){this.attrs[k]=v} addEventListener(k,h){this.handlers[k]=h} contains(x){return x===this||this.children.some(c=>c.contains(x))} append(...items){for(const x of items){if(x.parentNode)x.parentNode.children=x.parentNode.children.filter(c=>c!==x);x.parentNode=this;this.children.push(x)}} prepend(x){this.append(x);this.children.unshift(this.children.pop())} insertBefore(x,b){this.append(x);this.children.pop();this.children.splice(this.children.indexOf(b),0,x)} focus(){} querySelector(){return null} getBoundingClientRect(){return {top:50,right:60}} emit(k,e={}){this.handlers[k]?.(e)}
}
const els=new Map(),get=id=>{if(!els.has(id))els.set(id,new Element());return els.get(id)};
const doc={body:get('body'),getElementById:get,querySelector:get,querySelectorAll:()=>[],addEventListener:()=>{}};
get('.worknav .navfoot').textContent='Menú V9 · Prototipo local';
const navFixed=get('#nav > .navfixed'),railFixed=get('ordenAppRailFixed');
const brand=get('.worknav .navbrand'),brandIcon=get('.worknav .navbrand i'),brandWord=get('.worknav .navword'),brandVersion=get('.worknav .navbrand small'),brandCollapse=get('sideCollapse'),railBrand=get('ordenAppRailBrand');
brandWord.textContent='orden';brandVersion.textContent='V72.65';brand.append(brandIcon,brandWord,brandVersion,brandCollapse);
const globalGroups=['Aplicaciones','Soporte','Mis pagos'].map(name=>{const g=new Element();g.dataset.group=name;navFixed.append(g);return g});
const catalogButton=new Element(),supportButton=new Element(),payButton=new Element();
catalogButton.dataset.view='marketplace';payButton.dataset.view='mis-pagos';
globalGroups[0].append(catalogButton);globalGroups[1].append(supportButton);globalGroups[2].append(payButton);
let supportCalls=0;supportButton.addEventListener('click',()=>supportCalls++);
const local=new Map(),enabled={pos:true,restaurante:false,personal:true,almacenamiento:false};
const window={OrdenPOS:{enabled:()=>enabled.pos},OrdenRestaurant:{enabled:()=>enabled.restaurante},OrdenHRTool:{enabled:()=>enabled.personal},OrdenStorage:{enabled:()=>enabled.almacenamiento},OrdenKitchen:{active:()=>false},addEventListener(){}};
const routeMeta=Object.fromEntries(['inicio','venta','documentos','pos','restaurante-pedidos','restaurante-mesas','restaurante-pedido-editar','rrhh-empleados','rrhh-nomina','almacenamiento','config-apps','marketplace','mis-pagos'].map(x=>[x,[]]));
const visits=[];
const ctx={document:doc,window,localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v)},currentRoute:'inicio',active:'a',routeMeta,MutationObserver:class{observe(){}},smallNav:{matches:false},hoverNav:{matches:false},close(){},syncNavCollapse(){},toggleNavPin(){doc.body.classes.delete('navcollapsed')},clearTimeout(){},setTimeout(){},peekTimer:0,peekBlocked:false,startPeek(){},stopPeek(){},innerWidth:1400,innerHeight:900,show:key=>{visits.push(key);ctx.currentRoute=key;window.OrdenMenuNavigation.onRoute(key)}};
vm.runInNewContext(src,ctx);
const api=window.OrdenMenuNavigation,rail=get('ordenAppRail'),railList=get('ordenAppRailList'),panel=get('ordenAppPanel'),more=get('ordenAppMore');
const click=(id,value,type='app')=>get(id).emit('click',{target:{closest:sel=>sel==='[data-menu-'+type+']'?{dataset:{[type==='app'?'menuApp':'menuPin']:value}}:null}});
assert.equal(api.version(),'v1');assert.equal(rail.hidden,true);assert.equal(get('.worknav .navfoot').textContent,'Menú V9 · Prototipo local');
api.setVersion('v2');assert.equal(local.get(MENU_KEY),'v2');assert.equal(rail.hidden,false);assert.equal(visits.length,0);assert.equal(get('.worknav .navfoot').textContent,'Menú V2 · Prototipo local');
assert.deepEqual(railFixed.children,globalGroups);assert.equal(navFixed.children.length,0);assert.deepEqual(railBrand.children,[brandIcon,brandVersion]);assert.equal(brandWord.textContent,'Gestión');assert.deepEqual(brand.children,[brandWord,brandCollapse]);
const railMarkup=railList.innerHTML;
api.setVersion('v3');assert.equal(local.get(MENU_KEY),'v3');assert.equal(api.version(),'v3');assert.equal(doc.body.dataset.ordenMenuVersion,'v3');assert.ok(doc.body.classes.has('orden-menu-v3'));assert.ok(doc.body.classes.has('orden-menu-v2'));assert.equal(rail.hidden,false);assert.equal(railList.innerHTML,railMarkup);assert.deepEqual(railFixed.children,globalGroups);assert.equal(visits.length,0);assert.equal(get('.worknav .navfoot').textContent,'Menú V3 · Prototipo local');
api.setVersion('v2');assert.equal(local.get(MENU_KEY),'v2');assert.ok(!doc.body.classes.has('orden-menu-v3'));assert.equal(get('.worknav .navfoot').textContent,'Menú V2 · Prototipo local');assert.equal(visits.length,0);
api.setVersion('v3'); 

railFixed.emit('click',{target:{closest:sel=>sel==='[data-view]'?catalogButton:null}});assert.equal(ctx.currentRoute,'marketplace');
supportButton.emit('click');assert.equal(supportCalls,1);
railFixed.emit('click',{target:{closest:sel=>sel==='[data-view]'?payButton:null}});assert.equal(ctx.currentRoute,'mis-pagos');
assert.ok(railList.innerHTML.includes('data-menu-app="pos"'));assert.ok(railList.innerHTML.includes('<span>Punto de venta</span>'));assert.ok(!railList.innerHTML.includes('data-menu-app="restaurante"'));
enabled.restaurante=true;api.refresh();assert.ok(railList.innerHTML.includes('data-menu-app="restaurante"'));
ctx.show('documentos');click('ordenAppRail','restaurante');assert.equal(ctx.currentRoute,'restaurante-pedidos');assert.equal(doc.body.dataset.ordenMenuApp,'restaurante');assert.equal(brandWord.textContent,'Restaurante');
ctx.show('restaurante-mesas');ctx.show('restaurante-pedido-editar');click('ordenAppRail','gestion');assert.equal(ctx.currentRoute,'documentos');
click('ordenAppRail','restaurante');assert.equal(ctx.currentRoute,'restaurante-mesas');
enabled.almacenamiento=true;api.refresh();more.emit('click');assert.equal(panel.hidden,false);assert.ok(get('ordenAppPanelList').innerHTML.includes('Almacenamiento'));
click('ordenAppPanel','almacenamiento','pin');assert.ok(JSON.parse(local.get(PIN_KEY)).includes('almacenamiento'));assert.ok(railList.innerHTML.includes('data-menu-app="almacenamiento"'));
click('ordenAppPanel','almacenamiento');assert.equal(ctx.currentRoute,'almacenamiento');assert.equal(panel.hidden,true);
api.setVersion('v1');assert.equal(rail.hidden,true);assert.ok(!doc.body.classes.has('orden-menu-v3'));assert.deepEqual(navFixed.children,globalGroups);assert.equal(railFixed.children.length,0);assert.deepEqual(brand.children,[brandIcon,brandWord,brandVersion,brandCollapse]);assert.equal(brandWord.textContent,'orden');assert.equal(railBrand.children.length,0);assert.equal(get('.worknav .navfoot').textContent,'Menú V9 · Prototipo local');assert.equal(ctx.currentRoute,'almacenamiento');
api.setVersion('v2');enabled.personal=enabled.pos=enabled.restaurante=enabled.almacenamiento=false;api.refresh();assert.equal(rail.hidden,true);assert.equal(api.version(),'v2');assert.deepEqual(navFixed.children,globalGroups);assert.deepEqual(brand.children,[brandIcon,brandWord,brandVersion,brandCollapse]);
api.setVersion('v3');assert.ok(doc.body.classes.has('orden-menu-v3'));assert.ok(!doc.body.classes.has('orden-menu-v2'));assert.equal(rail.hidden,true);assert.equal(get('.worknav .navfoot').textContent,'Menú V3 · Prototipo local');assert.deepEqual(navFixed.children,globalGroups);
api.setVersion('incorrecto');assert.equal(api.version(),'v1');assert.ok(!doc.body.classes.has('orden-menu-v3'));
console.log('Menú V1/V2/V3: preferencia reversible sin recargar, rutas existentes, grupos V1, selección, activación, accesos fijados, retorno por aplicación y breakpoints comprobados.');
