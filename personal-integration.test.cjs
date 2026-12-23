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


// UI regression: the shared first-row action bar moves the same node and only
// affects a direct listcard, keeping its existing controls and event handlers.
const ui=fs.readFileSync('personal-ui.js','utf8');
const toolbarFn=ui.slice(ui.indexOf('function pRaiseListToolbar('),ui.indexOf('const pRenderBeforeListToolbar='));
const raise=vm.runInNewContext(toolbarFn+';pRaiseListToolbar');
const classes=new Set(),button={id:'create',onclick:()=>42},bar={classList:{add:(...x)=>x.forEach(c=>classes.add(c))},button};
let list={querySelector:s=>{assert.equal(s,':scope > .toolbar');return bar}},root={querySelector:s=>{assert.equal(s,':scope > .listcard');return list},prepend:n=>{assert.equal(n,bar);root.first=n;list.querySelector=()=>null}};
raise(root);assert.equal(root.first,bar);assert.equal(root.first.button.onclick(),42);assert.ok(classes.has('p-list-toolbar'));raise(root);
assert.doesNotThrow(()=>raise({querySelector:()=>null}));
for(const key of ['rrhh-empleados','rrhh-nomina','rrhh-beneficios','rrhh-vacaciones','rrhh-adelantos','rrhh-remuneraciones'])assert.ok(v[key].includes('pRaiseListToolbar(app)'));
console.log('Personal: barra de acciones en primera fila, preservando controles; vista sin listado intacta.');


