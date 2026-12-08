/* SET BUILDER alpha — original generic planning engine, no external dependencies. */
const SetBuilder = (function createEngine(){
  const catalog={lensAdapter:["Адаптер байонета","Камера"],switcher:["Видеомикшер","Трансляция"],router:["Видеомаршрутизатор","Трансляция"],converter:["Конвертер","Трансляция"],capture:["Устройство захвата","Трансляция"],encoder:["Энкодер","Трансляция"],control:["Панель управления","Трансляция"],intercom:["Интерком","Связь"],timecode:["Таймкод","Синхронизация"],grip:["Грип и крепления","Грип"],mattebox:["Компендиум","Камера"],gimbal:["Стабилизатор","Камера"],network:["Сетевое устройство","Трансляция"],computer:["Компьютер / DIT","Данные"],filter:["Оптический фильтр","Камера"],distribution:["Распределение питания","Питание"],cable:["Кабель","Кабели"],custom:["Другая техника","Прочее"],
    camera:["Камера","Камера"],lens:["Объектив","Камера"],media:["Карта памяти","Данные"],battery:["Штатный аккумулятор","Питание"],charger:["Зарядное устройство","Питание"],ssd:["Накопитель SSD","Данные"],usb:["Кабель записи USB-C","Кабели"],ssdMount:["Крепление SSD","Грип"],monitor:["Накамерный монитор","Видео"],monitorMount:["Крепление монитора","Грип"],monitorPower:["Питание монитора","Питание"],videoCable:["Видеокабель (тип уточнить)","Кабели"],tx:["Передатчик TX","Видео"],rx:["Приёмник RX","Видео"],txPower:["Питание TX","Питание"],rxPower:["Питание RX","Питание"],txMount:["Крепление TX","Грип"],director:["Режиссёрский монитор","Видео"],directorPower:["Питание реж. монитора","Питание"],directorStand:["Опора реж. монитора","Грип"],receiverMount:["Крепление RX","Грип"],playback:["Плейбек / рекордер","Видео"],playPower:["Питание плейбека","Питание"],playMedia:["Носитель плейбека","Данные"],focus:["Мотор фокуса","Камера"],hand:["Контроллер фокуса","Камера"],focusPower:["Питание мотора","Питание"],handPower:["Питание контроллера","Питание"],rods:["Штанги и база","Грип"],gearRing:["Зубчатый венец (если не встроен)","Грип"],extBattery:["Внешний аккумулятор","Питание"],extPlate:["Площадка питания","Питание"],dcCable:["Кабель питания камеры","Кабели"],extCharger:["Зарядка внешнего аккумулятора","Питание"],tripod:["Штатив / опора","Грип"],plate:["Совместимая быстросъёмная площадка","Грип"],lamp:["Световой прибор","Свет"],lightPower:["Штатное питание прибора","Питание"],stand:["Стойка под прибор","Грип"],modifier:["Модификатор света","Свет"],adapter:["Крепление модификатора (если требуется)","Грип"],sandbag:["Средство стабилизации стойки (по оценке)","Грип"],mic:["Микрофон","Звук"],recorder:["Рекордер / совместимый вход","Звук"],audioCable:["Кабель / канал аудио","Кабели"],audioPower:["Питание записи звука","Питание"],headphones:["Наушники","Звук"],audioMedia:["Носитель записи звука","Данные"],micMount:["Крепление микрофона","Грип"],wind:["Ветрозащита (по условиям)","Звук"]};
  const features={monitor:"Накамерный монитор",wireless:"Беспроводной видеоконтроль",playback:"Плейбек",focus:"Дистанционный фокус",external:"Внешнее питание камеры",ssd:"Запись на SSD",tripod:"Штатив",modifier:"Модификатор света",outdoor:"Улица / ветер"};
  const rules={
    lens:[["camera","mechanical","Байонет"],[]],
    ssd:[["camera","data","USB-C / запись"],["usb","ssdMount"]],
    monitor:[["camera","signal","Видео"],["monitorMount","monitorPower","videoCable"]],
    tx:[["camera","signal","Видео"],["txPower","txMount","videoCable","rx"]],
    rx:[["tx","signal","Радиоканал"],["rxPower","receiverMount","director"]],
    director:[["rx","signal","Видео"],["directorPower","directorStand","videoCable"]],
    playback:[["camera","signal","Отдельный путь видеосигнала"],["playPower","playMedia","videoCable"]],
    focus:[["lens","control","Механика фокуса"],["hand","focusPower","rods","gearRing"]],
    hand:[["focus","control","Управление"],["handPower"]],
    extPlate:[["extBattery","power","Выход питания"],["dcCable"]],
    tripod:[["camera","mechanical","Опора камеры"],["plate"]],
    lamp:[null,["lightPower","stand","sandbag"]],
    modifier:[["lamp","mechanical","Байонет / крепление"],["adapter"]],
    mic:[["recorder","signal","Аудиосигнал"],["audioCable","micMount"]],
    recorder:[null,["audioPower","headphones","audioMedia"]]
  };
  function blank(){return {version:1,title:"Новый проект",idea:"",problem:"",solution:"",setups:[],crew:[],scenes:[],rates:{},stock:{},routingLab:{},engineering:{version:1,devices:[],links:[],hours:8,usable:80,reserve:20}}}
  function setup(kind="camera",id="s1"){return {id,kind,title:kind==="camera"?"Камера":kind==="light"?"Свет":"Звук",shift:"1",hours:4,features:[],notes:"",assignments:{},models:{}}}
  function expand(s){
    if(!["camera","light","audio"].includes(s.kind))throw Error("unknown setup");
    const f=new Set(s.features), nodes=[],edges=[],seen=new Set();
    function link(from,to,domain,label){if(!edges.some(e=>e.from===from&&e.to===to&&e.label===label))edges.push({from,to,domain,label,status:"unknown"});}
    function add(id,reason,parent){
      if(!catalog[id])throw Error("unknown component "+id);
      // Cable instances must remain independent; shared generic resources are deduplicated inside a setup.
      const unique=id==="videoCable"?id+"-"+parent:id;
      if(seen.has(unique))return unique;seen.add(unique);
      nodes.push({id:unique,type:id,label:catalog[id][0],category:catalog[id][1],reason,conditional:["gearRing","adapter","wind","sandbag"].includes(id),status:"unknown"});
      const rule=rules[id];if(rule){const [edge,deps]=rule;
        if(edge){add(edge[0],"Опорное устройство для "+catalog[id][0],id);if(id==="mic")link(unique,edge[0],edge[1],edge[2]);else link(edge[0],unique,edge[1],edge[2]);}
        for(const dep of deps){const d=add(dep,"Необходим для "+catalog[id][0],id);if(/Power$/.test(dep)||dep==="lightPower"||dep==="dcCable")link(d,unique,"power","Питание: уточнить");}
      }
      return unique;
    }
    if(s.kind==="camera"){
      add("camera","Основное устройство");add("lens","Формирование изображения");
      if(f.has("ssd"))add("ssd","Выбран внешний носитель");else{add("media","Внутренняя запись");link("media","camera","data","Режим записи");}
      if(f.has("external")){add("extBattery","Выбрано внешнее питание");add("extPlate","Распределение питания");add("extCharger","Подготовка аккумуляторов");link("extPlate","camera","power","Совместимость напряжения и распиновки");}
      else{add("battery","Питание камеры");add("charger","Подготовка аккумуляторов");link("battery","camera","power","Штатное питание");}
      for(const [flag,id] of [["monitor","monitor"],["wireless","tx"],["playback","playback"],["focus","focus"],["tripod","tripod"]])if(f.has(flag))add(id,"Выбранная функция: "+features[flag]);
    }else if(s.kind==="light"){add("lamp","Источник света");if(f.has("modifier"))add("modifier","Выбранный характер света");}
    else{add("recorder","Запись звука");add("mic","Захват звука");if(f.has("outdoor"))add("wind","Условия площадки");}
    const issues=[{severity:"unknown",text:"Подставьте точные модели, спецификации и подтвердите совместимость. Категории — не подтверждённые приборы."}];
    if(s.kind==="camera"&&["monitor","wireless","playback"].filter(x=>f.has(x)).length>1)issues.push({severity:"warning",text:"Несколько потребителей видеосигнала: проверьте число выходов, loop-through или активное распределение."});
    if(s.kind==="light")issues.push({severity:"warning",text:"Проверить совместимость опоры и крепления, устойчивость, ограничения производителя и условия площадки. Подвесы и силовое распределение требуют специалиста."});
    if(s.kind==="light"&&f.has("outdoor"))issues.push({severity:"warning",text:"Ветровая нагрузка не оценивается по массе прибора. Нужна проверка специалистом."});
    return {nodes,edges,issues};
  }
  function summarize(p){
    const perShift={}, rows={};let issues=[];
    for(const s of p.setups){const result=expand(s),shift=String(s.shift||"1");if(!Object.hasOwn(perShift,shift))Object.defineProperty(perShift,shift,{value:{},enumerable:true});const map=perShift[shift];
      for(const n of result.nodes){map[n.type]=(map[n.type]||0)+1;if(!rows[n.type])rows[n.type]={id:n.type,name:n.label,category:n.category,conditional:n.conditional,peak:0,unitDays:0};}
      issues.push(...result.issues.map(i=>({...i,setup:s.title})));
    }
    for(const m of Object.values(perShift))for(const [k,q] of Object.entries(m)){rows[k].peak=Math.max(rows[k].peak,q);rows[k].unitDays+=q;}
    const bom=Object.values(rows).map(r=>{const stock=Number(p.stock[r.id]??0),rate=p.rates[r.id];return {...r,stock,shortage:Math.max(0,r.peak-stock),cost:rate===undefined||rate===null||rate===""?null:Number(rate)*r.unitDays};}).sort((a,b)=>a.category.localeCompare(b.category)||a.name.localeCompare(b.name));
    return {bom,issues,knownCost:bom.reduce((v,r)=>v+(r.cost??0),0),unknownRates:bom.filter(r=>r.cost===null).length};
  }
  function comparePorts(a,b){
    if(!a||!b||!a.domain||!b.domain||!a.direction||!b.direction)return {status:"unknown",reason:"Нет характеристик портов"};
    if(a.domain!==b.domain||a.direction!=="out"||b.direction!=="in")return {status:"conflict",reason:"Домен или направление не совпадает"};
    if(!a.protocol||!b.protocol||!a.connector||!b.connector)return {status:"unknown",reason:"Нет точных интерфейсов"};
    if(a.protocol!==b.protocol||a.connector!==b.connector)return {status:"conflict",reason:"Требуется подтверждённый переходник/преобразователь"};
    if(a.domain==="power"){
      if(![a.voltage,b.minVoltage,b.maxVoltage,a.maxCurrent,b.current].every(Number.isFinite)||!a.pinout||!b.pinout)return {status:"unknown",reason:"Не хватает электрических данных"};
      if(a.voltage<b.minVoltage||a.voltage>b.maxVoltage||b.current>a.maxCurrent||a.pinout!==b.pinout)return {status:"conflict",reason:"Электрические параметры несовместимы"};
    }
    return {status:"unknown",reason:"Базовые поля совпадают; проверить формат, нагрузку, кабель и инструкции конкретных устройств"};
  }
  function estimates(watts,wh,hours,usable,reserve,bitrate,recordHours){
    const args=[watts,wh,hours,usable,reserve,bitrate,recordHours];if(!args.every(Number.isFinite)||watts<=0||wh<=0||hours<0||usable<=0||usable>1||reserve<0||bitrate<0||recordHours<0)return null;
    return {runtime:wh*usable/watts,batteries:Math.ceil(watts*hours*(1+reserve)/(wh*usable)),gb:bitrate*3600*recordHours/8000};
  }
  function validate(p){
    if(!p||p.version!==1||!Array.isArray(p.setups)||p.setups.length>100||!Array.isArray(p.crew)||p.crew.length>200||!Array.isArray(p.scenes)||p.scenes.length>200||!p.rates||!p.stock)throw Error("Неверный формат проекта");
    for(const k of ["title","idea","problem","solution"])if(typeof p[k]!=="string"||p[k].length>20000)throw Error("Некорректное поле "+k);
    if(p.engineering!==undefined){if(typeof SetBuilderWorkbench!=="undefined")SetBuilderWorkbench.validate(p.engineering);else if(!p.engineering||p.engineering.version!==1||!Array.isArray(p.engineering.devices)||!Array.isArray(p.engineering.links))throw Error("Некорректная инженерная схема");}
    if(p.routingLab!==undefined){const q=p.routingLab;const enums={mode:["loop","split","direct"],format:["1080p25","1080p50","1080p60","2160p25"],power:["shared","separate"]};const nums=new Set(["hours","usable","reserve","sharedWh","camW","ninjaW","txW","rxW","camWh","ninjaWh","txWh","rxWh","monitorW","monitorWh","splitW","splitWh"]);if(!q||typeof q!=="object"||Array.isArray(q)||Object.entries(q).some(([k,v])=>Object.hasOwn(enums,k)?!enums[k].includes(v):!nums.has(k)||!(v===null||typeof v==="number"&&Number.isFinite(v)&&v>=0)))throw Error("Некорректная лаборатория коммутации");}
    const ids=new Set();for(const s of p.setups){if(!s||typeof s.id!=="string"||ids.has(s.id)||!["camera","light","audio"].includes(s.kind)||typeof s.title!=="string"||typeof s.shift!=="string"||!Array.isArray(s.features)||s.features.some(f=>!Object.hasOwn(features,f))||!Number.isFinite(s.hours)||s.hours<0||typeof s.notes!=="string")throw Error("Некорректный комплект");ids.add(s.id);
      if(s.models!==undefined){if(!s.models||typeof s.models!=="object"||Array.isArray(s.models)||Object.keys(s.models).length>100||Object.entries(s.models).some(([k,v])=>!/^[A-Za-z][A-Za-z0-9-]{0,100}$/.test(k)||["constructor","prototype","__proto__"].includes(k)||typeof v!=="string"||!/^[a-z0-9-]{1,100}$/.test(v)))throw Error("Некорректный выбор каталога");}
      if(s.assignments!==undefined){
        if(!s.assignments||typeof s.assignments!=="object"||Array.isArray(s.assignments)||Object.keys(s.assignments).length>100)throw Error("Некорректные назначения техники");
        for(const [key,a] of Object.entries(s.assignments)){
          if(!/^[A-Za-z][A-Za-z0-9-]{0,100}$/.test(key)||["constructor","prototype","__proto__"].includes(key)||!a||!Object.hasOwn(catalog,a.type)||typeof a.gearId!=="string"||!a.gearId||a.gearId.length>128||typeof a.model!=="string"||!a.model.trim()||a.model.length>300||!["own","rental","other"].includes(a.source)||typeof a.vendor!=="string"||a.vendor.length>300||!(a.rate===null||(Number.isFinite(a.rate)&&a.rate>=0)))throw Error("Некорректная модель оборудования");
        }
      }
    }
    for(const arr of [p.crew,p.scenes])for(const x of arr)if(!x||!Object.values(x).every(v=>typeof v==="string"&&v.length<20000))throw Error("Некорректная строка");
    for(const field of ["rates","stock"])for(const [k,v] of Object.entries(p[field]))if(!Object.hasOwn(catalog,k)||!(typeof v==="number"&&Number.isFinite(v)&&v>=0))throw Error("Некорректные расчёты");
    return p;
  }
  return {catalog,features,blank,setup,expand,summarize,comparePorts,estimates,validate};
})();
if(typeof module!=="undefined") module.exports=SetBuilder;
