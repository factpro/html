const fs=require('node:fs'),path=require('node:path');
function saleSuccessUI(){
 let sale,format='A4';
 const el=id=>document.getElementById(id);
 const amount=n=>(sale.currency==='USD'?'US$ ':'S/ ')+(Number(n||0)/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
 function status(t,bad=false){el('successStatus').textContent=t;el('successStatus').dataset.error=String(bad)}
 function paper(size){
 const rows=sale.items.map(i=>`<tr><td>${esc(i.name)}${i.free?' (gratuito)':''}</td><td>${esc(i.qty)}</td><td>${esc(amount(i.total))}</td></tr>`).join('');
 return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(sale.no)}</title><style>@page{size:${size==='Ticket'?'80mm 200mm':size};margin:${size==='Ticket'?'4mm':'12mm'}}body{font:14px system-ui,sans-serif;color:#202630;margin:0 auto;max-width:${size==='Ticket'?'72mm':'180mm'}}h1{font-size:20px}p{margin:6px 0}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{padding:6px 2px;border-bottom:1px solid #ddd;text-align:left;overflow-wrap:anywhere}th:last-child,td:last-child{text-align:right}.total{text-align:right;font-size:19px;font-weight:700;margin-top:15px}.note{font-size:12px;color:#555;margin-top:20px}</style></head><body><h1>Venta · ${esc(sale.no)}</h1><p>Cliente: ${esc(sale.name)}</p><p>Fecha: ${esc(sale.date)}</p><p>Condición: ${esc(sale.term)}</p><table><thead><tr><th>Producto</th><th>Cant.</th><th>Importe</th></tr></thead><tbody>${rows}</tbody></table><p class="total">Total ${esc(amount(sale.total))}</p><p class="note">Representación de demostración. No es un comprobante fiscal ni se ha enviado a SUNAT.</p></body></html>`;
 }
 function print(size){format=size;const w=window.open('','_blank');if(!w){status('Permite ventanas emergentes para imprimir.',true);return}w.document.open();w.document.write(paper(size));w.document.close();w.focus();w.print()}
 function download(){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([paper(format)],{type:'text/html;charset=utf-8'}));a.href=url;a.download=sale.no.replace(/[^a-z0-9_-]/gi,'-')+'-'+format+'.html';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status('Representación local descargada.')}
 function addEmail(){const r=document.createElement('div');r.className='success-email';r.innerHTML='<input class="control" type="email" aria-label="Correo adicional" placeholder="cliente@empresa.pe"><button type="button" class="btn" aria-label="Quitar correo">×</button>';r.lastElementChild.onclick=()=>r.remove();el('successEmails').append(r);r.firstElementChild.focus()}
 window.OrdenSaleSuccess=function(record){
 sale=structuredClone(record);format='A4';const contact=OrdenFunds.customer(val('customer'));
 modal('Venta con éxito','Comprobante '+sale.no,`<div class="sale-success"><div class="success-total"><span>Total de la venta</span><strong>${esc(amount(sale.total))}</strong></div><section><h4>Compartir comprobante</h4><label for="successEmail">Correo electrónico</label><div id="successEmails"><input class="control" type="email" id="successEmail" placeholder="cliente@empresa.pe" value="${esc(contact.email||'')}"></div><div class="success-actions"><button class="btn" type="button" id="successAdd">+ Agregar correo</button><button class="btn" type="button" id="successSend">Enviar correo(s)</button></div><label for="successPhone">WhatsApp</label><div class="success-phone"><input class="control" type="tel" id="successPhone" placeholder="+51 999 999 999" value="${esc(contact.phone||'')}"><button class="btn" type="button" id="successWA">Enviar WhatsApp</button></div></section><section><h4>Impresión y descarga</h4><div class="success-print"><button class="btn" type="button" data-success-print="A4">A4</button><button class="btn" type="button" data-success-print="A5">A5</button><button class="btn" type="button" data-success-print="Ticket">Ticket</button><select class="control" id="successDownload" aria-label="Descargar"><option value="">Descargar</option><option value="pdf">PDF · guardar al imprimir</option><option value="html">HTML de demostración</option></select></div></section><p class="success-note">Registro local. Envíos simulados; no se emite un comprobante fiscal.${sale.items.some(i=>i.free)?' Los ítems gratuitos requieren validación tributaria.':''}</p><p id="successStatus" class="success-status" role="status" aria-live="polite"></p></div>`,
 '<button class="btn" onclick="closeModal()">Cerrar</button><button class="btn primary" type="button" id="successNew">Nueva venta</button>');
 el('successAdd').onclick=addEmail;
 el('successSend').onclick=()=>{const inputs=[...el('successEmails').querySelectorAll('input')].filter(x=>x.value.trim());if(!inputs.length||inputs.some(x=>!x.checkValidity()))return status('Ingresa un correo válido.',true);status('Envío simulado a '+inputs.length+' destinatario(s). No se envió ningún correo.')};
 el('successWA').onclick=()=>{if(!/^\+?\d{8,15}$/.test(el('successPhone').value.trim().replace(/[\s()-]/g,'')))return status('Ingresa un número válido con código de país.',true);status('Envío por WhatsApp simulado. No se contactó al destinatario.')};
 el('modalbody').querySelectorAll('[data-success-print]').forEach(b=>b.onclick=()=>print(b.dataset.successPrint));
 el('successDownload').onchange=ev=>{const k=ev.target.value;ev.target.value='';if(k==='pdf')print(format);if(k==='html')download()};
 el('successNew').onclick=async()=>{if(window.OrdenNewSaleAfterSuccess?.()){closeModal();return}try{await draftOp('readwrite',s=>s.delete('sale'));localStorage.removeItem('orden_sales_demo')}catch(err){status('No se pudo limpiar el borrador local.',true);return}closeModal();location.reload()};
 el('successNew').focus({preventScroll:true});
 };
 const back=el('modalback');
 function sync(){try{if(parent!==window)parent.document.body.classList.toggle('orden-sale-success-open',!back.classList.contains('hidden')&&!!el('modalbody').querySelector('.sale-success')&&!window.frameElement?.hidden)}catch{}}
 new MutationObserver(sync).observe(back,{attributes:true,attributeFilter:['class']});
 new MutationObserver(sync).observe(el('modalbody'),{childList:true});
 if(window.frameElement)new MutationObserver(sync).observe(window.frameElement,{attributes:true,attributeFilter:['hidden']});
 window.addEventListener('pagehide',()=>{try{parent.document.body.classList.remove('orden-sale-success-open')}catch{}});
}
const saleSuccessStyle="<style id=\"ordenSaleSuccessStyle\">\nhtml body #modalback:has(.sale-success):not(.hidden){background:rgba(0,0,0,.46);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);padding:12px;z-index:85}\nhtml body #modalback:has(.sale-success) .modal{position:relative;width:min(100%,470px);max-height:calc(100dvh - 24px);display:flex;flex-direction:column;overflow:hidden;border:1px solid rgba(0,0,0,.14);border-radius:18px;box-shadow:0 24px 70px rgba(0,0,0,.38),0 4px 14px rgba(0,0,0,.16)}\nhtml body #modalback:has(.sale-success) .modalhead{flex:none;padding:66px 18px 12px;justify-content:center;text-align:center;border-bottom:0}\n#modalback:has(.sale-success) .modalhead::before{content:\"\";position:absolute;top:14px;left:calc(50% - 21px);width:42px;height:42px;border-radius:50%;background:#e5f6ed}\n#modalback:has(.sale-success) .modalhead::after{content:\"\";position:absolute;top:25px;left:calc(50% - 10px);width:18px;height:10px;border:solid #16805a;border-width:0 0 3px 3px;transform:rotate(-45deg)}\n#modalback:has(.sale-success) .modalhead .iconbtn{position:absolute;right:12px;top:12px}\n#modalback:has(.sale-success) .modalhead h3{font-size:22px;letter-spacing:-.4px}\n#modalback:has(.sale-success) .modalhead p{margin-top:4px;font-size:13px}\nhtml body #modalback:has(.sale-success) .modalbody{padding:0 18px 10px;min-height:0;overflow:auto;overscroll-behavior:contain}\n.sale-success{display:grid;gap:12px;color:#252b33}\n.success-total{display:flex;justify-content:space-between;align-items:center;border-radius:10px;background:#f1f8f4;padding:10px 12px;gap:8px;color:#16684b}\n.success-total strong{font-size:23px;white-space:nowrap;font-variant-numeric:tabular-nums}\n.sale-success section{display:grid;gap:7px;min-width:0}\n.sale-success h4{margin:0;font-size:14px}\n.sale-success label{font-size:12px;font-weight:600;color:#5c6775}\n.sale-success .control{width:100%;min-width:0;min-height:39px;height:auto;font-size:14px}\n#successEmails{display:grid;gap:5px}\n.success-email,.success-phone,.success-actions{display:flex;gap:6px;align-items:center;min-width:0}\n.success-email input,.success-phone input{flex:1;min-width:0}\n.sale-success .btn{min-height:38px;white-space:nowrap;font-size:12px;padding:6px 9px}\n.success-actions{justify-content:space-between}\n#successSend,#successWA{color:#245ea8;background:#edf4ff;border-color:#d5e3f6}\n.success-print{display:grid;grid-template-columns:repeat(3,minmax(0,.7fr)) minmax(0,1.5fr);gap:6px}\n.success-print .control{font-size:12px;padding:5px}\n.success-note,.success-status{margin:0;font-size:11px;color:#68717e;line-height:1.4}\n.success-status:empty{display:none}\n.success-status{color:#16805a}\n.success-status[data-error=true]{color:#b42318}\nhtml body #modalback:has(.sale-success) .modalfoot{padding:10px 18px;flex:none;display:flex;justify-content:flex-end;gap:8px;border-top:1px solid #e6e8ec;background:#fff}\n#modalback:has(.sale-success) .modalfoot .primary{background:#181a1d;color:white;border-color:#181a1d}\n@media(max-width:700px){html body #modalback:has(.sale-success):not(.hidden){padding:8px;align-items:center}html body #modalback:has(.sale-success) .modal{max-height:calc(100dvh - 16px);border-radius:16px}html body #modalback:has(.sale-success) .modalbody{padding-inline:12px}html body #modalback:has(.sale-success) .modalfoot{padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px))}.sale-success .control{font-size:16px}.success-print .control{font-size:12px}}\n</style>";
function patchPOS(s){
 const rep=(a,b)=>{if(!s.includes(a))throw Error('No se encontró '+a.slice(0,80));s=s.replace(a,()=>b)};
 const css=`<style id="posStyle">
#pos[hidden],#posPay[hidden]{display:none!important}body.pos-mode .purchase-sheet,body.pos-mode footer.footer{display:none!important}body.pos-mode .page{max-width:none!important;padding:10px!important}#pos{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(310px,1fr);gap:10px;min-height:calc(100dvh - 20px);color:#252b33}#pos *{box-sizing:border-box}#pos button,#posPay button{font:inherit;cursor:pointer}#pos .pc,#pos .po{border:1px solid #e4e6ea;border-radius:12px;background:#fff;display:flex;flex-direction:column;min-width:0;overflow:hidden}#pos .pt,#pos .pf,#pos .ph{display:flex;align-items:center;gap:6px;padding:10px;border-bottom:1px solid #e4e6ea}#pos .pt input{flex:1;min-width:0}#pos input,#pos select,#pos .pb{border:1px solid #e1e5e9;border-radius:8px;background:#f7f8fa;color:#252b33;min-height:38px;padding:7px 9px;font:inherit}#pos .pb{background:#fff;white-space:nowrap}#pos .pb:hover,#pos .pb[aria-pressed=true]{background:#eaf1ff;border-color:#b9cdec}#pos .pf{flex-wrap:wrap;padding:8px 10px}#pos .pf button{border:1px solid transparent;border-radius:7px;background:#f4f5f7;color:#687482;padding:6px 9px;font-size:12px}#pos .pf button.on{background:#eaf1ff;color:#245ea8;border-color:#d8e5f9}#pos .pf small{margin-left:auto;color:#78818e}#pos .pg{display:grid;grid-template-columns:repeat(auto-fill,minmax(125px,1fr));align-content:start;gap:9px;padding:10px;flex:1;background:#f6f7fb;overflow:auto}#pos .product{position:relative;display:flex;flex-direction:column;text-align:left;gap:6px;background:white;border:1px solid #e3e6eb;border-radius:11px;padding:8px;min-width:0;min-height:153px;transition:border-color .15s,box-shadow .15s}#pos .product:hover,#pos .product.sel{border-color:#91b1e9;box-shadow:0 2px 8px #2563eb13}#pos .photo{height:83px;background:#eef0f4;border-radius:7px;display:grid;place-items:center;color:#8b97a7;overflow:hidden}#pos .photo svg{width:30px;height:30px}#pos .photo img{width:100%;height:100%;object-fit:cover}#pos .product strong{font-size:13px;overflow-wrap:anywhere;line-height:1.3}#pos .product small{color:#78818e;font-size:11px;display:block}#pos .price{display:flex;justify-content:space-between;align-items:center;gap:4px;margin-top:auto;font-size:13px;font-weight:650}#pos .qtybadge{position:absolute;right:11px;top:11px;background:#2563eb;color:#fff;border-radius:20px;padding:2px 7px;font-size:11px}#pos .new{border-style:dashed;align-items:center;justify-content:center;color:#667487;text-align:center}#pos .new i{font-style:normal;width:36px;height:36px;border-radius:50%;background:#eaf1ff;color:#2563eb;display:grid;place-items:center;font-size:24px}#pos .pg.list{display:flex;flex-direction:column}#pos .pg.list .product{flex-direction:row;align-items:center;min-height:64px}#pos .pg.list .photo{width:58px;height:50px;flex:none}#pos .pg.list .price{margin:0 0 0 auto}#pos .pg.list .qtybadge{position:static}#pos .fields{display:grid;grid-template-columns:minmax(100px,.8fr) minmax(0,1.2fr);gap:8px;padding:10px;border-bottom:1px solid #e4e6ea}#pos .fields .field{min-width:0}#pos .fields label{font-size:11px;color:#65707c;display:block;margin-bottom:4px}#pos .fields select,#pos .fields input{width:100%;min-width:0}#pos .fields .fieldlabel{display:flex;justify-content:space-between;gap:3px;flex-wrap:wrap}#pos .fields .orden-client-actions{display:flex;gap:5px}#pos .fields .orden-client-actions button{font-size:10px;color:#1765c6;padding:0}#pos .fields .inputwrap{display:flex;min-width:0}#pos .fields .inputwrap input{flex:1}#pos .ph{justify-content:space-between;font-size:13px}#pos .cart{flex:1;overflow:auto;min-height:145px;padding:0 10px}#pos .empty{display:grid;place-items:center;align-content:center;gap:8px;min-height:180px;color:#85909d;text-align:center}#pos .empty svg{width:30px;height:30px}#pos .row{padding:10px 0;border-bottom:1px solid #eef0f3}#pos .rhead,#pos .rfoot{display:flex;align-items:center;gap:7px}#pos .rhead b{flex:1;min-width:0;font-size:13px;overflow-wrap:anywhere}#pos .rhead small{display:block;font-weight:400;color:#7c8794;font-size:11px}#pos .remove{color:#bd5260;background:#fff1f2;border:0;border-radius:7px;width:28px;height:28px}#pos .rfoot{align-items:end;margin-top:8px;flex-wrap:wrap}#pos .rfoot label{display:grid;gap:3px;font-size:10px;color:#7c8794}#pos .qty{display:flex;align-items:center;gap:3px}#pos .qty button{width:27px;height:30px;border:1px solid #e1e5e9;border-radius:6px;background:#f7f8fa}#pos .row input,#pos .row select{min-height:30px;height:30px;padding:4px;font-size:13px}#pos .qty input{width:49px;text-align:center}#pos .rfoot input{max-width:75px}#pos .total{margin-left:auto;font-size:14px;font-weight:650}#pos .row details{margin-top:8px;color:#687482;font-size:12px}#pos .row details div{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:6px}#pos .row input[type=checkbox]{height:auto;min-height:0}#pos .ps{border-top:1px solid #e4e6ea;padding:8px 10px 10px;margin-top:auto}#pos .ps .summary-panel{border:0!important;box-shadow:none!important;margin:0!important}#pos .ps .summary-panel>.head,#pos .ps .summaryfoot{display:none!important}#pos .ps .summary{padding:0!important}#pos .primary,#posPay .primary{background:#171a20;color:white;border:0;border-radius:9px;min-height:44px;width:100%;padding:10px;font-weight:650}#pos .primary:hover,#posPay .primary:hover{background:#303743}#pos .mobile,#pos .back{display:none}#posPay{position:fixed;inset:0;z-index:75;background:#1f29375c;display:flex;justify-content:center;align-items:center;padding:12px}#posPay .paybox{width:min(490px,100%);max-height:92dvh;overflow:auto;background:white;border-radius:14px;padding:15px;box-shadow:0 16px 45px #0002}#posPay .payhead{display:flex;justify-content:space-between;align-items:center;font-weight:650}#posPay .payhead button{border:0;background:#f3f4f6;border-radius:7px;width:32px;height:32px}#posPay .paytotal{text-align:center;font-size:27px;font-weight:650;margin:12px 0}#posPay .paytotal small{display:block;color:#78818e;font-size:12px;font-weight:400}#posPay .payment-panel{border:0!important;box-shadow:none!important;margin:0 0 10px!important}#posPay .payment-panel>.head{display:none!important}#posPay .paymentbody{padding:0!important}#posPay .quick{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px}#posPay .quick button{border:1px solid #e1e5e9;background:#f6f7fb;border-radius:7px;padding:8px;font-size:12px}#posPay .quick button[aria-pressed=true]{background:#eaf1ff;color:#245ea8;border-color:#9ab6ed}
@media(max-width:700px){body.pos-mode .page{padding:6px!important}#pos{display:block}#pos .pc,#pos .po{min-height:calc(100dvh - 12px);border-radius:10px}#pos .po{display:none}#pos.review .pc{display:none}#pos.review .po{display:flex}#pos .pg{grid-template-columns:repeat(2,minmax(0,1fr))}#pos .mobile{display:block;position:sticky;bottom:0;background:white;border-top:1px solid #e4e6ea;padding:9px 10px calc(9px + env(safe-area-inset-bottom,0px));z-index:5}#pos .back{display:block}#pos input,#pos select{font-size:16px!important}#pos .cart{min-height:calc(100dvh - 390px)}#pos .ps{position:sticky;bottom:0;background:white;padding-bottom:calc(10px + env(safe-area-inset-bottom,0px))}#posPay{align-items:flex-end;padding:0}#posPay .paybox{border-radius:14px 14px 0 0;max-height:95dvh;padding-bottom:calc(15px + env(safe-area-inset-bottom,0px))}}

/* POS: bounded workspace and independently scrolling panes */
html:has(body.pos-mode),body.pos-mode{height:100%;max-height:100%;overflow:hidden!important;overscroll-behavior:none}
body.pos-mode .page{height:100dvh!important;min-height:0!important;max-height:100dvh!important;margin:0!important;padding:8px!important;overflow:hidden!important;background:#f6f7fb}
#pos{height:100%;min-height:0;max-height:100%;grid-template-columns:minmax(0,var(--p-left,7fr)) 14px minmax(0,var(--p-right,3fr));grid-template-rows:minmax(0,1fr);gap:0}
#pos .pc,#pos .po{height:100%;min-height:0;max-height:100%;overflow:hidden}
#pos .pt,#pos .pf,#pos .ph,#pos .fields,#pos .ps,#pos .mobile,#pos .ptabs{flex:none}
#pos .pg,#pos .cart{flex:1 1 0;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#cbd1db transparent;touch-action:pan-y}
#pos .pg.list .product{flex:none}#pos .empty{min-height:100px;height:100%}
#pos .ps{position:static;background:#fff;max-height:49%;display:flex;flex-direction:column;gap:6px;min-height:0}
#pos #pSummary{min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
#pos .ps .primary{flex:none}
#pos .ps .summary-panel{max-width:none!important;width:100%!important}
#pos .pdivide{position:relative;display:grid;place-items:center;cursor:col-resize;touch-action:none;outline-offset:-2px;user-select:none}
#pos .pdivide:before{content:'';width:3px;height:44px;background:#c8ced8;border-radius:5px;transition:background .15s}
#pos .pdivide:hover:before,#pos .pdivide:focus-visible:before,#pos .pdivide.drag:before{background:#2563eb;width:4px}
#pos .pdivide button{position:absolute;top:calc(50% + 30px);width:14px;height:23px;border:0;border-radius:5px;background:#e8ecf2;color:#65707c;padding:0;font-size:12px}
#pos .ptabs{display:flex;gap:5px;align-items:center;padding:7px 8px;border-top:1px solid #e4e6ea;background:#fff;min-width:0}
#pos .ptabscroll{display:flex;gap:5px;overflow-x:auto;flex:1;min-width:0;scrollbar-width:thin;overscroll-behavior-x:contain}
#pos .ptab{display:flex;align-items:center;flex:none;border:1px solid #e4e6ea;border-radius:8px;background:#f8fafc;overflow:hidden;min-width:90px}
#pos .ptab.active{background:#eef4ff;border-color:#b8cdef;color:#245ea8}
#pos .ptab button{border:0;background:transparent;color:inherit;padding:6px 8px;text-align:left;min-height:38px;white-space:nowrap}
#pos .ptab button small{display:block;font-size:10px;color:#69778a}
#pos .ptab .ptabclose{padding:6px 7px;color:#7b8490}
#pos .ptabnew{flex:none;width:36px;height:38px;border:1px dashed #c8cfda;border-radius:8px;background:white;color:#34445b;font-size:20px}
#pos .fields{grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);padding:8px}
#pos .fields .inputwrap{min-width:0}#pos .fields .inputwrap input{width:0;flex:1}
#pos .ph{padding:7px 9px;flex-wrap:wrap}#pos .pt{padding:8px}#pos .pf{padding:6px 8px}
#posPay{background:rgba(0,0,0,.46);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);padding:14px;z-index:75}
#posPay .paybox{padding:0;max-height:calc(100dvh - 28px);width:min(560px,100%);display:flex;flex-direction:column;overflow:hidden;border:1px solid rgba(0,0,0,.18);border-radius:18px;box-shadow:0 24px 70px rgba(0,0,0,.38),0 4px 14px rgba(0,0,0,.16)}
#posPay .payhead{padding:16px 18px;border-bottom:1px solid #e9edf2;flex:none}
#posPay .payhead small{display:block;color:#778393;font-size:12px;font-weight:400;margin-top:3px}
#posPay .paybody{padding:14px 18px;overflow:auto;min-height:0;overscroll-behavior:contain;scrollbar-width:thin}
#posPay .paytotal{background:#f6f7fb;border:1px solid #e8ecf2;border-radius:12px;padding:12px;margin:0 0 14px;text-align:left;font-size:30px;letter-spacing:-.5px}
#posPay .quick{gap:7px}#posPay .quick button{min-height:39px;padding:8px 12px;background:#fff}
#posPay .payfoot{padding:12px 18px;border-top:1px solid #e9edf2;background:#fff;flex:none}
#posPay .payfoot .primary{min-height:46px}
body.pos-mode #modalback:not(.hidden){background:#18233555;backdrop-filter:blur(3px);padding:12px}
body.pos-mode #modalback .modal{max-height:calc(100dvh - 24px);border-radius:16px;overflow:hidden;display:flex;flex-direction:column}
body.pos-mode #modalback .modalhead,body.pos-mode #modalback .modalfoot{flex:none}
body.pos-mode #modalback .modalbody{overflow:auto;min-height:0;overscroll-behavior:contain}
@media(min-width:701px) and (max-width:1000px){#pos .pg{grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:6px;padding:7px}#pos .product{min-height:136px;padding:6px}#pos .photo{height:65px}#pos .fields{grid-template-columns:minmax(0,1fr)}#pos .pt{gap:4px}#pos .pt .pb{padding:6px}}
@media(max-width:700px){body.pos-mode .page{padding:5px!important}#pos{display:block}#pos .pdivide{display:none}#pos .pc,#pos .po{min-height:0;height:100%}#pos .po,#pos.review .pc{display:none}#pos.review .po{display:flex}#pos .pg{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;padding:7px}#pos .cart{min-height:0}#pos .mobile,#pos .ps{position:static}#pos .fields{grid-template-columns:minmax(0,1fr) minmax(0,1.4fr)}#pos .ptab button{min-height:42px}#posPay{padding:0;align-items:flex-end}#posPay .paybox{max-height:95dvh;border-radius:18px 18px 0 0}#posPay .payfoot{padding-bottom:calc(12px + env(safe-area-inset-bottom,0px))}}
@media(max-height:480px){#pos .ps{max-height:55%}#pos .fields{padding:4px;gap:4px}#pos .ph{padding:4px 7px}#pos .ptabs{padding:3px 5px}#pos .product{min-height:115px}#pos .photo{height:48px}}

/* V71.81: compact checkout, original sale item and select controls */
body.pos-mode #pos{position:fixed;inset:5px;max-height:none;height:auto;min-height:0;width:auto;grid-template-rows:minmax(0,1fr)}
#pos .po,#pos .pc{height:100%;min-height:0}
#pos .pt,#pos .ph{padding:6px 8px;min-height:0}
#pos .pt .pb{display:grid;place-items:center;min-width:32px;min-height:34px;padding:5px}
#pos .pt .pb svg{width:17px;height:17px}
#pos .pf{padding:5px 8px;gap:4px}
#pos .pf .test-load{margin-left:auto;background:transparent;border:1px dashed #c8d0dd;font-size:11px}
#pos .pf small{margin-left:0}
#pos .pg{padding:7px;gap:7px;align-content:start}
#pos .product{min-height:122px;padding:6px;gap:4px}
#pos .photo{height:62px}
#pos .product strong{font-size:12px}
#pos .product.sel{border-color:#9db7ec;background:#f9fbff}
#pos .qtybadge{top:9px;right:9px;min-width:22px;text-align:center;box-shadow:0 1px 4px #1e3a8a30;font-weight:650}
#pos .cart.product-section{padding:5px 7px 0;margin:0;border:0;border-radius:0;background:#f6f7fb;min-height:0}
html body.pos-mode #pos #mobileRows{display:block!important;padding:0!important;margin:0!important}
html body.pos-mode #pos #mobileRows .ord-mobile-compact{padding:5px!important;margin:0 0 5px!important}
html body.pos-mode #pos #mobileRows .ord-mobile-summary{min-height:42px;grid-template-columns:minmax(0,1fr) minmax(49px,20%) minmax(52px,22%) 27px;gap:4px}
html body.pos-mode #pos #mobileRows .ord-mobile-name{min-height:39px;padding:2px 0!important}
html body.pos-mode #pos #mobileRows .ord-mobile-name strong{font-size:12px}
html body.pos-mode #pos #mobileRows .ord-mobile-name small{font-size:11px}
html body.pos-mode #pos #mobileRows .ord-mobile-pair .control{height:25px!important;min-height:25px!important;font-size:13px!important}
html body.pos-mode #pos #mobileRows .ord-mobile-pair select.control{height:21px!important;min-height:21px!important;font-size:10px!important}
html body.pos-mode #pos #mobileRows .ord-mobile-price span{line-height:20px}
html body.pos-mode #pos #mobileRows .ord-mobile-remove{height:40px!important}
html body.pos-mode #pos #mobileRows .ord-mobile-detail input,html body.pos-mode #pos #mobileRows .ord-mobile-detail select{min-height:32px}
#pos #mobileRows .empty{min-height:95px;height:auto}
#pos #mobileRows .pos-recent{animation:posRecent .65s ease-out}
@keyframes posRecent{from{background:#dce9ff;border-color:#8aacef}to{background:#fff}}
#pos .po .fields{grid-template-columns:minmax(105px,1fr) minmax(64px,.58fr) minmax(0,1.5fr);gap:6px;padding:7px 8px}
#pos .po .fields .customer{min-width:0}
#pos .po .fields .fieldlabel{margin:0;align-items:center}
#pos .po .fields label{white-space:nowrap;font-size:10px;margin-bottom:3px;overflow:hidden;text-overflow:ellipsis}
#pos .po .fields .client-hint{display:none}
#pos .po .fields .orden-sale-native-select{display:none!important}
#pos .po .fields .orden-sale-select-trigger{display:flex;align-items:center;justify-content:space-between;text-align:left;gap:5px;padding:0 7px;font-size:12px;height:34px;min-height:34px}
#pos .po .fields .orden-sale-select-trigger:hover{border-color:transparent;background:linear-gradient(#fff,#fff) padding-box,linear-gradient(120deg,#91b9ff,#e1e7ef 65%,#96b9ee) border-box}
#pos .po .fields .inputwrap{height:34px;min-height:34px}
#pos .po .fields .inputwrap input{height:32px;min-height:0;padding:0 5px;border:0;background:transparent;border-radius:0;font-size:12px}
#pos .po .fields .inputwrap .iconbtn{width:26px;height:30px;padding:3px}
#pos .ps{margin:0;padding:5px 8px 7px;gap:5px;max-height:45%;flex:none}
#pos .ps .summary-panel,#pos .ps .summary{margin:0!important;padding:0!important;min-height:0!important}
#pos .ps .summary .sumline{min-height:0!important;padding:3px 0!important;margin:0!important;font-size:12px!important;line-height:1.2!important}
#pos .ps .summary .grand{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:3px 0!important;margin:0!important;min-height:0!important;border:0!important;box-shadow:none!important;background:none!important}
#pos .ps .summary .grand span{font-size:12px!important}
#pos .ps .summary .grand strong{font-size:21px!important;line-height:1.2}
#pos .ps .summary .sumline .control{height:29px!important;min-height:29px!important}
#pos .ps:not(.show-breakdown) .summary .sumline{display:none!important}
#pos .ps .pbreak{display:flex;justify-content:flex-end;align-items:center;padding:0}
#pos .ps .pbreak button{border:0;background:transparent;color:#64748b;font-size:11px;padding:2px 0}
#pos .ps .primary,#pos .mobile .primary{min-height:42px;padding:7px 9px}
#pos .mobile{padding:6px 8px}
#pos .ptabs{padding:5px 7px}
@media(min-width:701px) and (max-width:1100px){#pos .po .fields{grid-template-columns:minmax(0,1fr) minmax(0,.7fr)}#pos .po .fields .customer{grid-column:1/-1}}
@media(max-width:700px){body.pos-mode #pos{inset:4px}#pos .po .fields{grid-template-columns:minmax(0,1fr) minmax(0,.7fr)}#pos .po .fields .customer{grid-column:1/-1}#pos .po .fields .inputwrap input{font-size:16px}#pos .pg{grid-template-columns:repeat(2,minmax(0,1fr))}#pos .pt .pb{min-width:30px;padding:4px}#pos .ps{padding-bottom:calc(6px + env(safe-area-inset-bottom,0px))}html body.pos-mode #pos #mobileRows .ord-mobile-pair input.control{font-size:16px!important}}

/* V71.81: touch-first checkout */
#posPay .paybox{width:min(920px,100%);max-height:calc(100dvh - 22px);border-radius:16px}
#posPay .payhead{padding:12px 16px}
#posPay .paybody{padding:0;display:grid;grid-template-columns:minmax(0,.94fr) minmax(0,1.06fr);gap:0;overflow:hidden;flex:1 1 auto}
#posPay .payfast,#posPay .paydetail{min-height:0;min-width:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;padding:14px}
#posPay .payfast{background:#f6f7fb;border-right:1px solid #e4e8ef}
#posPay .paytotal{background:#fff;border:1px solid #e2e7ee;font-size:34px;margin:0 0 10px;padding:11px 12px}
#posPay .paytotal small{font-size:12px}
#posPay .paycaption{font-size:12px;font-weight:650;color:#536171;margin:8px 0 6px;display:block}
#posPay .quick{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:8px}
#posPay .quick button{display:flex;align-items:center;justify-content:center;flex-direction:column;gap:4px;min-height:52px;padding:5px 3px;font-size:11px;font-weight:600;border-radius:9px;line-height:1.2;text-align:center;overflow-wrap:anywhere}
#posPay .quick button svg{width:20px;height:20px;stroke-width:1.6}
#posPay .quick button[aria-pressed=true]{background:#eaf1ff;border-color:#95b0e5;color:#245ea8}
#posPay .quick button[data-family=yape]{color:#7135a8}#posPay .quick button[data-family=plin]{color:#087c80}
#posPay .payactive{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;background:#fff;border:1px solid #e1e6ed;border-radius:9px;margin-bottom:7px}
#posPay .payactive small{font-size:11px;color:#687587;display:block}
#posPay .payactive strong{font-size:22px;letter-spacing:-.4px;font-variant-numeric:tabular-nums}
#posPay .paybills{display:flex;gap:5px;flex-wrap:wrap;margin-bottom:7px}
#posPay .paybills button,#posPay .keygrid button,#posPay .keytoggle{border:1px solid #e0e5ed;background:#fff;border-radius:8px;color:#263544;min-height:40px;font-weight:600;padding:5px}
#posPay .paybills button{flex:1 1 auto;font-size:12px}
#posPay .paybills button:first-child{background:#edf3ff;color:#245ea8;border-color:#c7d8f5}
#posPay .keygrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
#posPay .keygrid button{font-size:20px;min-height:42px}
#posPay .keygrid button[data-key=clear]{font-size:12px}
#posPay .keygrid button:active,#posPay .paybills button:active{background:#e9f0ff}
#posPay .keytoggle{display:none}
#posPay .paydetail .payment-panel{margin:0!important;padding:0!important;background:transparent}
#posPay .paydetail .paymentbody{padding:0!important}
#posPay .paydetail .condition-row{margin:0 0 10px!important;padding:0!important}
#posPay .paydetail .condition-total{display:none!important}
#posPay .paydetail .segments{width:100%;display:flex}
#posPay .paydetail .segments .seg{flex:1;min-height:36px}
#posPay .paydetail .payment-list-head{margin:0 0 8px!important;padding:4px 0!important;border:0!important}
#posPay .paydetail .payment-entry{padding:10px!important;margin-bottom:8px;border:1px solid #e2e7ef;border-radius:10px;background:#fff;min-width:0}
#posPay .paydetail .payment-entry.pos-pay-selected{border-color:#9fb8e8;box-shadow:0 0 0 1px #c9d9f5}
#posPay .paydetail .payment-fields{grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr)!important;gap:8px!important}
#posPay .paydetail .payment-fields .field{min-width:0}
#posPay .paydetail .payment-fields .control{font-size:15px;min-height:42px;height:42px}
#posPay .paydetail .payment-fields .pay-amount input{font-weight:650;font-size:21px;font-variant-numeric:tabular-nums}
#posPay .paydetail .payment-fields .field:has(input[type=date]){grid-column:1/-1}
#posPay .paydetail .payment-fields input[type=date]{height:34px;min-height:34px;font-size:13px}
#posPay .paydetail .pay-overview,#posPay .paydetail .paynote{display:none!important}
#posPay .paydetail .tax-compact{margin:5px 0}
#posPay .payfoot{padding:10px 14px;display:grid;gap:8px}
#posPay .paynumbers{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
#posPay .paymetric{padding:8px 10px;border:1px solid #e2e7ed;border-radius:9px;background:#f8fafc;min-width:0}
#posPay .paymetric small{display:block;color:#64748b;font-size:11px;margin-bottom:3px}
#posPay .paymetric strong{display:block;font-size:21px;font-weight:700;letter-spacing:-.4px;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
#posPay .paymetric.change{background:#edf8f1;border-color:#cce9d7;color:#16805a}
#posPay .paymetric.pending.owing{background:#fff6ed;border-color:#f5d9bd;color:#a76014}
#posPay .payhint{font-size:11px;color:#64748b;margin:0}
#posPay .payfoot .primary{height:44px}
#posPay .payfast.is-credit .cash-tools{display:none}
#posPay .paycreditnote{display:none;font-size:13px;color:#64748b;padding:10px 0}
#posPay .payfast.is-credit .paycreditnote{display:block}
#posPay .paynumbers.credit .change,#posPay .paynumbers.credit .received{display:none}
#posPay .paynumbers.credit{grid-template-columns:1fr}
@media(max-width:700px){
#posPay .paybox{width:100%;height:auto;max-height:calc(100dvh - 6px);padding-bottom:0;border-radius:15px 15px 0 0}
#posPay .paybody{display:block;overflow:auto;overscroll-behavior:contain}
#posPay .payfast,#posPay .paydetail{overflow:visible;padding:9px 11px}
#posPay .payfast{border-right:0;border-bottom:1px solid #e5e9ef}
#posPay .paytotal{font-size:27px;padding:7px 9px;margin-bottom:5px}
#posPay .quick{grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
#posPay .quick button{min-height:43px;font-size:10px;padding:4px 2px}
#posPay .quick button svg{width:15px;height:15px}
#posPay .payactive{padding:5px 8px;margin:4px 0}
#posPay .payactive strong{font-size:19px}
#posPay .keytoggle{display:block;width:100%;min-height:30px;font-size:12px;margin-bottom:5px}
#posPay .keygrid{display:none}#posPay .payfast.keys-open .keygrid{display:grid}
#posPay .paybills button{min-height:34px}
#posPay .payfoot{padding:7px 10px calc(7px + env(safe-area-inset-bottom,0px));gap:5px}
#posPay .paymetric{padding:6px 7px}#posPay .paymetric strong{font-size:16px}
#posPay .paymetric small{font-size:10px}
#posPay .paydetail .payment-fields .control{font-size:16px}
}
@media(max-height:550px) and (min-width:701px){#posPay .payhead{padding:7px 12px}#posPay .payfast,#posPay .paydetail{padding:9px}#posPay .payfoot{padding:6px 12px;gap:5px}#posPay .paymetric{padding:5px 8px}#posPay .paymetric strong{font-size:18px}#posPay .paytotal{font-size:28px}#posPay .keygrid button{min-height:34px}}

/* POS: único acceso para añadir pagos */
#posPay .payment-list-head.cash-only{align-items:center;gap:8px;flex-wrap:wrap}
#posPay .payment-list-head.cash-only .pay-add{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;padding:8px 12px;border:1px solid #b9cdec;border-radius:9px;background:#edf3ff;color:#245ea8;font-weight:650;white-space:nowrap}
#posPay .payment-list-head.cash-only .pay-add:hover,#posPay .payment-list-head.cash-only .pay-add:focus-visible{background:#e2edff;border-color:#8daee9}
#posPay .payment-list-head.cash-only .pay-add svg{width:16px;height:16px}
@media(max-width:420px){#posPay .payment-list-head.cash-only .pay-add{min-height:40px;padding:7px 9px}}
/* POS: catálogo sin selección permanente, carrito claro y pestañas compactas */
#pos .cart.product-section{background:#fff}
#pos #mobileRows .pos-empty{min-height:175px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;padding:20px 10px!important;color:#8793a3;text-align:center}
#pos .pos-empty-icon{display:grid;place-items:center;width:50px;height:50px;border-radius:15px;background:#f3f6fa;color:#8797ac}
#pos .pos-empty-icon svg{width:26px;height:26px;stroke-width:1.5;margin:0}
#pos .pos-empty strong{font-size:13px;color:#526173;font-weight:600}
#pos .pos-empty small{font-size:12px;line-height:1.4}
#pos .ptabscroll{flex:0 1 auto;max-width:100%;min-width:0}
#pos .ptabnew{display:grid;place-items:center;flex:none;width:36px;height:40px;border:1px solid #dce4ef;border-radius:9px;background:#f7f9fc;color:#516783;font-size:22px;line-height:1;transition:background .16s,border-color .16s,box-shadow .16s,color .16s,transform .16s}
#posPay .quick button{transition:background .16s,border-color .16s,box-shadow .16s,transform .16s,color .16s}
#posPay .quick button:focus-visible,#pos .ptabnew:focus-visible{outline:2px solid #6b9de9;outline-offset:2px}
@media(hover:hover) and (pointer:fine){
 #posPay .quick button:hover,#pos .ptabnew:hover{background:linear-gradient(145deg,#f9fbff,#e7effe);border-color:#93b5ea;box-shadow:0 4px 12px #2563eb17;transform:translateY(-1px)}
 #posPay .quick button[aria-pressed=true]:hover{background:linear-gradient(145deg,#edf4ff,#dce9ff);border-color:#77a0e6}
 #pos .ptabnew:hover{color:#245ea8}
 #pos .ptab:not(.active):hover{background:#f0f5fd;border-color:#cbdcf2}
}
#posPay .quick button:active,#pos .ptabnew:active{transform:scale(.97);box-shadow:none}
#pos .product.pos-picked{animation:posPicked .35s ease-out}
@keyframes posPicked{0%{background:#eaf1ff;border-color:#8caee9;box-shadow:0 0 0 2px #dbe9ff}100%{background:#fff;border-color:#e3e6eb;box-shadow:none}}
@media(prefers-reduced-motion:reduce){#pos .product.pos-picked{animation:none}#posPay .quick button,#pos .ptabnew{transition:none}}
/* POS: documento y cliente, sin selector de serie ni acceso a movimientos */
#pos .po .fields{grid-template-columns:minmax(104px,.8fr) minmax(0,1.2fr);gap:8px;align-items:end}
#pos .po .fields .customer{grid-column:auto;min-width:0}
#pos .po .fields .customer .fieldlabel{display:flex;flex-wrap:nowrap;justify-content:space-between;align-items:center;gap:4px;min-height:20px}
#pos .po .fields .customer .fieldlabel label{margin:0;min-width:0}
#pos .po .fields .customer #ordenClientMoves,#pos .po .fields .customer .inputwrap>button{display:none!important}
#pos .po .fields .customer .orden-client-actions{flex:none}
#pos .po .fields .customer #ordenNewClient{display:inline-flex;align-items:center;justify-content:center;min-height:22px;padding:2px 8px;border:1px solid #d5e2f5;border-radius:6px;background:#edf3ff;color:#245ea8;font-size:11px;font-weight:650;line-height:1.2;white-space:nowrap}
#pos .po .fields .customer #ordenNewClient:hover{background:#e2edff;border-color:#a7c1ed;filter:none}
#pos .po .fields .customer .inputwrap input{width:100%;flex:1;min-width:0;padding:0 8px}
#pos .po .fields .doctype label{min-height:20px;display:flex;align-items:center;margin:0}
/* POS: catálogo limpio, sin existencias visibles, con tarjetas uniformes */
#pos .pg{grid-template-columns:repeat(auto-fill,minmax(min(100%,146px),1fr));gap:9px;padding:9px;background:#f6f7fb}
#pos .pg:not(.list) .product{display:grid;grid-template-rows:64px minmax(46px,auto) auto;align-content:start;min-height:145px;padding:8px;gap:5px;border:1px solid #e7e9ee;border-radius:10px;box-shadow:none}
#pos .pg:not(.list) .product .photo{height:64px;min-height:64px;width:100%;background:#f3f4f7;border-radius:7px}
#pos .pg:not(.list) .product .photo svg{width:26px;height:26px;color:#a1adbb}
#pos .product .photo img{object-fit:contain}
#pos .product .product-info{min-width:0;display:block}
#pos .product .product-info strong{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;font-size:12px;line-height:1.35;font-weight:600;color:#252b33}
#pos .product .product-info small{margin-top:2px;color:#8c96a4;font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.35}
#pos .product .price{display:block;white-space:nowrap;font-size:14px;line-height:1.3;font-weight:700;color:#202630;margin-top:0}
#pos .pg:not(.list) .product.new{display:flex;align-items:center;justify-content:center;gap:6px;border-style:dashed;min-height:145px}
#pos .pg.list .product{min-height:64px;gap:10px;padding:7px 10px;border-color:#e7e9ee}
#pos .pg.list .product .product-info{flex:1}
#pos .pg.list .product .price{margin-left:auto;flex:none}
@media(hover:hover) and (pointer:fine){#pos .pg .product:hover{border-color:#a9c2e9;background:#fafdff;box-shadow:0 2px 8px #2563eb12}}
@media(max-width:700px){#pos .pg{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;padding:7px}#pos .pg:not(.list) .product{padding:7px}}
/* POS: filas de altura intrínseca, sin encogimiento ni superposición */
#pos .pc{container-type:inline-size;container-name:pos-catalog}
#pos .pg:not(.list){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:max-content;align-content:start;align-items:stretch;gap:10px;padding:10px}
#pos .pg:not(.list) .product{display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;min-height:170px;height:auto;max-height:none;padding:10px;gap:7px;overflow:hidden;min-width:0}
#pos .pg:not(.list) .product .photo{flex:0 0 auto;width:100%;height:clamp(76px,10cqw,135px);min-height:76px;max-height:135px;aspect-ratio:auto}
#pos .pg:not(.list) .product .photo svg{width:clamp(27px,3.2cqw,38px);height:clamp(27px,3.2cqw,38px)}
#pos .pg:not(.list) .product .product-info{flex:0 0 auto;min-width:0}
#pos .pg:not(.list) .product .product-info strong{font-size:clamp(13px,1.35cqw,15px);line-height:1.35;min-height:2.7em}
#pos .pg:not(.list) .product .product-info small{font-size:clamp(10px,1.05cqw,12px)}
#pos .pg:not(.list) .product .price{flex:none;margin-top:auto;font-size:clamp(15px,1.6cqw,18px);line-height:1.3}
#pos .pg:not(.list) .product.new{align-items:center;justify-content:center;min-height:170px;align-self:stretch}
@container pos-catalog (max-width:285px){#pos .pg:not(.list){grid-template-columns:minmax(0,1fr)}}
@container pos-catalog (min-width:510px){#pos .pg:not(.list){grid-template-columns:repeat(3,minmax(0,1fr))}}
@container pos-catalog (min-width:685px){#pos .pg:not(.list){grid-template-columns:repeat(4,minmax(0,1fr))}}
@container pos-catalog (min-width:860px){#pos .pg:not(.list){grid-template-columns:repeat(5,minmax(0,1fr))}}
@media(max-width:700px){#pos .pg:not(.list){gap:7px;padding:7px}#pos .pg:not(.list) .product{padding:8px;gap:5px}}
#pos #pFields>.field:has(>#pricelist){min-width:0;grid-area:auto}
#pos #pFields .pos-retail-cash{align-self:end;min-width:0;max-width:100%;font-size:11px;font-weight:600;color:#26734e;background:#eef7f1;border-color:#dcebe1;white-space:normal;line-height:1.15}
#pos #pFields .pos-retail-cash:hover{background:#e0f1e7}
#pos #pFields .pos-retail-cash[data-status=closed]{background:#fff2df;border-color:#f1e3cf;color:#9a6216}
#pos #pFields .pos-retail-cash[data-status=unknown]{background:#f5f6f8;border-color:#e4e6e9;color:#66717e}
#pos:not([data-retail=true]) #pFields :is(.field:has(>#pricelist),.pos-retail-cash){display:none!important}

</style>`;
 function pos(){
  const p=id=>document.getElementById(id),q=s=>document.querySelector(s);let root,overlay,enabled=false,filter='all',barcode=false,list=false,moves=[],done=false,tabs=[],activeTab=0,sequence=0,blankFields=null,normalState=null,workspaceCompany="",switching=false,splitRatio=.70,soundOn=true,soundCtx=null,addedId=null,demoInserted=false,activePayId=null,keyBuffer=null;
  function mount(){if(root)return;root=document.createElement('section');root.id='pos';root.hidden=true;root.innerHTML='<div class="pc"><div class="pt"><input id="pSearch" type="search" placeholder="Buscar producto o servicio" autocomplete="off" aria-label="Buscar producto"><button class="pb" id="pBarcode" aria-label="Buscar por código" title="Código de barras">'+ico('barcode')+'</button><button class="pb" id="pView" title="Cambiar vista" aria-label="Cambiar vista">'+ico('layers')+'</button><button class="pb" id="pSound" title="Silenciar sonido" aria-label="Silenciar sonido" aria-pressed="true">♫</button><button class="pb" id="pStock" title="Ver stock">'+ico('box')+'</button></div><div class="pf"><button class="on" data-kind="all">Todos</button><button data-kind="product">Productos</button><button data-kind="service">Servicios</button><small id="pCount"></small><button type="button" class="test-load" id="pTestLoad" title="Agregar 30 productos de demostración a la venta actual">Probar 30 ítems</button></div><div class="pg" id="pGrid"></div><div class="ptabs"><div id="pTabs" class="ptabscroll" aria-label="Ventas abiertas"></div><button type="button" class="ptabnew" id="pNewTab" title="Nueva venta" aria-label="Nueva venta">+</button></div><div class="mobile"><button class="primary" id="pReview">Procesar venta</button></div></div><div id="pDivide" class="pdivide" role="separator" tabindex="0" aria-label="Ajustar ancho del catálogo y venta" aria-orientation="vertical" aria-valuemin="30" aria-valuemax="70"><button id="pResetSplit" type="button" title="Distribuir por igual" aria-label="Distribuir por igual">↔</button></div><div class="po"><div class="fields sales-fields" id="pFields"><button type="button" id="pCashState" class="pb pos-retail-cash" title="Consultar turno de Caja de demostración">Caja demo · Consultar</button></div><div class="ph"><button class="pb back" id="pBack">‹ Catálogo</button><b id="pTitle">Venta actual</b></div><div class="cart product-section" id="pCart"></div><div class="ps"><div class="pbreak"><button type="button" id="pBreak" aria-expanded="false">Ver desglose ⌄</button></div><div id="pSummary"></div><button class="primary" id="pCharge">Cobrar</button></div></div>';q('.page').prepend(root);
  overlay=document.createElement('div');overlay.id='posPay';overlay.hidden=true;overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','Agregar forma de pago');overlay.innerHTML='<div class="paybox"><div class="payhead"><div>Registrar cobro<small>Selecciona el medio, ingresa el dinero recibido y revisa el vuelto.</small></div><button id="pClose" aria-label="Cerrar">×</button></div><div class="paybody"><section class="payfast" id="pFast"><div class="paytotal"><small>Total de la venta</small><span id="pPayTotal">S/ 0.00</span></div><div class="cash-tools"><span class="paycaption">Medio del cobro seleccionado</span><div class="quick" id="pMethods"></div><div class="payactive"><div><small id="pActiveLabel">Cobro 1 · Efectivo</small><span class="payhint" id="pExactHint"></span></div><strong id="pActiveAmount">S/ 0.00</strong></div><div class="paybills" id="pBills"></div></div><p class="paycreditnote">Configura las cuotas y vencimientos en el panel de crédito.</p></section><section class="paydetail" id="pPayDetail"><div id="pPayment"></div></section></div><div class="payfoot"><div class="paynumbers" id="pPayNumbers"><div class="paymetric received"><small>Recibido</small><strong id="pReceived">S/ 0.00</strong></div><div class="paymetric change"><small>Vuelto a entregar</small><strong id="pChange">S/ 0.00</strong></div><div class="paymetric pending" id="pPendingBox"><small id="pPendingLabel">Falta cobrar</small><strong id="pPending">S/ 0.00</strong></div></div><p class="payhint" id="pPayHint" aria-live="polite"></p><button class="primary" id="pConfirm">Finalizar venta</button></div></div>';document.body.append(overlay);const syncPayBackdrop=()=>{try{if(parent!==window)parent.document.body.classList.toggle('orden-pos-pay-open',!overlay.hidden)}catch{}};new MutationObserver(syncPayBackdrop).observe(overlay,{attributes:true,attributeFilter:['hidden']});syncPayBackdrop();setupPay();setupWorkspace();restaurant.mount();try{soundOn=localStorage.getItem('orden.pos.sound')!=='off'}catch{}soundButton();root.addEventListener('pointerdown',unlockAudio,{capture:true,passive:true});root.addEventListener('keydown',unlockAudio,{capture:true});p('pSound').onclick=()=>{soundOn=!soundOn;try{localStorage.setItem('orden.pos.sound',soundOn?'on':'off')}catch{}soundButton();if(soundOn)beep()};p('pBreak').onclick=()=>{let open=p('pBreak').closest('.ps').classList.toggle('show-breakdown');p('pBreak').textContent=open?'Ocultar desglose ⌃':'Ver desglose ⌄';p('pBreak').setAttribute('aria-expanded',String(open))};p('pTestLoad').onclick=loadDemo;
  p('pSearch').oninput=drawCatalog;p('pSearch').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();let a=products();if(a.length===1){pick(a[0]);p('pSearch').value='';drawCatalog()}}};
  p('pBarcode').onclick=()=>{barcode=!barcode;p('pBarcode').setAttribute('aria-pressed',String(barcode));p('pSearch').placeholder=barcode?'Escanear o buscar código':'Buscar producto o servicio';p('pSearch').focus();drawCatalog()};
  p('pCashState').onclick=()=>parent.OrdenShow?.('pos/caja');p('pView').onclick=()=>{list=!list;p('pGrid').classList.toggle('list',list);p('pView').setAttribute('aria-pressed',String(list))};p('pStock').onclick=()=>stockModal();root.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{filter=b.dataset.kind;root.querySelectorAll('[data-kind]').forEach(x=>x.classList.toggle('on',x===b));drawCatalog()});
  p('pGrid').onclick=e=>{let b=e.target.closest('[data-product]');if(b)pick(catalog[Number(b.dataset.product)]);else if(e.target.closest('[data-new]')&&!done&&!restaurant.blockedEdit()){newProduct();p('modalTitle').textContent='Nuevo producto / servicio';p('modalSubtitle').textContent='Agregar ítem a la venta actual.'}};


  p('pReview').onclick=()=>{if(done){restartTab();return}if(items.length){root.classList.add('review');scrollTo(0,0)}};p('pBack').onclick=()=>{root.classList.remove('review');scrollTo(0,0)};
  p('pCharge').onclick=()=>{if(done){restartTab();return}if(!items.length||!restaurant.canPay())return;if(!p('customer').value.trim()){p('customer').focus();toast('Selecciona un cliente');return}overlay.hidden=false;activePayId=payments[0]?.id??null;keyBuffer=null;renderPayments();totals();methods();p('pClose').focus({preventScroll:true})};p('pClose').onclick=()=>overlay.hidden=true;overlay.onclick=e=>{if(e.target===overlay)overlay.hidden=true};document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!overlay.hidden)overlay.hidden=true});
  p('pConfirm').onclick=()=>{if(!restaurant.canPay())return;if(pay==='cash'&&remainingDue()-pendingDet()>.005){toast('Completa el importe a cobrar');return}savePurchase();if(!p('modalback').classList.contains('hidden'))overlay.hidden=true};
  }

  const demoNames=[['Arroz extra 1 kg',4.5],['Azúcar rubia 1 kg',4.2],['Aceite vegetal 1 L',8.9],['Fideos tallarín 500 g',3.6],['Leche evaporada 400 g',4.1],['Huevos 6 unidades',5.8],['Pan de molde',7.5],['Avena 500 g',4.6],['Atún en aceite 170 g',6.9],['Lentejas 500 g',4.3],['Frejol canario 500 g',5.4],['Harina sin preparar 1 kg',5.1],['Sal de mesa 1 kg',2.0],['Café instantáneo 50 g',8.7],['Té filtrante 25 sobres',3.8],['Galletas de soda',1.8],['Galletas de vainilla',1.5],['Chocolate 35 g',2.3],['Agua sin gas 625 ml',1.5],['Gaseosa 500 ml',2.5],['Jugo de durazno 300 ml',2.8],['Yogur fresa 1 L',8.2],['Mantequilla 200 g',8.5],['Queso fresco 250 g',7.9],['Papel higiénico 4 rollos',6.8],['Detergente 500 g',5.9],['Jabón de tocador',2.7],['Lavavajillas 300 g',4.4],['Servilletas 100 un.',3.2],['Pilas AA 2 un.',5.5]];
  const demoProducts=demoNames.map(([name,price],i)=>({name,price,sku:'POS-DEMO-'+String(i+1).padStart(3,'0'),stock:40+(i*7)%150,unit:'UND',tax:18,posDemo:true}));
  function addDemoCatalog(){if(!demoInserted){catalog.push(...demoProducts);demoInserted=true}}
  function removeDemoCatalog(){if(demoInserted){for(let i=catalog.length-1;i>=0;i--)if(catalog[i].posDemo)catalog.splice(i,1);demoInserted=false}}
  function soundButton(){let b=p('pSound');b.innerHTML=soundOn?'<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9H3zM16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/></svg>':'<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9H3zM16 9l5 6m0-6-5 6"/></svg>';b.setAttribute('aria-pressed',String(soundOn));b.title=soundOn?'Silenciar sonido':'Activar sonido';b.setAttribute('aria-label',b.title)}
  function audioContext(){if(!soundOn)return null;try{let AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;if(!soundCtx||soundCtx.state==='closed')soundCtx=new AC();return soundCtx}catch(err){console.warn('POS: audio no disponible',err);return null}}
  function unlockAudio(){let ctx=audioContext();if(ctx&&ctx.state!=='running')ctx.resume().catch(err=>console.warn('POS: no se pudo activar audio',err))}
  function beep(){let ctx=audioContext();if(!ctx)return;let play=()=>{if(!soundOn||ctx.state!=='running')return;try{let t=ctx.currentTime+.005,o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(880,t);o.frequency.setValueAtTime(1320,t+.055);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.24,t+.009);g.gain.exponentialRampToValueAtTime(.001,t+.15);o.connect(g);g.connect(ctx.destination);o.onended=()=>{o.disconnect();g.disconnect()};o.start(t);o.stop(t+.16)}catch(err){console.warn('POS: error de sonido',err)}};if(ctx.state==='running')play();else ctx.resume().then(play).catch(err=>console.warn('POS: sonido bloqueado',err))}

  function loadDemo(){if(done||restaurant.blockedEdit())return;if(!confirm('Agregar 30 productos referenciales de bodega a esta venta de prueba?'))return;for(let x of demoProducts){let i=items.find(i=>i.sku===x.sku);if(!i)items.push({id:nextId++,name:x.name,description:'Producto de demostración',sku:x.sku,unit:x.unit,qty:1,price:x.price,discount:0,discountType:'amount',tax:x.tax,free:false})}window.ordenOpenMobileItem=null;addedId=items[items.length-1]?.id;render();markDirty();beep();toast('30 productos de prueba disponibles en la venta')}
  function syncCatalogBadges(){if(!enabled||!root)return;for(let b of p('pGrid').querySelectorAll('[data-product]')){let x=catalog[Number(b.dataset.product)];if(x)b.setAttribute('aria-label',x.name)}}

  function products(){let term=normalizeCatalog(p('pSearch').value);return catalog.filter(x=>(filter==='all'||(filter==='service'?x.stock===null:x.stock!==null))&&(!term||(barcode?[x.sku,x.ean,x.barcode].some(v=>v!=null&&normalizeCatalog(v).includes(term)):term.split(/\s+/).every(t=>normalizeCatalog(x.name+' '+x.sku).includes(t)))))}
  function pick(x){if(!x||done||restaurant.blockedEdit())return;let i=items.find(i=>i.sku===x.sku&&i.name===x.name&&!i.free&&num(i.price)===num(x.price)&&!num(i.discount));addedId=i?i.id:nextId;if(i){beep();changeItem(i.id,'qty',num(i.qty)+1);render()}else addItem(x);p('pGrid').querySelector('[data-product="'+catalog.indexOf(x)+'"]')?.classList.add('pos-picked')}
  function drawCatalog(){if(!enabled)return;let scroll=p('pGrid').scrollTop,a=products();p('pCount').textContent=a.length+' ítems';p('pGrid').innerHTML=a.map(x=>{return '<button class="product" data-product="'+catalog.indexOf(x)+'"><span class="photo">'+(x.image?'<img alt="" src="'+esc(x.image)+'">':ico(x.stock===null?'file':'box'))+'</span><span class="product-info" title="'+esc(x.name)+'"><strong>'+esc(x.name)+'</strong><small>'+esc(x.sku||'Sin código')+'</small></span><span class="price">'+money(x.price)+'</span>'+'</button>'}).join('')+'<button class="product new" data-new><i>+</i><strong>Nuevo producto</strong><small>Agregar ítem</small></button>';p('pGrid').scrollTop=scroll;syncCatalogBadges()}
  function drawCart(){if(!enabled)return;let cart=p('pCart'),mobile=p('mobileRows');if(mobile.parentElement!==cart)return;mobile.inert=done;if(!items.length){mobile.innerHTML='<div class="pos-empty"><span class="pos-empty-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3h2l2.5 12h11l2-8H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg></span><strong>Tu venta está vacía</strong><small>Selecciona un producto o escanea su código.</small></div>'}let current=addedId;addedId=null;if(current!=null){let row=mobile.querySelector('[data-item="'+current+'"]');if(row){row.classList.add('pos-recent');if(cart.clientHeight){let b=row.getBoundingClientRect(),v=cart.getBoundingClientRect();if(b.bottom>v.bottom)cart.scrollTop+=b.bottom-v.bottom+5;else if(b.top<v.top)cart.scrollTop-=v.top-b.top+5}}}drawCatalog();update()}
  function update(){if(!enabled)return;let units=items.reduce((a,i)=>a+num(i.qty),0);p('pTitle').textContent=(tabs.find(t=>t.id===activeTab)?.name||'Venta actual')+' · '+items.length+' ítems / '+round(units)+' und.';p('pTestLoad').disabled=done;p('mobileRows').inert=done;p('pFields').inert=done;syncCatalogBadges();p('pReview').textContent=done?'Nueva venta':'Procesar venta · '+money(grand);p('pCharge').textContent=done?'Nueva venta':'Cobrar · '+money(grand);p('pReview').disabled=!items.length&&!done;p('pCharge').disabled=!items.length&&!done;p('pPayTotal').textContent=money(grand);if(!overlay.hidden)syncPay();if(!switching){drawTabs();restaurant.actions();restaurant.queueSave()}}
  function activePay(){if(pay!=='cash')return null;ensureFirstPayment();let x=payments.find(x=>x.id===activePayId)||payments[0];activePayId=x.id;return x}
  function methodFamily(m){return m==='Efectivo'?'cash':m==='Yape'?'yape':m==='Plin'?'plin':m.startsWith('Tarjeta')?'card':/^(BCP|Interbank|BBVA)/.test(m)?'bank':'other'}
  function methodIcon(m){let f=methodFamily(m);let path=f==='cash'?'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 10v4m12-4v4"/>':f==='card'?'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>':f==='yape'||f==='plin'?'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="m10 12 2 2 3-4M11 19h2"/>':f==='bank'?'<path d="m3 9 9-5 9 5H3zm2 10h14M7 10v7m5-7v7m5-7v7"/>':'<path d="M4 6h16M4 12h16M4 18h16"/>';return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>'}
  function exactFor(x){let other=payments.filter(t=>t.id!==x.id).reduce((a,t)=>a+Math.max(0,num(t.amount)),0);return Math.max(0,round(ordinaryTarget()-usedCredit()-other))}
  function payInput(x){return p('paymentRows').querySelector('[aria-label="Importe pago '+(payments.indexOf(x)+1)+'"]')}
  function setAmount(x,v,buffer=null){if(!x)return;let amount=v===''?'':Math.max(0,Math.min(99999999.99,round(num(v))));keyBuffer=buffer;changePayment(x.id,'amount',amount);let el=payInput(x);if(el)el.value=amount;syncPay()}
  function methods(){let a=paymentMethods();p('pMethods').innerHTML=a.map((m,n)=>'<button type="button" data-method="'+n+'" data-family="'+methodFamily(m)+'" aria-pressed="false">'+methodIcon(m)+'<span>'+esc(m)+'</span></button>').join('');p('pMethods').onclick=e=>{let b=e.target.closest('[data-method]'),x=activePay();if(!b||!x)return;let m=a[Number(b.dataset.method)];if(m!==x.method){changePayment(x.id,'method',m);keyBuffer=null}syncPay()};syncPay()}
  function setupPay(){
   p('pBills').onclick=e=>{let b=e.target.closest('[data-bill]'),x=activePay();if(!b||!x)return;setAmount(x,b.dataset.bill==='exact'?exactFor(x):Number(b.dataset.bill));keyBuffer=null};
   p('pPayment').addEventListener('focusin',e=>{let row=e.target.closest('.payment-entry'),idx=[...p('paymentRows').children].indexOf(row);if(idx>=0){activePayId=payments[idx]?.id;keyBuffer=null;syncPay()}});
   p('pPayment').addEventListener('click',e=>{let row=e.target.closest('.payment-entry'),idx=[...p('paymentRows').children].indexOf(row);if(idx>=0){if(activePayId!==payments[idx]?.id)keyBuffer=null;activePayId=payments[idx]?.id;syncPay()}});
   p('pPayment').addEventListener('input',e=>{if(e.target.matches('.pay-amount input')){keyBuffer=null;syncPay()}});
   p('pPayment').addEventListener('change',()=>{keyBuffer=null;syncPay()});
  }
  function syncPay(){if(!enabled||!overlay||overlay.hidden)return;let x=activePay(),plan=payPlan(),credit=pay==='credit',due=Math.max(0,round(plan.due-pendingDet()));p('pFast').classList.toggle('is-credit',credit);p('pPayNumbers').classList.toggle('credit',credit);p('pReceived').textContent=money(round(plan.received+plan.change));p('pChange').textContent=money(plan.change);p('pPending').textContent=money(credit?plan.due:due);p('pPendingLabel').textContent=credit?'Saldo por cobrar':'Falta cobrar';p('pPendingBox').classList.toggle('owing',due>.005);p('pPayHint').textContent=credit?'El saldo se registra como cuenta por cobrar.':plan.excess>0?'Excedente para saldo a favor: '+money(plan.excess):due>.005?'Completa el importe o pulsa Agregar pago para usar otro medio.':plan.change>0?'Entrega el vuelto en efectivo antes de confirmar.':'Cobro completo. Finaliza la venta.';p('pConfirm').textContent=credit?'Finalizar venta a crédito':'Finalizar venta · '+money(grand);if(!x)return;let a=paymentMethods();p('pMethods').querySelectorAll('[data-method]').forEach(b=>b.setAttribute('aria-pressed',String(a[Number(b.dataset.method)]===x.method)));p('pActiveLabel').textContent='Cobro '+(payments.indexOf(x)+1)+' · '+(x.method||'Seleccionar medio');p('pActiveAmount').textContent=keyBuffer!==null?(val('currency')==='USD'?'US$ ':'S/ ')+(keyBuffer||'0'):money(x.amount);p('pExactHint').textContent='Importe exacto: '+money(exactFor(x));let den=val('currency')==='USD'?[1,5,10,20,50,100]:[5,10,20,50,100,200],exact=exactFor(x);let bills=x.method==='Efectivo'?den.filter(n=>n>=exact).slice(0,4):[];let html='<button type="button" data-bill="exact">Exacto</button>'+bills.map(n=>'<button type="button" data-bill="'+n+'">'+money(n).replace('.00','')+'</button>').join('');if(p('pBills').innerHTML!==html)p('pBills').innerHTML=html;[...p('paymentRows').children].forEach((row,i)=>row.classList.toggle('pos-pay-selected',payments[i]?.id===x.id))}
  const oldPayPlan=payPlan;payPlan=function(){if(!enabled||pay!=='cash'||payments.length<2)return oldPayPlan.apply(this,arguments);let original=payments;payments=[...original.filter(x=>x.method!=='Efectivo'),...original.filter(x=>x.method==='Efectivo')];try{return oldPayPlan.apply(this,arguments)}finally{payments=original}};
  const oldAddPayment=addPayment;addPayment=function(){if(!enabled||!overlay||overlay.hidden)return oldAddPayment.apply(this,arguments);if(pay!=='cash')return;ensureFirstPayment();payments.forEach(x=>x.autoAmount=false);let x=payments.find(x=>!startedPayment(x));if(!x){x={...blankPayment(),autoAmount:false,amount:''};payments.push(x)}x.autoAmount=false;activePayId=x.id;keyBuffer=null;x.amount=exactFor(x)||'';renderPayments();totals();markDirty();let input=payInput(x);input?.focus({preventScroll:true});input?.select();syncPay();input?.scrollIntoView({block:'nearest'})};


  function companyKey(){try{return parent.OrdenPOS.company()}catch{return "local"}}
  function setupWorkspace(){
   blankFields=Object.fromEntries(fieldIds.map(id=>{let el=p(id);if(el.type==='checkbox')return [id,el.defaultChecked];if(el.tagName==='SELECT'){let opt=[...el.options].find(o=>o.defaultSelected)||el.options[0];return [id,opt?.value||'']}return [id,el.defaultValue||'']}));
   const div=p('pDivide');try{let saved=Number(localStorage.getItem('orden.pos.split'));if(saved>=.3&&saved<=.7)splitRatio=saved}catch{}
   const apply=()=>{if(root.clientWidth<=700)return;let w=Math.max(1,root.clientWidth-14),min=Math.min(320,w*.45),lo=Math.max(.3,min/w),hi=Math.min(.7,1-min/w),actual=Math.max(lo,Math.min(hi,splitRatio));root.style.setProperty('--p-left',actual+'fr');root.style.setProperty('--p-right',(1-actual)+'fr');div.setAttribute('aria-valuenow',String(Math.round(actual*100)))};
   function persist(){try{localStorage.setItem('orden.pos.split',String(splitRatio))}catch{}}
   function drag(e){let b=root.getBoundingClientRect();splitRatio=Math.max(.3,Math.min(.7,(e.clientX-b.left-7)/Math.max(1,b.width-14)));apply()}
   div.addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.button!==0)return;e.preventDefault();div.setPointerCapture(e.pointerId);div.classList.add('drag');drag(e)});
   div.addEventListener('pointermove',e=>{if(div.hasPointerCapture(e.pointerId))drag(e)});
   for(let name of ['pointerup','pointercancel','lostpointercapture'])div.addEventListener(name,()=>{div.classList.remove('drag');persist()});
   div.addEventListener('keydown',e=>{if(e.target!==div||!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;e.preventDefault();splitRatio=e.key==='Home'?.5:Math.max(.3,Math.min(.7,splitRatio+(e.key==='ArrowLeft'?-.025:.025)));apply();persist()});
   p('pResetSplit').onclick=()=>{splitRatio=.5;apply();persist()};div.ondblclick=()=>{splitRatio=.5;apply();persist()};
   new ResizeObserver(apply).observe(root);p('pNewTab').onclick=()=>openTab();
   p('pTabs').onclick=e=>{let b=e.target.closest('[data-tab]');if(!b)return;let id=Number(b.dataset.tab);if(b.dataset.close)closeTab(id);else switchTab(id)};
  }
  function capture(){return {...structuredClone(snapshot()),installments:structuredClone(installments),done:demoSaleSaved,total:money(grand),scroll:p('pCart')?.scrollTop||0}}
  function emptyState(){let fields={...blankFields,customer:'Cliente varios',issue:limaToday(),due:addDaysISO(limaToday(),1),creditdue:addDaysISO(limaToday(),1),number:'',notesText:'',termsText:''};return {fields,items:[],payments:[],method:'manual',pay:'cash',importedTotal:null,importedKey:'',notesHTML:'',attachments:[],salesRefs:{guides:[],advances:[],orders:[],passengers:[]},freightData:null,customerCreditDraft:{enabled:false,request:0,context:fields.customer+'|'+fields.currency,excessChoice:''},installments:[],done:false,total:'S/ 0.00',scroll:0}}
  function restoreState(state){
   let x=structuredClone(state);switching=true;window.restoringSale=true;
   try{
    for(let [id,v] of Object.entries(x.fields)){let el=p(id);if(!el||id==='series')continue;if(el.type==='checkbox')el.checked=!!v;else el.value=v}
    salesSeries(x.fields.series);for(let id of ['doctype','series','currency','pricelist','seller']){let el=p(id),display=p('ordenSaleSelect-'+id)?.querySelector('.orden-sale-select-value');if(display&&el)display.textContent=el.options[el.selectedIndex]?.label||''}items=x.items||[];payments=x.payments||[];method=x.method||'manual';pay=x.pay||'cash';importedKey=x.importedKey||'';importedTotal=x.importedTotal??null;nextId=Math.max(0,...items.map(i=>i.id))+1;nextPayId=Math.max(0,...payments.map(i=>i.id))+1;
    freightData=x.freightData||null;salesRefs=x.salesRefs;purchaseAttachments=x.attachments||[];installments=x.installments||[];lastQuotaTarget=null;
    creditContext=x.customerCreditDraft?.context||'';creditEnabled=!!x.customerCreditDraft?.enabled;creditRequest=num(x.customerCreditDraft?.request);excessChoice=x.customerCreditDraft?.excessChoice||'';
    done=demoSaleSaved=!!x.done;refreshRefs();renderAttachments();p('notesEditor').innerHTML=safeNoteHTML(x.notesHTML||'');syncNoteFields();
    p('cashseg').classList.toggle('active',pay==='cash');p('creditseg').classList.toggle('active',pay==='credit');p('creditfields').classList.toggle('hidden',pay!=='credit');p('paybadge').textContent=pay==='cash'?'Contado':'Crédito';document.body.classList.toggle('credit-mode',pay==='credit');
    if(pay==='credit'){lastQuotaTarget=quotaTarget();ensureQuotaDate()}
    salesFlags();currencyChange();if(pay==='credit'){lastQuotaTarget=quotaTarget();renderSchedule()}renderPayments();render();markDirty();
    if(root){window.ordenOpenMobileItem=null;root.classList.remove('review');p('pCart').scrollTop=x.scroll||0}
   }finally{window.restoringSale=false;switching=false}
   if(enabled){drawTabs();drawCart()}
  }
  function remember(){let t=tabs.find(t=>t.id===activeTab);if(t)t.state=capture();restaurant.saveNow()}
  function drawTabs(){if(!root||!enabled||switching)return;let node=p('pTabs'),at=node.scrollLeft;node.innerHTML=tabs.filter(t=>!restaurant.isOn()||t.restaurantId).map(t=>{let current=t.id===activeTab,v=current?{done,items,total:money(grand)}:t.state;let desc=v.done?'Cobrada':current?'En curso · '+v.total:'En pausa · '+(v.total||'');return '<div class="ptab '+(current?'active':'')+'"><button type="button" data-tab="'+t.id+'" aria-pressed="'+current+'"><b>'+esc(t.name)+'</b><small>'+esc(desc)+'</small></button><button class="ptabclose" type="button" data-tab="'+t.id+'" data-close="1" aria-label="Cerrar '+esc(t.name)+'">×</button></div>'}).join('');node.scrollLeft=at}
  function newTab(state){let id=++sequence;let t={id,name:'Venta '+id,state};tabs.push(t);return t}
  function openTab(){if(restaurant.isOn()){restaurant.select('mesas');return}remember();let t=newTab(emptyState());activeTab=t.id;restoreState(t.state);p('pTabs').querySelector('[data-tab="'+activeTab+'"]')?.scrollIntoView({block:'nearest',inline:'nearest'})}
  function switchTab(id){if(id===activeTab)return;let t=tabs.find(t=>t.id===id);if(!t||restaurant.isOn()&&!t.restaurantId)return;remember();activeTab=id;restoreState(t.state)}
  function closeTab(id){remember();let t=tabs.find(t=>t.id===id);if(!t)return;if(!restaurant.closeCurrent(t)&&!t.state.done&&(t.state.items.length||t.state.fields.customer!=='Cliente varios')&&!confirm('¿Descartar '+t.name+' y sus productos?'))return;let i=tabs.indexOf(t);tabs.splice(i,1);if(id===activeTab){let next=tabs[Math.min(i,tabs.length-1)]||newTab(emptyState());activeTab=next.id;restoreState(next.state);if(restaurant.isOn())restaurant.returnBoard(t)}else drawTabs()}
  function restartTab(){if(restaurant.afterSuccess())return;let t=tabs.find(t=>t.id===activeTab);if(!t)return;t.state=emptyState();restoreState(t.state)}

  function fresh(){done=false;demoSaleSaved=false;items=[];payments=[];creditEnabled=false;creditRequest=0;excessChoice='';creditContext='';salesRefs={guides:[],advances:[],orders:[],passengers:[]};refreshRefs();freightData=null;['contingency','detraction','retention','freight','exportSale','selvaGoods','selvaServices','perception'].forEach(id=>{p(id).checked=false});p('globaldiscount').value=0;p('customer').value='Cliente varios';p('customer').dispatchEvent(new Event('input',{bubbles:true}));p('issue').value=limaToday();payment('cash');salesFlags();renderPayments();root.classList.remove('review');render();markDirty()}
  function move(el,dest){let marker=document.createComment('pos-original');el.before(marker);moves.push([el,marker]);dest.append(el)}
  const oldAddItem=addItem;addItem=function(){if(enabled&&!done)beep();let r=oldAddItem.apply(this,arguments);return r};
  const oldRender=render;render=function(){let r=oldRender.apply(this,arguments);drawCart();return r};const oldTotals=totals;totals=function(){let r=oldTotals.apply(this,arguments);update();return r};const oldCommit=commitDemoSale;commitDemoSale=function(){if(enabled&&!restaurant.canPay())return;let was=demoSaleSaved,r=oldCommit.apply(this,arguments);if(enabled&&!was&&demoSaleSaved){done=true;restaurant.record();update()}return r};
  function posAddLabel(on){let b=document.querySelector('.payment-list-head.cash-only button.pay-add');if(!b)return;let label=[...b.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(label)label.textContent=on?' Agregar pago':' Agregar cobro';b.title=on?'Añade otro importe y método de pago':'';}
  /* RESTAURANT_CONTROLLER */
  window.OrdenRestaurantSaleContext=()=>enabled?restaurant.context():null;
  window.OrdenRestaurantOpenOrder=id=>enabled&&restaurant.openById(id);
  window.OrdenRestaurantNewPedido=site=>enabled&&restaurant.newPedido(site);
  window.OrdenRestaurantSave=()=>restaurant.saveNow();
  window.OrdenNewSaleAfterSuccess=()=>{if(!enabled)return false;restartTab();return true};
  function syncRetail(){if(!root)return;let retail=false;try{retail=Boolean(parent.OrdenPOSWorkspace?.active())&&!restaurant.isOn()}catch{}root.dataset.retail=String(retail);window.OrdenPOSCashState(parent.OrdenPOSWorkspace?.cashStatus?.()||'Caja demo · Consultar')}
  window.OrdenPOSCashState=text=>{if(root){const b=p('pCashState');b.textContent=text;b.dataset.status=text.endsWith('Abierta')?'open':text.endsWith('Cerrada')?'closed':'unknown'}};
  window.OrdenSetPOS=function(on,nextView){if(on===enabled){if(on){syncRetail();restaurant.sync(nextView)}return;}if(on){mount();normalState=capture();enabled=true;document.body.classList.add('pos-mode');root.hidden=false;addDemoCatalog();move(q('.purchase-sheet .sales-fields .doctype'),p('pFields'));move(q('.purchase-sheet .sales-fields .customer'),p('pFields'));move(q('.purchase-sheet .sales-fields .field:has(>#pricelist)'),p('pFields'));p('pFields').append(p('pCashState'));syncRetail();move(p('mobileRows'),p('pCart'));move(q('.summary-panel'),p('pSummary'));move(q('.payment-panel'),p('pPayment'));posAddLabel(true);if(!p('customer').value.trim()){p('customer').value='Cliente varios';p('customer').dispatchEvent(new Event('input',{bubbles:true}))}let key=companyKey();if(key!==workspaceCompany){tabs=[];activeTab=0;sequence=0;workspaceCompany=key}if(!tabs.length){let t=newTab(emptyState());activeTab=t.id}restoreState(tabs.find(t=>t.id===activeTab).state);drawCart();totals();restaurant.sync(nextView)}else{remember();restaurant.suspend();overlay.hidden=true;posAddLabel(false);p('mobileRows').inert=false;p('pFields').inert=false;removeDemoCatalog();for(let [el,marker] of moves)marker.replaceWith(el);moves=[];enabled=false;document.body.classList.remove('pos-mode');root.hidden=true;root.classList.remove('review');if(normalState)restoreState(normalState);render()}};window.addEventListener('orden-pos-change',()=>{if(enabled&&workspaceCompany!==companyKey()){remember();tabs=[];sequence=0;workspaceCompany=companyKey();let t=newTab(emptyState());activeTab=t.id;normalState=emptyState();restoreState(t.state);restaurant.sync('mesas')}});window.addEventListener('orden-restaurant-change',()=>{if(enabled&&workspaceCompany===companyKey())restaurant.sync()});
 }
 const l=s.split('\n').find(x=>x.startsWith('const views=')),v=JSON.parse(l.slice(12,l.lastIndexOf('};')+1));let sale=v.venta,market=v.marketplace;
 sale=sale.replace("<option value=\"\">Seleccionar tipo</option><option value=\"027\">027 · Transporte de bienes por vía terrestre</option><option value=\"037\">037 · Demás servicios gravados con IGV</option><option value=\"022\">022 · Otros servicios empresariales</option><option value=\"019\">019 · Arrendamiento de bienes</option><option value=\"other\">Otro código (catálogo 54)</option>","<option value=\"\">Seleccionar tipo</option><option value=\"001\">001 · Azúcar y melaza de caña (10%)</option><option value=\"003\">003 · Alcohol etílico (10%)</option><option value=\"004\">004 · Recursos hidrobiológicos (4%)</option><option value=\"005\">005 · Maíz amarillo duro (4%)</option><option value=\"007\">007 · Caña de azúcar (10%)</option><option value=\"008\">008 · Madera (4%)</option><option value=\"009\">009 · Arena y piedra (10%)</option><option value=\"010\">010 · Residuos y desperdicios (15%)</option><option value=\"011\">011 · Bienes gravados por renuncia a la exoneración (10%)</option><option value=\"012\">012 · Intermediación laboral y tercerización (12%)</option><option value=\"014\">014 · Carnes y despojos comestibles (4%)</option><option value=\"016\">016 · Aceite de pescado (10%)</option><option value=\"017\">017 · Harina, polvo y pellets de recursos hidrobiológicos (4%)</option><option value=\"019\">019 · Arrendamiento de bienes (10%)</option><option value=\"020\">020 · Mantenimiento y reparación de bienes muebles (12%)</option><option value=\"021\">021 · Movimiento de carga (10%)</option><option value=\"022\">022 · Otros servicios empresariales (12%)</option><option value=\"023\">023 · Leche (4%)</option><option value=\"024\">024 · Comisión mercantil (10%)</option><option value=\"025\">025 · Fabricación de bienes por encargo (10%)</option><option value=\"026\">026 · Servicio de transporte de personas (10%)</option><option value=\"027\">027 · Transporte de bienes por vía terrestre (4%)</option><option value=\"030\">030 · Contratos de construcción (4%)</option><option value=\"031\">031 · Oro gravado con IGV (10%)</option><option value=\"032\">032 · Páprika y frutos capsicum o pimienta (10%)</option><option value=\"034\">034 · Minerales metálicos no auríferos (10%)</option><option value=\"035\">035 · Bienes exonerados del IGV (1.5%)</option><option value=\"036\">036 · Oro y minerales metálicos exonerados del IGV (1.5%)</option><option value=\"037\">037 · Demás servicios gravados con IGV (12%)</option><option value=\"039\">039 · Minerales no metálicos (10%)</option><option value=\"040\">040 · Bien inmueble gravado con IGV (4%)</option><option value=\"041\">041 · Plomo (15%)</option><option value=\"044\">044 · Beneficio de minerales metálicos gravado con IGV (12%)</option><option value=\"045\">045 · Minerales de oro y sus concentrados gravados con IGV (10%)</option><option value=\"other\">Otro código (verificar vigencia y tasa)</option>").replace("({'027':4,'037':12,'022':12,'019':10})[code]","({\"001\":10,\"003\":10,\"004\":4,\"005\":4,\"007\":10,\"008\":4,\"009\":10,\"010\":15,\"011\":10,\"012\":12,\"014\":4,\"016\":10,\"017\":4,\"019\":10,\"020\":12,\"021\":10,\"022\":12,\"023\":4,\"024\":10,\"025\":10,\"026\":10,\"027\":4,\"030\":4,\"031\":10,\"032\":10,\"034\":10,\"035\":1.5,\"036\":1.5,\"037\":12,\"039\":10,\"040\":4,\"041\":15,\"044\":12,\"045\":10})[code]");
 const lr=(a,x,y)=>{if(!a.includes(x))throw Error('No se encontró '+x);return a.replace(x,()=>y)};
 const reviewStart=sale.indexOf("modal('Revisión de la venta'");
 const reviewEnd=sale.indexOf('\n\nlet freightData=null;',reviewStart);
 if(reviewStart<0||reviewEnd<reviewStart||!sale.slice(reviewStart,reviewEnd).includes('commitDemoSale()'))throw Error('Revisión: ancla no encontrada');
 sale=sale.slice(0,reviewStart)+'commitDemoSale()}'+sale.slice(reviewEnd);
 sale=lr(sale,'demoSaleSaved=true;closeModal();OrdenFunds.write(s);','OrdenFunds.write(s);demoSaleSaved=true;closeModal();');
 sale=lr(sale,"toast('Venta registrada localmente. Consulta Clientes e Ingresos.')","window.OrdenSaleSuccess(s.sales.at(-1))");
 new (require('node:vm').Script)('('+saleSuccessUI.toString()+')();');
 const {restaurantModel,restaurantController}=require('./restaurant-pos.cjs');
 const posSource=pos.toString().replace('/* RESTAURANT_CONTROLLER */',restaurantModel.toString()+'\n'+restaurantController.toString()+'\nconst restaurant=restaurantController();');
 new (require('node:vm').Script)('('+posSource+')();');
 sale=lr(sale,'s.sales.push({signature:','s.sales.push({restaurantOrderId:window.OrdenRestaurantSaleContext?.()||null,signature:');
 sale=lr(sale,'</body></html>',css+fs.readFileSync('restaurant-pos.css','utf8')+saleSuccessStyle+'<script id="saleSuccessInit">('+saleSuccessUI.toString()+')();</script><script id="posInit">('+posSource+')();</script></body></html>');
 const dialog=`<dialog class="modal" id="posDetail"><div class="modalhead"><span class="ic" style="background:#eaf1ff;color:#245ea8">▤</span><div><h2>Punto de venta</h2><p>Venta rápida desde el catálogo.</p></div><button class="close" aria-label="Cerrar" onclick="$('posDetail').close()">×</button></div><div class="modalbody"><p>Activa la vista POS para computadora, tablet y celular.</p><div class="feature"><div>Catálogo visual con búsqueda y códigos</div><div>Carrito, descuentos y cobro integrado</div><div>Vista móvil en dos pasos</div></div><div class="notice">Prototipo local. Reutiliza la venta existente, sin emitir documentos reales.</div></div><div class="modalfoot"><button class="btn" id="posDisable" hidden>Desactivar</button><button class="btn primary" id="posActivate">Activar módulo</button></div></dialog>`;
 const card="if('punto de venta pos caja ventas catálogo catalogo'.includes(q)&&(filter==='all'||parent.OrdenPOS.enabled()))cards.push(`<button class=\"cardapp\" id=\"posApp\"><div class=\"row\"><span class=\"ic\" style=\"background:#eaf1ff;color:#245ea8\">▤</span><span class=\"pill ${parent.OrdenPOS.enabled()?'green':''}\">${parent.OrdenPOS.enabled()?'Activada':'Disponible'}</span></div><div><h3>Punto de venta</h3><p>Catálogo visual, carrito y cobro rápido desde cualquier dispositivo.</p></div><div class=\"row appfoot\"><span>Ventas</span><strong style=\"color:#2563eb\">Ver aplicación ›</strong></div></button>`);";
 market=lr(market,'<dialog class="modal" id="storageDetail">',dialog+'<dialog class="modal" id="storageDetail">');
 // Almacenamiento: mismo ciclo de activación por empresa que las otras herramientas.
 market=lr(market,`<button class="btn" onclick="$('storageDetail').close()">Cerrar</button><button class="btn primary" id="storageActivate"></button>`,`<button class="btn" id="storageClose" onclick="$('storageDetail').close()">Cerrar</button><button class="btn" id="storageDisable" hidden>Desactivar</button><button class="btn primary" id="storageActivate"></button>`);
 market=lr(market,`$('storageActivate').textContent=parent.OrdenStorage.enabled()?'Abrir Almacenamiento':'Activar módulo';$('storageDetail').showModal()`,`syncStorageDetail();$('storageDetail').showModal()`);
 market=lr(market,`window.addEventListener('orden-storage-change',render);$('storageActivate').onclick=()=>{parent.OrdenStorage.enable(true);$('storageDetail').close();parent.OrdenShow('almacenamiento')};`,`function syncStorageDetail(){const on=parent.OrdenStorage.enabled();$('storageActivate').textContent=on?'Abrir Almacenamiento':'Activar módulo';$('storageDisable').hidden=!on;$('storageClose').hidden=on}window.addEventListener('orden-storage-change',()=>{syncStorageDetail();render()});$('storageActivate').onclick=()=>{$('storageDetail').close();parent.OrdenStorage.enable(true);parent.OrdenShow('almacenamiento')};$('storageDisable').onclick=()=>{$('storageDetail').close();parent.OrdenStorage.enable(false);render()};`);
 market=lr(market,'Demostración local. No modifica documentos fiscales ni permite subir archivos.','Desactivar oculta el módulo sin eliminar archivos ni descargas. Demostración local. No modifica documentos fiscales ni permite subir archivos.');

 market=lr(market,"if('almacenamiento archivos",card+"if('almacenamiento archivos");
 market=lr(market,"$('storageApp')?.addEventListener","$('posApp')?.addEventListener('click',()=>{$('posActivate').textContent=parent.OrdenPOS.enabled()?'Abrir Punto de venta':'Activar módulo';$('posDisable').hidden=!parent.OrdenPOS.enabled();$('posDetail').showModal()});$('storageApp')?.addEventListener");
 market=lr(market,"$('q').oninput=render;","$('posActivate').onclick=()=>{parent.OrdenPOS.enable(true);$('posDetail').close();parent.OrdenShow('pos')};$('posDisable').onclick=()=>{parent.OrdenPOS.enable(false);$('posDetail').close();render()};window.addEventListener('orden-pos-change',render);$('q').oninput=render;");
 const enc=x=>JSON.stringify(x).replace(/</g,'\\u003c');for(const k of ['venta','marketplace'])rep('"'+k+'":'+enc(v[k]),'"'+k+'":'+enc(k==='venta'?sale:market));

 rep('window.OrdenStorage={list,remove,queue,save,company,draw,openDownloads(){if(opened!=="hubDownloads")toggle("hubDownloads");draw()},enabled:()=>{try{return localStorage.getItem("orden.storage.enabled."+company())==="true"}catch{return false}},enable(on){localStorage.setItem("orden.storage.enabled."+company(),String(on));refresh()},refresh};',
 `const storageEnabledCache={};const storageEnabledKey=()=>"orden.storage.enabled."+company();window.OrdenStorage={list,remove,queue,save,company,draw,openDownloads(){if(opened!=="hubDownloads")toggle("hubDownloads");draw()},enabled:()=>{try{return (localStorage.getItem(storageEnabledKey())??storageEnabledCache[storageEnabledKey()])==="true"}catch{return storageEnabledCache[storageEnabledKey()]==="true"}},enable(on){const k=storageEnabledKey();storageEnabledCache[k]=String(Boolean(on));try{localStorage.setItem(k,storageEnabledCache[k])}catch{}refresh()},refresh};window.addEventListener("storage",e=>{if(e.key===storageEnabledKey()){delete storageEnabledCache[e.key];refresh()}});`);

 // Almacenamiento es un módulo desplazable, no un acceso fijo del pie del menú.
 const storageNav=s.match(/<div class="navgroup" id="storageNav"[^>]*>[\s\S]*?<\/button><\/div>/)?.[0];
 if(!storageNav)throw Error('Almacenamiento: acceso de navegación ausente');
 rep('<div class="navfixed">'+storageNav,'<div class="navfixed">');
 rep('<details class="navgroup" data-group="Ajustes"',storageNav+'<details class="navgroup" data-group="Ajustes"');
 rep('"almacenamiento":["Almacenamiento","Almacenamiento","V1"]','"almacenamiento":["Almacenamiento","Almacenamiento","V2"]');
 rep('Almacenamiento · V1','Almacenamiento · V2');
 rep('const routeMeta={"almacenamiento"','const routeMeta={"pos":["Punto de venta","Punto de venta","V10"],"almacenamiento"');
 rep("function frameKey(k){if(k==='gastos'","function frameKey(k){if(k==='pos')return 'venta';if(k==='gastos'");
 rep('function show(key){if(key==="almacenamiento"','function show(key){if(key==="pos"&&!window.OrdenPOS?.enabled())key="marketplace";if(key==="almacenamiento"');
 rep("function ordenHasStock(key){return ['venta',","function ordenHasStock(key){return ['pos','venta',");
 rep("const focusRoutes=new Set(['rrhh-empleado-crear'","const focusRoutes=new Set(['pos','rrhh-empleado-crear'");
 rep("if(actual==='movimientos')f.contentWindow.OrdenMovementView(key);syncFrameTitle","if(actual==='movimientos')f.contentWindow.OrdenMovementView(key);if(actual==='venta')f.contentWindow.OrdenSetPOS?.(key==='pos');syncFrameTitle");
 rep('const backRoutes={"rrhh-empleado-crear"','const backRoutes={"pos":"marketplace","rrhh-empleado-crear"');
 const nav=`<div class="navgroup" id="posNav" data-group="Punto de venta" style="--nav-accent:#a9c2ec" hidden><button class="navdirect" data-view="pos" title="Punto de venta"><span class="navico"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="12" rx="2"/><path d="M8 21h8M12 15v6M7 7h10M7 10h4"/></svg></span><span class="navlabel">Punto de venta</span></button></div>`;
 const afterSales='</details><div class="navgroup" data-group="Pedidos"';
 rep(afterSales,'</details>'+nav+'<div class="navgroup" data-group="Pedidos"');
 const createPOS='<button class="createoption" data-create="Punto de venta" id="posCreate" hidden style="display:none"><span class="actionicon"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="12" rx="2"/><path d="M8 21h8M12 15v6M7 7h10M7 10h4"/></svg></span><span class="actiontext"><b>Punto de venta</b></span><svg class="actionarrow"><use href="#right"></use></svg></button>';
 rep('<button class="createoption" data-create="Guía de remisión">',createPOS+'<button class="createoption" data-create="Guía de remisión">');
 rep('.createoption:nth-child(4){margin-top:7px}.createoption:nth-child(4)::before','.createoption[data-create="Compra"]{margin-top:7px}.createoption[data-create="Compra"]::before');
 rep("'Venta':'venta','Compra':'compras-crear','Guía de remisión':'guias-crear'","'Venta':'venta','Punto de venta':'pos','Compra':'compras-crear','Guía de remisión':'guias-crear'");
 const host=`window.OrdenPOS=(()=>{const cache={};const key=()=> 'orden.pos.enabled.'+active;function enabled(){try{return (localStorage.getItem(key())??cache[key()]??'true')==='true'}catch{return (cache[key()]??'true')==='true'}}function refresh(){document.getElementById('posNav').hidden=!enabled();const item=document.getElementById('posCreate');item.hidden=!enabled();item.style.display=enabled()?'':'none';for(const f of Object.values(frames)){try{f.contentWindow.dispatchEvent(new f.contentWindow.Event('orden-pos-change'))}catch{}}if(!enabled()&&currentRoute==='pos')show('marketplace')}function enable(on){cache[key()]=String(on);try{localStorage.setItem(key(),String(on))}catch{}refresh()}let prev=active;new MutationObserver(()=>{if(prev!==active){prev=active;refresh()}}).observe(document.getElementById('headerName'),{childList:true,subtree:true,characterData:true});return {enabled,enable,refresh,company:()=>String(active)}})();window.OrdenPOS.refresh();`;
 rep('})();restoreRoute();</script><button id="oa-launch"','})();'+host+'restoreRoute();</script><button id="oa-launch"');
 /* POS uses the existing mobile drawer without changing navigation on other routes. */
 rep("smallNav=matchMedia('(max-width:1100px), (max-width:1366px) and (pointer:coarse)')","smallNavMedia=matchMedia('(max-width:1100px), (max-width:1366px) and (pointer:coarse)'),smallNav={get matches(){return smallNavMedia.matches||document.body.classList.contains('orden-pos-route')}}");
 rep("else if(was){document.body.classList.toggle('navcollapsed',Boolean(previousNav));previousNav=null;peekBlocked=navPanel.matches(':hover')}syncNavCollapse()}","else if(was){document.body.classList.toggle('navcollapsed',Boolean(previousNav));previousNav=null;peekBlocked=navPanel.matches(':hover')}document.body.classList.toggle('orden-pos-route',key==='pos');if(key==='pos')document.body.classList.remove('navcollapsed','navpeek');syncNavCollapse()}");
 rep("function sync(){const open=mq.matches&&document.body.classList.contains('navopen');b.setAttribute('aria-expanded',String(open));if(mq.matches)b.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');else b.setAttribute('aria-label','Abrir o contraer menú')}","function sync(){const drawer=mq.matches||document.body.classList.contains('orden-pos-route'),open=drawer&&document.body.classList.contains('navopen');b.setAttribute('aria-expanded',String(open));if(drawer)b.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');else b.setAttribute('aria-label','Abrir o contraer menú')}");
 rep("e.key==='Escape'&&mq.matches&&document.body.classList.contains('navopen')","e.key==='Escape'&&(mq.matches||document.body.classList.contains('orden-pos-route'))&&document.body.classList.contains('navopen')");
 const posNavCSS=`<style id="ordenPOSDrawerV10">
html body.orden-pos-route .worknav{display:none;position:fixed;inset:0 auto 0 0;margin:0;width:min(285px,82vw);padding:10px 8px;border-radius:0 15px 15px 0;z-index:70;box-shadow:10px 4px 30px #0f172a26}
html body.orden-pos-route.navopen .worknav{display:flex}
html body.orden-pos-route.navopen .navveil{display:block;position:fixed;inset:0;z-index:69;background:#17203366}
html body.orden-pos-route .workmain{margin-left:0;flex:1 1 0;min-width:0;width:100%}
html body.orden-pos-route .header .crumb #sideToggle{display:grid!important;place-items:center;flex:none;width:36px;height:36px;padding:0;border-radius:8px}
html body.orden-pos-route .header .crumb #sideToggle svg{width:21px;height:21px}
html body.orden-pos-route .worknav .navcollapse{display:grid!important}
html body.orden-pos-route #ordenMobileDock{display:none!important}
/* El modal vive en el iframe: extender su velo a la cabecera y la barra exterior. */
html body:is(.orden-pos-route.orden-pos-pay-open,.orden-sale-success-open) .hub-layout>.hub-tools{position:relative}
/* El borde de 1px de la cabecera queda fuera de su caja de relleno: cubrirlo sin cambiar alturas. */
html body:is(.orden-pos-route.orden-pos-pay-open,.orden-sale-success-open) .header{border-bottom-color:transparent;box-shadow:none}
html body:is(.orden-pos-route.orden-pos-pay-open,.orden-sale-success-open) .header::after,html body:is(.orden-pos-route.orden-pos-pay-open,.orden-sale-success-open) .hub-layout>.hub-tools::after{content:"";position:absolute;inset:0;z-index:999;background:rgba(0,0,0,.46);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);pointer-events:auto}
html body:is(.orden-pos-route.orden-pos-pay-open,.orden-sale-success-open) .header::after{bottom:-1px}
</style>`;
 const hostTail=s.lastIndexOf('</body></html>');if(hostTail<0)throw Error('POS drawer: cierre HTML');
 s=s.slice(0,hostTail)+posNavCSS+s.slice(hostTail);
 s=s.replaceAll('V71.77','V71.81').replaceAll('v71.77','v71.81');
 const nl=s.split('\n').find(x=>x.startsWith('const views=')),a=JSON.parse(nl.slice(12,nl.lastIndexOf('};')+1));for(const k of Object.keys(v))if(k!=='venta'&&k!=='marketplace'&&v[k]!==a[k])throw Error('Cambio inesperado '+k);
 if(Object.keys(v).length!==Object.keys(a).length||!a.venta.includes('OrdenSetPOS')||!a.marketplace.includes('posActivate'))throw Error('Validación POS');
 return s;
}

