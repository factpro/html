const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
module.exports=function patchLoans(s){
 const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8'),swap=(a,b)=>{if(s.split(a).length!==2)throw Error('Préstamos: ancla no única '+a.slice(0,100));s=s.replace(a,()=>b)};
 const rules=read('prestamos-rules.js'),host=read('prestamos-host.js'),ui=read('prestamos-ui.js'),movement=read('prestamos-movement.js'),report=read('prestamos-report.js'),bank=read('prestamos-bank.js'),flow=read('prestamos-flow.js');for(let x of [rules,host,ui,movement,report,bank,flow])new vm.Script(x);
 swap('<button data-view="bancos" title="Bancos y cajas">','<button data-view="prestamos" title="Préstamos"><span class="navsublabel">Préstamos</span><small>V4</small></button><button data-view="bancos" title="Bancos y cajas">');
 swap('const routeMeta={','const routeMeta={"prestamos":["Finanzas","Préstamos","V4"],');
 swap('window.OrdenCloseAccountMovement=(saved=false)=>',rules+'\n'+host+'\nwindow.OrdenCloseAccountMovement=(saved=false)=>');
 swap("mode==='personal'?f.contentWindow.OrdenOpenPersonalMovement(type,items):mode?", "mode==='loan'?f.contentWindow.OrdenOpenLoanMovement(type,items):mode==='personal'?f.contentWindow.OrdenOpenPersonalMovement(type,items):mode?");
 swap("if(currentRoute.startsWith('rrhh-'))origin?.contentWindow.pAfterMovement?.(saved);else if(saved)", "if(currentRoute==='prestamos')origin?.contentWindow.OrdenLoanAfterMovement?.(saved);else if(currentRoute.startsWith('rrhh-'))origin?.contentWindow.pAfterMovement?.(saved);else if(saved)");
 const line=s.split('\n').find(x=>x.startsWith('const views=')),v=JSON.parse(line.slice(12,line.lastIndexOf('};')+1));
 const inject=(h,code)=>{if(!h.includes('</body>'))throw Error('Préstamos: cierre del módulo no encontrado');return h.replace('</body>',()=>'<script>'+code+'</script></body>')};
 v.prestamos=read('prestamos-ui.html').replace('/*LOAN_UI*/',()=>ui);
 v.movimientos=inject(v.movimientos.replace('x.operation===op&&x.type===m.type&&x.currency===m.currency','x.operation===op&&x.type===m.type&&x.currency===m.currency&&(!m.loanLink||x.status!=="void")'),movement);
 v.bancos=inject(v.bancos,bank);
 // V72.21: the summary column aggregates movements, never point-in-time balances.
 const cashFlowSwap=(a,b)=>{if(v.flujo.split(a).length!==2)throw Error('Flujo de caja: ancla no única '+a);v.flujo=v.flujo.replace(a,()=>b)};
 cashFlowSwap('function cell(id,ms,total=false,disabled=false){',`function cell(id,ms,total=false,disabled=false){if(total&&(id==="opening"||id==="closing"))return '<td class="totalcol" style="padding-right:11px" aria-label="No aplica">—</td>';`);
 cashFlowSwap('class="totalcol">Total periodo</th>','class="totalcol">Resumen del período</th>');
 cashFlowSwap('.sheet th.totalcol{z-index:7;background:#e8ebf0}', '.sheet th.totalcol{z-index:7;background:#e8ebf0;white-space:normal;line-height:1.2}');
 cashFlowSwap('valFor(id,shownMonths).toFixed(2)]}', '(id==="opening"||id==="closing"?"":valFor(id,shownMonths).toFixed(2))]}');
 cashFlowSwap("'Total periodo'","'Resumen del período'");
 v.flujo=inject(v.flujo,flow);
 // The underlying V72.16 payables route exists in the menu and metadata but was missing from the rendered view map.
 // Reuse the exact receivables layout and its generic accountType data source, retaining supplier obligations.
 if(!v.pagos){v.pagos=v.cobranza.replace("const accountType='in'","const accountType='out'").replaceAll('Cuentas por cobrar','Cuentas por pagar').replaceAll('por cobrar','por pagar').replaceAll('cobranza','pagos').replaceAll('Cobranza','Pagos').replaceAll('cobrar','pagar').replaceAll('Cobrar','Pagar').replaceAll('Cobrado','Pagado').replaceAll('cobrado','pagado').replaceAll('cliente','proveedor').replaceAll('Cliente','Proveedor')}
 for(const [route,kind] of [['flujo','flow'],['balance','balance'],['pagos','payable'],['caja','cash']])v[route]=inject(v[route],"document.body.dataset.loanReport="+JSON.stringify(kind)+";\n"+report);
 s=s.replace(line,()=> 'const views='+JSON.stringify(v).replace(/</g,'\\u003c')+';');
 s=s.replaceAll('V72.16','V72.21').replaceAll('v72.16','v72.21');
 swap('<button data-view="flujo" title="Flujo de caja"><span class="navsublabel">Flujo de caja</span><small>V2</small>','<button data-view="flujo" title="Flujo de caja"><span class="navsublabel">Flujo de caja</span><small>V3</small>');
 swap('"flujo":["Reportes","Flujo de caja","V2"]','"flujo":["Reportes","Flujo de caja","V3"]');
 // V72.16 header fix is intentionally unchanged; only global version string is updated.
 return s;
}
