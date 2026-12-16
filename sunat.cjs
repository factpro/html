const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
module.exports=function patchSunat(s){
 const swap=(a,b)=>{if(s.split(a).length!==2)throw Error('SUNAT: ancla no única '+a.slice(0,90));s=s.replace(a,()=>b)};
 const nav='<details class="navgroup" data-group="Reportes"';
 const group='<details class="navgroup" data-group="SUNAT" style="--nav-accent:#a7bbd9"><summary title="SUNAT"><span class="navico"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6zM8 12l3 3 5-6"/></svg></span><span class="navlabel">SUNAT</span><svg aria-hidden="true" class="navchev" viewBox="0 0 24 24"><path d="m7 10 5 5 5-5"/></svg></summary><button data-view="sunat-control" title="Torre de control"><span class="navsublabel">Torre de control</span><small>V1</small></button></details>';
 swap(nav,group+nav);
 swap('const routeMeta={','const routeMeta={"sunat-control":["SUNAT","Torre de control","V1"],');
 const line=s.split('\n').find(x=>x.startsWith('const views='));
 const views=JSON.parse(line.slice(12,line.lastIndexOf('};')+1));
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
   const same=old&&!old.resolved&&old.body===e.body&&JSON.stringify(old.sunatMembers||[])===JSON.stringify(members);
   if(same)continue;
   const now=new Intl.DateTimeFormat("es-PE",{timeZone:"America/Lima",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date());
   const added=!old||old.resolved||members.some(m=>!(old.sunatMembers||[]).includes(m));
   const next={id:e.id,cat:e.cat,priority:e.priority,icon:e.icon,color:e.color,title:e.title,body:e.body,time:added?now:old.time,route:e.route,action:e.action,read:added?false:old.read,resolved:false,sunatStage:e.stage,sunatMembers:members};
   if(old){Object.assign(old,next);if(added){s.alerts=s.alerts.filter(a=>a!==old);s.alerts.unshift(old);newGroups.push(old)}}else{s.alerts.unshift(next)}
   changed.push(next)
 }
 if(changed.length){put(s);renderN();check(s);if(newGroups.length)enqueue(newGroups)}
 }`;
 swap('window.OrdenNotifications={publish:e=>publishMany([e]),publishMany,check,open:openCenter};',sync+'\n window.OrdenNotifications={publish:e=>publishMany([e]),publishMany,check,open:openCenter,syncSunat};');
 swap('if(a.route&&Object.hasOwn(routeMeta,a.route)){close();show(a.route)}else openCenter()', 'if(a.route&&Object.hasOwn(routeMeta,a.route)){if(a.sunatStage)window.OrdenSunat?.select(a.sunatStage);close();show(a.route)}else openCenter()');
 const js=['sunat-core.js','sunat-host.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n');new vm.Script(js);
 // The previous Mis pagos replacement removed the old HTML button; keep responsive header initialization alive.
 swap("document.getElementById('navDownloadHTML').closest('.navgroup')","document.querySelector('#nav [data-group=\"Mis pagos\"]')");
 // Insert at the end, after the existing shell, notifications and data bridges.
 if(!s.endsWith('</body></html>'))throw Error('SUNAT: cierre de host ausente');
 s=s.slice(0,-14)+'<script id="ordenSunatHost">'+js+'</script></body></html>';
 return s.replaceAll('V72.02','V72.03');
}