function patchKardex(s){
 const line=s.split('\n').find(x=>x.startsWith('const views='));
 const v=JSON.parse(line.slice(12,line.lastIndexOf('};')+1));
 const enc=x=>JSON.stringify(x).replace(/</g,'\\u003c');
 const replaceView=(k,h)=>{const a='"'+k+'":'+enc(v[k]);if(!s.includes(a))throw Error('Kardex: vista no encontrada '+k);s=s.replace(a,()=> '"'+k+'":'+enc(h));};
 const swap=(h,a,b)=>{if(!h.includes(a))throw Error('Kardex: ancla no encontrada '+a.slice(0,70));return h.replace(a,()=>b)};
 const routes=['documentos','compras-lista','transferencias-lista','ajustes-lista','ordenes-lista'];
 const listAPI=String(function(){
   window.OrdenKardexDocument={
     find(ref){
       const hits=docs.filter(d=>String(d.no||'').trim().toUpperCase()===String(ref.no||'').trim().toUpperCase()&&(!ref.date||d.date===ref.date));
       return hits.length===1?hits[0].id:null;
     },
     open(id){if(!getDoc(id))return false;preview(id);return !document.getElementById('overlay').hidden;}
   };
 });
 const apiCode='('+listAPI+')();';
 for(const k of routes){
   const h=v[k];
   if(!h.includes('function getDoc(id)')||!h.includes('id="overlay"')||!h.includes('function preview('))throw Error('Kardex: modal original no encontrado '+k);
   replaceView(k,swap(h,'</body></html>','<script id="ordenKardexDocumentV14">'+apiCode+'</script></body></html>'));
 }
 let h=v.kardex;
 const start=h.indexOf('function detail(r){'),end=h.indexOf('\nfunction close()',start);
 if(start<0||end<0)throw Error('Kardex: detalle anterior no encontrado');
 h=h.slice(0,start)+"function detail(r){if(r&&parent!==window)parent.OrdenKardexOpen?.(r)}"+h.slice(end);
 h=swap(h,"const originalDetail=detail;detail=function(r){if(!r)return;selectedId=r.id;document.querySelectorAll('#rows tr[data-id]').forEach(tr=>tr.classList.toggle('selected',+tr.dataset.id===r.id));originalDetail(r)};","const originalDetail=detail;detail=function(r){if(r)originalDetail(r)};");
 // A single explicitly linked demo movement, using the existing sales document and its actual date/contact.
 h=swap(h,"['2026-11-27','Venta','F001-861','PED-061','Textiles del Sur'","['2026-11-27','Venta','F001-173','PED-061','Comercial Norte S.A.C.'");
 h=h.replaceAll('Kardex · Orden | V13','Kardex · Orden | V15');
 h=swap(h,'</body></html>',"<style id=\"ordenKardexStickyV15\">\n/* The two header tiers must always paint above frozen body and footer cells. */\n#ledgerPanel #ledgerTable thead tr:first-child th{top:0;z-index:14}\n#ledgerPanel #ledgerTable thead tr:nth-child(2) th{top:var(--orden-kardex-header-height,32px);z-index:12}\n#ledgerPanel #ledgerTable thead tr:nth-child(2) th.fixed-cell{z-index:13}\n#ledgerPanel #ledgerTable tbody td:not(.fixed-cell){position:static;left:auto}\n#ledgerPanel #ledgerTable tbody td.fixed-cell{top:auto;bottom:auto;z-index:2}\n#ledgerPanel #ledgerTable tfoot td{z-index:3}\n#ledgerPanel #ledgerTable tfoot td.fixed-cell{z-index:4}\n</style><script id=\"ordenKardexStickyScriptV15\">(function(){\n const table=document.getElementById('ledgerTable'),row=table.tHead.rows[0];\n function sync(){const h=row.getBoundingClientRect().height;if(h>0)table.style.setProperty('--orden-kardex-header-height',h+'px')}\n if(typeof ResizeObserver==='function'){const ro=new ResizeObserver(sync);ro.observe(row)}\n window.addEventListener('resize',sync);sync();\n})();</script>"+'</body></html>');
 replaceView('kardex',h);
 const host=String(function(){
   const mapping={Compra:'compras-lista',Venta:'documentos',Bonificación:'documentos','Nota de crédito':'documentos',Devolución:'documentos',Traslado:'transferencias-lista',Transferencia:'transferencias-lista',Ajuste:'ajustes-lista',Merma:'ajustes-lista',Publicidad:'ajustes-lista','Orden de compra':'ordenes-lista'};
   let pending=0, session=null;
   function close(){
     pending++;
     if(!session)return;
     const x=session;session=null;x.observer?.disconnect();
     x.doc.documentElement.removeAttribute('data-orden-kardex-modal');
     x.style.remove();
     x.frame.style.cssText=x.oldStyle;
     x.frame.hidden=currentRoute!==x.key;
     x.source.inert=x.oldInert;
     if(currentRoute==='kardex'){x.source.contentWindow.focus();x.focus?.focus?.({preventScroll:true});}
   }
   function ready(key){
     let f=frames[key];
     if(!f){
       f=document.createElement('iframe');f.title=key;f.hidden=true;frames[key]=f;
       f.addEventListener('load',()=>{f.dataset.ready='1';try{f.contentDocument.addEventListener('pointerdown',stopPeek)}catch{}});
       f.srcdoc=ordenDockFrameHtml(key);document.getElementById('views').append(f);
     }
     return new Promise(resolve=>onReady(f,()=>resolve(f)));
   }
   window.OrdenKardexOpen=async function(r){
     if(currentRoute!=='kardex'||session||!r)return;
     const token=++pending, company=active;
     const key=mapping[r.type],no=String(r.doc||'').trim();
     if(!key||!no||no==='—'||no==='####')return;
     try{
       const f=await ready(key);
       if(token!==pending||currentRoute!=='kardex'||company!==active||session)return;
       const w=f.contentWindow,doc=f.contentDocument,api=w.OrdenKardexDocument;
       if(!api)return;
       const id=api.find({no,date:r.date});
       if(id===null)return;
       const source=frames.kardex,overlay=doc.getElementById('overlay');
       if(!source||!overlay||!overlay.hidden)return;
       const style=doc.createElement('style');
       style.textContent='html[data-orden-kardex-modal],html[data-orden-kardex-modal] body{background:transparent!important}html[data-orden-kardex-modal] body>.shell{visibility:hidden!important;pointer-events:none!important}';
       doc.head.append(style);doc.documentElement.setAttribute('data-orden-kardex-modal','');
       session={key,frame:f,doc,source,style,oldStyle:f.style.cssText,oldInert:source.inert,focus:source.contentDocument.activeElement};
       source.inert=true;
       f.style.cssText+=';position:absolute!important;inset:0!important;width:100%!important;height:100%!important;z-index:19!important;background:transparent!important;';
       f.hidden=false;
       if(!api.open(id)){close();return;}
       const observer=new MutationObserver(()=>{if(overlay.hidden||f.hidden||currentRoute!=='kardex'||company!==active)close()});
       session.observer=observer;observer.observe(overlay,{attributes:true,attributeFilter:['hidden']});observer.observe(f,{attributes:true,attributeFilter:['hidden']});
       w.focus();doc.querySelector('#dialog .dialog-head button')?.focus({preventScroll:true});
     }catch(err){close();console.warn('Kardex: no se pudo abrir el documento vinculado',err)}
   };
   window.addEventListener('hashchange',()=>{if(currentRoute!=='kardex')close()});
   window.addEventListener('popstate',()=>{if(currentRoute!=='kardex')close()});
   new MutationObserver(()=>{if(session&&currentRoute!=='kardex')close()}).observe(document.getElementById('views'),{subtree:true,attributes:true,attributeFilter:['hidden']});
 });
 const hostCode='('+host+')();';
 const vm=require('node:vm');new vm.Script(apiCode);new vm.Script(hostCode);
 const tail=s.lastIndexOf('</body></html>');if(tail<0)throw Error('Kardex: cierre HTML no encontrado');
 s=s.slice(0,tail)+'<script id="ordenKardexHostV14">'+hostCode+'</script>'+s.slice(tail);
 s=swap(s,'"kardex":["Productos","Kardex","V13"]','"kardex":["Productos","Kardex","V15"]');
 s=swap(s,'data-view="kardex" title="Kardex"><span class="navsublabel">Kardex</span><small>V13</small>','data-view="kardex" title="Kardex"><span class="navsublabel">Kardex</span><small>V15</small>');
 const finalLine=s.split('\n').find(x=>x.startsWith('const views='));
 const next=JSON.parse(finalLine.slice(12,finalLine.lastIndexOf('};')+1));
 for(const k of Object.keys(v)){if(k!=='kardex'&&!routes.includes(k)&&next[k]!==v[k])throw Error('Kardex: cambio inesperado '+k)}
 s=s.replaceAll('V71.81','V71.91').replaceAll('v71.81','v71.91');
 return s;
}


