const assert=require('node:assert/strict'),fs=require('fs'),M=require('./personal-payroll-engine.js'),R=require('./personal-rules.js');
const G='General',P='Pequeña empresa (REMYPE)',MIC='Microempresa (REMYPE)';
const dec=M.params('2026-12'),nov=M.params('2026-11');assert.equal(M.params('2026-09').rmv,1130);assert.equal(dec.rmv,1230);assert.equal(dec.uit,5500);
assert.equal(M.params('2027-01').uit,null);assert.equal(M.params('2027-01').confirmed,false);
const future=M.params('2027-01',{'2027-01':{rmv:1230,uit:5600,verified:true,source:'DATO SINTÉTICO exclusivamente para prueba'}});assert.equal(future.uit,5600);
assert.equal(M.monthDays('2026-02','2026-02-01','2026-02-28'),30);assert.equal(M.monthDays('2026-12','2026-12-16','2026-12-31'),15);assert.equal(M.monthDays('2026-12','2026-12-01','2026-12-15'),15);
assert.equal(M.salarySegments('2026-12','2026-12-01','2026-12-31',[{start:'2026-11-01',amount:1500},{start:'2026-12-16',amount:1800}]).base,1650);
function pay(o={}){return M.payroll({params:dec,regime:G,profile:{pension:'ONP',health:'EsSalud',family:'NO'},salary:1500,days:30,hours:8,marks:[],futureOrdinary:0,...o})}
const get=(x,k)=>x.lines.find(a=>a.id===k)?.amount||0;
let x=pay();assert.equal(x.net,1305);assert.equal(x.employer,135);assert.equal(x.cost,1635);
x=pay({profile:{pension:'ONP',health:'EsSalud',family:'SI'}});assert.equal(get(x,'c001'),123);assert.equal(x.net,1412.01);
x=pay({regime:MIC,profile:{pension:'ONP',health:'SIS',sis:15,family:'SI'}});assert.equal(get(x,'c001'),0);assert.equal(x.net,1305);assert.equal(x.employer,15);assert.equal(x.cost,1515);
x=pay({profile:{pension:'AFP',health:'EsSalud',afp:'Habitat',afpMode:'Flujo'}});assert.equal(get(x,'c101'),150);assert.equal(get(x,'c102'),22.05);assert.equal(get(x,'c103'),20.55);
x=pay({profile:{pension:'AFP',health:'EsSalud',afp:'Habitat',afpMode:'Saldo'}});assert.equal(get(x,'c102'),0);assert.equal(x.issues.length,0);
assert.ok(pay({params:M.params('2027-01'),profile:{pension:'AFP',health:'EsSalud',afp:'Habitat',afpMode:'Flujo'}}).issues.length>=2);
x=pay({marks:[{status:'Presente',ot:3,shortage:0},{status:'Presente',ot:1,shortage:0}]});assert.equal(x.he25,3);assert.equal(x.he35,1);assert.equal(get(x,'c002'),31.88);
x=pay({marks:[{status:'Falta'},{status:'Presente',late:30,early:30,shortage:60},{status:'Presente',workKind:'Feriado sin sustitución',worked:8,ot:0}]});assert.equal(get(x,'c108'),56.25);assert.equal(get(x,'pe-holiday'),100);assert.equal(x.cost,1682.69);
x=pay({profile:{pension:'ONP',health:'EsSalud',family:'NO',night:'SI'},salary:1500});assert.equal(get(x,'pe-night'),160.5);
x=pay({novelties:{nonRemTax:100,nonRemNoTax:50,bonus:200}});assert.equal(x.pensionBase,1700);assert.equal(x.taxable5,1800);assert.equal(get(x,'c104'),221);
assert.equal(M.cts({regime:G,base:1750,months:6}),875);assert.equal(M.cts({regime:P,base:1625,months:6}),406.25);assert.equal(M.cts({regime:MIC,base:1500,months:6}),0);
assert.equal(M.cts({regime:P,base:1500,months:6,priorDays:89}),50);assert.equal(M.cts({regime:G,base:1500,months:6,excluded:10}),708.33);
assert.deepEqual(M.gratification({regime:G,base:1500,months:6}),{gross:1500,extra:135,total:1635});assert.equal(M.gratification({regime:P,base:1500,months:6}).total,817.5);assert.equal(M.gratification({regime:MIC,base:1500,months:6}).total,0);
assert.equal(M.gratification({regime:G,base:1500,months:6,excluded:6}).gross,1450);
assert.equal(M.vacation({regime:G,base:1500,months:6}).amount,750);assert.equal(M.vacation({regime:MIC,base:1500,months:6}).amount,375);
assert.equal(M.severance({regime:G,base:1500,years:1,eligible:true}),2250);assert.equal(M.severance({regime:P,base:1500,years:1,eligible:true}),1000);assert.equal(M.severance({regime:MIC,base:1500,years:1,eligible:false}),0);
assert.equal(M.regularAverage([100,100,0,0,0,100]),50);assert.equal(M.regularAverage([100,100,0,0,0,0]),0);
assert.equal(M.annualTax(38500,5500),0);assert.equal(M.annualTax(66000,5500),2200);
let q=M.fifth({month:'2026-04',uit:5500,previousGross:15000,currentOrdinary:5000,futureOrdinary:40000,gratProjected:6000,retentions:[{month:'2026-03',amount:550}]});assert.equal(q.withholding,183.33);
assert.equal(M.honorarios({gross:1500}).retained,0);assert.deepEqual(M.honorarios({gross:2000}),{gross:2000,retained:160,net:1840});assert.equal(M.honorarios({gross:2000,suspension:true}).retained,0);
const s={runs:[{id:'r1',month:'2026-12',status:'Aprobada',lines:[{employee:'e1',name:'Demo',base:1500,income:0,deduct:195,employer:135,items:[{id:'c104',name:'ONP',type:'Descuento',amount:195},{id:'c201',name:'EsSalud',type:'Aporte empleador',amount:135}],calc:{motor:{cost:1635}}}]}],benefits:[]},ledger={movements:[]};
const link={kind:'authority',id:'r1:c104',employee:'e1',cents:19500};assert.equal(R.validate(s,ledger,1,[link],'out','2026-12-17'),19500);assert.equal(R.authorityRows(s,ledger,1).length,2);
ledger.movements.push({id:'m1',date:'2026-12-17',type:'out',hrCompany:1,hrLinks:[link]});assert.throws(()=>R.validate(s,ledger,1,[link],'out','2026-12-17'),/saldo/i);
const summary=R.financeSummary(s,ledger,1,'2026-12-01','2026-12-31');assert.equal(summary.outgoing,195);assert.equal(summary.wageCost,1635);assert.equal(summary.due.reduce((a,b)=>a+b.balance,0),1440);assert.equal(R.financeSummary(s,ledger,2,'2026-12-01','2026-12-31').outgoing,0);
const built=fs.readFileSync('dist/index.html','utf8'),line=built.split('\n').find(x=>x.startsWith('const views=')),v=JSON.parse(line.slice(12,line.lastIndexOf('};')+1));for(const k of ['rrhh-empleados','rrhh-nomina','rrhh-asistencia','rrhh-beneficios'])assert.ok(v[k].includes('PE-motor-2026.12'));
assert.ok(v['rrhh-empleados'].includes('pmWorkerFields(e)'));assert.ok(v['rrhh-nomina'].includes('pmPayAuthority'));for(const k of ['flujo','balance','pagos'])assert.ok(v[k].includes('OrdenHRFinance')&&v[k].includes('hrReport'));
console.log('Motor Personal: vigencias, RMV, UIT, ONP, AFP, salud, bases, HE, feriado, 4ta/5ta, beneficios, obligaciones, egreso y reportes comprobados.');
// Reproduce a stored old demo with AFP but no administrator and a pending seeded mark.
const vm=require('node:vm'),ui=fs.readFileSync('personal-payroll-ui.js','utf8');
const demo={id:'demo1',doc:'DEMO001',last:'Torres (demo)'},real={id:'real1',doc:'12345678',last:'Torres'},month='2026-12';
const sample={employee:demo.id,date:month+'-15',status:'Presente',entry:'08:00',lunchOut:'13:00',lunchIn:'14:00',out:'17:00',note:'Ejemplo de tablero',approved:false,punches:Array.from({length:4},()=>({demo:true}))};
const ordinary={...sample,date:month+'-16',note:'Registro manual',punches:[]},edited={...sample,date:month+'-17',audit:[{note:'Editada'}]},photo={...sample,date:month+'-18',punches:sample.punches.map(p=>({...p,photo:'data:image/jpeg;base64,AAA'}))};
const fixture={employees:[demo,real],comps:[{id:'r1',employee:demo.id,start:'2026-04-01',amount:1500,pension:'AFP'}],payProfiles:[],runs:[],marksPE:[sample,ordinary,edited,photo]};
let opened='',saved=0,confirmed=true;
const ctx=vm.createContext({state:fixture,PM:M,pmApproved:r=>r.status==='Aprobada',pLocked:()=>false,pComplete:x=>!!(x.entry&&x.out&&x.status==='Presente'),mins:t=>+t.slice(0,2)*60 + +t.slice(3),pmProfile:(e,d)=>({...fixture.payProfiles.filter(p=>p.employee===e.id&&p.start<=d).at(-1),pension:'AFP'}),pmProfiles:()=>fixture.payProfiles,pmEffectiveProfile:(e,m)=>({...fixture.payProfiles.filter(p=>p.employee===e.id&&p.start<=M.dateEnd(m)).at(-1),pension:'AFP'}),api:{read:()=>fixture},pSource:'Asistencia',emp:id=>fixture.employees.find(e=>e.id===id),name:e=>e.last,confirm:()=>confirmed,toast:()=>{},pMarkCalc:()=>({ordinary:8,worked:8,late:0,early:0,shortage:0}),uid:()=> 'new-comp',payrollCalc:e=>({employee:e.id,name:e.last,base:1500,items:[],calc:{motor:{issues:[],warnings:[]}}}),persist:()=>saved++,render:()=>{},runDetail:id=>opened=id,esc:s=>String(s)});
vm.runInContext(ui.slice(ui.indexOf('function pmDemoWorker('),ui.indexOf('const pmInputFields=')),ctx);
const plan=ctx.pmDemoChanges(demo,month,'Asistencia');assert.equal(plan.afp,'Habitat');assert.equal(plan.afpMode,'Flujo');assert.equal(plan.marks.length,1);assert.equal(ctx.pmDemoChanges(real,month,'Asistencia'),null);assert.equal(ctx.pmDemoChanges({...demo,doc:'12345678'},month,'Asistencia'),null);
assert.equal(ctx.pmDemoChanges(demo,'2027-01','Asistencia'),null);assert.equal(ctx.pmDemoChanges(demo,month,'Manual').marks.length,0);
const draft={id:'d1',month,source:'Asistencia',status:'Borrador',lines:[{employee:demo.id},{employee:real.id}]};fixture.runs.push(draft);const h=ctx.pmAlertRows([{employee:demo.id,name:demo.last,calc:{motor:{issues:['AFP: falta administradora','Hay marcaciones pendientes de revisión'],warnings:[]}}}],month,'Asistencia','d1');assert.ok(h.includes('Preparar ejemplo')&&h.includes('Revisar asistencia')&&h.includes('Editar ficha'));
confirmed=false;ctx.pmFixDemo(demo.id,month,'d1');assert.equal(saved,0);assert.equal(sample.approved,false);confirmed=true;ctx.pmFixDemo(demo.id,month,'d1');assert.equal(saved,1);assert.equal(opened,'d1');assert.equal(fixture.payProfiles[0].start,month+'-01');assert.equal(fixture.payProfiles[0].afp,'Habitat');assert.equal(fixture.comps[0].pension,'AFP');assert.equal(sample.approved,true);assert.equal(sample.ot,0);assert.equal(ordinary.approved,false);assert.equal(edited.approved,false);assert.equal(photo.approved,false);assert.equal(draft.lines[0].base,1500);assert.equal(draft.lines[1].base,undefined);assert.equal(ctx.pmDemoChanges(demo,month,'Asistencia'),null);
const realProfile={pension:'AFP',health:'EsSalud'};assert.ok(pay({profile:realProfile}).issues.some(t=>t.startsWith('AFP:')));
fixture.payProfiles=[];fixture.runs.push({status:'Aprobada',month,lines:[{employee:demo.id}]});assert.equal(ctx.pmDemoChanges(demo,month,'Asistencia'),null);
assert.ok(v['rrhh-nomina'].includes('Pago masivo')&&v['rrhh-nomina'].includes('Recalcular borrador'));
console.log('Demo anterior: reparación confirmada, validación AFP intacta, marcaciones precargadas únicamente, borrador recalculado, datos reales y planillas aprobadas protegidos.');
// Official AFP December table; change administrator/mode and base with no editable statutory rates.
for(const [afp,flow,annual] of [['Habitat',.0147,.0125],['Integra',.0155,.0078],['Prima',.016,.0125],['Profuturo',.0169,.0068]]){
 const f=pay({salary:5000,profile:{pension:'AFP',health:'EsSalud',afp,afpMode:'Flujo'}}),b=pay({salary:5000,profile:{pension:'AFP',health:'EsSalud',afp,afpMode:'Saldo'}});
 assert.equal(get(f,'c101'),500);assert.equal(get(f,'c103'),68.5);assert.equal(get(f,'c102'),M.money(5000*flow));assert.equal(get(b,'c102'),0);assert.equal(b.afp.saldo,annual);assert.equal(b.net-f.net,M.money(5000*flow));assert.equal(f.employer,450);
}
x=pay({salary:20000,profile:{pension:'AFP',health:'EsSalud',afp:'Prima',afpMode:'Flujo'}});assert.equal(get(x,'c103'),M.money(12732.7*.0137));assert.equal(get(x,'c101'),2000);assert.equal(get(x,'c102'),320);
assert.equal(M.afpRates({...dec.afp,prima:undefined},'Habitat','Saldo'),null);
assert.deepEqual(M.periodSalary({days:15,base:750},1500,2500),{base:2500,salary:5000,manual:true});
x=pay({salary:5000,manualHours:{h25:2,h35:1}});assert.equal(get(x,'c002'),80.21);
x=pay({salary:5000,novelties:{commission:1000,bonus:500}});assert.equal(x.pensionBase,6500);assert.equal(x.healthBase,6500);assert.equal(get(x,'c104'),845);
const raw=v['rrhh-nomina'].match(/<script>([\s\S]*?)<\/script>/)[1];
const seedA=built.indexOf('const seed=()=>',built.indexOf('window.OrdenHR=(()=>')),seedB=built.indexOf('function read(){',seedA),seed=vm.runInNewContext(built.slice(seedA,seedB)+';seed()');
let stored=structuredClone(seed),writes=0;
const fakeNodes=new Map(),dummy=()=>({innerHTML:'',textContent:'',addEventListener(){},querySelectorAll(){return[]},classList:{add(){},remove(){}}});
const c=vm.createContext({console,structuredClone,crypto:require('node:crypto').webcrypto,parent:{OrdenHR:{read:()=>structuredClone(stored),write:s=>{stored=structuredClone(s);writes++},company:()=>1},OrdenHRFinance:{read:()=>({movements:[]})}},document:{getElementById:i=>{if(!fakeNodes.has(i))fakeNodes.set(i,dummy());return fakeNodes.get(i)},addEventListener(){}},addEventListener(){},setTimeout(){},confirm:()=>true});
c.window=c;vm.runInContext(raw.replace(/\nrender\(\);\s*$/,''),c);
vm.runInContext(`let e28=emp('demo1'),month28='2026-11',initial28=payrollCalc(e28,month28,'Asistencia');state.runs.push({id:'r28',month:month28,source:'Asistencia',status:'Borrador',lines:[initial28]});let d28=pmLineData(state.runs[0],initial28),form28={base:'5000',pi_pension:'AFP',pi_afp:'Habitat',pi_afpMode:'Saldo',pi_health:'EsSalud',pi_family:'NO',pi_familySpecial:'NO',pi_night:'NO',pi_fixed:'0',pi_sis:'15',pi_life:'0',pi_sctr:'0',note:''};for(const [k] of pmNovelFields)form28['pn_'+k]='0';form28.pn_commission='1000';let a28=pmLineRead(d28,form28);state.payInputs=[a28.input];state.payNovelties=[a28.nov];persist();`,c);
let a28=stored.runs[0].lines[0];assert.equal(a28.base,5000);assert.equal(a28.calc.pension,'AFP');assert.equal(a28.calc.motor.pensionBase,6000);assert.equal(a28.items.find(i=>i.id==='c101').amount,600);assert.equal(a28.items.find(i=>i.id==='c103').amount,82.2);assert.ok(!a28.items.some(i=>i.id==='c102'));assert.equal(a28.employer,540);assert.equal(stored.comps.find(r=>r.employee==='demo1').amount,1500);
vm.runInContext(`state.payInputs[0].profile.afpMode='Flujo';persist();`,c);a28=stored.runs[0].lines[0];assert.equal(a28.items.find(i=>i.id==='c102').amount,88.2);
// The complete approval chain used to reject all clean motor lines because the legacy reviewed checkbox was hidden.
assert.equal(a28.reviewed,false);
vm.runInContext(`render=()=>{};runDetail=()=>{};approveRun('r28')`,c);assert.equal(stored.runs[0].status,'Aprobada');
vm.runInContext(`state=api.read();state.payInputs[0].base=9000;persist();`,c);assert.equal(stored.runs[0].lines[0].base,5000);
assert.ok(!v['rrhh-nomina'].includes('Debes revisar todos los trabajadores antes de aprobar.'));
assert.ok(v['rrhh-nomina'].includes('pmLinePreview()')&&v['rrhh-nomina'].includes('pmLineSave')===false&&v['rrhh-nomina'].includes('pmSaveLine()'));
console.log('V72.28: base editable, AFP 4 administradoras, saldo/flujo, tope, horas, comisiones, actualización automática y planillas aprobadas congeladas.');

