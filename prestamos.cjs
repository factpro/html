const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
module.exports=function patchLoans(s){
 const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8'),swap=(a,b)=>{if(s.split(a).length!==2)throw Error('Préstamos: ancla no única '+a.slice(0,100));s=s.replace(a,()=>b)};
 const rules=read('prestamos-rules.js'),host=read('prestamos-host.js'),ui=read('prestamos-ui.js'),movement=read('prestamos-movement.js'),report=read('prestamos-report.js'),bank=read('prestamos-bank.js'),flow=read('prestamos-flow.js');for(let x of [rules,host,ui,movement,report,bank,flow])new vm.Script(x);
 swap('<button data-view="bancos" title="Bancos y cajas">','<button data-view="prestamos" title="Préstamos"><span class="navsublabel">Préstamos</span><small>V1</small></button><button data-view="bancos" title="Bancos y cajas">');
 swap('const routeMeta={','const routeMeta={"prestamos":["Finanzas","Préstamos","V1"],');
 swap('window.OrdenCloseAccountMovement=(saved=false)=>',rules+'\n'+host+'\nwindow.OrdenCloseAccountMovement=(saved=false)=>');
 swap("mode==='personal'?f.contentWindow.OrdenOpenPersonalMovement(type,items):mode?", "mode==='loan'?f.contentWindow.OrdenOpenLoanMovement(type,items):mode==='personal'?f.contentWindow.OrdenOpenPersonalMovement(type,items):mode?");
 swap("if(currentRoute.startsWith('rrhh-'))origin?.contentWindow.pAfterMovement?.(saved);else if(saved)", "if(currentRoute==='prestamos')origin?.contentWindow.OrdenLoanAfterMovement?.(saved);else if(currentRoute.startsWith('rrhh-'))origin?.contentWindow.pAfterMovement?.(saved);else if(saved)");
 const line=s.split('\n').find(x=>x.startsWith('const views=')),v=JSON.parse(line.slice(12,line.lastIndexOf('};')+1));
 const inject=(h,code)=>{if(!h.includes('</body>'))throw Error('Préstamos: cierre del módulo no encontrado');return h.replace('</body>',()=>'<script>'+code+'</script></body>')};
 v.prestamos=read('prestamos-ui.html').replace('/*LOAN_UI*/',()=>ui);
 v.movimientos=inject(v.movimientos.replace('x.operation===op&&x.type===m.type&&x.currency===m.currency','x.operation===op&&x.type===m.type&&x.currency===m.currency&&(!m.loanLink||x.status!=="void")'),movement);
 v.bancos=inject(v.bancos,bank);
 v.flujo=inject(v.flujo,flow);
 // The underlying V72.16 payables route exists in the menu and metadata but was missing from the rendered view map.
 // Reuse the exact receivables layout and its generic accountType data source, retaining supplier obligations.
 if(!v.pagos){v.pagos=v.cobranza.replace("const accountType='in'","const accountType='out'").replaceAll('Cuentas por cobrar','Cuentas por pagar').replaceAll('por cobrar','por pagar').replaceAll('cobranza','pagos').replaceAll('Cobranza','Pagos').replaceAll('cobrar','pagar').replaceAll('Cobrar','Pagar').replaceAll('Cobrado','Pagado').replaceAll('cobrado','pagado').replaceAll('cliente','proveedor').replaceAll('Cliente','Proveedor')}
 for(const [route,kind] of [['flujo','flow'],['balance','balance'],['pagos','payable'],['caja','cash']])v[route]=inject(v[route],"document.body.dataset.loanReport="+JSON.stringify(kind)+";\n"+report);
 s=s.replace(line,()=> 'const views='+JSON.stringify(v).replace(/</g,'\\u003c')+';');
 s=s.replaceAll('V72.16','V72.17').replaceAll('v72.16','v72.17');
 // V72.16 header fix is intentionally unchanged; only global version string is updated.
 return s;
}
