/* Department scopes, assembly instances and passport requirements. */
const SetBuilderAssemblies=(function assemblyAPI(){
 const classes={
 camera:{name:"Камерный цех",types:["camera","lens","monitor","tx","rx","director","playback","focus","hand","mattebox","filter","gimbal","tripod","timecode"],tasks:["Камера и объектив","Запись","Накамерный монитор","Радиовидеоконтроль","Управление фокусом"]},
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
 const passport={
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
 function required(type){return passport[type]||["Физические интерфейсы","Питание (если применимо)","Крепления / размеры","Комплектность","Ограничения эксплуатации"]}
 return {classes,allowed,classify,defaults,groups,groupFor,migrate,validate,view,required};
})();
if(typeof module!=="undefined")module.exports=SetBuilderAssemblies;
