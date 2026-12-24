'use strict';

// Navegación alternativa: reutiliza el shell y las rutas reales, sin cambiar los datos.
const MENU_KEY='orden.ui.menu-version';
const PIN_KEY='orden.ui.menu-pins.v2';
const APPS=[
 {id:'gestion',name:'Gestión',label:'Gestión',entry:'inicio',icon:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'},
 {id:'pos',name:'Punto de venta',label:'POS',entry:'pos',icon:'M3 4h18v13H3zM8 21h8M12 17v4'},
 {id:'restaurante',name:'Restaurante',label:'Restaurante',entry:'restaurante-pedidos',icon:'M4 3v5a3 3 0 0 0 6 0V3M7 3v18M16 3h3v18M19 3c-3 0-5 3-5 6v3h5'},
 {id:'personal',name:'Personal',label:'Personal',entry:'rrhh-empleados',icon:'M15 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M18 15a4 4 0 0 1 3 4v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M17 3a4 4 0 0 1 0 8'},
 {id:'almacenamiento',name:'Almacenamiento',label:'Archivos',entry:'almacenamiento',icon:'M3 6h7l2 2h9v12H3z'}
];
const MAX_PINS=5;
const defaultPins=['gestion','pos','restaurante','personal'];
function appForRoute(route){
 const key=String(route||'');
 if(key==='pos'||key.startsWith('pos/'))return 'pos';
 if(key==='restaurante'||key.startsWith('restaurante-'))return 'restaurante';
 if(key==='personal'||key.startsWith('rrhh-'))return 'personal';
 if(key==='almacenamiento')return 'almacenamiento';
 return 'gestion';
}
function normalizePins(value,apps,max){
 const allowed=new Set(apps.map(a=>a.id));
 const ids=Array.isArray(value)?value:[];
 return ['gestion',...new Set(ids.filter(x=>x!=='gestion'&&allowed.has(x)))].slice(0,max);
}
function menuController(config){
 const {apps,menuKey,pinKey,maxPins,initialPins,appForRoute,normalizePins}=config;
 const doc=document,body=doc.body,rail=doc.getElementById('ordenAppRail'),list=doc.getElementById('ordenAppRailList'),more=doc.getElementById('ordenAppMore'),panel=doc.getElementById('ordenAppPanel'),panelList=doc.getElementById('ordenAppPanelList'),panelClose=doc.getElementById('ordenAppPanelClose'),search=doc.getElementById('ordenAppSearch'),status=doc.getElementById('ordenAppPinStatus');
 const navDoc=doc.querySelector('.worknav'),footer=doc.querySelector('.worknav .navfoot'),legacyFooter=footer?.textContent;
 const brand=doc.querySelector('.worknav .navbrand'),brandIcon=doc.querySelector('.worknav .navbrand i'),brandWord=doc.querySelector('.worknav .navword'),brandVersion=doc.querySelector('.worknav .navbrand small'),brandCollapse=doc.getElementById('sideCollapse'),railBrand=doc.getElementById('ordenAppRailBrand'),legacyWord=brandWord.textContent;
 const navFixed=doc.querySelector('#nav > .navfixed'),railFixed=doc.getElementById('ordenAppRailFixed');
 const globalGroups=Array.from(navFixed.children).filter(g=>['Aplicaciones','Soporte','Mis pagos'].includes(g.dataset.group));
 const normalizeVersion=value=>value==='v3'?'v3':value==='v2'?'v2':'v1';
 let version='v1',pins=initialPins.slice(),lastRoutes={},current='gestion',visible=[],signature='',isV2=false;
 try{version=normalizeVersion(localStorage.getItem(menuKey));pins=normalizePins(JSON.parse(localStorage.getItem(pinKey)||JSON.stringify(initialPins)),apps,maxPins)}catch{}
 const svg=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
 const appEnabled=id=>id==='gestion'||Boolean(({pos:window.OrdenPOS,restaurante:window.OrdenRestaurant,personal:window.OrdenHRTool,almacenamiento:window.OrdenStorage})[id]?.enabled());
 const safeRoute=(key,id)=>typeof key==='string'&&appForRoute(key)===id&&(Object.hasOwn(routeMeta,key)||window.OrdenPOSWorkspace?.valid(key))&&!['restaurante-pedido-editar','restaurante-cocina','rrhh-empleado-crear'].includes(key);
 const companyRoutes=()=>lastRoutes[String(active)]||(lastRoutes[String(active)]={});
 function closePanel(focus=false){
  panel.hidden=true;more.setAttribute('aria-expanded','false');
  if(focus&&!rail.hidden)more.focus();
 }
 function placePanel(){
  if(panel.hidden)return;
  const r=more.getBoundingClientRect(),w=panel.offsetWidth,h=panel.offsetHeight;
  panel.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right+6))+'px';
  panel.style.top=Math.max(8,Math.min(innerHeight-h-8,r.top))+'px';
 }
 function availablePins(){return pins.filter(id=>visible.some(a=>a.id===id))}
 function renderRail(){
  const shown=availablePins();
  if(!shown.includes(current)&&visible.some(a=>a.id===current))shown.push(current);
  list.innerHTML=shown.map(id=>{
   const a=visible.find(x=>x.id===id);
   return '<button type="button" class="orden-app-icon" data-menu-app="'+a.id+'" aria-label="'+a.name+'" title="'+a.name+'"'+(a.id===current?' aria-current="page"':'')+'>'+svg(a.icon)+'<span>'+a.label+'</span></button>';
  }).join('');
 }
 function renderPanel(){
  const q=search.value.trim().toLocaleLowerCase('es');
  const known=visible.filter(a=>!q||a.name.toLocaleLowerCase('es').includes(q)||a.label.toLocaleLowerCase('es').includes(q));
  panelList.innerHTML=known.map(a=>{
   const pinned=pins.includes(a.id);
   return '<div class="orden-app-row"><button type="button" class="orden-app-open" data-menu-app="'+a.id+'"'+(a.id===current?' aria-current="page"':'')+'>'+svg(a.icon)+'<span>'+a.name+'</span>'+(a.id===current?svg('m5 12 4 4L19 6'):'')+'</button>'+(a.id==='gestion'?'':'<button type="button" class="orden-app-pin" data-menu-pin="'+a.id+'" title="'+(pinned?'Desfijar':'Fijar')+' '+a.name+'" aria-label="'+(pinned?'Desfijar':'Fijar')+' '+a.name+'" aria-pressed="'+pinned+'">'+svg(pinned?'M16 3l5 5-5 1-3 6-4-4-6 3 3-6-1-5zM9 15l-5 5M3 3l18 18':'M16 3l5 5-5 1-3 6-4-4-6 3 3-6-1-5zM9 15l-5 5')+'</button>')+'</div>';
  }).join('')||'<p class="orden-app-empty">No hay aplicaciones que coincidan.</p>';
  status.textContent='';
  placePanel();
 }
 function syncBrand(){
  // Transfer the existing mark and build version, and keep the original collapse button.
  if(isV2){
   if(brandIcon.parentNode!==railBrand)railBrand.append(brandIcon,brandVersion);
   const name=apps.find(a=>a.id===current)?.name||'Gestión';
   if(brandWord.textContent!==name)brandWord.textContent=name;
  }else{
   if(brandIcon.parentNode!==brand){brand.prepend(brandIcon);brand.insertBefore(brandVersion,brandCollapse)}
   if(brandWord.textContent!==legacyWord)brandWord.textContent=legacyWord;
  }
 }
 function syncGlobalActions(){
  const host=isV2?railFixed:navFixed;
  // Relocate the real controls, preserving their listeners and the single support widget.
  for(const group of globalGroups)if(group.parentNode!==host)host.append(group);
 }
 function refresh(){
  visible=apps.filter(a=>appEnabled(a.id));
  isV2=version!=='v1'&&visible.length>1;
  current=window.OrdenPOSWorkspace?.active()?'pos':appForRoute(currentRoute);
  const blocked=window.OrdenKitchen?.active();
  doc.querySelectorAll('[data-pos-report]').forEach(b=>b.hidden=!window.OrdenSalesReport?.enabled());
  body.classList.toggle('orden-menu-v2',isV2);
  body.classList.toggle('orden-menu-v3',version==='v3');
  body.dataset.ordenMenuVersion=version;
  body.dataset.ordenMenuApp=current;
  if(footer){const label=version==='v1'?legacyFooter:'Menú '+version.toUpperCase()+' · Prototipo local';if(footer.textContent!==label)footer.textContent=label}
  rail.hidden=!isV2||Boolean(blocked);
  syncGlobalActions();syncBrand();
  const next=JSON.stringify([visible.map(a=>a.id),pins,current,isV2,!!blocked]);
  if(signature!==next){signature=next;if(isV2&&!blocked){renderRail();if(!panel.hidden)renderPanel()}else closePanel()}
  if(!isV2||blocked)closePanel();
  doc.querySelectorAll('[data-menu-route]').forEach(b=>{
   const on=b.dataset.menuRoute===(window.OrdenPOSWorkspace?.active()?window.OrdenPOSWorkspace.menuRoute():currentRoute);
   b.classList.toggle('on',on);b.setAttribute('aria-current',on?'page':'false');
  });
 }
 function onRoute(key){
  if(window.OrdenPOSWorkspace?.active())key=window.OrdenPOSWorkspace.menuRoute();
  const id=appForRoute(key);
  if(safeRoute(key,id))companyRoutes()[id]=key;
  if(id==='pos')doc.querySelectorAll('#ordenMenuPos details').forEach(g=>{g.open=Boolean(g.querySelector('[data-menu-route="'+key+'"]'))});
  closePanel();refresh();
 }
 function setVersion(value){
  version=normalizeVersion(value);
  try{localStorage.setItem(menuKey,version)}catch{}
  closePanel();refresh();syncNavCollapse();
  return version;
 }
 function setPin(id){
  if(id==='gestion'||!visible.some(a=>a.id===id))return;
  if(pins.includes(id))pins=pins.filter(x=>x!==id);
  else{
   // No reservar espacio para apps desactivadas a costa de accesos actuales.
   if(availablePins().length>=maxPins){status.textContent='Desfija una aplicación para añadir otra.';return}
   if(pins.length>=maxPins)pins=pins.filter(x=>appEnabled(x));
   pins=normalizePins([...pins,id],apps,maxPins);
  }
  try{localStorage.setItem(pinKey,JSON.stringify(pins))}catch{}
  refresh();if(!panel.hidden){panelList.querySelector('[data-menu-pin="'+id+'"]')?.focus()}
 }
 function selectApp(id){
  const a=visible.find(x=>x.id===id);
  if(!a||window.OrdenKitchen?.active())return;
  closePanel();
  if(id===current){
   if(smallNav.matches){body.classList.remove('navopen');return}
   if(body.classList.contains('navcollapsed'))toggleNavPin();
   return;
  }
  const saved=companyRoutes()[id],key=safeRoute(saved,id)?saved:a.entry;
  if(id!=='pos')window.OrdenPOSWorkspace?.exit();
  show(key);
 }
 function openPanel(){
  if(!isV2||rail.hidden)return;
  if(!panel.hidden){closePanel(true);return}
  close();clearTimeout(peekTimer);stopPeek();
  panel.hidden=false;search.value='';more.setAttribute('aria-expanded','true');renderPanel();
  // El teclado virtual no debe abrirse automáticamente al tocar «Más».
  if(hoverNav.matches)search.focus({preventScroll:true});
 }
 function menuClick(e){
  const b=e.target.closest('[data-menu-app]'),pin=e.target.closest('[data-menu-pin]');
  if(b){selectApp(b.dataset.menuApp);return}
  if(pin)setPin(pin.dataset.menuPin);
 }
 rail.addEventListener('click',menuClick);panel.addEventListener('click',menuClick);
 railFixed.addEventListener('click',e=>{
  const b=e.target.closest('[data-view]');
  if(isV2&&b&&railFixed.contains(b)){closePanel();show(b.dataset.view)}
 });
 more.addEventListener('click',openPanel);panelClose.addEventListener('click',()=>closePanel(true));
 search.addEventListener('input',renderPanel);
 doc.getElementById('ordenAppCatalog').addEventListener('click',()=>{closePanel();show('marketplace')});
 doc.querySelectorAll('[data-menu-route]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.menuRoute==='inicio')window.OrdenPOSWorkspace?.exit();show(b.dataset.menuRoute)}));
 doc.querySelectorAll('[data-pos-stock]').forEach(b=>b.addEventListener('click',()=>{show('pos');window.OrdenOpenStock?.()}));
 doc.addEventListener('pointerdown',e=>{if(!panel.hidden&&!panel.contains(e.target)&&!rail.contains(e.target))closePanel()});
 doc.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.stopImmediatePropagation();closePanel(true)}},true);
 window.addEventListener('resize',()=>{closePanel()});
 rail.addEventListener('pointerenter',e=>{
  if(e.pointerType!=='mouse'||smallNav.matches||!hoverNav.matches||!body.classList.contains('navcollapsed')||peekBlocked||!panel.hidden)return;
  clearTimeout(peekTimer);peekTimer=setTimeout(startPeek,140);
 });
 rail.addEventListener('pointerleave',e=>{
  if(smallNav.matches||!panel.hidden||navDoc.contains(e.relatedTarget))return;
  peekBlocked=false;clearTimeout(peekTimer);peekTimer=setTimeout(stopPeek,110);
 });
 new MutationObserver(()=>{if(smallNav.matches&&!body.classList.contains('navopen'))closePanel()}).observe(body,{attributes:true,attributeFilter:['class']});
 for(const target of ['posNav','restaurantNav','storageNav','salesReportNav']){const node=doc.getElementById(target);if(node)new MutationObserver(refresh).observe(node,{attributes:true,attributeFilter:['hidden']})}
 const hr=doc.querySelector('#navScroll [data-group="Personal"]');if(hr)new MutationObserver(refresh).observe(hr,{attributes:true,attributeFilter:['hidden']});
 new MutationObserver(refresh).observe(doc.getElementById('headerName'),{childList:true,subtree:true,characterData:true});
 window.addEventListener('storage',e=>{
  if(e.key===menuKey){version=normalizeVersion(e.newValue);refresh()}
  if(e.key===pinKey){try{pins=normalizePins(JSON.parse(e.newValue||JSON.stringify(initialPins)),apps,maxPins)}catch{}refresh()}
 });
 window.OrdenMenuNavigation={version:()=>version,setVersion,onRoute,refresh};
 refresh();
}

