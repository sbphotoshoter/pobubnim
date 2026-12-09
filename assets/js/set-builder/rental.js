/* Shift-scoped rental carts. One physical instance per allocation; no cross-shift wiring. */
const SetBuilderRental=(function createRental(C,W,A,L){
 const copy=x=>JSON.parse(JSON.stringify(x)),validId=x=>typeof x==="string"&&/^[a-zA-Z0-9-]{1,100}$/.test(x),sources=["own","rental","other","unassigned"];
 const active=p=>p.activeShift||{id:"shift-1",name:"Смена 1"};
 const shifts=p=>[{...active(p),graph:p.engineering||W.blank()},...(p.shiftPlans||[])];
 // Project-local civil minutes. All intervals use the same wall clock, not the device timezone.
 function minute(v){
  if(typeof v!=="string"||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v))throw Error("Укажите дату и время начала и окончания");
  const ms=Date.parse(v+":00Z");if(!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,16)!==v)throw Error("Некорректная дата или время");return ms/60000;
 }
 function interval(s){if(s.schedule===undefined)return null;if(!s.schedule||typeof s.schedule!=="object"||Array.isArray(s.schedule))throw Error("Некорректное расписание смены");const start=minute(s.schedule.start),end=minute(s.schedule.end);if(end<=start)throw Error("Окончание должно быть позже начала");return {start,end}}
 function setSchedule(p,shiftId,start,end){
  const s=shifts(p).find(x=>x.id===shiftId);if(!s)throw Error("Смена не найдена");const {graph,...meta}=s;
  if(start===""&&end==="")delete meta.schedule;else{meta.schedule={start,end};interval(meta)}
  if(shiftId===active(p).id)p.activeShift=meta;else p.shiftPlans=p.shiftPlans.map(x=>x.id===shiftId?{...meta,graph}:x);return p;
 }
 function scheduleReview(p){
  const all=shifts(p),dated=all.filter(s=>interval(s)).sort((a,b)=>a.schedule.start.localeCompare(b.schedule.start)||a.id.localeCompare(b.id)),overlaps=[];
  for(let i=0;i<dated.length;i++)for(let k=i+1;k<dated.length;k++){const x=dated[i],y=dated[k];if(x.schedule.start<y.schedule.end&&y.schedule.start<x.schedule.end)overlaps.push({names:[x.name,y.name],start:x.schedule.start>y.schedule.start?x.schedule.start:y.schedule.start,end:x.schedule.end<y.schedule.end?x.schedule.end:y.schedule.end})}
  return {dated:dated.length,undated:all.length-dated.length,overlaps};
 }
 function demandBounds(reservations){
  const events=new Map();let unknownMax=0,unknownTotal=0,undated=0;
  for(const {shift,qty} of reservations){const span=interval(shift);if(!span){unknownMax=Math.max(unknownMax,qty);unknownTotal+=qty;undated++;continue}events.set(span.start,(events.get(span.start)||0)+qty);events.set(span.end,(events.get(span.end)||0)-qty)}
  let current=0,scheduledPeak=0;for(const [,delta] of [...events].sort((a,b)=>a[0]-b[0])){current+=delta;scheduledPeak=Math.max(scheduledPeak,current)}
  return {peak:Math.max(scheduledPeak,unknownMax),peakUpper:scheduledPeak+unknownTotal,scheduledPeak,undated};
 }
 const department=(g,d)=>A.groupFor(g,d).cls;
 function cableNeed(g,l){const d=g.devices.find(x=>x.id===l.from),port=d?.ports.find(p=>p.id===l.out);if(!port||["mechanical","radio"].includes(port.domain))return null;const m=C.get(l.cableModel);return m?{model:m.id,name:m.name,type:m.type,dept:department(g,d),generic:false}:{model:"",name:(l.cable||"Кабель: "+(port.connector||"разъём уточнить")+" → "+(g.devices.find(x=>x.id===l.to)?.ports.find(p=>p.id===l.in)?.connector||"разъём уточнить")).slice(0,250),type:"cable",dept:department(g,d),generic:true}}
 const rows=g=>g.cart||[];
 function used(g,id){return g.devices.filter(d=>d.cartId===id).length+g.links.filter(l=>l.cartId===id).length}
 function validateCart(g){
  if(g.cart===undefined)return g;if(!Array.isArray(g.cart)||g.cart.length>600)throw Error("Некорректная корзина");
  const ids=new Set();
  for(const r of g.cart){if(!r||!validId(r.id)||ids.has(r.id)||!Object.hasOwn(A.classes,r.dept)||typeof r.model!=="string"||r.model.length>100||typeof r.name!=="string"||!r.name.trim()||r.name.length>250||typeof r.type!=="string"||r.type.length>100||!sources.includes(r.source)||!Number.isInteger(r.qty)||r.qty<1||r.qty>1000||!(r.rate===null||typeof r.rate==="number"&&Number.isFinite(r.rate)&&r.rate>=0)||used(g,r.id)>r.qty)throw Error("Некорректная позиция корзины");ids.add(r.id)}
  for(const d of g.devices)if(d.cartId!==undefined){const r=g.cart.find(r=>r.id===d.cartId);if(!r||r.model!==d.model||r.dept!==department(g,d))throw Error("Назначение прибора не соответствует корзине")}
  for(const l of g.links)if(l.cartId!==undefined){const r=g.cart.find(r=>r.id===l.cartId),need=cableNeed(g,l);if(!r||!need||r.model!==need.model||r.type!==need.type||r.dept!==need.dept||need.generic&&r.name!==need.name)throw Error("Назначение кабеля не соответствует корзине")}
  return g
 }
 function validateProject(p){if(p.activeShift!==undefined&&(!validId(p.activeShift.id)||typeof p.activeShift.name!=="string"||!p.activeShift.name.trim()||p.activeShift.name.length>120))throw Error("Некорректная смена");if(p.shiftPlans!==undefined&&(!Array.isArray(p.shiftPlans)||p.shiftPlans.length>39))throw Error("Некорректный список смен");const ids=new Set();for(const s of shifts(p)){if(!validId(s.id)||ids.has(s.id)||typeof s.name!=="string"||!s.name.trim()||s.name.length>120)throw Error("Некорректная смена");ids.add(s.id);interval(s);L.validate(s.graph);validateCart(s.graph)}return p}
 function add(g,model,dept,source,qty,id){const m=C.get(model);if(!m||!Object.hasOwn(A.classes,dept)||!A.allowed(dept,m.type)||!sources.includes(source)||!Number.isInteger(qty)||qty<1||qty>1000)throw Error("Выберите допустимую модель, цех и количество");g.cart??=[];let r=g.cart.find(x=>x.model===m.id&&x.dept===dept&&x.source===source&&x.rate===null);if(r){if(r.qty+qty>1000)throw Error("Слишком большое количество");r.qty+=qty}else{r={id:id(),model:m.id,name:m.name,type:m.type,dept,source,qty,rate:null};g.cart.push(r)}return r}
 function reconcile(g,id){
  A.migrate(g);g.cart??=[];
  const counts=new Map(),take=(o,model,name,type,dept,generic=false)=>{let r=g.cart.find(r=>r.id===o.cartId&&r.model===model&&r.type===type&&r.dept===dept&&(!generic||r.name===name)&&(counts.get(r.id)||0)<r.qty);
   if(!r)r=g.cart.find(r=>r.model===model&&r.name===name&&r.type===type&&r.dept===dept&&(counts.get(r.id)||0)<r.qty);
   if(!r){r=g.cart.find(r=>r.model===model&&r.name===name&&r.type===type&&r.dept===dept&&r.source==="unassigned"&&r.rate===null);if(r)r.qty++;else{r={id:id(),model,name,type,dept,source:"unassigned",qty:1,rate:null,...(generic?{generatedCable:true}:{})};g.cart.push(r)}}
   o.cartId=r.id;counts.set(r.id,(counts.get(r.id)||0)+1)
  };
  for(const d of g.devices)take(d,d.model,d.name,d.category,department(g,d));
  for(const l of g.links){const need=cableNeed(g,l);if(!need){delete l.cartId;continue}take(l,need.model,need.name,need.type,need.dept,need.generic)}
  g.cart=g.cart.filter(r=>!r.generatedCable||r.source!=="unassigned"||r.rate!==null||used(g,r.id)>0);
  for(const r of g.cart)if(r.generatedCable&&r.source==="unassigned"&&r.rate===null)r.qty=used(g,r.id);
  validateCart(g);return g
 }
 function allocate(g,rowId,assembly,qty,id){const r=rows(g).find(x=>x.id===rowId),a=A.groups(g).find(x=>x.id===assembly);if(!r||!a||a.cls!==r.dept||!Number.isInteger(qty)||qty<1||qty>r.qty-used(g,r.id))throw Error("Недостаточно свободных единиц или выбран другой цех");if(!C.get(r.model)||r.type==="cable")throw Error("Выберите кабель на связи или уточните модель");if(g.devices.length+qty>300)throw Error("Лимит приборов в смене");const result=[];for(let i=0;i<qty;i++){const d=W.fromCatalog(r.model,id());d.assembly=a.id;d.cartId=r.id;g.devices.push(d);result.push(d.id)}return result}
 // Batch planning uses existing reserved physical units; it never purchases or creates cables.
 function allocationPlan(g,assembly,requests){
  const target=A.groups(g).find(x=>x.id===assembly);
  if(!target||!Array.isArray(requests)||!requests.length||requests.length>600)throw Error("Выберите сэтап и оборудование");
  const seen=new Set(),items=[];let total=0;
  for(const req of requests){
   if(!req||typeof req.rowId!=="string"||seen.has(req.rowId)||!Number.isInteger(req.qty)||req.qty<1)throw Error("Некорректное количество или повтор позиции");
   seen.add(req.rowId);
   const r=rows(g).find(x=>x.id===req.rowId),m=r&&C.get(r.model);
   if(!r||!m||r.dept!==target.cls||r.type!==m.type||!A.allowed(target.cls,m.type)||["cable","videoCable","audioCable","dcCable"].includes(m.type))throw Error("Позиция не подходит для назначения в этот сэтап");
   const free=r.qty-used(g,r.id);
   if(req.qty>free)throw Error("Недостаточно свободных единиц: "+r.name);
   items.push({rowId:r.id,name:r.name,source:r.source,qty:req.qty,free});total+=req.qty;
  }
  if(g.devices.length+total>300)throw Error("Лимит приборов в смене");
  return {assembly:target.id,name:target.name,items,total};
 }
 function allocateBatch(g,assembly,requests,id){
  const plan=allocationPlan(g,assembly,requests);
  // Stage every device before modifying the graph, including identifier collisions.
  const devices=[],seen=new Set(g.devices.map(d=>d.id));
  for(const item of plan.items){const r=rows(g).find(x=>x.id===item.rowId);for(let i=0;i<item.qty;i++){
   const key=id();if(!validId(key)||seen.has(key))throw Error("Повтор идентификатора прибора");seen.add(key);
   devices.push({...W.fromCatalog(r.model,key),assembly:plan.assembly,cartId:r.id});
  }}
  const candidate={...g,devices:[...g.devices,...devices]};L.validate(candidate);validateCart(candidate);
  g.devices=candidate.devices;return devices.map(d=>d.id);
 }
 function newShift(p,name,id){if(!name?.trim()||name.trim().length>120||shifts(p).length>=40)throw Error("Некорректное название или лимит смен");const next={id:id(),name:name.trim(),graph:W.blank()};p.shiftPlans??=[];p.shiftPlans.push(next);return switchShift(p,next.id)}
 function switchShift(p,id){if(active(p).id===id)return;const i=(p.shiftPlans||[]).findIndex(x=>x.id===id);if(i<0)throw Error("Смена не найдена");const next=p.shiftPlans[i];p.shiftPlans[i]={...active(p),graph:p.engineering||W.blank()};const {graph,...meta}=next;p.activeShift=meta;p.engineering=graph;return p}
 function removeShift(p,id){
  if(!shifts(p).some(s=>s.id===id))throw Error("Смена не найдена");
  if(shifts(p).length<=1)throw Error("Нельзя удалить последнюю смену");
  if(active(p).id===id)switchShift(p,p.shiftPlans[0].id);
  p.shiftPlans=p.shiftPlans.filter(s=>s.id!==id);
  return p;
 }
 function proposals(g,assembly){
 const ds=g.devices.filter(d=>A.groupFor(g,d).id===assembly),unique=type=>{const a=ds.filter(d=>d.category===type);return a.length===1?a[0]:null},out=[];
 function pair(from,to,domain){if(!from||!to||g.links.some(l=>l.from===from.id&&l.to===to.id))return;const options=W.suggest(g,from.id,to.id).filter(c=>c.domain===domain);if(options.length!==1)return;const c=options[0];out.push({from:from.id,to:to.id,...c})}
 const cam=unique("camera"),lens=unique("lens"),ad=unique("lensAdapter"),mon=unique("monitor"),tx=unique("tx"),rx=unique("rx");
 if(ad){pair(cam,ad,"mechanical");pair(ad,lens,"mechanical")}else pair(cam,lens,"mechanical");
 pair(cam,mon,"video");if(mon)pair(mon,tx,"video");else pair(cam,tx,"video");pair(tx,rx,"radio");pair(rx,unique("director"),"video");
 pair(unique("lamp"),unique("modifier"),"mechanical");pair(unique("mic"),unique("recorder"),"audio");
 return out
 }
 // Shared aggregation for procurement and project manifests.
 function aggregate(p,bySource){
  const totals=new Map();for(const shift of shifts(p)){const local=new Map();
   for(const r of rows(shift.graph)){const key=JSON.stringify([...(bySource?[r.source]:[]),r.model||"",r.model?"":r.type,r.model?"":r.name]);
    const q=local.get(key)||{name:r.name,model:r.model,type:r.type,source:r.source,qty:0,assigned:0,cost:0,missing:0};
    q.qty+=r.qty;q.assigned+=used(shift.graph,r.id);if(r.rate!==null)q.cost+=r.rate*r.qty;else if(r.source!=="own")q.missing++;local.set(key,q);}
   for(const [key,q] of local){const v=totals.get(key)||{name:q.name,model:q.model,type:q.type,...(bySource?{source:q.source}:{}),unitShifts:0,assigned:0,cost:0,missing:0,reservations:[]};
    v.unitShifts+=q.qty;v.assigned+=q.assigned;v.cost+=q.cost;v.missing+=q.missing;v.reservations.push({shift,qty:q.qty});totals.set(key,v)}
  }
  return [...totals.values()].map(({reservations,...v})=>({...v,...demandBounds(reservations)})).sort((a,b)=>(bySource?sources.indexOf(a.source)-sources.indexOf(b.source):0)||a.name.localeCompare(b.name,"ru"));
 }
 function profileAvailability(p,profile){const result=[];for(const r of aggregate(p,true).filter(x=>x.source==="own")){
  const stock=profile.gear.filter(x=>x.source==="own"&&x.type===r.type&&(x.model===r.name||!!r.model&&x.model===r.model)).reduce((a,x)=>a+x.qty,0);
  if(r.peakUpper>stock)result.push({shift:r.undated?"Расписание неполное":"По расписанию",name:r.name,need:r.peak,upper:r.peakUpper,stock,certain:r.peak>stock})
 }return result}
 function summary(p){const perShift=shifts(p).map(s=>{const entries=rows(s.graph);let cost=0,missing=0;for(const r of entries){if(r.rate!==null)cost+=r.rate*r.qty;else if(r.source!=="own")missing++}return {id:s.id,name:s.name,qty:entries.reduce((a,r)=>a+r.qty,0),assigned:entries.reduce((a,r)=>a+used(s.graph,r.id),0),cost,missing}});
 return {total:aggregate(p,false),perShift,knownCost:perShift.reduce((n,s)=>n+s.cost,0),unknownRates:perShift.reduce((n,s)=>n+s.missing,0)}}
 function sourceSummary(p){return aggregate(p,true)}
 // Compare planned quantities, allocation and rates by department, exact model (or custom name), and source.
 function compareShifts(p,fromId,toId){
  const all=shifts(p),from=all.find(s=>s.id===fromId),to=all.find(s=>s.id===toId);
  if(!from||!to||fromId===toId)throw Error("Выберите две разные смены");
  const collect=s=>{const out=new Map();for(const r of rows(s.graph)){
   const key=JSON.stringify([r.dept,r.model||r.type+":"+r.name,r.source]);
   const v=out.get(key)||{dept:r.dept,model:r.model,name:r.name,source:r.source,qty:0,assigned:0,cost:0,missing:0};
   v.qty+=r.qty;v.assigned+=used(s.graph,r.id);if(r.rate!==null)v.cost+=r.qty*r.rate;else if(r.source!=="own")v.missing+=r.qty;out.set(key,v);
  }return out};
  const left=collect(from),right=collect(to),empty={qty:0,assigned:0,cost:0,missing:0};
  const items=[...new Set([...left.keys(),...right.keys()])].map(key=>{
   const a=left.get(key)||empty,b=right.get(key)||empty,m=right.get(key)||left.get(key);
   const change=!a.qty?"added":!b.qty?"removed":a.qty!==b.qty||a.assigned!==b.assigned||a.cost!==b.cost||a.missing!==b.missing?"changed":"same";
   return {dept:m.dept,model:m.model,name:m.name,source:m.source,before:{qty:a.qty,assigned:a.assigned,cost:a.cost,missing:a.missing},after:{qty:b.qty,assigned:b.assigned,cost:b.cost,missing:b.missing},delta:b.qty-a.qty,change};
  }).sort((a,b)=>a.dept.localeCompare(b.dept)||a.name.localeCompare(b.name,"ru")||sources.indexOf(a.source)-sources.indexOf(b.source));
  return {from:{id:from.id,name:from.name},to:{id:to.id,name:to.name},items,changed:items.filter(x=>x.change!=="same").length};
 }
 // A review is a read-only projection of the active shift, never a hardware approval.
 function review(g){
  const v=W.check(g),groups=A.groups(g),deviceGroup=new Map(g.devices.map(d=>[d.id,A.groupFor(g,d).id]));
  const count=links=>({conflicts:links.filter(l=>l.status==="conflict").length,unknown:links.filter(l=>l.status==="unknown").length,preliminary:links.filter(l=>l.status==="partial").length,links:links.length});
  const crossing=v.rows.filter(l=>deviceGroup.get(l.from)!==deviceGroup.get(l.to));
  const setups=groups.map(s=>{
   const devices=g.devices.filter(d=>deviceGroup.get(d.id)===s.id),links=v.rows.filter(l=>deviceGroup.get(l.from)===s.id&&deviceGroup.get(l.to)===s.id);
   return {id:s.id,dept:s.cls,name:s.name,devices:devices.length,...count(links),issues:v.issueDetails.filter(x=>deviceGroup.get(x.device)===s.id).length,crossing:crossing.filter(l=>deviceGroup.get(l.from)===s.id||deviceGroup.get(l.to)===s.id).length};
  });
  const basket=rows(g);return {setups,interfaces:count(crossing),total:{...count(v.rows),devices:g.devices.length,issues:v.issueDetails.length,unallocated:basket.reduce((n,r)=>n+r.qty-used(g,r.id),0)}};
 }
 return {setSchedule,scheduleReview,allocationPlan,allocateBatch,review,compareShifts,active,shifts,rows,used,validateCart,validateProject,add,reconcile,allocate,newShift,switchShift,removeShift,summary,sourceSummary,sources,proposals,profileAvailability};
})(typeof SetBuilderCatalog!=="undefined"?SetBuilderCatalog:require('./catalog.js'),typeof SetBuilderWorkbench!=="undefined"?SetBuilderWorkbench:require('./workbench.js'),typeof SetBuilderAssemblies!=="undefined"?SetBuilderAssemblies:require('./assemblies.js'),typeof SetBuilderPlanning!=="undefined"?SetBuilderPlanning:require('./planning.js'));
if(typeof module!=="undefined")module.exports=SetBuilderRental;