// Regression: responsive host header must occupy exactly one row, without
// affecting the embedded Personal/SUNAT content or desktop navigation.
const compactHeader=built.match(/<style id="ordenHeaderGapV7216">([\s\S]*?)<\/style>/);
assert.ok(compactHeader);
const headerCss=compactHeader[1];
assert.match(headerCss,/@media \(max-width:1100px\), \(max-width:1366px\) and \(pointer:coarse\)/);
assert.match(headerCss,/\.workmain>\.header\{[\s\S]*?height:54px!important;min-height:54px!important;max-height:54px!important/);
assert.match(headerCss,/flex:0 0 54px!important/);
assert.match(headerCss,/margin:0!important;padding:0 8px!important/);
assert.match(headerCss,/\.workmain>\.header>\.crumb\{[\s\S]*?height:44px!important/);
assert.ok(!Object.values(v).some(html=>html.includes('ordenHeaderGapV7216')));
console.log('Orden: cabecera común compacta de una fila en tablet/móvil, sin tocar vistas internas.');

// Personal entry point and mobile navigation: do not offer the removed summary.
const personalNav=built.match(/<div id="personalNav" class="navscroll">([\s\S]*?)<div class="navscroll" id="navScroll">/)[1];
assert.ok(!personalNav.includes('>Resumen<'));
assert.ok(!personalNav.includes('Volver a Orden'));
assert.match(personalNav,/data-view="inicio" title="Volver"/);
assert.match(personalNav,/data-view="rrhh-empleados" title="Trabajadores"/);
assert.ok(!built.includes('data-dock="personal"'));
for(const key of ['rrhh-empleados','rrhh-asistencia','rrhh-nomina'])assert.ok(built.includes('data-dock="'+key+'" data-personal-dock'));
assert.ok(built.includes('if(key==="personal")key="rrhh-empleados"'));
assert.ok(v['rrhh-empleados']&&v['rrhh-asistencia']&&v['rrhh-nomina']);
console.log('Personal: menú sin Resumen, Volver, entrada a Trabajadores y accesos móviles correctos.');

// RH is an independent receipt obligation; the shared ledger alone determines payment and balance.
const rh={id:'rh1',provider:'10000000001',name:'Prestador demo',receipt:'E001-001',date:'2026-12-01',due:'2026-12-20',gross:2000,retained:160,status:'Registrado'};
s.honorarios=[rh];assert.equal(R.honorValidate(s,rh),true);assert.equal(R.honorNet(rh),1840);
assert.throws(()=>R.honorValidate(s,{...rh,id:'rh2',receipt:'e001-000001'}),/recibo ya existe/);
assert.throws(()=>R.honorValidate(s,{...rh,retained:2000}),/Revisa/);
assert.equal(R.honorStatus(ledger,c,rh),'Pendiente');
const partial=book('out',[link('honorarios','rh1',rh.provider,50000)]);
assert.equal(R.honorStatus(ledger,c,rh),'Pago parcial');assert.equal(R.honorBalance(ledger,c,rh),1340);
assert.equal(R.honorBalance(ledger,2,rh),1840);
assert.throws(()=>book('out',[link('honorarios','rh1',rh.provider,134001)]),/saldo/);
assert.throws(()=>R.validate(s,ledger,c,[link('honorarios','rh1',rh.provider,100)],'in',d),/Origen/);
assert.throws(()=>R.validate(s,ledger,c,[link('honorarios','rh1',rh.provider,100)],'out','2026-11-30'),/fecha/);
let report=R.financeSummary(s,ledger,c,'2026-12-01','2026-12-31');assert.equal(report.honorCost,2000);assert.ok(report.due.some(x=>x.kind==='Honorarios'&&x.balance===1340));assert.ok(report.cash.some(x=>x.kind==='honorarios'&&x.amount===500));
book('out',[link('honorarios','rh1',rh.provider,134000)]);assert.equal(R.honorStatus(ledger,c,rh),'Pagado');
partial.status='void';assert.equal(R.honorBalance(ledger,c,rh),500);
assert.equal(R.honorStatus(ledger,c,rh),'Pago parcial');
assert.throws(()=>R.validate({...s,honorarios:[{...rh,status:'Anulado'}]},ledger,c,[link('honorarios','rh1',rh.provider,100)],'out',d),/no disponible/);
assert.match(personalNav,/data-view="rrhh-empleados"[\s\S]*?data-view="rrhh-remuneraciones"[\s\S]*?data-view="rrhh-nomina" title="Pagos"[\s\S]*?data-view="rrhh-asistencia"/);
assert.ok(built.includes('"rrhh-nomina":"personal/pagos"'));assert.ok(built.includes("if(key==='personal/planillas')key='rrhh-nomina'"));
assert.ok(v['rrhh-nomina'].includes('Honorarios (RH)')&&v['rrhh-nomina'].includes("pLink('honorarios'"));
console.log('Pagos al personal: orden, compatibilidad de ruta, recibo independiente, parcial, reversión, duplicidad y reportes comprobados.');

// General: cost in recognition period, cash by movement date and current outstanding.
// Example amounts are illustrative; these are not statutory tax rates.
const worker=(id,base,deduct,employer,items)=>({employee:id,name:id,base,income:0,deduct,employer,items,legacyPaid:0});
const st={runs:[{id:'dec',month:'2026-12',status:'Aprobada',lines:[worker('a',1500,195,135,[{id:'c104',name:'ONP',type:'Descuento',amount:195},{id:'c201',name:'EsSalud',type:'Aporte empleador',amount:135}]),worker('b',1000,100,90,[{id:'c101',name:'AFP Fondo',type:'Descuento',amount:70},{id:'c102',name:'AFP Seguro',type:'Descuento',amount:20},{id:'c103',name:'AFP Comisión',type:'Descuento',amount:10},{id:'c201',name:'EsSalud',type:'Aporte empleador',amount:90}])]}, {id:'draft',month:'2026-12',status:'Borrador',lines:[worker('z',9900,0,0,[])]},{id:'void',month:'2026-12',status:'Anulada',lines:[worker('z',9900,0,0,[])]},{id:'nov',month:'2026-11',status:'Aprobada',lines:[worker('c',500,0,0,[])]}],benefits:[{id:'b1',employee:'a',type:'CTS',date:'2026-12-20',period:'2026-12',rule:'test',status:'Aprobado',amount:100}],honorarios:[{...rh,id:'h1'},{...rh,id:'h2',status:'Anulado'},{...rh,id:'h3',date:'2026-11-01',gross:300,retained:0}],loans:[]};
const movement=(id,date,hrLinks,more={})=>({id,date,type:'out',hrCompany:c,status:'active',hrLinks,...more});
const led={movements:[
 movement('batch','2026-12-20',[link('payroll','dec','a',130500),link('payroll','dec','b',50000)]),
 movement('prev','2026-12-02',[link('honorarios','h3',rh.provider,30000)]),
 movement('health','2027-01-02',[link('authority','dec:c201','a',13500)]),
 movement('advance','2026-12-10',[link('disbursement','loan','a',10000)]),
 movement('unlinked','2026-12-20',[]),
 movement('void','2026-12-20',[link('payroll','dec','b',40000)],{status:'void'}),
 movement('other','2026-12-20',[link('payroll','dec','b',40000)],{hrCompany:999})
]};
const g=R.paymentOverview(st,led,c,'2026-12');
assert.equal(g.costTotal,4825); // 2500 + 225 + 100 + 2000
assert.equal(g.costRows.reduce((sum,r)=>sum+r.amount,0),g.costTotal);
assert.equal(g.costRows.find(r=>r.label==='EsSalud').amount,225);
assert.ok(!g.costRows.some(r=>['AFP','ONP'].includes(r.label)));
assert.equal(g.obligations.find(r=>r.label==='AFP').amount,100);
assert.equal(g.obligations.find(r=>r.label==='ONP').amount,195);
assert.equal(g.obligations.find(r=>r.label==='EsSalud').balance,90);
assert.equal(g.cashOut,2205);assert.equal(g.movements.length,3);
assert.equal(g.movements.find(r=>r.id==='batch').amount,1805);
assert.equal(g.outstanding,2725); // net planilla 400 + RH 1840 + retenciones 295 + salud 90 + CTS 100
assert.equal(g.allOutstanding,g.outstanding+500);
assert.equal(g.receiptRetention,160);assert.equal(g.drafts,1);
assert.equal(R.paymentOverview(st,led,c,'2027-01').cashOut,135);
assert.equal(R.paymentOverview(st,led,c,'2027-01').costTotal,0);
console.log('V72.52 General: costos, AFP/ONP, salud, RH, saldos, fecha efectiva, lote único, anulación y empresa correctos.');

// V72.56: inverse pending-payment search comes from approved obligations, not a second ledger.
const searchState={...st,honorarios:st.honorarios.map((h,i)=>({...h,receipt:'E001-'+(100+i),due:h.due<h.date?h.date:h.due}))};
const candidates=R.paymentCandidates(searchState,led,c,'out');
assert.ok(!candidates.some(x=>x.id==='draft'||x.id==='void'||x.id==='h2'||x.id==='h3'));
assert.equal(candidates.find(x=>x.kind==='payroll'&&x.employee==='b').cents,40000);
assert.equal(candidates.find(x=>x.kind==='payroll'&&x.employee==='c').period,'2026-11');
assert.equal(candidates.find(x=>x.kind==='honorarios'&&x.id==='h1').cents,184000);
assert.equal(candidates.find(x=>x.kind==='authority'&&x.employee==='b'&&x.detail==='AFP Fondo').cents,7000);
assert.equal(R.paymentDefaultConcept('payroll',['Gastos administrativos','Planilla','Otros egresos']),'Planilla');
assert.equal(R.paymentDefaultConcept('honorarios',['Planilla','Otros egresos']),'');
const candidate=candidates.find(x=>x.kind==='payroll'&&x.employee==='b');
assert.equal(R.validate(searchState,led,c,[{...candidate,cents:10000,catalogConcept:'Planilla'}],'out','2026-12-23'),10000);
const after={movements:[...led.movements,{id:'partial-new',type:'out',hrCompany:c,status:'active',hrLinks:[{...candidate,cents:10000,catalogConcept:'Planilla'}]}]};
assert.equal(R.paymentCandidates(searchState,after,c).find(x=>x.key===candidate.key).cents,30000);
after.movements.at(-1).status='void';
assert.equal(R.paymentCandidates(searchState,after,c).find(x=>x.key===candidate.key).cents,40000);
assert.equal(R.paymentCandidates(searchState,after,999).find(x=>x.key===candidate.key).cents,50000);
assert.match(v.movimientos,/personalPaySection/);assert.match(v.movimientos,/personalPayPeriod/);assert.match(v.movimientos,/personalPayConcept/);
assert.match(v.movimientos,/personal-modal-only\.account-modal-only.*#personalMode/);
assert.match(v.movimientos,/registrationType:'personal'/);
assert.match(v.movimientos,/m\.hrLinks\|\|\[\].*catalogConcept/);
console.log('V72.56: búsqueda inversa, períodos, pendientes, RH/Planilla, concepto existente, pago parcial, anulación y empresa verificados.');
// V72.57: iPad overlay and dialog use visible viewport intersections, not automatic top-layer centering.
const {visibleRect,personalDialogBounds}=require('./personal-finance.cjs');
const mockViewport=(w,h,v)=>({innerWidth:w,innerHeight:h,document:{documentElement:{clientWidth:w,clientHeight:h}},visualViewport:v});
const ipad=visibleRect(mockViewport(1194,834,{width:1194,height:690,offsetTop:55,offsetLeft:0}));
assert.deepEqual(ipad,{left:0,top:55,width:1194,height:690});
assert.deepEqual(personalDialogBounds({left:0,top:0,width:1194,height:834},ipad,{left:0,top:0}),{left:97,top:67,width:1000,height:666});
assert.deepEqual(personalDialogBounds({left:0,top:0,width:1194,height:690},ipad,{left:0,top:55}),{left:97,top:12,width:1000,height:666});
assert.deepEqual(personalDialogBounds({left:0,top:0,width:390,height:660},{left:0,top:100,width:390,height:320},{left:0,top:0}),{left:0,top:100,width:390,height:320});
assert.deepEqual(personalDialogBounds({left:0,top:0,width:1440,height:1000}),{left:220,top:90,width:1000,height:820});
assert.match(v.movimientos,/top:var\(--personal-modal-top,12px\);left:var\(--personal-modal-left,12px\);margin:0/);
assert.match(v.movimientos,/parent\.visualViewport\?\.addEventListener\('scroll',schedulePersonalLayout\)/);
assert.match(built,/if\(mode==='personal'\)startPersonalOverlay\(f\)/);
assert.match(built,/if\(personalOverlayFrame===f\)personalOverlayFrame=null/);
console.log('V72.57: área visible, offset, barras/teclado, iframe recortado, escritorio y restauración de overlay verificados.');

// Prefer the topmost linked Personal iframe for the global backdrop; no bands over the modal.
assert.match(built,/const f=fs\.find\(x=>x===personalOverlayFrame&&!x\.hidden&&x\.getBoundingClientRect\(\)\.width>0\)\|\|fs\.find/);
console.log('V72.58: fondo global sigue el iframe vinculado en primer plano.');