function patchSalesReport(s){
 const swap=(a,b)=>{if(s.split(a).length!==2)throw Error('Reporte: ancla no única '+a);s=s.replace(a,()=>b)};
 const nav='<button data-view="descarga-masiva" title="Descarga masiva">';
 swap(nav,'<button id="salesReportNav" data-view="analisis-ventas" title="Análisis de ventas" hidden><span class="navsublabel">Análisis de ventas</span><small>V3</small></button>'+nav);
 const meta='const routeMeta={';
 swap(meta,meta+'"analisis-ventas":["Reportes","Análisis de ventas","V3"],');
 const restore='restoreRoute();</script>';
 const salesHost=`window.OrdenSalesReport=(()=>{const cache={};const key=()=> 'orden.sales-report.enabled.'+active;function enabled(){try{return (localStorage.getItem(key())??cache[key()])==='true'}catch{return cache[key()]==='true'}}function refresh(){const nav=document.getElementById('salesReportNav');nav.hidden=!enabled();if(!enabled()&&currentRoute==='analisis-ventas')show('marketplace');for(const f of Object.values(frames)){try{f.contentWindow.dispatchEvent(new f.contentWindow.Event('orden-sales-report-change'))}catch{}}}function enable(on){const k=key();cache[k]=String(Boolean(on));try{localStorage.setItem(k,cache[k])}catch{}refresh()}let prev=active;new MutationObserver(()=>{if(prev!==active){prev=active;refresh()}}).observe(document.getElementById('headerName'),{childList:true,subtree:true,characterData:true});window.addEventListener('storage',e=>{if(e.key===key()||e.key===null){delete cache[key()];refresh()}});return {enabled,enable,refresh}})();window.OrdenSalesReport.refresh();`;
 swap(restore,'views["analisis-ventas"]="external";'+salesHost+restore);
 swap('function show(key){','function show(key){if(key==="analisis-ventas"&&!window.OrdenSalesReport?.enabled())key="marketplace";');
 // Reutiliza el catálogo, filtros y diálogo de Herramientas, sin otra configuración.
 const viewsLine=s.split('\n').find(x=>x.startsWith('const views='));
 const views=JSON.parse(viewsLine.slice(12,viewsLine.lastIndexOf('};')+1));
 let market=views.marketplace;
 const replaceMarket=(a,b)=>{if(market.split(a).length!==2)throw Error('Herramientas / Análisis de ventas: ancla no única '+a);market=market.replace(a,()=>b)};
 const icon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4v16h16M8 15v-4m4 4V7m4 8v-6m4 6V5"/></svg>';
 const dialog=`<dialog class="modal" id="salesReportDetail"><div class="modalhead"><span class="ic">${icon}</span><div><h2>Análisis de ventas</h2><p>Compara el rendimiento comercial por período.</p></div><button class="close" aria-label="Cerrar" onclick="$('salesReportDetail').close()">×</button></div><div class="modalbody"><div class="feature"><div>Comparación mensual y anual</div><div>Indicadores por producto, categoría y sede</div><div>Reportes guardados y exportación CSV</div></div><div class="notice">Desactivar oculta el reporte sin eliminar los reportes guardados ni afectar tus ventas.</div></div><div class="modalfoot"><button class="btn" id="salesReportClose" onclick="$('salesReportDetail').close()">Cerrar</button><button class="btn" id="salesReportDisable" hidden>Desactivar</button><button class="btn primary" id="salesReportActivate"></button></div></dialog>`;
 const card="if('análisis de ventas analisis de ventas reporte reportes comparativo productos categorías categorias'.includes(q)&&(filter==='all'||parent.OrdenSalesReport.enabled()))cards.push(`<button class=\"cardapp\" id=\"salesReportApp\"><div class=\"row\"><span class=\"ic\">"+icon+"</span><span class=\"pill ${parent.OrdenSalesReport.enabled()?'green':''}\">${parent.OrdenSalesReport.enabled()?'Activada':'Disponible'}</span></div><div><h3>Análisis de ventas</h3><p>Compara ventas por período, producto, categoría y sede.</p></div><div class=\"row appfoot\"><span>Reportes</span><strong style=\"color:#2563eb\">Ver aplicación ›</strong></div></button>`);";
 replaceMarket('<dialog class="modal" id="storageDetail">',dialog+'<dialog class="modal" id="storageDetail">');
 replaceMarket("if('almacenamiento archivos",card+"if('almacenamiento archivos");
 replaceMarket("$('storageApp')?.addEventListener","$('salesReportApp')?.addEventListener('click',()=>{syncSalesReportDetail();$('salesReportDetail').showModal()});$('storageApp')?.addEventListener");
 replaceMarket('function syncStorageDetail(){',"function syncSalesReportDetail(){const on=parent.OrdenSalesReport.enabled();$('salesReportActivate').textContent=on?'Abrir Análisis de ventas':'Activar módulo';$('salesReportDisable').hidden=!on;$('salesReportClose').hidden=on}window.addEventListener('orden-sales-report-change',()=>{syncSalesReportDetail();render()});$('salesReportActivate').onclick=()=>{$('salesReportDetail').close();parent.OrdenSalesReport.enable(true);parent.OrdenShow('analisis-ventas')};$('salesReportDisable').onclick=()=>{$('salesReportDetail').close();parent.OrdenSalesReport.enable(false);render()};function syncStorageDetail(){");
 const enc=x=>JSON.stringify(x).replace(/</g,'\\u003c');
 swap('"marketplace":'+enc(views.marketplace),'"marketplace":'+enc(market));
 const frame='f.srcdoc=ordenDockFrameHtml(actual);';
 swap(frame,'if(actual==="analisis-ventas")f.src="/analisis-ventas.html";else '+frame);
 const moduleHtml=fs.readFileSync('analisis-ventas.html','utf8');
 const scripts=[...moduleHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)];
 if(scripts.length!==1)throw Error('Reporte: script no encontrado');
 new (require('node:vm').Script)(scripts[0][1]);
 return s;
}


