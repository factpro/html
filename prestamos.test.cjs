const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),R=require('./prestamos-rules.js');
const date=R.today(),first=R.addMonths(date,1);
const cfg={principal:1000000,start:date,first,count:12,rate:15,rateKind:'TEA',system:'french',frequency:'monthly',dayBasis:0,insurance:1000,insuranceRate:.05,fees:500,grace:0};
for(const frequency of ['monthly','quarterly','annual','weekly','biweekly'])for(const system of ['french','constant','bullet'])for(const dayBasis of [0,360,365]){const rows=R.calc({...cfg,system,frequency,dayBasis});assert.equal(R.sum(rows,r=>r.capital),cfg.principal);R.scheduleCheck(rows,cfg.principal,date);assert.equal(rows.length,12);assert.ok(rows.every(r=>R.parts.every(p=>Number.isSafeInteger(r[p])&&r[p]>=0)))}
const manual=R.csv('Fecha;Capital;Interés;Seguro;Comisión;Mora\n'+first+';750.25;10.50;4;3;0\n'+R.addMonths(first,1)+';249.75;5;0;0;0');assert.equal(R.sum(manual,r=>r.capital),100000);assert.throws(()=>R.scheduleCheck(manual,99999,date),/no cuadra/);assert.throws(()=>R.csv('2027-02-30;1;2'),/Fecha inválida/);assert.throws(()=>R.csv(first+';-5;1'),/Importe/);
assert.equal(R.addMonths('2028-01-31',1),'2028-02-29');assert.equal(R.addMonths('2027-01-31',1),'2027-02-28');assert.equal(R.rateFor(12,'TNA',12),.01);
const zero=R.calc({...cfg,principal:100000,count:3,rate:0,insurance:0,insuranceRate:0,fees:0});assert.equal(R.sum(zero,r=>r.capital),100000);assert.equal(R.sum(zero,r=>r.interest),0);assert.equal(R.estimatedAnnualCost(100000,date,zero),0);assert.ok(R.estimatedAnnualCost(980000,date,R.calc(cfg))>0);
const c='a',l={id:'loan1',origin:'new',principal:cfg.principal,original:cfg.principal,cash:980000,rows:R.calc(cfg),date,currency:'PEN',status:'Confirmado',revision:0},g={movements:[]},ls=[l];assert.equal(R.balance(g,c,l),0);assert.equal(R.status(g,c,l),'Por desembolsar');
function book(kind,parts={},installment=null,company=c){let ctx={loan:l.id,kind,parts,installment,company,token:'t'+g.movements.length,revision:0};let type=kind==='fund'?'in':'out';let total=R.validate(ls,g,c,ctx,type,date,'PEN');let m={id:'m'+g.movements.length,loanCompany:company,loanLink:{...ctx},type,date,total,currency:'PEN',status:'active'};g.movements.push(m);return m}
const f=book('fund');assert.equal(f.total,980000);assert.equal(R.balance(g,c,l),1000000);assert.throws(()=>book('fund'),/duplicado|desembolsado/);
let r=l.rows[0],p=book('payment',{capital:10000,interest:100},r.id);assert.equal(p.total,10100);assert.equal(R.balance(g,c,l),990000);assert.equal(R.remParts(g,c,l,r).capital,r.capital-10000);assert.throws(()=>book('payment',{capital:r.capital},r.id),/supera/);assert.throws(()=>book('payment',{capital:1},r.id,'other'),/Empresa/);assert.equal(R.balance(g,'other',l),0);
p.status='void';assert.equal(R.balance(g,c,l),1000000);assert.equal(R.remParts(g,c,l,r).capital,r.capital);
let pre=book('prepay',{capital:200000,fees:1000});assert.equal(pre.total,201000);assert.equal(R.balance(g,c,l),800000);l.needsSchedule=true;assert.throws(()=>book('payment',{capital:1},r.id),/cronograma/);let revised=R.revise(l,g,c,R.calc({...cfg,principal:800000}),date);assert.equal(revised.revision,1);assert.equal(R.sum(revised.rows,x=>x.capital),800000);assert.equal(revised.history.length,1);
const existing={...l,id:'old',origin:'existing',principal:600000,original:1000000,needsSchedule:false,rows:R.calc({...cfg,principal:600000})};assert.equal(R.balance(g,c,existing),600000);assert.equal(R.activeMoves(g,c,existing.id).length,0);
existing.refinancedAt=date;assert.equal(R.balance(g,c,existing),0);let refinanced={...existing,id:'new',origin:'refi',refinancedAt:null,principal:750000,cash:100000,rows:R.calc({...cfg,principal:750000})};assert.equal(R.balance(g,c,refinanced),750000);
// Synthetic bank schedule: reference balance and quota retained, operational cents reconciled.
const pasted=R.csv('Próximo vencimiento\tSaldo Capital\tAmortización\tInterés\tSeguro Desgravamen\tEnvío Físico de Estado de Cuenta\tCuota\n09/01/2027\t1,000.00\t499.99\t10.00\t1.00\t0.00\t511.00\n09/02/2027\t500.00\t500.00\t5.00\t0.50\t0.00\t505.50');
assert.equal(pasted[0].date,'2027-01-09');assert.equal(pasted[0].opening,100000);assert.equal(pasted[0].bankTotal,51100);assert.equal(R.bankMoney('1.234,56'),123456);assert.equal(R.bankMoney('S/ 1,234.56'),123456);assert.equal(R.bankMoney('0,50'),50);
assert.throws(()=>R.bankMoney('1,2,3'),/ambiguo/);assert.throws(()=>R.bankDate('31/02/2027'),/Fecha inválida/);assert.equal(R.bankReview(pasted,100000)[0].quotaDiff,1);
assert.throws(()=>R.scheduleCheck(pasted,100000,'2026-12-01'),/no cuadra/);
const fixed=R.reconcileBank(pasted,100000);assert.ok(R.scheduleCheck(fixed,100000,'2026-12-01'));assert.equal(fixed[0].capital,50000);assert.equal(fixed[0].bankOriginal.capital,49999);assert.equal(fixed[0].bankTotal,51100);assert.equal(R.sum(fixed,r=>R.sum(R.parts,p=>r[p])),101650);assert.equal(pasted[0].capital,49999);
assert.throws(()=>R.reconcileBank([{...pasted[0],capital:49000},pasted[1]],100000),/superior/);assert.throws(()=>R.scheduleCheck([{...fixed[0],bankTotal:51101},fixed[1]],100000,'2026-12-01'),/no cuadran/);
// 24 generated installments: TEA, date basis and exact integer capital.
const seeded=R.seedBank({...cfg,count:24,dayBasis:360});assert.equal(seeded.length,24);assert.equal(R.sum(seeded,r=>r.capital),cfg.principal);assert.ok(seeded.every(r=>r.estimated));assert.ok(R.scheduleCheck(seeded,cfg.principal,date));
const histRows=[{id:'h1',date:first,capital:50000,interest:1000,insurance:100,fees:0,late:0,opening:100000,bankTotal:51100,priorPaid:{capital:50000,interest:1000,insurance:100}},{id:'h2',date:R.addMonths(first,1),capital:50000,interest:500,insurance:50,fees:0,late:0,opening:50000,bankTotal:50550,priorPaid:{capital:20000,interest:100}}];
assert.equal(R.priorSum(histRows,'capital'),70000);assert.ok(R.scheduleCheck(histRows,30000,date));assert.throws(()=>R.scheduleCheck(histRows,100000,date),/no cuadra/);assert.throws(()=>R.priorCheck([{...histRows[0],priorPaid:{capital:50001}}]),/supera/);
const old={id:'hist',origin:'existing',principal:30000,original:100000,cash:0,rows:histRows,date,currency:'PEN',status:'Confirmado',revision:0},histLedger={movements:[]};
assert.equal(R.balance(histLedger,c,old),30000);assert.equal(R.openRows(histLedger,c,old).length,1);assert.equal(R.openRows(histLedger,c,old)[0].remaining.capital,30000);assert.equal(R.sum(R.parts,p=>R.openRows(histLedger,c,old)[0].remaining[p]),30450);
const hc={loan:'hist',kind:'payment',installment:'h2',company:c,token:'new-payment',parts:{capital:10000,interest:100},revision:0};
assert.equal(R.validate([old],histLedger,c,hc,'out',date,'PEN'),10100);
histLedger.movements.push({id:'hpay',loanCompany:c,loanLink:hc,type:'out',date,total:10100,currency:'PEN',status:'active'});
assert.equal(R.balance(histLedger,c,old),20000);assert.equal(R.openRows(histLedger,c,old)[0].remaining.capital,20000);assert.equal(R.sum(R.parts,p=>R.openRows(histLedger,c,old)[0].remaining[p]),20350);
assert.equal(R.activeMoves(histLedger,c,'hist').length,1);histLedger.movements[0].status='void';assert.equal(R.balance(histLedger,c,old),30000);assert.equal(R.openRows(histLedger,c,old)[0].remaining.capital,30000);
// The existing Egreso modal edits positive monetary components only. Stable cash categories; never expense principal.
const paymentCtx={kind:'payment',parts:{capital:30000,interest:400,insurance:50,fees:0,late:0}};
const paymentRows=R.paymentRows(paymentCtx);assert.equal(paymentRows.length,3);assert.deepEqual(paymentRows.map(r=>r.flowCategory),['principal','interest','interest']);
paymentRows[0].price='10.25';paymentRows[1].price='2.00';paymentRows[2].price='0';assert.deepEqual(R.paymentParts(paymentRows),{capital:1025,interest:200,insurance:0,fees:0,late:0});
assert.throws(()=>R.paymentParts([{component:'capital',price:'0.001'}]),/decimales/);assert.throws(()=>R.paymentParts([{component:'capital',price:'-1'}]),/negativos/);assert.equal(R.paymentRows({kind:'prepay',parts:{capital:10000}}).length,5);
const clean={...old,rows:[...histRows,{id:'h3',date:R.addMonths(first,2),capital:10000,interest:500,insurance:0,fees:0,late:0}],principal:40000,original:110000};
// Keep historical original bank values consistent with the extended schedule.
clean.rows=clean.rows.map((r,i)=>({...r,opening:[110000,60000,10000][i]}));
let proposed=structuredClone(clean.rows);proposed[2].interest=700;
let edited=R.editSchedule(clean,histLedger,c,proposed,date);assert.equal(edited.rows[2].interest,700);assert.equal(edited.rows[2].bankTotal,10700);assert.equal(edited.scheduleEdits.length,1);assert.equal(edited.rows[1].priorPaid.capital,20000);assert.equal(edited.scheduleEditVersion,1);assert.equal(R.balance(histLedger,c,edited),40000);
assert.throws(()=>R.editSchedule(clean,histLedger,c,clean.rows.map((r,i)=>i===0?{...r,interest:1200}:r),date),/no se puede editar/);
assert.throws(()=>R.editSchedule(clean,histLedger,c,clean.rows.map((r,i)=>i===1?{...r,date:R.addMonths(r.date,1)}:r),date),/no se puede editar/);
assert.throws(()=>R.editSchedule(clean,histLedger,c,clean.rows.map((r,i)=>i===2?{...r,capital:10001}:r),date),/no cuadra/);
assert.throws(()=>R.validate([edited],histLedger,c,{...hc,token:'next',scheduleEditVersion:0},'out',date,'PEN'),/cronograma cambió/);
const html=fs.readFileSync('dist/index.html','utf8'),line=html.split('\n').find(x=>x.startsWith('const views=')),views=JSON.parse(line.slice(12,line.lastIndexOf('};')+1));for(let [k,v] of Object.entries(views))for(let m of v.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(m[1].trim())new vm.Script(m[1]);for(let m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(m[1].trim())new vm.Script(m[1]);
assert.ok(views.prestamos.includes('Cronograma real del banco'));assert.ok(views.prestamos.includes('Pagos anteriores al corte'));assert.ok(views.prestamos.includes('orden-loan-documents-v1'));assert.ok(views.flujo.includes('Pagado antes del registro (sin caja)'));assert.ok(views.movimientos.includes('OrdenOpenLoanMovement'));assert.ok(views.movimientos.includes('Préstamo y cuota pendiente'));assert.ok(!views.prestamos.includes('Continuar a Egreso'));assert.ok(views.prestamos.includes('Las cuotas con pagos anteriores al corte'));assert.ok(views.bancos.includes('loanMovement'));assert.ok(views.flujo.includes('loanMovement'));assert.ok(views.balance.includes('impacto financiero'));assert.ok(views.pagos.includes("const accountType='out'"));assert.ok(views.pagos.includes('Cuotas de préstamos por pagar'));assert.ok(html.includes('data-view="prestamos"'));assert.ok(html.includes('V72.32'));
// Verify the cash-flow matrix and CSV summarize movements, but not opening/closing balances.
assert.ok(views.flujo.includes('Resumen del período'));
assert.ok(!views.flujo.includes('Total periodo'));
const cf=views.flujo;
const cfCell=cf.slice(cf.indexOf('function cell('),cf.indexOf('function row('));
const cfCsv=cf.slice(cf.indexOf('function csvRow('),cf.indexOf('function exportNode('));
const cfFixture={shownMonths:[10,11],valFor:(id,ms)=>ms.reduce((n,m)=>n+(m===10?10:129),0),selection:'',esc:String,sol:String,sign:String};
const cfContext=vm.createContext(cfFixture);
vm.runInContext(cfCell+'\n'+cfCsv,cfContext);
for(const id of ['opening','closing']){
 assert.match(cfContext.cell(id,[10,11],true,true),/No aplica.*—/);
 assert.match(cfContext.cell(id,[10],false,true),/>10<\/button>/);
 assert.equal(cfContext.csvRow(id,'Saldo').at(-1),'');
}
assert.match(cfContext.cell('net',[10,11],true),/>139<\/button>/);
assert.equal(cfContext.csvRow('net','Flujo neto').at(-1),'139.00');
console.log('Préstamos: 45 escenarios de cronograma, base 360/365, cuadre, TCEA estimada, pago parcial, anulación, amortización, revisión, refinanciación, aislamiento de empresa e integración compilada.');
