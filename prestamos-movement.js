/* Loan payments use the exact existing Movimientos form and ledger. */
let loanPayContext=null,loanPicking=false;
const LoanRules=parent.OrdenLoanRules;
const beforeLoanSync=syncFunds;
syncFunds=function(){beforeLoanSync();const raw=OrdenFunds.read();movements=movements.filter(m=>!m.loanLink||String(m.loanCompany)===parent.OrdenBusinessLoans.company());for(let m of movements)if(m.loanLink){m.status=raw.movements.find(x=>x.id===m.id)?.status||'active';m.mode='loan'}renderList()};
const beforeLoanVoid=voidMovement;
voidMovement=function(m){if(!m.loanLink)return beforeLoanVoid(m);let reason=prompt('Motivo de anulación del movimiento de préstamo. No se devuelve dinero real.');if(!reason?.trim())return;try{parent.OrdenBusinessLoans.voidMovement(m.id,reason);syncFunds();showToast('Movimiento anulado; préstamo y reportes actualizados.')}catch(e){showToast(e.message)}};
const priorLoanOp=opHTML;
opHTML=function(m){return m.loanLink?esc(m.operation||'—'):priorLoanOp(m)};
const priorLoanDetail=showDetail;
showDetail=function(i){priorLoanDetail(i);const m=movements[i];if(!m?.loanLink)return;let block=document.createElement('div');block.style.gridColumn='1 / -1';block.innerHTML='<span class="muted">Préstamo vinculado · desglose confirmado</span><strong>'+esc(m.contact||m.document)+'</strong>'+ (m.rows||[]).filter(r=>Number(r.price)>0).map(r=>'<div>'+esc(r.name)+' · '+fmt(Number(r.price),m.currency)+'</div>').join('');$('detailBody').append(block)};
window.OrdenShowLoanMovementDetails=id=>{syncFunds();let i=movements.findIndex(m=>m.id===id&&m.loanLink);if(i>=0)showDetail(i)};
const loanMode=document.createElement('button');loanMode.type='button';loanMode.id='loanMode';loanMode.className='mode';loanMode.hidden=true;loanMode.innerHTML='<svg><use href="#wallet"></use></svg><span><strong>Pago de préstamo</strong><small>Vincular cuota pendiente</small></span><i class="dot"></i>';
document.querySelector('.mode[data-mode="direct"]').after(loanMode);
const loanPick=document.createElement('section');loanPick.className='section';loanPick.hidden=true;loanPick.id='loanPick';
loanPick.innerHTML='<div class="sectiontitle">Préstamo vinculado</div><div id="loanPickField" class="field"><label for="loanSelect">Préstamo y cuota pendiente</label><select id="loanSelect"></select></div><small id="loanInfo" class="muted"></small>';
$('directSection').before(loanPick);
const priceHeader=$('conceptBody').closest('table').querySelector('thead th:nth-child(3)');
const originalPriceLabel=priceHeader.textContent;
const beforeLoanSetMode=setMode;
function clearLoanForm(){
 loanPayContext=null;loanPicking=false;loanPick.hidden=true;document.body.classList.remove('loan-modal-only');$('currency').disabled=false;$('contact').disabled=false;$('conceptPicker').disabled=false;$('addConcept').disabled=false;priceHeader.textContent=originalPriceLabel;$('loanSelect').disabled=false;for(let el of document.querySelectorAll('.mode'))el.disabled=false;
}
setMode=function(m){if(loanPayContext)return;loanPicking=false;loanPick.hidden=true;return beforeLoanSetMode(m)};
const ordinaryDirect=document.querySelector('.mode[data-mode="direct"]'),priorDirectClick=ordinaryDirect.onclick;
ordinaryDirect.onclick=e=>{if(loanPicking&&!loanPayContext){setMode('direct');return}return priorDirectClick?.(e)};
const previousLoanOpen=openForm;
openForm=function(t){if(!modal.open)clearLoanForm();previousLoanOpen(t);if(modal.open)loanMode.hidden=t!=='out'};
function activateLoan(ctx,fromPicker){
 beforeLoanSetMode('direct');loanPayContext=ctx;loanPicking=fromPicker;
 document.body.classList.add('loan-modal-only');
 $('currency').value=ctx.currency;$('currency').disabled=true;updateMethod(true);for(let o of [...$('method').options])if(o.value&&!['cash','bcp','interbank','bbva','bcpusd','interbankusd'].includes(o.value))o.remove();
 $('contactLabel').textContent='Acreedor';$('contact').append(new Option(ctx.creditor,'LOAN_CREDITOR'));$('contact').value='LOAN_CREDITOR';$('contact').disabled=true;
 $('modalSub').textContent=type==='in'?'Desembolso vinculado al préstamo. Registra únicamente el efectivo recibido.':'Egreso vinculado al préstamo. Edita los importes para realizar un pago parcial.';
 $('directTitle').textContent=type==='in'?'Desembolso recibido':'Egreso directo';$('conceptTitle').textContent='Desglose del financiamiento';
 $('refundMode').hidden=true;loanPick.hidden=false;$('loanPickField').hidden=!fromPicker;
 const loan=parent.OrdenBusinessLoans.read().find(l=>l.id===ctx.loan),row=loan?.rows.find(r=>r.id===ctx.installment);
 $('loanInfo').textContent=ctx.name+' · '+ctx.ref+(row?' · Vence '+datestr(row.date):ctx.kind==='prepay'?' · Amortización extraordinaria (requiere nuevo cronograma)':'')+' · '+(ctx.kind==='fund'?'Desembolso: ':'Saldo a pagar: ')+fmt(ctx.amount/100,ctx.currency)+(ctx.kind==='fund'?'':' · Modifica únicamente lo pagado. No se cambia el cronograma.');
 rows=LoanRules.paymentRows(ctx);renderRows();document.querySelectorAll('#conceptBody .docinfo').forEach((el,i)=>{let category=document.createElement('small');category.textContent=({loan:'Ingresos de financiación',principal:'Egresos de financiación · capital',interest:'Intereses y costos financieros'})[rows[i]?.flowCategory]||'';el.append(category)});priceHeader.textContent=type==='in'?'Importe recibido':'Importe a pagar';
 for(let el of document.querySelectorAll('#conceptBody input,#conceptBody select,#conceptBody button,#conceptPicker,#addConcept,.mode'))el.disabled=true;
 if(type==='out')for(let el of document.querySelectorAll('#conceptBody [data-key="price"]')){let r=rows[Number(el.dataset.i)];el.disabled=false;el.min='0';el.step='0.01';el.required=true;if(ctx.kind==='payment')el.max=String((ctx.parts[r.component]||0)/100);else if(r.component==='capital')el.max=String(ctx.parts.capital/100)}
 if(type==='out'){loanMode.hidden=false;for(let el of document.querySelectorAll('.mode')){el.classList.toggle('selected',el===loanMode);el.setAttribute('aria-pressed',String(el===loanMode))}}
}
loanMode.onclick=()=>{
 if(loanPayContext||type!=='out')return;
 if(rows.length&&!confirm('¿Cambiar a pago de préstamo? Se quitarán los conceptos actuales.'))return;
 beforeLoanSetMode('direct');loanPicking=true;$('directSection').hidden=true;loanPick.hidden=false;$('loanPickField').hidden=false;
 for(let el of document.querySelectorAll('.mode')){el.classList.toggle('selected',el===loanMode);el.setAttribute('aria-pressed',String(el===loanMode))}
 let due=parent.OrdenBusinessLoans.due();
 let select=$('loanSelect');select.replaceChildren(new Option('Seleccionar cuota pendiente…',''));
 due.forEach((r,i)=>select.append(new Option(r.name+' · '+r.creditor+' · '+datestr(r.date)+' · '+fmt(r.total/100,r.currency),String(i))));
 $('loanInfo').textContent=due.length?'Selecciona la cuota; los conceptos se completan automáticamente.':'No existen cuotas pendientes en esta empresa.';
 select.onchange=()=>{let r=due[Number(select.value)];if(!select.value||!r)return;try{let fresh=parent.OrdenBusinessLoans.due().find(x=>x.loan===r.loan&&x.id===r.id);if(!fresh)throw Error('La cuota ya no está pendiente.');activateLoan(parent.OrdenBusinessLoans.context({loan:fresh.loan,kind:'payment',installment:fresh.id,parts:fresh.parts,token:crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)}),true);select.disabled=true}catch(e){error(e.message)}};
};
window.OrdenOpenLoanMovement=(t,ctx)=>{
 if(!ctx?.loan||!['in','out'].includes(t)||modal.open)return false;
 syncFunds();openForm(t);if(!modal.open)return false;
 document.body.classList.add('account-modal-only');accountSaved=false;activateLoan(ctx,false);return true;
};
const beforeLoanSubmit=$('movementForm').onsubmit;
$('movementForm').onsubmit=e=>{
 if(!loanPayContext){if(loanPicking){e.preventDefault();error('Selecciona una cuota de préstamo pendiente.');return}return beforeLoanSubmit(e)}e.preventDefault();clearError();
 try{const ctx={...loanPayContext},dt=$('date').value,currency=$('currency').value,methodKey=$('method').value,method=methods[methodKey],op=$('operation').value.trim();
 if(!['cash','bcp','interbank','bbva','bcpusd','interbankusd'].includes(methodKey))throw Error('Selecciona una cuenta bancaria o caja compatible con el préstamo.');
 if(!$('account').value||!method||!dt)throw Error('Selecciona método, cuenta y fecha.');
 if(methodKey!=='cash'&&!op)throw Error('Indica el número de operación bancaria.');
 const rate=currency==='USD'?Number($('rate').value):1;if(!Number.isFinite(rate)||rate<=0)throw Error('Indica el tipo de cambio real.');
 if(ctx.kind!=='fund')ctx.parts=LoanRules.paymentParts(rows);
 let expected=parent.OrdenBusinessLoans.validate(ctx,type,dt,currency),g=OrdenFunds.read();
 if(expected!==OrdenFunds.cents(total()))throw Error('El importe no coincide con los componentes del préstamo.');
 OrdenFunds.addMovement(g,{type,date:dt,currency,rate,method,account:$('account').value,operation:op,notes:$('notes').value.trim(),total:expected,concept:ctx.kind==='fund'?'Préstamo recibido':ctx.kind==='prepay'?'Amortización extraordinaria':'Pago de préstamo',contact:ctx.creditor,document:ctx.ref,allocations:[],rows:rows.filter(r=>Number(r.price)>0).map(r=>({...r,price:Number(r.price)})),attachments:attachments.map(f=>({name:f.name,size:f.size})),loanCompany:ctx.company,loanLink:{loan:ctx.loan,kind:ctx.kind,installment:ctx.installment,parts:ctx.parts,revision:ctx.revision,scheduleEditVersion:ctx.scheduleEditVersion,token:ctx.token},ordinary:true,status:'active'});
 OrdenFunds.write(g);accountSaved=true;modal.close();syncFunds();showToast('Movimiento vinculado al préstamo registrado.');
 }catch(err){error(err.message)}
};
modal.addEventListener('close',()=>{if(!loanPayContext&&!loanPicking)return;clearLoanForm();$('loanSelect').disabled=false});
const loanCss=document.createElement('style');loanCss.textContent='.loan-modal-only .mode,.loan-modal-only #conceptBody button,.loan-modal-only #conceptBody select{pointer-events:none}.loan-modal-only #conceptBody input:disabled{opacity:1;background:#f7f8fa;color:inherit}.loan-modal-only #directSection .conceptbar{display:none}.loan-modal-only #directSection :is(th,td):is(:nth-child(2),:nth-child(4),:nth-child(6)){display:none}.loan-modal-only #conceptBody input.note{display:none}.loan-modal-only #conceptBody [data-key="price"]{width:100%;min-width:85px}.loan-modal-only #loanPick small{display:block;margin-top:6px}';document.head.append(loanCss);
syncFunds();
