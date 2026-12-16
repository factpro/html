const assert=require('node:assert/strict'),R=require('./personal-rules.js'),fs=require('node:fs'),vm=require('node:vm');
const c=1,reg='Microempresa (REMYPE)',small='Pequeña empresa (REMYPE)';
assert.equal(R.benefit({type:'Gratificación',regime:reg,base:1500,months:6,bonus:9}).net,0);
assert.equal(R.benefit({type:'Gratificación',regime:small,base:1500,months:6,bonus:9}).net,817.5);
assert.equal(R.benefit({type:'Gratificación',regime:'General',base:1500,months:6,bonus:9}).net,1635);
assert.equal(R.benefit({type:'CTS',regime:small,base:1625,months:6,priorCtsDays:0}).net,406.25);
assert.equal(R.benefit({type:'CTS',regime:small,base:1625,months:6,priorCtsDays:90}).net,0);
assert.equal(R.benefit({type:'CTS',regime:'General',base:1750,months:6}).net,875);
assert.equal(R.vacationTrunca(reg,1500,6,0),375);
assert.equal(R.vacationTrunca('General',1500,6,0),750);
assert.equal(R.fifthAnnual(38500,5500),0);assert.equal(R.fifthAnnual(66000,5500),2200);
let s={runs:[{id:'r',month:'2026-12',status:'Aprobada',lines:[{employee:'e1',base:1500,income:0,deduct:195,paid:0,payments:[]},{employee:'e2',base:1400,income:0,deduct:182,paid:0,payments:[]}]}],loans:[{id:'l',employee:'e1',amount:300,installment:100,firstMonth:'2026-12',date:'2026-12-01',status:'Pendiente',type:'Préstamo',rule:'PE-2026-12',applied:[]}],benefits:[{id:'b',employee:'e1',date:'2026-12-15',amount:817.50,status:'Aprobado'}]},ledger={movements:[]};
const link=(kind,id,employee,cents)=>({kind,id,employee,cents});
const d='2026-12-16';
function book(type,links,company=c){let total=R.validate(s,ledger,company,links,type,d),m={id:'mov'+ledger.movements.length,type,hrCompany:company,hrLinks:links,total,status:'active',date:d};ledger.movements.push(m);return m}
assert.equal(R.due(s,ledger,c,s.loans[0],'2026-12'),0);
const loan=book('out',[link('disbursement','l','e1',30000)]);assert.equal(R.due(s,ledger,c,s.loans[0],'2026-12'),100);
assert.throws(()=>book('out',[link('disbursement','l','e1',30000)]),/desembolso/);
s.loans[0].applied.push({run:'r',month:'2026-12',amount:100});assert.equal(R.loanBalance(s,ledger,c,s.loans[0]),200);assert.equal(R.canVoid(s,loan),false);
book('in',[link('recovery','l','e1',4000)]);assert.equal(R.loanBalance(s,ledger,c,s.loans[0]),160);assert.throws(()=>book('in',[link('recovery','l','e1',16001)]),/saldo/);
const batch=book('out',[link('payroll','r','e1',130500),link('payroll','r','e2',121800)]);assert.equal(batch.total,252300);assert.equal(R.paid(ledger,c,s.runs[0],s.runs[0].lines[0]),1305);assert.throws(()=>book('out',[link('payroll','r','e1',1)]),/saldo/);
assert.equal(R.paid(ledger,2,s.runs[0],s.runs[0].lines[0]),0);batch.status='void';assert.equal(R.paid(ledger,c,s.runs[0],s.runs[0].lines[0]),0);
book('out',[link('payroll','r','e1',50000)]);assert.equal(R.paid(ledger,c,s.runs[0],s.runs[0].lines[0]),500);assert.throws(()=>book('out',[link('payroll','r','e1',80501)]),/saldo/);
book('out',[link('benefit','b','e1',81750)]);assert.throws(()=>book('out',[link('benefit','b','e1',1)]),/saldo/);
assert.equal(R.intersect('2026-11-28','2026-12-03','2026-12-01','2026-12-31'),3);
const built=fs.readFileSync('dist/index.html','utf8'),line=built.split('\n').find(x=>x.startsWith('const views=')),v=JSON.parse(line.slice(12,line.lastIndexOf('};')+1));
assert.ok(v['rrhh-formulas'].includes('Arquitectura de módulos'));assert.ok(v.movimientos.includes('OrdenOpenPersonalMovement'));assert.ok(built.includes('pAfterMovement?.(saved)'));
for(const m of built.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)){if(m[1].trim())new vm.Script(m[1])}
console.log('Personal: matriz de régimen, CTS, gratificación, vacaciones, quinta anual, préstamos, pago masivo/individual, reversión, saldo, empresa y compilación correctos.');
