const assert=require('node:assert/strict'),R=require('./sunat-core.js');
const now='2026-12-16';const r=(d)=>R.classify({type:'Factura',date:'2026-12-13',status:'Registrado',...d},now);
assert.equal(r({}).deadline,'2026-12-16');assert.equal(r({}).stage,'today');
assert.equal(r({date:'2026-12-12'}).stage,'late');assert.equal(r({date:'2026-12-15'}).stage,'soon');
assert.equal(r({status:'Aceptado'}).stage,'ok');assert.equal(r({status:'Anulado'}).stage,'ok');assert.equal(r({status:'Por anular'}).stage,'wait');
assert.equal(r({type:'Boleta',date:'2026-12-11',channel:'individual'}).stage,'today');assert.equal(r({type:'Boleta',date:'2026-12-10',channel:'individual'}).stage,'summary');
assert.equal(r({type:'Boleta',date:'2026-12-09',channel:'individual'}).deadline,'2026-12-16');
assert.equal(r({type:'Boleta',date:'2026-12-09',channel:'summary'}).stage,'today');
assert.equal(r({type:'Boleta',date:'2026-12-08',channel:'summary'}).stage,'late');
assert.equal(r({type:'Boleta',date:'2026-12-08',channel:'individual'}).deadline,'2026-12-15');assert.equal(r({type:'Boleta',date:'2026-12-08',channel:'individual'}).stage,'late');
assert.equal(r({type:'Nota de crédito',ref:'F001-1'}).deadline,'2026-12-16');
assert.equal(r({type:'Nota de débito',ref:'B001-1',channel:'summary'}).deadline,'2026-12-20');
assert.equal(r({type:'Nota de crédito'}).stage,'review');
assert.equal(r({type:'Guía de remisión',shipDate:now}).stage,'today');
assert.equal(r({type:'Guía de remisión',shipDate:'2026-12-15'}).stage,'late');
assert.equal(R.add('2026-12-31',3),'2027-01-03');assert.equal(R.add('2028-02-28',3),'2028-03-02');
assert.equal(r({type:'Nota de venta'}),null);
console.log('SUNAT: pruebas de plazos y estados correctas');

assert.deepEqual(R.statuses,['Registrado','Rechazado','Aceptado','Por anular','Anulado']);
for(const st of R.statuses){const row=r({status:st});assert.equal(row.status,st);assert.equal(R.canSend(row),st==='Registrado')}
assert.equal(r({status:'Registrada (demo)'}).status,'Registrado');
assert.equal(r({status:'Por enviar'}).status,'Registrado');
assert.equal(r({status:'Enviar SUNAT'}).status,'Registrado');
assert.equal(r({status:'En proceso'}).status,null);
assert.equal(r({status:'Por anular'}).deadline,null);
assert.equal(R.canSend(r({status:'Registrado',date:'2026-12-12'})),true);
