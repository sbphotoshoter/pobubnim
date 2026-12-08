/* SET BUILDER: reference route planner, no hardware certification. */
const SetBuilderRouting=(function makeRouting(){
 const ports={
 "bmpcc6k-original":{name:"Pocket 6K (2019)",watts:25,source:"https://videolane.com/wp-content/uploads/2019/12/Blackmagic-Design-Pocket-Cinema-Camera-BMPCC-6k-User-Manual.pdf",ports:[{id:"hdmi-out",dir:"out",connector:"HDMI A",formats:["1080p25","1080p50","1080p60"]}],power:"LP-E6 или 2-pin locking DC, 10.8–20 V по руководству; 25 W в описанном тяжёлом режиме, без зарядки"},
 "atomos-ninja":{name:"Ninja 2023",watts:22,source:"https://www.atomos.com/tech-specs/ninja/",ports:[{id:"hdmi-in",dir:"in",connector:"HDMI A",formats:["1080p25","1080p50","1080p60"]},{id:"hdmi-out",dir:"out",connector:"HDMI A",formats:["1080p25","1080p50","1080p60"]}],loop:true,power:"NP-F либо Battery Eliminator + совместимый DC/PD-кабель; 6.2–16.8 V, 10–22 W"},
 "mars400s-ii-tx":{name:"Mars 400S Pro II TX",watts:11,source:"https://www.hollyland.com/product/mars-400s-pro-ii",ports:[{id:"hdmi-in",dir:"in",connector:"HDMI A",formats:["1080p25","1080p50","1080p60"]},{id:"sdi-in",dir:"in",connector:"BNC SDI",formats:["1080p25","1080p50","1080p60"]},{id:"rf-out",dir:"out",connector:"Mars II RF",formats:["1080p25","1080p50","1080p60"]}],power:"NP-F или DC 6–16 V, USB-C 5 V/2 A по производителю; потребление <11 W"},
 "mars400s-ii-rx":{name:"Mars 400S Pro II RX",watts:7,source:"https://www.hollyland.com/product/mars-400s-pro-ii",ports:[{id:"rf-in",dir:"in",connector:"Mars II RF",formats:["1080p25","1080p50","1080p60"]},{id:"hdmi-out",dir:"out",connector:"HDMI A",formats:["1080p25","1080p50","1080p60"]},{id:"sdi-out",dir:"out",connector:"BNC SDI",formats:["1080p25","1080p50","1080p60"]}],power:"NP-F или DC 6–16 V, USB-C 5 V/2 A; потребление <7 W"},
 "splitter":{name:"Активный HDMI 1×2 (модель не выбрана)",watts:null,ports:[{id:"in",dir:"in",connector:"HDMI A",formats:[]},{id:"out1",dir:"out",connector:"HDMI A",formats:[]},{id:"out2",dir:"out",connector:"HDMI A",formats:[]}]},
 "director":{name:"Режиссёрский монитор (модель не выбрана)",watts:null,ports:[]}
 };
 function validateLinks(devices,links,format){
   const used=new Set();
   return links.map(l=>{
     const a=devices[l.from],b=devices[l.to],ap=a?.ports.find(p=>p.id===l.out),bp=b?.ports.find(p=>p.id===l.in);
     const out=l.from+":"+l.out,inp=l.to+":"+l.in;let status="partial",reason="Тип и выбранный формат совпадают; проверить кабель, настройки и фактический сигнал";
     if(used.has(out)||used.has(inp)){status="conflict";reason="Физический порт уже занят"}
     else if(!ap||!bp){status="unknown";reason="Не подтверждён порт одного из устройств"}
     else if(ap.dir!=="out"||bp.dir!=="in"||ap.connector!==bp.connector){status="conflict";reason="Несовместимое направление или тип"}
     else if(!ap.formats.length||!bp.formats.length){status="unknown";reason="Не подтверждены поддерживаемые форматы"}
     else if(!ap.formats.includes(format)||!bp.formats.includes(format)){status="conflict";reason="Формат не входит в поддерживаемый набор модели"}
     used.add(out);used.add(inp);
     return {...l,status,reason};
   });
 }
 function build(mode="loop",format="1080p25"){
   if(!["loop","split","direct"].includes(mode))throw Error("Неизвестный маршрут");
   const devices={cam:ports["bmpcc6k-original"],tx:ports["mars400s-ii-tx"],rx:ports["mars400s-ii-rx"],director:ports.director};
   const links=[];const add=(from,out,to,input,cable)=>links.push({from,out,to,in:input,cable});
   const hdmi="HDMI Type A — Type A";
   if(mode==="loop"){devices.ninja=ports["atomos-ninja"];add("cam","hdmi-out","ninja","hdmi-in",hdmi);add("ninja","hdmi-out","tx","hdmi-in",hdmi);}
   else if(mode==="split"){devices.ninja=ports["atomos-ninja"];devices.split=ports.splitter;add("cam","hdmi-out","split","in",hdmi);add("split","out1","ninja","hdmi-in",hdmi);add("split","out2","tx","hdmi-in",hdmi);}
   else add("cam","hdmi-out","tx","hdmi-in",hdmi);
   add("tx","rf-out","rx","rf-in",null);add("rx","hdmi-out","director","hdmi-in","HDMI A — вход монитора уточнить");
   const checked=validateLinks(devices,links,format), cables={};
   for(const l of checked)if(l.cable)cables[l.cable]=(cables[l.cable]||0)+1;
   return {mode,format,devices,links:checked,cables,notes:mode==="loop"?["Ninja должен быть включён; в playback радиоканал получает воспроизведение, не live.","Проверить настройки LUT и чистый выход."]:mode==="split"?["Сплиттер и питание не выбраны: проверить EDID, формат, выходы и нагрузку.","Плейбек Ninja не попадает в TX без отдельной коммутации."]:["Накамерного Ninja в этой конфигурации нет."]};
 }
 function energy(loads,capacityWh,usable,hours,reserve=0){
   if(!Array.isArray(loads)||!loads.length||!loads.every(x=>typeof x==="number"&&Number.isFinite(x)&&x>0)||![capacityWh,usable,hours,reserve].every(Number.isFinite)||capacityWh<=0||usable<=0||usable>1||hours<0||reserve<0)return null;
   const watts=loads.reduce((a,b)=>a+b,0),wh=capacityWh*usable;
   return {watts,usableWh:wh,runtime:wh/watts,count:Math.ceil(watts*hours*(1+reserve)/wh)};
 }
 return {ports,validateLinks,build,energy};
})();
if(typeof module!=="undefined")module.exports=SetBuilderRouting;
