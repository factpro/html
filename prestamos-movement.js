/* Append to existing Movimientos iframe; preserve Personal and ordinary movement logic. */
let loanPayContext=null;
const beforeLoanSync=syncFunds;
syncFunds=function(){beforeLoanSync();const raw=OrdenFunds.read();movements=movements.filter(m=>!m.loanLink||String(m.loanCompany)===parent.OrdenBusinessLoans.company());for(let m of movements)if(m.loanLink){m.status=raw.movements.find(x=>x.id===m.id)?.status||'active';m.mode='loan'}renderList()};
const beforeLoanVoid=voidMovement;
voidMovement=function(m){if(!m.loanLink)return beforeLoanVoid(m);let reason=prompt('Motivo de anulación del movimiento de préstamo. No se devuelve dinero real.');if(!reason?.trim())return;try{parent.OrdenBusinessLoans.voidMovement(m.id,reason);syncFunds();showToast('Movimiento anulado; préstamo y reportes actualizados.')}catch(e){showToast(e.message)}};
const beforeLoanSetMode=setMode;
setMode=function(m){if(!loanPayContext)return beforeLoanSetMode(m)};
window.OrdenOpenLoanMovement=(t,ctx)=>{
 if(!ctx?.loan||!['in','out'].includes(t)||modal.open)return false;
 syncFunds();openForm(t);if(!modal.open)return false;
 document.body.classList.add('account-modal-only','loan-modal-only');accountSaved=false;setMode('direct');loanPayContext=ctx;
 $('currency').value=ctx.currency;$('currency').disabled=true;updateMethod(true);for(let o of [...$('method').options])if(o.value&&!['cash','bcp','interbank','bbva','bcpusd','interbankusd'].includes(o.value))o.remove();
 $('contactLabel').textContent='Acreedor';$('contact').append(new Option(ctx.creditor,'LOAN_CREDITOR'));$('contact').value='LOAN_CREDITOR';$('contact').disabled=true;
 $('modalSub').textContent='Movimiento de financiación vinculado al préstamo. Registra únicamente el efectivo recibido o pagado.';
 $('directTitle').textContent=t==='in'?'Desembolso recibido':'Pago de préstamo';$('conceptTitle').textContent='Desglose del financiamiento';
 $('refundMode').hidden=true;
 const label={capital:'Amortización de capital',interest:'Intereses de préstamo',insurance:'Seguro',fees:'Comisiones',late:'Mora'};
 rows=ctx.kind==='fund'?[{name:'Desembolso de préstamo',qty:1,price:ctx.amount/100,discount:0,discountType:'money'}]:Object.entries(ctx.parts).filter(([,v])=>v>0).map(([k,v])=>({name:label[k],qty:1,price:v/100,discount:0,discountType:'money'}));
 renderRows();for(let el of document.querySelectorAll('#conceptBody input,#conceptBody select,#conceptBody button,#conceptPicker,.mode'))el.disabled=true;return true;
};
const beforeLoanSubmit=$('movementForm').onsubmit;
$('movementForm').onsubmit=e=>{
 if(!loanPayContext)return beforeLoanSubmit(e);e.preventDefault();clearError();
 try{const ctx=loanPayContext,dt=$('date').value,currency=$('currency').value,methodKey=$('method').value,method=methods[methodKey],op=$('operation').value.trim();
 if(!['cash','bcp','interbank','bbva','bcpusd','interbankusd'].includes(methodKey))throw Error('Selecciona una cuenta bancaria o caja compatible con el préstamo.');
 if(!$('account').value||!method||!dt)throw Error('Selecciona método, cuenta y fecha.');
 if(methodKey!=='cash'&&!op)throw Error('Indica el número de operación bancaria.');
 const rate=currency==='USD'?Number($('rate').value):1;if(!Number.isFinite(rate)||rate<=0)throw Error('Indica el tipo de cambio real.');
 let expected=parent.OrdenBusinessLoans.validate(ctx,type,dt,currency),g=OrdenFunds.read();
 if(expected!==OrdenFunds.cents(total()))throw Error('El importe no coincide con los componentes del préstamo.');
 OrdenFunds.addMovement(g,{type,date:dt,currency,rate,method,account:$('account').value,operation:op,notes:$('notes').value.trim(),total:expected,concept:ctx.kind==='fund'?'Préstamo recibido':ctx.kind==='prepay'?'Amortización extraordinaria':'Pago de préstamo',contact:ctx.creditor,document:ctx.ref,allocations:[],rows:rows.map(r=>({...r})),attachments:attachments.map(f=>({name:f.name,size:f.size})),loanCompany:ctx.company,loanLink:{loan:ctx.loan,kind:ctx.kind,installment:ctx.installment,parts:ctx.parts,revision:ctx.revision,token:ctx.token},ordinary:true,status:'active'});
 OrdenFunds.write(g);accountSaved=true;modal.close();syncFunds();showToast('Movimiento vinculado al préstamo registrado.');
 }catch(err){error(err.message)}
};
modal.addEventListener('close',()=>{if(!loanPayContext)return;loanPayContext=null;document.body.classList.remove('loan-modal-only');$('currency').disabled=false;$('contact').disabled=false;$('conceptPicker').disabled=false;for(let el of document.querySelectorAll('.mode'))el.disabled=false});
const loanCss=document.createElement('style');loanCss.textContent='.loan-modal-only .mode,.loan-modal-only #conceptPicker,.loan-modal-only #conceptBody button,.loan-modal-only #conceptBody select{pointer-events:none}.loan-modal-only #conceptBody input:disabled{opacity:1;background:#f7f8fa;color:inherit}';document.head.append(loanCss);
syncFunds();