console.log('Aprobación integral: líneas válidas sin revisión manual duplicada.');

// Dated manual inputs use the existing calculation once. No synthetic marks are persisted.
vm.runInContext(`
 state=api.read();state.runs=[];state.payInputs=[];state.payNovelties=[];
 let e54=emp('demo1'),m54='2026-12',base54=payrollCalc(e54,m54,'Manual');
 let date54=pDates(m54).find(d=>pPlanned(e54,d)&&!pLeave(e54,d));
 let inc54={employee:e54.id,month:m54,profile:{},manualIncidents:[{date:date54,kind:'Falta',minutes:0}]};
 let manual54=payrollCalc(e54,m54,'Manual',{input:inc54});
 let as54=payrollCalc(e54,m54,'Asistencia',{input:inc54}),asBase54=payrollCalc(e54,m54,'Asistencia');
`,c);
assert.equal(vm.runInContext("manual54.calc.motor.absence-base54.calc.motor.absence",c),1);
assert.ok(vm.runInContext("manual54.deduct>base54.deduct",c));
assert.equal(vm.runInContext("as54.calc.motor.absence",c),vm.runInContext("asBase54.calc.motor.absence",c));
assert.ok(vm.runInContext("as54.calc.motor.warnings.some(t=>t.includes('no se aplican'))",c));
assert.throws(()=>vm.runInContext("pmManualFacts(e54,m54,{manualIncidents:[inc54.manualIncidents[0],inc54.manualIncidents[0]]},m54+'-01',PM.dateEnd(m54),true)",c),/duplicada/);
vm.runInContext("state.benefits.push({id:'leave54',employee:e54.id,type:'Vacaciones',status:'Programado',date:date54,endDate:date54});let overlap54=payrollCalc(e54,m54,'Manual',{input:inc54});",c);
assert.equal(vm.runInContext("overlap54.calc.motor.absence",c),0);
assert.ok(vm.runInContext("overlap54.calc.motor.issues.some(t=>t.includes('coincide con vacaciones'))",c));
assert.throws(()=>vm.runInContext("pmManualFacts(e54,m54,inc54,m54+'-01',PM.dateEnd(m54),true)",c),/vacaciones o permiso/);
console.log('V72.54: incidencias manuales fechadas, no duplicidad por fuente, vacaciones, y duplicado de fecha verificados.');

