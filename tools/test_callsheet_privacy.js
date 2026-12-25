"use strict";
// Synthetic fixtures only. Exercise the actual share button handlers and import paths
// without writing to a browser profile, copying to the system clipboard or sending traffic.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const source = fs.readFileSync(path.join(__dirname, "../assets/js/share.js"), "utf8");
const outSource = fs.readFileSync(path.join(__dirname, "../assets/js/callsheet-out.js"), "utf8");
const KEY = "pobubnim-callsheet-v1";
const LOGO = "pobubnim-callsheet-logo";
const fakePrivate = "+7 000 000-01-11", fakeCast = "+7 000 000-02-22", allowed = "+7 000 000-03-33";
const base = {v:2,proj:"DEMO-A",date:"2026-12-24",day:"1",city:"Москва",lat:"55.75",lng:"37.62",tz:"3",
  sched:[{t:"09:00",what:"Сбор группы"}],locs:[{name:"Учебная площадка",addr:"TEST"}],
  crew:[{who:"Test crew",role:"Оператор",phone:fakePrivate,at:"08:30",st:"ok"},{who:"Test contact",role:"Продюсер",phone:allowed,at:"08:00",st:"sent"}],
  cast:[{who:"Test cast",part:"Герой",phone:fakeCast,at:"09:00",ready:"10:00",st:"ok"}],
  scenes:[{what:"HIDDEN_SCENE",where:"",note:""}],
  on:{cast:true,scenes:false,food:false,qr:true},txt:{food:"HIDDEN_TEXT"},notes:"Важно. "+fakePrivate,
  contact:"Test contact",noPhones:true,rev:2,snap:{crew:{name:{at:"08:00",role:"HIDDEN_HISTORY"}},locs:[],sched:[]},sentAt:"HIDDEN_SENT"};