function patchPDFConfig(s){
 const oldPayments="<div class=\"navgroup\" data-group=\"Mis Pagos\" style=\"--nav-accent:#a7bbd9\"><button class=\"navdirect\" type=\"button\" data-view=\"mis-pagos\" title=\"Mis Pagos\"><span class=\"navico\"><svg aria-hidden=\"true\" viewbox=\"0 0 24 24\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"M7 12h2m6 0h2\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/></svg></span><span class=\"navlabel\">Mis Pagos</span></button></div>";
 const oldDownload="<div class=\"navgroup\" data-group=\"Descargar HTML\" style=\"--nav-accent:#a7bbd9\"><button type=\"button\" class=\"navdirect\" id=\"navDownloadHTML\" title=\"Descargar HTML\" aria-label=\"Descargar HTML\" onclick=\"ordenDownloadHTML()\"><span class=\"navico\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4\"/></svg></span><span class=\"navlabel\">HTML</span></button></div>";
 if(s.split(oldPayments).length!==2||s.split(oldDownload).length!==2)throw Error('Mis pagos: ancla no única');
 s=s.replace(oldPayments,'').replace(oldDownload,"<div class=\"navgroup\" data-group=\"Mis pagos\" style=\"--nav-accent:#a7bbd9\"><button class=\"navdirect\" type=\"button\" data-view=\"mis-pagos\" title=\"Mis pagos\"><span class=\"navico\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"M7 12h2m6 0h2\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/></svg></span><span class=\"navlabel\">Mis pagos</span></button></div>");
 s=s.replace('"mis-pagos":["Mis Pagos","Mis Pagos","original"]','"mis-pagos":["Mis pagos","Mis pagos","original"]');
 const swap=(a,b)=>{if(s.split(a).length!==2)throw Error('Configuración PDF: ancla no única '+a);s=s.replace(a,()=>b)};
 const nav='<button data-view="config-apps" title="Aplicaciones">';
 swap(nav,'<button data-view="config-pdf" title="Configuración PDF"><span class="navsublabel">Configuración PDF</span><small>V1</small></button>'+nav);
 const meta='const routeMeta={';
 swap(meta,meta+'"config-pdf":["Ajustes","Configuración PDF","V1"],');
 const html=fs.readFileSync('config-pdf.html','utf8');
 const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
 if(scripts.length!==1)throw Error('Configuración PDF: script no encontrado');
 new (require('node:vm').Script)(scripts[0][1]);
 const view='\nconst views={"descarga-masiva":';
 swap(view,'\nconst views={"config-pdf":'+JSON.stringify(html).replace(/</g,'\\u003c')+',"descarga-masiva":');
 return s.replace('Sistema integrado V71.91','Sistema integrado V71.96').replace('<small>V71.91</small>','<small>V71.96</small>').replace("+' · V71.91'","+' · V71.96'");
}

