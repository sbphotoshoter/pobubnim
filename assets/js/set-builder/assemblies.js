/* Department scopes, assembly instances and passport requirements. */
const SetBuilderAssemblies=(function assemblyAPI(){
 const classes={
 camera:{name:"Камерный цех",types:["camera","lens","lensAdapter","monitor","tx","rx","director","playback","focus","hand","mattebox","filter","gimbal","tripod","timecode"],tasks:["Камера и объектив","Запись","Накамерный монитор","Радиовидеоконтроль","Управление фокусом"]},
 light:{name:"Световой цех",types:["lamp","modifier","stand","adapter","sandbag","control"],tasks:["Прибор","Модификатор","Опора","Питание","Управление"]},
 audio:{name:"Звуковой цех",types:["mic","recorder","headphones","micMount","wind","timecode"],tasks:["Источник звука","Запись","Мониторинг","Синхронизация"]},
 broadcast:{name:"Аппаратная / трансляция",types:["switcher","router","converter","capture","encoder","control","camera","monitor","director","playback","tx","rx","network","intercom","timecode"],tasks:["Источники видео","Микшер","Программа","Запись / стрим"]},
 grip:{name:"Грип и механика",types:["grip","stand","tripod","gimbal","rods","plate","adapter","sandbag","mattebox"],tasks:["Опора","Крепления","Нагрузка","Устойчивость"]},
 dit:{name:"DIT / данные",types:["computer","media","ssd","capture","network","playback","monitor"],tasks:["Носители","Выгрузка","Контроль","Резервная копия"]},
 power:{name:"Общее питание",types:["battery","extBattery","charger","extCharger","extPlate","distribution","dcCable"],tasks:["Источники","Распределение","Защита","Резерв"]},
 comms:{name:"Связь и синхронизация",types:["intercom","timecode","network","control"],tasks:["Связь группы","Таймкод","Управление"]}
 };
 const common=["battery","extBattery","charger","extCharger","extPlate","distribution","cable","custom","grip","media","ssd","videoCable","dcCable","converter"];
 const allowed=(cls,type)=>!!classes[cls]&&(classes[cls].types.includes(type)||common.includes(type));
 function classify(type){for(const key of ["camera","light","audio","broadcast","grip","dit","power","comms"])if(classes[key].types.includes(type))return key;return "camera"}
 const defaults=()=>Object.keys(classes).map(k=>({id:k+"-1",cls:k,name:classes[k].name+" 01"}));
 function groups(g){return g.assemblies||defaults()}
 function groupFor(g,d){return groups(g).find(x=>x.id===d.assembly)||groups(g).find(x=>x.cls===classify(d.category))||groups(g)[0]}
 function migrate(g){if(!g.assemblies)g.assemblies=defaults();for(const d of g.devices)if(!d.assembly)d.assembly=groupFor(g,d).id;return g}
 function validate(g){if(!g.assemblies)return g;if(!Array.isArray(g.assemblies)||!g.assemblies.length||g.assemblies.length>100)throw Error("Некорректные сборки");const ids=new Set();for(const x of g.assemblies){if(!x||typeof x.id!=="string"||!/^[a-zA-Z0-9-]{1,100}$/.test(x.id)||ids.has(x.id)||!Object.hasOwn(classes,x.cls)||typeof x.name!=="string"||!x.name.trim()||x.name.length>200)throw Error("Некорректный цех");ids.add(x.id)}for(const d of g.devices)if(d.assembly!==undefined&&!ids.has(d.assembly))throw Error("Неизвестная сборка прибора");return g}
 function view(g,active,layer="all"){
  const ds=g.devices.filter(d=>active==="interfaces"||groupFor(g,d).id===active),ids=new Set(ds.map(d=>d.id));
  const crossing=g.links.filter(l=>groupFor(g,g.devices.find(d=>d.id===l.from)).id!==groupFor(g,g.devices.find(d=>d.id===l.to)).id);
  const links=g.links.filter(l=>ids.has(l.from)&&ids.has(l.to)&&(active!=="interfaces"||crossing.includes(l))&&(layer==="all"||g.devices.find(d=>d.id===l.from)?.ports.find(p=>p.id===l.out)?.domain===layer));
  return {devices:ds,links,crossing:crossing.filter(l=>active==="interfaces"||ids.has(l.from)||ids.has(l.to))};
 }
 const passport={lensAdapter:["Направление адаптации","Физические байонеты","Совместимые камеры и объективы","Управление","Опора / задний элемент"],
 camera:["Байонет","Сенсор / покрытие","Видеовыходы","Аудиовходы","Управление / TC","Аккумулятор","DC / USB питание","Носители и слоты","Режимы / битрейт","Масса / крепления"],
 lens:["Байонет","Покрытие","Фокусное / диафрагма","Фильтры","Управление фокусом","Масса"],
 lamp:["Тип источника","Потребление","AC / DC / батареи","Контроллер / кабель головы","Крепление модификатора","DMX / CRMX","Опора / масса","Ограничения среды"],
 modifier:["Байонет","Габариты / масса","Совместимые приборы","Ограничения установки"],
 stand:["Тип крепления","Рабочая нагрузка","Высота","Масса","Устойчивость / ветер"],
 monitor:["Видео IN / OUT","Loop / playback","Форматы","Аккумуляторы","DC / USB","Потребление","Крепления"],
 tx:["Видео IN / OUT","Радиосистема / режимы","Форматы","Аккумуляторы","DC / USB","Потребление","Крепления"],
 rx:["Видео OUT","Радиосистема / режимы","Форматы","Аккумуляторы","DC / USB","Потребление","Крепления"],
 recorder:["Входы / выходы","Фантом / уровни","Запись / носители","Таймкод","Батареи / DC","Потребление"],
 mic:["Выход / протокол","Питание / фантом","Крепление","Комплектность"],
 switcher:["Физические входы / выходы","Форматы","USB / сеть","Запись / носитель","Питание","Управление"],
 battery:["Ёмкость Wh","Напряжение диапазон","Тип крепления","Допустимый ток","Зарядка"],
 extBattery:["Ёмкость Wh","Тип крепления","Все выходы","Напряжение диапазон","Ток каждого выхода","Суммарный лимит","Зарядка"]
 };
 Object.assign(passport,{
 media:["Формат носителя","Ёмкость","Гарантированная скорость записи","Список совместимых режимов","Ридер"],
 ssd:["Интерфейс","Ёмкость","Скорость длительной записи","Питание","Крепление","Совместимость с камерой"],
 router:["Количество входов/выходов","SDI / IP","Матрица маршрутизации","Форматы","Резерв питания","Управление"],
 converter:["Протоколы входа/выхода","Направление конверсии","Форматы","Loop out","Питание"],
 capture:["Видеовходы","Интерфейс ПК","Форматы","Системные требования","Питание"],
 encoder:["Входы","Сеть","Кодеки / протоколы","Запись","Питание"],
 playback:["Входы / выходы","Запись / плейбек","Носители","Форматы","Сеть / управление","Питание"],
 director:["Видео IN / OUT","Форматы","Питание","Опора","Потребление"],
 control:["Протокол","Физические интерфейсы","Совместимые приборы","Питание"],
 timecode:["Форматы / FPS","Разъёмы LTC","Синхронизация","Аккумулятор","Кабели"],
 intercom:["База / гарнитура","Радиорежим / каналы","Входы / выходы","Аккумулятор","Зарядка"],
 gimbal:["Нагрузка и баланс","Крепление камеры","Управление","Аккумулятор","Комплектность"],
 tripod:["Тип головы / чаши","Нагрузка","Площадка","Высота","Устойчивость"],
 grip:["Тип крепления","Нагрузка / направление","Габариты","Совместимые детали","Безопасность"],
 focus:["Мотор / контроллер","Шестерня","Штанги","Управление","Питание"],
 mattebox:["Крепление / диаметр","Фильтры / лотки","Масса","Покрытие"],
 filter:["Формат / размер","Плотность / тип","Крепление","Оптические ограничения"],
 distribution:["Вход питания","Все выходы","Напряжение","Ток / суммарная мощность","Защита","Распиновка"],
 cable:["Разъём A","Разъём B","Протокол","Длина","Пропускная способность / ток","Распиновка"],
 network:["Физические порты","Протоколы","Скорость","Питание / PoE","Ограничения сети"],
 computer:["Интерфейсы","Производительность","Хранилище","ПО / ОС","Питание"]
 });
 function required(type){return passport[type]||["Физические интерфейсы","Питание (если применимо)","Крепления / размеры","Комплектность","Ограничения эксплуатации"]}
 function guide(C,g,d){
  if(!d)return [];const m=C.get(d.model),s=m?.spec||{},group=groupFor(g,d),peers=g.devices.filter(x=>x.id!==d.id&&groupFor(g,x).id===group.id),types=new Set(peers.map(x=>x.category)),rows=[];
  const add=(label,type,field,value,check,detail)=>{const models=C.models.filter(x=>x.type===type&&x.status==="partial"&&check(x.spec)).slice(0,5);rows.push({label,type,field,value,detail,models,existing:types.has(type)})};
  if(d.category==="camera"){
   add("Объектив","lens","mount",s.mount||"неизвестен",x=>C.standards.same("mount",s.mount,x.mount)&&C.standards.coverage(m,{spec:x}).status!=="conflict","Группа байонета совпадает; покрытие, задний элемент и управление проверяются отдельно.");
   add("Штатная батарея","battery","battery",s.battery||"неизвестна",x=>!!s.battery&&(x.battery===s.battery||x.family===s.battery),"Проверить точную модель, зарядку и автономность; внешнее питание — альтернатива.");
   const media=s.media||[];
   add("Носитель записи","media","media",media.join(", ")||"неизвестен",x=>!!x.mediaType&&media.some(t=>C.standards.mediaMatch(t,x.mediaType)!==false&&C.standards.mediaMatch(t,x.mediaType)!==null),"Тип носителя совпадает; режим записи, скорость, объём и одобрение производителем ещё проверить.");
   add("Накамерный монитор (опционально)","monitor","video",s.videoOut?.join(", ")||"неизвестен",x=>(s.videoOut||[]).some(t=>(x.videoIn||[]).some(q=>C.standards.protocolSame(t,q,"video"))),"Проверьте свободный порт, сигнал и кабель.");
   add("Передатчик (опционально)","tx","video",s.videoOut?.join(", ")||"неизвестен",x=>(s.videoOut||[]).some(t=>(x.videoIn||[]).includes(t)),"Если выход уже занят, нужен проходной тракт или активное распределение.");
  }
  if(d.category==="lamp"){
   add("Модификатор","modifier","modifierMount",s.modifierMount||"неизвестно",x=>C.standards.same("modifier",s.modifierMount,x.modifierMount),"Совпадение байонета не подтверждает допустимую массу или парусность.");
   add("Опора и стабилизация","stand","stand","требуется проверка",()=>false,"Выберите опору по массе, высоте, центру тяжести и условиям; не по одному разъёму.");
   add("Питание / контроллер","extBattery","power",s.acRange||"уточнить",()=>false,"Проверить паспорт прибора, число батарей, контроллер, кабель головы и пределы нагрузки.");
  }
  if(d.category==="tx")add("Парный приёмник","rx","radio",s.radio||"неизвестна",x=>!!s.radio&&x.radio===s.radio,"Проверить режим, прошивку и поддерживаемое число приёмников.");
  if(d.category==="mic")add("Рекордер / вход","recorder","audio",s.audioOut?.join(", ")||"неизвестен",x=>(s.audioOut||[]).some(t=>(x.audioIn||[]).includes(t)),"Проверить фантомное питание и уровень сигнала.");
  return rows;
 }
 function passportAudit(m,device){
 const s=m?.spec||{},ports=device?.ports||[];
 const present=(...keys)=>keys.some(k=>s[k]!==undefined&&s[k]!==null&&s[k]!==""&&(!Array.isArray(s[k])||s[k].length));
 const has=domain=>ports.some(p=>p.domain===domain);
 const checks={
 camera:[["Байонет",present("mount")],["Сенсор",present("coverage","sensor")],["Видео",has("video")||present("videoOut")],["Аудио",has("audio")],["Управление / TC",has("control")],["Штатная батарея",present("battery")],["Питание",has("power")||present("dcMinV")],["Носители",present("media")],["Режимы / битрейт",present("recordModes")],["Масса / крепления",present("massKg","mountPoints")]],
 lens:[["Байонет",present("mount")],["Покрытие",present("coverage")],["Фокусное / диафрагма",present("focalRange")&&present("aperture")],["Фильтры",present("filterDiameter")],["Управление",present("focusControl")],["Масса",present("massKg")]],
 lamp:[["Тип источника",present("lightType")],["Потребление",present("wattsMax")||device?.watts!=null],["Питание",present("acRange","dcMinV")||has("power")],["Контроллер",present("controllerMassKg","controller")],["Модификатор",present("modifierMount")],["Управление",present("control")],["Масса / опора",present("headMassKg","massKg")],["Ограничения среды",present("environment")]],
 battery:[["Ёмкость",present("capacityWh")],["Диапазон напряжения",present("minV")&&present("maxV")],["Тип крепления",present("battery","mount")],["Допустимый ток",present("maxA")],["Зарядка",present("chargers")]],
 extBattery:[["Ёмкость",present("capacityWh")],["Крепление",present("mount")],["Выходы",has("power")],["Диапазон напряжения",ports.filter(p=>p.domain==="power").length>0&&ports.filter(p=>p.domain==="power").every(p=>p.minV!==null&&p.maxV!==null)],["Ток каждого выхода",ports.filter(p=>p.domain==="power").length>0&&ports.filter(p=>p.domain==="power").every(p=>p.maxA!==null)],["Суммарный лимит",present("maxWatts")||device?.maxWatts!=null],["Зарядка",present("chargers")]],
 media:[["Формат",present("mediaType")],["Ёмкость",present("capacityGB")],["Гарантированная скорость",present("minSustainedMBps")],["Режимы записи",present("approvedModes")],["Ридер",present("reader")]]
 };
 const rows=checks[m?.type||device?.category]||required(m?.type||device?.category).map(x=>[x,false]);
 return rows.map(([label,known])=>({label,known:!!known}));
 }
 return {classes,allowed,classify,defaults,groups,groupFor,migrate,validate,view,required,guide,passportAudit};
})();
if(typeof module!=="undefined")module.exports=SetBuilderAssemblies;
