"use strict";
// Browser smoke test using Chromium's CDP; no runtime dependency in the application.
const assert=require("node:assert/strict"),{spawn}=require("node:child_process"),fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const dir=fs.mkdtempSync(path.join(os.tmpdir(),"set-builder-"));
const browser=spawn(process.env.CHROME_BIN||"google-chrome",["--headless=new","--no-sandbox","--disable-dev-shm-usage","--remote-debugging-port=9223","--user-data-dir="+dir,"about:blank"],{stdio:"ignore"});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
let targets;for(let i=0;i<50;i++){try{targets=await (await fetch("http://127.0.0.1:9223/json/list")).json();if(targets.length)break}catch{}await pause(200)}
assert(targets?.length,"Chromium did not start");
const ws=new WebSocket(targets.find(x=>x.type==="page").webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
let seq=0;const pending=new Map(),errors=[];
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const [r,j]=pending.get(m.id);pending.delete(m.id);m.error?j(Error(m.error.message)):r(m.result)}if(m.method==="Runtime.exceptionThrown")errors.push(m.params.exceptionDetails.text)};
function cdp(method,params={}){return new Promise((r,j)=>{const id=++seq;pending.set(id,[r,j]);ws.send(JSON.stringify({id,method,params}));setTimeout(()=>{if(pending.delete(id))j(Error("CDP timeout: "+method))},10000).unref()})}
async function evalJS(expression){const q=await cdp("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(q.exceptionDetails)throw Error(q.exceptionDetails.exception?.description||q.exceptionDetails.text);return q.result.value}
await cdp("Runtime.enable");await cdp("Page.enable");await cdp("Page.navigate",{url:"http://127.0.0.1:8765/instrumenty/komplektovshchik-proekta.html"});
for(let i=0;i<50;i++){if(await evalJS("document.querySelector('#workspace h1')!==null"))break;await pause(100)}
assert(await evalJS("document.querySelector('#workspace h1')!==null"),"Workspace failed to render");
await evalJS("window.confirm=()=>true;window.prompt=()=> 'Smoke preset'; true");
const click=async selector=>{assert(await evalJS("!!document.querySelector("+JSON.stringify(selector)+")"),selector);await evalJS("document.querySelector("+JSON.stringify(selector)+").click();true")};
await click('[data-tab="workbench"]');await click('[data-action="wb-assembly"][data-value="light-1"]');
await evalJS("(()=>{const x=document.querySelector('[data-scope=wb-view][data-key=model]');x.value='aputure-storm-400x';x.dispatchEvent(new Event('change',{bubbles:true}));return true})()");
await click('[data-action="wb-add-model"]');await click('[data-action="wb-plan-view"][data-value="layout"]');await click('[data-action="lp-add"]');await click('[data-action="lp-marker"][data-value="subject"]');
assert.equal(await evalJS("JSON.parse(localStorage.getItem('pobubnim-set-builder-v1')).engineering.layouts[0].items.length"),1);
await click('[data-action="wb-save-assembly"]');await click('[data-tab="profile"]');assert(await evalJS("document.body.innerText.includes('Smoke preset')"));
await click('[data-tab="catalog"]');assert.equal(await evalJS("document.querySelectorAll('.catalog-grid article.device-card').length"),24);
await click('[data-action="catalog-group"][data-value="lighting"]');
await evalJS("(()=>{const x=document.querySelector('[data-scope=catalog][data-key=query]');x.value='amaran 200x S';x.dispatchEvent(new Event('change',{bubbles:true}));return true})()");
await click('[data-action="catalog-add-assembly"][data-value="amaran-200x-s"]');
assert(await evalJS("JSON.parse(localStorage.getItem('pobubnim-set-builder-v1')).engineering.devices.some(x=>x.model==='amaran-200x-s')"));
await click('[data-action="wb-starter"][data-value="camera-wireless"]');
const nodeSelector=".engineering-canvas .wb-node[data-action=wb-select]";
assert(await evalJS("document.querySelectorAll("+JSON.stringify(nodeSelector)+").length>0"));
await evalJS("(()=>{const n=document.querySelectorAll('.engineering-canvas .wb-node')[1];n.focus();n.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));return true})()");
assert(await evalJS("document.querySelector('.simple-inspector')?.open===true"));
assert(await evalJS("document.querySelectorAll('.engineering-canvas .wb-node[aria-pressed=true]').length===1"));
assert(await evalJS("document.querySelectorAll(\'.engineering-canvas .wb-node\').length >= 4"));assert(await evalJS("document.querySelectorAll(\'.engineering-canvas .wb-edge\').length >= 2"));assert(await evalJS("document.querySelector(\'.wb-legend\').innerText.includes(\'Питание\')"));
assert(await evalJS("JSON.parse(localStorage.getItem('pobubnim-set-builder-v1')).engineering.links.length===4"));
await evalJS("(()=>{const x=document.querySelector('[data-action=wb-cable-model]');if(!x)return false;x.click();return true})()");
assert(await evalJS("JSON.parse(localStorage.getItem('pobubnim-set-builder-v1')).engineering.links.some(x=>x.cableModel==='smallrig-2956')"));
await click('[data-tab="standards"]');
assert(await evalJS("document.body.innerText.includes('Стандарты и интерфейсы')"));
await click('[data-action="catalog-standard"][data-value="mount:lpl"]');
await click('[data-action="catalog-add-assembly"][data-value="arri-alexa-mini-lf-lpl"]');
await click('[data-action="wb-add-optical-chain"][data-value="sigma-cine-35-t15-pl|arri-pl-lpl-k20016936"]');
assert(await evalJS("JSON.parse(localStorage.getItem('pobubnim-set-builder-v1')).engineering.devices.some(d=>d.model==='arri-pl-lpl-k20016936')"));
assert(await evalJS("document.body.innerText.includes('Круг изображения 43.3')"));
await click('[data-tab="rental"]');
assert(await evalJS("document.body.innerText.includes('Комплектация смены')"));
assert(await evalJS("document.body.innerText.includes('Обзор готовности смены')"));
await click('[data-action="workspace-mode"][data-value="pro"]');assert.equal(await evalJS("localStorage.getItem('pobubnim-set-builder-mode')"),"pro");await click('[data-action="workspace-mode"][data-value="simple"]');assert.equal(await evalJS("localStorage.getItem('pobubnim-set-builder-mode')"),"simple");
await evalJS("(()=>{document.querySelector('[data-schedule=start]').value='2026-12-10T08:00';document.querySelector('[data-schedule=end]').value='2026-12-10T18:00';return true})()");
await click('[data-action="rent-schedule-save"]');
assert.equal(await evalJS("JSON.parse(localStorage.getItem('pobubnim-set-builder-v1')).activeShift.schedule.start"),"2026-12-10T08:00");
await click('[data-action="rent-new-shift"]');assert(await evalJS("document.body.innerText.includes('Сравнить смены')"));
assert(await evalJS("!JSON.parse(localStorage.getItem('pobubnim-set-builder-v1')).activeShift.schedule"));
await evalJS("(()=>{document.querySelector('[data-schedule=start]').value='2026-12-10T10:00';document.querySelector('[data-schedule=end]').value='2026-12-10T20:00';return true})()");
await click('[data-action="rent-schedule-save"]');
assert(await evalJS("document.body.innerText.includes('пересечений пар смен: 1')"));await click('[data-action="compare-toggle"]');
assert.equal(await evalJS("JSON.parse(localStorage.getItem('pobubnim-set-builder-v1')).engineering.devices.length"),0);
await evalJS("(()=>{const x=document.querySelector('[data-scope=rental-view][data-key=query]');x.value='Pocket Cinema Camera 6K (2019)';x.dispatchEvent(new Event('change',{bubbles:true}));return true})()");
await click('[data-action="rent-add"][data-value="bmpcc6k-original"]');
await click('[data-action="rent-add"][data-value="bmpcc6k-original"]');
assert.equal(await evalJS("JSON.parse(localStorage.getItem('pobubnim-set-builder-v1')).engineering.cart[0].qty"),2);
await click('[data-action="rent-allocate"]');
assert.equal(await evalJS("JSON.parse(localStorage.getItem('pobubnim-set-builder-v1')).engineering.devices.length"),1);
await click('[data-action="rent-batch-toggle"]');
assert(await evalJS("document.querySelector('[data-action=rent-batch-apply]').disabled"));
await evalJS("(()=>{const x=document.querySelector('[data-scope=rent-batch]');x.value='1';x.dispatchEvent(new Event('change',{bubbles:true}));return true})()");
assert(await evalJS("!document.querySelector('[data-action=rent-batch-apply]').disabled"));
await click('[data-action="rent-batch-apply"]');
assert.equal(await evalJS("JSON.parse(localStorage.getItem('pobubnim-set-builder-v1')).engineering.devices.length"),2);
assert(await evalJS("document.querySelector('[data-tab=workbench]').getAttribute('aria-current')==='page'"));
await click('[data-tab="rental"]');
await evalJS("(()=>{const x=document.querySelector('[data-scope=rental-view][data-key=shift]');x.value='shift-1';x.dispatchEvent(new Event('change',{bubbles:true}));return true})()");
assert(await evalJS("JSON.parse(localStorage.getItem('pobubnim-set-builder-v1')).engineering.devices.some(d=>d.model==='arri-pl-lpl-k20016936')"));
assert.equal(await evalJS("document.querySelector('[data-schedule=start]').value"),"2026-12-10T08:00");
for(const [width,height] of [[390,844],[844,390],[768,1024],[1440,900]]){await cdp("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile:width<768});await click('[data-tab="workbench"]');assert(await evalJS("document.documentElement.scrollWidth<=innerWidth+2"),"Horizontal overflow at "+width);await click('[data-tab="profile"]');assert(await evalJS("document.documentElement.scrollWidth<=innerWidth+2"),"Profile overflow at "+width);await click('[data-tab="catalog"]');assert(await evalJS("document.documentElement.scrollWidth<=innerWidth+2"),"Catalogue overflow at "+width);await click('[data-tab="standards"]');assert(await evalJS("document.documentElement.scrollWidth<=innerWidth+2"),"Standards overflow at "+width);await click('[data-tab="rental"]');assert(await evalJS("document.documentElement.scrollWidth<=innerWidth+2"),"Rental overflow at "+width)}
assert.deepEqual(errors,[]);ws.close();console.log("Chromium smoke passed");
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{browser.kill();try{fs.rmSync(dir,{recursive:true,force:true})}catch{}});
