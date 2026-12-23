const fs=require('node:fs'),vm=require('node:vm');
// Layout viewport and visual viewport can differ on iPadOS (browser bars, zoom, keyboard).
function visibleRect(w){
 const v=w.visualViewport,d=w.document.documentElement;
 const width=Math.max(1,Math.min(w.innerWidth,d.clientWidth||w.innerWidth));
 const height=Math.max(1,Math.min(w.innerHeight,d.clientHeight||w.innerHeight));
 const left=Math.max(0,Math.min(width-1,v?.offsetLeft||0)),top=Math.max(0,Math.min(height-1,v?.offsetTop||0));
 return {left,top,width:Math.max(1,Math.min(width-left,v?.width||width)),height:Math.max(1,Math.min(height-top,v?.height||height))};
}
function personalDialogBounds(local,outer,frame){
 let left=local.left,top=local.top,right=left+local.width,bottom=top+local.height;
 if(outer&&frame){
  left=Math.max(left,outer.left-frame.left);top=Math.max(top,outer.top-frame.top);
  right=Math.min(right,outer.left+outer.width-frame.left);bottom=Math.min(bottom,outer.top+outer.height-frame.top);
 }
 const w=Math.max(1,right-left),h=Math.max(1,bottom-top);
 const gx=w<600?0:Math.min(12,Math.floor(w/4)),gy=w<600?0:Math.min(12,Math.floor(h/4));
 const width=Math.min(1000,w-2*gx),height=Math.min(820,h-2*gy);
 return {left:left+(w-width)/2,top:top+(h-height)/2,width,height};
}
module.exports=function(s){
 const rules=fs.readFileSync(__dirname+'/personal-rules.js','utf8');
 const host=rules+'\n'+visibleRect.toString()+`
 let personalOverlayFrame=null;
 function resizePersonalOverlay(){const f=personalOverlayFrame;if(!f)return;const r=visibleRect(window);for(const k of ['left','top','width','height']){const value=r[k]+'px';if(f.style[k]!==value)f.style[k]=value}}
 function startPersonalOverlay(f){personalOverlayFrame=f;f.style.inset='auto';f.style.margin='0';resizePersonalOverlay()}
 window.addEventListener('resize',resizePersonalOverlay);window.visualViewport?.addEventListener('resize',resizePersonalOverlay);window.visualViewport?.addEventListener('scroll',resizePersonalOverlay);
 window.OrdenHRFinance={
  read(){try{return JSON.parse(window.OrdenDemoStore.get('orden-funds-demo-v4')||'{}')}catch{return {}}},
  pending(type,company){if(company!==window.OrdenHR.company())throw Error('Cambió la empresa activa.');return PersonalRules.paymentCandidates(window.OrdenHR.read(),this.read(),company,type)},
  summary(from,to){return PersonalRules.financeSummary(window.OrdenHR.read(),this.read(),window.OrdenHR.company(),from,to)},
  validate(links,type,date,company){if(company!==window.OrdenHR.company())throw Error('Cambió la empresa activa.');return PersonalRules.validate(window.OrdenHR.read(),this.read(),company,links,type,date)},
  void(id){let ledger=this.read(),m=(ledger.movements||[]).find(m=>m.id===id&&m.hrCompany===window.OrdenHR.company()&&m.status!=='void');if(!m||!PersonalRules.canVoid(window.OrdenHR.read(),m)||(m.hrLinks||[]).some(x=>x.kind==='disbursement'&&PersonalRules.totalEntries(ledger,m.hrCompany,'recovery',x.id)>0))throw Error('El movimiento ya fue anulado o tiene descuentos aplicados.');m.status='void';m.voidedAt=new Date().toISOString();window.OrdenDemoStore.set('orden-funds-demo-v4',JSON.stringify(ledger));return true;},
  open(type,items){return window.OrdenOpenAccountMovement(type,{company:window.OrdenHR.company(),links:items},'personal')}
 };
 `;
 new vm.Script(host);
 const hostAnchor='window.OrdenCloseAccountMovement=(saved=false)=>';
 if(s.split(hostAnchor).length!==2)throw Error('Personal finanzas: ancla host');
 s=s.replace(hostAnchor,()=>host+hostAnchor);
 const branch="mode?f.contentWindow.OrdenOpenDashboardMovement(type,mode):f.contentWindow.OrdenOpenSelectedAccounts(type,items)";
 if(s.split(branch).length!==2)throw Error('Personal finanzas: ancla overlay');
 s=s.replace(branch,"mode==='personal'?f.contentWindow.OrdenOpenPersonalMovement(type,items):mode?f.contentWindow.OrdenOpenDashboardMovement(type,mode):f.contentWindow.OrdenOpenSelectedAccounts(type,items)");
 // Fix the full-screen linked Personal iframe itself, not just its inner dialog.
 const overlayStyle="f.style.cssText='position:fixed;inset:0;width:100vw;height:100dvh;z-index:99999;border:0;background:transparent;';f.hidden=false;";
 if(s.split(overlayStyle).length!==2)throw Error('Personal finanzas: ancla tamaño overlay');
 s=s.replace(overlayStyle,overlayStyle.replace('f.hidden=false;', "if(mode==='personal')startPersonalOverlay(f);f.hidden=false;"));
 s=s.replace("accountOverlay=null;f.style.cssText=f.dataset.previousStyle", "accountOverlay=null;if(personalOverlayFrame===f)personalOverlayFrame=null;f.style.cssText=f.dataset.previousStyle");

 // The host backdrop must track the linked, foreground iframe, not the RRHH dialog behind it.
 const shadeFrame="const f=fs.find(x=>!x.hidden&&x.getBoundingClientRect().width>0);const c=f&&modalStyle(f);";
 if(s.split(shadeFrame).length!==2)throw Error('Personal finanzas: ancla fondo global');
 s=s.replace(shadeFrame,"const f=fs.find(x=>x===personalOverlayFrame&&!x.hidden&&x.getBoundingClientRect().width>0)||fs.find(x=>!x.hidden&&x.getBoundingClientRect().width>0);const c=f&&modalStyle(f);");
 // On closing shared modal, notify Personal to refresh its payment detail (and refresh list).
 s=s.replace("if(saved)origin?.contentWindow.toast?.(currentRoute==='pagos'?'Egreso registrado. Saldo actualizado.':'Ingreso registrado. Saldo actualizado.')","if(currentRoute.startsWith('rrhh-'))origin?.contentWindow.pAfterMovement?.(saved);else if(saved)origin?.contentWindow.toast?.(currentRoute==='pagos'?'Egreso registrado. Saldo actualizado.':'Ingreso registrado. Saldo actualizado.')");
 const line=s.split('\n').find(x=>x.startsWith('const views=')),v=JSON.parse(line.slice(12,line.lastIndexOf('};')+1));let h=v.movimientos;
 const code=visibleRect.toString()+'\n'+personalDialogBounds.toString()+String.raw`
 let personalPayContext=null;
 const personalSyncFunds=syncFunds;
 syncFunds=function(){personalSyncFunds();movements=movements.filter(m=>!m.hrLinks||m.hrCompany===parent.OrdenHR?.company());const raw=OrdenFunds.read();for(let m of movements)if(m.hrLinks){m.status=raw.movements.find(x=>x.id===m.id)?.status||'active';m.mode='personal'}renderList()};
 const personalRowHTML=rowHTML;
 rowHTML=function(m){return personalRowHTML(m).replace(m.hrLinks?'Vinculado':'__NO_MATCH__',m.hrLinks?'Pago al personal · '+esc(m.hrLinks[0]?.category||({payroll:'Planilla',honorarios:'Honorarios (RH)',authority:'Aportes / retenciones',benefit:'Beneficios',disbursement:'Desembolso',recovery:'Devolución'})[m.hrLinks[0]?.kind]||'Vinculado'):'Personal · Vinculado')};
 const personalVoid=voidMovement;
 voidMovement=function(m){if(!m.hrLinks)return personalVoid(m);if(!confirm('¿Anular este movimiento de Personal? Se reabrirán los saldos relacionados. No se revierte una transferencia bancaria real.'))return;try{parent.OrdenHRFinance.void(m.id);syncFunds();showToast('Movimiento anulado. Saldo de Personal actualizado.')}catch(e){showToast(e.message)}};
 const priorPersonalDetail=showDetail;
 showDetail=function(i){priorPersonalDetail(i);const m=movements[i];if(!m?.hrLinks)return;$('detailBody').insertAdjacentHTML('beforeend','<div style="grid-column:1/-1"><span class="muted">Pago al personal · obligaciones vinculadas</span>'+m.hrLinks.map(x=>'<div style="padding:7px 0;border-bottom:1px solid #edf0f4"><strong>'+esc(x.label||x.employee)+'</strong><small class="muted">'+esc([x.ref,x.period,x.catalogConcept].filter(Boolean).join(' · '))+'</small><strong>'+fmt(x.cents/100,m.currency)+'</strong></div>').join('')+'</div>')};
 const personMode=document.createElement('button');personMode.id='personalMode';personMode.type='button';personMode.className='mode';personMode.hidden=true;personMode.innerHTML='<svg><use href="#wallet"></use></svg><span><strong>Pago al personal</strong><small>Planillas, honorarios y otras obligaciones</small></span><i class="dot"></i>';
 document.querySelector('.mode[data-mode="direct"]').after(personMode);
 const personSection=document.createElement('section');personSection.id='personalPaySection';personSection.className='section';personSection.hidden=true;
 personSection.innerHTML='<div class="sectiontitle"><svg><use href="#wallet"></use></svg>Obligaciones de Personal</div><div id="personalPayFilters" class="personal-pay-filters"><div class="field"><label for="personalPayKind">Tipo de pago</label><select id="personalPayKind"><option value="">Todos</option><option value="payroll">Planillas</option><option value="honorarios">Honorarios (RH)</option><option value="authority">Aportes y retenciones</option><option value="benefit">Beneficios</option></select></div><div class="field"><label for="personalPayPeriod">Período</label><select id="personalPayPeriod"></select></div><div class="field"><label for="personalPaySearch">Buscar trabajador / prestador / referencia</label><input id="personalPaySearch" type="search" placeholder="Nombre, DNI/RUC, RH o período"></div></div><div id="personalPayTools" class="personal-pay-tools"><button id="personalPayAll" class="btn small" type="button">Seleccionar resultados</button><button id="personalPaySelected" class="btn small" type="button">Solo seleccionados</button><button id="personalPayClear" class="btn small" type="button">Quitar selección</button></div><div class="personal-pay-scroll"><table class="personal-pay-table"><thead><tr><th class="personal-check-col"></th><th>Trabajador / prestador</th><th>Saldo pendiente</th><th>Importe a pagar</th></tr></thead><tbody id="personalPayRows"></tbody></table></div><div class="personal-pay-caption"><span id="personalPayCount"></span><strong id="personalPaySelection"></strong></div><div class="field personal-catalog"><label for="personalPayConcept">Concepto del catálogo *</label><select id="personalPayConcept"></select><small id="personalPayConceptHint" class="hint"></small></div><p class="hint" id="personalPayNote">Selecciona únicamente obligaciones destinadas al mismo tipo de pago y constancia. No se crea una nueva planilla ni otro gasto.</p>';
 $('directSection').before(personSection);
 personSection.insertBefore(personSection.querySelector('.personal-catalog'),$('personalPayTools'));
 const personalContactField=$('contact').closest('.field');
 const personalSetMode=setMode,personalOpenForm=openForm;
 const personalCatalog=()=>concepts[type];
 const personalKey=x=>parent.PersonalRules.paymentKey(x);
 const personalFold=v=>String(v??'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
 function clearPersonalForm(){
  personalPayContext=null;personSection.hidden=true;document.body.classList.remove('personal-modal-only','personal-source-only');personalContactField.hidden=false;$('contact').disabled=false;$('currency').disabled=false;personMode.classList.remove('selected');personMode.setAttribute('aria-pressed','false');personMode.disabled=false;$('save').disabled=false;
 }
 setMode=function(m){if(personalPayContext?.locked)return;if(personalPayContext)clearPersonalForm();return personalSetMode(m)};
 openForm=function(t){if(!modal.open)clearPersonalForm();personalOpenForm(t);if(modal.open){personMode.hidden=t!=='out';personMode.querySelector('strong').textContent=t==='in'?'Devolución de personal':'Pago al personal';personMode.querySelector('small').textContent=t==='in'?'Devolución vinculada a adelanto o préstamo':'Planillas, honorarios y otras obligaciones'}};
 function personalGroup(){return personalPayContext?.selected.values().next().value?.item.group||''}
 function personalVisible(){
  const p=personalPayContext;if(!p)return [];
  const k=$('personalPayKind').value,m=$('personalPayPeriod').value,q=personalFold($('personalPaySearch').value.trim());
  return p.items.filter(x=>(!p.locked||p.selected.has(x.key))&&(!p.onlySelected||p.selected.has(x.key))&&(p.locked||p.onlySelected||(!k||x.kind===k)&&(!m||x.period===m)&&(!q||personalFold([x.recipient,x.employee,x.label,x.ref,x.period,x.category,x.detail,x.searchDoc].join(' ')).includes(q))));
 }
 function personalRowsSync(){
  const p=personalPayContext;if(!p)return;const catalog=$('personalPayConcept').value;
  rows=[...p.selected.values()].map(({item,amount})=>({name:item.label,note:item.ref,qty:1,price:Number(amount)||0,discount:0,discountType:'money',catalogConcept:catalog,kind:item.kind,ref:item.ref,period:item.period,employee:item.employee}));
  updateTotal();$('personalPaySelection').textContent=p.selected.size+' seleccionados · '+fmt(total(),'PEN');
  $('personalPayAll').disabled=p.locked||!personalVisible().some(x=>!p.selected.has(x.key)&&(!personalGroup()||personalGroup()===x.group));
  $('personalPayClear').disabled=!p.selected.size||p.locked;$('personalPaySelected').disabled=p.locked;
  $('save').disabled=!p.selected.size;
 }
 function personalConceptReset(){
  const p=personalPayContext,first=p.selected.values().next().value?.item,group=personalGroup(),old=$('personalPayConcept').value,catalog=personalCatalog();
  options($('personalPayConcept'),catalog,'Seleccionar concepto…');
  $('personalPayConcept').value=group&&p.lastGroup===group&&catalog.includes(old)?old:parent.PersonalRules.paymentDefaultConcept(first?.kind,catalog);
  p.lastGroup=group;$('personalPayConceptHint').textContent=!first?'Selecciona una obligación para sugerir el concepto.':first.kind==='payroll'?'Concepto sugerido del catálogo existente; puedes cambiar la clasificación sin alterar la obligación.':!$('personalPayConcept').value?'El catálogo no tiene un concepto específico sugerido. Selecciona la clasificación existente que corresponda.':'Clasificación contable del movimiento; la obligación conserva su tipo original.';
 }
 function personalRender(){
  const p=personalPayContext;if(!p)return;const visible=personalVisible(),group=personalGroup();
  $('personalPayRows').innerHTML=visible.length?visible.map((x,i)=>{
   const chosen=p.selected.get(x.key),blocked=group&&group!==x.group,idx=p.items.indexOf(x);
   return '<tr class="'+(chosen?'personal-pay-chosen':'')+'"><td class="personal-check-col"><input type="checkbox" aria-label="Seleccionar '+esc(x.label)+'" data-personal-index="'+idx+'" '+(chosen?'checked':'')+' '+(p.locked||blocked?'disabled':'')+'></td><td class="personal-pay-name"><strong>'+esc(x.recipient)+'</strong><small>'+esc([x.category,x.ref,x.period!==x.ref?x.period:'',x.kind==='authority'?x.detail:''].filter(Boolean).join(' · '))+'</small></td><td class="personal-pay-balance" data-label="Saldo pendiente">'+fmt(x.cents/100,'PEN')+'</td><td class="personal-pay-amount" data-label="Importe a pagar"><input type="number" inputmode="decimal" min="0.01" max="'+(x.cents/100)+'" step="0.01" data-personal-amount="'+idx+'" aria-label="Importe '+esc(x.label)+'" value="'+esc(chosen?.amount??'')+'" placeholder="—" '+(!chosen||x.kind==='disbursement'?'disabled':'')+'></td></tr>';
  }).join(''):'<tr><td colspan="4" class="empty">No hay obligaciones pendientes para estos filtros.</td></tr>';
  $('personalPayCount').textContent=visible.length+' obligaciones '+(p.locked?'vinculadas':'en la búsqueda');
  $('personalPaySelected').textContent=p.onlySelected?'Ver todos los resultados':'Solo seleccionados';if(!p.locked)$('personalPayNote').textContent=group?'Para este egreso, selecciona obligaciones del mismo tipo y constancia. Quita la selección para cambiar de tipo.':'Selecciona obligaciones del mismo tipo y constancia de pago. Puedes pagar un importe parcial.';
  personalRowsSync();
 }
 function personalAdd(x){
  const p=personalPayContext;if(personalGroup()&&personalGroup()!==x.group)return false;
  p.selected.set(x.key,{item:x,amount:(x.cents/100).toFixed(2)});return true;
 }
 function personalActivate(t,context=null){
  const company=context?.company??parent.OrdenHR.company();
  if(company!==parent.OrdenHR.company())throw Error('Cambió la empresa activa.');
  const all=parent.OrdenHRFinance.pending(t,company),locked=!!context;
  const selected=new Map();
  if(locked){
   for(const x of context.links||[]){const item=all.find(a=>a.key===personalKey(x));if(!item||x.cents<=0||x.cents>item.cents||selected.has(item.key))throw Error('El saldo de una obligación cambió. Actualiza la selección.');selected.set(item.key,{item,amount:(x.cents/100).toFixed(2)})}
   if(!selected.size||new Set([...selected.values()].map(x=>x.item.group)).size!==1)throw Error('Selecciona obligaciones del mismo tipo de pago.');
  }
  if(personalPayContext)clearPersonalForm();
  setMode('direct');mode='personal';personalPayContext={company,locked,items:locked?all.filter(a=>selected.has(a.key)):all.filter(a=>!a.sourceOnly),selected,onlySelected:false,lastGroup:''};
  document.body.classList.add('personal-modal-only');if(locked)document.body.classList.add('personal-source-only');
  personMode.hidden=false;personMode.querySelector('strong').textContent=t==='in'?'Devolución de personal':'Pago al personal';personMode.querySelector('small').textContent=locked?'Obligaciones vinculadas':'Planillas, honorarios y otras obligaciones';
  for(const el of document.querySelectorAll('.mode')){el.classList.toggle('selected',el===personMode);el.setAttribute('aria-pressed',String(el===personMode))}
  $('currency').value='PEN';$('currency').disabled=true;updateMethod(true);personalContactField.hidden=true;$('contact').disabled=true;
  $('linkedSection').hidden=true;$('receiptExtra').hidden=true;$('directSection').hidden=true;
  $('modalSub').textContent=t==='in'?'Registra únicamente el dinero efectivamente recibido.':'Registra un pago efectivo de obligaciones pendientes de Personal.';
  personSection.hidden=false;$('personalPayFilters').hidden=locked;$('personalPayTools').hidden=locked;
  options($('personalPayPeriod'),[...new Set(personalPayContext.items.map(x=>x.period).filter(Boolean))].sort().reverse(),'Todos los períodos');
  $('personalPayKind').value='';$('personalPaySearch').value='';$('personalPayPeriod').value='';
  $('personalPayNote').textContent=locked?'Verifica los importes y el concepto. El pago actualizará el saldo de las obligaciones vinculadas.':'Selecciona obligaciones del mismo tipo y constancia de pago. Puedes pagar un importe parcial.';
  personalConceptReset();personalRender();clearError();$('modalbody').scrollTop=0;personalLayout();schedulePersonalLayout();
 }
 personMode.onclick=()=>{if(type!=='out'||personalPayContext)return;if(rows.length&&!confirm('¿Cambiar el tipo de registro? Se quitarán las líneas actuales.'))return;try{personalActivate(type)}catch(e){error(e.message)}};
 $('personalPayRows').addEventListener('change',e=>{
  const p=personalPayContext;if(!p||e.target.dataset.personalIndex===undefined)return;const x=p.items[+e.target.dataset.personalIndex];if(!x||p.locked)return;
  if(e.target.checked)personalAdd(x);else p.selected.delete(x.key);personalConceptReset();personalRender();clearError();
 });
 $('personalPayRows').addEventListener('input',e=>{
  const p=personalPayContext;if(!p||e.target.dataset.personalAmount===undefined)return;const x=p.items[+e.target.dataset.personalAmount],chosen=p.selected.get(x?.key);if(!chosen||x.kind==='disbursement')return;chosen.amount=e.target.value;personalRowsSync();clearError();
 });
 for(const id of ['personalPayKind','personalPayPeriod'])$(id).onchange=personalRender;
 $('personalPaySearch').oninput=personalRender;
 $('personalPayAll').onclick=()=>{const visible=personalVisible();if(!visible.length)return;const group=personalGroup()||visible[0].group;if(visible.some(x=>x.group!==group)&&!personalGroup()){error('Selecciona una primera obligación o filtra un único tipo y concepto antes de seleccionar todos.');return}for(const x of visible)if(x.group===group&&!personalPayContext.selected.has(x.key))personalAdd(x);personalConceptReset();personalRender();clearError()};
 $('personalPayClear').onclick=()=>{personalPayContext.selected.clear();personalConceptReset();personalRender();clearError()};
 $('personalPaySelected').onclick=()=>{personalPayContext.onlySelected=!personalPayContext.onlySelected;personalRender()};
 $('personalPayConcept').onchange=()=>{personalRowsSync();clearError()};
 window.OrdenOpenPersonalMovement=(t,context)=>{
  if(!['in','out'].includes(t)||!context?.links?.length||modal.open)return false;
  syncFunds();openForm(t);if(!modal.open)return false;
  document.body.classList.add('account-modal-only');accountSaved=false;
  try{personalActivate(t,context);return true}catch(e){modal.close();return false}
 };
 const oldPersonalSubmit=$('movementForm').onsubmit;
 $('movementForm').onsubmit=e=>{
  if(!personalPayContext)return oldPersonalSubmit(e);e.preventDefault();clearError();
  try{
   const p=personalPayContext,company=p.company,dt=$('date').value,method=methods[$('method').value],op=$('operation').value.trim(),catalog=$('personalPayConcept').value;
   if(!personalCatalog().includes(catalog))throw Error('Selecciona un concepto del catálogo existente.');
   if(!$('account').value||!method||!dt)throw Error('Selecciona método, cuenta y fecha.');
   if($('method').value!=='cash'&&!op)throw Error('Indica la referencia de la operación bancaria.');
   const selected=[...p.selected.values()];if(!selected.length||new Set(selected.map(x=>x.item.group)).size!==1)throw Error('Selecciona obligaciones pendientes del mismo tipo de pago.');
   const fresh=parent.OrdenHRFinance.pending(type,company);
   const links=selected.map(({item,amount})=>{const a=fresh.find(x=>x.key===item.key),n=Number(amount),cents=OrdenFunds.cents(n);if(!a||!Number.isFinite(n)||cents<=0||Math.abs(n*100-cents)>1e-6||cents>a.cents)throw Error('Revisa el importe y saldo pendiente de '+item.recipient+'.');return {kind:a.kind,id:a.id,employee:a.employee,cents,label:a.label,ref:a.ref,detail:a.detail,period:a.period,category:a.category,catalogConcept:catalog}});
   const expected=parent.OrdenHRFinance.validate(links,type,dt,company),ledger=OrdenFunds.read();
   if(expected!==OrdenFunds.cents(total()))throw Error('El importe no coincide con las obligaciones seleccionadas.');
   const beneficiaries=[...new Set(selected.map(x=>x.item.recipient))],category=selected[0].item.category;
   OrdenFunds.addMovement(ledger,{type,date:dt,currency:'PEN',method,account:$('account').value,operation:op,notes:$('notes').value.trim(),total:expected,concept:catalog,contact:beneficiaries.length===1?beneficiaries[0]:beneficiaries.length+' beneficiarios',document:[...new Set(links.map(x=>x.ref).filter(Boolean))].slice(0,3).join(', ')||category,allocations:[],rows:rows.map(r=>({...r})),attachments:attachments.map(f=>({name:f.name,size:f.size})),hrCompany:company,hrLinks:links,registrationType:'personal',ordinary:true,status:'active'});
   OrdenFunds.write(ledger);accountSaved=true;modal.close();syncFunds();showToast('Movimiento de Personal registrado.');
  }catch(e){error(e.message)}
 };
 modal.addEventListener('close',()=>{if(!personalPayContext)return;clearPersonalForm();$('save').disabled=false;});
 function personalLayout(){
  if(!personalPayContext||!modal.open)return;
  let outer=null,frame=null;
  try{if(window.frameElement){outer=visibleRect(parent);frame=window.frameElement.getBoundingClientRect()}}catch{}
  const rect=personalDialogBounds(visibleRect(window),outer,frame);
  for(const k of ['top','left','width','height'])modal.style.setProperty('--personal-modal-'+k,rect[k]+'px');
  modal.scrollTop=0;
 }
 let personalLayoutRAF=0;
 function schedulePersonalLayout(){if(!personalPayContext||!modal.open||personalLayoutRAF)return;personalLayoutRAF=requestAnimationFrame(()=>{personalLayoutRAF=0;personalLayout()})}
 window.addEventListener('resize',schedulePersonalLayout);window.visualViewport?.addEventListener('resize',schedulePersonalLayout);window.visualViewport?.addEventListener('scroll',schedulePersonalLayout);
 try{if(parent!==window){parent.addEventListener('resize',schedulePersonalLayout);parent.visualViewport?.addEventListener('resize',schedulePersonalLayout);parent.visualViewport?.addEventListener('scroll',schedulePersonalLayout);if(window.frameElement)new ResizeObserver(schedulePersonalLayout).observe(window.frameElement)}}catch{}

 const personalStyle=document.createElement('style');personalStyle.textContent='body #modal #personalMode[hidden]{display:none!important}body.personal-modal-only #modal[open]{position:fixed;inset:auto;top:var(--personal-modal-top,12px);left:var(--personal-modal-left,12px);margin:0;width:var(--personal-modal-width,calc(100% - 24px));height:var(--personal-modal-height,calc(100vh - 24px));max-width:none;max-height:none;min-height:0;display:grid;grid-template-rows:auto minmax(0,1fr) auto;overflow:hidden;overflow:clip;animation:none;transform:none}body.personal-modal-only #modal>.modalhead,body.personal-modal-only #modal>.modalfoot{min-width:0;position:relative;flex:none}body.personal-modal-only #modal>.modalhead .close{flex-shrink:0}body.personal-modal-only #modal>.modalbody{min-width:0;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}body.personal-modal-only.account-modal-only:not(.dashboard-modal-only) .modegrid .mode:not(#personalMode){display:none!important}body.personal-modal-only.account-modal-only .modegrid #personalMode{display:flex!important;cursor:default}body.personal-source-only .modegrid{grid-template-columns:1fr!important}body.personal-modal-only #personalPaySection{min-width:0}@media(max-height:540px){body.personal-modal-only #modal>.modalhead,body.personal-modal-only #modal>.modalfoot{padding-block:8px}body.personal-modal-only #modal>.modalhead h2{font-size:18px}body.personal-modal-only #modal>.modalfoot .totalbox{padding-block:5px}}.personal-pay-filters{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.6fr);gap:12px}.personal-pay-filters .field,.personal-catalog{min-width:0}.personal-pay-filters input,.personal-pay-filters select,.personal-catalog select{width:100%;min-width:0;min-height:40px}.personal-pay-tools{display:flex;gap:7px;flex-wrap:wrap;margin:10px 0}.personal-pay-scroll{max-height:340px;overflow:auto;border:1px solid var(--line);border-radius:9px}.personal-pay-table{width:100%;table-layout:fixed;border-collapse:collapse}.personal-pay-table th{position:sticky;top:0;background:#f7f8fa;color:#64748b;font-size:11px;padding:10px 6px;text-align:left;z-index:1}.personal-pay-table th:first-child{width:40px}.personal-pay-table th:nth-child(3),.personal-pay-table th:nth-child(4){width:25%}.personal-pay-table td{padding:9px 7px;border-top:1px solid #edf0f4;vertical-align:middle;overflow-wrap:anywhere}.personal-pay-table td small{display:block;color:var(--muted);font-size:11px;margin-top:3px}.personal-pay-table input[type=checkbox]{width:18px;height:18px;min-height:0;accent-color:var(--accent);margin:0}.personal-pay-table input[type=number]{width:100%;min-width:0;padding:8px;min-height:38px;text-align:right}.personal-pay-table input:disabled{opacity:.65}.personal-pay-balance{text-align:right;white-space:nowrap}.personal-pay-chosen{background:#f8fafc}.personal-pay-caption{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:9px 0;color:var(--muted);font-size:12px}.personal-pay-caption strong{color:var(--ink)}.personal-catalog{margin-top:10px}.personal-source-only .personal-check-col{display:none}.personal-source-only .personal-pay-table th:nth-child(2){width:50%}@media(max-width:700px){.personal-pay-filters{grid-template-columns:repeat(2,minmax(0,1fr))}.personal-pay-filters .field:last-child{grid-column:1/-1}.personal-pay-table th:nth-child(3),.personal-pay-table th:nth-child(4){width:27%}.personal-pay-table td{padding:8px 5px}}@media(max-width:599px){body.personal-modal-only #modal[open]{border-radius:0}.personal-pay-scroll{max-height:330px}.personal-pay-table,.personal-pay-table tbody{display:block}.personal-pay-table thead{display:none}.personal-pay-table tr{display:grid;grid-template-columns:32px minmax(0,1fr) minmax(0,1fr);gap:8px;padding:10px;border-top:1px solid var(--line)}.personal-pay-table td{border:0;padding:0}.personal-pay-name{grid-column:2/-1}.personal-pay-balance{grid-column:2;text-align:left;white-space:normal}.personal-pay-amount{grid-column:3}.personal-pay-table td[data-label]:before{content:attr(data-label);display:block;color:var(--muted);font-size:11px;margin-bottom:4px}.personal-pay-table td.empty{grid-column:1/-1}.personal-source-only .personal-pay-table tr{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.personal-source-only .personal-pay-name{grid-column:1/-1}.personal-source-only .personal-pay-balance{grid-column:1}.personal-source-only .personal-pay-amount{grid-column:2}}';document.head.append(personalStyle);
 syncFunds();
 `;
 new vm.Script(code);
 h=h.replace('m.branch,methods[m.method]].join','m.branch,methods[m.method],...(m.hrLinks||[]).flatMap(x=>[x.label,x.ref,x.period,x.category,x.catalogConcept,x.employee,"Personal",x.kind==="payroll"?"Planilla":x.kind==="honorarios"?"Honorarios RH":""])].join');
 h=h.replace('</body>','<script>'+code+'</script></body>');
 // Avoid shared-mode labels restored incorrectly on ordinary payments: openForm resets all title labels.
 v.movimientos=h;
 // Existing route aliases share the same movements iframe. Other rendered views remain unchanged.
 return s.replace(line,()=> 'const views='+JSON.stringify(v).replace(/</g,'\\u003c')+';');
}

module.exports.visibleRect=visibleRect;
module.exports.personalDialogBounds=personalDialogBounds;
