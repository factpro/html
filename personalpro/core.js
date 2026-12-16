/* PersonalPRO: pure demo attendance rules; backend authorization is intentionally not simulated. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PersonalPunch=api})(typeof window!=='undefined'?window:globalThis,function(){
 const kinds=['entry','lunchOut','lunchIn','out'],labels={entry:'Entrada',lunchOut:'Inicio de break',lunchIn:'Fin de break',out:'Salida'};
 const mins=t=>Number(t?.slice(0,2))*60+Number(t?.slice(3,5));
 const time=n=>String(Math.floor(n/60)%24).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
 const round=n=>Math.round(n*100)/100;
 function clock(now=new Date()){let d=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Lima',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(now).map(x=>[x.type,x.value]));return{date:d.year+'-'+d.month+'-'+d.day,time:d.hour+':'+d.minute,seconds:d.second}}
 function code(e){return String(e.employeeCode||({demo1:'1001',demo2:'1002',demo3:'1003'}[e.id])||(e.personalDemo?'1004':e.doc)||'').toUpperCase()}
 function isDemo(e){return !!e&&(e.personalDemo===true||/^demo[123]$/.test(e.id))}
 function worker(state,c){return state.employees.find(e=>isDemo(e)&&e.status==='Activo'&&code(e)===String(c||'').trim().toUpperCase())}
 function planned(e,d){let days=e.daysOfWeek||Array.from({length:e.weekDays||6},(_,i)=>i+1);return days.includes(new Date(d+'T12:00:00Z').getUTCDay())&&d>=e.join&&(!e.exit||d<=e.exit)}
 function schedule(e){let start=e.shiftStart||'08:00',hours=Number(e.dailyHours)||8,rest=e.breakDefault??60;return {plannedStart:start,plannedEnd:e.shiftEnd||time(mins(start)+hours*60+rest),plannedHours:hours,plannedBreak:rest}}
 function record(state,e,date){return(state.marksPE||[]).find(x=>x.employee===e.id&&x.date===date)}
 function mode(state,channel){return state.markingConfig?.[channel]||(channel==='kiosk'?'selfie':'simple')}
 function allowed(x){if(x?.out||x?.approved||x?.status&&x.status!=='Presente')return [];if(!x?.entry)return['entry'];if(!x.lunchOut)return['lunchOut','out'];if(!x.lunchIn)return['lunchIn'];return['out']}
 function calc(e,x){
  const s={...schedule(e),...x},a=mins(x.entry),b=mins(x.out),late=Math.max(0,a-mins(s.plannedStart)),rest=x.lunchOut&&x.lunchIn?mins(x.lunchIn)-mins(x.lunchOut):0,worked=x.out?Math.max(0,b-a-rest):0;
  return{late,breakMin:rest,ordinary:x.out?round(Math.min(worked/60,s.plannedHours)):0,worked:round(worked/60),early:x.out?Math.max(0,mins(s.plannedEnd)-b):0,availableExtra:x.out?round(Math.max(0,worked/60-s.plannedHours)):0,breakOver:Math.max(0,rest-s.plannedBreak),shortage:x.out?Math.max(0,Math.round(s.plannedHours*60-worked)):0,fulfilled:!!x.out&&worked>=Math.round(s.plannedHours*60),ot:0}
 }
 function block(state,e,d){
  if(!isDemo(e)||e.status!=='Activo')return 'Esta demo solo admite trabajadores de ejemplo activos.';
  if((state.runs||[]).some(p=>p.month===d.slice(0,7)&&!['Borrador','Anulada'].includes(p.status)))return 'El período está cerrado.';
  if(!planned(e,d))return 'No tienes jornada programada para esta fecha.';
  if((state.benefits||[]).some(x=>x.employee===e.id&&['Vacaciones','Permiso remunerado','Permiso sin goce','Descanso médico','Licencia por maternidad','Licencia por paternidad','Licencia por fallecimiento','Licencia por adopción','Otra licencia'].includes(x.type)&&['Programado','Gozado'].includes(x.status)&&x.date<=d&&(x.endDate||x.date)>=d))return 'Tienes una ausencia autorizada para esta fecha.';
  let old=record(state,e,d);if(old?.status&&old.status!=='Presente')return 'La fecha tiene una incidencia registrada.';
  return '';
 }
 function punch(state,{employee,channel,kind,date,time:at,photo='',simulated=false,site=''}) {
  const e=state.employees.find(e=>e.id===employee),s=mode(state,channel);
  if(!['personal','kiosk'].includes(channel)||!['simple','selfie'].includes(s))throw Error('Canal no habilitado.');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(at)||Number.isNaN(Date.parse(date)))throw Error('Fecha u hora inválida.');
  const blocked=block(state,e,date);if(blocked)throw Error(blocked);
  if(s==='selfie'&&!photo)throw Error('Captura una selfie antes de marcar.');
  if(photo&&!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(photo))throw Error('Foto no válida.');
  const old=record(state,e,date),x=old?{...old,punches:[...(old.punches||[])]}:{employee:e.id,date,status:'Presente',entry:'',lunchOut:'',lunchIn:'',out:'',...schedule(e),punches:[],note:'Marcación PersonalPRO (demo)'};
  if(!allowed(x).includes(kind))throw Error('La marcación ya existe o no corresponde a la secuencia.');
  const previous=x.lunchIn||x.lunchOut||x.entry;
  if(previous&&mins(at)<mins(previous))throw Error('La hora debe ser posterior o igual a la última marcación.');
  x[kind]=at;x.approved=false;Object.assign(x,calc(e,x));x.punches.push({type:kind,time:at,recordedAt:new Date().toISOString(),source:channel==='kiosk'?'Kiosko':'PersonalPRO',site:site||e.site||'',demo:true,simulated, ...(photo?{photo}:{})});
  state.marksPE=(state.marksPE||[]).filter(a=>a.employee!==e.id||a.date!==date);state.marksPE.push(x);return x;
 }
 return{clock,code,isDemo,worker,planned,schedule,record,mode,allowed,block,punch,calc,kinds,labels};
});
