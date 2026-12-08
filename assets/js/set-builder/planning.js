/* Independent spatial light plan and portable engineering assembly snapshots. */
const SetBuilderPlanning=(function createPlanning(W,A){
 const copy=x=>JSON.parse(JSON.stringify(x));
 const finite=(x,min,max)=>typeof x==="number"&&Number.isFinite(x)&&x>=min&&x<=max;
 const key=x=>typeof x==="string"&&/^[a-zA-Z0-9-]{1,100}$/.test(x)&&!["constructor","prototype"].includes(x);
 function layout(g,assembly){return g.layouts?.find(x=>x.assembly===assembly)||{assembly,width:6,depth:5,items:[],markers:[]}}
 function validate(g){
 W.validate(g);A.validate(g);
 if(g.layouts===undefined)return g;
 if(!Array.isArray(g.layouts)||g.layouts.length>100)throw Error("Некорректные планы");
 const seen=new Set();
 for(const q of g.layouts){
  if(!q||seen.has(q.assembly)||!A.groups(g).some(a=>a.id===q.assembly&&a.cls==="light")||!finite(q.width,1,100)||!finite(q.depth,1,100)||!Array.isArray(q.items)||!Array.isArray(q.markers)||q.items.length>300||q.markers.length>100)throw Error("Некорректный план света");
  seen.add(q.assembly);const ids=new Set();
  for(const x of q.items){if(!x||ids.has(x.device)||!g.devices.some(d=>d.id===x.device&&d.category==="lamp"&&A.groupFor(g,d).id===q.assembly)||!finite(x.x,0,q.width)||!finite(x.y,0,q.depth)||!finite(x.angle,0,359)||!finite(x.height,0,30))throw Error("Некорректная позиция прибора");ids.add(x.device)}
  const mids=new Set();for(const x of q.markers){if(!x||!key(x.id)||mids.has(x.id)||!["subject","camera","object"].includes(x.kind)||typeof x.label!=="string"||x.label.length>100||!finite(x.x,0,q.width)||!finite(x.y,0,q.depth))throw Error("Некорректная метка");mids.add(x.id)}
 }
 return g;
 }
 function ensure(g,assembly){g.layouts??=[];let q=g.layouts.find(x=>x.assembly===assembly);if(!q){q=layout(g,assembly);g.layouts.push(q)}return q}
 function reconcile(g){for(const q of g.layouts||[])q.items=q.items.filter(x=>g.devices.some(d=>d.id===x.device&&d.category==="lamp"&&A.groupFor(g,d).id===q.assembly));return g}
 function snapshot(g,assembly){validate(g);const a=A.groups(g).find(x=>x.id===assembly);if(!a)throw Error("Сборка не найдена");const devices=g.devices.filter(d=>A.groupFor(g,d).id===assembly);if(!devices.length)throw Error("Сначала добавьте приборы");const ids=new Set(devices.map(d=>d.id));const links=g.links.filter(l=>ids.has(l.from)&&ids.has(l.to));const external=g.links.filter(l=>ids.has(l.from)!==ids.has(l.to)).length;const part={...W.blank(),assemblies:[copy(a)],devices:devices.map(d=>({...copy(d),assembly})),links:copy(links),layouts:copy((g.layouts||[]).filter(x=>x.assembly===assembly))};validate(part);return {graph:part,external}}
 function instantiate(target,part,newId,title){validate(part);if(part.assemblies?.length!==1||!part.devices.length)throw Error("Неверный шаблон сборки");A.migrate(target);const a=part.assemblies[0],assembly=newId(),ids=new Map(part.devices.map(d=>[d.id,newId()]));
 target.assemblies.push({...copy(a),id:assembly,name:title||a.name+" / копия"});
 target.devices.push(...part.devices.map(d=>({...copy(d),id:ids.get(d.id),assembly})));
 target.links.push(...part.links.map(l=>({...copy(l),id:newId(),from:ids.get(l.from),to:ids.get(l.to)})));
 target.layouts??=[];target.layouts.push(...(part.layouts||[]).map(q=>({...copy(q),assembly,items:q.items.map(x=>({...copy(x),device:ids.get(x.device)})),markers:q.markers.map(x=>({...copy(x),id:newId()}))})));validate(target);return assembly}
 function profileValidate(p){if(p.assemblyPresets===undefined)return p;if(!Array.isArray(p.assemblyPresets)||p.assemblyPresets.length>100)throw Error("Неверная библиотека сборок");const ids=new Set();for(const x of p.assemblyPresets){if(!x||!key(x.id)||ids.has(x.id)||typeof x.title!=="string"||!x.title.trim()||x.title.length>200||!Number.isInteger(x.external)||x.external<0)throw Error("Неверный шаблон");validate(x.graph);if(x.graph.assemblies?.length!==1||!x.graph.devices.length)throw Error("Неверный шаблон");ids.add(x.id)}return p}
 return {layout,ensure,reconcile,validate,snapshot,instantiate,profileValidate};
})(typeof SetBuilderWorkbench!=="undefined"?SetBuilderWorkbench:require('./workbench.js'),typeof SetBuilderAssemblies!=="undefined"?SetBuilderAssemblies:require('./assemblies.js'));
if(typeof module!=="undefined")module.exports=SetBuilderPlanning;
