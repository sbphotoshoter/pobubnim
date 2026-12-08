/* Manufacturer-backed seed catalogue. Partial fields only; no certification. */
const SetBuilderCatalog=(function catalogAPI(models){
 const byId=new Map(models.map(x=>[x.id,x]));
 const get=id=>byId.get(id);
 const find=(q="",type="")=>models.filter(x=>(!type||type===x.type)&&`${x.name} ${x.notes}`.toLowerCase().includes(q.toLowerCase()));
 function check(a,b,domain){
  if(!a||!b)return {status:"unknown",text:"Нужны точные модели обоих устройств"};
  const x=a.spec,y=b.spec;
  function match(k,v,label){return !k||!v?{status:"unknown",text:label+": нет данных"}:k===v?{status:"partial",text:label+": совпадает; остальные ограничения проверить"}:{status:"conflict",text:label+": "+k+" ≠ "+v+"; нужен проверенный переходник или замена"}}
  if(domain==="mechanical"){if([a.type,b.type].includes("lens")&&[a.type,b.type].includes("camera"))return match(x.mount,y.mount,"Байонет");if([a.type,b.type].includes("modifier")&&[a.type,b.type].includes("lamp"))return match(x.modifierMount,y.modifierMount,"Крепление модификатора");}
  if(domain==="power"&&[a.type,b.type].includes("battery")&&[a.type,b.type].includes("camera"))return match(x.battery,y.battery,"Тип штатного аккумулятора");
  if(domain==="signal"){
   if(a.type==="tx"&&b.type==="rx")return match(x.radio,y.radio,"Семейство радиосистемы");
   const out=x.videoOut||x.audioOut,inp=y.videoIn||y.audioIn;
   if(out&&inp){const common=out.filter(i=>inp.includes(i));return common.length?{status:"partial",text:"Общий интерфейс: "+common.join(", ")+"; кабель, формат и настройки проверить"}:{status:"conflict",text:"Нет общего интерфейса; требуется проверенный преобразователь"}}
  }
  return {status:"unknown",text:"Недостаточно данных для этой связи"};
 }
 return {models,get,find,check};
})([
  {
    "id": "bmpcc6kg2",
    "type": "camera",
    "name": "Blackmagic Pocket Cinema Camera 6K G2",
    "source": "https://www.blackmagicdesign.com/uk/products/blackmagicpocketcinemacamera/techspecs",
    "spec": {
      "mount": "EF",
      "battery": "NP-F570",
      "videoOut": [
        "HDMI"
      ],
      "media": [
        "CFast",
        "SD UHS-II",
        "USB-C SSD"
      ],
      "videoOutputCount": 1,
      "videoMax": "1080p60"
    },
    "notes": "Не путать с оригинальной 6K и 6K Pro; проверить режим записи и носитель.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "bmpcc6kpro",
    "type": "camera",
    "name": "Blackmagic Pocket Cinema Camera 6K Pro",
    "source": "https://www.blackmagicdesign.com/uk/products/blackmagicpocketcinemacamera/techspecs",
    "spec": {
      "mount": "EF",
      "battery": "NP-F570",
      "videoOut": [
        "HDMI"
      ],
      "videoOutputCount": 1,
      "videoMax": "1080p60"
    },
    "notes": "Встроенные ND; проверка внешнего питания отдельно.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "nikon-z6iii",
    "type": "camera",
    "name": "Nikon Z6III",
    "source": "https://www.nikonusa.com/p/z6iii/1892/overview",
    "spec": {
      "mount": "Z",
      "battery": "EN-EL15c",
      "videoOut": [
        "HDMI"
      ],
      "videoConnector": "HDMI Type A",
      "media": [
        "CFexpress Type B",
        "XQD",
        "SD UHS-II"
      ]
    },
    "notes": "Доступность режима записи зависит от носителя.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "sony-a6700",
    "type": "camera",
    "name": "Sony α6700",
    "source": "https://www.sony.com/electronics/support/e-mount-body-ilce-6000-series/ilce-6700/specifications",
    "spec": {
      "mount": "E",
      "battery": "NP-FZ100",
      "videoOut": [
        "HDMI"
      ],
      "videoConnector": "HDMI Type D"
    },
    "notes": "Micro HDMI, не полноразмерный.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "sigma-1835-ef",
    "type": "lens",
    "name": "Sigma 18–35mm F1.8 DC HSM Art (Canon EF)",
    "source": "https://www.sigma-global.com/en/lenses/a013_18_35_18/?tab=specification",
    "spec": {
      "mount": "EF",
      "coverage": "APS-C"
    },
    "notes": "Версия EF; проверить электронное управление и покрытие выбранного режима.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "nikon-2470-z",
    "type": "lens",
    "name": "NIKKOR Z 24–70mm f/4 S",
    "source": "https://www.nikonusa.com/p/nikkor-z-24-70mm-f4-s/20072/overview",
    "spec": {
      "mount": "Z"
    },
    "notes": "Байонет Z.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "atomos-ninja",
    "type": "monitor",
    "name": "Atomos Ninja (2023)",
    "source": "https://www.atomos.com/tech-specs/ninja/",
    "spec": {
      "videoIn": [
        "HDMI"
      ],
      "videoOut": [
        "HDMI"
      ],
      "battery": "NP-F / L-Series"
    },
    "notes": "Не Ninja TX; запись и проходной сигнал зависят от режима.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "mars400s-ii-tx",
    "type": "tx",
    "name": "Hollyland Mars 400S Pro II TX",
    "source": "https://www.hollyland.com/product/mars-400s-pro-ii",
    "spec": {
      "videoIn": [
        "HDMI",
        "SDI"
      ],
      "radio": "mars400s-ii"
    },
    "notes": "Точный разъём питания и допустимые форматы уточнить по инструкции.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "mars400s-ii-rx",
    "type": "rx",
    "name": "Hollyland Mars 400S Pro II RX",
    "source": "https://www.hollyland.com/product/mars-400s-pro-ii",
    "spec": {
      "videoOut": [
        "HDMI",
        "SDI"
      ],
      "radio": "mars400s-ii"
    },
    "notes": "Подтвердить сопряжение и радиочастотные условия.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "aputure600dpro",
    "type": "lamp",
    "name": "Aputure LS 600d Pro",
    "source": "https://help.aputure.com/en/ls600d-pro/overview",
    "spec": {
      "modifierMount": "Bowens"
    },
    "notes": "Блок управления, кабель головы, питание и опора требуют отдельной проверки.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "aputure600d",
    "type": "lamp",
    "name": "Aputure LS 600d",
    "source": "https://help.aputure.com/en/ls600d/overview",
    "spec": {
      "modifierMount": "Bowens"
    },
    "notes": "Не переносить режимы питания версии Pro.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "lightdome3",
    "type": "modifier",
    "name": "Aputure Light Dome III",
    "source": "https://aputure.com/EN-US/products/light-dome-iii",
    "spec": {
      "modifierMount": "Bowens"
    },
    "notes": "90 см; устойчивость опоры и условия отдельно.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "manfrotto1004bac",
    "type": "stand",
    "name": "Manfrotto 1004BAC",
    "source": "https://www.manfrotto.com/global-uk/photo-master-stand-air-cushioned-1004bac/",
    "spec": {
      "standMount": "16 mm male"
    },
    "notes": "Не считать допустимую нагрузку только по разъёму.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "rode-ntg5",
    "type": "mic",
    "name": "RØDE NTG5",
    "source": "https://rode.com/en-gb/products/ntg5",
    "spec": {
      "audioOut": [
        "XLR"
      ],
      "phantomRequired": 48
    },
    "notes": "Требует фантомного питания 48 В.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "zoom-f6",
    "type": "recorder",
    "name": "Zoom F6",
    "source": "https://zoomcorp.com/en/us/field-recorders/field-recorders/f6/",
    "spec": {
      "audioIn": [
        "XLR"
      ]
    },
    "notes": "Фантомное питание и настройки каналов проверить по руководству.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "sony-npfz100",
    "type": "battery",
    "name": "Sony NP-FZ100",
    "source": "https://electronics.sony.com/imaging/imaging-accessories/interchangeable-lens-camera-accessories/p/npfz100",
    "spec": {
      "battery": "NP-FZ100"
    },
    "notes": "Семейство аккумулятора, не универсальное внешнее питание.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "sony-1655g",
    "type": "lens",
    "name": "Sony E 16–55mm F2.8 G",
    "source": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel1655g/specifications",
    "spec": {
      "mount": "E",
      "coverage": "APS-C"
    },
    "notes": "Версия E-mount; проверить режим покрытия.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "smallrig-vb99se-4608",
    "type": "extBattery",
    "name": "SmallRig VB99 SE (4608)",
    "source": "https://www.smallrig.com/VB99-SE-mini-V-Mount-Battery-4608.html",
    "spec": {
      "capacityWh": 99,
      "powerOutputs": [
        "BP",
        "D-Tap",
        "USB-C",
        "USB-A",
        "DC 8V",
        "DC 12V"
      ]
    },
    "notes": "Тип выходов не доказывает допустимое подключение. Уточнить напряжение, полярность, ток и суммарную нагрузку.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "bmpcc6k-original",
    "type": "camera",
    "name": "Blackmagic Pocket Cinema Camera 6K (2019)",
    "source": "https://d16lwq5o0fvd7.cloudfront.net/files/documents/Product%20Documents/blackmagic-pocket-cinema-camera-6k-techspecs.pdf",
    "spec": {
      "mount": "EF",
      "battery": "LP-E6",
      "videoOut": [
        "HDMI"
      ],
      "videoConnector": "HDMI Type A",
      "videoOutputCount": 1,
      "media": [
        "CFast 2.0",
        "SD UHS-II",
        "USB-C SSD"
      ]
    },
    "notes": "Архивный паспорт производителя в зеркале. Отдельная модель, не G2/Pro. Визуальное открытие PDF не удалось; текстовые поля сверены по извлечённой спецификации и независимому обзору.",
    "checked": "2026-12-08",
    "status": "partial"
  }
]);
if(typeof module!=="undefined")module.exports=SetBuilderCatalog;
