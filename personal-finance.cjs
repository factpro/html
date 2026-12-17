const fs=require('node:fs'),vm=require('node:vm');
module.exports=function(s){
 const rules=fs.readFileSync(__dirname+'/personal-rules.js','utf8');
 const host=rules+`
 window.OrdenHRFinance={
  read(){try{return JSON.parse(window.OrdenDemoStore.get('orden-funds-demo-v4')||'{}')}catch{return {}}},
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
 // On closing shared modal, notify Personal to refresh its payment detail (and refresh list).
 s=s.replace("if(saved)origin?.contentWindow.toast?.(currentRoute==='pagos'?'Egreso registrado. Saldo actualizado.':'Ingreso registrado. Saldo actualizado.')","if(currentRoute.startsWith('rrhh-'))origin?.contentWindow.pAfterMovement?.(saved);else if(saved)origin?.contentWindow.toast?.(currentRoute==='pagos'?'Egreso registrado. Saldo actualizado.':'Ingreso registrado. Saldo actualizado.')");
 const line=s.split('\n').find(x=>x.startsWith('const views=')),v=JSON.parse(line.slice(12,line.lastIndexOf('};')+1));let h=v.movimientos;
 const code=`
 let personalPayContext=null;
 const personalSyncFunds=syncFunds;
 syncFunds=function(){personalSyncFunds();movements=movements.filter(m=>!m.hrLinks||m.hrCompany===parent.OrdenHR?.company());const raw=OrdenFunds.read();for(let m of movements)if(m.hrLinks){m.status=raw.movements.find(x=>x.id===m.id)?.status||'active';m.mode='personal'}renderList()};
 const personalRowHTML=rowHTML;
 rowHTML=function(m){return personalRowHTML(m).replace(m.hrLinks?'Vinculado':'__NO_MATCH__','Personal · Vinculado')};
 const personalVoid=voidMovement;
 voidMovement=function(m){if(!m.hrLinks)return personalVoid(m);if(!confirm('¿Anular este movimiento de Personal? Se reabrirán los saldos relacionados. No se revierte una transferencia bancaria real.'))return;try{parent.OrdenHRFinance.void(m.id);syncFunds();showToast('Movimiento anulado. Saldo de Personal actualizado.')}catch(e){showToast(e.message)}};
 const personalSetMode=setMode;
 setMode=function(m){if(personalPayContext)return;return personalSetMode(m)};
 window.OrdenOpenPersonalMovement=(t,context)=>{
  if(!['in','out'].includes(t)||!context?.links?.length||modal.open)return false;
  syncFunds();openForm(t);if(!modal.open)return false;
  document.body.classList.add('account-modal-only','personal-modal-only');accountSaved=false;setMode('direct');
  personalPayContext=context;$('currency').value='PEN';$('currency').disabled=true;updateMethod(true);$('contact').disabled=true;
  $('contactLabel').textContent='Origen';$('contact').append(new Option('Personal','PERSONAL'));$('contact').value='PERSONAL';
  $('modalSub').textContent='Movimiento vinculado a Personal. Registra únicamente dinero efectivamente entregado o recibido.';
  $('directTitle').textContent='Conceptos de Personal';$('conceptTitle').textContent='Trabajadores / conceptos vinculados';
  rows=context.links.map(x=>({name:x.label,qty:1,price:x.cents/100,discount:0,discountType:'money',note:x.detail||''}));
  renderRows();
  for(let el of document.querySelectorAll('#conceptBody input,#conceptBody select,#conceptBody button,#conceptPicker,.mode'))el.disabled=true;
  return true;
 };
 const oldPersonalSubmit=$('movementForm').onsubmit;
 $('movementForm').onsubmit=e=>{
  if(!personalPayContext)return oldPersonalSubmit(e);e.preventDefault();clearError();
  try{
   const {company,links}=personalPayContext,dt=$('date').value,method=methods[$('method').value],op=$('operation').value.trim();
   if(!$('account').value||!method||!dt)throw Error('Selecciona método, cuenta y fecha.');
   if($('method').value!=='cash'&&!op)throw Error('Indica la referencia de la operación bancaria.');
   const expected=parent.OrdenHRFinance.validate(links,type,dt,company),ledger=OrdenFunds.read();
   if(expected!==OrdenFunds.cents(total()))throw Error('El importe no coincide con las obligaciones seleccionadas.');
   OrdenFunds.addMovement(ledger,{type,date:dt,currency:'PEN',method,account:$('account').value,operation:op,notes:$('notes').value.trim(),total:expected,concept:links.length>1?'Personal · pago masivo':links[0].label,contact:'Personal',document:links.map(x=>x.ref).filter(Boolean).slice(0,3).join(', ')||'Personal',allocations:[],rows:rows.map(r=>({...r})),attachments:attachments.map(f=>({name:f.name,size:f.size})),hrCompany:company,hrLinks:links.map(x=>({...x})),ordinary:true,status:'active'});
   OrdenFunds.write(ledger);accountSaved=true;modal.close();syncFunds();showToast('Movimiento de Personal registrado.');
  }catch(e){error(e.message)}
 };
 modal.addEventListener('close',()=>{if(!personalPayContext)return;personalPayContext=null;document.body.classList.remove('personal-modal-only');$('currency').disabled=false;$('contact').disabled=false;$('conceptPicker').disabled=false;for(let el of document.querySelectorAll('.mode'))el.disabled=false;});
 const personalStyle=document.createElement('style');personalStyle.textContent='.personal-modal-only .mode,.personal-modal-only #conceptPicker,.personal-modal-only #conceptBody [data-remove],.personal-modal-only #conceptBody [data-key="qty"],.personal-modal-only #conceptBody [data-key="discount"],.personal-modal-only #conceptBody [data-key="discountType"]{pointer-events:none}.personal-modal-only #conceptBody input:disabled{opacity:1;color:inherit;background:#f7f8fa}';document.head.append(personalStyle);
 syncFunds();
 `;
 new vm.Script(code);
 h=h.replace('</body>','<script>'+code+'</script></body>');
 // Avoid shared-mode labels restored incorrectly on ordinary payments: openForm resets all title labels.
 v.movimientos=h;
 // Existing route aliases share the same movements iframe. Other rendered views remain unchanged.
 return s.replace(line,()=> 'const views='+JSON.stringify(v).replace(/</g,'\\u003c')+';');
}