// V72.55: exact amounts displayed from the same engine (including salary changes and rounding).
x=pay({marks:[{date:'2026-12-02',status:'Falta'},{date:'2026-12-03',status:'Presente',shortage:30}]});
assert.equal(x.dayRate,50);assert.equal(x.rate,6.25);assert.equal(get(x,'c108'),53.13);
assert.deepEqual(x.attendanceDetails,[{date:'2026-12-02',kind:'Falta',amount:50,rate:50},{date:'2026-12-03',kind:'Minutos',minutes:30,amount:3.13,rate:6.25}]);
x=pay({salaryAt:d=>d<'2026-12-16'?1500:1800,marks:[{date:'2026-12-02',status:'Falta'},{date:'2026-12-17',status:'Falta'}]});
assert.equal(get(x,'c108'),110);assert.deepEqual(x.attendanceDetails.map(t=>t.amount),[50,60]);
console.log('V72.55: desglose por fecha, valor día/hora y descuento exacto del motor comprobados.');

// V72.70: period-specific rates, no fallback from unconfirmed history or another month.
assert.equal(M.params('2026-01').afp,null);
assert.equal(M.referenceAfp('2026-01').tope,12209.11);
assert.equal(M.referenceAfp('2026-04').tope,12598.91);
assert.equal(M.referenceAfp('2026-07').tope,12672.65);
assert.equal(M.referenceAfp('2026-10').tope,12732.70);
assert.equal(M.referenceAfp('2027-01'),null);
const form70={month:'2026-12',rmv:'1230',uit:'5500',onp:'13',essalud:'9',family:'10',aporte:'10',prima:'1.4',tope:'12800',Habitat:'1.50',Integra:'1.55',Prima:'1.60',Profuturo:'1.69',saldo_Habitat:'1.25',saldo_Integra:'0.78',saldo_Prima:'1.25',saldo_Profuturo:'0.68',source:'PRUEBA SINTÉTICA · no vigente'};
const {month:month70,...rates70}=M.periodParameters(form70);
const changed70=M.params(month70,{[month70]:rates70});
assert.equal(changed70.afp.flujo.Habitat,.015);assert.equal(changed70.afp.prima,.014);
assert.equal(M.params('2026-11',{[month70]:rates70}).afp.prima,.0137);
assert.equal(M.params('2027-01',{[month70]:rates70}).afp,null);
assert.throws(()=>M.periodParameters({...form70,source:''}),/fuente/);
assert.throws(()=>M.periodParameters({...form70,Prima:''}),/Completa/);
assert.throws(()=>M.periodParameters({...form70,saldo_Prima:''}),/cuatro/);
assert.throws(()=>M.periodParameters({...form70,prima:'-1'}),/inválido/);
assert.throws(()=>M.periodParameters({...form70,onp:'Infinity'}),/inválido/);
assert.throws(()=>M.periodParameters({...form70,tope:'0'}),/inválido/);
const blank70={...form70};for(const k of ['aporte','prima','tope',...M.AFP_NAMES,...M.AFP_NAMES.map(k=>'saldo_'+k)])blank70[k]='';
assert.equal(M.periodParameters(blank70).afp,null);
assert.equal(M.params(month70,{[month70]:M.periodParameters(blank70)}).afp,null);
assert.throws(()=>M.periodParameters({...blank70,aporte:'10'}),/Completa/);
x=pay({params:changed70,profile:{pension:'AFP',health:'EsSalud',afp:'Habitat',afpMode:'Flujo'}});assert.equal(get(x,'c102'),22.5);assert.equal(get(x,'c103'),21);
x=pay({params:changed70,profile:{pension:'AFP',health:'EsSalud',afp:'Habitat',afpMode:'Saldo'}});assert.equal(get(x,'c102'),0);assert.equal(get(x,'c103'),21);
x=pay({params:M.params(month70,{[month70]:M.periodParameters({...form70,onp:'14',essalud:'10',family:'12'})}),profile:{pension:'ONP',health:'EsSalud',family:'SI'}});assert.equal(get(x,'c001'),147.6);assert.equal(get(x,'c104'),230.66);assert.equal(x.employer,164.76);
// Exercise the real modal save path with the same integrated engine and state.
c.form70=form70;vm.runInContext(`
 state=api.read();state.runs=[];state.payInputs=[];state.payNovelties=[];state.payParameters={};
 state.payProfiles=[{employee:'demo1',start:'2026-04-01',afp:'Habitat',afpMode:'Flujo',health:'EsSalud'}];
 state.comps.find(x=>x.employee==='demo1').pension='AFP';
 let e70=emp('demo1'),l70=payrollCalc(e70,'2026-12','Manual');
 state.runs=[{id:'open70',month:'2026-12',source:'Manual',status:'Borrador',lines:[l70]},{id:'closed70',month:'2026-11',source:'Manual',status:'Aprobada',lines:[payrollCalc(e70,'2026-11','Manual')]}];
 persist();fv=()=>form70;closeModal=()=>{};render=()=>{};
 pmSaveParams();
`,c);
assert.equal(stored.payParameters['2026-12'].revision,1);
assert.equal(stored.runs[0].lines[0].calc.motor.afp.flujo,.015);
const closedBefore70=structuredClone(stored.runs[1]);
vm.runInContext(`form70={...form70,month:'2026-11',Habitat:'2'};pmSaveParams();`,c);
assert.equal(stored.payParameters['2026-11'],undefined);assert.deepEqual(stored.runs[1],closedBefore70);
vm.runInContext(`form70={...form70,month:'2026-12',Habitat:'1.7'};pmSaveParams();`,c);
assert.equal(stored.payParameters['2026-12'].revision,2);assert.equal(stored.payParameters['2026-12'].revisions[0].afp.flujo.Habitat,.015);
assert.equal(stored.runs[0].lines[0].calc.motor.afp.flujo,.017);assert.deepEqual(stored.runs[1],closedBefore70);
console.log('V72.70: referencia histórica, tasa por devengo, validación, revisiones, recálculo automático y bloqueo de períodos cerrados verificados.');
// A gratification already fully paid this month must not disappear from annual projection.
vm.runInContext(`
 state=api.read();state.benefits=[{id:'g70',employee:'demo1',type:'Gratificación',period:'2026-07 / 2026-12',date:'2026-12-15',status:'Aprobado',rule:'PE-2026-12',amount:1635,calc:{gross:1635}}];
 pCashEntries=(kind,id)=>id==='g70'?[{date:'2026-12-15',amount:1635}]:[];
`,c);
assert.equal(vm.runInContext("pmPaidGrat(emp('demo1'),'2026-12',{}).rows[0].gross",c),1635);
assert.equal(vm.runInContext("pmPaidGrat(emp('demo1'),'2026-11',{}).rows.length",c),0);
vm.runInContext("pCashEntries=()=>[{date:'2026-12-15',amount:800}]",c);
assert.ok(vm.runInContext("pmPaidGrat(emp('demo1'),'2026-12',{}).warnings.length",c));
// Separate cutoff for remuneration vs service: December raise cannot increase the November reference.
vm.runInContext(`
 state.benefits=[];state.comps.push({employee:'demo1',start:'2026-12-01',amount:2000,pension:'AFP'});
 let h70=pmBenefitHistory(emp('demo1'),'2026-07','2026-12','2026-12-31','2026-11-30','2026-06','2026-11');
`,c);
assert.equal(vm.runInContext('h70.base',c),1500);
console.log('V72.70: gratificación percibida y fecha de remuneración computable verificadas.');
