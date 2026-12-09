/* Manufacturer-backed seed catalogue. Partial fields only; no certification. */
const SetBuilderCatalog=(function catalogAPI(models){
 const S=typeof SetBuilderStandards!=="undefined"?SetBuilderStandards:require('./standards.js');
 const designs=[{"id":"sigma-cine-18-35-t2","source":"https://www.sigma-global.com/en/cine-lenses/high-speed-zoom/18_35_2/","spec":{"coverage":"Super 35","imageCircleMm":28.4,"focalRange":[18,35],"aperture":"T2","opticType":["zoom","spherical"]}},{"id":"sigma-cine-35-t15","source":"https://www.sigma-global.com/en/cine-lenses/ff-high-speed-prime/35_15/","spec":{"coverage":"Full Frame","imageCircleMm":43.3,"focalRange":[35,35],"aperture":"T1.5","opticType":["prime","spherical"]}},{"id":"arri-signature-prime-47","source":"https://www.arri.com/en/cine-lenses/signature-lenses/signature-primes-zooms/signature-primes/technical-data-signature-prime","spec":{"coverage":"Large Format","focalRange":[47,47],"aperture":"T1.8","opticType":["prime","spherical"]}},{"id":"arri-alexa-35-body","source":"https://www.arri.com/en/camera-systems/cameras/alexa-35","spec":{"coverage":"Super 35","activeAreaMm":[28,19.2],"coverageMode":"4.6K 3:2 Open Gate","sensorModes":[{"id":"open-gate","label":"4.6K 3:2 Open Gate","activeAreaMm":[28,19.2]}]}},{"id":"arri-alexa-mini-lf-body","source":"https://www.arri.com/en/camera-systems/cameras/alexa-mini-lf","spec":{"coverage":"Large Format","activeAreaMm":[36.7,25.54],"coverageMode":"LF Open Gate","sensorModes":[{"id":"open-gate","label":"LF Open Gate","activeAreaMm":[36.7,25.54]}]}}];
 const designMap=new Map(designs.map(d=>[d.id,d]));
 // Direction-specific video standards, not recording resolutions. The two ATEM Mini Pro variants share these published HDMI tables.
 const hdProgressive=["1080p23.98","1080p24","1080p25","1080p29.97","1080p30","1080p50","1080p59.94","1080p60"];
 const hdInput=["720p50","720p59.94","720p60",...hdProgressive,"1080i50","1080i59.94","1080i60"];
 for(const m of models.filter(x=>["blackmagic-atem-mini-pro","blackmagic-atem-mini-pro-iso"].includes(x.id))){
  const source="https://www.blackmagicdesign.com/nl/products/atemmini/techspecs";
  const evidence={url:source,kind:"manufacturer",date:"2026-12-09"};
  m.spec={...m.spec,formats:[...hdInput],videoInputFormats:[...hdInput],videoOutputFormats:[...hdProgressive]};
  m.fieldSources={...m.fieldSources,formats:evidence,videoInputFormats:evidence,videoOutputFormats:evidence};
  const port=(id,dir,formats)=>({id,dir,domain:"video",connector:"HDMI A",protocol:"HDMI",formats:[...formats],formatsComplete:true,source,sourceKind:"manufacturer",checked:"2026-12-09"});
  const previous=m.ports||[];
  const primary=previous.filter(p=>p.domain==="video");
  m.ports=primary.length?previous.map(p=>p.domain==="video"?{...p,...port(p.id,p.dir,p.dir==="in"?hdInput:hdProgressive)}:p):[...Array.from({length:4},(_,i)=>port("hdmi-in-"+(i+1),"in",hdInput)),port("hdmi-out","out",hdProgressive)];
  // Old ISO fallback uses video-in/out IDs; preserve those for saved graph templates.
  if(m.id.endsWith("-iso")&&!primary.length)m.ports=m.ports.map(p=>({...p,id:p.dir==="in"?p.id.replace("hdmi-in-","video-in-"):"video-out-1"}));
  m.checked="2026-12-09";
 }

 // Mars 400S Pro II direction-specific published video mode tables; not a conversion matrix.
 const marsSource="https://www.hollyland.com/product/mars-400s-pro-ii";
 const marsEvidence={url:marsSource,kind:"manufacturer",date:"2026-12-09"};
 const marsHDMIIn=["720p50","720p59.94","720p60","1080i50","1080i59.94","1080i60",...hdProgressive];
 const marsHDMIOut=["720p50","720p60","1080i50","1080i60","1080p24","1080p25","1080p30","1080p50","1080p60"];
 for(const m of models.filter(x=>["mars400s-ii-tx","mars400s-ii-rx"].includes(x.id))){
  const tx=m.id.endsWith("-tx"),key=tx?"videoInputFormats":"videoOutputFormats";
  m.spec={...m.spec,[key]:tx?[...marsHDMIIn]:[...marsHDMIOut],videoFormatScope:tx?"HDMI input only":"HDMI output only"};
  m.fieldSources={...m.fieldSources,[key]:marsEvidence,videoFormatScope:marsEvidence};m.checked="2026-12-09";
 }
 // Inherited optical/body data is stored once; actual mount configuration remains a separate instance/SKU.
 for(const m of models){if(m.designRef){const d=designMap.get(m.designRef);if(!d)throw Error("Unknown design");m.spec={...d.spec,...m.spec};m.fieldSources={...Object.fromEntries(Object.keys(d.spec).map(k=>[k,{url:d.source,kind:"manufacturer",date:"2026-12-09"}])),...m.fieldSources}}}
 const T=(function taxonomyAPI(){
 const groups={
 camera:["Камера","camera,lens,lensAdapter,filter,mattebox,focus,hand,monitor,tx,rx,director,playback,monitorMount,txMount,receiverMount,directorStand,gearRing,rods,plate,tripod,gimbal".split(",")],
 lighting:["Свет","lamp,modifier,stand,adapter,sandbag".split(",")],
 audio:["Звук","mic,recorder,headphones,audioCable,audioPower,audioMedia,micMount,wind".split(",")],
 broadcast:["Трансляция","switcher,router,converter,capture,encoder,control,network".split(",")],
 power:["Питание","battery,extBattery,charger,extCharger,extPlate,distribution,dcCable,monitorPower,txPower,rxPower,directorPower,playPower,focusPower,handPower,lightPower".split(",")],
 storage:["Носители и DIT","media,ssd,usb,ssdMount,playMedia,computer".split(",")],
 grip:["Грип и механика","grip".split(",")],
 comms:["Связь и синхронизация","intercom,timecode".split(",")],
 cables:["Кабели","cable,videoCable".split(",")],
 other:["Прочее",["custom"]]
 };
 // Keep original type IDs stable for imported projects. Subclass and record kind are separate dimensions.
 function classify(m){
  const id=m.id,t=m.type;let group=Object.keys(groups).find(k=>groups[k][1].includes(t))||"other",subtype=t,kind="device";
  if(t==="camera"){
   subtype=/^nikon-|^sony-a[0-9]/.test(id)?"mirrorless":/studio-camera|ursa-broadcast|alexa-35-live/.test(id)?"studio":id==="sony-fr7"?"ptz":"cinema";
   if(/pyxis|ursa-cine|venice-2|alexa-mini-lf|alexa-35/.test(id))kind="variant-sensitive";
  }
  if(t==="lens")subtype=/[0-9]+[-–][0-9]+mm|sigma-1835|nikon-2470|sony-1655/.test(id)?"zoom":"prime";
  if(t==="mic"){subtype=/lark|wireless|ew-d/.test(id)?"wireless-audio":/interview-pro/.test(id)?"handheld":"shotgun";if(/lark|wireless|ew-d/.test(id)&&!id.endsWith("-tx"))kind=/ew-d/.test(id)?"family":"kit-variant";if(id.endsWith("-tx"))subtype="audio-transmitter";}
  if(t==="intercom")kind="kit-variant";
  if(t==="monitor")subtype=/hollyland/.test(id)?"wireless-monitor":/atomos/.test(id)?"monitor-recorder":"field-monitor";
  if(t==="tripod"&&/fluid-video-head/.test(id))subtype="tripod-head";
  if(t==="focus"){subtype=/lidar/.test(id)?"focus-sensor":/motor/.test(id)?"focus-motor":"focus-system";if(subtype==="focus-system")kind="kit-variant";}
  if(t==="modifier")subtype=/fresnel|parallel-beam/.test(id)?"optical-modifier":/barn-doors/.test(id)?"barn-doors":"soft-modifier";
  if(t==="lamp")subtype=/skypanel/.test(id)?"panel":"point-source";
  if(t==="extBattery")subtype="v-mount";
  if(t==="media")subtype=m.spec.mediaType||"recording-media";
  if(t==="capture")subtype=/decklink/.test(id)?"pcie-capture":"external-capture";
  if(t==="grip")subtype=/clamp/.test(id)?"clamp":/boom/.test(id)?"boom":"vehicle-rig";
  if(t==="router")subtype="video-matrix";
  return {group,subtype,kind};
 }
 const req={
 camera:["mount","coverage","videoOut","audioIn","control","battery","dcMinV","dcMaxV","media","mediaSlots","recordModes","massKg","mountPoints"],
 lensAdapter:["lensMount","cameraMount","adapterKind","compatibleModels","massKg"],
 lens:["mount","coverage","focalRange","aperture","filterDiameter|filterType","focusControl","massKg"],
 monitor:["videoIn","videoOut","formats","battery","dcMinV","dcMaxV","wattsMax","mountPoints","loop"],
 tx:["videoIn","videoOut","radio","formats","battery","dcMinV","dcMaxV","wattsMax|wattsTypicalUpper","massKg","loop","mountPoints"],
 rx:["videoOut","radio","formats","battery","dcMinV","dcMaxV","wattsMax|wattsTypicalUpper","massKg","mountPoints"],
 lamp:["lightType","wattsMax","powerInput|acRange","modifierMount","control","headMassKg|massKg","environment","mountPoints"],
 modifier:["modifierMount","dimensionsMm","massKg","compatibleModels","loadLimits"],
 stand:["standMount","loadLimits","heightRange","massKg"],
 mic:["audioOut","powerInput|phantomRequired","massKg","mountPoints","includedItems"],
 recorder:["audioIn","audioInputCount","recordModes","media","battery","powerInput","massKg","phantomOptions|plugInPowerV"],
 battery:["battery","capacityWh","nominalV","minV","maxV","maxA","chargers"],
 extBattery:["mount","capacityWh","nominalV","powerOutputs","minV","maxV","maxWatts","chargers","massKg"],
 media:["mediaType","capacityGB","minSustainedMBps","approvedModes","reader"],
 switcher:["videoIn","videoOut","videoInputCount","videoOutputCount","formats","powerInput","control","recordModes"],
 playback:["videoIn","videoOut","formats","media","recordModes","powerInput","control"],
 router:["videoIn","videoOut","videoInputCount","videoOutputCount","formats","powerInput","control"],
 converter:["videoIn","videoOut","formats","powerInput","loop"],
 capture:["videoIn","videoOut","formats","hostInterface","powerInput"],
 encoder:["videoIn","formats","network","recordModes","powerInput"],
 director:["videoIn","videoOut","formats","powerInput","mountPoints"],
 control:["control","compatibleModels","powerInput","interfaces"],
 intercom:["radio","battery","batteryLifeMin","chargers","includedItems"],
 timecode:["formats","interfaces","battery","batteryLifeMin","syncModes"],
 focus:["mountPoints","control","powerInput","compatibleModels","includedItems"],
 grip:["mountPoints","loadLimits","massKg","dimensionsMm","environment"],
 mattebox:["mountPoints","filterType","massKg","coverage"],
 gimbal:["loadLimits","mountPoints","control","battery","batteryLifeMin","includedItems"],
 tripod:["mountPoints","loadLimits","massKg","heightRange"],
 cable:["endA","endB","protocol","lengthM","bandwidth","maxA"],
 filter:["filterType","dimensionsMm","density","mountPoints"],
 distribution:["powerInput","powerOutputs","maxWatts","minV","maxV"],
 network:["interfaces","network","powerInput"],
 computer:["interfaces","storage","powerInput","system"],
 ssd:["mediaType","capacityGB","minSustainedMBps","interfaces","approvedModes"],
 charger:["compatibleModels","powerInput","powerOutputs"],extCharger:["compatibleModels","powerInput","powerOutputs"],
 };
 function audit(m){
  const fields=req[m.type]||["interfaces","powerInput","mountPoints","includedItems","environment"];
  return fields.map(key=>{const ks=key.split("|"),k=ks.find(k=>Object.hasOwn(m.spec,k)&&m.spec[k]!==null&&m.spec[k]!==""&&(!Array.isArray(m.spec[k])||m.spec[k].length>0));const src=k&&m.fieldSources?.[k];return {key,field:k||ks[0],value:k?m.spec[k]:null,status:k?(src?"sourced":"legacy"):"missing",source:src||null}})
 }
 return {groups,classify,audit,requirements:req};
})();
 const byId=new Map(models.map(x=>[x.id,x]));
 const get=id=>byId.get(id);
 function adaptersFor(camera,lens){if(!camera||!lens||camera.type!=="camera"||lens.type!=="lens"||!S.resolve("mount",camera.spec.mount)||!S.resolve("mount",lens.spec.mount))return [];return models.filter(m=>m.type==="lensAdapter"&&S.equal("mount",m.spec.cameraMount,camera.spec.mount)===true&&S.equal("mount",m.spec.lensMount,lens.spec.mount)===true);}
 function opticsFor(camera){if(!camera||camera.type!=="camera")return [];return models.filter(m=>m.type==="lens"&&S.resolve("mount",m.spec.mount)).map(lens=>({lens,direct:S.equal("mount",camera.spec.mount,lens.spec.mount)===true,adapters:adaptersFor(camera,lens),coverage:S.coverage(camera,lens)})).filter(x=>x.direct||x.adapters.length);}
 function standardRefs(m,ports){return S.refs(m,ports);}
 function matchingStandard(key){return models.filter(m=>standardRefs(m).refs.includes(key));}
 const find=(q="",type="")=>models.filter(x=>(!type||type===x.type)&&`${x.name} ${x.notes}`.toLowerCase().includes(q.toLowerCase()));
 function cablesFor(a,b){if(!a||!b||a.dir!=="out"||b.dir!=="in"||a.domain!==b.domain||!a.protocol||!S.protocolSame(a.protocol,b.protocol,a.domain)||!["video","audio","data","control"].includes(a.domain))return [];
 return models.filter(m=>m.type==="cable"&&S.protocolSame(m.spec.protocol,a.protocol,a.domain)&&((S.same("connector",m.spec.endA,a.connector)&&S.same("connector",m.spec.endB,b.connector))||(S.same("connector",m.spec.endB,a.connector)&&S.same("connector",m.spec.endA,b.connector)))&&["endA","endB","protocol"].every(k=>m.fieldSources?.[k])).sort((x,y)=>(x.spec.lengthM??Infinity)-(y.spec.lengthM??Infinity));
 }
 function check(a,b,domain){
  if(!a||!b)return {status:"unknown",text:"Нужны точные модели обоих устройств"};
  const x=a.spec,y=b.spec;
  function match(k,v,label){return !k||!v?{status:"unknown",text:label+": нет данных"}:k===v?{status:"partial",text:label+": совпадает; остальные ограничения проверить"}:{status:"conflict",text:label+": "+k+" ≠ "+v+"; нужен проверенный переходник или замена"}}
  if(domain==="mechanical"){if([a.type,b.type].includes("lens")&&[a.type,b.type].includes("camera")){const cam=a.type==="camera"?a:b,lens=a.type==="lens"?a:b;if(!cam.spec.mount||!lens.spec.mount)return {status:"unknown",text:"Байонет не указан"};if(!S.same("mount",cam.spec.mount,lens.spec.mount)){const options=adaptersFor(cam,lens);return {status:"conflict",text:"Прямой байонет не совпадает. "+(options.length?"Кандидаты адаптеров: "+options.map(m=>m.name).join("; ")+".":"Подтверждённый кандидат адаптера не найден.")}}const cov=S.coverage(cam,lens);return {status:cov.status==="conflict"?"conflict":"partial",text:"Байонет совпадает; "+cov.text}}if([a.type,b.type].includes("modifier")&&[a.type,b.type].includes("lamp"))return S.same("modifier",x.modifierMount,y.modifierMount)?{status:"partial",text:"Группа крепления совпадает; проверить конкретный модификатор и нагрузку"}:match(x.modifierMount,y.modifierMount,"Крепление модификатора");}
  if(domain==="power"&&[a.type,b.type].includes("battery")&&[a.type,b.type].includes("camera"))return match(x.battery,y.battery,"Тип штатного аккумулятора");
  if(domain==="signal"){
   if(a.type==="tx"&&b.type==="rx")return match(x.radio,y.radio,"Семейство радиосистемы");
   const out=x.videoOut||x.audioOut,inp=y.videoIn||y.audioIn;
   if(out&&inp){const common=out.filter(i=>inp.some(j=>S.protocolSame(i,j,"video")));return common.length?{status:"partial",text:"Общий интерфейс: "+common.join(", ")+"; кабель, формат и настройки проверить"}:{status:"conflict",text:"Нет общего интерфейса; требуется проверенный преобразователь"}}
  }
  return {status:"unknown",text:"Недостаточно данных для этой связи"};
 }
 return {models,get,find,check,cablesFor,standards:S,standardRefs,matchingStandard,adaptersFor,opticsFor,designs,groups:T.groups,classify:T.classify,audit:T.audit,requirements:T.requirements};
})([
  {
    "id": "bmpcc6kg2",
    "type": "camera",
    "name": "Blackmagic Pocket Cinema Camera 6K G2",
    "source": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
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
      "dcMaxV": 20,
      "audioIn": [
        "Mini XLR",
        "3.5mm"
      ],
      "audioInputCount": 3,
      "phantomOptions": [
        48
      ],
      "recordModes": [
        "BRAW CBR 3:1/5:1/8:1/12:1",
        "BRAW CQ Q0/Q1/Q3/Q5",
        "ProRes 422 HQ/422/LT/Proxy"
      ],
      "control": [
        "Bluetooth",
        "USB PTP",
        "HDMI ATEM"
      ],
      "batteryLifeMin": 60,
      "batteryLifeCondition": "6K RAW 24fps CFast, экран 50%"
    },
    "notes": "Два физических слота и отдельный USB-C для внешнего диска. Режим записи и одобренный носитель сверяются отдельно. Не переносить паспорт на оригинальную 6K 2019.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "audioIn": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioInputCount": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "phantomOptions": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "recordModes": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "control": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dcMinV": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dcMaxV": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "media": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mediaSlots": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "batteryLifeMin": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "batteryLifeCondition": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "hdmi-out",
        "dir": "out",
        "domain": "video",
        "connector": "HDMI A",
        "protocol": "HDMI",
        "formats": [
          "1080p24",
          "1080p25",
          "1080p30",
          "1080p50",
          "1080p60"
        ],
        "source": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09",
        "formatsComplete": false
      },
      {
        "id": "dc-in",
        "dir": "in",
        "domain": "power",
        "connector": "2-pin locking DC",
        "protocol": "DC",
        "minV": 12,
        "maxV": 20,
        "maxA": null,
        "source": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "NP-F570",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "maxA": null,
        "source": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "mini-xlr-1",
        "dir": "in",
        "domain": "audio",
        "connector": "Mini XLR",
        "protocol": "analog audio",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "mini-xlr-2",
        "dir": "in",
        "domain": "audio",
        "connector": "Mini XLR",
        "protocol": "analog audio",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "mic-in",
        "dir": "in",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "headphones",
        "dir": "out",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-c",
        "dir": "out",
        "domain": "data",
        "connector": "USB-C",
        "protocol": "USB",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "EF",
        "protocol": "EF",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "bmpcc6kpro",
    "type": "camera",
    "name": "Blackmagic Pocket Cinema Camera 6K Pro",
    "source": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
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
      "dcMaxV": 20,
      "audioIn": [
        "Mini XLR",
        "3.5mm"
      ],
      "audioInputCount": 3,
      "phantomOptions": [
        48
      ],
      "recordModes": [
        "BRAW CBR 3:1/5:1/8:1/12:1",
        "BRAW CQ Q0/Q1/Q3/Q5",
        "ProRes 422 HQ/422/LT/Proxy"
      ],
      "control": [
        "Bluetooth",
        "USB PTP",
        "HDMI ATEM"
      ],
      "batteryLifeMin": 60,
      "batteryLifeCondition": "6K RAW 24fps CFast, экран 50%"
    },
    "notes": "Два физических слота и отдельный USB-C для внешнего диска. Режим записи и одобренный носитель сверяются отдельно. Не переносить паспорт на оригинальную 6K 2019.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "audioIn": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioInputCount": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "phantomOptions": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "recordModes": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "control": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dcMinV": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dcMaxV": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "media": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mediaSlots": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "batteryLifeMin": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "batteryLifeCondition": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "hdmi-out",
        "dir": "out",
        "domain": "video",
        "connector": "HDMI A",
        "protocol": "HDMI",
        "formats": [
          "1080p24",
          "1080p25",
          "1080p30",
          "1080p50",
          "1080p60"
        ],
        "source": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09",
        "formatsComplete": false
      },
      {
        "id": "dc-in",
        "dir": "in",
        "domain": "power",
        "connector": "2-pin locking DC",
        "protocol": "DC",
        "minV": 12,
        "maxV": 20,
        "maxA": null,
        "source": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "NP-F570",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "maxA": null,
        "source": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "mini-xlr-1",
        "dir": "in",
        "domain": "audio",
        "connector": "Mini XLR",
        "protocol": "analog audio",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "mini-xlr-2",
        "dir": "in",
        "domain": "audio",
        "connector": "Mini XLR",
        "protocol": "analog audio",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "mic-in",
        "dir": "in",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "headphones",
        "dir": "out",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-c",
        "dir": "out",
        "domain": "data",
        "connector": "USB-C",
        "protocol": "USB",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "EF",
        "protocol": "EF",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpocketcinemacamera/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "nikon-z6iii",
    "type": "camera",
    "name": "Nikon Z6III",
    "source": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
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
      ],
      "coverage": "Full Frame",
      "sensorMm": [
        35.9,
        23.9
      ],
      "sensorResolution": [
        6048,
        4032
      ],
      "massKg": 0.67,
      "massCondition": "body only",
      "massReadyKg": 0.76,
      "dimensionsMm": [
        138.5,
        101.5,
        74
      ],
      "mountPoints": [
        "1/4-20"
      ],
      "videoOutputCount": 1,
      "audioIn": [
        "3.5mm"
      ],
      "audioInputCount": 1,
      "control": [
        "Wi-Fi",
        "Bluetooth",
        "Nikon remote"
      ],
      "supportedBatteries": [
        "EN-EL15c",
        "EN-EL15b",
        "EN-EL15a"
      ],
      "powerInput": [
        "EN-EL15c",
        "EH-8P via UC-E25",
        "EH-5d/c/b via EP-5B"
      ],
      "mediaSlots": 2,
      "slotLayout": [
        "CFexpress B / XQD",
        "SD"
      ],
      "recordModes": [
        "N-RAW 12 bit",
        "ProRes RAW HQ 12 bit",
        "ProRes 422 HQ 10 bit",
        "H.265 8/10 bit",
        "H.264 8 bit"
      ],
      "recordResolutions": [
        "6048x3402 RAW up to 60p",
        "3984x2240 RAW up to 120p",
        "3840x2160 up to 120p"
      ],
      "environment": "−10…40 °C; ≤85% RH no condensation"
    },
    "notes": "Разъёмы корпуса и режимы внутренней записи; форматы HDMI и скорости носителей проверяются отдельно. Размер физического сенсора не равен активной области всех режимов.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "sensorMm": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "sensorResolution": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massCondition": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massReadyKg": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dimensionsMm": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mountPoints": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoConnector": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioIn": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioInputCount": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "control": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "supportedBatteries": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerInput": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "media": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mediaSlots": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "slotLayout": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "recordModes": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "recordResolutions": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "environment": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "hdmi-out",
        "dir": "out",
        "domain": "video",
        "connector": "HDMI A",
        "protocol": "HDMI",
        "formats": [],
        "formatsComplete": false,
        "source": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "mic-in",
        "dir": "in",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "headphones",
        "dir": "out",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-c",
        "dir": "out",
        "domain": "data",
        "connector": "USB-C",
        "protocol": "USB",
        "source": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "accessory",
        "dir": "in",
        "domain": "control",
        "connector": "Nikon accessory terminal",
        "protocol": "Nikon remote",
        "source": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "EN-EL15c",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "source": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "Z",
        "protocol": "Z",
        "source": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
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
      "videoConnector": "HDMI Type D",
      "coverage": "APS-C",
      "videoOutputCount": 1,
      "formats": [
        "2160p59.94",
        "2160p50",
        "2160p29.97",
        "2160p25",
        "2160p23.98",
        "1080p59.94",
        "1080p50",
        "1080p23.98",
        "1080i59.94",
        "1080i50"
      ],
      "recordModes": [
        "XAVC HS",
        "XAVC S",
        "XAVC S-I"
      ]
    },
    "notes": "HDMI-форматы отдельно от внутренней записи; остальные разъёмы и режимы требуют сверки.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://www.sony.com/electronics/support/e-mount-body-ilce-6000-series/ilce-6700/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://www.sony.com/electronics/support/e-mount-body-ilce-6000-series/ilce-6700/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://www.sony.com/electronics/support/e-mount-body-ilce-6000-series/ilce-6700/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://www.sony.com/electronics/support/e-mount-body-ilce-6000-series/ilce-6700/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoConnector": {
        "url": "https://www.sony.com/electronics/support/e-mount-body-ilce-6000-series/ilce-6700/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://www.sony.com/electronics/support/e-mount-body-ilce-6000-series/ilce-6700/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "formats": {
        "url": "https://www.sony.com/electronics/support/e-mount-body-ilce-6000-series/ilce-6700/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "recordModes": {
        "url": "https://www.sony.com/electronics/support/e-mount-body-ilce-6000-series/ilce-6700/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "hdmi-out",
        "dir": "out",
        "domain": "video",
        "connector": "HDMI D",
        "protocol": "HDMI",
        "formats": [
          "2160p59.94",
          "2160p50",
          "2160p29.97",
          "2160p25",
          "2160p23.98",
          "1080p59.94",
          "1080p50",
          "1080p23.98",
          "1080i59.94",
          "1080i50"
        ],
        "formatsComplete": false,
        "source": "https://www.sony.com/electronics/support/e-mount-body-ilce-6000-series/ilce-6700/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "NP-FZ100",
        "protocol": "DC",
        "source": "https://www.sony.com/electronics/support/e-mount-body-ilce-6000-series/ilce-6700/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "E",
        "protocol": "E",
        "source": "https://www.sony.com/electronics/support/e-mount-body-ilce-6000-series/ilce-6700/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "sigma-1835-ef",
    "type": "lens",
    "name": "Sigma 18–35mm F1.8 DC HSM Art (Canon EF)",
    "source": "https://www.bhphotovideo.com/c/product/967344-REG/sigma_18_35mm_f1_8_dc_hsm.html",
    "spec": {
      "mount": "EF",
      "coverage": "APS-C",
      "focalRange": [
        18,
        35
      ],
      "aperture": "1.8",
      "minAperture": 16,
      "filterDiameter": 72,
      "massKg": 0.81,
      "focusControl": "AF",
      "minFocusM": 0.28,
      "stabilization": "none",
      "dimensionsMm": [
        78,
        121
      ]
    },
    "notes": "Данные конкретной EF-версии по карточке B&H; другие байонеты не объединены.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://www.bhphotovideo.com/c/product/967344-REG/sigma_18_35mm_f1_8_dc_hsm.html",
        "kind": "retailer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://www.bhphotovideo.com/c/product/967344-REG/sigma_18_35mm_f1_8_dc_hsm.html",
        "kind": "retailer",
        "date": "2026-12-09"
      },
      "focalRange": {
        "url": "https://www.bhphotovideo.com/c/product/967344-REG/sigma_18_35mm_f1_8_dc_hsm.html",
        "kind": "retailer",
        "date": "2026-12-09"
      },
      "aperture": {
        "url": "https://www.bhphotovideo.com/c/product/967344-REG/sigma_18_35mm_f1_8_dc_hsm.html",
        "kind": "retailer",
        "date": "2026-12-09"
      },
      "minAperture": {
        "url": "https://www.bhphotovideo.com/c/product/967344-REG/sigma_18_35mm_f1_8_dc_hsm.html",
        "kind": "retailer",
        "date": "2026-12-09"
      },
      "filterDiameter": {
        "url": "https://www.bhphotovideo.com/c/product/967344-REG/sigma_18_35mm_f1_8_dc_hsm.html",
        "kind": "retailer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://www.bhphotovideo.com/c/product/967344-REG/sigma_18_35mm_f1_8_dc_hsm.html",
        "kind": "retailer",
        "date": "2026-12-09"
      },
      "focusControl": {
        "url": "https://www.bhphotovideo.com/c/product/967344-REG/sigma_18_35mm_f1_8_dc_hsm.html",
        "kind": "retailer",
        "date": "2026-12-09"
      },
      "minFocusM": {
        "url": "https://www.bhphotovideo.com/c/product/967344-REG/sigma_18_35mm_f1_8_dc_hsm.html",
        "kind": "retailer",
        "date": "2026-12-09"
      },
      "stabilization": {
        "url": "https://www.bhphotovideo.com/c/product/967344-REG/sigma_18_35mm_f1_8_dc_hsm.html",
        "kind": "retailer",
        "date": "2026-12-09"
      },
      "dimensionsMm": {
        "url": "https://www.bhphotovideo.com/c/product/967344-REG/sigma_18_35mm_f1_8_dc_hsm.html",
        "kind": "retailer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "mount",
        "dir": "in",
        "domain": "mechanical",
        "connector": "EF",
        "protocol": "EF",
        "source": "https://www.bhphotovideo.com/c/product/967344-REG/sigma_18_35mm_f1_8_dc_hsm.html",
        "sourceKind": "retailer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "nikon-2470-z",
    "type": "lens",
    "name": "NIKKOR Z 24–70mm f/4 S",
    "source": "https://imaging.nikon.com/imaging/lineup/lens/z-mount/z_24-70mmf4s/",
    "spec": {
      "mount": "Z",
      "coverage": "Full Frame",
      "focalRange": [
        24,
        70
      ],
      "aperture": "4",
      "minAperture": 22,
      "filterDiameter": 72,
      "filterPitchMm": 0.75,
      "massKg": 0.5,
      "focusControl": "AF/MF STM",
      "minFocusM": 0.3,
      "dimensionsMm": [
        77.5,
        88.5
      ],
      "opticType": [
        "zoom",
        "spherical"
      ],
      "diaphragmBlades": 7,
      "maxMagnification": 0.3,
      "includedItems": [
        "LC-72B",
        "LF-N1",
        "HB-85",
        "CL-C1"
      ]
    },
    "notes": "Размер от фланца, максимальный диаметр; точный круг изображения производитель здесь не приводит.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://imaging.nikon.com/imaging/lineup/lens/z-mount/z_24-70mmf4s/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://imaging.nikon.com/imaging/lineup/lens/z-mount/z_24-70mmf4s/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "focalRange": {
        "url": "https://imaging.nikon.com/imaging/lineup/lens/z-mount/z_24-70mmf4s/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "aperture": {
        "url": "https://imaging.nikon.com/imaging/lineup/lens/z-mount/z_24-70mmf4s/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "minAperture": {
        "url": "https://imaging.nikon.com/imaging/lineup/lens/z-mount/z_24-70mmf4s/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "filterDiameter": {
        "url": "https://imaging.nikon.com/imaging/lineup/lens/z-mount/z_24-70mmf4s/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "filterPitchMm": {
        "url": "https://imaging.nikon.com/imaging/lineup/lens/z-mount/z_24-70mmf4s/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://imaging.nikon.com/imaging/lineup/lens/z-mount/z_24-70mmf4s/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "focusControl": {
        "url": "https://imaging.nikon.com/imaging/lineup/lens/z-mount/z_24-70mmf4s/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "minFocusM": {
        "url": "https://imaging.nikon.com/imaging/lineup/lens/z-mount/z_24-70mmf4s/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dimensionsMm": {
        "url": "https://imaging.nikon.com/imaging/lineup/lens/z-mount/z_24-70mmf4s/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "opticType": {
        "url": "https://imaging.nikon.com/imaging/lineup/lens/z-mount/z_24-70mmf4s/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "diaphragmBlades": {
        "url": "https://imaging.nikon.com/imaging/lineup/lens/z-mount/z_24-70mmf4s/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "maxMagnification": {
        "url": "https://imaging.nikon.com/imaging/lineup/lens/z-mount/z_24-70mmf4s/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "includedItems": {
        "url": "https://imaging.nikon.com/imaging/lineup/lens/z-mount/z_24-70mmf4s/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "mount",
        "dir": "in",
        "domain": "mechanical",
        "connector": "Z",
        "protocol": "Z",
        "source": "https://imaging.nikon.com/imaging/lineup/lens/z-mount/z_24-70mmf4s/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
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
      "phantomRequired": 48,
      "phantomCurrentmA": 2,
      "massKg": 0.076
    },
    "notes": "Требуется фантомное питание P48, проверить кабель и канал записи.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "audioOut": {
        "url": "https://rode.com/en-gb/products/ntg5",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "phantomRequired": {
        "url": "https://rode.com/en-gb/products/ntg5",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "phantomCurrentmA": {
        "url": "https://rode.com/en-gb/products/ntg5",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://rode.com/en-gb/products/ntg5",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "xlr-out",
        "dir": "out",
        "domain": "audio",
        "connector": "XLR3",
        "protocol": "analog audio",
        "source": "https://rode.com/en-gb/products/ntg5",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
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
      "coverage": "APS-C",
      "focalRange": [
        16,
        55
      ],
      "aperture": "2.8",
      "filterDiameter": 67,
      "massKg": 0.494,
      "zoomControl": "manual",
      "minFocusM": 0.33
    },
    "notes": "Версия E-mount; проверить режим покрытия.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel1655g/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel1655g/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "focalRange": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel1655g/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "aperture": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel1655g/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "filterDiameter": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel1655g/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel1655g/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "zoomControl": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel1655g/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "minFocusM": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel1655g/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "mount",
        "dir": "in",
        "domain": "mechanical",
        "connector": "E",
        "protocol": "E",
        "source": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel1655g/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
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
    "source": "https://www.bhphotovideo.com/c/product/1556560-REG/blackmagic_design_cinecampochdef6k_azden_mickit_pocket_cinema_camera_6k.html",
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
      ],
      "audioInputCount": 2,
      "audioIn": [
        "Mini XLR",
        "3.5mm"
      ],
      "phantomOptions": [
        48
      ],
      "massKg": 0.898,
      "mountPoints": [
        "1/4-20"
      ],
      "sensorResolution": [
        6144,
        3456
      ],
      "builtInND": false
    },
    "notes": "Архивная оригинальная 6K: данные конкретной модели B&H; прежние источники портов сохраняются. Не переносить на G2/Pro.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "audioInputCount": {
        "url": "https://www.bhphotovideo.com/c/product/1556560-REG/blackmagic_design_cinecampochdef6k_azden_mickit_pocket_cinema_camera_6k.html",
        "kind": "retailer",
        "date": "2026-12-09"
      },
      "audioIn": {
        "url": "https://www.bhphotovideo.com/c/product/1556560-REG/blackmagic_design_cinecampochdef6k_azden_mickit_pocket_cinema_camera_6k.html",
        "kind": "retailer",
        "date": "2026-12-09"
      },
      "phantomOptions": {
        "url": "https://www.bhphotovideo.com/c/product/1556560-REG/blackmagic_design_cinecampochdef6k_azden_mickit_pocket_cinema_camera_6k.html",
        "kind": "retailer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://www.bhphotovideo.com/c/product/1556560-REG/blackmagic_design_cinecampochdef6k_azden_mickit_pocket_cinema_camera_6k.html",
        "kind": "retailer",
        "date": "2026-12-09"
      },
      "mountPoints": {
        "url": "https://www.bhphotovideo.com/c/product/1556560-REG/blackmagic_design_cinecampochdef6k_azden_mickit_pocket_cinema_camera_6k.html",
        "kind": "retailer",
        "date": "2026-12-09"
      },
      "sensorResolution": {
        "url": "https://www.bhphotovideo.com/c/product/1556560-REG/blackmagic_design_cinecampochdef6k_azden_mickit_pocket_cinema_camera_6k.html",
        "kind": "retailer",
        "date": "2026-12-09"
      },
      "builtInND": {
        "url": "https://www.bhphotovideo.com/c/product/1556560-REG/blackmagic_design_cinecampochdef6k_azden_mickit_pocket_cinema_camera_6k.html",
        "kind": "retailer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://www.bhphotovideo.com/c/product/1556560-REG/blackmagic_design_cinecampochdef6k_azden_mickit_pocket_cinema_camera_6k.html",
        "kind": "retailer",
        "date": "2026-12-09"
      }
    }
  },
  {
    "id": "sony-fx3",
    "type": "camera",
    "name": "Sony FX3",
    "source": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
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
      "mediaSlots": 2,
      "massKg": 0.63,
      "massCondition": "body only",
      "massReadyKg": 0.715,
      "dimensionsMm": [
        129.7,
        77.8,
        84.5
      ],
      "wattsTypical": 7.3,
      "powerCondition": "Movie, with specified kit lens",
      "slotLayout": [
        "CFexpress A / SD",
        "CFexpress A / SD"
      ],
      "audioIn": [
        "3.5mm"
      ],
      "audioInputCount": 1,
      "optionalAudioHandle": "2 XLR/TRS + 3.5 mm; handle not part of body ports",
      "phantomOptions": [
        48
      ],
      "control": [
        "Wi-Fi",
        "Bluetooth"
      ],
      "recordModes": [
        "XAVC HS",
        "XAVC S",
        "XAVC S-I"
      ],
      "usbSpeedGbps": 5
    },
    "notes": "Разъёмы XLR-рукоятки не считаются портами корпуса; Multi/Micro USB также используется для TC IN через совместимый аксессуар. Типовое потребление не максимальное.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massCondition": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massReadyKg": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dimensionsMm": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "wattsTypical": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerCondition": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "media": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mediaSlots": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "slotLayout": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioIn": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioInputCount": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "optionalAudioHandle": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "phantomOptions": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "control": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "recordModes": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "usbSpeedGbps": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoConnector": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "hdmi-out",
        "dir": "out",
        "domain": "video",
        "connector": "HDMI A",
        "protocol": "HDMI",
        "formats": [],
        "formatsComplete": false,
        "source": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "mic-in",
        "dir": "in",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "headphones",
        "dir": "out",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-c",
        "dir": "out",
        "domain": "data",
        "connector": "USB-C",
        "protocol": "USB 3.2",
        "source": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "multi-usb",
        "dir": "out",
        "domain": "data",
        "connector": "Micro USB",
        "protocol": "USB",
        "source": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "NP-FZ100",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "source": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "E",
        "protocol": "E",
        "source": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx3/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "sony-fx30",
    "type": "camera",
    "name": "Sony FX30",
    "source": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
    "spec": {
      "mount": "E",
      "coverage": "APS-C",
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
      "mediaSlots": 2,
      "massKg": 0.562,
      "massCondition": "body only",
      "massReadyKg": 0.646,
      "dimensionsMm": [
        129.7,
        77.8,
        84.5
      ],
      "wattsTypical": 5.6,
      "powerCondition": "Movie, with specified kit lens",
      "slotLayout": [
        "CFexpress A / SD",
        "CFexpress A / SD"
      ],
      "audioIn": [
        "3.5mm"
      ],
      "audioInputCount": 1,
      "optionalAudioHandle": "2 XLR/TRS + 3.5 mm; handle not part of body ports",
      "phantomOptions": [
        48
      ],
      "control": [
        "Wi-Fi",
        "Bluetooth"
      ],
      "recordModes": [
        "XAVC HS",
        "XAVC S",
        "XAVC S-I"
      ],
      "usbSpeedGbps": 10
    },
    "notes": "Разъёмы XLR-рукоятки не считаются портами корпуса; Multi/Micro USB также используется для TC IN через совместимый аксессуар. Типовое потребление не максимальное.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massCondition": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massReadyKg": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dimensionsMm": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "wattsTypical": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerCondition": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "media": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mediaSlots": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "slotLayout": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioIn": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioInputCount": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "optionalAudioHandle": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "phantomOptions": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "control": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "recordModes": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "usbSpeedGbps": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoConnector": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "hdmi-out",
        "dir": "out",
        "domain": "video",
        "connector": "HDMI A",
        "protocol": "HDMI",
        "formats": [],
        "formatsComplete": false,
        "source": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "mic-in",
        "dir": "in",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "headphones",
        "dir": "out",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-c",
        "dir": "out",
        "domain": "data",
        "connector": "USB-C",
        "protocol": "USB 3.2",
        "source": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "multi-usb",
        "dir": "out",
        "domain": "data",
        "connector": "Micro USB",
        "protocol": "USB",
        "source": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "NP-FZ100",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "source": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "E",
        "protocol": "E",
        "source": "https://www.sony.co.uk/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "sony-fx6",
    "type": "camera",
    "name": "Sony FX6",
    "source": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
    "spec": {
      "mount": "E",
      "coverage": "Full Frame",
      "massKg": 0.89,
      "massCondition": "body only",
      "massReadyKg": 2.59,
      "wattsTypical": 18,
      "wattsTestHigh": 36,
      "powerCondition": "18 W XAVC-I QFHD 59.94p, VF on; 36 W with S&Q and external devices; not absolute maximum",
      "dcMinV": 18,
      "dcMaxV": 20.5,
      "powerInput": [
        "BP-U",
        "19.5V DC"
      ],
      "battery": "BP-U",
      "batteryLifeMin": 105,
      "batteryLifeCondition": "BP-U35, 18 W reference mode",
      "media": [
        "CFexpress Type A",
        "SD"
      ],
      "mediaSlots": 2,
      "slotLayout": [
        "CFexpress A / SD",
        "CFexpress A / SD"
      ],
      "videoOut": [
        "HDMI",
        "SDI"
      ],
      "videoOutputCount": 2,
      "audioIn": [
        "XLR"
      ],
      "audioInputCount": 2,
      "phantomOptions": [
        48
      ],
      "control": [
        "Wi-Fi",
        "LTC"
      ],
      "recordModes": [
        "XAVC-I",
        "XAVC-L"
      ],
      "maxBitrateMbps": 600,
      "ndRange": "1/4–1/128 variable",
      "environment": "0…40 °C",
      "includedItems": [
        "BP-U35",
        "BC-CU1",
        "AC adapter",
        "LCD monitor",
        "Handle",
        "Grip remote",
        "Cold shoe kit"
      ]
    },
    "notes": "Источник: страницы 161–162 руководства; XLR на съёмной ручке не моделируется как постоянно установленный физический порт корпуса. SDI скорости 1.5/3/6/12G, точные режимы отдельно.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massCondition": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massReadyKg": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "wattsTypical": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "wattsTestHigh": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerCondition": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dcMinV": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dcMaxV": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerInput": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "batteryLifeMin": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "batteryLifeCondition": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "media": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mediaSlots": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "slotLayout": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioIn": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioInputCount": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "phantomOptions": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "control": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "recordModes": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "maxBitrateMbps": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "ndRange": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "environment": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "includedItems": {
        "url": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "hdmi-out",
        "dir": "out",
        "domain": "video",
        "connector": "HDMI A",
        "protocol": "HDMI",
        "formats": [],
        "formatsComplete": false,
        "source": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "sdi-out",
        "dir": "out",
        "domain": "video",
        "connector": "BNC",
        "protocol": "SDI",
        "source": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "tc-in",
        "dir": "in",
        "domain": "control",
        "connector": "BNC",
        "protocol": "LTC",
        "source": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "tc-out",
        "dir": "out",
        "domain": "control",
        "connector": "BNC",
        "protocol": "LTC",
        "source": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "headphones",
        "dir": "out",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "dc-in",
        "dir": "in",
        "domain": "power",
        "connector": "EIAJ DC",
        "protocol": "DC",
        "minV": 18,
        "maxV": 20.5,
        "source": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "BP-U",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "source": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-c",
        "dir": "out",
        "domain": "data",
        "connector": "USB-C",
        "protocol": "USB 3.2",
        "source": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "multi-usb",
        "dir": "out",
        "domain": "data",
        "connector": "Micro USB",
        "protocol": "USB 2.0",
        "source": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "E",
        "protocol": "E",
        "source": "https://pro.sony/support/res/manuals/5024/c3bfbc891ee0f149e46d142754fd6aa7/50244581M.pdf",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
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
    "source": "https://www.sony.co.uk/electronics/interchangeable-lens-cameras/ilme-fx2/specifications",
    "spec": {
      "mount": "E",
      "coverage": "Full Frame",
      "battery": "NP-FZ100",
      "media": [
        "CFexpress Type A",
        "SD"
      ],
      "mediaSlots": 2,
      "slotLayout": [
        "CFexpress A / SD UHS-I/II",
        "SD UHS-I/II"
      ],
      "videoOut": [
        "HDMI"
      ],
      "videoConnector": "HDMI Type A",
      "videoOutputCount": 1,
      "recordModes": [
        "XAVC HS",
        "XAVC S",
        "XAVC S-I"
      ],
      "videoMax": "2160p59.94",
      "externalRaw": "4672x2628 16-bit RAW"
    },
    "notes": "Только первый слот CFexpress A; второй SD. Остальные параметры корпуса требуют сверки.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://www.sony.co.uk/electronics/interchangeable-lens-cameras/ilme-fx2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://www.sony.co.uk/electronics/interchangeable-lens-cameras/ilme-fx2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://www.sony.co.uk/electronics/interchangeable-lens-cameras/ilme-fx2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "media": {
        "url": "https://www.sony.co.uk/electronics/interchangeable-lens-cameras/ilme-fx2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mediaSlots": {
        "url": "https://www.sony.co.uk/electronics/interchangeable-lens-cameras/ilme-fx2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "slotLayout": {
        "url": "https://www.sony.co.uk/electronics/interchangeable-lens-cameras/ilme-fx2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://www.sony.co.uk/electronics/interchangeable-lens-cameras/ilme-fx2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoConnector": {
        "url": "https://www.sony.co.uk/electronics/interchangeable-lens-cameras/ilme-fx2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://www.sony.co.uk/electronics/interchangeable-lens-cameras/ilme-fx2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "recordModes": {
        "url": "https://www.sony.co.uk/electronics/interchangeable-lens-cameras/ilme-fx2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoMax": {
        "url": "https://www.sony.co.uk/electronics/interchangeable-lens-cameras/ilme-fx2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "externalRaw": {
        "url": "https://www.sony.co.uk/electronics/interchangeable-lens-cameras/ilme-fx2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "hdmi-out",
        "dir": "out",
        "domain": "video",
        "connector": "HDMI A",
        "protocol": "HDMI",
        "formats": [
          "2160p23.98",
          "2160p25",
          "2160p29.97",
          "2160p50",
          "2160p59.94"
        ],
        "formatsComplete": false,
        "source": "https://www.sony.co.uk/electronics/interchangeable-lens-cameras/ilme-fx2/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "NP-FZ100",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "source": "https://www.sony.co.uk/electronics/interchangeable-lens-cameras/ilme-fx2/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "E",
        "protocol": "E",
        "source": "https://www.sony.co.uk/electronics/interchangeable-lens-cameras/ilme-fx2/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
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
    "source": "https://www.hollyland.com/product/mars-4k",
    "spec": {
      "radio": "mars-4k",
      "videoIn": [
        "HDMI",
        "SDI"
      ],
      "videoOut": [],
      "videoInputCount": 2,
      "videoOutputCount": 0,
      "loop": false,
      "dcMinV": 6,
      "dcMaxV": 16,
      "powerRating": "typical upper estimate",
      "massKg": 0.223,
      "latencyMs": 60,
      "formats": [
        "720p50",
        "720p60",
        "1080i50",
        "1080i60",
        "1080p24",
        "1080p25",
        "1080p30",
        "1080p50",
        "1080p60"
      ],
      "battery": "NP-F",
      "rangeLOSmeters": 150,
      "wattsTypicalUpper": 8.5
    },
    "notes": "Форматы внесены как подтверждённое подмножество; дробные частоты и режимы сверяются отдельно. Питание: разъём, полярность и ток проверяются по конкретному источнику.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "radio": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoIn": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoInputCount": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "loop": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dcMinV": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dcMaxV": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerRating": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "latencyMs": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "formats": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "rangeLOSmeters": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "wattsTypicalUpper": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "dc-in",
        "dir": "in",
        "domain": "power",
        "connector": "DC 2.0mm core",
        "protocol": "DC",
        "minV": 6,
        "maxV": 16,
        "maxA": null,
        "source": "https://www.hollyland.com/product/mars-4k",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "NP-F",
        "protocol": "DC",
        "minV": 6.8,
        "maxV": 8.4,
        "maxA": null,
        "source": "https://www.hollyland.com/product/mars-4k",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-power",
        "dir": "in",
        "domain": "power",
        "connector": "USB-C",
        "protocol": "DC",
        "minV": 5,
        "maxV": 5,
        "maxA": 2.5,
        "source": "https://www.hollyland.com/product/mars-4k",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "hdmi-in",
        "dir": "in",
        "domain": "video",
        "connector": "HDMI A",
        "protocol": "HDMI",
        "formats": [
          "720p50",
          "720p60",
          "1080i50",
          "1080i60",
          "1080p24",
          "1080p25",
          "1080p30",
          "1080p50",
          "1080p60",
          "2160p24",
          "2160p25",
          "2160p30"
        ],
        "source": "https://www.hollyland.com/product/mars-4k",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09",
        "formatsComplete": false
      },
      {
        "id": "sdi-in",
        "dir": "in",
        "domain": "video",
        "connector": "BNC",
        "protocol": "SDI",
        "formats": [
          "720p50",
          "720p60",
          "1080i50",
          "1080i60",
          "1080p24",
          "1080p25",
          "1080p30",
          "1080p50",
          "1080p60"
        ],
        "source": "https://www.hollyland.com/product/mars-4k",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09",
        "formatsComplete": false
      },
      {
        "id": "rf-out",
        "dir": "out",
        "domain": "radio",
        "connector": "Hollyland mars-4k",
        "protocol": "Hollyland mars-4k",
        "source": "https://www.hollyland.com/product/mars-4k",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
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
    "source": "https://www.hollyland.com/product/pyro-s",
    "spec": {
      "radio": "pyro-s",
      "videoIn": [
        "HDMI",
        "SDI"
      ],
      "videoOut": [],
      "videoInputCount": 2,
      "videoOutputCount": 0,
      "loop": false,
      "dcMinV": 6,
      "dcMaxV": 16,
      "wattsMax": 11,
      "powerRating": "manufacturer upper estimate",
      "massKg": 0.207,
      "latencyMs": 50,
      "formats": [
        "720p50",
        "720p60",
        "1080i50",
        "1080i60",
        "1080p24",
        "1080p25",
        "1080p30",
        "1080p50",
        "1080p60"
      ],
      "battery": "NP-F",
      "rangeLOSmeters": 400
    },
    "notes": "Форматы внесены как подтверждённое подмножество; дробные частоты и режимы сверяются отдельно. Питание: разъём, полярность и ток проверяются по конкретному источнику.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "radio": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoIn": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoInputCount": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "loop": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dcMinV": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dcMaxV": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "wattsMax": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerRating": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "latencyMs": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "formats": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "rangeLOSmeters": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "dc-in",
        "dir": "in",
        "domain": "power",
        "connector": "DC 2.0mm core",
        "protocol": "DC",
        "minV": 6,
        "maxV": 16,
        "maxA": null,
        "source": "https://www.hollyland.com/product/pyro-s",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "NP-F",
        "protocol": "DC",
        "minV": 6.8,
        "maxV": 8.4,
        "maxA": null,
        "source": "https://www.hollyland.com/product/pyro-s",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "hdmi-in",
        "dir": "in",
        "domain": "video",
        "connector": "HDMI A",
        "protocol": "HDMI",
        "formats": [
          "720p50",
          "720p60",
          "1080i50",
          "1080i60",
          "1080p24",
          "1080p25",
          "1080p30",
          "1080p50",
          "1080p60",
          "2160p24",
          "2160p25",
          "2160p30"
        ],
        "source": "https://www.hollyland.com/product/pyro-s",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09",
        "formatsComplete": false
      },
      {
        "id": "sdi-in",
        "dir": "in",
        "domain": "video",
        "connector": "BNC",
        "protocol": "SDI",
        "formats": [
          "720p50",
          "720p60",
          "1080i50",
          "1080i60",
          "1080p24",
          "1080p25",
          "1080p30",
          "1080p50",
          "1080p60"
        ],
        "source": "https://www.hollyland.com/product/pyro-s",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09",
        "formatsComplete": false
      },
      {
        "id": "rf-out",
        "dir": "out",
        "domain": "radio",
        "connector": "Hollyland pyro-s",
        "protocol": "Hollyland pyro-s",
        "source": "https://www.hollyland.com/product/pyro-s",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "hollyland-cosmo-c1-tx",
    "type": "tx",
    "name": "Hollyland Cosmo C1 TX",
    "source": "https://www.hollyland.com/product/cosmo-c1",
    "spec": {
      "radio": "cosmo-c1",
      "videoIn": [
        "HDMI",
        "SDI"
      ],
      "videoOut": [
        "SDI"
      ],
      "videoInputCount": 2,
      "videoOutputCount": 1,
      "loop": true,
      "dcMinV": 6,
      "dcMaxV": 16,
      "wattsMax": 9,
      "powerRating": "manufacturer upper estimate",
      "massKg": 0.214,
      "latencyMs": 40,
      "formats": [
        "720p50",
        "720p60",
        "1080i50",
        "1080i60",
        "1080p24",
        "1080p25",
        "1080p30",
        "1080p50",
        "1080p60"
      ],
      "battery": "NP-F"
    },
    "notes": "Форматы внесены как подтверждённое подмножество; дробные частоты и режимы сверяются отдельно. Питание: разъём, полярность и ток проверяются по конкретному источнику.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "radio": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoIn": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoInputCount": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "loop": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dcMinV": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dcMaxV": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "wattsMax": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerRating": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "latencyMs": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "formats": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "dc-in",
        "dir": "in",
        "domain": "power",
        "connector": "DC (тип уточнить)",
        "protocol": "DC",
        "minV": 6,
        "maxV": 16,
        "maxA": null,
        "source": "https://www.hollyland.com/product/cosmo-c1",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-power",
        "dir": "in",
        "domain": "power",
        "connector": "USB-C",
        "protocol": "DC",
        "minV": 5,
        "maxV": 5,
        "maxA": 2,
        "source": "https://www.hollyland.com/product/cosmo-c1",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "hdmi-in",
        "dir": "in",
        "domain": "video",
        "connector": "HDMI A",
        "protocol": "HDMI",
        "formats": [
          "720p50",
          "720p60",
          "1080i50",
          "1080i60",
          "1080p24",
          "1080p25",
          "1080p30",
          "1080p50",
          "1080p60"
        ],
        "source": "https://www.hollyland.com/product/cosmo-c1",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09",
        "formatsComplete": false
      },
      {
        "id": "sdi-in",
        "dir": "in",
        "domain": "video",
        "connector": "BNC",
        "protocol": "SDI",
        "formats": [
          "720p50",
          "720p60",
          "1080i50",
          "1080i60",
          "1080p24",
          "1080p25",
          "1080p30",
          "1080p50",
          "1080p60"
        ],
        "source": "https://www.hollyland.com/product/cosmo-c1",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09",
        "formatsComplete": false
      },
      {
        "id": "rf-out",
        "dir": "out",
        "domain": "radio",
        "connector": "Hollyland cosmo-c1",
        "protocol": "Hollyland cosmo-c1",
        "source": "https://www.hollyland.com/product/cosmo-c1",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "sdi-loop",
        "dir": "out",
        "domain": "video",
        "connector": "BNC",
        "protocol": "SDI",
        "formats": [
          "720p50",
          "720p60",
          "1080i50",
          "1080i60",
          "1080p24",
          "1080p25",
          "1080p30",
          "1080p50",
          "1080p60"
        ],
        "source": "https://www.hollyland.com/product/cosmo-c1",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09",
        "formatsComplete": false
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "NP-F",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "source": "https://www.hollyland.com/product/cosmo-c1",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "hollyland-cosmo-c2-tx",
    "type": "tx",
    "name": "Hollyland Cosmo C2 TX",
    "source": "https://www.hollyland.com/product/cosmo-c2",
    "spec": {
      "radio": "cosmo-c2",
      "videoIn": [
        "HDMI",
        "SDI"
      ],
      "videoOut": [
        "SDI"
      ],
      "videoInputCount": 2,
      "videoOutputCount": 1,
      "loop": true,
      "dcMinV": 6,
      "dcMaxV": 16,
      "wattsMax": 10,
      "powerRating": "manufacturer upper estimate",
      "massKg": 0.21,
      "latencyMs": 33,
      "formats": [
        "720p60",
        "1080i50",
        "1080i60",
        "1080p25",
        "1080p30",
        "1080p50",
        "1080p60"
      ],
      "battery": "NP-F",
      "rangeLOSmeters": 1000,
      "maxTxPerRx": 2,
      "latencyCondition": "от 33 мс, лабораторные условия"
    },
    "notes": "Форматы внесены как подтверждённое подмножество; дробные частоты и режимы сверяются отдельно. Питание: разъём, полярность и ток проверяются по конкретному источнику.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "radio": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoIn": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoInputCount": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "loop": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dcMinV": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dcMaxV": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "wattsMax": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerRating": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "latencyMs": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "formats": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "rangeLOSmeters": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "maxTxPerRx": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "dc-in",
        "dir": "in",
        "domain": "power",
        "connector": "DC 2.0mm core",
        "protocol": "DC",
        "minV": 6,
        "maxV": 16,
        "maxA": null,
        "source": "https://www.hollyland.com/product/cosmo-c2",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "NP-F",
        "protocol": "DC",
        "minV": 6.8,
        "maxV": 8.4,
        "maxA": null,
        "source": "https://www.hollyland.com/product/cosmo-c2",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "hdmi-in",
        "dir": "in",
        "domain": "video",
        "connector": "HDMI A",
        "protocol": "HDMI",
        "formats": [
          "720p60",
          "1080i50",
          "1080i60",
          "1080p25",
          "1080p30",
          "1080p50",
          "1080p60"
        ],
        "source": "https://www.hollyland.com/product/cosmo-c2",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09",
        "formatsComplete": false
      },
      {
        "id": "sdi-in",
        "dir": "in",
        "domain": "video",
        "connector": "BNC",
        "protocol": "SDI",
        "formats": [
          "720p60",
          "1080i50",
          "1080i60",
          "1080p25",
          "1080p30",
          "1080p50",
          "1080p60"
        ],
        "source": "https://www.hollyland.com/product/cosmo-c2",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09",
        "formatsComplete": false
      },
      {
        "id": "rf-out",
        "dir": "out",
        "domain": "radio",
        "connector": "Hollyland cosmo-c2",
        "protocol": "Hollyland cosmo-c2",
        "source": "https://www.hollyland.com/product/cosmo-c2",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "sdi-loop",
        "dir": "out",
        "domain": "video",
        "connector": "BNC",
        "protocol": "SDI",
        "formats": [
          "720p60",
          "1080i50",
          "1080i60",
          "1080p25",
          "1080p30",
          "1080p50",
          "1080p60"
        ],
        "source": "https://www.hollyland.com/product/cosmo-c2",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09",
        "formatsComplete": false
      }
    ]
  },
  {
    "id": "hollyland-mars-4k-rx",
    "type": "rx",
    "name": "Hollyland Mars 4K RX",
    "source": "https://www.hollyland.com/product/mars-4k",
    "spec": {
      "radio": "mars-4k",
      "videoIn": [],
      "videoOut": [
        "HDMI",
        "SDI"
      ],
      "videoInputCount": 0,
      "videoOutputCount": 2,
      "loop": false,
      "dcMinV": 6,
      "dcMaxV": 16,
      "powerRating": "typical upper estimate",
      "massKg": 0.223,
      "latencyMs": 60,
      "formats": [
        "720p50",
        "720p60",
        "1080i50",
        "1080i60",
        "1080p24",
        "1080p25",
        "1080p30",
        "1080p50",
        "1080p60"
      ],
      "battery": "NP-F",
      "rangeLOSmeters": 150,
      "wattsTypicalUpper": 5
    },
    "notes": "Форматы внесены как подтверждённое подмножество; дробные частоты и режимы сверяются отдельно. Питание: разъём, полярность и ток проверяются по конкретному источнику.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "radio": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoIn": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoInputCount": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "loop": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dcMinV": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dcMaxV": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerRating": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "latencyMs": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "formats": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "rangeLOSmeters": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "wattsTypicalUpper": {
        "url": "https://www.hollyland.com/product/mars-4k",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "dc-in",
        "dir": "in",
        "domain": "power",
        "connector": "DC 2.0mm core",
        "protocol": "DC",
        "minV": 6,
        "maxV": 16,
        "maxA": null,
        "source": "https://www.hollyland.com/product/mars-4k",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "NP-F",
        "protocol": "DC",
        "minV": 6.8,
        "maxV": 8.4,
        "maxA": null,
        "source": "https://www.hollyland.com/product/mars-4k",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-power",
        "dir": "in",
        "domain": "power",
        "connector": "USB-C",
        "protocol": "DC",
        "minV": 5,
        "maxV": 5,
        "maxA": 2.5,
        "source": "https://www.hollyland.com/product/mars-4k",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "hdmi-out",
        "dir": "out",
        "domain": "video",
        "connector": "HDMI A",
        "protocol": "HDMI",
        "formats": [
          "720p50",
          "720p60",
          "1080i50",
          "1080i60",
          "1080p24",
          "1080p25",
          "1080p30",
          "1080p50",
          "1080p60",
          "2160p24",
          "2160p25",
          "2160p30"
        ],
        "source": "https://www.hollyland.com/product/mars-4k",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09",
        "formatsComplete": false
      },
      {
        "id": "sdi-out",
        "dir": "out",
        "domain": "video",
        "connector": "BNC",
        "protocol": "SDI",
        "formats": [
          "720p50",
          "720p60",
          "1080i50",
          "1080i60",
          "1080p24",
          "1080p25",
          "1080p30",
          "1080p50",
          "1080p60"
        ],
        "source": "https://www.hollyland.com/product/mars-4k",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09",
        "formatsComplete": false
      },
      {
        "id": "rf-in",
        "dir": "in",
        "domain": "radio",
        "connector": "Hollyland mars-4k",
        "protocol": "Hollyland mars-4k",
        "source": "https://www.hollyland.com/product/mars-4k",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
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
    "source": "https://www.hollyland.com/product/pyro-s",
    "spec": {
      "radio": "pyro-s",
      "videoIn": [],
      "videoOut": [
        "HDMI",
        "SDI"
      ],
      "videoInputCount": 0,
      "videoOutputCount": 2,
      "loop": false,
      "dcMinV": 6,
      "dcMaxV": 16,
      "wattsMax": 8,
      "powerRating": "manufacturer upper estimate",
      "massKg": 0.207,
      "latencyMs": 50,
      "formats": [
        "720p50",
        "720p60",
        "1080i50",
        "1080i60",
        "1080p24",
        "1080p25",
        "1080p30",
        "1080p50",
        "1080p60"
      ],
      "battery": "NP-F",
      "rangeLOSmeters": 400
    },
    "notes": "Форматы внесены как подтверждённое подмножество; дробные частоты и режимы сверяются отдельно. Питание: разъём, полярность и ток проверяются по конкретному источнику.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "radio": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoIn": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoInputCount": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "loop": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dcMinV": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dcMaxV": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "wattsMax": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerRating": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "latencyMs": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "formats": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "rangeLOSmeters": {
        "url": "https://www.hollyland.com/product/pyro-s",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "dc-in",
        "dir": "in",
        "domain": "power",
        "connector": "DC 2.0mm core",
        "protocol": "DC",
        "minV": 6,
        "maxV": 16,
        "maxA": null,
        "source": "https://www.hollyland.com/product/pyro-s",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "NP-F",
        "protocol": "DC",
        "minV": 6.8,
        "maxV": 8.4,
        "maxA": null,
        "source": "https://www.hollyland.com/product/pyro-s",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "hdmi-out",
        "dir": "out",
        "domain": "video",
        "connector": "HDMI A",
        "protocol": "HDMI",
        "formats": [
          "720p50",
          "720p60",
          "1080i50",
          "1080i60",
          "1080p24",
          "1080p25",
          "1080p30",
          "1080p50",
          "1080p60",
          "2160p24",
          "2160p25",
          "2160p30"
        ],
        "source": "https://www.hollyland.com/product/pyro-s",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09",
        "formatsComplete": false
      },
      {
        "id": "sdi-out",
        "dir": "out",
        "domain": "video",
        "connector": "BNC",
        "protocol": "SDI",
        "formats": [
          "720p50",
          "720p60",
          "1080i50",
          "1080i60",
          "1080p24",
          "1080p25",
          "1080p30",
          "1080p50",
          "1080p60"
        ],
        "source": "https://www.hollyland.com/product/pyro-s",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09",
        "formatsComplete": false
      },
      {
        "id": "rf-in",
        "dir": "in",
        "domain": "radio",
        "connector": "Hollyland pyro-s",
        "protocol": "Hollyland pyro-s",
        "source": "https://www.hollyland.com/product/pyro-s",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "hollyland-cosmo-c1-rx",
    "type": "rx",
    "name": "Hollyland Cosmo C1 RX",
    "source": "https://www.hollyland.com/product/cosmo-c1",
    "spec": {
      "radio": "cosmo-c1",
      "videoIn": [],
      "videoOut": [
        "HDMI",
        "SDI"
      ],
      "videoInputCount": 0,
      "videoOutputCount": 3,
      "loop": false,
      "dcMinV": 6,
      "dcMaxV": 16,
      "wattsMax": 9,
      "powerRating": "manufacturer upper estimate",
      "massKg": 0.21,
      "latencyMs": 40,
      "formats": [
        "720p50",
        "720p60",
        "1080i50",
        "1080i60",
        "1080p24",
        "1080p25",
        "1080p30",
        "1080p50",
        "1080p60"
      ],
      "battery": "NP-F"
    },
    "notes": "Форматы внесены как подтверждённое подмножество; дробные частоты и режимы сверяются отдельно. Питание: разъём, полярность и ток проверяются по конкретному источнику.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "radio": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoIn": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoInputCount": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "loop": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dcMinV": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dcMaxV": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "wattsMax": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerRating": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "latencyMs": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "formats": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://www.hollyland.com/product/cosmo-c1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "dc-in",
        "dir": "in",
        "domain": "power",
        "connector": "DC (тип уточнить)",
        "protocol": "DC",
        "minV": 6,
        "maxV": 16,
        "maxA": null,
        "source": "https://www.hollyland.com/product/cosmo-c1",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-power",
        "dir": "in",
        "domain": "power",
        "connector": "USB-C",
        "protocol": "DC",
        "minV": 5,
        "maxV": 5,
        "maxA": 2,
        "source": "https://www.hollyland.com/product/cosmo-c1",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "hdmi-out",
        "dir": "out",
        "domain": "video",
        "connector": "HDMI A",
        "protocol": "HDMI",
        "formats": [
          "720p50",
          "720p60",
          "1080i50",
          "1080i60",
          "1080p24",
          "1080p25",
          "1080p30",
          "1080p50",
          "1080p60"
        ],
        "source": "https://www.hollyland.com/product/cosmo-c1",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09",
        "formatsComplete": false
      },
      {
        "id": "sdi-out",
        "dir": "out",
        "domain": "video",
        "connector": "BNC",
        "protocol": "SDI",
        "formats": [
          "720p50",
          "720p60",
          "1080i50",
          "1080i60",
          "1080p24",
          "1080p25",
          "1080p30",
          "1080p50",
          "1080p60"
        ],
        "source": "https://www.hollyland.com/product/cosmo-c1",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09",
        "formatsComplete": false
      },
      {
        "id": "sdi-out-2",
        "dir": "out",
        "domain": "video",
        "connector": "BNC",
        "protocol": "SDI",
        "formats": [
          "720p50",
          "720p60",
          "1080i50",
          "1080i60",
          "1080p24",
          "1080p25",
          "1080p30",
          "1080p50",
          "1080p60"
        ],
        "source": "https://www.hollyland.com/product/cosmo-c1",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09",
        "formatsComplete": false
      },
      {
        "id": "rf-in",
        "dir": "in",
        "domain": "radio",
        "connector": "Hollyland cosmo-c1",
        "protocol": "Hollyland cosmo-c1",
        "source": "https://www.hollyland.com/product/cosmo-c1",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "NP-F",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "source": "https://www.hollyland.com/product/cosmo-c1",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "hollyland-cosmo-c2-rx",
    "type": "rx",
    "name": "Hollyland Cosmo C2 RX",
    "source": "https://www.hollyland.com/product/cosmo-c2",
    "spec": {
      "radio": "cosmo-c2",
      "videoIn": [],
      "videoOut": [
        "HDMI",
        "SDI"
      ],
      "videoInputCount": 0,
      "videoOutputCount": 4,
      "loop": false,
      "dcMinV": 6,
      "dcMaxV": 16,
      "wattsMax": 11,
      "powerRating": "manufacturer upper estimate",
      "massKg": 0.44,
      "latencyMs": 33,
      "formats": [
        "720p60",
        "1080i50",
        "1080i60",
        "1080p25",
        "1080p30",
        "1080p50",
        "1080p60"
      ],
      "battery": "V-mount",
      "rangeLOSmeters": 1000,
      "maxTxPerRx": 2,
      "latencyCondition": "от 33 мс, лабораторные условия"
    },
    "notes": "Форматы внесены как подтверждённое подмножество; дробные частоты и режимы сверяются отдельно. Питание: разъём, полярность и ток проверяются по конкретному источнику.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "radio": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoIn": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoInputCount": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "loop": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dcMinV": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dcMaxV": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "wattsMax": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerRating": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "latencyMs": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "formats": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "rangeLOSmeters": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "maxTxPerRx": {
        "url": "https://www.hollyland.com/product/cosmo-c2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "dc-in",
        "dir": "in",
        "domain": "power",
        "connector": "DC 2.0mm core",
        "protocol": "DC",
        "minV": 6,
        "maxV": 16,
        "maxA": null,
        "source": "https://www.hollyland.com/product/cosmo-c2",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "V-mount",
        "protocol": "DC",
        "minV": 11.8,
        "maxV": 16.8,
        "maxA": null,
        "source": "https://www.hollyland.com/product/cosmo-c2",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "hdmi-out",
        "dir": "out",
        "domain": "video",
        "connector": "HDMI A",
        "protocol": "HDMI",
        "formats": [
          "720p50",
          "720p60",
          "1080i50",
          "1080i60",
          "1080p25",
          "1080p30",
          "1080p50",
          "1080p60"
        ],
        "source": "https://www.hollyland.com/product/cosmo-c2",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09",
        "formatsComplete": false
      },
      {
        "id": "hdmi-out-2",
        "dir": "out",
        "domain": "video",
        "connector": "HDMI A",
        "protocol": "HDMI",
        "formats": [
          "720p50",
          "720p60",
          "1080i50",
          "1080i60",
          "1080p25",
          "1080p30",
          "1080p50",
          "1080p60"
        ],
        "source": "https://www.hollyland.com/product/cosmo-c2",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09",
        "formatsComplete": false
      },
      {
        "id": "sdi-out",
        "dir": "out",
        "domain": "video",
        "connector": "BNC",
        "protocol": "SDI",
        "formats": [
          "720p50",
          "720p60",
          "1080i50",
          "1080i60",
          "1080p25",
          "1080p30",
          "1080p50",
          "1080p60"
        ],
        "source": "https://www.hollyland.com/product/cosmo-c2",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09",
        "formatsComplete": false
      },
      {
        "id": "sdi-out-2",
        "dir": "out",
        "domain": "video",
        "connector": "BNC",
        "protocol": "SDI",
        "formats": [
          "720p50",
          "720p60",
          "1080i50",
          "1080i60",
          "1080p25",
          "1080p30",
          "1080p50",
          "1080p60"
        ],
        "source": "https://www.hollyland.com/product/cosmo-c2",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09",
        "formatsComplete": false
      },
      {
        "id": "rf-in",
        "dir": "in",
        "domain": "radio",
        "connector": "Hollyland cosmo-c2",
        "protocol": "Hollyland cosmo-c2",
        "source": "https://www.hollyland.com/product/cosmo-c2",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "rf-in-2",
        "dir": "in",
        "domain": "radio",
        "connector": "Hollyland cosmo-c2",
        "protocol": "Hollyland cosmo-c2",
        "source": "https://www.hollyland.com/product/cosmo-c2",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "ethernet",
        "dir": "out",
        "domain": "data",
        "connector": "RJ45",
        "protocol": "Ethernet",
        "source": "https://www.hollyland.com/product/cosmo-c2",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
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
    "source": "https://aputure.com/EN-US/products/storm-80c",
    "spec": {
      "lightType": "BLAIR-CG LED",
      "modifierMount": "Mini ProLock",
      "cctRangeK": [
        1800,
        20000
      ],
      "headMassKg": 1.35,
      "massCondition": "с йоком",
      "control": [
        "DMX",
        "RDM",
        "CRMX",
        "Sidus Link"
      ],
      "environment": "−20…45 °C",
      "powerInput": [
        "19V adapter",
        "14.4V V-mount via accessory",
        "USB-C 20V 5A"
      ]
    },
    "notes": "80 W — класс источника, не суммарное потребление; точную нагрузку проверить. Стандартный Bowens требует адаптера.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "lightType": {
        "url": "https://aputure.com/EN-US/products/storm-80c",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "modifierMount": {
        "url": "https://aputure.com/EN-US/products/storm-80c",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "cctRangeK": {
        "url": "https://aputure.com/EN-US/products/storm-80c",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "headMassKg": {
        "url": "https://aputure.com/EN-US/products/storm-80c",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massCondition": {
        "url": "https://aputure.com/EN-US/products/storm-80c",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "control": {
        "url": "https://aputure.com/EN-US/products/storm-80c",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "environment": {
        "url": "https://aputure.com/EN-US/products/storm-80c",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerInput": {
        "url": "https://aputure.com/EN-US/products/storm-80c",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "modifier",
        "dir": "out",
        "domain": "mechanical",
        "connector": "Mini ProLock",
        "protocol": "Mini ProLock",
        "source": "https://aputure.com/EN-US/products/storm-80c",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "dc-in",
        "dir": "in",
        "domain": "power",
        "connector": "5.5mm DC barrel",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "maxA": null,
        "source": "https://aputure.com/EN-US/products/storm-80c",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-power",
        "dir": "in",
        "domain": "power",
        "connector": "USB-C",
        "protocol": "DC",
        "minV": 20,
        "maxV": 20,
        "maxA": 5,
        "source": "https://aputure.com/EN-US/products/storm-80c",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "dmx",
        "dir": "in",
        "domain": "control",
        "connector": "Locking 3-pin DMX",
        "protocol": "DMX",
        "source": "https://aputure.com/EN-US/products/storm-80c",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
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
    "source": "https://aputure.com/en-US/products/light-dome-40",
    "spec": {
      "modifierMount": "Mini ProLock",
      "compatibleModels": [
        "aputure-storm-80c"
      ]
    },
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "modifierMount": {
        "url": "https://aputure.com/en-US/products/light-dome-40",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "compatibleModels": {
        "url": "https://aputure.com/en-US/products/light-dome-40",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "mount",
        "dir": "in",
        "domain": "mechanical",
        "connector": "Mini ProLock",
        "protocol": "Mini ProLock",
        "source": "https://aputure.com/en-US/products/light-dome-40",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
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
    "source": "https://aputure.com/EN-US/products/lantern-30",
    "spec": {
      "modifierMount": "Mini ProLock",
      "compatibleModels": [
        "aputure-storm-80c"
      ]
    },
    "notes": "Индекс модели/семейства. Точный вариант, порты, питание и комплектность требуют проверки по паспорту.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "modifierMount": {
        "url": "https://aputure.com/EN-US/products/lantern-30",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "compatibleModels": {
        "url": "https://aputure.com/EN-US/products/lantern-30",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "mount",
        "dir": "in",
        "domain": "mechanical",
        "connector": "Mini ProLock",
        "protocol": "Mini ProLock",
        "source": "https://aputure.com/EN-US/products/lantern-30",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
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
      ],
      "battery": "AA",
      "batteryCount": 2,
      "recordModes": [
        "WAV 32-bit float"
      ],
      "media": [
        "microSDHC",
        "microSDXC"
      ]
    },
    "notes": "Фантомное питание настраивается на канале, не отдельный кабель питания микрофона.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "audioIn": {
        "url": "https://zoomcorp.com/manuals/f3-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioInputCount": {
        "url": "https://zoomcorp.com/manuals/f3-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "phantomOptions": {
        "url": "https://zoomcorp.com/manuals/f3-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://zoomcorp.com/manuals/f3-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "batteryCount": {
        "url": "https://zoomcorp.com/manuals/f3-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "recordModes": {
        "url": "https://zoomcorp.com/manuals/f3-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "media": {
        "url": "https://zoomcorp.com/manuals/f3-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "xlr-in-1",
        "dir": "in",
        "domain": "audio",
        "connector": "XLR3",
        "protocol": "analog audio",
        "source": "https://zoomcorp.com/manuals/f3-en/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "xlr-in-2",
        "dir": "in",
        "domain": "audio",
        "connector": "XLR3",
        "protocol": "analog audio",
        "source": "https://zoomcorp.com/manuals/f3-en/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "headphones",
        "dir": "out",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://zoomcorp.com/manuals/f3-en/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "AA pack",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "source": "https://zoomcorp.com/manuals/f3-en/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-power",
        "dir": "in",
        "domain": "power",
        "connector": "USB-C",
        "protocol": "DC",
        "minV": 5,
        "maxV": 5,
        "source": "https://zoomcorp.com/manuals/f3-en/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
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
    "source": "https://zoomcorp.com/manuals/h6essential-en/",
    "spec": {
      "audioIn": [
        "XLR/TRS"
      ],
      "audioInputCount": 4,
      "battery": "AA",
      "batteryCount": 4,
      "media": [
        "microSDHC",
        "microSDXC"
      ],
      "mediaSlots": 1,
      "recordModes": [
        "WAV 32-bit float",
        "44.1/48/96 kHz"
      ],
      "recordTracks": 8,
      "phantomOptions": [
        48
      ],
      "phantomTotalmA": 32
    },
    "notes": "USB-C — один физический разъём с несколькими функциями, не два независимых порта. Параметры питания по руководству.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "audioIn": {
        "url": "https://zoomcorp.com/manuals/h6essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioInputCount": {
        "url": "https://zoomcorp.com/manuals/h6essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://zoomcorp.com/manuals/h6essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "batteryCount": {
        "url": "https://zoomcorp.com/manuals/h6essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "media": {
        "url": "https://zoomcorp.com/manuals/h6essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mediaSlots": {
        "url": "https://zoomcorp.com/manuals/h6essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "recordModes": {
        "url": "https://zoomcorp.com/manuals/h6essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "recordTracks": {
        "url": "https://zoomcorp.com/manuals/h6essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "phantomOptions": {
        "url": "https://zoomcorp.com/manuals/h6essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "phantomTotalmA": {
        "url": "https://zoomcorp.com/manuals/h6essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "input-1",
        "dir": "in",
        "domain": "audio",
        "connector": "XLR/TRS combo",
        "protocol": "analog audio",
        "source": "https://zoomcorp.com/manuals/h6essential-en/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "input-2",
        "dir": "in",
        "domain": "audio",
        "connector": "XLR/TRS combo",
        "protocol": "analog audio",
        "source": "https://zoomcorp.com/manuals/h6essential-en/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "input-3",
        "dir": "in",
        "domain": "audio",
        "connector": "XLR/TRS combo",
        "protocol": "analog audio",
        "source": "https://zoomcorp.com/manuals/h6essential-en/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "input-4",
        "dir": "in",
        "domain": "audio",
        "connector": "XLR/TRS combo",
        "protocol": "analog audio",
        "source": "https://zoomcorp.com/manuals/h6essential-en/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "headphones",
        "dir": "out",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://zoomcorp.com/manuals/h6essential-en/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "AA pack",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "maxA": null,
        "source": "https://zoomcorp.com/manuals/h6essential-en/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-power",
        "dir": "in",
        "domain": "power",
        "connector": "USB-C",
        "protocol": "DC",
        "minV": 5,
        "maxV": 5,
        "maxA": null,
        "source": "https://zoomcorp.com/manuals/h6essential-en/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "line-out",
        "dir": "out",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://zoomcorp.com/manuals/h6essential-en/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "zoom-h4essential",
    "type": "recorder",
    "name": "Zoom H4essential",
    "source": "https://zoomcorp.com/manuals/h4essential-en/",
    "spec": {
      "audioIn": [
        "XLR/TRS",
        "3.5mm"
      ],
      "audioInputCount": 2,
      "battery": "AA",
      "batteryCount": 2,
      "media": [
        "microSDHC",
        "microSDXC"
      ],
      "mediaSlots": 1,
      "recordModes": [
        "WAV 32-bit float",
        "44.1/48/96 kHz"
      ],
      "recordTracks": 6,
      "phantomOptions": [
        48
      ],
      "phantomTotalmA": 10
    },
    "notes": "USB-C — один физический разъём с несколькими функциями, не два независимых порта. Параметры питания по руководству.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "audioIn": {
        "url": "https://zoomcorp.com/manuals/h4essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioInputCount": {
        "url": "https://zoomcorp.com/manuals/h4essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://zoomcorp.com/manuals/h4essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "batteryCount": {
        "url": "https://zoomcorp.com/manuals/h4essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "media": {
        "url": "https://zoomcorp.com/manuals/h4essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mediaSlots": {
        "url": "https://zoomcorp.com/manuals/h4essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "recordModes": {
        "url": "https://zoomcorp.com/manuals/h4essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "recordTracks": {
        "url": "https://zoomcorp.com/manuals/h4essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "phantomOptions": {
        "url": "https://zoomcorp.com/manuals/h4essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "phantomTotalmA": {
        "url": "https://zoomcorp.com/manuals/h4essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "input-1",
        "dir": "in",
        "domain": "audio",
        "connector": "XLR/TRS combo",
        "protocol": "analog audio",
        "source": "https://zoomcorp.com/manuals/h4essential-en/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "input-2",
        "dir": "in",
        "domain": "audio",
        "connector": "XLR/TRS combo",
        "protocol": "analog audio",
        "source": "https://zoomcorp.com/manuals/h4essential-en/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "headphones",
        "dir": "out",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://zoomcorp.com/manuals/h4essential-en/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "AA pack",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "maxA": null,
        "source": "https://zoomcorp.com/manuals/h4essential-en/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-power",
        "dir": "in",
        "domain": "power",
        "connector": "USB-C",
        "protocol": "DC",
        "minV": 5,
        "maxV": 5,
        "maxA": null,
        "source": "https://zoomcorp.com/manuals/h4essential-en/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "mic-line",
        "dir": "in",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://zoomcorp.com/manuals/h4essential-en/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "zoom-h2essential",
    "type": "recorder",
    "name": "Zoom H2essential",
    "source": "https://zoomcorp.com/manuals/h2essential-en/",
    "spec": {
      "audioIn": [
        "3.5mm"
      ],
      "audioInputCount": 0,
      "battery": "AA",
      "batteryCount": 2,
      "media": [
        "microSDHC",
        "microSDXC"
      ],
      "mediaSlots": 1,
      "recordModes": [
        "WAV 32-bit float",
        "44.1/48/96 kHz"
      ],
      "plugInPowerV": 3.3
    },
    "notes": "USB-C — один физический разъём с несколькими функциями, не два независимых порта. Параметры питания по руководству.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "audioIn": {
        "url": "https://zoomcorp.com/manuals/h2essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioInputCount": {
        "url": "https://zoomcorp.com/manuals/h2essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://zoomcorp.com/manuals/h2essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "batteryCount": {
        "url": "https://zoomcorp.com/manuals/h2essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "media": {
        "url": "https://zoomcorp.com/manuals/h2essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mediaSlots": {
        "url": "https://zoomcorp.com/manuals/h2essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "recordModes": {
        "url": "https://zoomcorp.com/manuals/h2essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "plugInPowerV": {
        "url": "https://zoomcorp.com/manuals/h2essential-en/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "headphones",
        "dir": "out",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://zoomcorp.com/manuals/h2essential-en/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "AA pack",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "maxA": null,
        "source": "https://zoomcorp.com/manuals/h2essential-en/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-power",
        "dir": "in",
        "domain": "power",
        "connector": "USB-C",
        "protocol": "DC",
        "minV": 5,
        "maxV": 5,
        "maxA": null,
        "source": "https://zoomcorp.com/manuals/h2essential-en/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "mic-line",
        "dir": "in",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://zoomcorp.com/manuals/h2essential-en/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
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
    "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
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
      "mediaSlots": 2,
      "coverage": "Full Frame",
      "sensorMm": [
        35.9,
        23.9
      ],
      "massKg": 1.16,
      "massReadyKg": 1.34,
      "massCondition": "body only",
      "dimensionsMm": [
        149,
        149.5,
        90.5
      ],
      "mountPoints": [
        "1/4-20"
      ],
      "videoConnector": "HDMI Type A",
      "videoOutputCount": 1,
      "audioIn": [
        "3.5mm"
      ],
      "audioInputCount": 1,
      "control": [
        "Wi-Fi",
        "Bluetooth",
        "Ethernet"
      ],
      "powerInput": [
        "EN-EL18d",
        "EH-7P",
        "EH-6d via EP-6a"
      ],
      "slotLayout": [
        "CFexpress B / XQD",
        "CFexpress B / XQD"
      ],
      "networkSpeedMbps": [
        10,
        100,
        1000
      ],
      "environment": "−10…40 °C; ≤85% RH no condensation"
    },
    "notes": "RJ45, полноразмерный HDMI, отдельные вход и выход аудио. Форматы внешнего видео и режимы записи сверить.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "sensorMm": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massReadyKg": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massCondition": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dimensionsMm": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mountPoints": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoConnector": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioIn": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioInputCount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "control": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerInput": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "media": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mediaSlots": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "slotLayout": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "networkSpeedMbps": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "environment": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "hdmi-out",
        "dir": "out",
        "domain": "video",
        "connector": "HDMI A",
        "protocol": "HDMI",
        "formatsComplete": false,
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "EN-EL18d",
        "protocol": "DC",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "Z",
        "protocol": "Z",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "mic-in",
        "dir": "in",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "headphones",
        "dir": "out",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-c",
        "dir": "out",
        "domain": "data",
        "connector": "USB-C",
        "protocol": "USB",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "ethernet",
        "dir": "out",
        "domain": "data",
        "connector": "RJ45",
        "protocol": "Ethernet",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "remote",
        "dir": "in",
        "domain": "control",
        "connector": "Nikon 10-pin",
        "protocol": "Nikon remote",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_9/index.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "nikon-z8",
    "type": "camera",
    "name": "Nikon Z8",
    "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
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
      "mediaSlots": 2,
      "coverage": "Full Frame",
      "massKg": 0.82,
      "massReadyKg": 0.91,
      "massCondition": "body only",
      "dimensionsMm": [
        144,
        118.5,
        83
      ],
      "mountPoints": [
        "1/4-20"
      ],
      "videoConnector": "HDMI Type A",
      "videoOutputCount": 1,
      "audioIn": [
        "3.5mm"
      ],
      "audioInputCount": 1,
      "control": [
        "Wi-Fi",
        "Bluetooth"
      ],
      "powerInput": [
        "EN-EL15c",
        "USB PD",
        "EH-5d/c/b via EP-5B"
      ],
      "slotLayout": [
        "CFexpress B / XQD",
        "SD"
      ],
      "environment": "−10…40 °C; ≤85% RH no condensation"
    },
    "notes": "Два отдельных USB-C: данные и питание PD. Профили PD сверить; они не выводятся из формы разъёма.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massReadyKg": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massCondition": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dimensionsMm": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mountPoints": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoConnector": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioIn": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioInputCount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "control": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerInput": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "media": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mediaSlots": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "slotLayout": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "environment": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "hdmi-out",
        "dir": "out",
        "domain": "video",
        "connector": "HDMI A",
        "protocol": "HDMI",
        "formatsComplete": false,
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "EN-EL15c",
        "protocol": "DC",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "Z",
        "protocol": "Z",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "mic-in",
        "dir": "in",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "headphones",
        "dir": "out",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-data",
        "dir": "out",
        "domain": "data",
        "connector": "USB-C",
        "protocol": "USB",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-pd",
        "dir": "in",
        "domain": "power",
        "connector": "USB-C",
        "protocol": "USB Power Delivery",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "remote",
        "dir": "in",
        "domain": "control",
        "connector": "Nikon 10-pin",
        "protocol": "Nikon remote",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_8/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "nikon-z7-ii",
    "type": "camera",
    "name": "Nikon Z7 II",
    "source": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
    "spec": {
      "mount": "Z",
      "coverage": "Full Frame",
      "effectiveMP": 45.7,
      "massKg": 0.615,
      "massCondition": "body only",
      "dimensionsMm": [
        134,
        100.5,
        69.5
      ],
      "mountPoints": [
        "1/4-20"
      ],
      "videoOut": [
        "HDMI"
      ],
      "videoConnector": "HDMI Type C",
      "videoOutputCount": 1,
      "audioIn": [
        "3.5mm"
      ],
      "audioInputCount": 1,
      "control": [
        "Wi-Fi",
        "Bluetooth",
        "Nikon remote"
      ],
      "battery": "EN-EL15c",
      "media": [
        "CFexpress Type B",
        "XQD",
        "SD UHS-II"
      ],
      "mediaSlots": 2,
      "slotLayout": [
        "CFexpress B / XQD",
        "SD"
      ],
      "powerInput": [
        "EN-EL15c",
        "EH-7P charging adapter",
        "EH-5d/c/b via EP-5B"
      ],
      "environment": "0…40 °C; ≤85% RH no condensation"
    },
    "notes": "Два различных физических слота; Mini HDMI, не полноразмерный. Скорость записи и внешние форматы требуют уточнения.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "effectiveMP": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massCondition": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dimensionsMm": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mountPoints": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoConnector": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioIn": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioInputCount": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "control": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "media": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mediaSlots": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "slotLayout": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerInput": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "environment": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "hdmi-out",
        "dir": "out",
        "domain": "video",
        "connector": "HDMI C",
        "protocol": "HDMI",
        "formats": [],
        "formatsComplete": false,
        "source": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "mic-in",
        "dir": "in",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "headphones",
        "dir": "out",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-c",
        "dir": "out",
        "domain": "data",
        "connector": "USB-C",
        "protocol": "USB",
        "source": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "accessory",
        "dir": "in",
        "domain": "control",
        "connector": "Nikon accessory terminal",
        "protocol": "Nikon remote",
        "source": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "EN-EL15c",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "source": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "Z",
        "protocol": "Z",
        "source": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "nikon-z7",
    "type": "camera",
    "name": "Nikon Z7",
    "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_7/",
    "spec": {
      "mount": "Z",
      "coverage": "Full Frame",
      "effectiveMP": 45.7,
      "massKg": 0.585,
      "massReadyKg": 0.675,
      "massCondition": "body only",
      "videoOut": [
        "HDMI"
      ],
      "videoConnector": "HDMI Type C",
      "videoOutputCount": 1,
      "battery": "EN-EL15b",
      "media": [
        "XQD",
        "CFexpress Type B"
      ],
      "mediaSlots": 1,
      "slotLayout": [
        "XQD / CFexpress B"
      ],
      "audioIn": [
        "3.5mm"
      ],
      "audioInputCount": 1,
      "control": [
        "Wi-Fi",
        "Bluetooth",
        "Nikon remote"
      ]
    },
    "notes": "CFexpress Type B по актуальному руководству; проверить прошивку и список карт. Порты питания и HDMI-режимы требуют отдельной проверки.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_7/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_7/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "effectiveMP": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_7/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_7/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massReadyKg": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_7/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massCondition": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_7/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_7/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoConnector": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_7/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_7/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_7/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "media": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_7/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mediaSlots": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_7/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "slotLayout": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_7/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioIn": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_7/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioInputCount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_7/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "control": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_7/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "hdmi-out",
        "dir": "out",
        "domain": "video",
        "connector": "HDMI C",
        "protocol": "HDMI",
        "formatsComplete": false,
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_7/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "EN-EL15b",
        "protocol": "DC",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_7/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "Z",
        "protocol": "Z",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_7/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "mic-in",
        "dir": "in",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_7/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "headphones",
        "dir": "out",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_7/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-c",
        "dir": "out",
        "domain": "data",
        "connector": "USB-C",
        "protocol": "USB",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_7/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "accessory",
        "dir": "in",
        "domain": "control",
        "connector": "Nikon accessory terminal",
        "protocol": "Nikon remote",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_7/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "nikon-z6-ii",
    "type": "camera",
    "name": "Nikon Z6 II",
    "source": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
    "spec": {
      "mount": "Z",
      "coverage": "Full Frame",
      "effectiveMP": 24.5,
      "massKg": 0.615,
      "massCondition": "body only",
      "dimensionsMm": [
        134,
        100.5,
        69.5
      ],
      "mountPoints": [
        "1/4-20"
      ],
      "videoOut": [
        "HDMI"
      ],
      "videoConnector": "HDMI Type C",
      "videoOutputCount": 1,
      "audioIn": [
        "3.5mm"
      ],
      "audioInputCount": 1,
      "control": [
        "Wi-Fi",
        "Bluetooth",
        "Nikon remote"
      ],
      "battery": "EN-EL15c",
      "media": [
        "CFexpress Type B",
        "XQD",
        "SD UHS-II"
      ],
      "mediaSlots": 2,
      "slotLayout": [
        "CFexpress B / XQD",
        "SD"
      ],
      "powerInput": [
        "EN-EL15c",
        "EH-7P charging adapter",
        "EH-5d/c/b via EP-5B"
      ],
      "environment": "0…40 °C; ≤85% RH no condensation"
    },
    "notes": "Два различных физических слота; Mini HDMI, не полноразмерный. Скорость записи и внешние форматы требуют уточнения.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "effectiveMP": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massCondition": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dimensionsMm": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mountPoints": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoConnector": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioIn": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioInputCount": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "control": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "media": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mediaSlots": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "slotLayout": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerInput": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "environment": {
        "url": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "hdmi-out",
        "dir": "out",
        "domain": "video",
        "connector": "HDMI C",
        "protocol": "HDMI",
        "formats": [],
        "formatsComplete": false,
        "source": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "mic-in",
        "dir": "in",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "headphones",
        "dir": "out",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-c",
        "dir": "out",
        "domain": "data",
        "connector": "USB-C",
        "protocol": "USB",
        "source": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "accessory",
        "dir": "in",
        "domain": "control",
        "connector": "Nikon accessory terminal",
        "protocol": "Nikon remote",
        "source": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "EN-EL15c",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "source": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "Z",
        "protocol": "Z",
        "source": "https://onlinemanual.nikonimglib.com/z7II_z6II/en/15_technical_notes_08.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "nikon-z6",
    "type": "camera",
    "name": "Nikon Z6",
    "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_6/",
    "spec": {
      "mount": "Z",
      "coverage": "Full Frame",
      "effectiveMP": 24.5,
      "massKg": 0.585,
      "massReadyKg": 0.675,
      "massCondition": "body only",
      "videoOut": [
        "HDMI"
      ],
      "videoConnector": "HDMI Type C",
      "videoOutputCount": 1,
      "battery": "EN-EL15b",
      "media": [
        "XQD",
        "CFexpress Type B"
      ],
      "mediaSlots": 1,
      "slotLayout": [
        "XQD / CFexpress B"
      ],
      "audioIn": [
        "3.5mm"
      ],
      "audioInputCount": 1,
      "control": [
        "Wi-Fi",
        "Bluetooth",
        "Nikon remote"
      ]
    },
    "notes": "CFexpress Type B по актуальному руководству; проверить прошивку и список карт. Порты питания и HDMI-режимы требуют отдельной проверки.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_6/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_6/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "effectiveMP": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_6/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_6/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massReadyKg": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_6/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massCondition": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_6/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_6/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoConnector": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_6/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_6/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_6/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "media": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_6/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mediaSlots": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_6/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "slotLayout": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_6/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioIn": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_6/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioInputCount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_6/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "control": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_6/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "hdmi-out",
        "dir": "out",
        "domain": "video",
        "connector": "HDMI C",
        "protocol": "HDMI",
        "formatsComplete": false,
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_6/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "EN-EL15b",
        "protocol": "DC",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_6/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "Z",
        "protocol": "Z",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_6/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "mic-in",
        "dir": "in",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_6/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "headphones",
        "dir": "out",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_6/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-c",
        "dir": "out",
        "domain": "data",
        "connector": "USB-C",
        "protocol": "USB",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_6/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "accessory",
        "dir": "in",
        "domain": "control",
        "connector": "Nikon accessory terminal",
        "protocol": "Nikon remote",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_6/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "nikon-zf",
    "type": "camera",
    "name": "Nikon Zf",
    "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_f/",
    "spec": {
      "mount": "Z",
      "coverage": "Full Frame",
      "videoOut": [
        "HDMI"
      ],
      "videoConnector": "HDMI Type D",
      "videoOutputCount": 1,
      "battery": "EN-EL15c",
      "media": [
        "SD UHS-II",
        "microSDHC",
        "microSDXC"
      ],
      "mediaSlots": 2,
      "slotLayout": [
        "SD UHS-II",
        "microSD UHS-I"
      ]
    },
    "notes": "Два разных слота SD и microSD. Остальные интерфейсы уточняются.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_f/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_f/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_f/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoConnector": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_f/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_f/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_f/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "media": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_f/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mediaSlots": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_f/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "slotLayout": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_f/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "hdmi-out",
        "dir": "out",
        "domain": "video",
        "connector": "HDMI D",
        "protocol": "HDMI",
        "formats": [],
        "formatsComplete": false,
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_f/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "EN-EL15c",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_f/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "Z",
        "protocol": "Z",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_f/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "nikon-zfc",
    "type": "camera",
    "name": "Nikon Zfc",
    "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_fc/",
    "spec": {
      "mount": "Z",
      "coverage": "APS-C",
      "massKg": 0.39,
      "massReadyKg": 0.445,
      "massCondition": "body only",
      "dimensionsMm": [
        134.5,
        93.5,
        43.5
      ],
      "battery": "EN-EL25",
      "videoOut": [
        "HDMI"
      ],
      "videoConnector": "HDMI Type D",
      "videoOutputCount": 1,
      "audioIn": [
        "3.5mm"
      ],
      "audioInputCount": 1,
      "control": [
        "Wi-Fi",
        "Bluetooth"
      ],
      "powerInput": [
        "EN-EL25",
        "EH-7P charging adapter"
      ],
      "recordModes": [
        "H.264"
      ],
      "recordResolutions": [
        "3840x2160 up to 30p",
        "1920x1080 up to 120p"
      ],
      "environment": "0…40 °C; ≤85% RH no condensation"
    },
    "notes": "Порт наушников не добавлен: в таблице интерфейсов не указан. Носители требуют сверки.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_fc/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_fc/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_fc/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massReadyKg": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_fc/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massCondition": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_fc/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dimensionsMm": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_fc/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_fc/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_fc/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoConnector": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_fc/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_fc/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioIn": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_fc/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioInputCount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_fc/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "control": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_fc/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerInput": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_fc/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "recordModes": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_fc/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "recordResolutions": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_fc/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "environment": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_fc/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "hdmi-out",
        "dir": "out",
        "domain": "video",
        "connector": "HDMI D",
        "protocol": "HDMI",
        "formatsComplete": false,
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_fc/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "EN-EL25",
        "protocol": "DC",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_fc/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "Z",
        "protocol": "Z",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_fc/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "mic-in",
        "dir": "in",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_fc/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-c",
        "dir": "out",
        "domain": "data",
        "connector": "USB-C",
        "protocol": "USB",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_fc/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "nikon-z50-ii",
    "type": "camera",
    "name": "Nikon Z50 II",
    "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z50_2/",
    "spec": {
      "mount": "Z",
      "coverage": "APS-C",
      "massKg": 0.495,
      "massReadyKg": 0.55,
      "massCondition": "body only",
      "dimensionsMm": [
        127,
        96.8,
        66.5
      ],
      "mountPoints": [
        "1/4-20"
      ],
      "videoOut": [
        "HDMI"
      ],
      "videoConnector": "HDMI Type D",
      "videoOutputCount": 1,
      "battery": "EN-EL25a",
      "supportedBatteries": [
        "EN-EL25a",
        "EN-EL25"
      ],
      "media": [
        "SD UHS-II"
      ],
      "mediaSlots": 1,
      "powerInput": [
        "EN-EL25a",
        "EH-8P via UC-E25"
      ],
      "environment": "0…40 °C; ≤85% RH no condensation"
    },
    "notes": "Micro HDMI. Остальные интерфейсы уточняются.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z50_2/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z50_2/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z50_2/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massReadyKg": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z50_2/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massCondition": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z50_2/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dimensionsMm": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z50_2/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mountPoints": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z50_2/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z50_2/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoConnector": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z50_2/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z50_2/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z50_2/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "supportedBatteries": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z50_2/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "media": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z50_2/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mediaSlots": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z50_2/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerInput": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z50_2/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "environment": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z50_2/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "hdmi-out",
        "dir": "out",
        "domain": "video",
        "connector": "HDMI D",
        "protocol": "HDMI",
        "formats": [],
        "formatsComplete": false,
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z50_2/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "EN-EL25a",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z50_2/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "Z",
        "protocol": "Z",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z50_2/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "nikon-z50",
    "type": "camera",
    "name": "Nikon Z50",
    "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_50/",
    "spec": {
      "mount": "Z",
      "coverage": "APS-C",
      "massKg": 0.395,
      "massReadyKg": 0.45,
      "massCondition": "body only",
      "dimensionsMm": [
        126.5,
        93.5,
        60
      ],
      "mountPoints": [
        "1/4-20"
      ],
      "battery": "EN-EL25",
      "media": [
        "SD UHS-I"
      ],
      "mediaSlots": 1,
      "videoOut": [
        "HDMI"
      ],
      "videoConnector": "HDMI Type D",
      "videoOutputCount": 1,
      "audioIn": [
        "3.5mm"
      ],
      "audioInputCount": 1,
      "control": [
        "Wi-Fi",
        "Bluetooth"
      ],
      "powerInput": [
        "EN-EL25",
        "EH-73P"
      ],
      "environment": "0…40 °C; ≤85% RH no condensation"
    },
    "notes": "Micro USB, а не USB-C. Порт наушников не указан.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_50/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_50/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_50/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massReadyKg": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_50/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massCondition": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_50/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dimensionsMm": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_50/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mountPoints": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_50/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_50/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "media": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_50/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mediaSlots": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_50/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_50/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoConnector": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_50/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_50/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioIn": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_50/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioInputCount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_50/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "control": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_50/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerInput": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_50/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "environment": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_50/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "hdmi-out",
        "dir": "out",
        "domain": "video",
        "connector": "HDMI D",
        "protocol": "HDMI",
        "formatsComplete": false,
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_50/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "EN-EL25",
        "protocol": "DC",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_50/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "Z",
        "protocol": "Z",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_50/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "mic-in",
        "dir": "in",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_50/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "micro-usb",
        "dir": "out",
        "domain": "data",
        "connector": "Micro USB",
        "protocol": "USB 2.0",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_50/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "nikon-z30",
    "type": "camera",
    "name": "Nikon Z30",
    "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_30/",
    "spec": {
      "mount": "Z",
      "coverage": "APS-C",
      "battery": "EN-EL25",
      "media": [
        "SD UHS-I"
      ],
      "mediaSlots": 1,
      "videoOut": [
        "HDMI"
      ],
      "videoConnector": "HDMI Type D",
      "videoOutputCount": 1,
      "recordResolutions": [
        "1920x1080 up to 120p"
      ]
    },
    "notes": "Указаны подтверждённые интерфейсы; остальные характеристики по руководству.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_30/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_30/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_30/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "media": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_30/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mediaSlots": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_30/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_30/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoConnector": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_30/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_30/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "recordResolutions": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_30/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "hdmi-out",
        "dir": "out",
        "domain": "video",
        "connector": "HDMI D",
        "protocol": "HDMI",
        "formatsComplete": false,
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_30/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "EN-EL25",
        "protocol": "DC",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_30/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "Z",
        "protocol": "Z",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_30/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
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
    "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
    "spec": {
      "mount": "Z",
      "coverage": "Full Frame",
      "massKg": 0.59,
      "massReadyKg": 0.675,
      "massCondition": "body only",
      "dimensionsMm": [
        134,
        100.5,
        69.5
      ],
      "battery": "EN-EL15c",
      "media": [
        "SD UHS-II"
      ],
      "mediaSlots": 2,
      "slotLayout": [
        "SD UHS-II",
        "SD UHS-II"
      ],
      "videoOut": [
        "HDMI"
      ],
      "videoConnector": "HDMI Type C",
      "videoOutputCount": 1,
      "audioIn": [
        "3.5mm"
      ],
      "audioInputCount": 1,
      "control": [
        "Wi-Fi",
        "Bluetooth",
        "Nikon remote"
      ],
      "recordModes": [
        "H.264"
      ],
      "recordResolutions": [
        "3840x2160 up to 30p",
        "1920x1080 up to 60p"
      ],
      "powerInput": [
        "EN-EL15c",
        "EH-7P",
        "EH-5d/c/b via EP-5B"
      ],
      "environment": "0…40 °C; ≤85% RH no condensation"
    },
    "notes": "Два SD-слота. Формат внешнего HDMI и длительность работы отдельно.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massReadyKg": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massCondition": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dimensionsMm": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "media": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mediaSlots": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "slotLayout": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoConnector": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioIn": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioInputCount": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "control": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "recordModes": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "recordResolutions": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerInput": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "environment": {
        "url": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "hdmi-out",
        "dir": "out",
        "domain": "video",
        "connector": "HDMI C",
        "protocol": "HDMI",
        "formatsComplete": false,
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "EN-EL15c",
        "protocol": "DC",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "Z",
        "protocol": "Z",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "mic-in",
        "dir": "in",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "headphones",
        "dir": "out",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-c",
        "dir": "out",
        "domain": "data",
        "connector": "USB-C",
        "protocol": "USB",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "accessory",
        "dir": "in",
        "domain": "control",
        "connector": "Nikon accessory terminal",
        "protocol": "Nikon remote",
        "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_5/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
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
    "source": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/selp1635g/specifications",
    "spec": {
      "mount": "E",
      "coverage": "Full Frame",
      "focalRange": [
        16,
        35
      ],
      "aperture": "4",
      "filterDiameter": 72,
      "massKg": 0.353,
      "zoomControl": "power",
      "minFocusM": [
        0.28,
        0.24
      ]
    },
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/selp1635g/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/selp1635g/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "focalRange": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/selp1635g/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "aperture": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/selp1635g/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "filterDiameter": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/selp1635g/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/selp1635g/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "zoomControl": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/selp1635g/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "minFocusM": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/selp1635g/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "mount",
        "dir": "in",
        "domain": "mechanical",
        "connector": "E",
        "protocol": "E",
        "source": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/selp1635g/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "sony-fe-24mm-f2-8-g",
    "type": "lens",
    "name": "Sony FE 24mm F2.8 G",
    "source": "https://electronics.sony.com/imaging/lenses/full-frame-e-mount/p/sel24f28g",
    "spec": {
      "mount": "E",
      "coverage": "Full Frame",
      "focalRange": [
        24,
        24
      ],
      "aperture": "2.8",
      "filterDiameter": 49
    },
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://electronics.sony.com/imaging/lenses/full-frame-e-mount/p/sel24f28g",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://electronics.sony.com/imaging/lenses/full-frame-e-mount/p/sel24f28g",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "focalRange": {
        "url": "https://electronics.sony.com/imaging/lenses/full-frame-e-mount/p/sel24f28g",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "aperture": {
        "url": "https://electronics.sony.com/imaging/lenses/full-frame-e-mount/p/sel24f28g",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "filterDiameter": {
        "url": "https://electronics.sony.com/imaging/lenses/full-frame-e-mount/p/sel24f28g",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "mount",
        "dir": "in",
        "domain": "mechanical",
        "connector": "E",
        "protocol": "E",
        "source": "https://electronics.sony.com/imaging/lenses/full-frame-e-mount/p/sel24f28g",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "sony-fe-35mm-f1-4-gm",
    "type": "lens",
    "name": "Sony FE 35mm F1.4 GM",
    "source": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel35f14gm/specifications",
    "spec": {
      "mount": "E",
      "coverage": "Full Frame",
      "focalRange": [
        35,
        35
      ],
      "aperture": "1.4",
      "filterDiameter": 67,
      "massKg": 0.524,
      "focusControl": "AF/MF",
      "minFocusM": [
        0.27,
        0.25
      ]
    },
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel35f14gm/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel35f14gm/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "focalRange": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel35f14gm/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "aperture": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel35f14gm/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "filterDiameter": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel35f14gm/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel35f14gm/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "focusControl": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel35f14gm/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "minFocusM": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel35f14gm/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "mount",
        "dir": "in",
        "domain": "mechanical",
        "connector": "E",
        "protocol": "E",
        "source": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel35f14gm/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "sony-fe-70-200mm-f4-macro-g-oss-ii",
    "type": "lens",
    "name": "Sony FE 70-200mm F4 Macro G OSS II",
    "source": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70200g2/specifications",
    "spec": {
      "mount": "E",
      "coverage": "Full Frame",
      "focalRange": [
        70,
        200
      ],
      "aperture": "4",
      "filterDiameter": 72,
      "massKg": 0.794,
      "stabilization": "OSS",
      "zoomControl": "manual",
      "minFocusM": [
        0.26,
        0.42
      ]
    },
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70200g2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70200g2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "focalRange": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70200g2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "aperture": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70200g2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "filterDiameter": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70200g2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70200g2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "stabilization": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70200g2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "zoomControl": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70200g2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "minFocusM": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70200g2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "mount",
        "dir": "in",
        "domain": "mechanical",
        "connector": "E",
        "protocol": "E",
        "source": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70200g2/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "sony-e-70-350mm-f4-5-6-3-g-oss",
    "type": "lens",
    "name": "Sony E 70-350mm F4.5-6.3 G OSS",
    "source": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70350g/specifications",
    "spec": {
      "mount": "E",
      "coverage": "APS-C",
      "focalRange": [
        70,
        350
      ],
      "aperture": "4.5–6.3",
      "filterDiameter": 67,
      "massKg": 0.625,
      "stabilization": "OSS",
      "zoomControl": "manual",
      "minFocusM": [
        1.1,
        1.5
      ]
    },
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70350g/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70350g/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "focalRange": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70350g/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "aperture": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70350g/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "filterDiameter": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70350g/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70350g/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "stabilization": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70350g/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "zoomControl": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70350g/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "minFocusM": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70350g/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "mount",
        "dir": "in",
        "domain": "mechanical",
        "connector": "E",
        "protocol": "E",
        "source": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70350g/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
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
    "source": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel2470gm/specifications",
    "spec": {
      "mount": "E",
      "coverage": "Full Frame",
      "focalRange": [
        24,
        70
      ],
      "aperture": "2.8",
      "filterDiameter": 82,
      "massKg": 0.886
    },
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel2470gm/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel2470gm/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "focalRange": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel2470gm/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "aperture": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel2470gm/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "filterDiameter": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel2470gm/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel2470gm/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "mount",
        "dir": "in",
        "domain": "mechanical",
        "connector": "E",
        "protocol": "E",
        "source": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel2470gm/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "sony-fe-16-35mm-f2-8-gm-ii",
    "type": "lens",
    "name": "Sony FE 16-35mm F2.8 GM II",
    "source": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel1635gm2/specifications",
    "spec": {
      "mount": "E",
      "coverage": "Full Frame",
      "focalRange": [
        16,
        35
      ],
      "aperture": "2.8",
      "filterDiameter": 82,
      "massKg": 0.547,
      "zoomControl": "manual",
      "minFocusM": 0.22
    },
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel1635gm2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel1635gm2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "focalRange": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel1635gm2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "aperture": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel1635gm2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "filterDiameter": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel1635gm2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel1635gm2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "zoomControl": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel1635gm2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "minFocusM": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel1635gm2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "mount",
        "dir": "in",
        "domain": "mechanical",
        "connector": "E",
        "protocol": "E",
        "source": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel1635gm2/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "sony-fe-70-200mm-f2-8-gm-oss-ii",
    "type": "lens",
    "name": "Sony FE 70-200mm F2.8 GM OSS II",
    "source": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70200gm2/specifications",
    "spec": {
      "mount": "E",
      "coverage": "Full Frame",
      "focalRange": [
        70,
        200
      ],
      "aperture": "2.8",
      "filterDiameter": 77,
      "massKg": 1.045,
      "stabilization": "OSS",
      "zoomControl": "manual",
      "minFocusM": [
        0.4,
        0.82
      ],
      "massCondition": "без штативной лапы"
    },
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70200gm2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70200gm2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "focalRange": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70200gm2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "aperture": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70200gm2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "filterDiameter": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70200gm2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70200gm2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "stabilization": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70200gm2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "zoomControl": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70200gm2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "minFocusM": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70200gm2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massCondition": {
        "url": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70200gm2/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "mount",
        "dir": "in",
        "domain": "mechanical",
        "connector": "E",
        "protocol": "E",
        "source": "https://www.sony.com/electronics/support/lenses-e-mount-lenses/sel70200gm2/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "sony-fe-12-24mm-f2-8-gm",
    "type": "lens",
    "name": "Sony FE 12-24mm F2.8 GM",
    "source": "https://electronics.sony.com/imaging/lenses/all-e-mount/p/sel1224gm",
    "spec": {
      "mount": "E",
      "coverage": "Full Frame",
      "focalRange": [
        12,
        24
      ],
      "aperture": "2.8",
      "filterType": "rear sheet holder"
    },
    "notes": "Индекс модели/семейства. Уточнить точную версию и паспорт.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "mount": {
        "url": "https://electronics.sony.com/imaging/lenses/all-e-mount/p/sel1224gm",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://electronics.sony.com/imaging/lenses/all-e-mount/p/sel1224gm",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "focalRange": {
        "url": "https://electronics.sony.com/imaging/lenses/all-e-mount/p/sel1224gm",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "aperture": {
        "url": "https://electronics.sony.com/imaging/lenses/all-e-mount/p/sel1224gm",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "filterType": {
        "url": "https://electronics.sony.com/imaging/lenses/all-e-mount/p/sel1224gm",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "mount",
        "dir": "in",
        "domain": "mechanical",
        "connector": "E",
        "protocol": "E",
        "source": "https://electronics.sony.com/imaging/lenses/all-e-mount/p/sel1224gm",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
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
    "spec": {
      "capacityWh": 50,
      "nominalV": 14.8,
      "mount": "V-mount",
      "massKg": 0.33,
      "dimensionsMm": [
        107,
        73,
        34
      ],
      "powerOutputs": [
        "USB-A",
        "USB-C",
        "D-Tap",
        "DC 8V",
        "DC 12V",
        "V-mount"
      ],
      "chargers": [
        "16.8V D-Tap",
        "USB-C PD"
      ]
    },
    "notes": "Артикулы исходного поколения из таблицы производителя. Номинальная ёмкость, не переносить лимиты ревизий B/Pro/SE.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "capacityWh": {
        "url": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "nominalV": {
        "url": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mount": {
        "url": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dimensionsMm": {
        "url": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerOutputs": {
        "url": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "chargers": {
        "url": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "usb-a",
        "dir": "out",
        "domain": "power",
        "connector": "USB-A",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "maxA": null,
        "source": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-c",
        "dir": "out",
        "domain": "power",
        "connector": "USB-C",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "maxA": null,
        "source": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "d-tap",
        "dir": "out",
        "domain": "power",
        "connector": "D-Tap",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "maxA": null,
        "source": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "dc-8v",
        "dir": "out",
        "domain": "power",
        "connector": "DC 8V",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "maxA": null,
        "source": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "dc-12v",
        "dir": "out",
        "domain": "power",
        "connector": "DC 12V",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "maxA": null,
        "source": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "bp",
        "dir": "out",
        "domain": "power",
        "connector": "BP",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "maxA": null,
        "source": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "smallrig-vb99-3580",
    "type": "extBattery",
    "name": "SmallRig VB99 (3580)",
    "source": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
    "spec": {
      "capacityWh": 99,
      "nominalV": 14.8,
      "mount": "V-mount",
      "massKg": 0.55,
      "dimensionsMm": [
        107,
        73,
        53
      ],
      "powerOutputs": [
        "USB-A",
        "USB-C",
        "D-Tap",
        "DC 8V",
        "DC 12V",
        "V-mount"
      ],
      "chargers": [
        "16.8V D-Tap",
        "USB-C PD"
      ]
    },
    "notes": "Артикулы исходного поколения из таблицы производителя. Номинальная ёмкость, не переносить лимиты ревизий B/Pro/SE.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "capacityWh": {
        "url": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "nominalV": {
        "url": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mount": {
        "url": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dimensionsMm": {
        "url": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerOutputs": {
        "url": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "chargers": {
        "url": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "usb-a",
        "dir": "out",
        "domain": "power",
        "connector": "USB-A",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "maxA": null,
        "source": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-c",
        "dir": "out",
        "domain": "power",
        "connector": "USB-C",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "maxA": null,
        "source": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "d-tap",
        "dir": "out",
        "domain": "power",
        "connector": "D-Tap",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "maxA": null,
        "source": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "dc-8v",
        "dir": "out",
        "domain": "power",
        "connector": "DC 8V",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "maxA": null,
        "source": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "dc-12v",
        "dir": "out",
        "domain": "power",
        "connector": "DC 12V",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "maxA": null,
        "source": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "bp",
        "dir": "out",
        "domain": "power",
        "connector": "BP",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "maxA": null,
        "source": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "smallrig-vb155-3581",
    "type": "extBattery",
    "name": "SmallRig VB155 (3581)",
    "source": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
    "spec": {
      "capacityWh": 155,
      "nominalV": 14.8,
      "mount": "V-mount",
      "massKg": 0.77,
      "dimensionsMm": [
        107,
        73,
        71
      ],
      "powerOutputs": [
        "USB-A",
        "USB-C",
        "D-Tap",
        "DC 8V",
        "DC 12V",
        "V-mount"
      ],
      "chargers": [
        "16.8V D-Tap",
        "USB-C PD"
      ]
    },
    "notes": "Артикулы исходного поколения из таблицы производителя. Номинальная ёмкость, не переносить лимиты ревизий B/Pro/SE.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "capacityWh": {
        "url": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "nominalV": {
        "url": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mount": {
        "url": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dimensionsMm": {
        "url": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerOutputs": {
        "url": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "chargers": {
        "url": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "usb-a",
        "dir": "out",
        "domain": "power",
        "connector": "USB-A",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "maxA": null,
        "source": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-c",
        "dir": "out",
        "domain": "power",
        "connector": "USB-C",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "maxA": null,
        "source": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "d-tap",
        "dir": "out",
        "domain": "power",
        "connector": "D-Tap",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "maxA": null,
        "source": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "dc-8v",
        "dir": "out",
        "domain": "power",
        "connector": "DC 8V",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "maxA": null,
        "source": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "dc-12v",
        "dir": "out",
        "domain": "power",
        "connector": "DC 12V",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "maxA": null,
        "source": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "bp",
        "dir": "out",
        "domain": "power",
        "connector": "BP",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "maxA": null,
        "source": "https://www.smallrig.com/blog/Choosing-the-Right-Camera-V-Mount-Battery-A-Comprehensive-Guide.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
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
    "source": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
    "spec": {
      "battery": "EN-EL15c",
      "nominalV": 7,
      "capacityMah": 2280,
      "capacityWh": 15.96,
      "massKg": 0.08,
      "dimensionsMm": [
        40,
        56,
        20.5
      ],
      "chargers": [
        "MH-25a",
        "EH-8P via compatible camera"
      ],
      "capacityCondition": "Wh calculated from rated 7.0 V × 2.28 Ah"
    },
    "notes": "Расчётная энергия по номиналу, диапазон напряжения и допустимый ток не опубликованы в этой таблице.",
    "checked": "2026-12-09",
    "status": "partial",
    "fieldSources": {
      "battery": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "nominalV": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "capacityMah": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "capacityWh": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "massKg": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "dimensionsMm": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "chargers": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "capacityCondition": {
        "url": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "battery-out",
        "dir": "out",
        "domain": "power",
        "connector": "EN-EL15c",
        "protocol": "DC",
        "source": "https://onlinemanual.nikonimglib.com/z6III/en/specifications_384.html",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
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
  },
  {
    "id": "sony-a6300",
    "type": "camera",
    "name": "Sony α6300",
    "source": "https://www.bhphotovideo.com/c/product/1399788-REG/sony_ilce_6300m_s_alpha_a6300_mirrorless_digital.html",
    "spec": {
      "mount": "E",
      "coverage": "APS-C",
      "battery": "NP-FW50",
      "videoOut": [
        "HDMI"
      ],
      "videoConnector": "HDMI Type D",
      "videoOutputCount": 1,
      "media": [
        "SD UHS-I",
        "Memory Stick Duo"
      ],
      "mediaSlots": 1
    },
    "notes": "Сверены типы носителя, байонет, штатная батарея и Micro HDMI. Режимы записи и остальные порты уточняются.",
    "status": "partial",
    "checked": "2026-12-09",
    "fieldSources": {
      "mount": {
        "url": "https://www.sony.com/electronics/support/e-mount-body-ilce-6000-series/ilce-6300/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://www.sony.com/electronics/support/e-mount-body-ilce-6000-series/ilce-6300/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://www.sony.com/electronics/support/e-mount-body-ilce-6000-series/ilce-6300/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://www.sony.com/electronics/support/e-mount-body-ilce-6000-series/ilce-6300/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoConnector": {
        "url": "https://www.sony.com/electronics/support/e-mount-body-ilce-6000-series/ilce-6300/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://www.sony.com/electronics/support/e-mount-body-ilce-6000-series/ilce-6300/specifications",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "media": {
        "url": "https://www.bhphotovideo.com/c/product/1399788-REG/sony_ilce_6300m_s_alpha_a6300_mirrorless_digital.html",
        "kind": "retailer",
        "date": "2026-12-09"
      },
      "mediaSlots": {
        "url": "https://www.bhphotovideo.com/c/product/1399788-REG/sony_ilce_6300m_s_alpha_a6300_mirrorless_digital.html",
        "kind": "retailer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "hdmi-out",
        "dir": "out",
        "domain": "video",
        "connector": "HDMI D",
        "protocol": "HDMI",
        "formats": [],
        "source": "https://www.sony.com/electronics/support/e-mount-body-ilce-6000-series/ilce-6300/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09",
        "formatsComplete": false
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "NP-FW50",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "maxA": null,
        "source": "https://www.sony.com/electronics/support/e-mount-body-ilce-6000-series/ilce-6300/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "E",
        "protocol": "E",
        "source": "https://www.sony.com/electronics/support/e-mount-body-ilce-6000-series/ilce-6300/specifications",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "sony-npfw50",
    "type": "battery",
    "name": "Sony NP-FW50",
    "source": "https://electronics.sony.com/imaging/imaging-accessories/imaging-compact-camera-accessories/p/npfw50?sku=npfw50",
    "spec": {
      "battery": "NP-FW50",
      "nominalV": 7.2,
      "capacityWh": 7.3,
      "capacityCondition": "minimum"
    },
    "notes": "",
    "status": "partial",
    "checked": "2026-12-09",
    "fieldSources": {
      "battery": {
        "url": "https://electronics.sony.com/imaging/imaging-accessories/imaging-compact-camera-accessories/p/npfw50?sku=npfw50",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "nominalV": {
        "url": "https://electronics.sony.com/imaging/imaging-accessories/imaging-compact-camera-accessories/p/npfw50?sku=npfw50",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "capacityWh": {
        "url": "https://electronics.sony.com/imaging/imaging-accessories/imaging-compact-camera-accessories/p/npfw50?sku=npfw50",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "capacityCondition": {
        "url": "https://electronics.sony.com/imaging/imaging-accessories/imaging-compact-camera-accessories/p/npfw50?sku=npfw50",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "ports": [
      {
        "id": "battery-out",
        "dir": "out",
        "domain": "power",
        "connector": "NP-FW50",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "maxA": null,
        "source": "https://electronics.sony.com/imaging/imaging-accessories/imaging-compact-camera-accessories/p/npfw50?sku=npfw50",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "blackmagic-pyxis-6k-ef",
    "type": "camera",
    "name": "Blackmagic PYXIS 6K EF",
    "spec": {
      "mount": "EF",
      "coverage": "Full Frame",
      "sensorResolution": [
        6048,
        4032
      ],
      "videoOut": [
        "SDI"
      ],
      "videoOutputCount": 1,
      "videoMax": "2160p60",
      "audioIn": [
        "Mini XLR",
        "3.5mm"
      ],
      "battery": "BP-U",
      "media": [
        "CFexpress Type B",
        "USB-C SSD"
      ],
      "mediaSlots": 2,
      "recordModes": [
        "Blackmagic RAW",
        "H.264 proxy"
      ],
      "control": [
        "USB PTP",
        "Ethernet"
      ],
      "powerInput": [
        "BP-U",
        "External 18V DC supply"
      ]
    },
    "fieldSources": {
      "mount": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "sensorResolution": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoMax": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioIn": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "media": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mediaSlots": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "recordModes": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "control": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerInput": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Отдельная версия байонета. Потребление и допустимый диапазон внешнего питания требуют проверки именно 6K; номинал блока питания не равен потреблению.",
    "ports": [
      {
        "id": "sdi-out",
        "dir": "out",
        "domain": "video",
        "connector": "BNC",
        "protocol": "SDI",
        "formats": [
          "1080p23.98",
          "1080p24",
          "1080p25",
          "1080p29.97",
          "1080p30",
          "1080p50",
          "1080p59.94",
          "1080p60",
          "2160p25",
          "2160p50",
          "2160p60"
        ],
        "formatsComplete": false,
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "mini-xlr",
        "dir": "in",
        "domain": "audio",
        "connector": "Mini XLR",
        "protocol": "analog audio",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "mic-in",
        "dir": "in",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "headphones",
        "dir": "out",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "BP-U",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "dc-in",
        "dir": "in",
        "domain": "power",
        "connector": "2-pin Lemo compatible",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-media",
        "dir": "out",
        "domain": "data",
        "connector": "USB-C",
        "protocol": "USB",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "viewfinder",
        "dir": "out",
        "domain": "video",
        "connector": "USB-C locking",
        "protocol": "Blackmagic viewfinder USB-C",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "EF",
        "protocol": "EF",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "blackmagic-pyxis-6k-pl",
    "type": "camera",
    "name": "Blackmagic PYXIS 6K PL",
    "spec": {
      "mount": "PL",
      "coverage": "Full Frame",
      "sensorResolution": [
        6048,
        4032
      ],
      "videoOut": [
        "SDI"
      ],
      "videoOutputCount": 1,
      "videoMax": "2160p60",
      "audioIn": [
        "Mini XLR",
        "3.5mm"
      ],
      "battery": "BP-U",
      "media": [
        "CFexpress Type B",
        "USB-C SSD"
      ],
      "mediaSlots": 2,
      "recordModes": [
        "Blackmagic RAW",
        "H.264 proxy"
      ],
      "control": [
        "USB PTP",
        "Ethernet"
      ],
      "powerInput": [
        "BP-U",
        "External 18V DC supply"
      ]
    },
    "fieldSources": {
      "mount": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "sensorResolution": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoMax": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioIn": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "media": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mediaSlots": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "recordModes": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "control": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerInput": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Отдельная версия байонета. Потребление и допустимый диапазон внешнего питания требуют проверки именно 6K; номинал блока питания не равен потреблению.",
    "ports": [
      {
        "id": "sdi-out",
        "dir": "out",
        "domain": "video",
        "connector": "BNC",
        "protocol": "SDI",
        "formats": [
          "1080p23.98",
          "1080p24",
          "1080p25",
          "1080p29.97",
          "1080p30",
          "1080p50",
          "1080p59.94",
          "1080p60",
          "2160p25",
          "2160p50",
          "2160p60"
        ],
        "formatsComplete": false,
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "mini-xlr",
        "dir": "in",
        "domain": "audio",
        "connector": "Mini XLR",
        "protocol": "analog audio",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "mic-in",
        "dir": "in",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "headphones",
        "dir": "out",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "BP-U",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "dc-in",
        "dir": "in",
        "domain": "power",
        "connector": "2-pin Lemo compatible",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-media",
        "dir": "out",
        "domain": "data",
        "connector": "USB-C",
        "protocol": "USB",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "viewfinder",
        "dir": "out",
        "domain": "video",
        "connector": "USB-C locking",
        "protocol": "Blackmagic viewfinder USB-C",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "PL",
        "protocol": "PL",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "blackmagic-pyxis-6k-l",
    "type": "camera",
    "name": "Blackmagic PYXIS 6K L",
    "spec": {
      "mount": "L",
      "coverage": "Full Frame",
      "sensorResolution": [
        6048,
        4032
      ],
      "videoOut": [
        "SDI"
      ],
      "videoOutputCount": 1,
      "videoMax": "2160p60",
      "audioIn": [
        "Mini XLR",
        "3.5mm"
      ],
      "battery": "BP-U",
      "media": [
        "CFexpress Type B",
        "USB-C SSD"
      ],
      "mediaSlots": 2,
      "recordModes": [
        "Blackmagic RAW",
        "H.264 proxy"
      ],
      "control": [
        "USB PTP",
        "Ethernet"
      ],
      "powerInput": [
        "BP-U",
        "External 18V DC supply"
      ]
    },
    "fieldSources": {
      "mount": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "coverage": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "sensorResolution": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOut": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoOutputCount": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "videoMax": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "audioIn": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "battery": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "media": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "mediaSlots": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "recordModes": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "control": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerInput": {
        "url": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Отдельная версия байонета. Потребление и допустимый диапазон внешнего питания требуют проверки именно 6K; номинал блока питания не равен потреблению.",
    "ports": [
      {
        "id": "sdi-out",
        "dir": "out",
        "domain": "video",
        "connector": "BNC",
        "protocol": "SDI",
        "formats": [
          "1080p23.98",
          "1080p24",
          "1080p25",
          "1080p29.97",
          "1080p30",
          "1080p50",
          "1080p59.94",
          "1080p60",
          "2160p25",
          "2160p50",
          "2160p60"
        ],
        "formatsComplete": false,
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "mini-xlr",
        "dir": "in",
        "domain": "audio",
        "connector": "Mini XLR",
        "protocol": "analog audio",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "mic-in",
        "dir": "in",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "headphones",
        "dir": "out",
        "domain": "audio",
        "connector": "3.5 mm TRS",
        "protocol": "analog audio",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "battery",
        "dir": "in",
        "domain": "power",
        "connector": "BP-U",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "dc-in",
        "dir": "in",
        "domain": "power",
        "connector": "2-pin Lemo compatible",
        "protocol": "DC",
        "minV": null,
        "maxV": null,
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "usb-media",
        "dir": "out",
        "domain": "data",
        "connector": "USB-C",
        "protocol": "USB",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "viewfinder",
        "dir": "out",
        "domain": "video",
        "connector": "USB-C locking",
        "protocol": "Blackmagic viewfinder USB-C",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "L",
        "protocol": "L",
        "source": "https://www.blackmagicdesign.com/products/blackmagicpyxis/techspecs",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "amaran-100x-s",
    "type": "lamp",
    "name": "amaran 100x S",
    "spec": {
      "lightType": "Bi-color LED",
      "wattsMax": 113,
      "cctRangeK": [
        2700,
        6500
      ],
      "control": [
        "Manual",
        "Sidus Link"
      ],
      "environment": "−10…40 °C",
      "modifierMount": "Bowens",
      "powerInput": [
        "48V DC XLR via compatible power supply"
      ]
    },
    "fieldSources": {
      "lightType": {
        "url": "https://help.aputure.com/en/amaran-100xs-200xs/technical-specifications-photometrics",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "wattsMax": {
        "url": "https://help.aputure.com/en/amaran-100xs-200xs/technical-specifications-photometrics",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "cctRangeK": {
        "url": "https://help.aputure.com/en/amaran-100xs-200xs/technical-specifications-photometrics",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "control": {
        "url": "https://help.aputure.com/en/amaran-100xs-200xs/technical-specifications-photometrics",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "environment": {
        "url": "https://help.aputure.com/en/amaran-100xs-200xs/technical-specifications-photometrics",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "modifierMount": {
        "url": "https://help.aputure.com/en/amaran-100ds-200ds/battery-power",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerInput": {
        "url": "https://help.aputure.com/en/amaran-100ds-200ds/battery-power",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "source": "https://help.aputure.com/en/amaran-100ds-200ds/battery-power",
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Питание только через подтверждённый блок/решение; распиновка и ток не подтверждены.",
    "ports": [
      {
        "id": "modifier",
        "dir": "out",
        "domain": "mechanical",
        "connector": "Bowens",
        "protocol": "Bowens",
        "source": "https://help.aputure.com/en/amaran-100ds-200ds/battery-power",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "dc-in",
        "dir": "in",
        "domain": "power",
        "connector": "48V DC XLR",
        "protocol": "DC",
        "minV": 48,
        "maxV": 48,
        "source": "https://help.aputure.com/en/amaran-100ds-200ds/battery-power",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "amaran-200x-s",
    "type": "lamp",
    "name": "amaran 200x S",
    "spec": {
      "lightType": "Bi-color LED",
      "wattsMax": 229,
      "cctRangeK": [
        2700,
        6500
      ],
      "control": [
        "Manual",
        "Sidus Link"
      ],
      "environment": "−10…40 °C",
      "modifierMount": "Bowens",
      "powerInput": [
        "48V DC XLR via compatible power supply"
      ]
    },
    "fieldSources": {
      "lightType": {
        "url": "https://help.aputure.com/en/amaran-100xs-200xs/technical-specifications-photometrics",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "wattsMax": {
        "url": "https://help.aputure.com/en/amaran-100xs-200xs/technical-specifications-photometrics",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "cctRangeK": {
        "url": "https://help.aputure.com/en/amaran-100xs-200xs/technical-specifications-photometrics",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "control": {
        "url": "https://help.aputure.com/en/amaran-100xs-200xs/technical-specifications-photometrics",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "environment": {
        "url": "https://help.aputure.com/en/amaran-100xs-200xs/technical-specifications-photometrics",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "modifierMount": {
        "url": "https://help.aputure.com/en/amaran-100ds-200ds/battery-power",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "powerInput": {
        "url": "https://help.aputure.com/en/amaran-100ds-200ds/battery-power",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "source": "https://help.aputure.com/en/amaran-100ds-200ds/battery-power",
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Питание только через подтверждённый блок/решение; распиновка и ток не подтверждены.",
    "ports": [
      {
        "id": "modifier",
        "dir": "out",
        "domain": "mechanical",
        "connector": "Bowens",
        "protocol": "Bowens",
        "source": "https://help.aputure.com/en/amaran-100ds-200ds/battery-power",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "dc-in",
        "dir": "in",
        "domain": "power",
        "connector": "48V DC XLR",
        "protocol": "DC",
        "minV": 48,
        "maxV": 48,
        "source": "https://help.aputure.com/en/amaran-100ds-200ds/battery-power",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ]
  },
  {
    "id": "smallrig-2956",
    "type": "cable",
    "name": "SmallRig Ultra Slim 4K HDMI 35 cm (2956)",
    "spec": {
      "endA": "HDMI A",
      "endB": "HDMI A",
      "protocol": "HDMI",
      "lengthM": 0.35
    },
    "fieldSources": {
      "endA": {
        "url": "https://www.smallrig.com/smallrig-ultra-slim-4k-hdmi-cable-35cm-2956.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "endB": {
        "url": "https://www.smallrig.com/smallrig-ultra-slim-4k-hdmi-cable-35cm-2956.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "protocol": {
        "url": "https://www.smallrig.com/smallrig-ultra-slim-4k-hdmi-cable-35cm-2956.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "lengthM": {
        "url": "https://www.smallrig.com/smallrig-ultra-slim-4k-hdmi-cable-35cm-2956.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "source": "https://www.smallrig.com/smallrig-ultra-slim-4k-hdmi-cable-35cm-2956.html",
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Проверить требуемую полосу и формат по паспорту; длина 35 см."
  },
  {
    "id": "belden-1694a",
    "type": "cable",
    "name": "Belden 1694A — коаксиальный кабель (без разъёмов)",
    "spec": {
      "protocol": "SDI",
      "impedanceOhm": 75,
      "cableType": "RG-6"
    },
    "fieldSources": {
      "protocol": {
        "url": "https://www.belden.com/products/cable/coax-triax-cable/75-ohm-coax-cable/1694a",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "impedanceOhm": {
        "url": "https://www.belden.com/products/cable/coax-triax-cable/75-ohm-coax-cable/1694a",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "cableType": {
        "url": "https://www.belden.com/products/cable/coax-triax-cable/75-ohm-coax-cable/1694a",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "source": "https://www.belden.com/products/cable/coax-triax-cable/75-ohm-coax-cable/1694a",
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Это кабельный материал, не готовый BNC–BNC шнур; длина, разъёмы и итоговый тракт отдельно."
  },
  {
    "id": "angelbird-av-pro-se-cfb-512",
    "type": "media",
    "name": "Angelbird AV PRO SE CFexpress B 2.0 512 GB",
    "spec": {
      "mediaType": "CFexpress Type B",
      "capacityGB": 512,
      "minSustainedMBps": 800
    },
    "fieldSources": {
      "mediaType": {
        "url": "https://www.angelbird.com/prod/av-pro-cfexpress-se-type-b-2919/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "capacityGB": {
        "url": "https://www.angelbird.com/prod/av-pro-cfexpress-se-type-b-2919/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "minSustainedMBps": {
        "url": "https://www.angelbird.com/prod/av-pro-cfexpress-se-type-b-2919/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "source": "https://www.angelbird.com/prod/av-pro-cfexpress-se-type-b-2919/",
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Заявленная длительная скорость; совместимость камеры и режима по списку производителя."
  },
  {
    "id": "smallrig-3042b",
    "type": "cable",
    "name": "SmallRig HDMI D–A 35 cm (3042B)",
    "source": "https://www.smallrig.com/Ultra-Slim-4K-HDMI-Data-Cable-D-to-A-35cm-3042B.html",
    "spec": {
      "endA": "HDMI D",
      "endB": "HDMI A",
      "protocol": "HDMI",
      "lengthM": 0.35
    },
    "fieldSources": {
      "endA": {
        "url": "https://www.smallrig.com/Ultra-Slim-4K-HDMI-Data-Cable-D-to-A-35cm-3042B.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "endB": {
        "url": "https://www.smallrig.com/Ultra-Slim-4K-HDMI-Data-Cable-D-to-A-35cm-3042B.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "protocol": {
        "url": "https://www.smallrig.com/Ultra-Slim-4K-HDMI-Data-Cable-D-to-A-35cm-3042B.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "lengthM": {
        "url": "https://www.smallrig.com/Ultra-Slim-4K-HDMI-Data-Cable-D-to-A-35cm-3042B.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Совпадение концов и протокола не гарантирует полосу, направление, длину трассы, полярность и безопасность. Коаксиальный материал без разъёмов не предлагается как готовый кабель."
  },
  {
    "id": "smallrig-3040",
    "type": "cable",
    "name": "SmallRig HDMI C–A 35 cm (3040)",
    "source": "https://www.smallrig.com/smallrig-ultra-slim-4k-hdmi-cable-c-to-a-35cm-3040.html",
    "spec": {
      "endA": "HDMI C",
      "endB": "HDMI A",
      "protocol": "HDMI",
      "lengthM": 0.35
    },
    "fieldSources": {
      "endA": {
        "url": "https://www.smallrig.com/smallrig-ultra-slim-4k-hdmi-cable-c-to-a-35cm-3040.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "endB": {
        "url": "https://www.smallrig.com/smallrig-ultra-slim-4k-hdmi-cable-c-to-a-35cm-3040.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "protocol": {
        "url": "https://www.smallrig.com/smallrig-ultra-slim-4k-hdmi-cable-c-to-a-35cm-3040.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "lengthM": {
        "url": "https://www.smallrig.com/smallrig-ultra-slim-4k-hdmi-cable-c-to-a-35cm-3040.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Совпадение концов и протокола не гарантирует полосу, направление, длину трассы, полярность и безопасность. Коаксиальный материал без разъёмов не предлагается как готовый кабель."
  },
  {
    "id": "smallrig-3043",
    "type": "cable",
    "name": "SmallRig HDMI D–A 55 cm (3043)",
    "source": "https://www.smallrig.com/smallrig-ultra-slim-4k-hdmi-cable-d-to-a-55cm-3043.html",
    "spec": {
      "endA": "HDMI D",
      "endB": "HDMI A",
      "protocol": "HDMI",
      "lengthM": 0.55
    },
    "fieldSources": {
      "endA": {
        "url": "https://www.smallrig.com/smallrig-ultra-slim-4k-hdmi-cable-d-to-a-55cm-3043.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "endB": {
        "url": "https://www.smallrig.com/smallrig-ultra-slim-4k-hdmi-cable-d-to-a-55cm-3043.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "protocol": {
        "url": "https://www.smallrig.com/smallrig-ultra-slim-4k-hdmi-cable-d-to-a-55cm-3043.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "lengthM": {
        "url": "https://www.smallrig.com/smallrig-ultra-slim-4k-hdmi-cable-d-to-a-55cm-3043.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Совпадение концов и протокола не гарантирует полосу, направление, длину трассы, полярность и безопасность. Коаксиальный материал без разъёмов не предлагается как готовый кабель."
  },
  {
    "id": "smallrig-4795",
    "type": "cable",
    "name": "SmallRig HDMI D–A 100 cm (4795)",
    "source": "https://www.smallrig.com/Ultra-Slim-4K-HDMI-Data-Cable-D-to-A-100cm-4795.html",
    "spec": {
      "endA": "HDMI D",
      "endB": "HDMI A",
      "protocol": "HDMI",
      "lengthM": 1
    },
    "fieldSources": {
      "endA": {
        "url": "https://www.smallrig.com/Ultra-Slim-4K-HDMI-Data-Cable-D-to-A-100cm-4795.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "endB": {
        "url": "https://www.smallrig.com/Ultra-Slim-4K-HDMI-Data-Cable-D-to-A-100cm-4795.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "protocol": {
        "url": "https://www.smallrig.com/Ultra-Slim-4K-HDMI-Data-Cable-D-to-A-100cm-4795.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "lengthM": {
        "url": "https://www.smallrig.com/Ultra-Slim-4K-HDMI-Data-Cable-D-to-A-100cm-4795.html",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Совпадение концов и протокола не гарантирует полосу, направление, длину трассы, полярность и безопасность. Коаксиальный материал без разъёмов не предлагается как готовый кабель."
  },
  {
    "id": "rode-xlr-3m",
    "type": "cable",
    "name": "RØDE XLR-3, 3 m",
    "source": "https://rode.com/en-nl/products/xlr-to-xlr",
    "spec": {
      "endA": "XLR3",
      "endB": "XLR3",
      "protocol": "analog audio",
      "lengthM": 3
    },
    "fieldSources": {
      "endA": {
        "url": "https://rode.com/en-nl/products/xlr-to-xlr",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "endB": {
        "url": "https://rode.com/en-nl/products/xlr-to-xlr",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "protocol": {
        "url": "https://rode.com/en-nl/products/xlr-to-xlr",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "lengthM": {
        "url": "https://rode.com/en-nl/products/xlr-to-xlr",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Совпадение концов и протокола не гарантирует полосу, направление, длину трассы, полярность и безопасность. Коаксиальный материал без разъёмов не предлагается как готовый кабель."
  },
  {
    "id": "rode-xlr-6m",
    "type": "cable",
    "name": "RØDE XLR-6, 6 m",
    "source": "https://rode.com/en-nl/products/xlr-to-xlr",
    "spec": {
      "endA": "XLR3",
      "endB": "XLR3",
      "protocol": "analog audio",
      "lengthM": 6
    },
    "fieldSources": {
      "endA": {
        "url": "https://rode.com/en-nl/products/xlr-to-xlr",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "endB": {
        "url": "https://rode.com/en-nl/products/xlr-to-xlr",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "protocol": {
        "url": "https://rode.com/en-nl/products/xlr-to-xlr",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "lengthM": {
        "url": "https://rode.com/en-nl/products/xlr-to-xlr",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Совпадение концов и протокола не гарантирует полосу, направление, длину трассы, полярность и безопасность. Коаксиальный материал без разъёмов не предлагается как готовый кабель."
  },
  {
    "id": "canare-l5cfb",
    "type": "cable",
    "name": "Canare L-5CFB — коаксиальный кабель (без разъёмов)",
    "source": "https://www.canare.com/75ohmcoaxcable",
    "spec": {
      "protocol": "SDI",
      "impedanceOhm": 75,
      "cableType": "coax"
    },
    "fieldSources": {
      "protocol": {
        "url": "https://www.canare.com/75ohmcoaxcable",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "impedanceOhm": {
        "url": "https://www.canare.com/75ohmcoaxcable",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "cableType": {
        "url": "https://www.canare.com/75ohmcoaxcable",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Совпадение концов и протокола не гарантирует полосу, направление, длину трассы, полярность и безопасность. Коаксиальный материал без разъёмов не предлагается как готовый кабель."
  },
  {
    "id": "sigma-cine-18-35-t2-pl",
    "type": "lens",
    "name": "Sigma Cine 18–35 T2 (PL)",
    "source": "https://www.sigma-global.com/en/cine-lenses/high-speed-zoom/18_35_2/",
    "spec": {
      "mount": "PL"
    },
    "ports": [
      {
        "id": "mount",
        "dir": "in",
        "domain": "mechanical",
        "connector": "PL",
        "protocol": "PL",
        "source": "https://www.sigma-global.com/en/cine-lenses/high-speed-zoom/18_35_2/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ],
    "fieldSources": {
      "mount": {
        "url": "https://www.sigma-global.com/en/cine-lenses/high-speed-zoom/18_35_2/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Совместимость по стандарту предварительная; сверить точную ревизию, режим и ограничения производителя.",
    "designRef": "sigma-cine-18-35-t2"
  },
  {
    "id": "sigma-cine-18-35-t2-ef",
    "type": "lens",
    "name": "Sigma Cine 18–35 T2 (EF)",
    "source": "https://www.sigma-global.com/en/cine-lenses/high-speed-zoom/18_35_2/",
    "spec": {
      "mount": "EF"
    },
    "ports": [
      {
        "id": "mount",
        "dir": "in",
        "domain": "mechanical",
        "connector": "EF",
        "protocol": "EF",
        "source": "https://www.sigma-global.com/en/cine-lenses/high-speed-zoom/18_35_2/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ],
    "fieldSources": {
      "mount": {
        "url": "https://www.sigma-global.com/en/cine-lenses/high-speed-zoom/18_35_2/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Совместимость по стандарту предварительная; сверить точную ревизию, режим и ограничения производителя.",
    "designRef": "sigma-cine-18-35-t2"
  },
  {
    "id": "sigma-cine-18-35-t2-e",
    "type": "lens",
    "name": "Sigma Cine 18–35 T2 (E)",
    "source": "https://www.sigma-global.com/en/cine-lenses/high-speed-zoom/18_35_2/",
    "spec": {
      "mount": "E"
    },
    "ports": [
      {
        "id": "mount",
        "dir": "in",
        "domain": "mechanical",
        "connector": "E",
        "protocol": "E",
        "source": "https://www.sigma-global.com/en/cine-lenses/high-speed-zoom/18_35_2/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ],
    "fieldSources": {
      "mount": {
        "url": "https://www.sigma-global.com/en/cine-lenses/high-speed-zoom/18_35_2/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Совместимость по стандарту предварительная; сверить точную ревизию, режим и ограничения производителя.",
    "designRef": "sigma-cine-18-35-t2"
  },
  {
    "id": "sigma-cine-35-t15-pl",
    "type": "lens",
    "name": "Sigma Cine 35 T1.5 FF (PL)",
    "source": "https://www.sigma-global.com/en/cine-lenses/ff-high-speed-prime/35_15/",
    "spec": {
      "mount": "PL"
    },
    "ports": [
      {
        "id": "mount",
        "dir": "in",
        "domain": "mechanical",
        "connector": "PL",
        "protocol": "PL",
        "source": "https://www.sigma-global.com/en/cine-lenses/ff-high-speed-prime/35_15/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ],
    "fieldSources": {
      "mount": {
        "url": "https://www.sigma-global.com/en/cine-lenses/ff-high-speed-prime/35_15/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Совместимость по стандарту предварительная; сверить точную ревизию, режим и ограничения производителя.",
    "designRef": "sigma-cine-35-t15"
  },
  {
    "id": "sigma-cine-35-t15-ef",
    "type": "lens",
    "name": "Sigma Cine 35 T1.5 FF (EF)",
    "source": "https://www.sigma-global.com/en/cine-lenses/ff-high-speed-prime/35_15/",
    "spec": {
      "mount": "EF"
    },
    "ports": [
      {
        "id": "mount",
        "dir": "in",
        "domain": "mechanical",
        "connector": "EF",
        "protocol": "EF",
        "source": "https://www.sigma-global.com/en/cine-lenses/ff-high-speed-prime/35_15/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ],
    "fieldSources": {
      "mount": {
        "url": "https://www.sigma-global.com/en/cine-lenses/ff-high-speed-prime/35_15/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Совместимость по стандарту предварительная; сверить точную ревизию, режим и ограничения производителя.",
    "designRef": "sigma-cine-35-t15"
  },
  {
    "id": "sigma-cine-35-t15-e",
    "type": "lens",
    "name": "Sigma Cine 35 T1.5 FF (E)",
    "source": "https://www.sigma-global.com/en/cine-lenses/ff-high-speed-prime/35_15/",
    "spec": {
      "mount": "E"
    },
    "ports": [
      {
        "id": "mount",
        "dir": "in",
        "domain": "mechanical",
        "connector": "E",
        "protocol": "E",
        "source": "https://www.sigma-global.com/en/cine-lenses/ff-high-speed-prime/35_15/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ],
    "fieldSources": {
      "mount": {
        "url": "https://www.sigma-global.com/en/cine-lenses/ff-high-speed-prime/35_15/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Совместимость по стандарту предварительная; сверить точную ревизию, режим и ограничения производителя.",
    "designRef": "sigma-cine-35-t15"
  },
  {
    "id": "arri-signature-prime-47-lpl",
    "type": "lens",
    "name": "ARRI Signature Prime 47 T1.8 (LPL)",
    "source": "https://www.arri.com/en/cine-lenses/signature-lenses/signature-primes-zooms/signature-primes/technical-data-signature-prime",
    "spec": {
      "mount": "LPL"
    },
    "ports": [
      {
        "id": "mount",
        "dir": "in",
        "domain": "mechanical",
        "connector": "LPL",
        "protocol": "LPL",
        "source": "https://www.arri.com/en/cine-lenses/signature-lenses/signature-primes-zooms/signature-primes/technical-data-signature-prime",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ],
    "fieldSources": {
      "mount": {
        "url": "https://www.arri.com/en/cine-lenses/signature-lenses/signature-primes-zooms/signature-primes/technical-data-signature-prime",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Совместимость по стандарту предварительная; сверить точную ревизию, режим и ограничения производителя.",
    "designRef": "arri-signature-prime-47"
  },
  {
    "id": "arri-alexa-35-pl",
    "type": "camera",
    "name": "ARRI ALEXA 35 (PL установлен)",
    "source": "https://www.arri.com/en/camera-systems/cameras/alexa-35",
    "spec": {
      "mount": "PL"
    },
    "ports": [
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "PL",
        "protocol": "PL",
        "source": "https://www.arri.com/en/camera-systems/cameras/alexa-35",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ],
    "fieldSources": {
      "mount": {
        "url": "https://www.arri.com/en/camera-systems/cameras/alexa-35",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Конфигурация с установленным указанным байонетом. Другие байонеты и режимы не подразумеваются; требуется проверка полной комплектации.",
    "designRef": "arri-alexa-35-body"
  },
  {
    "id": "arri-alexa-35-lpl",
    "type": "camera",
    "name": "ARRI ALEXA 35 (LPL установлен)",
    "source": "https://www.arri.com/en/camera-systems/cameras/alexa-35",
    "spec": {
      "mount": "LPL"
    },
    "ports": [
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "LPL",
        "protocol": "LPL",
        "source": "https://www.arri.com/en/camera-systems/cameras/alexa-35",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ],
    "fieldSources": {
      "mount": {
        "url": "https://www.arri.com/en/camera-systems/cameras/alexa-35",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Конфигурация с установленным указанным байонетом. Другие байонеты и режимы не подразумеваются; требуется проверка полной комплектации.",
    "designRef": "arri-alexa-35-body"
  },
  {
    "id": "arri-alexa-mini-lf-lpl",
    "type": "camera",
    "name": "ARRI ALEXA Mini LF (LPL установлен)",
    "source": "https://www.arri.com/en/camera-systems/cameras/alexa-mini-lf",
    "spec": {
      "mount": "LPL"
    },
    "ports": [
      {
        "id": "lens",
        "dir": "out",
        "domain": "mechanical",
        "connector": "LPL",
        "protocol": "LPL",
        "source": "https://www.arri.com/en/camera-systems/cameras/alexa-mini-lf",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ],
    "fieldSources": {
      "mount": {
        "url": "https://www.arri.com/en/camera-systems/cameras/alexa-mini-lf",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Конфигурация с установленным указанным байонетом. Другие байонеты и режимы не подразумеваются; требуется проверка полной комплектации.",
    "designRef": "arri-alexa-mini-lf-body"
  },
  {
    "id": "arri-pl-lpl-k20016936",
    "type": "lensAdapter",
    "name": "ARRI PL-to-LPL Adapter K2.0016936",
    "source": "https://www.arri.com/en/cine-systems/cine-camera-components/lens-mounts-and-adapters/list-of-lens-mounts-adapters",
    "spec": {
      "lensMount": "PL",
      "cameraMount": "LPL",
      "adapterKind": "passive"
    },
    "ports": [
      {
        "id": "camera-side",
        "dir": "in",
        "domain": "mechanical",
        "connector": "LPL",
        "protocol": "LPL",
        "source": "https://www.arri.com/en/cine-systems/cine-camera-components/lens-mounts-and-adapters/list-of-lens-mounts-adapters",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens-side",
        "dir": "out",
        "domain": "mechanical",
        "connector": "PL",
        "protocol": "PL",
        "source": "https://www.arri.com/en/cine-systems/cine-camera-components/lens-mounts-and-adapters/list-of-lens-mounts-adapters",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ],
    "fieldSources": {
      "lensMount": {
        "url": "https://www.arri.com/en/cine-systems/cine-camera-components/lens-mounts-and-adapters/list-of-lens-mounts-adapters",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "cameraMount": {
        "url": "https://www.arri.com/en/cine-systems/cine-camera-components/lens-mounts-and-adapters/list-of-lens-mounts-adapters",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "adapterKind": {
        "url": "https://www.arri.com/en/cine-systems/cine-camera-components/lens-mounts-and-adapters/list-of-lens-mounts-adapters",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Проверить выступ заднего элемента и покрытие сенсора."
  },
  {
    "id": "sigma-mc31-pl-l",
    "type": "lensAdapter",
    "name": "Sigma MC-31 PL–L",
    "source": "https://www.sigma-global.com/en/accessories/mc-31/",
    "spec": {
      "lensMount": "PL",
      "cameraMount": "L",
      "adapterKind": "passive"
    },
    "ports": [
      {
        "id": "camera-side",
        "dir": "in",
        "domain": "mechanical",
        "connector": "L",
        "protocol": "L",
        "source": "https://www.sigma-global.com/en/accessories/mc-31/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens-side",
        "dir": "out",
        "domain": "mechanical",
        "connector": "PL",
        "protocol": "PL",
        "source": "https://www.sigma-global.com/en/accessories/mc-31/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ],
    "fieldSources": {
      "lensMount": {
        "url": "https://www.sigma-global.com/en/accessories/mc-31/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "cameraMount": {
        "url": "https://www.sigma-global.com/en/accessories/mc-31/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "adapterKind": {
        "url": "https://www.sigma-global.com/en/accessories/mc-31/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Проверить совместимость конкретной оптики и корпуса."
  },
  {
    "id": "sigma-mc21-ef-l",
    "type": "lensAdapter",
    "name": "Sigma MC-21 EF–L",
    "source": "https://www.sigma-global.com/en/accessories/mc-21/",
    "spec": {
      "lensMount": "EF",
      "cameraMount": "L",
      "adapterKind": "electronic"
    },
    "ports": [
      {
        "id": "camera-side",
        "dir": "in",
        "domain": "mechanical",
        "connector": "L",
        "protocol": "L",
        "source": "https://www.sigma-global.com/en/accessories/mc-21/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens-side",
        "dir": "out",
        "domain": "mechanical",
        "connector": "EF",
        "protocol": "EF",
        "source": "https://www.sigma-global.com/en/accessories/mc-21/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ],
    "fieldSources": {
      "lensMount": {
        "url": "https://www.sigma-global.com/en/accessories/mc-21/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "cameraMount": {
        "url": "https://www.sigma-global.com/en/accessories/mc-21/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "adapterKind": {
        "url": "https://www.sigma-global.com/en/accessories/mc-21/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Ограниченный перечень Sigma EF, функции и прошивки по таблице совместимости."
  },
  {
    "id": "sigma-mc21-sa-l",
    "type": "lensAdapter",
    "name": "Sigma MC-21 SA–L",
    "source": "https://www.sigma-global.com/en/accessories/mc-21/",
    "spec": {
      "lensMount": "SA",
      "cameraMount": "L",
      "adapterKind": "electronic"
    },
    "ports": [
      {
        "id": "camera-side",
        "dir": "in",
        "domain": "mechanical",
        "connector": "L",
        "protocol": "L",
        "source": "https://www.sigma-global.com/en/accessories/mc-21/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens-side",
        "dir": "out",
        "domain": "mechanical",
        "connector": "SA",
        "protocol": "SA",
        "source": "https://www.sigma-global.com/en/accessories/mc-21/",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ],
    "fieldSources": {
      "lensMount": {
        "url": "https://www.sigma-global.com/en/accessories/mc-21/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "cameraMount": {
        "url": "https://www.sigma-global.com/en/accessories/mc-21/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "adapterKind": {
        "url": "https://www.sigma-global.com/en/accessories/mc-21/",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Ограниченный перечень Sigma SA; проверить камеру."
  },
  {
    "id": "nikon-ftz-ii",
    "type": "lensAdapter",
    "name": "Nikon FTZ II",
    "source": "https://www.nikonusa.com/p/ftz-ii-mount-adapter/4306/overview",
    "spec": {
      "lensMount": "F",
      "cameraMount": "Z",
      "adapterKind": "electronic"
    },
    "ports": [
      {
        "id": "camera-side",
        "dir": "in",
        "domain": "mechanical",
        "connector": "Z",
        "protocol": "Z",
        "source": "https://www.nikonusa.com/p/ftz-ii-mount-adapter/4306/overview",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens-side",
        "dir": "out",
        "domain": "mechanical",
        "connector": "F",
        "protocol": "F",
        "source": "https://www.nikonusa.com/p/ftz-ii-mount-adapter/4306/overview",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ],
    "fieldSources": {
      "lensMount": {
        "url": "https://www.nikonusa.com/p/ftz-ii-mount-adapter/4306/overview",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "cameraMount": {
        "url": "https://www.nikonusa.com/p/ftz-ii-mount-adapter/4306/overview",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "adapterKind": {
        "url": "https://www.nikonusa.com/p/ftz-ii-mount-adapter/4306/overview",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Автофокус и управление зависят от поколения объектива."
  },
  {
    "id": "canon-ef-eos-r",
    "type": "lensAdapter",
    "name": "Canon Mount Adapter EF–EOS R",
    "source": "https://www.usa.canon.com/shop/lenses/lens-accessories/p/mount-adapter-ef-eos-r",
    "spec": {
      "lensMount": "EF",
      "cameraMount": "RF",
      "adapterKind": "electronic"
    },
    "ports": [
      {
        "id": "camera-side",
        "dir": "in",
        "domain": "mechanical",
        "connector": "RF",
        "protocol": "RF",
        "source": "https://www.usa.canon.com/shop/lenses/lens-accessories/p/mount-adapter-ef-eos-r",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens-side",
        "dir": "out",
        "domain": "mechanical",
        "connector": "EF",
        "protocol": "EF",
        "source": "https://www.usa.canon.com/shop/lenses/lens-accessories/p/mount-adapter-ef-eos-r",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ],
    "fieldSources": {
      "lensMount": {
        "url": "https://www.usa.canon.com/shop/lenses/lens-accessories/p/mount-adapter-ef-eos-r",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "cameraMount": {
        "url": "https://www.usa.canon.com/shop/lenses/lens-accessories/p/mount-adapter-ef-eos-r",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "adapterKind": {
        "url": "https://www.usa.canon.com/shop/lenses/lens-accessories/p/mount-adapter-ef-eos-r",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Не все EF cinema объективы поддерживаются, сверить список."
  },
  {
    "id": "canon-control-ring-ef-r",
    "type": "lensAdapter",
    "name": "Canon Control Ring Mount Adapter EF–EOS R",
    "source": "https://www.usa.canon.com/shop/cameras/camera-accessories/adapters-cables/p/control-ring-mount-adapter-ef-eos-r",
    "spec": {
      "lensMount": "EF",
      "cameraMount": "RF",
      "adapterKind": "electronic"
    },
    "ports": [
      {
        "id": "camera-side",
        "dir": "in",
        "domain": "mechanical",
        "connector": "RF",
        "protocol": "RF",
        "source": "https://www.usa.canon.com/shop/cameras/camera-accessories/adapters-cables/p/control-ring-mount-adapter-ef-eos-r",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens-side",
        "dir": "out",
        "domain": "mechanical",
        "connector": "EF",
        "protocol": "EF",
        "source": "https://www.usa.canon.com/shop/cameras/camera-accessories/adapters-cables/p/control-ring-mount-adapter-ef-eos-r",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ],
    "fieldSources": {
      "lensMount": {
        "url": "https://www.usa.canon.com/shop/cameras/camera-accessories/adapters-cables/p/control-ring-mount-adapter-ef-eos-r",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "cameraMount": {
        "url": "https://www.usa.canon.com/shop/cameras/camera-accessories/adapters-cables/p/control-ring-mount-adapter-ef-eos-r",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "adapterKind": {
        "url": "https://www.usa.canon.com/shop/cameras/camera-accessories/adapters-cables/p/control-ring-mount-adapter-ef-eos-r",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Проверить список EF / EF-S; режим APS-C отдельно."
  },
  {
    "id": "metabones-pl-e-bt1",
    "type": "lensAdapter",
    "name": "Metabones ARRI PL Lens to Sony E T CINE Adapter MB_PL-E-BT1",
    "source": "https://www.metabones.com/products/details/MB_PL-E-BT1",
    "spec": {
      "lensMount": "PL",
      "cameraMount": "E",
      "adapterKind": "passive"
    },
    "ports": [
      {
        "id": "camera-side",
        "dir": "in",
        "domain": "mechanical",
        "connector": "E",
        "protocol": "E",
        "source": "https://www.metabones.com/products/details/MB_PL-E-BT1",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens-side",
        "dir": "out",
        "domain": "mechanical",
        "connector": "PL",
        "protocol": "PL",
        "source": "https://www.metabones.com/products/details/MB_PL-E-BT1",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ],
    "fieldSources": {
      "lensMount": {
        "url": "https://www.metabones.com/products/details/MB_PL-E-BT1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "cameraMount": {
        "url": "https://www.metabones.com/products/details/MB_PL-E-BT1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "adapterKind": {
        "url": "https://www.metabones.com/products/details/MB_PL-E-BT1",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Сверить глубину заднего элемента и допустимый список оптики."
  },
  {
    "id": "metabones-pl-e-bt2",
    "type": "lensAdapter",
    "name": "Metabones ARRI PL Lens to Sony E T CINE Adapter S MB_PL-E-BT2",
    "source": "https://www.metabones.com/products/details/MB_PL-E-BT2",
    "spec": {
      "lensMount": "PL",
      "cameraMount": "E",
      "adapterKind": "passive"
    },
    "ports": [
      {
        "id": "camera-side",
        "dir": "in",
        "domain": "mechanical",
        "connector": "E",
        "protocol": "E",
        "source": "https://www.metabones.com/products/details/MB_PL-E-BT2",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      },
      {
        "id": "lens-side",
        "dir": "out",
        "domain": "mechanical",
        "connector": "PL",
        "protocol": "PL",
        "source": "https://www.metabones.com/products/details/MB_PL-E-BT2",
        "sourceKind": "manufacturer",
        "checked": "2026-12-09"
      }
    ],
    "fieldSources": {
      "lensMount": {
        "url": "https://www.metabones.com/products/details/MB_PL-E-BT2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "cameraMount": {
        "url": "https://www.metabones.com/products/details/MB_PL-E-BT2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      },
      "adapterKind": {
        "url": "https://www.metabones.com/products/details/MB_PL-E-BT2",
        "kind": "manufacturer",
        "date": "2026-12-09"
      }
    },
    "status": "partial",
    "checked": "2026-12-09",
    "notes": "Сверить совместимость и опору."
  }
]);
if(typeof module!=="undefined")module.exports=SetBuilderCatalog;
