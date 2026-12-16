const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
module.exports=function patchSunat(s){
 const swap=(a,b)=>{if(s.split(a).length!==2)throw Error('SUNAT: ancla no única '+a.slice(0,90));s=s.replace(a,()=>b)};
 const nav='<details class="navgroup" data-group="Reportes"';
 const group='<div class="navgroup" data-group="SUNAT" style="--nav-accent:#a7bbd9"><button class="navdirect" type="button" data-view="sunat-control" title="SUNAT"><span class="navico"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6zM8 12l3 3 5-6"/></svg></span><span class="navlabel">SUNAT</span></button></div>';
 swap(nav,group+nav);
 swap('const routeMeta={','const routeMeta={"sunat-control":["SUNAT","SUNAT","V1"],');
 const line=s.split('\n').find(x=>x.startsWith('const views='));
 const views=JSON.parse(line.slice(12,line.lastIndexOf('};')+1));
 // Align the existing document list with the five states and send directly in the demo.
 let docs=views.documentos;
 const dswap=(a,b)=>{if(!docs.includes(a))throw Error('SUNAT documentos: '+a.slice(0,90));docs=docs.replace(a,()=>b)};
 dswap('<option>Aceptado</option><option>Registrado</option><option>Anulado</option><option>Por enviar</option><option>Rechazado</option><option>Enviar SUNAT</option><option>En proceso</option>','<option>Registrado</option><option>Rechazado</option><option>Aceptado</option><option>Por anular</option><option>Anulado</option>');
 dswap("['Aceptado','Registrado','Anulado','Por enviar','Rechazado','Enviar SUNAT','En proceso']","['Registrado','Rechazado','Aceptado','Por anular','Anulado']");
 dswap("'Por enviar':'pending','Rechazado':'rejected','Enviar SUNAT':'sending','En proceso':'sending'","'Rechazado':'rejected','Por anular':'pending'");
 dswap("['Registrado','Por enviar','Enviar SUNAT'].includes(d.status)","d.status==='Registrado'");
 docs=docs.replaceAll(",'Por enviar']",",'Registrado']").replaceAll(",'Enviar SUNAT']",",'Registrado']").replace("status:type==='Nota de venta'?'Registrado':'Por enviar'","status:'Registrado'");
 const simulate=docs.slice(docs.indexOf('function sunatDialog(id)'),docs.indexOf('function sendDialog(id,channel)'));
 if(!simulate.includes("d.status='En proceso'"))throw Error('SUNAT: simulación anterior no encontrada');
 dswap(simulate,"function sunatDialog(id){simulateSunat(id)}function simulateSunat(id){let d=getDoc(id);if(!d||!canSendSunat(d))return false;closePop();d.status='Aceptado';parent.OrdenSunat?.saveDocumentStatus(d,'Aceptado');render();toast('Aceptado en la demostración · sin conexión a SUNAT');return true}");
 dswap("status:'Registrado',notes:notes.map(n=>n.no).join(', ')","status:parent.OrdenSunat?.documentStatus({...a,type:a.no.startsWith('B')?'Boleta':'Factura',status:'Registrado'})||'Registrado',notes:notes.map(n=>n.no).join(', ')");
 dswap("getDoc(id).status='Anulado';render();closeDialog();","getDoc(id).status='Anulado';parent.OrdenSunat?.saveDocumentStatus(d,'Anulado');render();closeDialog();");
 dswap("window.OrdenMassList=()=>docs.map","window.OrdenSunatDocumentSync=()=>{if(!parent.OrdenSunat)return;let changed=false;for(const d of docs){const next=parent.OrdenSunat.documentStatus(d);if(next&&next!==d.status){d.status=next;changed=true}}if(changed)render()};window.OrdenSunatDocumentSync();window.OrdenMassList=()=>docs.map");
 views.documentos=docs;
 const html=fs.readFileSync(path.join(__dirname,'sunat-control.html'),'utf8');
 for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
 views['sunat-control']=html;swap(line,'const views='+JSON.stringify(views).replace(/</g,'\\u003c')+';');
 // Link into the existing document detail. For guides, reuse the existing list.
 swap('window.OrdenShow=show;','window.OrdenShow=show;window.OrdenOpenSunatSource=r=>{if(!r||!["documentos","guias-lista"].includes(r.source))return;show(r.source);const f=frames[r.source],co=active;onReady(f,()=>{if(co!==active||currentRoute!==r.source)return;if(r.source==="documentos"){const api=f.contentWindow.OrdenKardexDocument,id=api?.find({no:r.no,date:r.date});if(id!=null)api.open(id)}else if(r.id&&typeof f.contentWindow.detail==="function")f.contentWindow.detail(r.id)});};');
 swap("else if(act==='open'&&a?.route){a.read=true;put(s);close();","else if(act==='open'&&a?.route){a.read=true;put(s);if(a.sunatStage)window.OrdenSunat?.select(a.sunatStage);close();");
 // Persistent, grouped alert buckets. Unchanged membership must not re-notify;
 // new members re-open the group, and resolved groups remain in history.
 const sync=`function syncSunat(events){
 const s=get(),changed=[],newGroups=[];
 for(const e of events){
   const old=s.alerts.find(a=>a.id===e.id);const members=e.members||[];
   if(!members.length){if(old&&!old.resolved){old.resolved=true;old.read=true;old.sunatMembers=[];old.body="Sin incidencias activas · Demostración";changed.push(old)}continue}
   const same=old&&!old.resolved&&old.title===e.title&&old.body===e.body&&JSON.stringify(old.sunatMembers||[])===JSON.stringify(members);
   if(same)continue;
   const now=new Intl.DateTimeFormat("es-PE",{timeZone:"America/Lima",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date());
   const added=!old||old.resolved||members.some(m=>!(old.sunatMembers||[]).includes(m));
   const next={id:e.id,cat:e.cat,priority:e.priority,icon:e.icon,color:e.color,title:e.title,body:e.body,time:added?now:old.time,route:e.route,action:e.action,read:added?false:old.read,resolved:false,sunatStage:e.stage,sunatMembers:members};
   if(old){Object.assign(old,next);if(added){s.alerts=s.alerts.filter(a=>a!==old);s.alerts.unshift(old);newGroups.push(old)}}else{s.alerts.unshift(next)}
   changed.push(next)
 }
 if(changed.length){
   const changedMap=new Map(changed.map(a=>[a.id,a]));
   pending=pending.filter(a=>!changedMap.has(a.id)||!changedMap.get(a.id).resolved).map(a=>changedMap.get(a.id)||a);
   visible=visible.filter(item=>{const a=changedMap.get(item.alert.id);if(a?.resolved){clearTimeout(item.timer);return false}if(a)item.alert=a;return true});
   put(s);renderN();check(s);if(newGroups.length)enqueue(newGroups.filter(a=>!pending.some(p=>p.id===a.id)&&!visible.some(v=>v.alert.id===a.id)));draw();
 }
 }`;
 swap('window.OrdenNotifications={publish:e=>publishMany([e]),publishMany,check,open:openCenter};',sync+'\n window.OrdenNotifications={publish:e=>publishMany([e]),publishMany,check,open:openCenter,syncSunat};');
 swap('if(a.route&&Object.hasOwn(routeMeta,a.route)){close();show(a.route)}else openCenter()', 'if(a.route&&Object.hasOwn(routeMeta,a.route)){if(a.sunatStage)window.OrdenSunat?.select(a.sunatStage);close();show(a.route)}else openCenter()');
 // Direct simulated send from today's notification group; no modal or navigation.
 const todayRows = [
  'function sunatTodayRows(a){const api=window.OrdenSunat;if(a?.sunatStage!=="today"||a.resolved||!api)return [];return api.rows().filter(d=>d.stage==="today"&&window.OrdenSunatRules.canSend(d)&&(a.sunatMembers||[]).includes(d.no+"|"+d.date))}',
  'function sunatNoticeKey(d){return JSON.stringify([d.no,d.date,d.type,d.source||"",!!d.fixture])}',
  'function sunatNoticeItems(a){const rows=sunatTodayRows(a);if(!rows.length)return "";return `<div class="sunat-notice-items" aria-label="Documentos registrados que vencen hoy">${rows.slice(0,10).map(d=>`<div class="sunat-notice-row"><div><b>${E(d.no)}</b><small>${E(d.type)} · Registrado</small></div><button type="button" class="sunat-notice-send" data-hact="sunatsend" data-hid="${E(a.id)}" data-val="${E(sunatNoticeKey(d))}" title="Simular aceptación de SUNAT">Enviar</button></div>`).join("")}${rows.length>10?`<small>Mostrando 10 de ${rows.length} · Ver incidencias para todos</small>`:""}</div>`}'
 ].join('\n');
 swap('function renderN(){const s=get(),items=s.alerts,body=$h(\'hubNotificationBody\');',todayRows+'\nfunction renderN(){const s=get(),items=s.alerts,body=$h(\'hubNotificationBody\');const result=$h("sunatNoticeResult");if(result.dataset.company!==String(active)){result.hidden=true;result.textContent=""}');
 swap('<div class="hub-alert-actions">${a.route?', '${sunatNoticeItems(a)}<div class="hub-alert-actions">${a.route?');
 swap("if(act==='read'&&a){a.read=true;put(s);renderN()}", `if(act==='sunatsend'&&a){const d=sunatTodayRows(a).find(d=>sunatNoticeKey(d)===v);const ok=!!d&&window.OrdenSunat.send(d);renderN();const result=$h("sunatNoticeResult");result.dataset.company=String(active);result.classList.toggle("error",!ok);result.textContent=ok?d.no+" · Aceptado (simulación)":"El documento ya no está disponible para enviar.";result.hidden=false}else if(act==='read'&&a){a.read=true;put(s);renderN()}`);
 swap('<div class="hub-scroll" id="hubNotificationBody"></div>','<div id="sunatNoticeResult" class="sunat-notice-result" role="status" aria-live="polite" hidden></div><div class="hub-scroll" id="hubNotificationBody"></div>');
 const noticeCss='<style id="sunatNoticeStyles">.sunat-notice-items{display:grid;gap:0;margin:7px 0;border-top:1px solid #e5e8ed}.sunat-notice-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 0;border-bottom:1px solid #e5e8ed}.sunat-notice-row>div{min-width:0;overflow-wrap:anywhere}.sunat-notice-row b{display:block;font-size:12px}.sunat-notice-row small,.sunat-notice-items>small{display:block;color:#68717e;font-size:11px}.sunat-notice-send{flex:none;min-height:32px;padding:4px 12px;border:1px solid #b9cfe8;border-radius:6px;background:#f2f7ff;color:#195fa9;font-size:12px;font-weight:600}.sunat-notice-send:hover{background:#e3efff}.sunat-notice-result{padding:7px 13px;background:#e8f7ee;color:#167348;font-size:12px;font-weight:600}.sunat-notice-result.error{background:#faecec;color:#b83e44}@media(max-width:680px){.sunat-notice-send{min-height:40px}}</style>';
 // The notification simulator now creates a real demo row in SUNAT for today's expiry.
 swap('<button id="ordenNoticeTest" type="button">Simular 1.200 incidencias</button>','<button id="ordenNoticeTest" type="button">Simular 1.200 incidencias</button><button id="ordenSunatTodayTest" type="button" class="hub-btn">Simular vencimiento SUNAT hoy</button><small id="ordenSunatTodayResult" role="status" aria-live="polite"></small>');
 swap('sound.onchange=prefSave;visual.onchange=prefSave;prefLoad();','sound.onchange=prefSave;visual.onchange=prefSave;prefLoad();$h("ordenSunatTodayTest").onclick=()=>{const d=window.OrdenSunat?.simulateToday();$h("ordenSunatTodayResult").textContent=d?d.no+" · Registrado · vence hoy (demo)":"El simulador está iniciando.";if(d){noticePage=0;renderN();$h("hubNotificationBody").scrollTop=0;settings.hidden=true;$h("ordenNoticeGear").setAttribute("aria-expanded","false")}};');
 const js=['sunat-core.js','sunat-host.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n');new vm.Script(js);
 // The previous Mis pagos replacement removed the old HTML button; keep responsive header initialization alive.
 swap("document.getElementById('navDownloadHTML').closest('.navgroup')","document.querySelector('#nav [data-group=\"Mis pagos\"]')");
 // Insert at the end, after the existing shell, notifications and data bridges.
 if(!s.endsWith('</body></html>'))throw Error('SUNAT: cierre de host ausente');
 s=s.slice(0,-14)+noticeCss+'<script id="ordenSunatHost">'+js+'</script></body></html>';
 return s.replaceAll('"status":"Por enviar"','"status":"Registrado"').replaceAll('"status":"Enviar SUNAT"','"status":"Registrado"').replaceAll('V72.02','V72.08');
}

