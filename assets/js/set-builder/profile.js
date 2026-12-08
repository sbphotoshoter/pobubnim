/* SET BUILDER — independent, local profile and reusable asset library. */
const SetBuilderProfile = (function createProfile(E){
  const copy=x=>JSON.parse(JSON.stringify(x));
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const txt=(x,n=2000)=>typeof x==="string"&&x.length<=n;
  const num=x=>typeof x==="number"&&Number.isFinite(x)&&x>=0;
  const uid=x=>txt(x,128)&&x.length>0;
  const blank=()=>({version:1,name:"",gear:[],presets:[],projects:[]});
  function validate(p){
    if(!p||p.version!==1||!txt(p.name,200)||!Array.isArray(p.gear)||p.gear.length>1000||!Array.isArray(p.presets)||p.presets.length>200||!Array.isArray(p.projects)||p.projects.length>100)throw Error("Неверный формат профиля");
    const ids=new Set();
    function unique(x){if(!x||!uid(x.id)||ids.has(x.id))throw Error("Повтор или неверный ID");ids.add(x.id)}
    for(const g of p.gear){unique(g);if(!own(E.catalog,g.type)||!txt(g.model,300)||!g.model.trim()||!["own","rental","other"].includes(g.source)||!num(g.qty)||!Number.isInteger(g.qty)||!txt(g.vendor,300)||!txt(g.notes)||!(g.rate===null||num(g.rate)))throw Error("Некорректная техника");}
    for(const s of p.presets){unique(s);if(!txt(s.title,300)||!s.title.trim()||!Array.isArray(s.setups)||!s.setups.length||s.setups.length>100)throw Error("Некорректный пресет");E.validate({...E.blank(),setups:s.setups});}
    for(const s of p.projects){unique(s);if(!txt(s.title,300)||!txt(s.savedAt,100))throw Error("Некорректный проект");E.validate(s.project);}
    return p;
  }
  function candidates(p,type){return p.gear.filter(g=>g.type===type).sort((a,b)=>(a.source==="own"?0:1)-(b.source==="own"?0:1)||a.model.localeCompare(b.model));}
  function savePreset(p,id,title,setups){const next=copy(p);next.presets.push({id,title,setups:copy(setups)});return validate(next)}
  function instantiate(p,presetId,newId){const s=p.presets.find(x=>x.id===presetId);if(!s)throw Error("Пресет не найден");return s.setups.map(x=>({...copy(x),id:newId()}))}
  function saveProject(p,id,project,date){const next=copy(p);const row={id,title:project.title,savedAt:date,project:copy(project)};const at=next.projects.findIndex(x=>x.id===id);if(at<0)next.projects.push(row);else next.projects[at]=row;return validate(next)}
  function snapshot(g){return {gearId:g.id,type:g.type,model:g.model,source:g.source,vendor:g.vendor,rate:g.rate}}
  function allocation(profile,project){
    const byId=new Map(), issues=[];
    for(const s of project.setups){
      for(const n of E.expand(s).nodes){
        const a=s.assignments?.[n.id];if(!a)continue;
        if(a.type!==n.type){issues.push("Несовпадение категории: "+s.title+" / "+n.label);continue}
        const g=profile.gear.find(x=>x.id===a.gearId);
        if(!g||g.type!==a.type||g.model!==a.model||g.source!==a.source){issues.push("Уточнить позицию профиля: "+a.model+" / "+s.title);continue}
        let row=byId.get(g.id);if(!row){row={id:g.id,model:g.model,source:g.source,qty:g.qty,vendor:g.vendor,shifts:new Map()};byId.set(g.id,row)}
        const shift=String(s.shift||"1");row.shifts.set(shift,(row.shifts.get(shift)||0)+1);
      }
    }
    const rows=Array.from(byId.values(),r=>({id:r.id,model:r.model,source:r.source,qty:r.qty,vendor:r.vendor,peak:Math.max(...r.shifts.values()),unitDays:Array.from(r.shifts.values()).reduce((a,b)=>a+b,0)}));
    for(const r of rows){if(r.source==="own"&&r.peak>r.qty)issues.push("Не хватает своей техники: "+r.model+" × "+(r.peak-r.qty));if(r.source==="rental")issues.push("Подтвердить наличие и бронирование: "+r.model+" × "+r.peak)}
    return {rows,issues};
  }
  return {blank,validate,candidates,savePreset,instantiate,saveProject,copy,snapshot,allocation};
})(typeof SetBuilder!=="undefined"?SetBuilder:require('./engine.js'));
if(typeof module!=="undefined") module.exports=SetBuilderProfile;