// V72.16: the iPad recording showed a blank strip above the common header.
// The legacy responsive header had height:auto after a two-row grid layout.
// Make the single-row geometry explicit at the existing drawer breakpoints.
function patchCompactTabletHeader(s){
 const style=`<style id="ordenHeaderGapV7216">
@media (max-width:1100px), (max-width:1366px) and (pointer:coarse){
 html,body{margin:0!important;padding:0!important}
 html body .workmain{margin-block:0!important;padding-block:0!important;justify-content:flex-start!important;align-self:stretch}
 html body .workmain>.header{
  box-sizing:border-box;display:flex!important;flex-direction:row!important;
  height:54px!important;min-height:54px!important;max-height:54px!important;
  flex:0 0 54px!important;align-items:center!important;justify-content:space-between!important;
  margin:0!important;padding:0 8px!important;gap:0!important;position:relative!important;top:0!important;
 }
 html body .workmain>.header>.crumb{
  display:flex!important;flex:1 1 0!important;min-width:0;width:auto;
  height:44px!important;min-height:44px!important;max-height:44px!important;
  margin:0!important;padding:0!important;align-items:center!important;align-self:center!important;
 }
 html body .workmain>.header>.tools{display:none!important}
 html body .workmain>.hub-layout{margin-block-start:0!important;padding-block-start:0!important}
}
</style>`;
 const at=s.lastIndexOf('</body></html>');if(at<0)throw Error('Cabecera compacta: cierre HTML ausente');
 return s.slice(0,at)+style+s.slice(at);
}

