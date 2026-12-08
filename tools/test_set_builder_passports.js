"use strict";
const assert=require("node:assert/strict");
const C=require("../assets/js/set-builder/catalog.js"),W=require("../assets/js/set-builder/workbench.js"),A=require("../assets/js/set-builder/assemblies.js"),L=require("../assets/js/set-builder/planning.js"),T=require("../assets/js/set-builder/templates.js");
assert.equal(new Set(C.models.map(m=>m.id)).size,C.models.length);
for(const m of C.models){
 assert(C.groups[C.classify(m).group]);assert(C.audit(m).length>0);
 const g=W.blank();g.devices=[W.fromCatalog(m.id,"test")];W.validate(g);
 for(const [k,s] of Object.entries(m.fieldSources||{})){assert(Object.hasOwn(m.spec,k));assert(s.url.startsWith("https://"));assert(["manufacturer","retailer"].includes(s.kind))}
}
for(const t of T.recipes){const g=T.build(t.id);L.validate(g);assert.equal(g.devices.length,t.devices.length);assert.equal(g.links.length,t.links.length);assert(W.check(g).rows.every(x=>x.status!=="conflict"));const target=W.blank();let i=0;L.instantiate(target,g,()=>`clone-${++i}`);assert.equal(target.devices.length,g.devices.length);}
const cam=W.fromCatalog("sony-a6300","cam"),mon=W.fromCatalog("atomos-ninja","mon");
const p=cam.ports.find(x=>x.id==="hdmi-out"),q=mon.ports.find(x=>x.id==="hdmi-in");
assert(C.cablesFor(p,q).some(x=>x.id==="smallrig-3042b"));
assert(!C.cablesFor(p,q).some(x=>x.id==="smallrig-2956"));
assert(!C.cablesFor(p,q).some(x=>x.id==="belden-1694a"));
assert.equal(C.cablesFor({...p,domain:"power"},{...q,domain:"power"}).length,0);
assert.equal(C.get("blackmagic-pyxis-6k-ef").spec.mount,"EF");
assert.equal(C.get("blackmagic-pyxis-6k-pl").spec.mount,"PL");
assert.equal(C.get("blackmagic-pyxis-6k-l").spec.mount,"L");
console.log("Passports, templates and cable candidates passed");
