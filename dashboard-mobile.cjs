'use strict';
const vm=require('node:vm');
// Only the phone breakpoint changes. Move the original interactive nodes,
// rather than cloning them or introducing another source of filter state.
function mobileDashboard(){
 const mq=matchMedia('(max-width:599px)');
 const main=document.querySelector('main.main'),hero=document.querySelector('.hero'),filters=document.querySelector('.summaryhead .filters'),mode=document.getElementById('mode'),sourceLabel=document.getElementById('sourceLabel'),period=document.getElementById('period'),branch=document.getElementById('branch'),currency=document.getElementById('currency'),seg=document.querySelector('.chartpanel .seg'),greeting=hero.querySelector('h1');
 const make=(tag,cls)=>{const el=document.createElement(tag);if(cls)el.className=cls;return el};
 const glyph=path=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
 const pin=node=>{const marker=document.createComment('dashboard-original-position');node.before(marker);return marker};
 const pins=[period,branch,currency,mode].map(pin);
 const originalGreeting=greeting.textContent,monthOption=period.querySelector('option[value="month"]'),originalMonth=monthOption.textContent,todayOption=period.querySelector('option[value="today"]'),originalToday=todayOption.textContent;
 const disclosure=(id,label,svg)=>{const d=make('details','dash-disclosure');d.id=id;d.hidden=true;const s=make('summary','dash-trigger');s.innerHTML=svg+'<span>'+label+'</span>';const p=make('div','dash-popover');d.append(s,p);return {d,s,p}};
 const f=disclosure('dashMobileFilters','Filtros',glyph('M4 7h16M7 12h10M10 17h4M8 5v4m8 1v4m-4 1v4'));hero.append(f.d);
 const filterContext=make('div','dash-filter-context');filterContext.hidden=true;filterContext.setAttribute('aria-live','polite');filters.append(filterContext);
 const periodTitle=make('label','dash-active-period');periodTitle.id='dashActivePeriod';periodTitle.htmlFor='period';
 periodTitle.innerHTML=glyph('M5 5h14v15H5zM8 3v4m8-4v4M5 10h14');
 const activeScope=make('span','dash-active-scope');activeScope.id='dashActiveScope';
 const sourceTag=make('span','dash-source-tag');sourceTag.id='dashSourceTag';
 filterContext.append(periodTitle,activeScope,sourceTag);
 const field=(label,id)=>{const l=make('label','dash-field');l.htmlFor=id;const span=make('span');span.textContent=label;l.append(span);f.p.append(l);return l};
 const localField=field('Establecimiento','branch'),currencyField=field('Moneda','currency');
 const sourceField=make('div','dash-source');f.p.append(sourceField);
 const chartPicker=make('select','dash-chart-choice');chartPicker.hidden=true;chartPicker.id='dashChartView';chartPicker.setAttribute('aria-label','Series del gráfico');chartPicker.innerHTML='<option value="both">Ventas y compras</option><option value="sales">Ventas</option><option value="buys">Compras</option>';seg.after(chartPicker);
 const empty=make('div','dash-chart-empty');empty.hidden=true;empty.textContent='Sin actividad registrada en el período';document.getElementById('chart').after(empty);
 const chart=document.getElementById('chart');
 const originalDrawChart=drawChart;
 function syncChart(){
  const zero=mq.matches&&[...(chartMode==='buys'?[]:data.sales||[]),...(chartMode==='sales'?[]:data.buys||[])].every(x=>Number(x)===0);
  empty.hidden=!zero;chart.toggleAttribute('data-dash-empty',zero);chartPicker.value=chartMode;
 }
 drawChart=function(){originalDrawChart();syncChart()};
 chartPicker.addEventListener('change',()=>seg.querySelector('[data-chart="'+chartPicker.value+'"]')?.click());
 function syncFilter(){
  const loc=branch.selectedOptions[0]?.textContent||'Todos los locales';
  // A captured historical day must never be described as today's live data.
  const date=demo?({today:'Hoy',week:'Últimos 7 días',month:'Este mes'}[period.value]||period.selectedOptions[0]?.textContent):sourceLabel.textContent.replace(/^Captura real · /,'');
  // The original selector is visible as the compact date/period input. Keep the historical capture's actual date.
  todayOption.textContent=mq.matches&&!demo?date:originalToday;
  activeScope.textContent=[branch.value!=='all'?loc:'',currency.value!=='PEN'?currency.value:''].filter(Boolean).join(' · ');
  activeScope.hidden=!activeScope.textContent;
  sourceTag.textContent=demo?'Demo':'Captura';
  sourceTag.setAttribute('title',sourceLabel.textContent);
  f.s.setAttribute('aria-label','Filtros: '+date+', '+loc+', '+currency.value);
 }
 for(const item of [period,branch,currency])item.addEventListener('change',syncFilter);
 mode.addEventListener('click',()=>{
  if(mq.matches&&demo&&period.value==='month'){period.value='today';draw()}
  syncFilter()
 });
 const closeMenus=()=>{f.d.open=false};
 window.addEventListener('click',e=>{if(mq.matches&&!f.d.contains(e.target))closeMenus()},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&f.d.open){closeMenus();f.s.focus()}});
 window.addEventListener('orden-funds-change',closeMenus);
 function layout(){
  closeMenus();const mobile=mq.matches;
  main.classList.toggle('dash-mobile',mobile);
  if(mobile){
   periodTitle.append(period);localField.append(branch);currencyField.append(currency);sourceField.append(mode);
   greeting.textContent=originalGreeting.replace(/\s*👋\s*/u,'');monthOption.textContent='Este mes';
  }else{
   [period,branch,currency,mode].forEach((el,i)=>pins[i].after(el));
   greeting.textContent=originalGreeting;monthOption.textContent=originalMonth;todayOption.textContent=originalToday;
  }
  for(const el of [f.d,filterContext,chartPicker])el.hidden=!mobile;
  seg.hidden=mobile;
  syncFilter();drawChart();
 }
 // Default to today's activity on a fresh phone load, not when resizing or after an explicit selection.
 if(mq.matches&&demo&&period.value==='month'){period.value='today';draw()}
 mq.addEventListener('change',layout);layout();
}
const css=String.raw`
/* Inicio móvil, not a shared shell override. Desktop and tablet stay identical. */
.dash-disclosure[hidden],.dash-filter-context[hidden],.dash-chart-choice[hidden],.dash-chart-empty[hidden]{display:none!important}
@media(max-width:599px){
 .dash-mobile .hero{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;padding:14px 14px 10px;gap:10px;background:#131416;overflow:visible}
 .dash-mobile .hero:after,.dash-mobile .hero .eyebrow,.dash-mobile .hero p{display:none}
 .dash-mobile .hero h1{font-size:22px;line-height:1.18;letter-spacing:-.7px;margin:0}
 .dash-mobile .hero>div{min-width:0}
 .dash-mobile #dashMobileFilters{grid-row:1;grid-column:2}
 .dash-mobile .dash-disclosure{position:relative;flex:none}
 .dash-mobile .dash-disclosure[open]{z-index:8}
 .dash-mobile .hero:has(.dash-disclosure[open]){z-index:4}
 .dash-mobile .dash-trigger{display:flex;align-items:center;justify-content:center;gap:6px;list-style:none;min-height:40px;cursor:pointer;border:1px solid #383a3e;border-radius:9px;background:#202124;color:#f4f4f5;padding:7px 10px;font-weight:600;font-size:12px;white-space:nowrap}
 .dash-mobile .dash-trigger::-webkit-details-marker{display:none}
 .dash-mobile .dash-trigger svg{width:17px;height:17px;flex:none;color:#e3e4e7}
 .dash-mobile .dash-trigger:hover,.dash-mobile .dash-disclosure[open]>.dash-trigger{background:#303236;border-color:#55585e}
 .dash-mobile .dash-trigger:focus-visible{outline:2px solid #fff;outline-offset:2px}
 .dash-mobile .dash-popover{position:absolute;right:0;top:calc(100% + 7px);width:min(270px,calc(100vw - 28px));padding:10px;border:1px solid #424449;border-radius:12px;background:#202124;color:#f4f4f5;box-shadow:0 10px 38px #0008;z-index:9}
 /* Keep all four original actions directly accessible in a single icon row. */
 .dash-mobile .heroactions{grid-column:1/-1;grid-row:2;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:0;max-width:none}
 .dash-mobile .heroactions .quick{--quick-accent:#8bc0ff;--quick-tint:#243752;min-width:0;min-height:66px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:5px;border:1px solid #34363a;border-radius:10px;background:#1e2023;color:#f4f4f5;font-size:11px;font-weight:600;line-height:1.15;padding:7px 3px 5px;text-align:center;white-space:normal}
 .dash-mobile .heroactions .quick:nth-child(2){--quick-accent:#b9acf8;--quick-tint:#372e51}
 .dash-mobile .heroactions .quick:nth-child(3){--quick-accent:#f4c18c;--quick-tint:#473527}
 .dash-mobile .heroactions .quick:nth-child(4){--quick-accent:#90dfc2;--quick-tint:#234239}
 .dash-mobile .heroactions .quick>span{display:grid;place-items:center;width:29px;height:29px;border-radius:8px;color:var(--quick-accent);background:var(--quick-tint);flex:none}
 .dash-mobile .heroactions .quick svg{width:17px;height:17px}
 .dash-mobile .heroactions .quick:hover,.dash-mobile .heroactions .quick:active{background:#303236;transform:none;border-color:#55585e}
 .dash-mobile .heroactions .quick:focus-visible{outline:2px solid var(--quick-accent);outline-offset:2px}
 .dash-mobile .summaryhead{display:block;position:relative;background:#131416;color:#fff;padding:4px 14px 8px;margin:0;border:0}
 .dash-mobile .summaryhead>div:first-child{display:none}
 .dash-mobile .summaryhead .filters{display:block;margin:0}
 .dash-mobile .dash-filter-context{display:flex;align-items:center;gap:7px;min-width:0;flex-wrap:wrap}
 .dash-mobile .dash-active-period{display:flex;align-items:center;gap:6px;min-width:0;min-height:40px;padding:0 0 0 9px;border:1px solid #383a3e;border-radius:9px;background:#202124;color:#f4f4f5}
 .dash-mobile .dash-active-period svg{width:16px;height:16px;flex:none;color:#c8cbd1}
 .dash-mobile .dash-active-period select{min-height:38px;min-width:0;max-width:100%;font-size:13px;font-weight:600;color:#f4f4f5!important;border:0!important;box-shadow:none;background:transparent!important;border-radius:8px;padding:6px 8px 6px 0;color-scheme:dark}
 .dash-mobile .dash-active-period select:focus-visible{outline:2px solid #fff;outline-offset:1px}
 .dash-mobile .dash-active-period select:disabled{opacity:1;color:#c8cbd1!important;cursor:default}

 .dash-mobile .dash-active-scope{font-size:11px;line-height:1.35;color:#b2b5bb}
 .dash-mobile .dash-active-scope[hidden]{display:none!important}
 .dash-mobile .dash-source-tag{margin-left:auto;font-size:10px;line-height:1.4;color:#a7a9b0}
 .dash-mobile .dash-field{display:block;margin-bottom:10px;font-size:12px;color:#d5d6da}
 .dash-mobile .dash-field>span{display:block;margin-bottom:4px}
 .dash-mobile .dash-field select{width:100%;min-height:40px;color:#f4f5f6!important;background:#282a2e!important;border-color:#4c4f53!important;color-scheme:dark}
 .dash-mobile .dash-source{border-top:1px solid #414348;padding-top:8px}
 .dash-mobile .dash-source button{width:100%;min-height:38px;background:transparent;border:1px solid #4b4d52;border-radius:8px;color:#f4f4f5;font-size:12px}
 /* Original mobile carousel, card dimensions, accent palette and snap behavior. */
 .dash-mobile .metrics{background:#131416}
 .dash-mobile .workspace{margin-top:0!important;gap:10px}
 .dash-mobile .chartpanel{background:#131416;border-top:1px solid #303236;border-radius:0 0 25px 25px;padding:12px 14px 16px}
 .dash-mobile .chartpanel .panelhead{display:flex;align-items:flex-start;justify-content:space-between;gap:7px;margin-bottom:8px;flex-wrap:nowrap}
 .dash-mobile .chartpanel h2{font-size:15px;line-height:1.25}
 .dash-mobile .chartpanel #chartSub{display:none}
 .dash-mobile .chartpanel .seg[hidden]{display:none!important}
 .dash-mobile .dash-chart-choice{max-width:46%;min-width:0;width:auto;min-height:34px;padding:5px 6px;border:1px solid #383a3e;border-radius:8px;background:#202124;color:#e4e5e8;color-scheme:dark;font:12px/1.25 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}
 .dash-mobile .chartwrap{min-height:0}
 .dash-mobile .chartwrap svg{height:168px;overflow:hidden}
 .dash-mobile .chartwrap svg[data-dash-empty]{display:none}
 .dash-mobile .dash-chart-empty{display:grid;place-items:center;min-height:94px;padding:16px;color:#a8aab0;border:1px dashed #36383b;border-radius:9px;font-size:12px;text-align:center}
 .dash-mobile .legend{gap:12px;font-size:10px;margin-top:5px}
 .dash-mobile .chartfoot{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 12px;padding-top:10px;margin-top:10px}
 .dash-mobile .chartfoot strong{font-size:14px}
 .dash-mobile .chartfoot .sub{font-size:11px}
 .dash-mobile .taskpanel,.dash-mobile .lower .panel{box-shadow:none}
}
@media(max-width:350px){
 .dash-mobile .hero h1{font-size:20px}
 .dash-mobile .dash-trigger{padding:7px 8px}
}
`;
function patchDashboardMobile(s){
 const line=s.split('\n').find(x=>x.startsWith('const views='));
 if(!line)throw Error('Inicio: vistas no encontradas');
 const views=JSON.parse(line.slice(12,line.lastIndexOf('};')+1));let h=views.inicio;
 for(const anchor of ['class="heroactions"','id="period"','id="branch"','id="currency"','id="mode"','class="seg"','id="chart"'])if(!h.includes(anchor))throw Error('Inicio: falta '+anchor);
 // Scope the chart viewBox and label density to mobile. No changes to values or desktop.
 h=h.replace('const W=620,H=218,L=43,R=10,T=13,B=29,','const W=matchMedia("(max-width:599px)").matches?Math.max(280,Math.round($(\'chart\').parentElement.clientWidth)):620,H=218,L=43,R=10,T=13,B=29,');
 h=h.replace("let out='';for(let i=0;i<=4;i++)","$('chart').setAttribute('viewBox','0 0 '+W+' '+H);let out='';for(let i=0;i<=4;i++)");
 h=h.replace('let cx=L+step*(i+.5);out+=','let cx=L+step*(i+.5);if(!matchMedia("(max-width:599px)").matches||i%Math.max(1,Math.ceil(labels.length/6))===0)out+=');
 const code='('+mobileDashboard.toString()+')();';new vm.Script(code);
 h=h.replace('</head>','<style id="ordenDashboardMobileV7262">'+css+'</style></head>').replace('</body>','<script>'+code+'</script></body>');
 views.inicio=h;return s.replace(line,()=> 'const views='+JSON.stringify(views).replace(/</g,'\\u003c')+';');
}
module.exports={patchDashboardMobile,mobileDashboard};
