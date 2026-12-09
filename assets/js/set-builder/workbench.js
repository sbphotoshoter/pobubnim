/* SET BUILDER alpha: generic manual device graph. No approval of electrical or rigging safety. */
const SetBuilderWorkbench=(function createWorkbench(C,R){
 const domains=["video","audio","power","data","control","mechanical","radio"];
 const clone=x=>JSON.parse(JSON.stringify(x));
 const str=(x,n=250)=>typeof x==="string"&&x.length<=n;
 const num=x=>x===null||(typeof x==="number"&&Number.isFinite(x)&&x>=0);
 const validId=x=>typeof x==="string"&&/^[a-zA-Z0-9-]{1,100}$/.test(x);
 const blank=()=>({version:1,devices:[],links:[],hours:8,usable:80,reserve:20});
 const known={
  "blackmagic-atem-mini-pro":{source:"https://www.blackmagicdesign.com/products/atemmini/techspecs",ports:[...Array.from({length:4},(_,i)=>({id:"hdmi-in-"+(i+1),dir:"in",connector:"HDMI A",protocol:"HDMI",domain:"video"})),{id:"hdmi-out",dir:"out",connector:"HDMI A",protocol:"HDMI",domain:"video"}]},
  "smallhd-ultra-5":{source:"https://smallhd.com/products/ultra-5",ports:[{id:"hdmi-in",dir:"in",connector:"HDMI A",protocol:"HDMI",domain:"video"},{id:"hdmi-out",dir:"out",connector:"HDMI A",protocol:"HDMI",domain:"video"},{id:"sdi-in",dir:"in",connector:"BNC",protocol:"SDI",domain:"video"}]},
  "zoom-f3":{source:"https://zoomcorp.com/manuals/f3-en/",ports:[{id:"xlr-in-1",dir:"in",connector:"XLR3",protocol:"analog audio",domain:"audio"},{id:"xlr-in-2",dir:"in",connector:"XLR3",protocol:"analog audio",domain:"audio"}]},
  "rode-ntg5":{source:"https://rode.com/en-gb/products/ntg5",ports:[{id:"xlr-out",dir:"out",connector:"XLR3",protocol:"analog audio",domain:"audio"}]}
 };
 const video=(id,dir,connector="HDMI A",formats=[])=>({id,dir,connector,protocol:connector==="BNC"?"SDI":"HDMI",domain:"video",formats});
 const power=(id,dir,connector,minV=null,maxV=null)=>({id,dir,connector,protocol:"DC",domain:"power",minV,maxV});
 const other=(id,dir,connector,protocol,domain)=>({id,dir,connector,protocol,domain});
 const pyFormats=["720p50","720p60","1080p24","1080p25","1080p30","1080p50","1080p60","2160p24","2160p25","2160p30"];
 const sonyPorts=[video("hdmi-out","out"),other("mic-in","in","3.5 mm TRS","analog audio","audio"),other("headphones","out","3.5 mm TRS","analog audio","audio"),other("usb-c","out","USB-C","USB","data")];
 const extra={
 "sony-fx3":{source:"https://www.sony.com/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",ports:sonyPorts},
 "sony-fx30":{source:"https://www.sony.com/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",ports:sonyPorts},
 "hollyland-pyro-h-tx":{source:"https://www.hollyland.com/product/pyro-h",watts:7,ports:[video("hdmi-in","in","HDMI A",pyFormats),video("hdmi-loop","out","HDMI A",pyFormats),other("rf-out","out","Pyro H RF","Pyro H RF","radio"),power("dc-in","in","DC 2.0mm core",6,16),power("npf","in","NP-F",6.8,8.4),power("usb-power","in","USB-C",5,5)]},
 "hollyland-pyro-h-rx":{source:"https://www.hollyland.com/product/pyro-h",watts:4,ports:[video("hdmi-out","out","HDMI A",pyFormats),other("rf-in","in","Pyro H RF","Pyro H RF","radio"),power("dc-in","in","DC 2.0mm core",6,16),power("npf","in","NP-F",6.8,8.4),power("usb-power","in","USB-C",5,5)]},
 "aputure-storm-400x":{source:"https://help.aputure.com/en/storm-400x/technical-specifications-and-photometrics",watts:500,ports:[other("ac-in","in","AC connector уточнить","AC","power"),other("modifier","out","ProLock Bowens","Bowens","mechanical")]},
 "lightdome3":{source:"https://aputure.com/EN-US/products/light-dome-iii",ports:[other("mount","in","Bowens","Bowens","mechanical")]},
 "zoom-f8n-pro":{source:"https://zoomcorp.com/manuals/f8n_pro-en/",ports:[...Array.from({length:8},(_,i)=>other("input-"+(i+1),"in","XLR/TRS combo","analog audio","audio")),power("ext-dc","in","EXT DC (тип уточнить)",9,18)]}
 };
 Object.assign(known,extra);
 const matrix=[
 ["blackmagic-atem-mini-pro-iso",4,1,"HDMI A","https://www.blackmagicdesign.com/products/atemmini/techspecs"],
 ["blackmagic-atem-mini-extreme",8,2,"HDMI A","https://www.blackmagicdesign.com/products/atemmini/techspecs"],
 ["blackmagic-atem-mini-extreme-iso",8,2,"HDMI A","https://www.blackmagicdesign.com/products/atemmini/techspecs"],
 ["blackmagic-atem-mini-extreme-iso-g2",8,3,"HDMI A","https://www.blackmagicdesign.com/products/atemmini/techspecs"],
 ["blackmagic-atem-sdi",4,2,"BNC","https://www.blackmagicdesign.com/uk/products/atemsdi/techspecs"],
 ["blackmagic-atem-sdi-pro-iso",4,2,"BNC","https://www.blackmagicdesign.com/uk/products/atemsdi/techspecs"],
 ["blackmagic-atem-sdi-extreme-iso",8,4,"BNC","https://www.blackmagicdesign.com/uk/products/atemsdi/techspecs"],
 ...[10,20,40,80].map(n=>["blackmagic-videohub-"+n+"x"+n+"-12g",n,n,"BNC","https://www.blackmagicdesign.com/uk/products/blackmagicvideohub/techspecs"])
 ];
 for(const [id,ni,no,c,source] of matrix)known[id]={source,ports:[...Array.from({length:ni},(_,i)=>video("video-in-"+(i+1),"in",c)),...Array.from({length:no},(_,i)=>video("video-out-"+(i+1),"out",c))]};
 for(const speed of ["3g","12g"]){
  const source="https://www.blackmagicdesign.com/uk/products/microconverters/techspecs";
  for(const [type,ports] of [["sdi-to-hdmi",[video("sdi-in","in","BNC"),video("hdmi-out","out")]],["hdmi-to-sdi",[video("hdmi-in","in"),video("sdi-out-1","out","BNC"),video("sdi-out-2","out","BNC")]],["bidirectional-sdi-hdmi",[video("sdi-in","in","BNC"),video("sdi-out","out","BNC"),video("hdmi-in","in"),video("hdmi-out","out")]]])known["blackmagic-micro-converter-"+type+"-"+speed]={source,ports};
 }
 known["nikon-z8"]={source:"https://www.nikonusa.com/p/z-8/1695/overview",ports:[video("hdmi-out","out"),power("battery","in","EN-EL15c"),other("lens","out","Z","Z","mechanical")]};
 known["nikon-z9"]={source:"https://www.nikonusa.com/p/z-9/1669/overview",ports:[video("hdmi-out","out"),power("battery","in","EN-EL18d"),other("lens","out","Z","Z","mechanical")]};

 // Extend the earlier verified subset without inventing current limits or pinout.
 const supplemental={
 "bmpcc6k-original":[power("dc-in","in","2-pin locking DC",10.8,20),power("battery","in","LP-E6"),other("usb-c","out","USB-C","USB","data"),other("lens","out","EF","EF","mechanical"),other("mini-xlr","in","Mini XLR","analog audio","audio"),other("mic-in","in","3.5 mm TRS","analog audio","audio"),other("headphones","out","3.5 mm TRS","analog audio","audio")],
 "bmpcc6kg2":[video("hdmi-out","out","HDMI A",["1080p25","1080p50","1080p60"]),power("battery","in","NP-F570"),other("lens","out","EF","EF","mechanical"),other("usb-c","out","USB-C","USB","data")],
 "bmpcc6kpro":[video("hdmi-out","out","HDMI A",["1080p25","1080p50","1080p60"]),power("battery","in","NP-F570"),other("lens","out","EF","EF","mechanical")],
 "nikon-z6iii":[video("hdmi-out","out"),power("battery","in","EN-EL15c"),other("lens","out","Z","Z","mechanical")],
 "sony-a6700":[video("hdmi-out","out","HDMI D"),power("battery","in","NP-FZ100"),other("lens","out","E","E","mechanical")],
 "atomos-ninja":[power("battery","in","NP-F"),power("dc-adapter","in","Battery Eliminator",6.2,16.8)],
 "mars400s-ii-tx":[power("dc-in","in","DC (тип уточнить)",6,16),power("battery","in","NP-F"),power("usb-power","in","USB-C",5,5)],
 "mars400s-ii-rx":[power("dc-in","in","DC (тип уточнить)",6,16),power("battery","in","NP-F"),power("usb-power","in","USB-C",5,5)],
 "sony-npfz100":[power("battery-out","out","NP-FZ100")],
 "nikon-en-el15c":[power("battery-out","out","EN-EL15c")],
 "sony-npf570":[power("battery-out","out","NP-F570")],
 "sigma-1835-ef":[other("mount","in","EF","EF","mechanical")],
 "nikon-2470-z":[other("mount","in","Z","Z","mechanical")],
 "sony-1655g":[other("mount","in","E","E","mechanical")],
 "sony-fe-24-70mm-f2-8-gm-ii":[other("mount","in","E","E","mechanical")],
 "aputure600dpro":[other("modifier","out","Bowens","Bowens","mechanical")],
 "aputure600d":[other("modifier","out","Bowens","Bowens","mechanical")],
 "smallrig-vb99se-4608":[power("d-tap","out","D-Tap"),power("bp","out","BP"),power("usb-c","out","USB-C"),power("dc-8v","out","DC 8V"),power("dc-12v","out","DC 12V")],
 "sony-fx3":[power("battery","in","NP-FZ100"),other("lens","out","E","E","mechanical")],
 "sony-fx30":[power("battery","in","NP-FZ100"),other("lens","out","E","E","mechanical")]
 };
 function fromCatalog(model,id){
  const m=C.get(model);if(!m)throw Error("Модель отсутствует");
  const r=R.ports[model],k=known[model];
  const base=r?r.ports.map(p=>({...p,connector:p.connector==="BNC SDI"?"BNC":p.connector,domain:p.connector==="Mars II RF"?"radio":"video",protocol:p.connector==="Mars II RF"?"Mars II RF":p.connector.includes("HDMI")?"HDMI":"SDI"})):k?.ports||[];
  const ports=(m.ports?.length?m.ports:[...base,...(supplemental[model]||[])]).map(p=>({minV:null,maxV:null,maxA:null,polarity:"",...p,formats:p.formats||[],source:p.source||r?.source||k?.source||m.source,evidence:"partial"}));
  // Exact HDMI tables from the manufacturer; preserve stable port IDs and legacy graph snapshots.
  if(["mars400s-ii-tx","mars400s-ii-rx"].includes(model)){
   const tx=model.endsWith("-tx"),p=ports.find(x=>x.id===(tx?"hdmi-in":"hdmi-out"));
   if(p){p.formats=[...(m.spec[tx?"videoInputFormats":"videoOutputFormats"]||[])];p.formatsComplete=true;p.source=m.source;p.sourceKind="manufacturer";p.checked="2026-12-09";}
  }
  // Original Pocket 6K manufacturer's archived specifications, not its 6K recording mode.
  if(model==="bmpcc6k-original"){const p=ports.find(x=>x.id==="hdmi-out");if(p){p.formats=["1080p23.98","1080p24","1080p25","1080p29.97","1080p30","1080p50","1080p59.94","1080p60"];p.formatsComplete=true;p.source="https://www.ttimedical.com/wp-content/uploads/2019/11/blackmagic-pocket-cinema-camera-6k-techspecs.pdf";}}

  return {id,model,name:m.name,category:m.type,ports,watts:r?.watts??k?.watts??(m.fieldSources?.wattsMax?m.spec.wattsMax:null)??(m.fieldSources?.wattsTypicalUpper?m.spec.wattsTypicalUpper:null),capacity:m.spec.capacityWh??null,maxWatts:m.fieldSources?.maxWatts?m.spec.maxWatts:null,notes:m.ports?.length?m.notes:"",source:r?.source||k?.source||m.source,group:"1"};
 }
 function custom(id,name,category="custom"){return {id,model:"",name,category,ports:[],watts:null,capacity:null,maxWatts:null,notes:"",source:"",group:"1"}}
 function validate(g){
  if(!g||g.version!==1||!Array.isArray(g.devices)||g.devices.length>300||!Array.isArray(g.links)||g.links.length>600||![g.hours,g.usable,g.reserve].every(x=>typeof x==="number"&&Number.isFinite(x)&&x>=0)||g.usable<=0||g.usable>100||g.reserve>1000)throw Error("Неверная схема");
  const ds=new Map();
  for(const d of g.devices){
   if(!d||!validId(d.id)||ds.has(d.id)||!str(d.name)||!d.name.trim()||!str(d.model,100)||!str(d.category,100)||!str(d.notes,4000)||!str(d.source,1500)||!str(d.group,100)||![d.watts,d.capacity,d.maxWatts].every(num)||!Array.isArray(d.ports)||d.ports.length>200)throw Error("Некорректный прибор");
   const ps=new Set();
   for(const p of d.ports){if(!p||!validId(p.id)||ps.has(p.id)||!domains.includes(p.domain)||!["in","out"].includes(p.dir)||!str(p.connector,100)||!str(p.protocol,100)||!str(p.source,1500)||!["partial","user"].includes(p.evidence)||!str(p.polarity,100)||![p.minV,p.maxV,p.maxA].every(num)||(p.requiredA!==undefined&&!num(p.requiredA))||p.minV!==null&&p.maxV!==null&&p.minV>p.maxV||!Array.isArray(p.formats)||p.formats.length>50||p.formats.some(x=>!str(x,100)))throw Error("Некорректный порт");ps.add(p.id)}
   ds.set(d.id,d)
  }
  const ids=new Set();
  for(const l of g.links){if(!l||!validId(l.id)||ids.has(l.id)||!ds.has(l.from)||!ds.has(l.to)||l.from===l.to||!ds.get(l.from).ports.some(p=>p.id===l.out)||!ds.get(l.to).ports.some(p=>p.id===l.in)||!str(l.cable,250)||!str(l.format,100)||!str(l.endA,100)||!str(l.endB,100)||!str(l.cableProtocol,100)||!num(l.cableA)||(l.cableModel!==undefined&&!str(l.cableModel,100)))throw Error("Некорректное соединение");ids.add(l.id)}
  return g;
 }
 function port(id,dir,domain,connector,protocol){return {id,dir,domain,connector,protocol,formats:[],source:"",evidence:"user",minV:null,maxV:null,maxA:null,polarity:""}}
 function link(id,from,out,to,input){return {id,from,out,to,in:input,cable:"",format:"",endA:"",endB:"",cableProtocol:"",cableA:null}}
 function removeDevice(g,id){g.devices=g.devices.filter(d=>d.id!==id);g.links=g.links.filter(l=>l.from!==id&&l.to!==id)}
 function removePort(g,d,id){const dev=g.devices.find(x=>x.id===d);dev.ports=dev.ports.filter(p=>p.id!==id);g.links=g.links.filter(l=>!(l.from===d&&l.out===id||l.to===d&&l.in===id))}
 function check(g){
  validate(g);const ds=new Map(g.devices.map(d=>[d.id,d])),used=new Map(),issues=[],issueDetails=[],rows=[];
  function report(d,message){const text=d.name+": "+message;issues.push(text);issueDetails.push({device:d.id,text})}
  const key=(d,p)=>d+":"+p;
  for(const l of g.links)for(const k of [key(l.from,l.out),key(l.to,l.in)])used.set(k,(used.get(k)||0)+1);
  for(const l of g.links){
   const a=ds.get(l.from).ports.find(p=>p.id===l.out),b=ds.get(l.to).ports.find(p=>p.id===l.in);
   let conflicts=[],unknown=[],notes=[];
   if(used.get(key(l.from,l.out))>1||used.get(key(l.to,l.in))>1)conflicts.push("Физический порт занят несколько раз");
   if(a.dir!=="out"||b.dir!=="in"||a.domain!==b.domain)conflicts.push("Направление или домен несовместимы");
   if(!a.protocol||!b.protocol)unknown.push("Не указан протокол");
   else if(!C.standards.protocolSame(a.protocol,b.protocol,a.domain))conflicts.push("Разные протоколы: нужен активный преобразователь");
   else if(a.domain!=="mechanical"&&C.standards.equal("protocol",a.protocol,b.protocol)===false)unknown.push("Общее семейство протокола, но разные версии; сверить режим и полосу");
   if(!a.connector||!b.connector)unknown.push("Не указаны разъёмы");
   if(!["radio","mechanical"].includes(a.domain)){
    if(!l.cable||!l.endA||!l.endB||!l.cableProtocol)unknown.push("Не подтверждены кабель, оба конца и протокол");
    else {if(!C.standards.same("connector",l.endA,a.connector)||!C.standards.same("connector",l.endB,b.connector))conflicts.push("Концы кабеля не совпадают с разъёмами");if(!C.standards.protocolSame(l.cableProtocol,a.protocol,a.domain)||!C.standards.protocolSame(l.cableProtocol,b.protocol,b.domain))conflicts.push("Протокол кабеля не совпадает")}
   }
   if(l.cableModel){const m=C.get(l.cableModel);if(!m||!C.cablesFor(a,b).some(x=>x.id===m.id)||l.cable!==m.name)unknown.push("Выбранный кабель не совпадает с текущей записью каталога; перепроверить модель");}
   if(a.domain==="video"){
    if(!l.format)unknown.push("Не выбран формат сигнала");
    else if([a,b].some(p=>p.formatsComplete===true&&!p.formats.includes(l.format)))conflicts.push("Выбранный формат не поддерживается портом с полной таблицей форматов");
    else if(!a.formats.length||!b.formats.length)unknown.push("Не подтверждён формат сигнала обоих портов");
    else {
     const excluded=[a,b].filter(p=>!p.formats.includes(l.format));
     if(excluded.length)unknown.push("Формат не входит в подтверждённое подмножество; сверить полную таблицу");
    }
   }
   if(a.domain==="power"){
    // Each known constraint can independently disqualify an edge; incomplete evidence never certifies it.
    const finite=Number.isFinite;
    if(![a.minV,a.maxV,b.minV,b.maxV].every(finite))unknown.push("Не полностью указан диапазон напряжения");
    if((finite(a.minV)&&finite(b.minV)&&a.minV<b.minV)||(finite(a.maxV)&&finite(b.maxV)&&a.maxV>b.maxV))conflicts.push("Диапазон выхода выходит за допустимый вход");
    if(!finite(b.requiredA))unknown.push("Не указан требуемый ток потребителя; допустимый ток входа не равен потреблению");
    if(!finite(a.maxA))unknown.push("Не указан допустимый ток выхода");
    if(!finite(l.cableA))unknown.push("Не указан допустимый ток кабеля");
    if(finite(b.requiredA)){
     if(finite(a.maxA)&&a.maxA<b.requiredA)conflicts.push("Недостаточный допустимый ток выхода");
     if(finite(l.cableA)&&l.cableA<b.requiredA)conflicts.push("Недостаточный допустимый ток кабеля");
     if(finite(b.maxA)&&b.maxA<b.requiredA)conflicts.push("Требуемый ток превышает заявленный допустимый ток входа");
    }
    if(!a.polarity||!b.polarity)unknown.push("Не указана полярность обоих портов");
    else if(a.polarity.trim().toLowerCase()!==b.polarity.trim().toLowerCase())conflicts.push("Полярность не совпадает");
    unknown.push("Проверить распиновку, пусковые токи и разрешённые производителем кабели");
   }
   if(a.domain==="mechanical"){
    if(a.connector&&b.connector&&!C.standards.portSame(a,b))conflicts.push("Группы физических креплений не совпадают");
    const from=ds.get(l.from),to=ds.get(l.to);
    const cm=C.get(from.model),lm=C.get(to.model);
    let cam=cm?.type==="camera"?cm:null,lens=lm?.type==="lens"?lm:null;
    if(!cam&&cm?.type==="lensAdapter"&&lens){const inLink=g.links.find(x=>x.to===from.id&&x.in==="camera-side");const parent=inLink&&ds.get(inLink.from);const m=parent&&C.get(parent.model);if(m?.type==="camera")cam=m}
    if(cam&&lens){const cov=C.standards.coverage(cam,lens);if(cov.status==="conflict")conflicts.push(cov.text);else if(cov.status==="unknown")unknown.push(cov.text);else notes.push(cov.text);}
    unknown.push("Нагрузку, устойчивость, глубину заднего элемента и крепёж должен проверить специалист");
   }
   if(a.domain==="audio")unknown.push("Проверить уровень, балансировку и фантомное питание");
   if(a.evidence==="user"||b.evidence==="user")notes.push("Пользовательские данные, не проверены производителем");
   const status=conflicts.length?"conflict":unknown.length?"unknown":"partial";
   rows.push({...l,domain:a.domain,status,reasons:[...conflicts,...unknown,...notes].concat(status==="partial"?["Предварительно совпадает; проверить по паспорту и на стенде"]:[])});
  }
  for(const d of g.devices){
   if(!d.ports.length&&!["media","filter","modifier","grip","stand","tripod","mattebox","cable"].includes(d.category))report(d,"паспорт портов отсутствует");
   const model=C.get(d.model);if(model&&C.classify&&["family","kit-variant","variant-sensitive"].includes(C.classify(model).kind))report(d,"Уточнить точную ревизию/комплектацию: запись не гарантирует единичный физический прибор");
   if(d.watts!==null&&d.watts>0&&!g.links.some(l=>l.to===d.id&&d.ports.find(p=>p.id===l.in)?.domain==="power"))report(d,"источник питания не назначен или штатная батарея не описана");
   if(d.category==="lamp"||d.category==="stand"||d.category==="grip")report(d,"механическая устойчивость и нагрузки не сертифицированы");
  }
  const energy=[];
  for(const d of g.devices.filter(x=>x.capacity!==null||x.maxWatts!==null)){
   const targets=g.links.filter(l=>l.from===d.id&&d.ports.find(p=>p.id===l.out)?.domain==="power").map(l=>ds.get(l.to));
   const unique=[...new Map(targets.map(x=>[x.id,x])).values()];
   const total=unique.length&&unique.every(x=>x.watts!==null)?unique.reduce((v,x)=>v+x.watts,0):null;
   const overload=total!==null&&d.maxWatts!==null&&total>d.maxWatts;
   if(overload)report(d,"превышена суммарная заявленная мощность");
   if(unique.length&&d.maxWatts===null)report(d,"суммарный лимит выходов неизвестен");
   const calc=total>0&&d.capacity>0?R.energy([total],d.capacity,g.usable/100,g.hours,g.reserve/100):null;
   energy.push({id:d.id,name:d.name,targets:unique.map(x=>x.name),total,overload,runtime:calc?.runtime??null,count:calc?.count??null});
  }
  const bom=new Map();for(const d of g.devices)bom.set(d.name,(bom.get(d.name)||0)+1);for(const l of g.links){const row=rows.find(x=>x.id===l.id);if(!["radio","mechanical"].includes(row.domain)){const name=l.cable||"Кабель: уточнить";bom.set(name,(bom.get(name)||0)+1)}}
  return {rows,issues,issueDetails,energy,bom:[...bom].map(([name,qty])=>({name,qty}))};
 }
 function suggest(g,from,to){
  const a=g.devices.find(d=>d.id===from),b=g.devices.find(d=>d.id===to);if(!a||!b||from===to)return [];
  const busy=new Set(g.links.flatMap(l=>[l.from+":"+l.out,l.to+":"+l.in]));
  return a.ports.filter(p=>p.dir==="out"&&!busy.has(from+":"+p.id)).flatMap(p=>b.ports.filter(q=>q.dir==="in"&&q.domain===p.domain&&p.protocol&&C.standards.protocolSame(p.protocol,q.protocol,p.domain)&&(p.domain!=="mechanical"||C.standards.portSame(p,q))&&!busy.has(to+":"+q.id)).map(q=>({out:p.id,in:q.id,domain:p.domain,connectorA:p.connector,connectorB:q.connector,protocol:p.protocol,formats:p.formats.filter(f=>q.formats.includes(f))})));
 }
 // Backward trace of each connected video/RF output through documented, directed internal paths.
 // Only exact model + unchanged port identity qualify; no routing inferred from common connectors.
 const transitRules={
  "atomos-ninja":{source:"https://www.atomos.com/tech-specs/ninja/",out:{"hdmi-out":["hdmi-in"]},note:"Проверить live/standby или playback, UHD→HD downscale и LUT на выходе."},
  "mars400s-ii-tx":{source:"https://www.hollyland.com/product/mars-400s-pro-ii",out:{"rf-out":["hdmi-in","sdi-in"]},note:"Проверить выбранный вход, режим радиопередачи и сопряжение."},
  "mars400s-ii-rx":{source:"https://www.hollyland.com/product/mars-400s-pro-ii",out:{"hdmi-out":["rf-in"],"sdi-out":["rf-in"]},note:"Проверить выходной формат, преобразование частоты, сопряжение и радиоканал."}
 };
 function signalPaths(g,checked){
  const v=checked||check(g),ds=new Map(g.devices.map(d=>[d.id,d])),rows=v.rows.filter(l=>["video","radio"].includes(l.domain)),incoming=new Map();
  for(const l of rows){if(!incoming.has(l.to))incoming.set(l.to,[]);incoming.get(l.to).push(l)}
  const rank={partial:0,unknown:1,conflict:2},merge=(a,b)=>rank[a]>=rank[b]?a:b;
  function trace(l,seen){
   const dev=ds.get(l.from),here={edges:[l.id],devices:[l.from,l.to],status:l.status,reasons:l.status==="partial"?[]:[...l.reasons],sources:[],format:l.domain==="video"?l.format:""};
   const add=(status,reason)=>{here.status=merge(here.status,status);here.reasons.push(reason)};
   if(seen.has(l.id)){add("unknown","Обнаружен цикл; источник live-сигнала не установлен");return here}
   if(dev.category==="camera"&&l.domain==="video"){if(!l.format)add("unknown","Не выбран формат видеовыхода камеры");return here}
   const rule=transitRules[dev.model],ids=rule?.out[l.out];
   if(!ids){add("unknown","Внутренний маршрут или самостоятельный источник не подтверждён: "+dev.name);return here}
   here.sources.push(rule.source);
   const expected=fromCatalog(dev.model,"reference").ports;
   const matches=id=>{const x=dev.ports.find(p=>p.id===id),ref=expected.find(p=>p.id===id);return x&&ref&&x.evidence!=="user"&&x.dir===ref.dir&&x.domain===ref.domain&&x.connector===ref.connector&&x.protocol===ref.protocol};
   if(!matches(l.out)){add("unknown","Выход изменён пользователем; паспорт маршрута не применён");return here}
   const inputs=(incoming.get(dev.id)||[]).filter(x=>ids.includes(x.in)&&matches(x.in));
   if(inputs.length!==1){add("unknown",inputs.length?"Несколько возможных входов: выберите фактический источник "+dev.name:"Нет подтверждённого входного сигнала для "+dev.name);return here}
   const upstream=trace(inputs[0],new Set([...seen,l.id]));
   here.edges=[...upstream.edges,l.id];here.devices=[...upstream.devices,l.to];here.status=merge(here.status,upstream.status);here.reasons=[...upstream.reasons,...here.reasons];here.sources=[...new Set([...upstream.sources,...here.sources])];
   if(l.domain==="video"&&upstream.format&&l.format&&upstream.format!==l.format)add("unknown","Формат меняется внутри "+dev.name+": "+upstream.format+" → "+l.format+". Нужен подтверждённый режим преобразования.");
   if(l.domain==="radio")here.format=upstream.format;
   add("unknown",rule.note);
   return here;
  }
  // Report per output from transit devices, including disconnected inputs; cap rendered reasons separately.
  return rows.filter(l=>ds.get(l.from)?.category!=="camera").map(l=>{const q=trace(l,new Set());return {...q,id:l.id,reasons:[...new Set(q.reasons)]}});
 }
 return {blank,validate,fromCatalog,custom,port,link,removeDevice,removePort,check,suggest,signalPaths,domains};
})(typeof SetBuilderCatalog!=="undefined"?SetBuilderCatalog:require('./catalog.js'),typeof SetBuilderRouting!=="undefined"?SetBuilderRouting:require('./routing.js'));
if(typeof module!=="undefined")module.exports=SetBuilderWorkbench;