const css=`
/* V2 is fully opt-in. Keep the original menu and its native groups intact. */
#ordenAppRail,#ordenAppPanel,#ordenMenuPos,#ordenMenuStorage{display:none}
body.orden-menu-v2{--orden-rail-width:72px;--orden-context-width:180px;--orden-rail-offset:calc(8px + var(--orden-rail-width));--orden-rail-drawer:72px;--orden-drawer-width:184px;--orden-menu-surface:#131416;--orden-rail-surface:#18191c}
body.orden-menu-v2 #ordenAppRail:not([hidden]){display:flex;flex:0 0 var(--orden-rail-width);width:var(--orden-rail-width);min-height:0;flex-direction:column;gap:4px;margin:8px 0 8px 8px;padding:8px 4px;background:var(--orden-rail-surface);color:#d8dde4;border-right:1px solid #2b2d31;border-radius:14px 0 0 14px;z-index:41}
#ordenAppRailBrand{display:flex;flex:none;align-items:center;justify-content:center;flex-direction:column;gap:4px;min-height:45px;padding:3px 0 6px;border-bottom:1px solid #303239;margin:0 2px 3px}
#ordenAppRailBrand i{display:block;width:24px;height:24px;flex:none;border:4px solid #7fa0ff;border-right-color:#78e2b5;border-radius:50%;transform:rotate(-30deg)}
#ordenAppRailBrand small{font-size:9px;font-weight:500;line-height:1.1;color:#9299a4;white-space:nowrap}
#ordenAppRailList{min-height:0;display:flex;flex:1 1 auto;flex-direction:column;gap:3px;overflow:auto;overscroll-behavior:contain;scrollbar-width:none}
#ordenAppRail :is(.orden-app-icon,#ordenAppRailFixed .navdirect){position:relative;flex:none;width:100%;min-width:0;min-height:50px;border:1px solid transparent;border-radius:8px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:4px;padding:5px 0;color:#c9cdd4;transition:background .16s,color .16s;transform:none;box-shadow:none}
#ordenAppRail :is(.orden-app-icon,#ordenAppRailFixed .navdirect) svg{width:20px;height:20px;flex:none}
#ordenAppRail .orden-app-icon span,#ordenAppRailFixed .navlabel{font-size:9.5px;line-height:1.15;font-weight:550;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;width:auto;flex:none}
#ordenAppRailFixed .navico{width:20px;height:20px;display:grid;place-items:center;flex:none;color:inherit;background:none}
#ordenAppRailFixed .navgroup{margin:0}
#ordenAppRailFixed{display:flex;flex-direction:column;gap:2px;border-top:1px solid #303239;padding-top:5px;flex:none}
#ordenAppRailBottom{display:flex;flex-direction:column;gap:5px;flex:none;margin-top:auto}
body.orden-menu-v2 #nav .navfixed:not(:has(> *)){display:none}
#ordenAppRail :is(.orden-app-icon,#ordenAppRailFixed .navdirect):is(:hover,[aria-expanded=true]){color:#fff;background:#25282e}
/* Color belongs to app icons, not to every module in the contextual menu. */
#ordenAppRail [data-menu-app="gestion"]{--app-accent:#a6c1ff;--app-fill:#27354b;--app-edge:#3c4e6c}
#ordenAppRail [data-menu-app="pos"]{--app-accent:#86d8bb;--app-fill:#253a35;--app-edge:#3a514a}
#ordenAppRail [data-menu-app="restaurante"]{--app-accent:#f1c38c;--app-fill:#3a3127;--app-edge:#554633}
#ordenAppRail [data-menu-app="personal"]{--app-accent:#c3b1f5;--app-fill:#352e43;--app-edge:#514564}
#ordenAppRail [data-menu-app="almacenamiento"]{--app-accent:#b7c5d4;--app-fill:#30353c;--app-edge:#434b56}
#ordenAppRail [data-menu-app] svg{color:var(--app-accent,#b7c5d4)}
#ordenAppRail :is(.orden-app-icon,#ordenAppRailFixed .navdirect)[aria-current=page]{color:var(--app-accent,#e1e5ea);background:var(--app-fill,#2b2e34);border-color:var(--app-edge,#3a3e46);box-shadow:none}
#ordenAppRail :is(.orden-app-icon,#ordenAppRailFixed .navdirect):is(:hover,[aria-expanded=true]){box-shadow:none}
#ordenAppRail :is(.orden-app-icon,#ordenAppRailFixed .navdirect):focus-visible{outline:2px solid #92adf7;outline-offset:-2px}
#ordenAppMore{flex:none}
body.orden-menu-v2 #ordenAppPanel:not([hidden]){display:flex;position:fixed;flex-direction:column;gap:10px;width:min(320px,calc(100vw - 20px));max-height:calc(100dvh - 16px);padding:12px;background:#fff;color:#252b33;border:1px solid #e1e5ea;border-radius:12px;box-shadow:0 10px 32px #10182726;z-index:105;overflow:auto}
.orden-app-panel-title{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:15px}
.orden-app-panel-title button{border-radius:7px;padding:7px;display:grid;place-items:center}
.orden-app-panel-title button:hover{background:#eef1f5}
#ordenAppSearch{height:38px;width:100%;border:1px solid #e1e5ea;border-radius:8px;padding:7px 10px;color:#252b33;background:white}
#ordenAppPanelList{display:grid;gap:3px;min-height:0;overflow:auto}
.orden-app-row{display:flex;align-items:center;gap:3px;min-width:0}
.orden-app-open{display:flex;align-items:center;gap:10px;flex:1;min-width:0;text-align:left;padding:9px 8px;border-radius:7px;min-height:44px}
.orden-app-open span{flex:1;min-width:0;overflow-wrap:anywhere}
.orden-app-open:is(:hover,[aria-current=page]){background:#edf2fa;color:#225b9d}
.orden-app-pin{width:40px;height:40px;flex:none;display:grid;place-items:center;border-radius:7px;color:#8b95a3}
.orden-app-pin[aria-pressed=true]{color:#225b9d;background:#edf2fa}
.orden-app-pin:hover{background:#e7ecf3}
#ordenAppCatalog{border-top:1px solid #e9edf1;padding:10px 5px 2px;font-weight:600;text-align:left;color:#225b9d}
#ordenAppPinStatus:not(:empty),.orden-app-empty{font-size:12px;color:#6b7280;margin:0}
body.orden-menu-v2 #navScroll :is(#posNav,#restaurantNav,#storageNav,[data-group="Personal"]){display:none!important}
body[data-orden-menu-app="pos"] #ordenMenuPos,body.orden-menu-v2[data-orden-menu-app="almacenamiento"] #ordenMenuStorage{display:block}
body[data-orden-menu-app="pos"] #navScroll,body.orden-menu-v2[data-orden-menu-app="almacenamiento"] #navScroll{display:none!important}
#ordenMenuPos .navgroup,body.orden-menu-v2 #ordenMenuStorage .navgroup{margin:3px 0}
#ordenMenuPos .navgroup>button:not(.navdirect){min-height:40px}
#ordenMenuPos .navgroup>button:not(.navdirect).on{color:#e5f3eb}
#ordenMenuPos .navgroup .navdirect.on{--nav-accent:#84c4a6}
#ordenMenuPos [data-pos-report][hidden]{display:none!important}
body:not(.orden-menu-v2)[data-orden-menu-app="pos"] #ordenMenuPos .navgroup :is(summary,.navdirect){min-height:44px}
#ordenMenuPos .navgroup>summary .navchev{margin-left:auto}

/* Two adjacent surfaces form a single sidebar. No exterior gap or double rounding. */
body.orden-menu-v2 .worknav{width:var(--orden-context-width);margin-left:0;padding:9px 6px;background:var(--orden-menu-surface);border-radius:0 14px 14px 0}
body.orden-menu-v2 .worknav .navbrand{gap:6px;padding:5px 5px 9px;min-height:45px;justify-content:space-between;border-bottom:1px solid #2b2d31;margin-bottom:7px}
body.orden-menu-v2 .worknav .navword{font-size:14px;font-weight:650;letter-spacing:0;line-height:1.3;flex:1;min-width:0;color:#ebedf0;overflow-wrap:normal}
body.orden-menu-v2 .worknav :is(.personal-exit,.restaurant-exit,.personal-caption,.restaurant-caption),body.orden-menu-v2 :is(#ordenMenuPos,#ordenMenuStorage)>.navgroup:has(>[data-menu-route="inicio"]){display:none!important}
body.orden-menu-v2 .worknav .navcollapse{width:23px;height:28px}
body.orden-menu-v2 #nav .navscroll{padding-inline:1px}
body.orden-menu-v2 #nav .navgroup{margin-bottom:2px;--nav-accent:#b1b8c2!important}
body.orden-menu-v2 #nav .navgroup :is(summary,.navdirect){min-height:39px;padding:4px 5px;gap:6px;font-size:13px;border-radius:7px}
body.orden-menu-v2 #nav .navlabel{white-space:normal;overflow-wrap:normal;line-height:1.2}
body.orden-menu-v2 #nav .navico{width:24px;height:24px;border-radius:6px}
body.orden-menu-v2 #nav .navico svg{width:17px;height:17px}
body.orden-menu-v2 #nav .navgroup .navico{color:#adb3bc}
body.orden-menu-v2 #nav .navgroup.is-active :is(summary,.navdirect),body.orden-menu-v2 #nav .navgroup .navdirect.on{color:#edf0f3;background:linear-gradient(105deg,#303339,#282b30);border-color:#3a3d43;box-shadow:none}
body.orden-menu-v2 #nav .navgroup.is-active .navico,body.orden-menu-v2 #nav .navgroup .navdirect.on .navico{background:#393d43;color:#e3e6ea}
body.orden-menu-v2 #nav .navgroup.is-active .navchev{color:#a8afb9}
body.orden-menu-v2 #nav .navgroup>button:not(.navdirect).on{color:#e1e5e9;background:#292c31;box-shadow:none}
body.orden-menu-v2 #nav .navgroup>button:not(.navdirect).on:before{background:#888f99;width:1px}
body.orden-menu-v2 #nav .navgroup button.on small{color:#a8afb9}
body.orden-menu-v2 #nav .navgroup>button:not(.navdirect){margin-left:10px;width:calc(100% - 10px);padding:6px 4px 6px 9px;min-height:30px;gap:4px;font-size:12px;line-height:1.25}
body.orden-menu-v2 #nav .navgroup>button:not(.navdirect) small{flex:none;font-size:9px}
body.orden-menu-v2 #nav .navfixed{padding:5px 1px 1px;gap:1px}
body.orden-menu-v2 #nav .navfixed .navgroup{margin:0}
body.orden-menu-v2 .worknav .navfoot{padding:6px 4px 1px;font-size:9px}
@media (min-width:1101px) and (pointer:fine),(min-width:1101px) and (pointer:none),(min-width:1367px){
 body.orden-menu-v2:not(.orden-pos-route).navcollapsed:not(.navpeek) .worknav{display:none}
 body.orden-menu-v2:not(.orden-pos-route).navcollapsed:not(.navpeek) #ordenAppRail:not([hidden]){border-radius:14px;border-right:0}
 body.orden-menu-v2:not(.orden-pos-route).navcollapsed.navpeek .worknav{left:var(--orden-rail-offset);width:var(--orden-context-width);margin:0;padding:9px 6px;border-radius:0 14px 14px 0;box-shadow:9px 4px 25px #0f172a2b}
 body.orden-menu-v2:not(.orden-pos-route).navcollapsed.navpeek .workmain{margin-left:0}
}
@media (max-width:1100px),(max-width:1366px) and (pointer:coarse){
 body.orden-menu-v2 #ordenAppRail:not([hidden]){display:none;position:fixed;inset:0 auto 0 0;margin:0;z-index:71;border-radius:0;width:var(--orden-rail-drawer);padding:9px 3px}
 body.orden-menu-v2.navopen #ordenAppRail:not([hidden]){display:flex}
 body.orden-menu-v2 .worknav,body.orden-menu-v2.navcollapsed .worknav{left:var(--orden-rail-drawer);width:min(var(--orden-drawer-width),calc(100vw - var(--orden-rail-drawer) - 12px));margin:0;padding:10px 6px;border-radius:0 14px 14px 0}
 body.orden-menu-v2 #nav .navgroup :is(summary,.navdirect),body.orden-menu-v2 #nav .navgroup>button:not(.navdirect){min-height:44px}
 body.orden-menu-v2 #ordenAppRail :is(.orden-app-icon,#ordenAppRailFixed .navdirect){min-height:52px}
 /* A desktop-collapsed preference must not compress the open touch drawer. */
 body.orden-menu-v2.navopen.navcollapsed:not(.navpeek) .worknav .navbrand{justify-content:space-between}
 body.orden-menu-v2.navopen.navcollapsed:not(.navpeek) .worknav :is(.navbrand i,.navword,.navbrand small){display:block}
 body.orden-menu-v2.navopen.navcollapsed:not(.navpeek) .worknav .navcollapse svg{transform:none}
 body.orden-menu-v2.navopen.navcollapsed:not(.navpeek) #nav .navgroup :is(summary,.navdirect){flex-direction:row;justify-content:flex-start;gap:6px;text-align:left}
 body.orden-menu-v2.navopen.navcollapsed:not(.navpeek) #nav .navlabel{flex:1;font-size:12.5px;max-width:none;width:auto}
 body.orden-menu-v2.navopen.navcollapsed:not(.navpeek) #nav .navchev{display:block!important}
 body.orden-menu-v2.navopen.navcollapsed:not(.navpeek) #nav details[open]>button:not(.navdirect){display:flex!important}
}
html body.orden-menu-v2.orden-pos-route #ordenAppRail:not([hidden]){display:none;position:fixed;inset:0 auto 0 0;margin:0;z-index:71;border-radius:0;width:var(--orden-rail-drawer);padding:9px 3px}
html body.orden-menu-v2.orden-pos-route.navopen #ordenAppRail:not([hidden]){display:flex}
html body.orden-menu-v2.orden-pos-route .worknav{left:var(--orden-rail-drawer);width:min(var(--orden-drawer-width),calc(100vw - var(--orden-rail-drawer) - 12px));margin:0;padding:10px 6px;border-radius:0 14px 14px 0}
html body.orden-menu-v2.orden-pos-route #nav .navgroup :is(summary,.navdirect),html body.orden-menu-v2.orden-pos-route #nav .navgroup>button:not(.navdirect){min-height:44px}
@media(max-height:380px){
 body.orden-menu-v2 #ordenAppRail:not([hidden]){overflow-y:auto;scrollbar-width:none;overscroll-behavior:contain}
 #ordenAppRailList{flex:none;overflow:visible}
 #ordenAppRailBottom{margin-top:0}
}
/* V3 is the same navigation with a full-height, flush-to-viewport surface. */
body.orden-menu-v3{--orden-rail-offset:var(--orden-rail-width)}
body.orden-menu-v3 #ordenAppRail:not([hidden]),body.orden-menu-v3 .worknav,body.orden-menu-v3.navcollapsed .worknav{margin:0;border-radius:0}
@media (min-width:1101px) and (pointer:fine),(min-width:1101px) and (pointer:none),(min-width:1367px){
 body.orden-menu-v3:not(.orden-pos-route).navcollapsed.navpeek .worknav{inset:0 auto 0 0;margin:0;border-radius:0}
 body.orden-menu-v3.orden-menu-v2:not(.orden-pos-route).navcollapsed.navpeek .worknav{left:var(--orden-rail-width)}
 body.orden-menu-v3.orden-menu-v2:not(.orden-pos-route).navcollapsed:not(.navpeek) #ordenAppRail:not([hidden]){margin:0;border-radius:0}
}
html body.orden-menu-v3.orden-pos-route .worknav,html body.orden-menu-v3.orden-menu-v2.orden-pos-route .worknav{margin:0;border-radius:0}
body.kitchen-role #ordenAppRail,body.kitchen-role #ordenAppPanel{display:none!important}
@media(prefers-reduced-motion:reduce){#ordenAppRail :is(.orden-app-icon,#ordenAppRailFixed .navdirect){transition:none}}
`;

