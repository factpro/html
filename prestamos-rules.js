/* Orden · préstamos empresariales. Importes monetarios en centavos. Demo financiera, no cálculo contractual certificado. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.OrdenLoanRules=factory()})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';
const parts=['capital','interest','insurance','fees','late'];
const sum=(a,f=x=>x)=>a.reduce((t,x)=>t+f(x),0);
function cents(x){if(x===''||x===null||x===undefined)return 0;let n=typeof x==='string'?Number(x.trim().replace(/,/g,'')):Number(x);if(!Number.isFinite(n)||n<0||n>1e10)throw Error('Importe no válido.');return Math.round((n+Number.EPSILON)*100)}
function validMoney(x){return Number.isSafeInteger(x)&&x>=0}
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Lima'}).format(new Date());
function dateOK(s){return /^\d{4}-\d{2}-\d{2}$/.test(s||'')&&!isNaN(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s}
function addMonths(s,n){let [y,m,d]=s.split('-').map(Number),a=new Date(Date.UTC(y,m-1+n,1)),last=new Date(Date.UTC(a.getUTCFullYear(),a.getUTCMonth()+1,0)).getUTCDate();a.setUTCDate(Math.min(d,last));return a.toISOString().slice(0,10)}
function days(a,b){return Math.round((Date.parse(b)-Date.parse(a))/864e5)}
function addDays(d,n){return new Date(Date.parse(d)+n*864e5).toISOString().slice(0,10)}
function rateFor(rate,kind,frequency=12){if(!Number.isFinite(rate)||rate<0||rate>1000)throw Error('Tasa fuera del rango de demostración (0 a 1,000%).');let r=rate/100;if(kind==='TEM')return Math.expm1(Math.log1p(r)*12/frequency);if(kind==='TNA')return r/frequency;if(kind==='TEA')return Math.expm1(Math.log1p(r)/frequency);throw Error('Seleccione una tasa válida.')}
function annualRate(rate,kind,frequency){return Math.expm1(Math.log1p(rateFor(rate,kind,frequency))*frequency)}
function calc(o){
 let {principal,start,first,count,rate=0,rateKind='TEA',system='french',frequency='monthly',dayBasis=0,insurance=0,insuranceRate=0,fees=0,grace=0}=o;
 if(!validMoney(principal)||!principal||!Number.isInteger(count)||count<1||count>360||!dateOK(start)||!dateOK(first)||first<start||!Number.isInteger(grace)||grace<0||grace>=count||!['french','constant','bullet'].includes(system)||!['monthly','quarterly','annual','weekly','biweekly'].includes(frequency)||![0,360,365].includes(dayBasis)||!validMoney(insurance)||!validMoney(fees)||!Number.isFinite(insuranceRate)||insuranceRate<0||insuranceRate>100)throw Error('Revisa capital, fechas, número de cuotas, carencia, método, cargos y frecuencia.');
 if(dayBasis&&grace&&system==='bullet')throw Error('La carencia de capital no aplica al método de pago único al final.');
 const freq={monthly:12,quarterly:4,annual:1,weekly:52,biweekly:26}[frequency],base=rateFor(rate,rateKind,freq),annual=annualRate(rate,rateKind,freq);
 const ds=Array.from({length:count},(_,i)=>frequency==='weekly'?addDays(first,7*i):frequency==='biweekly'?addDays(first,14*i):addMonths(first,i*({monthly:1,quarterly:3,annual:12}[frequency])));
 const rates=ds.map((d,i)=>dayBasis?Math.expm1(Math.log1p(annual)*days(i?ds[i-1]:start,d)/dayBasis):base);
 const amortRates=rates.slice(grace),discounts=amortRates.reduce((a,r)=>{a.product*=1+r;a.total+=1/a.product;return a},{product:1,total:0});
 const quota=Math.round(principal/discounts.total);let rest=principal;
 const rows=ds.map((date,i)=>{let interest=Math.round(rest*rates[i]),ins=insurance+Math.round(rest*insuranceRate/100),capital=i<grace?0:i===count-1?rest:system==='bullet'?0:system==='constant'?Math.min(rest,Math.round(principal/(count-grace))):Math.min(rest,Math.max(0,quota-interest));rest-=capital;return{id:'q'+(i+1),date,capital,interest,insurance:ins,fees,late:0}});
 if(sum(rows,x=>x.capital)!==principal)throw Error('Error de cuadre de capital.');
 return rows;
}
function csv(input){let rows=String(input||'').trim().split(/\r?\n/).filter(x=>x.trim()).map((line,i)=>{let a=line.trim().split(/[;\t]/);if(a.length===1)a=line.trim().split(',');if(!dateOK(a[0]?.trim())){if(i===0&&/fecha/i.test(a[0]))return null;throw Error('Fecha inválida en línea '+(i+1)+'. Use AAAA-MM-DD.')}if(a.length<3||a.length>6)throw Error('Cada fila requiere fecha, capital, interés y opcionalmente seguro, comisión, mora.');let row={id:'q'+(i+1),date:a[0].trim()};parts.forEach((p,j)=>row[p]=cents(a[j+1]||0));return row}).filter(Boolean);return rows}
function scheduleCheck(rows,principal,start){if(!Array.isArray(rows)||!rows.length||rows.length>360)throw Error('Registra entre 1 y 360 cuotas.');let prev=start,ids=new Set;for(let r of rows){if(!dateOK(r.date)||r.date<prev||ids.has(r.id)||parts.some(p=>!validMoney(r[p]||0))||!sum(parts,p=>r[p]||0))throw Error('Fechas, importes o número de cuota inválidos.');prev=r.date;ids.add(r.id)}let total=sum(rows,r=>r.capital);if(total!==principal)throw Error('El capital del cronograma ('+(total/100).toFixed(2)+') no cuadra con el capital pendiente ('+(principal/100).toFixed(2)+'). Ajusta las cuotas según el banco.');return true}
function activeMoves(ledger,company,loan){return(ledger.movements||[]).filter(m=>String(m.loanCompany)===String(company)&&m.loanLink?.loan===loan&&m.status!=='void')}
function funding(ledger,c,l){return l.origin==='existing'||l.origin==='refi'||activeMoves(ledger,c,l.id).some(m=>m.loanLink.kind==='fund')}
function paidParts(ledger,c,l,id){const a={capital:0,interest:0,insurance:0,fees:0,late:0};for(let m of activeMoves(ledger,c,l.id).filter(m=>m.loanLink.kind==='payment'&&m.loanLink.installment===id))for(let p of parts)a[p]+=m.loanLink.parts[p]||0;return a}
function remParts(ledger,c,l,row){let paid=paidParts(ledger,c,l,row.id);return Object.fromEntries(parts.map(p=>[p,Math.max(0,(row[p]||0)-paid[p])]))}
function balance(ledger,c,l,asOf='9999-12-31'){if(l.status==='Anulado'||l.status==='Borrador'||l.date>asOf||l.refinancedAt&&l.refinancedAt<=asOf)return 0;const ms=activeMoves(ledger,c,l.id).filter(m=>m.date<=asOf);if(l.origin==='new'&&!ms.some(m=>m.loanLink.kind==='fund'))return 0;return Math.max(0,l.principal-sum(ms.filter(m=>m.loanLink.kind==='payment'||m.loanLink.kind==='prepay'),m=>m.loanLink.parts.capital||0))}
function status(ledger,c,l){if(['Anulado','Borrador'].includes(l.status))return l.status;if(l.refinancedAt)return 'Refinanciado';if(!funding(ledger,c,l))return 'Por desembolsar';let b=balance(ledger,c,l),due=sum(l.rows,r=>sum(parts,p=>remParts(ledger,c,l,r)[p]));return b<=0&&!due?'Pagado':l.needsSchedule?'Por reprogramar':'Vigente'}
function openRows(ledger,c,l){if(!['Vigente','Por reprogramar'].includes(status(ledger,c,l))||l.needsSchedule)return [];return l.rows.map(r=>({...r,remaining:remParts(ledger,c,l,r)})).filter(r=>sum(parts,p=>r.remaining[p])>0)}
function validate(loans,ledger,company,ctx,type,date,currency){
 let l=loans.find(x=>x.id===ctx.loan);if(!l||String(ctx.company)!==String(company)||currency!==l.currency||!dateOK(date)||date>today()||date<l.date)throw Error('Empresa, moneda o fecha de movimiento no válida.');
 const ms=activeMoves(ledger,company,l.id),s=status(ledger,company,l);
 if(!ctx.token||ms.some(m=>m.loanLink.token===ctx.token))throw Error('Este movimiento ya se registró.');
 if(ctx.kind==='fund'){if(type!=='in'||l.status==='Anulado'||l.status==='Borrador'||l.refinancedAt||!['new','refi'].includes(l.origin)||ms.some(m=>m.loanLink.kind==='fund')||!validMoney(l.cash)||l.cash<=0)throw Error('Desembolso no disponible o duplicado.');if(l.origin==='new'&&s!=='Por desembolsar')throw Error('Préstamo ya desembolsado.');return l.cash}
 if((ctx.kind!=='payment'&&ctx.kind!=='prepay')||type!=='out'||!funding(ledger,company,l)||!['Vigente','Por reprogramar'].includes(s))throw Error('Este préstamo no admite pagos.');
 if(l.needsSchedule)throw Error('Registra primero el cronograma reprogramado.');
 if(parts.some(p=>!validMoney(ctx.parts?.[p]||0)))throw Error('Componentes de pago inválidos.');
 if(ctx.kind==='payment'){let row=l.rows.find(r=>r.id===ctx.installment);if(!row)throw Error('Cuota no disponible.');let remaining=remParts(ledger,company,l,row);if(parts.some(p=>(ctx.parts[p]||0)>remaining[p]))throw Error('El pago supera el saldo de un componente de la cuota.');}
 if(ctx.kind==='prepay'&&!(ctx.parts.capital>0))throw Error('La amortización extraordinaria debe incluir capital.');
 if((ctx.parts.capital||0)>balance(ledger,company,l))throw Error('El capital supera la deuda pendiente.');let n=sum(parts,p=>ctx.parts[p]||0);if(!n)throw Error('El pago debe ser mayor a cero.');return n
}
// Estimated annual internal rate from actual net cash and scheduled dates; not a regulatory TCEA certificate.
function estimatedAnnualCost(net,start,rows){if(!validMoney(net)||net<=0||!dateOK(start)||!rows.length||rows.some(r=>!dateOK(r.date)||r.date<=start))return null;let npv=x=>rows.reduce((s,r)=>s+sum(['capital','interest','insurance','fees'],p=>r[p]||0)/Math.pow(1+x,days(start,r.date)/365),0)-net;let lo=0,hi=1;if(npv(lo)<-0.005)return null;if(Math.abs(npv(lo))<0.005)return 0;while(npv(hi)>0&&hi<1e6)hi=2*hi+1;if(npv(hi)>0)return null;for(let i=0;i<100;i++){let mid=(lo+hi)/2;if(npv(mid)>0)lo=mid;else hi=mid}return (hi+lo)/2}
function revise(l,ledger,c,newRows,date){if(!dateOK(date)||date<l.date||date>today()||!funding(ledger,c,l)||l.refinancedAt||l.status==='Anulado')throw Error('Reprogramación no disponible.');
 let capital=balance(ledger,c,l);if(capital===0){if(newRows.length)throw Error('No queda capital por amortizar.');if(sum(openRows(ledger,c,l),r=>sum(parts,p=>r.remaining[p]))&&!l.needsSchedule)throw Error('Existen cargos pendientes; paga o registra la liquidación del acreedor.');}else scheduleCheck(newRows,capital,'1900-01-01');
 let rev=(l.revision||0)+1;return {...l,rows:newRows.map((r,i)=>({...r,id:'r'+rev+'q'+(i+1)})),revision:rev,needsSchedule:false,history:[...(l.history||[]),{date,revision:l.revision||0,rows:l.rows,reason:'Cronograma sustituido'}]}}
return {parts,sum,cents,today,dateOK,addMonths,rateFor,annualRate,estimatedAnnualCost,calc,csv,scheduleCheck,activeMoves,funding,paidParts,remParts,balance,status,openRows,validate,revise}
});
