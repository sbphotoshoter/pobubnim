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
        "CFast 2.0",
        "SD UHS-II",
        "USB-C SSD"
      ],
      "videoOutputCount": 1,
      "videoMax": "1080p60",
      "coverage": "Super 35",
      "mediaSlots": 2,
      "dcMinV": 12,
      "dcMaxV": 20
    },
    "notes": "Два физических слота и отдельный USB-C для внешнего диска. Режим записи и одобренный носитель сверяются отдельно. Не переносить паспорт на оригинальную 6K 2019.",
    "checked": "2026-12-09",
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
      "videoMax": "1080p60",
      "coverage": "Super 35",
      "media": [
        "CFast 2.0",
        "SD UHS-II",
        "USB-C SSD"
      ],
      "mediaSlots": 2,
      "dcMinV": 12,
      "dcMaxV": 20
    },
    "notes": "Два физических слота и отдельный USB-C для внешнего диска. Режим записи и одобренный носитель сверяются отдельно. Не переносить паспорт на оригинальную 6K 2019.",
    "checked": "2026-12-09",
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
      "battery": "NP-FZ100",
      "capacityWh": 16.4,
      "nominalV": 7.2
    },
    "notes": "Номинал не равен полному диапазону напряжения и тока.",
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
  },
  {
    "id": "sony-fx3",
    "type": "camera",
    "name": "Sony FX3",
    "source": "https://www.sony.com/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
    "spec": {
      "mount": "E",
      "coverage": "Full Frame",
      "videoOut": [
        "HDMI"
      ],
      "videoConnector": "HDMI Type A",
      "videoOutputCount": 1,
      "battery": "NP-FZ100",
      "media": [
        "CFexpress Type A",
        "SD"
      ],
      "mediaSlots": 2
    },
    "notes": "XLR-рукоятка отдельная часть комплектации; режим записи определяет класс носителя.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "sony-fx30",
    "type": "camera",
    "name": "Sony FX30",
    "source": "https://www.sony.com/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
    "spec": {
      "mount": "E",
      "coverage": "Super 35 / APS-C",
      "videoOut": [
        "HDMI"
      ],
      "videoConnector": "HDMI Type A",
      "videoOutputCount": 1,
      "battery": "NP-FZ100",
      "media": [
        "CFexpress Type A",
        "SD"
      ],
      "mediaSlots": 2
    },
    "notes": "Проверить наличие XLR-рукоятки и класс носителя по режиму записи.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "sony-fx6",
    "type": "camera",
    "name": "Sony FX6",
    "source": "https://electronics.sony.com/cinema-line/",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "sony-fx9",
    "type": "camera",
    "name": "Sony FX9",
    "source": "https://electronics.sony.com/cinema-line/",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "sony-fx2",
    "type": "camera",
    "name": "Sony FX2",
    "source": "https://electronics.sony.com/cinema-line/",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "sony-burano",
    "type": "camera",
    "name": "Sony BURANO",
    "source": "https://electronics.sony.com/cinema-line/",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "sony-venice-2",
    "type": "camera",
    "name": "Sony VENICE 2",
    "source": "https://electronics.sony.com/cinema-line/",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "sony-fr7",
    "type": "camera",
    "name": "Sony FR7",
    "source": "https://electronics.sony.com/cinema-line/",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "arri-alexa-35",
    "type": "camera",
    "name": "ARRI ALEXA 35",
    "source": "https://www.arri.com/en/arri-catalog",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "arri-alexa-35-xtreme",
    "type": "camera",
    "name": "ARRI ALEXA 35 Xtreme",
    "source": "https://www.arri.com/en/arri-catalog",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "arri-alexa-35-live",
    "type": "camera",
    "name": "ARRI ALEXA 35 Live",
    "source": "https://www.arri.com/en/arri-catalog",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "arri-alexa-mini-lf",
    "type": "camera",
    "name": "ARRI ALEXA Mini LF",
    "source": "https://www.arri.com/en/arri-catalog",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "arri-alexa-mini",
    "type": "camera",
    "name": "ARRI ALEXA Mini",
    "source": "https://www.arri.com/en/arri-catalog",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "arri-amira",
    "type": "camera",
    "name": "ARRI AMIRA",
    "source": "https://www.arri.com/en/arri-catalog",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-cinema-camera-6k",
    "type": "camera",
    "name": "Blackmagic Cinema Camera 6K",
    "source": "https://www.blackmagicdesign.com/developer/products/camera/techspecs",
    "spec": {
      "mount": "L",
      "coverage": "Full Frame",
      "battery": "NP-F570",
      "media": [
        "CFexpress Type B",
        "USB-C SSD"
      ],
      "mediaSlots": 1,
      "dcMinV": 12,
      "dcMaxV": 20
    },
    "notes": "Отдельная Cinema Camera 6K, не Pocket 6K. Режим записи и поддерживаемые носители проверяются отдельно.",
    "checked": "2026-12-09",
    "status": "partial"
  },
  {
    "id": "blackmagic-pyxis-6k",
    "type": "camera",
    "name": "Blackmagic PYXIS 6K",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-pyxis-12k",
    "type": "camera",
    "name": "Blackmagic PYXIS 12K",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-ursa-cine-12k-lf",
    "type": "camera",
    "name": "Blackmagic URSA Cine 12K LF",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-ursa-mini-pro-12k",
    "type": "camera",
    "name": "Blackmagic URSA Mini Pro 12K",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-ursa-broadcast-g2",
    "type": "camera",
    "name": "Blackmagic URSA Broadcast G2",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-studio-camera-4k-pro-g2",
    "type": "camera",
    "name": "Blackmagic Studio Camera 4K Pro G2",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-studio-camera-6k-pro",
    "type": "camera",
    "name": "Blackmagic Studio Camera 6K Pro",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-micro-studio-camera-4k-g2",
    "type": "camera",
    "name": "Blackmagic Micro Studio Camera 4K G2",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-atem-mini-pro",
    "type": "switcher",
    "name": "Blackmagic ATEM Mini Pro",
    "source": "https://www.blackmagicdesign.com/products/atemmini/techspecs",
    "spec": {
      "videoIn": [
        "HDMI"
      ],
      "videoOut": [
        "HDMI"
      ],
      "videoInputCount": 4,
      "videoOutputCount": 1
    },
    "notes": "Частичный паспорт. Проверить остальные параметры и точную ревизию по документации.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "blackmagic-atem-mini-pro-iso",
    "type": "switcher",
    "name": "Blackmagic ATEM Mini Pro ISO",
    "source": "https://www.blackmagicdesign.com/products/atemmini/techspecs",
    "spec": {
      "videoIn": [
        "HDMI"
      ],
      "videoOut": [
        "HDMI"
      ],
      "videoInputCount": 4,
      "videoOutputCount": 1
    },
    "notes": "Учтены основные проводные видеопорты, не все интерфейсы. Форматы и питание уточнить.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "blackmagic-atem-mini-extreme",
    "type": "switcher",
    "name": "Blackmagic ATEM Mini Extreme",
    "source": "https://www.blackmagicdesign.com/products/atemmini/techspecs",
    "spec": {
      "videoIn": [
        "HDMI"
      ],
      "videoOut": [
        "HDMI"
      ],
      "videoInputCount": 8,
      "videoOutputCount": 2
    },
    "notes": "Учтены основные проводные видеопорты, не все интерфейсы. Форматы и питание уточнить.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "blackmagic-atem-mini-extreme-iso",
    "type": "switcher",
    "name": "Blackmagic ATEM Mini Extreme ISO",
    "source": "https://www.blackmagicdesign.com/products/atemmini/techspecs",
    "spec": {
      "videoIn": [
        "HDMI"
      ],
      "videoOut": [
        "HDMI"
      ],
      "videoInputCount": 8,
      "videoOutputCount": 2
    },
    "notes": "Учтены основные проводные видеопорты, не все интерфейсы. Форматы и питание уточнить.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "blackmagic-atem-mini-extreme-iso-g2",
    "type": "switcher",
    "name": "Blackmagic ATEM Mini Extreme ISO G2",
    "source": "https://www.blackmagicdesign.com/products/atemmini/techspecs",
    "spec": {
      "videoIn": [
        "HDMI"
      ],
      "videoOut": [
        "HDMI"
      ],
      "videoInputCount": 8,
      "videoOutputCount": 3
    },
    "notes": "Учтены основные проводные видеопорты, не все интерфейсы. Форматы и питание уточнить.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "blackmagic-atem-sdi",
    "type": "switcher",
    "name": "Blackmagic ATEM SDI",
    "source": "https://www.blackmagicdesign.com/uk/products/atemsdi/techspecs",
    "spec": {
      "videoIn": [
        "SDI"
      ],
      "videoOut": [
        "SDI"
      ],
      "videoInputCount": 4,
      "videoOutputCount": 2
    },
    "notes": "Учтены основные проводные видеопорты, не все интерфейсы. Форматы и питание уточнить.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "blackmagic-atem-sdi-pro-iso",
    "type": "switcher",
    "name": "Blackmagic ATEM SDI Pro ISO",
    "source": "https://www.blackmagicdesign.com/uk/products/atemsdi/techspecs",
    "spec": {
      "videoIn": [
        "SDI"
      ],
      "videoOut": [
        "SDI"
      ],
      "videoInputCount": 4,
      "videoOutputCount": 2
    },
    "notes": "Учтены основные проводные видеопорты, не все интерфейсы. Форматы и питание уточнить.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "blackmagic-atem-sdi-extreme-iso",
    "type": "switcher",
    "name": "Blackmagic ATEM SDI Extreme ISO",
    "source": "https://www.blackmagicdesign.com/uk/products/atemsdi/techspecs",
    "spec": {
      "videoIn": [
        "SDI"
      ],
      "videoOut": [
        "SDI"
      ],
      "videoInputCount": 8,
      "videoOutputCount": 4
    },
    "notes": "Учтены основные проводные видеопорты, не все интерфейсы. Форматы и питание уточнить.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "blackmagic-atem-1-m-e-constellation-hd",
    "type": "switcher",
    "name": "Blackmagic ATEM 1 M/E Constellation HD",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-atem-2-m-e-constellation-hd",
    "type": "switcher",
    "name": "Blackmagic ATEM 2 M/E Constellation HD",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-atem-4-m-e-constellation-hd",
    "type": "switcher",
    "name": "Blackmagic ATEM 4 M/E Constellation HD",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-atem-1-m-e-constellation-4k",
    "type": "switcher",
    "name": "Blackmagic ATEM 1 M/E Constellation 4K",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-atem-2-m-e-constellation-4k",
    "type": "switcher",
    "name": "Blackmagic ATEM 2 M/E Constellation 4K",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-atem-4-m-e-constellation-4k",
    "type": "switcher",
    "name": "Blackmagic ATEM 4 M/E Constellation 4K",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-hyperdeck-studio-hd-mini",
    "type": "playback",
    "name": "Blackmagic HyperDeck Studio HD Mini",
    "source": "https://www.blackmagicdesign.com/products/hyperdeckstudio/techspecs",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-hyperdeck-studio-hd-plus",
    "type": "playback",
    "name": "Blackmagic HyperDeck Studio HD Plus",
    "source": "https://www.blackmagicdesign.com/products/hyperdeckstudio/techspecs",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-hyperdeck-studio-hd-pro",
    "type": "playback",
    "name": "Blackmagic HyperDeck Studio HD Pro",
    "source": "https://www.blackmagicdesign.com/products/hyperdeckstudio/techspecs",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-hyperdeck-studio-4k-pro",
    "type": "playback",
    "name": "Blackmagic HyperDeck Studio 4K Pro",
    "source": "https://www.blackmagicdesign.com/products/hyperdeckstudio/techspecs",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-videohub-10x10-12g",
    "type": "router",
    "name": "Blackmagic Videohub 10x10 12G",
    "source": "https://www.blackmagicdesign.com/uk/products/blackmagicvideohub/techspecs",
    "spec": {
      "videoIn": [
        "SDI"
      ],
      "videoOut": [
        "SDI"
      ],
      "videoInputCount": 10,
      "videoOutputCount": 10
    },
    "notes": "Физические BNC 12G-SDI. Не моделирует матрицу коммутации и резервное питание полностью.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "blackmagic-videohub-20x20-12g",
    "type": "router",
    "name": "Blackmagic Videohub 20x20 12G",
    "source": "https://www.blackmagicdesign.com/uk/products/blackmagicvideohub/techspecs",
    "spec": {
      "videoIn": [
        "SDI"
      ],
      "videoOut": [
        "SDI"
      ],
      "videoInputCount": 20,
      "videoOutputCount": 20
    },
    "notes": "Физические BNC 12G-SDI. Не моделирует матрицу коммутации и резервное питание полностью.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "blackmagic-videohub-40x40-12g",
    "type": "router",
    "name": "Blackmagic Videohub 40x40 12G",
    "source": "https://www.blackmagicdesign.com/uk/products/blackmagicvideohub/techspecs",
    "spec": {
      "videoIn": [
        "SDI"
      ],
      "videoOut": [
        "SDI"
      ],
      "videoInputCount": 40,
      "videoOutputCount": 40
    },
    "notes": "Физические BNC 12G-SDI. Не моделирует матрицу коммутации и резервное питание полностью.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "blackmagic-videohub-80x80-12g",
    "type": "router",
    "name": "Blackmagic Videohub 80x80 12G",
    "source": "https://www.blackmagicdesign.com/uk/products/blackmagicvideohub/techspecs",
    "spec": {
      "videoIn": [
        "SDI"
      ],
      "videoOut": [
        "SDI"
      ],
      "videoInputCount": 80,
      "videoOutputCount": 80
    },
    "notes": "Физические BNC 12G-SDI. Не моделирует матрицу коммутации и резервное питание полностью.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "blackmagic-micro-converter-sdi-to-hdmi-3g",
    "type": "converter",
    "name": "Blackmagic Micro Converter SDI to HDMI 3G",
    "source": "https://www.blackmagicdesign.com/uk/products/microconverters/techspecs",
    "spec": {
      "videoIn": [
        "SDI"
      ],
      "videoOut": [
        "HDMI"
      ]
    },
    "notes": "Основные порты конверсии; дополнительные проходные выходы и питание уточнить.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "blackmagic-micro-converter-hdmi-to-sdi-3g",
    "type": "converter",
    "name": "Blackmagic Micro Converter HDMI to SDI 3G",
    "source": "https://www.blackmagicdesign.com/uk/products/microconverters/techspecs",
    "spec": {
      "videoIn": [
        "HDMI"
      ],
      "videoOut": [
        "SDI"
      ]
    },
    "notes": "Основные порты конверсии; дополнительные проходные выходы и питание уточнить.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "blackmagic-micro-converter-bidirectional-sdi-hdmi-3g",
    "type": "converter",
    "name": "Blackmagic Micro Converter BiDirectional SDI/HDMI 3G",
    "source": "https://www.blackmagicdesign.com/uk/products/microconverters/techspecs",
    "spec": {
      "videoIn": [
        "SDI",
        "HDMI"
      ],
      "videoOut": [
        "SDI",
        "HDMI"
      ]
    },
    "notes": "Основные порты конверсии; дополнительные проходные выходы и питание уточнить.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "blackmagic-micro-converter-sdi-to-hdmi-12g",
    "type": "converter",
    "name": "Blackmagic Micro Converter SDI to HDMI 12G",
    "source": "https://www.blackmagicdesign.com/uk/products/microconverters/techspecs",
    "spec": {
      "videoIn": [
        "SDI"
      ],
      "videoOut": [
        "HDMI"
      ]
    },
    "notes": "Основные порты конверсии; дополнительные проходные выходы и питание уточнить.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "blackmagic-micro-converter-hdmi-to-sdi-12g",
    "type": "converter",
    "name": "Blackmagic Micro Converter HDMI to SDI 12G",
    "source": "https://www.blackmagicdesign.com/uk/products/microconverters/techspecs",
    "spec": {
      "videoIn": [
        "HDMI"
      ],
      "videoOut": [
        "SDI"
      ]
    },
    "notes": "Основные порты конверсии; дополнительные проходные выходы и питание уточнить.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "blackmagic-micro-converter-bidirectional-sdi-hdmi-12g",
    "type": "converter",
    "name": "Blackmagic Micro Converter BiDirectional SDI/HDMI 12G",
    "source": "https://www.blackmagicdesign.com/uk/products/microconverters/techspecs",
    "spec": {
      "videoIn": [
        "SDI",
        "HDMI"
      ],
      "videoOut": [
        "SDI",
        "HDMI"
      ]
    },
    "notes": "Основные порты конверсии; дополнительные проходные выходы и питание уточнить.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "blackmagic-teranex-av",
    "type": "converter",
    "name": "Blackmagic Teranex AV",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-ultrastudio-recorder-3g",
    "type": "capture",
    "name": "Blackmagic UltraStudio Recorder 3G",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-ultrastudio-monitor-3g",
    "type": "capture",
    "name": "Blackmagic UltraStudio Monitor 3G",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-ultrastudio-4k-mini",
    "type": "capture",
    "name": "Blackmagic UltraStudio 4K Mini",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-decklink-mini-recorder-4k",
    "type": "capture",
    "name": "Blackmagic DeckLink Mini Recorder 4K",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-decklink-quad-2",
    "type": "capture",
    "name": "Blackmagic DeckLink Quad 2",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-decklink-8k-pro-g2",
    "type": "capture",
    "name": "Blackmagic DeckLink 8K Pro G2",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-web-presenter-hd",
    "type": "encoder",
    "name": "Blackmagic Web Presenter HD",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-web-presenter-4k",
    "type": "encoder",
    "name": "Blackmagic Web Presenter 4K",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-streaming-encoder-4k",
    "type": "encoder",
    "name": "Blackmagic Streaming Encoder 4K",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-smartview-4k-g3",
    "type": "director",
    "name": "Blackmagic SmartView 4K G3",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-smartscope-duo-4k",
    "type": "director",
    "name": "Blackmagic SmartScope Duo 4K",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-atem-micro-panel",
    "type": "control",
    "name": "Blackmagic ATEM Micro Panel",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-atem-camera-control-panel",
    "type": "control",
    "name": "Blackmagic ATEM Camera Control Panel",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-atem-micro-camera-panel",
    "type": "control",
    "name": "Blackmagic ATEM Micro Camera Panel",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-videohub-master-control-pro",
    "type": "control",
    "name": "Blackmagic Videohub Master Control Pro",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "blackmagic-videohub-smart-control-pro",
    "type": "control",
    "name": "Blackmagic Videohub Smart Control Pro",
    "source": "https://www.blackmagicdesign.com/uk/products",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "smallhd-ultra-5",
    "type": "monitor",
    "name": "SmallHD Ultra 5",
    "source": "https://smallhd.com/products/ultra-5",
    "spec": {
      "videoIn": [
        "HDMI",
        "SDI"
      ],
      "videoOut": [
        "HDMI",
        "SDI"
      ]
    },
    "notes": "Частичный паспорт. Проверить остальные параметры и точную ревизию по документации.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "smallhd-cine-5",
    "type": "monitor",
    "name": "SmallHD Cine 5",
    "source": "https://smallhd.com/collections/on-camera-monitors",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "smallhd-indie-5",
    "type": "monitor",
    "name": "SmallHD Indie 5",
    "source": "https://smallhd.com/collections/on-camera-monitors",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "smallhd-ultra-7",
    "type": "monitor",
    "name": "SmallHD Ultra 7",
    "source": "https://smallhd.com/collections/on-camera-monitors",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "smallhd-cine-7",
    "type": "monitor",
    "name": "SmallHD Cine 7",
    "source": "https://smallhd.com/collections/on-camera-monitors",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "smallhd-indie-7",
    "type": "monitor",
    "name": "SmallHD Indie 7",
    "source": "https://smallhd.com/collections/on-camera-monitors",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "smallhd-702-touch",
    "type": "monitor",
    "name": "SmallHD 702 Touch",
    "source": "https://smallhd.com/collections/on-camera-monitors",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "hollyland-mars-m1",
    "type": "monitor",
    "name": "Hollyland Mars M1",
    "source": "https://faq.hollyland.com/firmware-updates/video-solutions/pyro-7-ultra",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "hollyland-mars-m1-enhanced",
    "type": "monitor",
    "name": "Hollyland Mars M1 Enhanced",
    "source": "https://faq.hollyland.com/firmware-updates/video-solutions/pyro-7-ultra",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "hollyland-pyro-5",
    "type": "monitor",
    "name": "Hollyland Pyro 5",
    "source": "https://faq.hollyland.com/firmware-updates/video-solutions/pyro-7-ultra",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "hollyland-pyro-7",
    "type": "monitor",
    "name": "Hollyland Pyro 7",
    "source": "https://faq.hollyland.com/firmware-updates/video-solutions/pyro-7-ultra",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "hollyland-pyro-7-ultra",
    "type": "monitor",
    "name": "Hollyland Pyro 7 Ultra",
    "source": "https://faq.hollyland.com/firmware-updates/video-solutions/pyro-7-ultra",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "hollyland-mars-4k-tx",
    "type": "tx",
    "name": "Hollyland Mars 4K TX",
    "source": "https://faq.hollyland.com/firmware-updates/video-solutions/pyro-7-ultra",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "hollyland-pyro-h-tx",
    "type": "tx",
    "name": "Hollyland Pyro H TX",
    "source": "https://www.hollyland.com/product/pyro-h",
    "spec": {
      "videoIn": [
        "HDMI"
      ],
      "videoOut": [
        "HDMI"
      ],
      "radio": "pyro-h",
      "battery": "NP-F",
      "wattsMax": 7,
      "dcMinV": 6,
      "dcMaxV": 16,
      "loop": true
    },
    "notes": "USB-C 5 В/2 А по таблице спецификаций; в Broadcast mode не поддерживается. Распиновку и допустимый ток DC проверить.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "hollyland-pyro-s-tx",
    "type": "tx",
    "name": "Hollyland Pyro S TX",
    "source": "https://faq.hollyland.com/firmware-updates/video-solutions/pyro-7-ultra",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "hollyland-cosmo-c1-tx",
    "type": "tx",
    "name": "Hollyland Cosmo C1 TX",
    "source": "https://faq.hollyland.com/firmware-updates/video-solutions/pyro-7-ultra",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "hollyland-cosmo-c2-tx",
    "type": "tx",
    "name": "Hollyland Cosmo C2 TX",
    "source": "https://faq.hollyland.com/firmware-updates/video-solutions/pyro-7-ultra",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "hollyland-mars-4k-rx",
    "type": "rx",
    "name": "Hollyland Mars 4K RX",
    "source": "https://faq.hollyland.com/firmware-updates/video-solutions/pyro-7-ultra",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "hollyland-pyro-h-rx",
    "type": "rx",
    "name": "Hollyland Pyro H RX",
    "source": "https://www.hollyland.com/product/pyro-h",
    "spec": {
      "videoOut": [
        "HDMI"
      ],
      "radio": "pyro-h",
      "battery": "NP-F",
      "wattsMax": 4,
      "dcMinV": 6,
      "dcMaxV": 16
    },
    "notes": "USB-C 5 В/2 А по таблице; не в Broadcast mode. Многоприёмниковый режим требует отдельной проверки.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "hollyland-pyro-s-rx",
    "type": "rx",
    "name": "Hollyland Pyro S RX",
    "source": "https://faq.hollyland.com/firmware-updates/video-solutions/pyro-7-ultra",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "hollyland-cosmo-c1-rx",
    "type": "rx",
    "name": "Hollyland Cosmo C1 RX",
    "source": "https://faq.hollyland.com/firmware-updates/video-solutions/pyro-7-ultra",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "hollyland-cosmo-c2-rx",
    "type": "rx",
    "name": "Hollyland Cosmo C2 RX",
    "source": "https://faq.hollyland.com/firmware-updates/video-solutions/pyro-7-ultra",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "teradek-bolt-6-lt-tx",
    "type": "tx",
    "name": "Teradek Bolt 6 LT TX",
    "source": "https://guide.teradek.com/a/1604143-bolt-6-lt-quick-start-guide",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "teradek-bolt-6-lt-rx",
    "type": "rx",
    "name": "Teradek Bolt 6 LT RX",
    "source": "https://guide.teradek.com/a/1604143-bolt-6-lt-quick-start-guide",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "teradek-bolt-6-lt-hdmi-tx",
    "type": "tx",
    "name": "Teradek Bolt 6 LT-HDMI TX",
    "source": "https://guide.teradek.com/a/1609378-bolt-6-lt-hdmi-quick-start-guide",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "teradek-bolt-6-lt-hdmi-rx",
    "type": "rx",
    "name": "Teradek Bolt 6 LT-HDMI RX",
    "source": "https://guide.teradek.com/a/1609378-bolt-6-lt-hdmi-quick-start-guide",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "hollyland-solidcom-c1",
    "type": "intercom",
    "name": "Hollyland Solidcom C1",
    "source": "https://faq.hollyland.com/firmware-updates/video-solutions/pyro-7-ultra",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "hollyland-solidcom-c1-pro",
    "type": "intercom",
    "name": "Hollyland Solidcom C1 Pro",
    "source": "https://faq.hollyland.com/firmware-updates/video-solutions/pyro-7-ultra",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "hollyland-solidcom-m1",
    "type": "intercom",
    "name": "Hollyland Solidcom M1",
    "source": "https://faq.hollyland.com/firmware-updates/video-solutions/pyro-7-ultra",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "hollyland-solidcom-se",
    "type": "intercom",
    "name": "Hollyland Solidcom SE",
    "source": "https://faq.hollyland.com/firmware-updates/video-solutions/pyro-7-ultra",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "hollyland-solidcom-se-pro",
    "type": "intercom",
    "name": "Hollyland Solidcom SE Pro",
    "source": "https://faq.hollyland.com/firmware-updates/video-solutions/pyro-7-ultra",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "hollyland-solidcom-se-2",
    "type": "intercom",
    "name": "Hollyland Solidcom SE 2",
    "source": "https://faq.hollyland.com/firmware-updates/video-solutions/pyro-7-ultra",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "hollyland-lark-max",
    "type": "mic",
    "name": "Hollyland LARK MAX",
    "source": "https://faq.hollyland.com/firmware-updates/video-solutions/pyro-7-ultra",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "hollyland-lark-max-2",
    "type": "mic",
    "name": "Hollyland LARK MAX 2",
    "source": "https://faq.hollyland.com/firmware-updates/video-solutions/pyro-7-ultra",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "hollyland-lark-m2",
    "type": "mic",
    "name": "Hollyland LARK M2",
    "source": "https://faq.hollyland.com/firmware-updates/video-solutions/pyro-7-ultra",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "hollyland-lark-m2s",
    "type": "mic",
    "name": "Hollyland LARK M2S",
    "source": "https://faq.hollyland.com/firmware-updates/video-solutions/pyro-7-ultra",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "hollyland-lark-m1",
    "type": "mic",
    "name": "Hollyland LARK M1",
    "source": "https://faq.hollyland.com/firmware-updates/video-solutions/pyro-7-ultra",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "hollyland-lark-150",
    "type": "mic",
    "name": "Hollyland LARK 150",
    "source": "https://faq.hollyland.com/firmware-updates/video-solutions/pyro-7-ultra",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "hollyland-lark-a1",
    "type": "mic",
    "name": "Hollyland LARK A1",
    "source": "https://faq.hollyland.com/firmware-updates/video-solutions/pyro-7-ultra",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-storm-80c",
    "type": "lamp",
    "name": "Aputure STORM 80c",
    "source": "https://aputure.com/en-US/pages/downloads",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-storm-400x",
    "type": "lamp",
    "name": "Aputure STORM 400x",
    "source": "https://help.aputure.com/en/storm-400x/technical-specifications-and-photometrics",
    "spec": {
      "modifierMount": "Bowens",
      "wattsMax": 500,
      "acRange": "100–240 VAC",
      "control": [
        "DMX/RDM",
        "CRMX",
        "Sidus Link"
      ],
      "headMassKg": 3.95,
      "controllerMassKg": 3,
      "dcBatteryCount": 2
    },
    "notes": "Голова и контроллер раздельны; для DC два аккумулятора одновременно по руководству Getting Started. Ограничения батарей/нагрузки не проверены.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "aputure-storm-700x",
    "type": "lamp",
    "name": "Aputure STORM 700x",
    "source": "https://aputure.com/en-US/pages/downloads",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-storm-1000c",
    "type": "lamp",
    "name": "Aputure STORM 1000c",
    "source": "https://aputure.com/en-US/pages/downloads",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-storm-1200x",
    "type": "lamp",
    "name": "Aputure STORM 1200x",
    "source": "https://aputure.com/en-US/pages/downloads",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-storm-xt52",
    "type": "lamp",
    "name": "Aputure STORM XT52",
    "source": "https://aputure.com/en-US/pages/downloads",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-ls-1200d-pro",
    "type": "lamp",
    "name": "Aputure LS 1200d Pro",
    "source": "https://aputure.com/en-US/pages/downloads",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-ls-600c-pro-ii",
    "type": "lamp",
    "name": "Aputure LS 600c Pro II",
    "source": "https://aputure.com/en-US/pages/downloads",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-ls-600x-pro",
    "type": "lamp",
    "name": "Aputure LS 600x Pro",
    "source": "https://aputure.com/en-US/pages/downloads",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-ls-300x",
    "type": "lamp",
    "name": "Aputure LS 300x",
    "source": "https://aputure.com/en-US/pages/downloads",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-ls-300d-ii",
    "type": "lamp",
    "name": "Aputure LS 300d II",
    "source": "https://aputure.com/en-US/pages/downloads",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-ls-c120d-ii",
    "type": "lamp",
    "name": "Aputure LS C120d II",
    "source": "https://aputure.com/en-US/pages/downloads",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-ls-60d",
    "type": "lamp",
    "name": "Aputure LS 60d",
    "source": "https://aputure.com/en-US/pages/downloads",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-ls-60x",
    "type": "lamp",
    "name": "Aputure LS 60x",
    "source": "https://aputure.com/en-US/pages/downloads",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-cf4-fresnel",
    "type": "modifier",
    "name": "Aputure CF4 Fresnel",
    "source": "https://aputure.com/EN-US/product-families/storm",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-cf7-fresnel",
    "type": "modifier",
    "name": "Aputure CF7 Fresnel",
    "source": "https://aputure.com/EN-US/product-families/storm",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-cf10-fresnel",
    "type": "modifier",
    "name": "Aputure CF10 Fresnel",
    "source": "https://aputure.com/EN-US/product-families/storm",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-cf12-fresnel",
    "type": "modifier",
    "name": "Aputure CF12 Fresnel",
    "source": "https://aputure.com/EN-US/product-families/storm",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-motorized-cf16-fresnel",
    "type": "modifier",
    "name": "Aputure Motorized CF16 Fresnel",
    "source": "https://aputure.com/EN-US/product-families/storm",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-light-dome-40",
    "type": "modifier",
    "name": "Aputure Light Dome 40",
    "source": "https://aputure.com/EN-US/product-families/storm",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-quick-dome-40",
    "type": "modifier",
    "name": "Aputure Quick Dome 40",
    "source": "https://aputure.com/EN-US/product-families/storm",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-quick-dome-60",
    "type": "modifier",
    "name": "Aputure Quick Dome 60",
    "source": "https://aputure.com/EN-US/product-families/storm",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-quick-dome-90",
    "type": "modifier",
    "name": "Aputure Quick Dome 90",
    "source": "https://aputure.com/EN-US/product-families/storm",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-lantern-30",
    "type": "modifier",
    "name": "Aputure Lantern 30",
    "source": "https://aputure.com/EN-US/product-families/storm",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-light-dome-150",
    "type": "modifier",
    "name": "Aputure Light Dome 150",
    "source": "https://aputure.com/EN-US/product-families/storm",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-lantern-180",
    "type": "modifier",
    "name": "Aputure Lantern 180",
    "source": "https://aputure.com/EN-US/product-families/storm",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-lantern-120",
    "type": "modifier",
    "name": "Aputure Lantern 120",
    "source": "https://aputure.com/EN-US/product-families/storm",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-cf12-barn-doors",
    "type": "modifier",
    "name": "Aputure CF12 Barn Doors",
    "source": "https://aputure.com/EN-US/product-families/storm",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "aputure-storm-parallel-beam-70",
    "type": "modifier",
    "name": "Aputure STORM Parallel Beam 70",
    "source": "https://aputure.com/EN-US/product-families/storm",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "arri-skypanel-x",
    "type": "lamp",
    "name": "ARRI SkyPanel X",
    "source": "https://www.arri.com/en/en/lighting",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "arri-skypanel-pro",
    "type": "lamp",
    "name": "ARRI SkyPanel Pro",
    "source": "https://www.arri.com/en/en/lighting",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "arri-orbiter",
    "type": "lamp",
    "name": "ARRI Orbiter",
    "source": "https://www.arri.com/en/en/lighting",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "arri-skypanel-s60-c",
    "type": "lamp",
    "name": "ARRI SkyPanel S60-C",
    "source": "https://www.arri.com/en/en/lighting",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "arri-skypanel-s120-c",
    "type": "lamp",
    "name": "ARRI SkyPanel S120-C",
    "source": "https://www.arri.com/en/en/lighting",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "arri-skypanel-s360-c",
    "type": "lamp",
    "name": "ARRI SkyPanel S360-C",
    "source": "https://www.arri.com/en/en/lighting",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "zoom-f3",
    "type": "recorder",
    "name": "Zoom F3",
    "source": "https://zoomcorp.com/manuals/f3-en/",
    "spec": {
      "audioIn": [
        "XLR"
      ],
      "audioInputCount": 2,
      "phantomOptions": [
        24,
        48
      ]
    },
    "notes": "Частичный паспорт. Проверить остальные параметры и точную ревизию по документации.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "zoom-f8n-pro",
    "type": "recorder",
    "name": "Zoom F8n Pro",
    "source": "https://zoomcorp.com/manuals/f8n_pro-en/",
    "spec": {
      "audioIn": [
        "XLR/TRS"
      ],
      "audioInputCount": 8,
      "media": [
        "SDHC",
        "SDXC"
      ],
      "mediaSlots": 2,
      "dcMinV": 9,
      "dcMaxV": 18,
      "battery": "AA"
    },
    "notes": "Штатный адаптер / EXT DC / AA; USB bus power не поддерживается. Уточнить фантомное питание и разъёмы.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "zoom-h6essential",
    "type": "recorder",
    "name": "Zoom H6essential",
    "source": "https://zoomcorp.com/en/gb/filmmakers/",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "zoom-h4essential",
    "type": "recorder",
    "name": "Zoom H4essential",
    "source": "https://zoomcorp.com/en/gb/filmmakers/",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "zoom-h2essential",
    "type": "recorder",
    "name": "Zoom H2essential",
    "source": "https://zoomcorp.com/en/gb/filmmakers/",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "zoom-h5studio",
    "type": "recorder",
    "name": "Zoom H5studio",
    "source": "https://zoomcorp.com/en/gb/filmmakers/",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "zoom-h6studio",
    "type": "recorder",
    "name": "Zoom H6studio",
    "source": "https://zoomcorp.com/en/gb/filmmakers/",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "r-de-wireless-micro",
    "type": "mic",
    "name": "RØDE Wireless Micro",
    "source": "https://rode.com/en-gb/microphones/wireless",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "r-de-wireless-go-gen-3",
    "type": "mic",
    "name": "RØDE Wireless GO (Gen 3)",
    "source": "https://rode.com/en-gb/microphones/wireless",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "r-de-wireless-pro",
    "type": "mic",
    "name": "RØDE Wireless PRO",
    "source": "https://rode.com/en-gb/microphones/wireless",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "r-de-interview-pro",
    "type": "mic",
    "name": "RØDE Interview PRO",
    "source": "https://rode.com/en-gb/microphones/wireless",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "r-de-wireless-me",
    "type": "mic",
    "name": "RØDE Wireless ME",
    "source": "https://rode.com/en-gb/microphones/wireless",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "r-de-wireless-me-tx",
    "type": "mic",
    "name": "RØDE Wireless ME TX",
    "source": "https://rode.com/en-gb/microphones/wireless",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "tentacle-sync-sync-e",
    "type": "timecode",
    "name": "Tentacle Sync SYNC E",
    "source": "https://tentaclesync.com/downloads",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "tentacle-sync-timebar",
    "type": "timecode",
    "name": "Tentacle Sync TIMEBAR",
    "source": "https://tentaclesync.com/downloads",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "tentacle-sync-track-e",
    "type": "recorder",
    "name": "Tentacle Sync TRACK E",
    "source": "https://tentaclesync.com/downloads",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "tilta-nucleus-nano-ii",
    "type": "focus",
    "name": "Tilta Nucleus Nano II",
    "source": "https://tilta.com/support/",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "tilta-hydra-alien",
    "type": "grip",
    "name": "Tilta Hydra Alien",
    "source": "https://tilta.com/shop/",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "tilta-hydra-arm-mini",
    "type": "grip",
    "name": "Tilta Hydra Arm Mini",
    "source": "https://tilta.com/shop/",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "tilta-mirage",
    "type": "mattebox",
    "name": "Tilta Mirage",
    "source": "https://tilta.com/shop/",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "tilta-mirage-pro",
    "type": "mattebox",
    "name": "Tilta Mirage Pro",
    "source": "https://tilta.com/shop/",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "dji-rs-4-pro",
    "type": "gimbal",
    "name": "DJI RS 4 Pro",
    "source": "https://www.dji.com/rs-4-pro",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "dji-rs-4",
    "type": "gimbal",
    "name": "DJI RS 4",
    "source": "https://repair.dji.com/help/content?customId=01700007633&lang=en&paperDocType=ARTICLE&re=US&spaceId=17",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "dji-rs-3-pro",
    "type": "gimbal",
    "name": "DJI RS 3 Pro",
    "source": "https://repair.dji.com/help/content?customId=01700007633&lang=en&paperDocType=ARTICLE&re=US&spaceId=17",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "dji-rs-3",
    "type": "gimbal",
    "name": "DJI RS 3",
    "source": "https://repair.dji.com/help/content?customId=01700007633&lang=en&paperDocType=ARTICLE&re=US&spaceId=17",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "dji-rs-2",
    "type": "gimbal",
    "name": "DJI RS 2",
    "source": "https://repair.dji.com/help/content?customId=01700007633&lang=en&paperDocType=ARTICLE&re=US&spaceId=17",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "dji-ronin-s",
    "type": "gimbal",
    "name": "DJI Ronin-S",
    "source": "https://repair.dji.com/help/content?customId=01700007633&lang=en&paperDocType=ARTICLE&re=US&spaceId=17",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "dji-focus-pro-motor",
    "type": "focus",
    "name": "DJI Focus Pro Motor",
    "source": "https://www.dji.com/rs-4-pro",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "dji-focus-pro-lidar",
    "type": "focus",
    "name": "DJI Focus Pro LiDAR",
    "source": "https://www.dji.com/rs-4-pro",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "manfrotto-super-clamp-035",
    "type": "grip",
    "name": "Manfrotto Super Clamp 035",
    "source": "https://www.manfrotto.com/global-uk/lighting/stands-arms-clamps/",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "manfrotto-black-light-boom",
    "type": "grip",
    "name": "Manfrotto Black Light Boom",
    "source": "https://www.manfrotto.com/global-uk/lighting/stands-arms-clamps/",
    "spec": {},
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "nikon-z9",
    "type": "camera",
    "name": "Nikon Z9",
    "source": "https://www.nikonusa.com/p/z-9/1669/overview",
    "spec": {
      "mount": "Z",
      "battery": "EN-EL18d",
      "videoOut": [
        "HDMI"
      ],
      "media": [
        "CFexpress Type B",
        "XQD"
      ],
      "mediaSlots": 2
    },
    "notes": "Другие EN-EL18 требуют проверки. Формат HDMI зависит от режима.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "nikon-z8",
    "type": "camera",
    "name": "Nikon Z8",
    "source": "https://www.nikonusa.com/p/z-8/1695/overview",
    "spec": {
      "mount": "Z",
      "battery": "EN-EL15c",
      "videoOut": [
        "HDMI"
      ],
      "media": [
        "CFexpress Type B",
        "XQD",
        "SD UHS-II"
      ],
      "mediaSlots": 2
    },
    "notes": "Класс носителя и формат HDMI зависят от режима.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "nikon-z7-ii",
    "type": "camera",
    "name": "Nikon Z7 II",
    "source": "https://www.nikonusa.com/content/webcam-utility",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "nikon-z7",
    "type": "camera",
    "name": "Nikon Z7",
    "source": "https://www.nikonusa.com/content/webcam-utility",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "nikon-z6-ii",
    "type": "camera",
    "name": "Nikon Z6 II",
    "source": "https://www.nikonusa.com/content/webcam-utility",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "nikon-z6",
    "type": "camera",
    "name": "Nikon Z6",
    "source": "https://www.nikonusa.com/content/webcam-utility",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "nikon-zf",
    "type": "camera",
    "name": "Nikon Zf",
    "source": "https://www.nikonusa.com/content/webcam-utility",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "nikon-zfc",
    "type": "camera",
    "name": "Nikon Zfc",
    "source": "https://www.nikonusa.com/content/webcam-utility",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "nikon-z50-ii",
    "type": "camera",
    "name": "Nikon Z50 II",
    "source": "https://www.nikonusa.com/content/webcam-utility",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "nikon-z50",
    "type": "camera",
    "name": "Nikon Z50",
    "source": "https://www.nikonusa.com/content/webcam-utility",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "nikon-z30",
    "type": "camera",
    "name": "Nikon Z30",
    "source": "https://www.nikonusa.com/content/webcam-utility",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "nikon-z5-ii",
    "type": "camera",
    "name": "Nikon Z5 II",
    "source": "https://www.nikonusa.com/content/webcam-utility",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "nikon-z5",
    "type": "camera",
    "name": "Nikon Z5",
    "source": "https://www.nikonusa.com/content/webcam-utility",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "nikon-d850",
    "type": "camera",
    "name": "Nikon D850",
    "source": "https://www.nikonusa.com/content/webcam-utility",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "nikon-d780",
    "type": "camera",
    "name": "Nikon D780",
    "source": "https://www.nikonusa.com/content/webcam-utility",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "sony-fe-pz-16-35mm-f4-g",
    "type": "lens",
    "name": "Sony FE PZ 16-35mm F4 G",
    "source": "https://www.sony.com/en-lb/electronics/movie-lens",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "sony-fe-24mm-f2-8-g",
    "type": "lens",
    "name": "Sony FE 24mm F2.8 G",
    "source": "https://www.sony.com/en-lb/electronics/movie-lens",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "sony-fe-35mm-f1-4-gm",
    "type": "lens",
    "name": "Sony FE 35mm F1.4 GM",
    "source": "https://www.sony.com/en-lb/electronics/movie-lens",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "sony-fe-70-200mm-f4-macro-g-oss-ii",
    "type": "lens",
    "name": "Sony FE 70-200mm F4 Macro G OSS II",
    "source": "https://www.sony.com/en-lb/electronics/movie-lens",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "sony-e-70-350mm-f4-5-6-3-g-oss",
    "type": "lens",
    "name": "Sony E 70-350mm F4.5-6.3 G OSS",
    "source": "https://www.sony.com/en-lb/electronics/movie-lens",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "sony-e-pz-16-50mm-f3-5-5-6-oss-ii",
    "type": "lens",
    "name": "Sony E PZ 16-50mm F3.5-5.6 OSS II",
    "source": "https://www.sony.com/en-lb/electronics/movie-lens",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "sony-fe-24-70mm-f2-8-gm",
    "type": "lens",
    "name": "Sony FE 24-70mm F2.8 GM",
    "source": "https://electronics.sony.com/g-master-lenses",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "sony-fe-16-35mm-f2-8-gm-ii",
    "type": "lens",
    "name": "Sony FE 16-35mm F2.8 GM II",
    "source": "https://electronics.sony.com/g-master-lenses",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "sony-fe-70-200mm-f2-8-gm-oss-ii",
    "type": "lens",
    "name": "Sony FE 70-200mm F2.8 GM OSS II",
    "source": "https://electronics.sony.com/g-master-lenses",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "sony-fe-12-24mm-f2-8-gm",
    "type": "lens",
    "name": "Sony FE 12-24mm F2.8 GM",
    "source": "https://electronics.sony.com/g-master-lenses",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "sony-fe-24-70mm-f2-8-gm-ii",
    "type": "lens",
    "name": "Sony FE 24-70mm F2.8 GM II",
    "source": "https://www.sony.com/electronics/support/articles/DITU26200501",
    "spec": {
      "mount": "E"
    },
    "notes": "Частичный паспорт. Проверить остальные параметры и точную ревизию по документации.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "smallrig-vb50-3579",
    "type": "extBattery",
    "name": "SmallRig VB50 (3579)",
    "source": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "smallrig-vb99-3580",
    "type": "extBattery",
    "name": "SmallRig VB99 (3580)",
    "source": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
    "spec": {
      "capacityWh": 99
    },
    "notes": "Частичный паспорт. Проверить остальные параметры и точную ревизию по документации.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "smallrig-vb155-3581",
    "type": "extBattery",
    "name": "SmallRig VB155 (3581)",
    "source": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "manfrotto-504x-fluid-video-head",
    "type": "tripod",
    "name": "Manfrotto 504X Fluid Video Head",
    "source": "https://www.manfrotto.com/global-en/camera-video-supports/tripod-heads/",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "manfrotto-nitrotech-608-fluid-video-head",
    "type": "tripod",
    "name": "Manfrotto Nitrotech 608 Fluid Video Head",
    "source": "https://www.manfrotto.com/global-en/camera-video-supports/tripod-heads/",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "manfrotto-nitrotech-612-fluid-video-head",
    "type": "tripod",
    "name": "Manfrotto Nitrotech 612 Fluid Video Head",
    "source": "https://www.manfrotto.com/global-en/camera-video-supports/tripod-heads/",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "sennheiser-mkh-416",
    "type": "mic",
    "name": "Sennheiser MKH 416",
    "source": "https://docs.cloud.sennheiser.com/en-us/portal/index.html",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "sennheiser-mkh-418-s",
    "type": "mic",
    "name": "Sennheiser MKH 418-S",
    "source": "https://docs.cloud.sennheiser.com/en-us/portal/index.html",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "sennheiser-mke-600",
    "type": "mic",
    "name": "Sennheiser MKE 600",
    "source": "https://docs.cloud.sennheiser.com/en-us/portal/index.html",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "sennheiser-ew-d",
    "type": "mic",
    "name": "Sennheiser EW-D",
    "source": "https://docs.cloud.sennheiser.com/en-us/portal/index.html",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "sennheiser-ew-dx",
    "type": "mic",
    "name": "Sennheiser EW-DX",
    "source": "https://docs.cloud.sennheiser.com/en-us/portal/index.html",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "sennheiser-ew-dp",
    "type": "mic",
    "name": "Sennheiser EW-DP",
    "source": "https://docs.cloud.sennheiser.com/en-us/portal/index.html",
    "spec": {},
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": null,
    "status": "indexed"
  },
  {
    "id": "nikon-en-el15c",
    "type": "battery",
    "name": "Nikon EN-EL15c",
    "source": "https://www.nikonusa.com/p/en-el15c-rechargeable-li-ion-battery/27213/overview",
    "spec": {
      "battery": "EN-EL15c"
    },
    "notes": "Частичный паспорт. Проверить совместимость точной ревизии и режима записи/питания.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "sony-npf570",
    "type": "battery",
    "name": "Sony NP-F570",
    "source": "https://www.sony.com/electronics/support/product/np-f570/manuals",
    "spec": {
      "battery": "NP-F570"
    },
    "notes": "Частичный паспорт. Проверить совместимость точной ревизии и режима записи/питания.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "angelbird-av-pro-sd-v90-256",
    "type": "media",
    "name": "Angelbird AV PRO SD V90 256 GB",
    "source": "https://www.angelbird.com/prod/av-pro-sd-v90-mk2-2400/?preselect=AVP256SDMK2V90",
    "spec": {
      "mediaType": "SD UHS-II",
      "capacityGB": 256,
      "speedClass": "V90"
    },
    "notes": "Частичный паспорт. Проверить совместимость точной ревизии и режима записи/питания.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "angelbird-av-pro-cfast-1tb",
    "type": "media",
    "name": "Angelbird AV PRO CF CFast 2.0 1 TB",
    "source": "https://www.angelbird.com/downloads/av-pro-cf-1350/",
    "spec": {
      "mediaType": "CFast 2.0",
      "capacityGB": 1000
    },
    "notes": "Частичный паспорт. Проверить совместимость точной ревизии и режима записи/питания.",
    "checked": "2026-12-08",
    "status": "partial"
  },
  {
    "id": "canon-lp-e6n",
    "type": "battery",
    "name": "Canon LP-E6N",
    "source": "https://www.usa.canon.com/support/p/eos-r?subtab=downloads-software",
    "spec": {
      "battery": "LP-E6N",
      "family": "LP-E6"
    },
    "notes": "Семейство не означает подтверждение совместимости с каждой камерой.",
    "status": "partial",
    "checked": "2026-12-09"
  },
  {
    "id": "canon-lp-e6nh",
    "type": "battery",
    "name": "Canon LP-E6NH",
    "source": "https://www.usa.canon.com/shop/p/battery-pack-lp-e6nh",
    "spec": {
      "battery": "LP-E6NH",
      "family": "LP-E6"
    },
    "notes": "Проверить поддержку конкретной камерой; не считать автоматически эквивалентом LP-E6.",
    "status": "partial",
    "checked": "2026-12-09"
  },
  {
    "id": "sony-npf970",
    "type": "battery",
    "name": "Sony NP-F970",
    "source": "https://www.sony.com/electronics/support/batteries/np-f970",
    "spec": {
      "battery": "NP-F970",
      "family": "NP-F"
    },
    "notes": "Точные ёмкость и ток по паспорту ещё сверить.",
    "status": "partial",
    "checked": "2026-12-09"
  },
  {
    "id": "sony-cea-g160t",
    "type": "media",
    "name": "Sony CEA-G160T",
    "source": "https://electronics.sony.com/imaging/imaging-accessories/media/p/ceag160t?sku=ceag160t",
    "spec": {
      "mediaType": "CFexpress Type A",
      "capacityGB": 160,
      "maxWriteMBps": 700
    },
    "notes": "700 МБ/с — заявленная максимальная скорость, не гарантия непрерывной записи.",
    "status": "partial",
    "checked": "2026-12-09"
  },
  {
    "id": "sony-cea-g80t",
    "type": "media",
    "name": "Sony CEA-G80T",
    "source": "https://www.sony.com/en-ae/electronics/xqd-memory-cards/cea-g-series/specifications",
    "spec": {
      "mediaType": "CFexpress Type A",
      "capacityGB": 80,
      "maxWriteMBps": 700
    },
    "notes": "Сверить VPG и поддерживаемый режим записи.",
    "status": "partial",
    "checked": "2026-12-09"
  }
]);
if(typeof module!=="undefined")module.exports=SetBuilderCatalog;