const prefPanel=`<details id="ordenMenuPreference" class="panel" style="margin-top:12px"><summary style="cursor:pointer;font-weight:600;font-size:14px;padding:2px 0">Preferencias de interfaz</summary><div style="display:grid;gap:10px;margin-top:14px"><h3>Versión del menú</h3><p>Elige la navegación para este navegador. Puedes volver al menú actual en cualquier momento.</p><label style="display:flex;align-items:center;gap:12px;border:1px solid #e4e8ed;border-radius:9px;padding:12px;cursor:pointer"><input type="radio" name="ordenMenuVersion" value="v1"><div><b>Menú V1</b><p>Menú actual, en una sola barra lateral.</p></div></label><label style="display:flex;align-items:center;gap:12px;border:1px solid #e4e8ed;border-radius:9px;padding:12px;cursor:pointer"><input type="radio" name="ordenMenuVersion" value="v2"><div><b>Menú V2</b><p>Barra de aplicaciones y menú contextual, con los mismos módulos y controles.</p></div></label><label style="display:flex;align-items:center;gap:12px;border:1px solid #e4e8ed;border-radius:9px;padding:12px;cursor:pointer"><input type="radio" name="ordenMenuVersion" value="v3"><div><b>Menú V3</b><p>Mismo menú V2, pegado a los bordes de la ventana.</p></div></label></div></details>`;
function patchMenuNavigation(s){
 const swap=(a,b)=>{if(!s.includes(a))throw Error('Menú V2: falta '+a.slice(0,90));s=s.replace(a,()=>b)};
 const rail='<aside id="ordenAppRail" aria-label="Aplicaciones de Orden" hidden><div id="ordenAppRailBrand" title="Orden" aria-label="Orden"></div><div id="ordenAppRailList"></div><div id="ordenAppRailBottom"><button type="button" id="ordenAppMore" class="orden-app-icon" aria-label="Más aplicaciones" aria-controls="ordenAppPanel" aria-expanded="false"><svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="3" width="6" height="6" rx="1"/><rect x="12" y="3" width="6" height="6" rx="1"/><rect x="3" y="12" width="6" height="6" rx="1"/><rect x="12" y="12" width="6" height="6" rx="1"/></svg><span>Más</span></button><div id="ordenAppRailFixed" role="group" aria-label="Accesos generales"></div></div></aside><section id="ordenAppPanel" aria-label="Aplicaciones activas" hidden><div class="orden-app-panel-title"><strong>Aplicaciones activas</strong><button type="button" id="ordenAppPanelClose" aria-label="Cerrar aplicaciones"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div><input type="search" id="ordenAppSearch" placeholder="Buscar aplicación" aria-label="Buscar aplicación"><div id="ordenAppPanelList"></div><p id="ordenAppPinStatus" role="status" aria-live="polite"></p><button type="button" id="ordenAppCatalog">Administrar aplicaciones</button></section>';
 swap('<aside class="worknav">',rail+'<aside class="worknav">');
 const routeButton=(route,name,d)=>'<div class="navgroup"><button type="button" class="navdirect" data-menu-route="'+route+'" title="'+name+'"><span class="navico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg></span><span class="navlabel">'+name+'</span></button></div>';
 const back=routeButton('inicio','Volver','M19 12H5m7-7-7 7 7 7');
 const sub=(route,name,extra='')=>'<button type="button" data-menu-route="pos/'+route+'" title="'+name+'" '+extra+'><span class="navsublabel">'+name+'</span></button>';
 const group=(name,d,children)=>'<details class="navgroup"><summary><span class="navico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg></span><span class="navlabel">'+name+'</span><svg class="navchev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>'+children+'</details>';
 const pos='<div class="navscroll" id="ordenMenuPos">'+back
  +routeButton('pos','Vender',APPS[1].icon)
  +routeButton('pos/movimientos','Movimientos','M7 7h14m-4-4 4 4-4 4M17 17H3m4-4-4 4 4 4')
  +routeButton('pos/cobranza','Cobros','M3 6h18v12H3zM8 12h8M12 9v6')
  +routeButton('pos/nc','Devoluciones','M9 14l-5-5 5-5M4 9h11a5 5 0 0 1 0 10h-3')
  +group('Caja','M3 5h18v14H3zM3 9h18',sub('caja','Caja actual')+sub('caja-historial','Historial de cajas'))
  +routeButton('pos/clientes','Clientes','M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8M20 21v-2a4 4 0 0 0-3-4')
  +group('Inventario','M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10','<button type="button" data-pos-stock title="Consultar productos y stock"><span class="navsublabel">Consultar productos</span></button>'+sub('transferencias-lista','Transferencias')+sub('ajustes-lista','Ajustes de stock')+sub('kardex','Kardex'))
  +group('Reportes','M3 3v18h18M7 16v-5M12 16V7M17 16v-8',sub('reporte-ventas','Ventas del turno')+sub('analisis-ventas','Análisis de ventas','data-pos-report hidden'))
  +'</div>';
 const storage='<div class="navscroll" id="ordenMenuStorage">'+back+routeButton('almacenamiento','Almacenamiento',APPS[4].icon)+routeButton('descarga-masiva','Descarga masiva','M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5')+'</div>';
 swap('<div class="navscroll" id="navScroll">',pos+storage+'<div class="navscroll" id="navScroll">');
 // Last stylesheet: scoped overrides must win over the legacy tablet/desktop and POS drawer selectors.
 const end=s.lastIndexOf('</body>');if(end<0)throw Error('Menú V2: documento incompleto');
 s=s.slice(0,end)+'<style id="ordenMenuNavigationV2">'+css+'</style>'+s.slice(end);
 const settingsScript='<script>(function(){const inputs=document.querySelectorAll(\'input[name="ordenMenuVersion"]\');function sync(){for(const b of inputs)b.checked=b.value===parent.OrdenMenuNavigation.version()}for(const b of inputs)b.addEventListener("change",()=>{if(b.checked){parent.OrdenMenuNavigation.setVersion(b.value);sync()}});window.addEventListener("pageshow",sync);window.addEventListener("focus",sync);sync()})();</script>';
 const line=s.split('\n').find(x=>x.startsWith('const views='));
 if(!line)throw Error('Menú V2: vistas ausentes');
 const views=JSON.parse(line.slice(12,line.lastIndexOf('};')+1));
 const page=views['config-apps'];
 if(!page.includes('</main>'))throw Error('Menú V2: configuración ausente');
 views['config-apps']=page.replace('</main>',prefPanel+'</main>').replace('</body>',settingsScript+'</body>');
 // Placeholder requested only for the POS; leave the Gestión movement frame unchanged.
 views['pos-movimientos']='<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Movimientos · POS</title><style>html,body{margin:0;width:100%;height:100%;background:#fff}</style></head><body></body></html>';
 s=s.replace(line,()=> 'const views='+JSON.stringify(views).replace(/</g,'\\u003c')+';');
 const init='('+menuController.toString()+')({apps:'+JSON.stringify(APPS)+',menuKey:'+JSON.stringify(MENU_KEY)+',pinKey:'+JSON.stringify(PIN_KEY)+',maxPins:'+MAX_PINS+',initialPins:'+JSON.stringify(defaultPins)+',appForRoute:('+appForRoute.toString()+'),normalizePins:('+normalizePins.toString()+')});';
 // POS aliases keep the shared canonical routes and iframe state, including callbacks comparing currentRoute.
 const posTargets={documentos:'documentos',cobranza:'cobranza',nc:'nc',ingresos:'ingresos',egresos:'movimientos',movimientos:'pos-movimientos','movimientos-registro':'movimientos',caja:'caja','caja-historial':'caja',clientes:'clientes','transferencias-lista':'transferencias-lista','transferencias-crear':'transferencias-crear','ajustes-lista':'ajustes-lista','ajustes-crear':'ajustes-crear',kardex:'kardex','reporte-ventas':'caja','analisis-ventas':'analisis-ventas','guias-crear':'guias-crear','guias-lista':'guias-lista'};
 const workspace=`const posTargets=${JSON.stringify(posTargets)};let posWorkspace=false,posSection='';
 function posValid(key){return key==='pos'||(typeof key==='string'&&key.startsWith('pos/')&&Object.hasOwn(posTargets,key.slice(4)))}
 function posMenuRoute(){if(!posWorkspace||!posSection)return 'pos';let section=posSection;if(section==='transferencias-crear')section='transferencias-lista';if(section==='ajustes-crear')section='ajustes-lista';if(['ingresos','egresos','movimientos-registro'].includes(section))section='movimientos';if(section==='guias-crear'||section==='guias-lista')section='documentos';return 'pos/'+section}
 function posExit(){posWorkspace=false;posSection=''}
 function posResolve(key){
  if(key==='pos-movimientos')key='pos/movimientos';
  if(key==='pos'){posWorkspace=true;posSection='';return key}
  if(posValid(key)){posWorkspace=true;posSection=key.slice(4);return posTargets[posSection]}
  if(restoringRoute||!posWorkspace||!Object.hasOwn(posTargets,key)){posExit();return key}
  if(posTargets[posSection]!==key)posSection=key==='movimientos'?'movimientos-registro':key;
  return key
 }
 function posCashStatus(){const f=frames.caja;if(f?.dataset.ready!=='1')return 'Caja demo · Consultar';try{const w=f.contentDocument,status=w.getElementById('status')?.textContent?.trim();return status==='Abierta'?'Caja demo · Abierta':status==='Cerrada'?'Caja demo · Cerrada':'Caja demo · Consultar'}catch{return 'Caja demo · Consultar'}}
 function posCashRefresh(){try{frames.venta?.contentWindow.OrdenPOSCashState?.(posCashStatus())}catch{}}
 function posEnsureCash(){
  let f=frames.caja;
  if(!f){f=document.createElement('iframe');f.title='caja';f.hidden=true;frames.caja=f;f.addEventListener('load',()=>{f.dataset.ready='1';try{f.contentDocument.addEventListener('pointerdown',stopPeek)}catch{}});f.srcdoc=ordenDockFrameHtml('caja');document.getElementById('views').append(f)}
  onReady(f,()=>{if(!f.posCashObserver){const status=f.contentDocument.getElementById('status');if(status){f.posCashObserver=new MutationObserver(posCashRefresh);f.posCashObserver.observe(status,{childList:true,characterData:true,subtree:true})}
    f.contentDocument.addEventListener('click',e=>{const tab=e.target.closest('[data-page]');if(!tab||!posWorkspace||currentRoute!=='caja')return;const next=tab.dataset.page==='history'?'caja-historial':'caja';if(posSection!==next){posSection=next;syncRouteURL('caja');window.OrdenMenuNavigation?.onRoute('caja')}})
   }posCashRefresh()})
 }
 window.OrdenPOSWorkspace={active:()=>posWorkspace,valid:posValid,menuRoute:posMenuRoute,exit:posExit,cashStatus:posCashStatus};
 `;
 swap('const routeMeta={','const routeMeta={"pos-movimientos":["Punto de venta","Movimientos","original"],');
 swap('let restoringRoute=false;', 'let restoringRoute=false;'+workspace);
 swap("return Object.hasOwn(routeMeta,key)?key:", "return (Object.hasOwn(routeMeta,key)||posValid(key))?key:");
 swap("function routeURL(key){return '#/'+(", "function routeURL(key){if(posWorkspace&&posTargets[posSection]===key)return '#/pos/'+posSection;return '#/'+(");
 swap("if(routeFromURL()!==currentRoute)restoreRoute()", "if(routeURL(currentRoute)!==location.hash)restoreRoute()");
 swap("window.addEventListener('hashchange',restoreRoute);", "window.addEventListener('hashchange',()=>{if(routeURL(currentRoute)!==location.hash)restoreRoute()});");
 swap("function show(key){key=window.OrdenKitchen?.route(key)||key;", "function show(key){key=window.OrdenKitchen?.route(key)||key;key=posResolve(key);if(posWorkspace&&!window.OrdenPOS?.enabled()){posExit();key='marketplace'}");
 swap("const actual=frameKey(key);if(!views[actual])return;", "if(posWorkspace&&!Object.values(posTargets).includes(key)&&key!=='pos')posExit();const actual=frameKey(key);if(!views[actual])return;");
 swap("let m=routeMeta[key]||['Orden',key,''];syncNavGroup(m[0]);", "let m=routeMeta[key]||['Orden',key,''];if(posWorkspace&&key!=='pos')m=['Punto de venta',posSection==='egresos'?'Egresos':posSection==='caja-historial'?'Historial de cajas':posSection==='reporte-ventas'?'Ventas del turno':m[1],m[2]];syncNavGroup(m[0]);");
 swap("if(actual==='movimientos')f.contentWindow.OrdenMovementView(key);", "if(actual==='movimientos'){const ok=f.contentWindow.OrdenMovementView(key);if(ok&&posWorkspace&&posSection==='egresos')f.contentWindow.setFilter('out')}if(actual==='caja'&&posWorkspace){f.contentWindow.switchPage(posSection==='caja-historial'?'history':'current');if(posSection==='reporte-ventas')f.contentWindow.showSales()}");
 swap("syncFrameTitle(f,actual);f.contentWindow.dispatchEvent", "syncFrameTitle(f,actual);if(posWorkspace&&(key==='pos'||actual==='caja'))posEnsureCash();f.contentWindow.dispatchEvent");
 swap("if(!enabled()&&currentRoute==='pos')show('marketplace')","if(!enabled()&&(currentRoute==='pos'||window.OrdenPOSWorkspace?.active()))show('marketplace')");
 // Keep drawer behavior for contextual POS pages in every menu version.
 swap("document.body.classList.toggle('orden-pos-route',['pos','restaurante-pos','restaurante-mesas','restaurante-pedido-editar'].includes(key));if(['pos','restaurante-pos','restaurante-mesas','restaurante-pedido-editar'].includes(key))", "document.body.classList.toggle('orden-pos-route',posWorkspace||['pos','restaurante-pos','restaurante-mesas','restaurante-pedido-editar'].includes(key));if(posWorkspace||['pos','restaurante-pos','restaurante-mesas','restaurante-pedido-editar'].includes(key))");
 // Respect the existing report entitlement and retain the actual POS origin when entering shared views.
 // Hooks only: all navigation still passes through show() and the existing focus/drawer logic.
 swap('window.OrdenSyncMobileDock?.();let f=frames[actual];','window.OrdenSyncMobileDock?.();window.OrdenMenuNavigation?.onRoute(key);let f=frames[actual];');
 swap('restoreRoute();</script>','restoreRoute();</script><script id="ordenMenuNavigationInit">'+init+'window.OrdenMenuNavigation.onRoute(currentRoute);</script>');
 return s;
}
module.exports={patchMenuNavigation,appForRoute,normalizePins,APPS,MENU_KEY,PIN_KEY,MAX_PINS,defaultPins};