const copy = x => JSON.parse(JSON.stringify(x));
const encode = d => Buffer.from(JSON.stringify(d),"utf8").toString("base64url");
const decode = url => JSON.parse(Buffer.from(url.split("#s=")[1],"base64url").toString("utf8"));
let count=0;
function test(name, fn) { fn(); count++; console.log("OK",name); }
function harness({key=KEY, stored, live, hash="", permission=true, extra={}, failWrite=null}={}) {
  const values = new Map(Object.entries(extra));
  if(stored !== undefined) values.set(key, JSON.stringify(stored));
  let captured, confirmations=0, reloads=0, cancels=0, hashClears=0;
  let domReady, onHashChange, afterChange;
  let share, note;
  const nodes = new Map();
  function el() {
    const e={handlers:{},classList:{add(){},remove(){}},style:{},textContent:"",
      addEventListener(n,f){e.handlers[n]=f},setAttribute(){},appendChild(){},insertAdjacentElement(){},
      querySelector(sel){return lookup(sel)},click(){if(e.handlers.click)e.handlers.click.call(e)},
      remove(){},select(){}};
    return e;
  }
  function lookup(sel){if(!nodes.has(sel))nodes.set(sel, el());return nodes.get(sel)}
  const body=el(), bar=el();
  body.getAttribute=k=>({ "data-draft-key":key,"data-draft-extra":key===KEY?LOGO:"","data-share-label":"Ссылка на лист"})[k]||null;
  body.hasAttribute=()=>false;
  const doc={body,querySelector:s=>s===".paper-bar"?bar:null,createElement(tag){const e=el();if(tag==="button"&&!share)share=e;if(tag==="p"&&!note)note=e;return e},
    addEventListener(n,f){if(n==="DOMContentLoaded")domReady=f}};
  const loc={hash,origin:"https://example.invalid",pathname:"/synthetic",search:"",reload(){reloads++}};
  const store={getItem:k=>values.has(k)?values.get(k):null,setItem(k,v){if(failWrite===k)throw Error("quota");values.set(k,v)},removeItem:k=>values.delete(k)};
  const window={confirm(){confirmations++;return permission}};
  if(live)window.PobubnimCallsheet={snapshot:()=>copy(live),state:()=>live,hasDraft:()=>true,cancelPendingSave(){cancels++},onChange(f){afterChange=f}};
  const context={window,document:doc,location:loc,history:{replaceState(){loc.hash="";hashClears++}},localStorage:store,
    navigator:{clipboard:{writeText(v){captured=v;return Promise.resolve()}}},getComputedStyle(){return{display:"block"}},
    addEventListener(n,f){if(n==="hashchange")onHashChange=f},setTimeout(){return 1},clearTimeout(){},
    btoa:s=>Buffer.from(s,"latin1").toString("base64"),atob:s=>Buffer.from(s,"base64").toString("latin1"),
    escape,unescape,encodeURIComponent,decodeURIComponent};
  vm.runInNewContext(source,context);
  domReady();
  return {click:()=>share.click(),label:()=>share.textContent,captured:()=>captured,confirmations:()=>confirmations,
    reloads:()=>reloads,cancels:()=>cancels,hashClears:()=>hashClears,saved:()=>JSON.parse(store.getItem(key)||"null"),
    backup:()=>window.PobubnimDraftFile.pack(),apply:d=>window.PobubnimDraftFile.apply(d),note:()=>note.textContent,
    hash:d=>{loc.hash="#s="+encode(d);onHashChange()},onChange:()=>afterChange?.(),get:k=>store.getItem(k)};
}
test("client link removes private phones, status, hidden blocks and previous history",()=>{
  const h=harness({stored:base,live:copy(base)});assert.equal(h.label(),"Ссылка для клиента");h.click();
  const data=decode(h.captured()), json=JSON.stringify(data);
  assert(!json.includes(fakePrivate)&&!json.includes(fakeCast));assert(json.includes(allowed));
  for(const s of ["HIDDEN_SCENE","HIDDEN_TEXT","HIDDEN_HISTORY","HIDDEN_SENT"])assert(!json.includes(s));
  assert.equal(data.crew[0].st,undefined);assert.equal(data.snap,null);assert.equal(data.cast[0].who,"Test cast");
  assert.deepEqual(h.saved(),base);assert.equal(h.confirmations(),0);
});
test("no selected contact means no team phone in client payload",()=>{
 const d=copy(base);d.contact="";const h=harness({stored:d,live:d});h.click();assert(!JSON.stringify(decode(h.captured())).includes(allowed));
});
test("reads live checkbox and fields before debounce; backup retains full draft",()=>{
 const stored=copy(base);stored.noPhones=false;const live=copy(base);live.proj="LATEST";
 const h=harness({stored,live});h.click();assert.equal(decode(h.captured()).proj,"LATEST");assert.equal(decode(h.captured()).noPhones,true);
 assert(h.backup().data.crew[0].phone===fakePrivate);assert.equal(h.backup().data.proj,"LATEST");assert.deepEqual(h.saved(),stored);
 live.noPhones=false;h.onChange();assert.equal(h.label(),"Ссылка на лист");h.click();assert.equal(decode(h.captured()).crew[0].phone,fakePrivate);
});
test("working link full data, explicit warning; decline does not copy",()=>{
 const d=copy(base);d.noPhones=false;const h=harness({stored:d,permission:true});h.click();assert.deepEqual(decode(h.captured()),d);assert.equal(h.confirmations(),1);
 const no=harness({stored:d,permission:false});no.click();assert.equal(no.captured(),undefined);assert.deepEqual(no.saved(),d);
});
const other={...copy(base),proj:"DEMO-B",noPhones:false};
test("opening link in fresh browser restores sanitized data",()=>{
 const h=harness({hash:"#s="+encode(base)});assert.equal(h.confirmations(),0);assert.equal(h.saved().proj,"DEMO-A");assert(!JSON.stringify(h.saved()).includes(fakePrivate));assert.equal(h.hashClears(),1);
});
test("initial navigation cancel preserves existing draft byte-for-byte",()=>{
 const h=harness({stored:other,hash:"#s="+encode(base),permission:false});assert.equal(h.confirmations(),1);assert.deepEqual(h.saved(),other);assert.equal(h.hashClears(),1);
});
test("initial navigation replace only after consent",()=>{
 const h=harness({stored:other,hash:"#s="+encode(base),permission:true});assert.equal(h.confirmations(),1);assert.equal(h.saved().proj,"DEMO-A");assert(!JSON.stringify(h.saved()).includes(fakeCast));
});
test("same-tab hashchange cancel preserves pending edit, no reload",()=>{
 const live={...copy(other),proj:"UNSAVED"};const h=harness({stored:other,live,permission:false});h.hash(base);
 assert.equal(h.confirmations(),1);assert.equal(h.reloads(),0);assert.equal(h.cancels(),0);assert.deepEqual(h.saved(),other);assert.equal(h.backup().data.proj,"UNSAVED");
});
test("same-tab hashchange accept cancels previous timer before reload",()=>{
 const h=harness({stored:other,live:other,permission:true});h.hash(base);assert.equal(h.cancels(),1);assert.equal(h.reloads(),1);assert.equal(h.saved().proj,"DEMO-A");
});
test("malformed sheet does not overwrite existing data",()=>{
 for(const bad of [{v:2,crew:"bad"},[],null,{v:3},{v:2,cast:[null]},{v:2,snap:{}},{v:2},{v:2,proj:"DEMO",snap:{crew:{},locs:[null],sched:[]}}]){
  const h=harness({stored:other,hash:"#s="+encode(bad),permission:true});assert.deepEqual(h.saved(),other);assert.equal(h.confirmations(),0);assert.equal(h.hashClears(),1);
 }
});
test("old v1 link opens on fresh browser",()=>{
 const v1={proj:"LEGACY",call:"07:00",end:"19:00",crew:[{who:"Demo",phone:fakePrivate,role:"Оператор"}]};
 const h=harness({hash:"#s="+encode(v1)});assert.deepEqual(h.saved(),v1);
 const client=harness({hash:"#s="+encode({...v1,noPhones:true})});
 assert.equal(client.saved().sched[0].t,"07:00");assert(!JSON.stringify(client.saved()).includes(fakePrivate));
});
test("private full JSON backup opens only after consent and keeps contacts",()=>{
 const object={app:KEY,data:base,extra:{}};
 let h=harness({stored:other,live:other,permission:false});assert.equal(h.apply(object),null);assert.deepEqual(h.saved(),other);
 h=harness({stored:other,live:other,permission:true});assert.equal(h.apply(object),true);assert.deepEqual(h.saved(),base);assert.equal(h.cancels(),1);
});
test("invalid imported logo and storage failure preserve existing draft",()=>{
 const logo=JSON.stringify({src:"data:image/png;base64,AAAA",w:16,h:16});const original=JSON.stringify({src:"data:image/png;base64,BBBB",w:16,h:16});
 let h=harness({stored:other,extra:{[LOGO]:original}});assert.equal(h.apply({app:KEY,data:base,extra:{[LOGO]:"garbage"}}),false);assert.deepEqual(h.saved(),other);assert.equal(h.get(LOGO),original);
 h=harness({stored:other,extra:{[LOGO]:original},failWrite:KEY});assert.equal(h.apply({app:KEY,data:base,extra:{[LOGO]:logo}}),false);assert.deepEqual(h.saved(),other);assert.equal(h.get(LOGO),original);
});
test("unrelated shared tools preserve old export/import and no extra confirmation",()=>{
 for(const key of ["pobubnim-shotlist-v1","pobubnim-brief-v1","pobubnim-checklist-v1"]){
  const first={x:"other-tool",noPhones:true,crew:[{phone:fakePrivate}]};
  const h=harness({key,stored:first});h.click();assert.deepEqual(decode(h.captured()),first);assert.equal(h.confirmations(),0);
  assert.equal(h.apply({app:key,data:{foo:2}}),true);assert.deepEqual(h.saved(),{foo:2});
 }
});
test("real CSV exporter preserves full team mode but omits private contact and status in client mode",()=>{
 const d=copy(base);const C={state:()=>d,people:k=>d[k],contact:()=>d.contact?d.crew[1]:null,
  val:k=>d[k.replace(/^f-/,"")]||"",key:()=>({tl:d.sched,call:{t:"09:00"}}),onChange(){}};
 const node={addEventListener(){}};
 vm.runInNewContext(outSource,{window:{PobubnimCallsheet:C},document:{getElementById:()=>node},navigator:{},location:{pathname:"/test"}});
 let csv=C.csv();assert(!csv.includes(fakePrivate)&&!csv.includes(fakeCast));assert(csv.includes(allowed));assert(!csv.includes("подтвердил"));
 d.noPhones=false;csv=C.csv();assert(csv.includes(fakePrivate)&&csv.includes(fakeCast));assert(csv.includes("подтвердил"));
});
console.log(count+" privacy and compatibility checks passed");
