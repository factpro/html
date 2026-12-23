'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {mobileDashboard,patchDashboardMobile}=require('./dashboard-mobile.cjs');
const built=fs.readFileSync('dist/index.html','utf8');
const line=built.split('\n').find(x=>x.startsWith('const views=')),view=JSON.parse(line.slice(12,line.lastIndexOf('};')+1)).inicio;
assert.ok(view.includes('ordenDashboardMobileV7262'));
assert.match(view,/@media\(max-width:599px\)/);assert.match(view,/\.dash-mobile \.heroactions\{[^}]*grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
assert.match(view,/background:#131416/);assert.match(view,/\.metrics\{display:flex;overflow:auto;[^}]*scroll-snap-type:x mandatory/);
assert.match(view,/\.metric \.mi\{background:var\(--tint\);color:var\(--accent\)/);
assert.match(view,/\.dash-mobile \.summaryhead>div:first-child\{display:none\}/);
assert.match(view,/\.dash-mobile \.dash-active-period select\{/);
assert.doesNotMatch(view,/dashMobileActions|dash-mobile \.metric(?:\s|[.:{])/);
for(const id of ['period','branch','currency','mode','metrics','chart','tasks','products','payments','customers'])assert.equal((view.match(new RegExp('id="'+id+'"','g'))||[]).length,1,id);
for(const s of view.matchAll(/<script(?:\s[^>]*?)?>([\s\S]*?)<\/script>/g))new vm.Script(s[1]);
// Confirm patch touches only inicio and leaves original calculation / routing scripts in place.
const original='<html><head></head><body><div class="heroactions"></div><select id="period"></select><select id="branch"></select><select id="currency"></select><button id="mode"></button><div class="seg"></div><svg id="chart"></svg></body></html>';
const tiny='const views='+JSON.stringify({inicio:original,venta:'unchanged'})+';';
const patched=JSON.parse(patchDashboardMobile(tiny).slice(12,-1));assert.equal(patched.venta,'unchanged');
assert.ok(view.includes("parent.OrdenShow(k)")&&view.includes("data=getData()")&&view.includes("parent.OrdenOpenAccountMovement"));
class El{
 constructor(tag='div'){this.tag=tag;this.children=[];this.parent=null;this.attrs={};this.handlers={};this.hidden=false;this.open=false;this.textContent='';this.value='';this.selectors={};this.classes=new Set();this.classList={toggle:(k,b)=>b?this.classes.add(k):this.classes.delete(k)}}
 detach(){if(this.parent){this.parent.children.splice(this.parent.children.indexOf(this),1);this.parent=null}}
 append(...nodes){for(const n of nodes){n.detach();this.children.push(n);n.parent=this}}
 prepend(n){n.detach();this.children.unshift(n);n.parent=this}
 before(n){n.detach();this.parent.children.splice(this.parent.children.indexOf(this),0,n);n.parent=this.parent}
 after(n){n.detach();this.parent.children.splice(this.parent.children.indexOf(this)+1,0,n);n.parent=this.parent}
 querySelector(k){return this.selectors[k]}
 setAttribute(k,v){this.attrs[k]=v}
 toggleAttribute(k,v){if(v)this.attrs[k]='';else delete this.attrs[k]}
 addEventListener(k,fn){(this.handlers[k]??=[]).push(fn)}
 dispatch(k,e={target:this}){for(const fn of this.handlers[k]||[])fn(e)}
 contains(n){return this===n||this.children.some(x=>x.contains(n))}
 closest(){return null}
 focus(){}
 click(){this.dispatch('click')}
}
const main=new El(),hero=new El(),actions=new El(),filters=new El(),mode=new El('button'),period=new El('select'),branch=new El('select'),currency=new El('select'),seg=new El(),greeting=new El('h1'),month=new El('option'),today=new El('option'),chart=new El('svg'),chartWrap=new El(),chartHead=new El(),modeWrap=new El();
main.append(hero,filters,modeWrap,chartHead,chartWrap);hero.append(greeting,actions);filters.append(period,branch,currency);modeWrap.append(mode);chartHead.append(seg);chartWrap.append(chart);
hero.selectors.h1=greeting; period.selectors['option[value="month"]']=month;period.selectors['option[value="today"]']=today;today.textContent='Hoy';month.textContent='Este mes de ejemplo';greeting.textContent='¡Buenos días! 👋';
period.value='month';period.selectedOptions=[{textContent:'Este mes de ejemplo'}];branch.value='all';branch.selectedOptions=[{textContent:'Todos los locales'}];currency.value='PEN';
const sourceLabel=new El('span');sourceLabel.textContent='Datos de demostración';
const ids={mode,sourceLabel,period,branch,currency,chart};const selected={'main.main':main,'.hero':hero,'.heroactions':actions,'.summaryhead .filters':filters,'.chartpanel .seg':seg};
const doc=new El(); doc.querySelector=k=>selected[k];doc.getElementById=k=>ids[k];doc.createElement=k=>new El(k);doc.createComment=()=>new El('comment');
const window=new El();let updates=0;const mq={matches:true,addEventListener:(e,f)=>mq.change=f};const ctx={document:doc,window,matchMedia:q=>{assert.equal(q,'(max-width:599px)');return mq},demo:true,drawChart:()=>updates++,draw:()=>updates++,chartMode:'both',data:{sales:[5],buys:[2]}};
for(const k of ['sales','buys','both']){const el=new El('button');el.addEventListener('click',()=>{ctx.chartMode=k;ctx.drawChart()});seg.selectors['[data-chart="'+k+'"]']=el}
vm.runInNewContext('('+mobileDashboard.toString()+')();',ctx);
const find=(node,id)=>node.id===id?node:node.children.map(x=>find(x,id)).find(Boolean);
assert.ok(main.classes.has('dash-mobile'));assert.equal(greeting.textContent,'¡Buenos días!');assert.equal(month.textContent,'Este mes');assert.equal(period.value,'today');
assert.equal(actions.parent,hero);assert.ok(!find(main,'dashMobileActions'));const f=find(main,'dashMobileFilters');assert.equal(f.parent,hero);assert.ok(!f.contains(period)&&f.contains(branch)&&f.contains(currency)&&f.contains(mode));
const title=find(main,'dashActivePeriod'),scope=find(main,'dashActiveScope'),source=find(main,'dashSourceTag');
assert.equal(period.parent,title);assert.equal(today.textContent,'Hoy');assert.equal(scope.hidden,true);assert.equal(source.textContent,'Demo');assert.equal(f.children[0].attrs['aria-label'],'Filtros: Hoy, Todos los locales, PEN');
period.value='week';period.dispatch('change');assert.equal(period.value,'week');
branch.value='store';branch.selectedOptions=[{textContent:'Tienda'}];branch.dispatch('change');currency.value='USD';currency.dispatch('change');assert.equal(scope.textContent,'Tienda · USD');assert.equal(scope.hidden,false);assert.equal(f.children[0].attrs['aria-label'],'Filtros: Últimos 7 días, Tienda, USD');
ctx.demo=false;sourceLabel.textContent='Captura real · 01/12/2026';period.value='today';mode.dispatch('click');assert.equal(today.textContent,'01/12/2026');assert.equal(source.textContent,'Captura');
ctx.demo=true;sourceLabel.textContent='Datos de demostración';period.value='month';mode.dispatch('click');assert.equal(period.value,'today');assert.equal(today.textContent,'Hoy');
period.value='week';period.dispatch('change');
assert.equal(seg.hidden,true);const picker=find(main,'dashChartView');picker.value='buys';picker.dispatch('change');assert.equal(ctx.chartMode,'buys');
ctx.data.buys=[0];ctx.drawChart();assert.ok(Object.hasOwn(chart.attrs,'data-dash-empty'));
ctx.data.buys=[1];ctx.drawChart();assert.ok(!Object.hasOwn(chart.attrs,'data-dash-empty'));
mq.matches=false;mq.change();assert.equal(main.classes.has('dash-mobile'),false);assert.equal(seg.hidden,false);assert.equal(greeting.textContent,'¡Buenos días! 👋');assert.equal(month.textContent,'Este mes de ejemplo');assert.equal(actions.parent,hero);assert.equal(period.parent,filters);assert.equal(branch.parent,filters);assert.equal(currency.parent,filters);assert.equal(mode.parent,modeWrap);assert.equal(picker.hidden,true);assert.equal(f.hidden,true);assert.equal(branch.value,'store');assert.equal(currency.value,'USD');assert.equal(period.value,'week');assert.ok(updates>=4);
mq.matches=true;mq.change();assert.ok(f.contains(branch));assert.equal(picker.value,'buys');assert.equal(period.value,'week');assert.equal(period.parent,title);
console.log('Inicio móvil: cambio de tamaño y retorno exacto de controles, filtros originales, series, estado vacío, fondo negro y alcance exclusivo verificados.');