// Aplicaciones: catálogo y ciclo de simulación de Restaurante sin funciones operativas.
function patchApplications(s){
 const swap=(a,b)=>{if(s.split(a).length!==2)throw Error('Aplicaciones: ancla no única '+a);s=s.replace(a,()=>b)};
 s=s.replaceAll('data-group="Herramientas"','data-group="Aplicaciones"');
 swap('title="Herramientas"','title="Aplicaciones"');
 swap('<span class="navlabel">Herramientas</span>','<span class="navlabel">Aplicaciones</span>');
 swap('"marketplace":["Herramientas","Herramientas","V5"]','"marketplace":["Aplicaciones","Aplicaciones","V8"]');
 const icon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3v5a3 3 0 0 0 6 0V3M7 3v18M16 3h3v18M19 3c-3 0-5 3-5 6v3h5"/></svg>';
 const nav=`<div class="navgroup" id="restaurantNav" data-group="Restaurante" style="--nav-accent:#a9c2ec" hidden><button class="navdirect" data-view="restaurante" title="Restaurante"><span class="navico">${icon}</span><span class="navlabel">Restaurante</span></button></div>`;
 swap('<div class="navgroup" data-group="Pedidos"',nav+'<div class="navgroup" data-group="Pedidos"');
 swap('const routeMeta={','const routeMeta={"restaurante":["Restaurante","Restaurante","V1"],');
 swap('if(key==="analisis-ventas"&&!window.OrdenSalesReport?.enabled())key="marketplace";','if(key==="restaurante"||key==="restaurante-ordenes")key="restaurante-pedidos";if(key.startsWith("restaurante-")&&!window.OrdenRestaurant?.enabled())key="marketplace";if(key==="analisis-ventas"&&!window.OrdenSalesReport?.enabled())key="marketplace";');
 const host=`window.OrdenRestaurant=(()=>{const cache={};const key=()=> 'orden.restaurant.enabled.'+active;function enabled(){try{return (localStorage.getItem(key())??cache[key()])==='true'}catch{return cache[key()]==='true'}}function refresh(){const nav=document.getElementById('restaurantNav');nav.hidden=!enabled();if(!enabled()&&(currentRoute==='restaurante'||currentRoute?.startsWith('restaurante-')))show('marketplace');for(const f of Object.values(frames)){try{f.contentWindow.dispatchEvent(new f.contentWindow.Event('orden-restaurant-change'))}catch{}}}function enable(on){const k=key();cache[k]=String(Boolean(on));try{localStorage.setItem(k,cache[k])}catch{}refresh()}let prev=active;new MutationObserver(()=>{if(prev!==active){prev=active;refresh()}}).observe(document.getElementById('headerName'),{childList:true,subtree:true,characterData:true});window.addEventListener('storage',e=>{if(e.key===key()||e.key===null){delete cache[key()];refresh()}});return {enabled,enable,refresh}})();window.OrdenRestaurant.refresh();`;
 swap('restoreRoute();</script>',host+'restoreRoute();</script>');
 const line=s.split('\n').find(x=>x.startsWith('const views='));
 const views=JSON.parse(line.slice(12,line.lastIndexOf('};')+1));
 const enc=x=>JSON.stringify(x).replace(/</g,'\\u003c');
 let market=views.marketplace;
 const edit=(a,b)=>{if(market.split(a).length!==2)throw Error('Aplicaciones: ancla de catálogo no única '+a);market=market.replace(a,()=>b)};
 edit('<title>Herramientas · V3</title>','<title>Aplicaciones · V8</title>');
 edit('Activa solo las herramientas que necesitas.','Activa solo las aplicaciones que necesitas.');
 edit('Extensiones · V5','Extensiones · V8');
 const dialog=`<dialog class="modal" id="restaurantDetail"><div class="modalhead"><span class="ic">${icon}</span><div><h2>Restaurante</h2><p>Gestión de restaurante.</p></div><button class="close" aria-label="Cerrar" onclick="$('restaurantDetail').close()">×</button></div><div class="modalbody"><p>Gestiona el acceso por empresa. Punto de venta y Caja son las vistas existentes; las demás secciones son de demostración.</p></div><div class="modalfoot"><button class="btn" id="restaurantClose" onclick="$('restaurantDetail').close()">Cerrar</button><button class="btn" id="restaurantDisable" hidden>Desactivar</button><button class="btn primary" id="restaurantActivate"></button></div></dialog>`;
 const card="if('restaurante restaurantes gastronomía gastronomia'.includes(q)&&(filter==='all'||parent.OrdenRestaurant.enabled()))cards.push(`<button class=\"cardapp\" id=\"restaurantApp\"><div class=\"row\"><span class=\"ic\">"+icon+"</span><span class=\"pill ${parent.OrdenRestaurant.enabled()?'green':''}\">${parent.OrdenRestaurant.enabled()?'Activada':'Disponible'}</span></div><div><h3>Restaurante</h3><p>Gestión de restaurante.</p></div><div class=\"row appfoot\"><span>Gastronomía</span><strong style=\"color:#2563eb\">Ver aplicación ›</strong></div></button>`);";
 edit('<dialog class="modal" id="storageDetail">',dialog+'<dialog class="modal" id="storageDetail">');
 edit("$('cards').innerHTML=cards.join('')",card+"$('cards').innerHTML=cards.join('')");
 edit("$('storageApp')?.addEventListener","$('restaurantApp')?.addEventListener('click',()=>{syncRestaurantDetail();$('restaurantDetail').showModal()});$('storageApp')?.addEventListener");
 edit('function syncStorageDetail(){',"function syncRestaurantDetail(){const on=parent.OrdenRestaurant.enabled();$('restaurantActivate').textContent=on?'Abrir Restaurante':'Activar módulo';$('restaurantDisable').hidden=!on;$('restaurantClose').hidden=on}window.addEventListener('orden-restaurant-change',()=>{syncRestaurantDetail();render()});$('restaurantActivate').onclick=()=>{$('restaurantDetail').close();parent.OrdenRestaurant.enable(true);parent.OrdenShow('restaurante')};$('restaurantDisable').onclick=()=>{$('restaurantDetail').close();parent.OrdenRestaurant.enable(false);render()};function syncStorageDetail(){");
 new(require('node:vm').Script)([...market.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(x=>x.includes('restaurantApp')));
 swap('"marketplace":'+enc(views.marketplace),'"marketplace":'+enc(market));
 const apps=views['config-apps'];
 if(apps.split('Explorar Herramientas').length!==2)throw Error('Aplicaciones: enlace de ajustes no encontrado');
 let config=apps.replace('Explorar Herramientas','Explorar aplicaciones');
 const configEdit=(a,b)=>{if(config.split(a).length!==2)throw Error('Restaurante / Ajustes: ancla no única '+a);config=config.replace(a,()=>b)};
 const installed="if(parent.OrdenRestaurant.enabled())items.push(`<div class=\"cardapp\" style=\"cursor:default\"><div class=\"row\"><span class=\"ic\">"+icon+"</span><span class=\"pill green\">Activa</span></div><h3>Restaurante</h3><p>Gestión de restaurante.</p><div class=\"row appfoot\"><button class=\"link\" id=\"restaurantConfigDisable\">Desactivar</button><button class=\"btn primary\" onclick=\"parent.OrdenShow('restaurante')\">Abrir</button></div></div>`);";
 configEdit("$('installed').innerHTML=items.join('')",installed+"$('installed').innerHTML=items.join('')");
 configEdit("$('hrDisable')?.addEventListener","$('restaurantConfigDisable')?.addEventListener('click',()=>parent.OrdenRestaurant.enable(false));$('hrDisable')?.addEventListener");
 configEdit("window.addEventListener('orden-hr-tool',render);render();","window.addEventListener('orden-hr-tool',render);window.addEventListener('orden-restaurant-change',render);render();");
 new(require('node:vm').Script)([...config.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(x=>x.includes('restaurantConfigDisable')));
 swap('"config-apps":'+enc(apps),'"config-apps":'+enc(config));
 const empty='<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Restaurante · V1</title><style>html,body{margin:0;min-height:100%;background:#f6f7fb}</style></head><body></body></html>';
 swap('\nconst views={','\nconst views={"restaurante":'+enc(empty)+',');
 return s;
}

// Restaurante utiliza el mismo shell, marcos y datos de POS/Caja de Orden.
function patchRestaurantNavigation(s){
 const swap=(a,b)=>{if(s.split(a).length!==2)throw Error('Restaurante: ancla no única '+a);s=s.replace(a,()=>b)};
 const links=[
  ['restaurante-pedidos','Pedidos','M6 3h12v18H6zM9 7h6M9 11h6M9 15h6','pedidos'],
  ['restaurante-pos','Punto de venta','M3 5h18v12H3zM8 21h8M12 17v4M7 9h10','punto-de-venta'],
  ['restaurante-caja','Caja','M3 5h18v14H3zM3 9h18M7 14h2m6 0h2','caja'],
  ['restaurante-mesas','Salas y mesas','M4 10h16M6 10v10m12-10v10M5 4h14v6M3 14h3m12 0h3','salas-y-mesas'],
  ['restaurante-comandas','Comandas','M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6m-6 4h6','comandas'],
  ['restaurante-modificadores','Modificadores','M5 3v18M12 3v18M19 3v18M2 8h6m1 8h6m1-5h6','modificadores'],
  ['restaurante-zonas','Zonas de producción','M3 4h8v7H3zM13 4h8v7h-8zM3 13h8v7H3zM13 13h8v7h-8z','zonas-de-produccion'],
  ['restaurante-impresoras','Impresoras','M6 8V3h12v5M6 17H3V9h18v8h-3M6 13h12v8H6zM17 10h1','impresoras'],
  ['restaurante-cocina','Panel de cocina','M5 11a4 4 0 0 1 2-7 5 5 0 0 1 10 0 4 4 0 0 1 2 7v6H5zM5 20h14M9 11v3m6-3v3','cocina']
 ];
 const editorLink=['restaurante-pedido-editar','Pedido','M5 5h14v14H5zM8 9h8M8 12h8M8 15h5','pedidos/editar'];
 const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
 const button=(k,t,d)=>'<button class="navdirect" type="button" data-view="'+k+'" title="'+t+'"><span class="navico">'+icon(d)+'</span><span class="navlabel">'+t+'</span></button>';
 const menu='<div class="navscroll" id="restaurantMenu"><div class="restaurant-exit navgroup">'+button('inicio','Volver','M19 12H5m7-7-7 7 7 7')+'</div><div class="restaurant-caption">RESTAURANTE</div>'+['restaurante-pedidos','restaurante-mesas','restaurante-cocina','restaurante-caja','restaurante-comandas','restaurante-modificadores','restaurante-zonas','restaurante-impresoras'].map(k=>links.find(l=>l[0]===k)).map(([k,t,d])=>'<div class="navgroup" style="--nav-accent:#a9c2ec">'+button(k,t,d)+'</div>').join('')+'</div>';
 swap('<div class="navscroll" id="navScroll">',menu+'<div class="navscroll" id="navScroll">');
 const meta=[...links,editorLink].map(([k,t])=>JSON.stringify(k)+':'+JSON.stringify(['Restaurante',t,k==='restaurante-pos'?'V12':k==='restaurante-caja'?'original':'V1'])+',').join('');
 swap('const routeMeta={','const routeMeta={'+meta);
 const aliases=Object.fromEntries([...links,editorLink].map(([k,t,d,slug])=>[k,'restaurante/'+slug]));
 swap('function routeFromURL(){','const restaurantRouteAliases='+JSON.stringify(aliases)+';function routeFromURL(){');
 swap('key=Object.keys(personalRouteAliases).find(k=>personalRouteAliases[k]===key)||key;',"key=['restaurante/ordenes','restaurante-ordenes','restaurante/pedidos/editar','restaurante-pedido-editar'].includes(key)?'restaurante-pedidos':Object.keys(restaurantRouteAliases).find(k=>restaurantRouteAliases[k]===key)||Object.keys(personalRouteAliases).find(k=>personalRouteAliases[k]===key)||key;");
 swap("return '#/'+(personalRouteAliases[key]||encodeURIComponent(key))","return '#/'+(restaurantRouteAliases[key]||personalRouteAliases[key]||encodeURIComponent(key))");
 swap("function frameKey(k){if(k==='pos')return 'venta';","function frameKey(k){if(k==='pos'||k==='restaurante-pos'||k==='restaurante-mesas'||k==='restaurante-pedido-editar')return 'venta';if(k==='restaurante-caja')return 'caja';");
 swap("function ordenHasStock(key){return ['pos','venta',","function ordenHasStock(key){return ['pos','restaurante-pos','restaurante-mesas','restaurante-pedido-editar','venta',");
 swap("f.contentWindow.OrdenSetPOS?.(key==='pos')","f.contentWindow.OrdenSetPOS?.(['pos','restaurante-pos','restaurante-mesas','restaurante-pedido-editar'].includes(key),key==='restaurante-pedido-editar'?'pedido':'mesas')");
 swap("const focusRoutes=new Set(['pos',","const focusRoutes=new Set(['pos','restaurante-pos','restaurante-mesas','restaurante-pedido-editar',");
 swap("document.body.classList.toggle('orden-pos-route',key==='pos');if(key==='pos')","document.body.classList.toggle('orden-pos-route',['pos','restaurante-pos','restaurante-mesas','restaurante-pedido-editar'].includes(key));if(['pos','restaurante-pos','restaurante-mesas','restaurante-pedido-editar'].includes(key))");
 swap('currentRoute=key;document.body.classList.toggle("personal-route"','currentRoute=key;document.body.classList.toggle("restaurant-route",key.startsWith("restaurante-"));document.body.classList.toggle("personal-route"');
 swap("b.classList.toggle('on',b.dataset.view===key);b.setAttribute('aria-current',b.dataset.view===key?'page':'false')","const chosen=b.dataset.view===(key==='restaurante-pedido-editar'?'restaurante-pedidos':key);b.classList.toggle('on',chosen);b.setAttribute('aria-current',chosen?'page':'false')");
 swap('const backRoutes={"pos":"marketplace"','const backRoutes={"restaurante-pos":"restaurante-mesas","restaurante-pedido-editar":"restaurante-pedidos","pos":"marketplace"');
 // Cash frame title must follow the shared frame rather than the route alias.
 swap("const refresh=()=>{if(currentRoute!==key)return;setSharedTitle(node.textContent.trim());","const refresh=()=>{if(frameKey(currentRoute)!==key)return;setSharedTitle(node.textContent.trim());");
 const dockLinks=[links[0],links.find(x=>x[0]==='restaurante-mesas'),links.find(x=>x[0]==='restaurante-caja')];
 const dock=dockLinks.map(([k,t,d])=>'<button type="button" data-dock="'+k+'" data-restaurant-dock aria-label="'+t+'"><span class="dock-icon">'+icon(d)+'</span><span class="dock-label">'+(k==='restaurante-mesas'?'Mesas':t)+'</span></button>').join('');
 swap('<button type="button" data-dock="mas"',dock+'<button type="button" data-dock="mas"');
 swap("const key=(currentRoute==='personal'||currentRoute?.startsWith('rrhh-'))?","const key=currentRoute?.startsWith('restaurante-')?(['restaurante-mesas','restaurante-pedidos','restaurante-caja'].includes(currentRoute)?currentRoute:currentRoute==='restaurante-pedido-editar'?'restaurante-pedidos':currentRoute==='restaurante-pos'?'restaurante-mesas':'mas'):(currentRoute==='personal'||currentRoute?.startsWith('rrhh-'))?");
 const css='<style id="restaurantNavStyle">#restaurantMenu{display:none}.restaurant-route #restaurantMenu{display:block}.restaurant-route #navScroll,.restaurant-route #nav>.navfixed>.navgroup{display:none!important}.restaurant-route .createanchor{display:none!important}#restaurantMenu .restaurant-exit{padding:4px 0 12px;margin-bottom:12px;border-bottom:1px solid #ffffff24}#restaurantMenu .restaurant-caption{font-size:10px;letter-spacing:.09em;color:#aab3bd;margin:7px 12px}#restaurantMenu .navgroup{margin:3px 0}#restaurantMenu .navlabel{white-space:normal}.navcollapsed:not(.navpeek) #restaurantMenu .restaurant-caption{display:none}#ordenMobileDock [data-restaurant-dock]{display:none!important}.restaurant-route #ordenMobileDock button:not([data-restaurant-dock]):not([data-dock="mas"]){display:none!important}@media(max-width:599px){.restaurant-route #ordenMobileDock [data-restaurant-dock]{display:flex!important}}</style>';
 swap('<style id="personalNavStyle">',css+'<style id="personalNavStyle">');
 const enc=x=>JSON.stringify(x).replace(/</g,'\\u003c');
 const blankViews=links.filter(([k])=>['restaurante-comandas','restaurante-modificadores','restaurante-zonas','restaurante-impresoras'].includes(k)).map(([k,t])=>JSON.stringify(k)+':'+enc('<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+t+' · V1</title><style>html,body{margin:0;min-height:100%;background:#f6f7fb}</style></head><body></body></html>')+',').join('');
 const {restaurantCommandTracker,restaurantNoticeEvents,restaurantNoticeBridge}=require('./restaurant-notices.cjs');
 const kitchen=fs.readFileSync('restaurant-kitchen.html','utf8').replace('// MODEL_SOURCE',require('./restaurant-pos.cjs').restaurantModel.toString()).replace('// COMMAND_TRACKER_SOURCE',restaurantCommandTracker.toString());
 new(require('node:vm').Script)(kitchen.match(/<script id="kitchenInit">([\s\S]*?)<\/script>/)[1]);
 const docsLine=s.split('\n').find(x=>x.startsWith('const views='));
 const docCSS=JSON.parse(docsLine.slice(12,docsLine.lastIndexOf('};')+1)).documentos.match(/<style>([\s\S]*?)<\/style>/)[1];
 const listBase=docCSS.slice(0,docCSS.indexOf('.shell{'));
 const orders=fs.readFileSync('restaurant-orders.html','utf8').replace('/* LIST_BASE */',listBase).replace('// MODEL_SOURCE',require('./restaurant-pos.cjs').restaurantModel.toString());
 new(require('node:vm').Script)(orders.match(/<script id="ordersInit">([\s\S]*?)<\/script>/)[1]);
 swap('\nconst views={','\nconst views={'+blankViews+'"restaurante-cocina":'+enc(kitchen)+',"restaurante-pedidos":'+enc(orders)+',');
 // A separate demo session is the kitchen role; URL/history navigation stays in this view.
 swap('function show(key){','function show(key){key=window.OrdenKitchen?.route(key)||key;if(currentRoute?.startsWith("restaurante-")&&key!==currentRoute&&frames.venta&&!frames.venta.hidden){try{frames.venta.contentWindow.OrdenRestaurantSave?.()}catch{}}');
 swap('if(actual==="analisis-ventas")f.src="/analisis-ventas.html";else f.srcdoc=ordenDockFrameHtml(actual);','if(actual==="analisis-ventas")f.src="/analisis-ventas.html";else if(actual==="restaurante-cocina")f.srcdoc=views[actual];else f.srcdoc=ordenDockFrameHtml(actual);');
 swap('<div class="sep"></div><button class="menuitem danger" id="logoutBtn">','<button class="menuitem" type="button" id="kitchenRole" hidden><span class="mi">'+icon(links.at(-1)[2])+'</span>Simular usuario de cocina<svg class="end"><use href="#right"></use></svg></button><div class="sep"></div><button class="menuitem danger" id="logoutBtn">');
 const roleHost=`window.OrdenKitchen=(()=>{const stored='orden.demo.kitchen.company';let role=null;try{role=sessionStorage.getItem(stored)}catch{}const current=()=>String(active);const enabled=()=>window.OrdenRestaurant.enabled();function set(on){role=on?current():null;try{if(on)sessionStorage.setItem(stored,role);else sessionStorage.removeItem(stored)}catch{}document.body.classList.toggle('kitchen-role',on);if(on){close();document.body.classList.remove('navopen','navpeek')}}function route(key){if(role!==null&&(role!==current()||!enabled()))set(false);if(enabled()&&(role===current()||key==='restaurante-cocina')){set(true);return 'restaurante-cocina'}return key}function refresh(){$('kitchenRole').hidden=!enabled();if(role!==null&&(role!==current()||!enabled())){set(false);if(currentRoute==='restaurante-cocina')show('marketplace')}}function exit(){set(false);show(enabled()?'restaurante-pedidos':'marketplace')}let button=$('kitchenRole');button.onclick=()=>{if(enabled())show('restaurante-cocina')};new MutationObserver(refresh).observe($('restaurantNav'),{attributes:true,attributeFilter:['hidden']});refresh();return {route,exit,active:()=>role===current()&&enabled()}})();`;
 const orderHost=`window.OrdenOpenKitchenTab=()=>{if(window.OrdenRestaurant.enabled()){window.open(routeURL('restaurante-cocina'),'_blank','noopener');document.body.classList.remove('navopen')}};window.OrdenOpenRestaurantOrder=(id,kind)=>{if(!window.OrdenRestaurant.enabled()||window.OrdenKitchen.active())return;const key=kind==='table'?'restaurante-mesas':'restaurante-pedido-editar',co=active;show(key);const f=frames.venta;onReady(f,()=>{if(active===co&&currentRoute===key)f.contentWindow.OrdenRestaurantOpenOrder?.(id)})};window.OrdenOpenRestaurantDetail=id=>{if(!window.OrdenRestaurant.enabled()||window.OrdenKitchen.active())return false;const co=active;show('restaurante-pedidos');const f=frames['restaurante-pedidos'];onReady(f,()=>{if(active===co&&currentRoute==='restaurante-pedidos')f.contentWindow.OrdenRestaurantDetail?.(id)});return true};window.OrdenNewRestaurantPedido=site=>{if(!window.OrdenRestaurant.enabled()||window.OrdenKitchen.active())return;show('restaurante-pedido-editar');const f=frames.venta,co=active;onReady(f,()=>{if(active===co&&currentRoute==='restaurante-pedido-editar')f.contentWindow.OrdenRestaurantNewPedido?.(site)})};`;
 swap('restoreRoute();</script>',roleHost+orderHost+'restoreRoute();</script>');
 swap("let b=e.target.closest('[data-view]');if(b){show(b.dataset.view);return}","let b=e.target.closest('[data-view]');if(b){if(b.dataset.view==='restaurante-cocina'){window.OrdenOpenKitchenTab();return}show(b.dataset.view);return}");

 const kitchenCSS='<style id="kitchenRoleStyle">body.kitchen-role{display:block!important;margin:0!important;padding:0!important;overflow:hidden!important;height:100dvh!important}body.kitchen-role > :not(.workmain):not(svg):not(script):not(style){display:none!important}body.kitchen-role .workmain,body.kitchen-role .hub-layout,body.kitchen-role #views{display:block!important;position:fixed!important;inset:0!important;width:100%!important;height:100%!important;margin:0!important;padding:0!important;max-width:none!important}body.kitchen-role .workmain > :not(.hub-layout),body.kitchen-role .hub-layout > :not(#views),body.kitchen-role #ordenMobileDock{display:none!important}body.kitchen-role #views iframe:not([hidden]){position:absolute!important;inset:0!important;width:100%!important;height:100%!important;border:0!important;display:block!important}</style>';
 swap('<style id="restaurantNavStyle">',kitchenCSS+'<style id="restaurantNavStyle">');
 // Use the common notification center and its sound/visual preferences. Kitchen has a separate incoming command sound.
 swap('function chime(){if(!prefs.sound','function chime(){if(window.OrdenKitchen?.active()||!prefs.sound');
 swap('function unlock(){if(!prefs.sound','function unlock(){if(window.OrdenKitchen?.active()||!prefs.sound');
 swap('if(document.hidden||opened==="notifications")return;chime();if(!prefs.visual)return;','if(document.hidden||window.OrdenKitchen?.active())return;if(opened==="notifications"){if(batch.some(a=>a.restaurantOrderId))chime();return}chime();if(!prefs.visual)return;');
 swap('format(new Date()),route:e.route==="@downloads"','format(new Date(e.at&&Number.isFinite(Date.parse(e.at))?e.at:Date.now())),...(e.restaurantOrderId?{restaurantOrderId:String(e.restaurantOrderId).slice(0,80)}:{}),route:e.route==="@downloads"');
 swap("if(a.route==='@downloads')window.OrdenStorage?.openDownloads();else show(a.route);renderN()", "if(a.route==='@downloads')window.OrdenStorage?.openDownloads();else if(!(a.restaurantOrderId&&window.OrdenOpenRestaurantDetail?.(a.restaurantOrderId)))show(a.route);renderN()");
 swap('if(a.route&&Object.hasOwn(routeMeta,a.route)){if(a.sunatStage)window.OrdenSunat?.select(a.sunatStage);close();show(a.route)}else openCenter()', 'if(a.route&&Object.hasOwn(routeMeta,a.route)){if(a.sunatStage)window.OrdenSunat?.select(a.sunatStage);close();if(!(a.restaurantOrderId&&window.OrdenOpenRestaurantDetail?.(a.restaurantOrderId)))show(a.route)}else openCenter()');
 const noticeInit=`window.OrdenRestaurantNotices=(${restaurantNoticeBridge.toString()})({storage:localStorage,company:()=>active,enabled:()=>window.OrdenRestaurant.enabled(),publish:events=>window.OrdenNotifications.publishMany(events),locks:navigator.locks,events:(${restaurantNoticeEvents.toString()})});const syncRestaurantNotices=()=>window.OrdenRestaurantNotices.sync();window.addEventListener('storage',e=>{if(e.key==='orden.restaurant.orders.v1.'+active||e.key==='orden.restaurant.enabled.'+active||e.key===null)syncRestaurantNotices()});window.addEventListener('focus',syncRestaurantNotices);new MutationObserver(syncRestaurantNotices).observe($h('headerName'),{subtree:true,childList:true,characterData:true});new MutationObserver(syncRestaurantNotices).observe($h('restaurantNav'),{attributes:true,attributeFilter:['hidden']});syncRestaurantNotices();`;
 swap('window.OrdenNotifications={publish:e=>publishMany([e]),publishMany,check,open:openCenter,syncSunat};','window.OrdenNotifications={publish:e=>publishMany([e]),publishMany,check,open:openCenter,syncSunat};'+noticeInit);

 return s;
}

const out=path.resolve('dist');fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});for(const name of fs.readdirSync('.')){if(name.startsWith('prestamos-')||name==='prestamos.cjs'||['dist','.git','.vercel','node_modules','pos-build.cjs','personal.cjs','personal-ui.js','personal-ui.css','personal-rules.js','personal-payroll-engine.js','personal-payroll-ui.js','personal-payroll.test.cjs','personal-report.js','personal-integracion.js','personal-finance.cjs','personal-integration.test.cjs','sunat.cjs','sunat-core.js','sunat-host.js','sunat-control.html','sunat.test.cjs','personalpro.test.cjs','personal-regime.test.cjs','storage.test.cjs','sales-report.test.cjs','restaurant-pos.cjs','restaurant-pos.css','restaurant-pos.test.cjs','restaurant-kitchen.html','restaurant-kitchen.test.cjs','restaurant-orders.html','restaurant-orders.test.cjs','restaurant-notices.cjs','restaurant-notices.test.cjs','menu-navigation.cjs','menu-navigation.test.cjs','dashboard-mobile.cjs','dashboard-mobile.test.cjs','vercel.json'].includes(name))continue;fs.cpSync(name,path.join(out,name),{recursive:true});}const builtBase=patchCompactTabletHeader(require('./personal-finance.cjs')(require('./sunat.cjs')(require('./personal.cjs')(patchPDFConfig(patchSalesReport(patchKardex(patchPOS(fs.readFileSync('index.html','utf8')))))))).replaceAll('V72.08','V72.16').replaceAll('v72.08','v72.16'));let built=patchRestaurantNavigation(patchApplications(require('./prestamos.cjs')(builtBase))).replaceAll('V72.21','V72.67').replaceAll('v72.21','v72.67');const personalReportSource=fs.readFileSync('personal-report.js','utf8');new(require('node:vm').Script)(personalReportSource);const personalReportLine=built.split('\n').find(x=>x.startsWith('const views='));const personalReportViews=JSON.parse(personalReportLine.slice(12,personalReportLine.lastIndexOf('};')+1));for(const [key,kind] of [['flujo','flow'],['balance','balance'],['pagos','payable']]){const h=personalReportViews[key];if(!h)throw Error('Personal: reporte no encontrado '+key);personalReportViews[key]=h.replace('</body>','<script>document.body.dataset.hrReport='+JSON.stringify(kind)+';'+personalReportSource+'</script></body>')}built=built.replace(personalReportLine,()=> 'const views='+JSON.stringify(personalReportViews).replace(/</g,'\\u003c')+';');built=require('./menu-navigation.cjs').patchMenuNavigation(built);built=require('./dashboard-mobile.cjs').patchDashboardMobile(built);fs.writeFileSync(path.join(out,'index.html'),built);fs.mkdirSync(path.join(out,'personal'),{recursive:true});fs.writeFileSync(path.join(out,'personal','index.html'),built);const ppSeedStart=built.indexOf('const seed=()=>',built.indexOf('window.OrdenHR=(()=>'));const ppSeedEnd=built.indexOf('function read(){',ppSeedStart);if(ppSeedStart<0||ppSeedEnd<0)throw Error('PersonalPRO: seed no encontrado');const ppSeed=built.slice(ppSeedStart,ppSeedEnd).replace('const seed=','window.personalDemoSeed=');new (require('node:vm').Script)(ppSeed);fs.writeFileSync(path.join(out,'personalpro','seed.js'),ppSeed);fs.mkdirSync(path.join(out,'personalpro','kiosko'),{recursive:true});fs.copyFileSync(path.join(out,'personalpro','index.html'),path.join(out,'personalpro','kiosko','index.html'));console.log('Orden V72.67: Punto de venta (menú simplificado)');


