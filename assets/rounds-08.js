/* Dead Frequency round layers chunk 8/15 (extracted R109, deferred; order preserved). */
/* Round 71 wiring: panel section, R71 save trailer, proof. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 saveWrapped:false,tick:0};
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function checksum(str){
 var h=5381;
 for(var i=0;i<str.length;i++)
  h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);
}
function esc(s){
 if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");
}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{
  var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;
  var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});
  return true;
 }catch(e){return false}
}
function aState(){
 try{return window.DF71A?DF71A.state():{}}catch(e){
  return {}}
}
function bState(){
 try{return window.DF71B?DF71B.state():{}}catch(e){
  return {}}
}

/* ===== save chain audit including R71 ===== */
var EXPECTED=["~R40~","~R42~","~R45~","~R48~",
 "~R50~","~R51~","~R52~","~R53~","~R54~","~R55~",
 "~R56~","~R57~","~R58~","~R59~","~R60~","~R61~",
 "~R62~","~R63~","~R64~","~R65~","~R66~","~R67~",
 "~R68~","~R69~","~R70~","~R71~"];
function auditSaveChain(code){
 code=String(code||"");
 var missing=[],duplicated=[],positions=[];
 EXPECTED.forEach(function(marker){
  var first=code.indexOf(marker);
  var count=code.split(marker).length-1;
  if(first<0)missing.push(marker);
  if(count>1)duplicated.push(marker);
  positions.push(first);
 });
 var ordered=true,last=-1;
 positions.forEach(function(pos){
  if(pos>=0){
   if(pos<last)ordered=false;
   last=pos;
  }
 });
 var finalOk=false;
 var tail=code.split("~R71~");
 if(tail.length>1){
  var parts=tail[tail.length-1]
   .replace(/\s+/g,"").split("~");
  finalOk=parts.length>=2&&
   checksum(parts[0])===parts[1];
 }
 var ok=code.length>0&&!missing.length&&
  !duplicated.length&&ordered&&finalOk;
 var problems=[];
 if(missing.length)
  problems.push("missing "+missing.join(" "));
 if(duplicated.length)
  problems.push("duplicated "+duplicated.join(" "));
 if(!ordered)problems.push("markers out of order");
 if(!finalOk)problems.push("final checksum invalid");
 return {ok:ok,length:code.length,
  markers:EXPECTED.length-missing.length,
  expected:EXPECTED.length,missing:missing,
  duplicated:duplicated,ordered:ordered,
  finalOk:finalOk,
  text:ok?"chain complete, "+EXPECTED.length+
   " trailers in order, final checksum valid":
   problems.join("; ")||"empty code"};
}

/* ===== panel section ===== */
function sectionHTML(idPrefix){
 var a=aState(),b=bState();
 var auditText="not ready";
 try{
  if(window.DF&&DF.exportSave)
   auditText=auditSaveChain(DF.exportSave()).text;
 }catch(e){}
 return "<div id='"+idPrefix+"71' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>PACK WHISPER · CANNERY "+
  "· GRANARY · ROUND 71</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Pack whisper "+(a.pack?"ON":"OFF")+
  " · "+esc(a.packText||"quiet")+"<br>"+
  "Pinned backup · "+
  esc(a.pinText||"nothing pinned yet")+
  " ("+(a.pins||0)+" pins, "+
  (a.restores||0)+" restores)<br>"+
  "Texture budget · "+
  esc(a.lastTexText||"not probed yet")+
  " ("+(a.texChecks||0)+" checks)<br>"+
  "Keeper's cannery chapter "+
  Math.max(1,b.canneryChapter||1)+"/7 · "+
  Math.max(0,b.racksOn||0)+
  "/4 can racks filled (food)<br>"+
  "Derelict granary south-east horizon · "+
  (b.granaryParts||0)+" parts, beacon "+
  (a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, mudflaps and hitch at chapter 2, "+
  "aux tank and skid plate at 4, now chapter "+
  Math.max(1,b.kitChapter||1)+"<br>"+
  "Material whisper "+(a.material?"ON":"OFF")+
  " while placing<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r71='pack'>Pack "+
  (a.pack?"off":"on")+"</button>"+
  "<button data-r71='pinBackup'>Pin current run</button>"+
  "<button data-r71='restorePin'>Restore pinned</button>"+
  "<button data-r71='probeTex'>Probe textures</button>"+
  "<button data-r71='sounds'>Cannery clinks "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r71='beacon'>Granary beacon "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r71='material'>Materials "+
  (a.material?"off":"on")+"</button>"+
  "<button data-r71='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r71='copyreport'>Copy round 71 report</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r71]").forEach(
  function(btn){
   var act=btn.getAttribute("data-r71");
   btn.onclick=function(){
    playSample("ui-click1",.35);
    var a=aState();
    if(act==="pinBackup"){
     if(window.DF71A)DF71A.pinBackup();
     return;
    }
    if(act==="restorePin"){
     if(window.DF71A)DF71A.restorePinned();
     return;
    }
    if(act==="probeTex"){
     if(window.DF71A)DF71A.probeTextures();
     return;
    }
    if(act==="copyreport"){
     if(window.DF71A)DF71A.copyReport();
     return;
    }
    var next={};
    next[act]=!a[act];
    if(window.DF71A)DF71A.setPrefs(next);
    if(window.DF71B)DF71B.setPrefs(next);
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"71"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);
}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"71");
   if(old)old.remove();
   injectInto(c,pair[1]);
  });
}
function watchPanels(){
 var body=document.getElementById("r42panelBody");
 if(body&&!S._panelObs){
  S._panelObs=new MutationObserver(function(){
   injectInto(body,"panel")});
  S._panelObs.observe(body,{childList:true});
  injectInto(body,"panel");
 }
 var sheet=document.getElementById("sheetBody");
 if(sheet&&!S._sheetObs){
  S._sheetObs=new MutationObserver(function(){
   if(document.getElementById("setQual")||
      document.getElementById("saveCode"))
    injectInto(sheet,"sheet")});
  S._sheetObs.observe(sheet,{childList:true});
 }
}

/* ===== R71 save trailer ===== */
function trailerData(){
 var a=aState();
 return {v:1,pack:!!a.pack,pin:!!a.pin,
  sounds:!!a.sounds,beacon:!!a.beacon,
  material:!!a.material,kitOn:!!a.kitOn,
  packShows:a.packShows||0,
  pins:a.pins||0,restores:a.restores||0,
  texChecks:a.texChecks||0};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF71A)DF71A.setPrefs(data);
 if(window.DF71B)DF71B.setPrefs(data);
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF70&&DF70.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R71~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R71~");
  var core=parts[0].replace(/\s+/g,"");
  var ok=origImport(core);
  if(!ok)return ok;
  if(parts.length>1){
   var tail=parts[1].replace(/\s+/g,"").split("~");
   try{
    if(tail.length<2||checksum(tail[0])!==tail[1])
     throw Error("trailer checksum");
    var data=JSON.parse(decodeURIComponent(
     escape(atob(tail[0]))));
    if(!applyTrailer(data))throw Error("trailer version");
   }catch(e){
    toast("<b>Save repaired.</b><br>Run loaded; the "+
     "Round 71 trailer was corrupt and was skipped.",
     5600);
   }
  }
  refreshSections();
  return ok;
 }
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;
 DF.importSave=wrappedImport;
 S.saveWrapped=true;
}

/* ===== init / proof ===== */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF70&&
      DF70.state().ready&&window.DF71A&&window.DF71B&&
      DF71B.state().ready))
  return;
 S.ready=true;
 if(window.DF71A)DF71A.css();
 watchPanels();
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF71A)DF71A.tick();
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest71/.test(location.search+location.hash))
  setTimeout(proof,3500);
}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{
   var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}
  }catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}
 }
 step("pack-whisper",function(){
  var full=DF71A.packReadout(
   {ammo:40,meds:6,food:20,water:20},"day");
  var night=DF71A.packReadout(
   {ammo:2,meds:0,food:1,water:1},"night");
  var low=DF71A.packReadout(
   {ammo:8,meds:6,food:20,water:20},"day");
  var crit=DF71A.packReadout(
   {ammo:40,meds:0,food:20,water:20},"dusk");
  return !full.show&&!night.show&&low.show&&
   low.key==="ammo"&&low.urgency==="warn"&&
   crit.key==="meds"&&crit.urgency==="critical"?
   low.text+" | "+crit.text+
   "; quiet when stocked and after dark":false;
 });
 step("cannery-growth",function(){
  var f1=DF71B.refreshCannery(0,1);
  var f3=DF71B.refreshCannery(14,3);
  var f6=DF71B.refreshCannery(40,6);
  DF71B.refreshCannery();
  return f1.racks===0&&f3.racks===2&&f6.racks===4&&
   f6.parts>f3.parts&&f3.parts>f1.parts?
   "racks 0, 2, 4 with food; kettle, labelling, "+
   "roof, lamp by chapter; parts "+f1.parts+" to "+
   f3.parts+" to "+f6.parts:false;
 });
 step("granary",function(){
  var b=DF71B.state();
  return b.granary&&b.granaryParts>=110?
   b.granaryParts+" parts south-east horizon, twin "+
   "silos, headhouse, conveyor, annex":false;
 });
 step("pinned-backup",function(){
  var code="x".repeat(240)+"~R40~a~R71~b";
  var rec=DF71A.pinRecord(code,3,"dusk",2,1000000);
  var good=DF71A.verifyPin(
   JSON.stringify(rec),1000000+3600000);
  rec.sum="bogus";
  var bad=DF71A.verifyPin(
   JSON.stringify(rec),1000000+3600000);
  var none=DF71A.verifyPin(null,0);
  return good.ok&&good.markers===2&&!bad.ok&&
   !none.ok?
   good.text+"; tampered and empty pins refused":
   false;
 });
 step("texture-budget",function(){
  var small=DF71A.textureReadout(
   [{w:512,h:512},{w:256,h:256}]);
  var big=DF71A.textureReadout(
   [{w:2048,h:2048},{w:2048,h:2048},
    {w:2048,h:2048},{w:2048,h:2048},
    {w:2048,h:2048},{w:2048,h:2048},
    {w:2048,h:2048},{w:2048,h:2048}]);
  var none=DF71A.textureReadout([]);
  return small.ok&&small.mb<3&&big.mb>150&&
   big.largestW===2048&&!none.ok?
   small.text+" | "+big.text:false;
 });
 step("truck-kit",function(){
  var t1=DF71B.refreshKit(1);
  var t2=DF71B.refreshKit(2);
  var t4=DF71B.refreshKit(4);
  DF71B.refreshKit();
  var b=DF71B.state();
  return b.kit&&b.kitParts>=30&&
   !t1.flaps&&t2.flaps&&!t2.tank&&t4.tank&&
   t4.parts>t2.parts&&t2.parts>t1.parts?
   b.kitParts+" parts on the truck; flaps and hitch "+
   "at chapter 2, aux tank and skid plate at 4":
   false;
 });
 step("material-whisper",function(){
  var okR=DF71B.materialReadout(
   {wood:6,scrap:2},{wood:14,scrap:5});
  var short=DF71B.materialReadout(
   {wood:6,scrap:2},{wood:14,scrap:1});
  var none=DF71B.materialReadout(null,{});
  return okR.ok&&!short.ok&&
   short.missing[0]==="scrap"&&none===null?
   okR.text+" | "+short.text:false;
 });
 step("export-chain-r71",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R71 chain, "+code.length+
   " chars, audit pass, import ok":false;
 });
 var el=document.createElement("pre");el.id="r71proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 71 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 71\n"+
  JSON.stringify(DF71.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF71={
 auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){
  var a=aState(),b=bState();
  return {ready:S.ready,
   pack:a.pack,packText:a.packText,
   packShows:a.packShows,
   pins:a.pins,restores:a.restores,
   pinText:a.pinText,
   texChecks:a.texChecks,
   lastTexText:a.lastTexText,
   cannery:b.cannery,canneryParts:b.canneryParts,
   canneryChapter:b.canneryChapter,racksOn:b.racksOn,
   granary:b.granary,granaryParts:b.granaryParts,
   kit:b.kit,kitParts:b.kitParts,
   kitChapter:b.kitChapter,
   saveWrapped:S.saveWrapped,
   errors:S.errors+(a.errors||0)+(b.errors||0),
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 72: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start/HUD: the magazine whisper. Only when the held
     firearm runs low and is not already reloading, one slim
     plate names the rounds left and the reload key. A new
     keeper learns to reload before the next doorway; the
     HUD stays clean with a healthy magazine and in melee.
   - Save: slot census. One button reads every save slot
     (autosave, backup, pinned, manual) without touching
     them, fingerprints each code, and reports sizes and
     gaps in plain words.
   - Laptop: draw census. Counts active meshes, materials,
     lights and particle systems live in the scene and
     gives a plain laptop verdict. Nothing retunes.
   - Upgrades visible: a keeper's map room south-east of
     the base grows chart table, scroll shelves, roof and
     lamp by chapter; its map pins multiply with lore found.
   - World: a derelict ferry pier on the south-west
     horizon, terminal shed, loading gantry, ramp and a
     moored hull; its beacon blinks after dusk.
   - Vehicle: bull bar and spot lamps at chapter 3; side
     steps and a jerry-can rack at chapter 5.
   - Building: a durability whisper while placing, naming
     the structure, its hit points and chapter, only while
     the ghost is up.
   - Atmosphere: recorded paper rustles near the map room
     only. No synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,errors:0,
 mag:true,census:true,sounds:true,
 beacon:true,ghost:true,kitOn:true,
 magShows:0,censuses:0,drawChecks:0,
 lastCensus:null,lastDraw:null,
 wasMag:false,lastMagHTML:""};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r72")||"null");
 if(p){
  ["mag","census","sounds","beacon","ghost","kitOn"]
   .forEach(function(k){
    if(p[k]===false)S[k]=false});
  ["magShows","censuses","drawChecks"].forEach(
   function(k){
    if(typeof p[k]==="number")S[k]=p[k]});
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r72",
  JSON.stringify({mag:S.mag,census:S.census,
   sounds:S.sounds,beacon:S.beacon,
   ghost:S.ghost,kitOn:S.kitOn,
   magShows:S.magShows,censuses:S.censuses,
   drawChecks:S.drawChecks}))}
 catch(e){}
}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){
 if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");
}
function checksum(str){
 var h=5381;
 for(var i=0;i<str.length;i++)
  h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);
}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{
  var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;
  var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});
  return true;
 }catch(e){return false}
}
function copyText(text){
 function fallback(){
  try{
   var ta=document.createElement("textarea");
   ta.value=text;ta.style.position="fixed";
   ta.style.opacity="0";
   document.body.appendChild(ta);
   ta.select();
   var ok=document.execCommand("copy");
   ta.remove();
   return !!ok;
  }catch(e){return false}
 }
 if(navigator.clipboard&&navigator.clipboard.writeText){
  return navigator.clipboard.writeText(text)
   .then(function(){return true})
   .catch(function(){return fallback()});
 }
 return Promise.resolve(fallback());
}

/* ===== magazine whisper: held firearm running low ===== */
function magReadout(mag,cap,melee,reloading){
 if(melee||reloading)return {show:false,text:""};
 if(mag==null||cap==null||!(cap>0))
  return {show:false,text:""};
 var left=Math.max(0,Math.round(mag));
 var floor=Math.max(2,Math.floor(cap*.2));
 if(left>floor)return {show:false,text:""};
 var urgency=left===0?"critical":"warn";
 return {show:true,urgency:urgency,left:left,cap:cap,
  text:left===0?
   "Magazine · empty · R to reload now":
   "Magazine · "+left+" of "+cap+
   " left · R to reload before the next doorway"};
}
function liveMag(){
 try{
  var ws=typeof WEAPONS!=="undefined"?WEAPONS:null;
  if(!ws||!window.PL)return magReadout(null,null);
  var w=ws[PL.weapon];
  if(!w)return magReadout(null,null);
  var mag=PL.mag?PL.mag[w.id]:null;
  return magReadout(mag,w.mag,!!w.melee,
   (PL.reloadT||0)>0);
 }catch(e){return magReadout(null,null)}
}
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r72mag{position:fixed;left:50%;top:366px;"+
 "transform:translateX(-50%);z-index:6;"+
 "pointer-events:none;opacity:0;"+
 "transition:opacity .5s;white-space:nowrap;"+
 "background:rgba(20,22,20,.84);"+
 "border:1px solid rgba(213,139,69,.55);"+
 "border-radius:2px;padding:7px 16px;color:#e2dfd3;"+
 "font:600 13px 'Barlow Condensed',sans-serif;"+
 "letter-spacing:.13em;text-transform:uppercase}"+
 "#r72mag b{color:#d58b45}"+
 "#r72mag.critical{border-color:rgba(188,81,70,.8)}"+
 "#r72mag.critical b{color:#bc5146}"+
 "@media (max-width:760px){#r72mag{top:352px;"+
 "white-space:normal;text-align:center;max-width:92vw}}";
 document.head.appendChild(st);
}
function magEl(){
 var el=document.getElementById("r72mag");
 if(!el){
  el=document.createElement("div");
  el.id="r72mag";
  el.setAttribute("role","status");
  el.setAttribute("aria-live","polite");
  document.body.appendChild(el);
 }
 return el;
}
function magTick(){
 var playing=!!(window.G&&G.playing);
 var r=liveMag();
 var on=S.mag&&playing&&r.show&&
  !G.sheetOpen&&!G.modalOpen;
 if(on&&!S.wasMag){S.magShows++;storePrefs()}
 S.wasMag=!!on;
 var el=magEl();
 if(!on){el.style.opacity="0";return}
 el.className=r.urgency==="critical"?"critical":"";
 var parts=r.text.split(" · ");
 var html="<b>"+esc(parts[0])+" "+esc(parts[1])+
  "</b> &middot; "+esc(parts.slice(2).join(" · "));
 if(html!==S.lastMagHTML){
  el.innerHTML=html;S.lastMagHTML=html;
 }
 el.style.opacity=".94";
}

/* ===== save: slot census, read-only fingerprints ===== */
var SLOT_KEYS=[
 ["autosave","deadfrequency.save.auto"],
 ["backup","deadfrequency.save.backup"],
 ["pinned","deadfrequency.save.pin71"],
 ["slot 1","deadfrequency.save.1"],
 ["slot 2","deadfrequency.save.2"],
 ["slot 3","deadfrequency.save.3"]];
function censusReadout(entries){
 var rows=[],present=0,total=0;
 (entries||[]).forEach(function(e){
  var code=e&&typeof e.code==="string"?e.code:"";
  var kb=Math.round(code.length/102.4)/10;
  if(code.length>=50)present++;
  total+=code.length;
  rows.push({label:e.label,present:code.length>=50,
   kb:kb,fingerprint:code.length>=50?
    checksum(code):null,
   trailers:(code.match(/~R\d+~/g)||[]).length});
 });
 var auto=rows.filter(function(r){
  return r.label==="autosave"})[0];
 var verdict=!auto||!auto.present?
  "autosave slot empty; play a moment to seed it":
  present>=3?"autosave plus fallbacks on hand":
  "autosave on hand; pin or slot a fallback";
 return {rows:rows,present:present,
  totalKb:Math.round(total/102.4)/10,verdict:verdict,
  text:"slot census · "+present+" of "+rows.length+
   " slots filled, "+(Math.round(total/102.4)/10)+
   " KB total · "+verdict};
}
function runCensus(){
 var entries=SLOT_KEYS.map(function(pair){
  var code="";
  try{
   var raw=localStorage.getItem(pair[1])||"";
   code=raw;
   try{
    var rec=JSON.parse(raw);
    if(rec&&typeof rec.code==="string")code=rec.code;
   }catch(e2){}
  }catch(e){}
  return {label:pair[0],code:code};
 });
 var r=censusReadout(entries);
 S.lastCensus=r;S.censuses++;storePrefs();
 var lines=r.rows.map(function(row){
  return row.label+" "+
   (row.present?row.kb+" KB, "+row.trailers+
    " trailers, #"+row.fingerprint:"empty");
 }).join("; ");
 toast("<b>Slot census.</b> "+esc(r.text)+
  "<br>"+esc(lines)+".",9000);
 playSample("ui-click1",.3);
 refreshSections();
 return r;
}

/* ===== laptop: draw census ===== */
function drawReadout(counts){
 if(!counts||!(counts.activeMeshes>=0))
  return {ok:false,
   text:"draw census · scene not sampled"};
 var score=counts.activeMeshes+
  (counts.materials||0)*2+(counts.lights||0)*40+
  (counts.particles||0)*25;
 var verdict=score<900?
  "light for any laptop":
  score<1600?"comfortable on integrated graphics":
  score<2600?"busy; balanced preset advised":
  "very busy; lower quality advised";
 return {ok:true,score:score,verdict:verdict,
  activeMeshes:counts.activeMeshes,
  text:"draw census · "+counts.activeMeshes+
   " active meshes, "+(counts.materials||0)+
   " materials, "+(counts.lights||0)+" lights, "+
   (counts.particles||0)+" particle systems · "+
   verdict};
}
function probeDraw(){
 var counts=null;
 try{
  if(window.scene)counts={
   activeMeshes:scene.getActiveMeshes?
    scene.getActiveMeshes().length:0,
   materials:scene.materials?scene.materials.length:0,
   lights:scene.lights?scene.lights.length:0,
   particles:scene.particleSystems?
    scene.particleSystems.length:0};
 }catch(e){}
 var r=drawReadout(counts);
 S.lastDraw=r;S.drawChecks++;storePrefs();
 toast("<b>Draw census.</b> "+esc(r.text)+".",7600);
 playSample("ui-click1",.3);
 refreshSections();
 return r;
}
function copyReport(){
 var mag=liveMag();
 var text="Dead Frequency round 72 report\n"+
  "Magazine whisper: "+
  (mag.show?mag.text:"quiet")+
  "; shown "+S.magShows+" time(s)\n"+
  "Slot census: "+
  (S.lastCensus?S.lastCensus.text:"not run yet")+
  "; runs "+S.censuses+"\n"+
  "Draw census: "+
  (S.lastDraw?S.lastDraw.text:"not probed yet")+
  "; checks "+S.drawChecks+"\n"+
  "Quality "+(window.G?G.quality:"?");
 return copyText(text).then(function(ok){
  if(ok){
   toast("<b>Round 72 report copied.</b>",3800);
   playSample("ui-click1",.3);
  }
  return ok;
 });
}
function refreshSections(){
 try{if(window.DF72&&DF72.refreshSections)
  DF72.refreshSections()}catch(e){}
}
window.DF72A={magReadout:magReadout,liveMag:liveMag,
 censusReadout:censusReadout,runCensus:runCensus,
 drawReadout:drawReadout,probeDraw:probeDraw,
 copyReport:copyReport,css:css,
 tick:function(){magTick()},
 setPrefs:function(p){
  if(!p)return;
  ["mag","census","sounds","beacon","ghost","kitOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["magShows","censuses","drawChecks"].forEach(
   function(k){
    if(typeof p[k]==="number"&&isFinite(p[k]))
     S[k]=clamp(Math.round(p[k]),0,1e6)});
  storePrefs();
 },
 state:function(){
  var mag=liveMag();
  return {mag:S.mag,census:S.census,
   sounds:S.sounds,beacon:S.beacon,
   ghost:S.ghost,kitOn:S.kitOn,
   magText:mag.show?mag.text:"quiet",
   magShows:S.magShows,
   censuses:S.censuses,
   lastCensusText:S.lastCensus?S.lastCensus.text:null,
   drawChecks:S.drawChecks,
   lastDrawText:S.lastDraw?S.lastDraw.text:null,
   errors:S.errors};
 }};
})();
;
/* Round 72 continued: map room, ferry pier, truck kit,
   durability whisper. Own helpers, publishes DF72B; final
   block wires panel, save trailer and proof. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 ghost:true,kitOn:true,
 map:null,mapParts:0,mapStages:{},
 mapChapter:-1,pins:[],pinsOn:-1,
 compassNeedle:null,mapLampMat:null,
 pier:null,pierParts:0,pierLampMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 lastGhostHTML:"",lastSoundAt:0,frame:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r72")||"null");
 if(p)["sounds","beacon","ghost","kitOn"].forEach(
  function(k){if(p[k]===false)S[k]=false});
}catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){
 if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");
}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{
  var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;
  var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});
  return true;
 }catch(e){return false}
}
function chapterNow(){
 var ch=window.G&&G.quests?Number(G.quests.chapter):1;
 return clamp(Math.round(ch)||1,1,7);
}
function extrasOff(){
 try{return !!(window.DF54&&DF54.state().extrasOff)}
 catch(e){return false}
}
function loreNow(){
 return window.G?Math.max(0,Number(G.loreFound)||0):0;
}
function isDark(){
 return !!(window.G&&(G.phase==="dusk"||
  G.phase==="night"));
}
function reducedMotion(){
 try{return window.matchMedia(
  "(prefers-reduced-motion: reduce)").matches}
 catch(e){return false}
}
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null){m.alpha=alpha;
  m.backFaceCulling=false}
 return m;
}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r72bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r72cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;
}
function segment(parent,a,b,thick,m){
 var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
 var len=Math.hypot(dx,dy,dz);
 var seg=bx(parent,(a[0]+b[0])/2,(a[1]+b[1])/2,
  (a[2]+b[2])/2,thick,thick,len,m,
  Math.atan2(dx,dz),0);
 seg.rotation.x=-Math.asin(clamp(dy/len,-1,1));
 return seg;
}
function finish(g){
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.computeWorldMatrix(true);
   m.refreshBoundingInfo()}catch(e){}
 });
}
function countVisible(g){
 return g.getChildMeshes().filter(function(m){
  return m.isEnabled()}).length;
}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;
}

/* ===== map room: grows by chapter, pins track lore ===== */
function pinsFor(lore){
 var n=Number(lore)||0;
 return n>=12?12:n>=8?9:n>=5?6:n>=2?3:n>=1?1:0;
}
function buildMap(){
 if(S.map||!window.scene)return;
 var g=new BABYLON.TransformNode("r72map",scene);
 var wood=mat("r72m_wood","#7a5c3a"),
  darkWood=mat("r72m_dwood","#54402a"),
  steel=mat("r72m_steel","#454e4a"),
  iron=mat("r72m_iron","#2e3436"),
  paper=mat("r72m_paper","#ddd6c2"),
  olive=mat("r72m_olive","#596348"),
  red=mat("r72m_red","#94452e"),
  amber=mat("r72m_amber","#d58b45"),
  canvasM=mat("r72m_canvas","#8a8464"),
  slate=mat("r72m_slate","#5a625f"),
  blue=mat("r72m_blue","#789eae");
 bx(g,0,.07,0,12,.14,9.5,
  mat("r72m_gravel","#6e6a5e"));
 /* chapter 1: chart table, pinned chart, stools */
 bx(g,0,.9,-.6,4.6,.16,2.6,wood);
 [[-2,-1.05],[2,-1.05],[-2,1.05],[2,1.05]]
  .forEach(function(p){
   bx(g,p[0],.44,-.6+p[1],.16,.88,.16,darkWood)});
 bx(g,0,1.01,-.6,4.2,.05,2.2,paper);
 /* chart coast lines and route marks, flat strips */
 [[-1.4,-1.2,1.6,.1,.3],[-.4,-.9,1.4,.1,-.2],
  [.8,-1.15,1.5,.1,.25],[1.5,-.4,1.1,.1,-.5],
  [-1.2,-.1,1.3,.1,.15],[.2,.15,1.7,.1,-.1]]
  .forEach(function(p,i){
   bx(g,p[0],1.05,-.6+p[1]+.6, p[2],.03,p[3],
    i%2?blue:olive,p[4])});
 bx(g,-1.8,1.06,.15,1.1,.03,.1,red,.4);
 bx(g,-.9,1.06,.35,1.0,.03,.1,red,-.3);
 /* map pins: count tracks lore found */
 S.pins=[];
 var pinSpots=[[-1.7,-1.3],[-.8,-.5],[.1,-1.2],
  [.9,-.3],[1.7,-1.1],[-1.3,.1],[-.3,.25],
  [.6,.1],[1.5,.3],[-1.9,-.7],[.35,-.75],
  [1.95,-.65]];
 pinSpots.forEach(function(p,i){
  var pin=stageNode(g,"r72pin");
  pin.position.set(p[0],1.04,-.6+p[1]+.6);
  cy(pin,0,.09,0,.05,.18,iron,6);
  cy(pin,0,.22,0,.17,.12,
   i%3===0?red:i%3===1?amber:blue,8);
  S.pins.push(pin);
 });
 [[-1.6,1.5],[1.4,1.5],[0,1.7]].forEach(
  function(p){
   cy(g,p[0],.55,p[1],.62,.12,wood,10);
   cy(g,p[0],.26,p[1],.14,.52,darkWood,8);
  });
 [[-4.4,2.2,.2],[4.3,2.4,-.3]].forEach(
  function(p){
   bx(g,p[0],.5,p[1],1.25,1.0,1.0,olive,p[2]);
   bx(g,p[0],1.06,p[1],1.35,.12,1.1,darkWood,p[2]);
  });
 /* chapter 2: scroll shelves and tube rack */
 var st2=stageNode(g,"r72map_ch2");
 [-4.6,4.6].forEach(function(sx){
  bx(st2,sx,1.1,-2.6,.14,2.2,.14,darkWood);
  bx(st2,sx,1.1,-.6,.14,2.2,.14,darkWood);
  for(var sh=0;sh<3;sh++){
   bx(st2,sx,.5+sh*.68,-1.6,.72,.08,2.2,wood);
   for(var ti=0;ti<4;ti++){
    var tube=cy(st2,sx,.68+sh*.68,
     -2.35+ti*.5,.2,.62,
     ti%2?paper:canvasM,8);
    tube.rotation.x=Math.PI/2;
    cy(st2,sx,.68+sh*.68,-2.04+ti*.5,.22,.06,
     ti%2?red:olive,8).rotation.x=Math.PI/2;
   }
  }
 });
 bx(st2,-3.2,.75,2.6,1.7,.1,.8,wood);
 [[-3.9,2.35],[-2.5,2.35],[-3.9,2.85],[-2.5,2.85]]
  .forEach(function(p){
   bx(st2,p[0],.37,p[1],.12,.74,.12,darkWood)});
 for(var ri=0;ri<5;ri++){
  var roll=cy(st2,-3.75+ri*.28,.92,2.6,.16,.7,
   ri%2?paper:amber,8);
  roll.rotation.x=Math.PI/2;
 }
 S.mapStages[2]=st2;
 /* chapter 3: plotting bench, compass, dividers */
 var st3=stageNode(g,"r72map_ch3");
 bx(st3,3.1,.92,2.5,2.7,.14,1.15,wood);
 [[-1.15,-.42],[1.15,-.42],[-1.15,.42],[1.15,.42]]
  .forEach(function(p){
   bx(st3,3.1+p[0],.44,2.5+p[1],.15,.88,.15,
    darkWood)});
 bx(st3,2.6,1.02,2.5,1.5,.05,.9,paper,.12);
 cy(st3,3.85,1.04,2.35,.52,.07,iron,14);
 cy(st3,3.85,1.09,2.35,.44,.04,paper,14);
 S.compassNeedle=stageNode(st3,"r72needle");
 S.compassNeedle.position.set(3.85,1.13,2.35);
 bx(S.compassNeedle,0,0,.1,.05,.03,.34,red);
 bx(S.compassNeedle,0,0,-.1,.05,.03,.34,steel);
 segment(st3,[2.35,1.02,2.75],[2.7,1.3,2.55],
  .035,steel);
 segment(st3,[2.7,1.3,2.55],[3.0,1.02,2.8],
  .035,steel);
 bx(st3,4.35,1.15,2.85,.5,.3,.4,olive);
 bx(st3,4.35,1.34,2.85,.54,.08,.44,darkWood);
 S.mapStages[3]=st3;
 /* chapter 4: lean-to roof and awning */
 var st4=stageNode(g,"r72map_ch4");
 [[-5,-3.2],[5,-3.2],[-5,3.4],[5,3.4]]
  .forEach(function(p){
   bx(st4,p[0],1.9,p[1],.18,3.8,.18,darkWood)});
 var roof=bx(st4,0,4.02,.1,11.2,.14,7.6,slate);
 roof.rotation.z=.045;
 for(var rb=0;rb<7;rb++)
  bx(st4,-4.8+rb*1.6,4.14-rb*.075,.1,.14,.1,7.6,
   iron);
 var awn=bx(st4,0,3.05,4.5,8,.09,2.1,canvasM);
 awn.rotation.x=.3;
 segment(st4,[-3.8,.1,5.2],[-3.8,2.7,5.1],.07,
  darkWood);
 segment(st4,[3.8,.1,5.2],[3.8,2.7,5.1],.07,
  darkWood);
 S.mapStages[4]=st4;
 /* chapter 5: lamp, banner, route board */
 var st5=stageNode(g,"r72map_ch5");
 cy(st5,-5.6,1.7,3.6,.15,3.4,iron,10);
 segment(st5,[-5.6,3.3,3.6],[-4.9,3.3,3.6],.06,
  iron);
 S.mapLampMat=mat("r72m_lamp","#f2d49a","#000000");
 bx(st5,-4.82,3.02,3.6,.34,.46,.34,S.mapLampMat);
 bx(st5,-4.82,3.32,3.6,.42,.08,.42,iron);
 bx(st5,5.7,2.5,3.4,.16,5,.16,darkWood);
 bx(st5,5.7,4.55,3.4,2,.85,.06,paper);
 bx(st5,5.7,4.55,3.48,.85,.52,.04,blue);
 bx(st5,5.7,4.55,3.52,.4,.28,.03,paper);
 bx(st5,-2.4,1.25,4.7,2,1.5,.1,darkWood);
 bx(st5,-2.4,1.3,4.77,1.7,1.2,.04,paper);
 bx(st5,-2.75,1.55,4.8,.7,.1,.03,blue);
 bx(st5,-2.3,1.2,4.8,.9,.1,.03,red);
 bx(st5,-2.5,.9,4.8,.6,.1,.03,olive);
 S.mapStages[5]=st5;
 g.position.set(25,0,27);
 g.rotation.y=-.45;
 finish(g);
 S.map=g;
 refreshMap();
}
function refreshMap(forceLore,forceChapter){
 if(!S.map)return {parts:0,pins:0};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 var lore=forceLore!=null?forceLore:loreNow();
 [2,3,4,5].forEach(function(n){
  if(S.mapStages[n])
   S.mapStages[n].setEnabled(chapter>=n);
 });
 var pins=pinsFor(lore);
 S.pins.forEach(function(t,i){
  t.setEnabled(i<pins)});
 S.mapChapter=chapter;S.pinsOn=pins;
 S.mapParts=countVisible(S.map);
 return {parts:S.mapParts,pins:pins,
  chapter:chapter};
}
function mapTick(now){
 if(S.mapLampMat)
  S.mapLampMat.emissiveColor=
   (isDark()&&!extrasOff()&&S.mapChapter>=5)?
   new BABYLON.Color3(.95,.66,.3):
   new BABYLON.Color3(0,0,0);
 if(S.pierLampMat){
  var blink=isDark()&&!extrasOff()&&S.beacon&&
   (Math.floor(now/1900)%2===0);
  S.pierLampMat.emissiveColor=blink?
   new BABYLON.Color3(.9,.35,.25):
   new BABYLON.Color3(0,0,0);
 }
 if(reducedMotion()||extrasOff())return;
 if(S.compassNeedle&&S.mapChapter>=3)
  S.compassNeedle.rotation.y=
   Math.sin(now*.0009)*.5+Math.sin(now*.0027)*.12;
}
function mapSoundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)
  return;
 var d=Math.hypot(PL.x-25,PL.z-27);
 var now=Date.now();
 if(d<15&&now-S.lastSoundAt>13000){
  S.lastSoundAt=now;
  playSample("paper1",clamp(.3-d*.014,.05,.3));
 }
}

/* ===== derelict ferry pier: south-west horizon ===== */
function buildPier(){
 if(S.pier||!window.scene)return;
 var g=new BABYLON.TransformNode("r72pier",scene);
 var wood=mat("r72p_wood","#6e5136"),
  darkWood=mat("r72p_dwood","#4c3826"),
  steel=mat("r72p_steel","#454e4a"),
  iron=mat("r72p_iron","#2e3436"),
  olive=mat("r72p_olive","#596348"),
  cream=mat("r72p_cream","#b9b2a0"),
  red=mat("r72p_red","#7e3d2c"),
  amber=mat("r72p_amber","#c07f3e"),
  canvasM=mat("r72p_canvas","#7d775c"),
  slate=mat("r72p_slate","#5a625f"),
  dark=mat("r72p_dark","#1d2122");
 bx(g,0,.08,0,86,.16,58,
  mat("r72p_shore","#6e6a5e"));
 /* terminal shed with gable roof and sign */
 bx(g,-16,4.2,-10,26,8.4,15,cream);
 var roofL=bx(g,-22.6,10.1,-10,15,.45,16.4,red);
 roofL.rotation.z=.4;
 var roofR=bx(g,-9.4,10.1,-10,15,.45,16.4,slate);
 roofR.rotation.z=-.4;
 bx(g,-16,11.9,-10,.55,.55,16.6,iron);
 for(var wi=0;wi<6;wi++){
  bx(g,-26+wi*4,5.6,-2.44,2.3,3,.14,
   wi%2?dark:amber);
  bx(g,-26+wi*4,2,-2.44,1.9,2.4,.14,dark);
 }
 bx(g,-16,3.2,-2.4,4.4,6.4,.2,darkWood);
 bx(g,-16,7.6,-2.4,12,1.3,.18,olive);
 bx(g,-16,7.6,-2.28,7.5,.7,.06,cream);
 bx(g,-16,1,1.2,22,2,4.4,wood);
 for(var dp=0;dp<8;dp++)
  bx(g,-26+dp*2.9,.5,3.2,.26,1,.26,darkWood);
 /* loading gantry over the ramp */
 [[6,-8],[6,6],[20,-8],[20,6]].forEach(
  function(p){
   bx(g,p[0],8,p[1],.7,16,.7,steel)});
 segment(g,[6,16,-8],[20,16,-8],.45,steel);
 segment(g,[6,16,6],[20,16,6],.45,steel);
 segment(g,[6,16,-8],[6,16,6],.45,steel);
 segment(g,[20,16,-8],[20,16,6],.45,steel);
 segment(g,[6,2,-8],[20,15,-8],.22,iron);
 segment(g,[20,2,6],[6,15,6],.22,iron);
 bx(g,13,15.2,-1,3.4,1.6,3.4,olive);
 segment(g,[13,14.4,-1],[13,9.5,-1],.09,iron);
 bx(g,13,9.1,-1,.8,.8,.8,amber);
 S.pierLampMat=mat("r72p_lamp","#f2b49a","#000000");
 bx(g,20,17.1,-8,.7,.7,.7,S.pierLampMat);
 cy(g,20,16.4,-8,.18,1.1,iron,8);
 /* linkspan ramp down to the water */
 var ramp=bx(g,27,3.4,-1,17,.5,9,steel);
 ramp.rotation.z=-.3;
 for(var rp=0;rp<7;rp++)
  bx(g,20.5+rp*2.2,5.6-rp*.68,-5.2,.3,1.6,.3,
   iron);
 segment(g,[20,6.4,-5.2],[34,1.6,-5.2],.1,iron);
 segment(g,[20,6.4,3.2],[34,1.6,3.2],.1,iron);
 /* moored hull: tapered bow, deckhouse, funnel */
 var hull=bx(g,42,2.2,-1,20,4.4,9,red);
 var bow=cy(g,54.5,2.2,-1,9,4.4,red,4);
 bow.rotation.y=Math.PI/4;bow.scaling.x=1.5;
 bx(g,42,4.65,-1,19,.5,8.2,darkWood);
 bx(g,36,7,-1,8,4.4,6.4,cream);
 var cabRoof=bx(g,36,9.5,-1,9,.4,7.4,slate);
 for(var ci=0;ci<4;ci++)
  bx(g,33+ci*2,7.6,2.26,1.3,1.5,.14,
   ci%2?dark:amber);
 cy(g,31.5,10.6,-1,1.9,4.6,iron,12);
 cy(g,31.5,12.7,-1,2.05,.7,red,12);
 cy(g,47,8.6,-1,.35,8.4,steel,8);
 segment(g,[47,12.6,-1],[53,5,-1],.07,iron);
 segment(g,[47,12.6,-1],[41,5.2,-1],.07,iron);
 bx(g,46,5.6,-3.4,3.4,1.5,1.6,olive,.2);
 bx(g,46,5.6,1.6,3.4,1.5,1.6,canvasM,-.15);
 /* dolphin piles, fence, crates, barrels */
 [[24,12],[30,14],[24,-14],[36,-13]].forEach(
  function(p){
   cy(g,p[0],2.4,p[1],.8,4.8,darkWood,9);
   cy(g,p[0]+.9,2,p[1]+.6,.7,4,wood,9);
   cy(g,p[0],5,p[1],.95,.5,iron,9);
  });
 for(var fp=0;fp<16;fp++)
  bx(g,-36+fp*4.4,.85,20,.18,1.7,.18,wood);
 segment(g,[-36,1.42,20],[30,1.42,20],.08,wood);
 [[-28,10],[2,14],[-4,-20]].forEach(
  function(p,i){
   bx(g,p[0],.8,p[1],2.8,1.6,1.9,
    i%2?slate:canvasM,i*.5)});
 cy(g,-8,.7,8,1.3,1.4,red,12);
 cy(g,-6.2,.7,6.6,1.3,1.4,olive,12);
 g.position.set(-146,0,-96);
 g.rotation.y=.7;
 finish(g);
 S.pier=g;
 S.pierParts=g.getChildMeshes().length;
}

/* ===== truck bull bar, spot lamps, steps, can rack ===== */
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r72kit",scene);
 g.parent=truck;
 var steel=mat("r72t_steel","#454e4a"),
  iron=mat("r72t_iron","#2e3436"),
  olive=mat("r72t_olive","#596348"),
  cream=mat("r72t_cream","#ddd6c2"),
  red=mat("r72t_red","#94452e"),
  amber=mat("r72t_amber","#d58b45"),
  rubber=mat("r72t_rubber","#232526"),
  canvasM=mat("r72t_canvas","#8a8464");
 /* chapter 3: bull bar and spot lamps */
 var st3=stageNode(g,"r72kit_ch3");
 segment(st3,[-.78,.32,2.62],[-.78,1.02,2.78],
  .09,iron);
 segment(st3,[.78,.32,2.62],[.78,1.02,2.78],
  .09,iron);
 segment(st3,[-.78,1.02,2.78],[.78,1.02,2.78],
  .09,iron);
 segment(st3,[-.78,.62,2.72],[.78,.62,2.72],
  .08,iron);
 segment(st3,[-.3,.32,2.66],[-.3,1.02,2.78],
  .07,steel);
 segment(st3,[.3,.32,2.66],[.3,1.02,2.78],
  .07,steel);
 segment(st3,[-.78,.32,2.62],[-.55,.42,2.3],
  .07,iron);
 segment(st3,[.78,.32,2.62],[.55,.42,2.3],
  .07,iron);
 [-.52,.52].forEach(function(x){
  var lamp=cy(st3,x,.84,2.8,.3,.2,iron,12);
  lamp.rotation.x=Math.PI/2;
  var lens=cy(st3,x,.84,2.92,.24,.05,amber,12);
  lens.rotation.x=Math.PI/2;
  bx(st3,x,.68,2.76,.1,.14,.1,steel);
 });
 bx(st3,0,.46,2.8,.62,.2,.06,cream);
 bx(st3,0,.46,2.84,.4,.1,.03,red);
 S.kitStages[3]=st3;
 /* chapter 5: side steps and jerry-can rack */
 var st5=stageNode(g,"r72kit_ch5");
 [-1.02,1.02].forEach(function(x){
  bx(st5,x,.34,.55,.34,.08,1.7,steel);
  for(var gr=0;gr<6;gr++)
   bx(st5,x,.4,-.15+gr*.28,.26,.04,.12,iron);
  segment(st5,[x,.3,-.15],[x*.82,.55,-.15],.05,
   iron);
  segment(st5,[x,.3,1.25],[x*.82,.55,1.25],.05,
   iron);
 });
 bx(st5,-1.0,.78,-1.55,.16,.75,1.1,iron);
 [-1.85,-1.25].forEach(function(z,i){
  bx(st5,-1.12,.82,z,.3,.68,.46,
   i?olive:red);
  bx(st5,-1.12,1.22,z,.2,.12,.3,iron);
  bx(st5,-1.29,.82,z,.04,.4,.3,cream);
 });
 segment(st5,[-1.28,1.18,-2.05],[-1.28,1.18,-1.05],
  .05,steel);
 segment(st5,[-1.28,.48,-2.05],[-1.28,.48,-1.05],
  .05,steel);
 bx(st5,1.0,.72,-1.55,.14,.6,1.0,canvasM);
 bx(st5,1.08,.95,-1.55,.06,.16,.8,olive);
 S.kitStages[5]=st5;
 finish(g);
 S.kit=g;
 S.kitParts=g.getChildMeshes().length;
 refreshKit();
}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,bull:false,steps:false};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 if(S.kitStages[3])
  S.kitStages[3].setEnabled(chapter>=3);
 if(S.kitStages[5])
  S.kitStages[5].setEnabled(chapter>=5);
 S.kit.setEnabled(S.kitOn);
 S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  bull:chapter>=3,steps:chapter>=5,
  chapter:chapter};
}

/* ===== durability whisper while placing ===== */
function ghostReadout(def){
 if(!def||!def.name)return null;
 var hp=Math.max(0,Number(def.hp)||0);
 var ch=Math.max(1,Number(def.ch)||1);
 return {name:def.name,hp:hp,chapter:ch,
  text:"placing · "+def.name+" · "+hp+
   " HP · chapter "+ch+
   (def.cat?" · "+def.cat:"")};
}
function ghostEl(){
 var el=document.getElementById("r72ghost");
 if(!el){
  el=document.createElement("div");
  el.id="r72ghost";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "bottom:calc(388px + max(env(safe-area-inset-bottom,0px),"+
   "var(--bottom-padding,0px)));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(167,188,174,.45);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);
 }
 return el;
}
function ghostTick(){
 var el=ghostEl();
 var ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}
 catch(e){}
 var on=S.ghost&&ghost&&ghost.type&&
  window.G&&G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var def=null;
 try{
  var defs=typeof BUILD!=="undefined"?BUILD:[];
  defs.forEach(function(d){
   if(d&&(d.id===ghost.type||d.type===ghost.type))
    def=d});
 }catch(e){}
 var r=ghostReadout(def);
 if(!r){el.style.opacity="0";return}
 var html="<b style='color:#a7bcae'>Placing</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1)
   .join(" · "));
 if(html!==S.lastGhostHTML){
  el.innerHTML=html;S.lastGhostHTML=html;
 }
 el.style.opacity=".94";
}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{
  mapTick(now||performance.now());
  if(S.frame%3===0)ghostTick();
 }catch(e){S.errors++}
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF71&&
      DF71.state().ready))
  return;
 S.ready=true;
 buildMap();buildPier();buildKit();
 requestAnimationFrame(animate);
 setInterval(function(){
  try{
   if(!S.map)buildMap();
   if(!S.pier)buildPier();
   if(!S.kit)buildKit();
   refreshMap();refreshKit();
   mapSoundTick();
  }catch(e){S.errors++}
 },700);
}
window.DF72B={
 refreshMap:refreshMap,pinsFor:pinsFor,
 refreshKit:refreshKit,
 ghostReadout:ghostReadout,
 setPrefs:function(p){
  if(!p)return;
  ["sounds","beacon","ghost","kitOn"].forEach(
   function(k){
    if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();
 },
 state:function(){
  return {ready:S.ready,
   map:!!S.map,mapParts:S.mapParts,
   mapChapter:S.mapChapter,pinsOn:S.pinsOn,
   pier:!!S.pier,pierParts:S.pierParts,
   kit:!!S.kit,kitParts:S.kitParts,
   kitChapter:S.kitChapter,errors:S.errors};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 72 wiring: panel section, R72 save trailer, proof. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 saveWrapped:false,tick:0};
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function checksum(str){
 var h=5381;
 for(var i=0;i<str.length;i++)
  h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);
}
function esc(s){
 if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");
}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{
  var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;
  var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});
  return true;
 }catch(e){return false}
}
function aState(){
 try{return window.DF72A?DF72A.state():{}}catch(e){
  return {}}
}
function bState(){
 try{return window.DF72B?DF72B.state():{}}catch(e){
  return {}}
}

/* ===== save chain audit including R72 ===== */
var EXPECTED=["~R40~","~R42~","~R45~","~R48~",
 "~R50~","~R51~","~R52~","~R53~","~R54~","~R55~",
 "~R56~","~R57~","~R58~","~R59~","~R60~","~R61~",
 "~R62~","~R63~","~R64~","~R65~","~R66~","~R67~",
 "~R68~","~R69~","~R70~","~R71~","~R72~"];
function auditSaveChain(code){
 code=String(code||"");
 var missing=[],duplicated=[],positions=[];
 EXPECTED.forEach(function(marker){
  var first=code.indexOf(marker);
  var count=code.split(marker).length-1;
  if(first<0)missing.push(marker);
  if(count>1)duplicated.push(marker);
  positions.push(first);
 });
 var ordered=true,last=-1;
 positions.forEach(function(pos){
  if(pos>=0){
   if(pos<last)ordered=false;
   last=pos;
  }
 });
 var finalOk=false;
 var tail=code.split("~R72~");
 if(tail.length>1){
  var parts=tail[tail.length-1]
   .replace(/\s+/g,"").split("~");
  finalOk=parts.length>=2&&
   checksum(parts[0])===parts[1];
 }
 var ok=code.length>0&&!missing.length&&
  !duplicated.length&&ordered&&finalOk;
 var problems=[];
 if(missing.length)
  problems.push("missing "+missing.join(" "));
 if(duplicated.length)
  problems.push("duplicated "+duplicated.join(" "));
 if(!ordered)problems.push("markers out of order");
 if(!finalOk)problems.push("final checksum invalid");
 return {ok:ok,length:code.length,
  markers:EXPECTED.length-missing.length,
  expected:EXPECTED.length,missing:missing,
  duplicated:duplicated,ordered:ordered,
  finalOk:finalOk,
  text:ok?"chain complete, "+EXPECTED.length+
   " trailers in order, final checksum valid":
   problems.join("; ")||"empty code"};
}

/* ===== panel section ===== */
function sectionHTML(idPrefix){
 var a=aState(),b=bState();
 var auditText="not ready";
 try{
  if(window.DF&&DF.exportSave)
   auditText=auditSaveChain(DF.exportSave()).text;
 }catch(e){}
 return "<div id='"+idPrefix+"72' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>MAGAZINE WHISPER · MAP ROOM "+
  "· FERRY PIER · ROUND 72</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Magazine whisper "+(a.mag?"ON":"OFF")+
  " · "+esc(a.magText||"quiet")+"<br>"+
  "Slot census · "+
  esc(a.lastCensusText||"not run yet")+
  " ("+(a.censuses||0)+" runs)<br>"+
  "Draw census · "+
  esc(a.lastDrawText||"not probed yet")+
  " ("+(a.drawChecks||0)+" checks)<br>"+
  "Keeper's map room chapter "+
  Math.max(1,b.mapChapter||1)+"/7 · "+
  Math.max(0,b.pinsOn||0)+
  "/12 map pins placed (lore)<br>"+
  "Derelict ferry pier south-west horizon · "+
  (b.pierParts||0)+" parts, beacon "+
  (a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, bull bar and spot lamps at chapter 3, "+
  "side steps and can rack at 5, now chapter "+
  Math.max(1,b.kitChapter||1)+"<br>"+
  "Durability whisper "+(a.ghost?"ON":"OFF")+
  " while placing<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r72='mag'>Magazine "+
  (a.mag?"off":"on")+"</button>"+
  "<button data-r72='censusRun'>Census save slots</button>"+
  "<button data-r72='probeDraw'>Probe draw calls</button>"+
  "<button data-r72='sounds'>Map room paper "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r72='beacon'>Pier beacon "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r72='ghost'>Durability "+
  (a.ghost?"off":"on")+"</button>"+
  "<button data-r72='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r72='copyreport'>Copy round 72 report</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r72]").forEach(
  function(btn){
   var act=btn.getAttribute("data-r72");
   btn.onclick=function(){
    playSample("ui-click1",.35);
    var a=aState();
    if(act==="censusRun"){
     if(window.DF72A)DF72A.runCensus();
     return;
    }
    if(act==="probeDraw"){
     if(window.DF72A)DF72A.probeDraw();
     return;
    }
    if(act==="copyreport"){
     if(window.DF72A)DF72A.copyReport();
     return;
    }
    var next={};
    next[act]=!a[act];
    if(window.DF72A)DF72A.setPrefs(next);
    if(window.DF72B)DF72B.setPrefs(next);
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"72"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);
}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"72");
   if(old)old.remove();
   injectInto(c,pair[1]);
  });
}
function watchPanels(){
 var body=document.getElementById("r42panelBody");
 if(body&&!S._panelObs){
  S._panelObs=new MutationObserver(function(){
   injectInto(body,"panel")});
  S._panelObs.observe(body,{childList:true});
  injectInto(body,"panel");
 }
 var sheet=document.getElementById("sheetBody");
 if(sheet&&!S._sheetObs){
  S._sheetObs=new MutationObserver(function(){
   if(document.getElementById("setQual")||
      document.getElementById("saveCode"))
    injectInto(sheet,"sheet")});
  S._sheetObs.observe(sheet,{childList:true});
 }
}

/* ===== R72 save trailer ===== */
function trailerData(){
 var a=aState();
 return {v:1,mag:!!a.mag,census:!!a.census,
  sounds:!!a.sounds,beacon:!!a.beacon,
  ghost:!!a.ghost,kitOn:!!a.kitOn,
  magShows:a.magShows||0,
  censuses:a.censuses||0,
  drawChecks:a.drawChecks||0};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF72A)DF72A.setPrefs(data);
 if(window.DF72B)DF72B.setPrefs(data);
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF71&&DF71.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R72~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R72~");
  var core=parts[0].replace(/\s+/g,"");
  var ok=origImport(core);
  if(!ok)return ok;
  if(parts.length>1){
   var tail=parts[1].replace(/\s+/g,"").split("~");
   try{
    if(tail.length<2||checksum(tail[0])!==tail[1])
     throw Error("trailer checksum");
    var data=JSON.parse(decodeURIComponent(
     escape(atob(tail[0]))));
    if(!applyTrailer(data))throw Error("trailer version");
   }catch(e){
    toast("<b>Save repaired.</b><br>Run loaded; the "+
     "Round 72 trailer was corrupt and was skipped.",
     5600);
   }
  }
  refreshSections();
  return ok;
 }
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;
 DF.importSave=wrappedImport;
 S.saveWrapped=true;
}

/* ===== init / proof ===== */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF71&&
      DF71.state().ready&&window.DF72A&&window.DF72B&&
      DF72B.state().ready))
  return;
 S.ready=true;
 if(window.DF72A)DF72A.css();
 watchPanels();
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF72A)DF72A.tick();
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest72/.test(location.search+location.hash))
  setTimeout(proof,3500);
}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{
   var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}
  }catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}
 }
 step("magazine-whisper",function(){
  var full=DF72A.magReadout(12,12,false,false);
  var melee=DF72A.magReadout(0,0,true,false);
  var reloading=DF72A.magReadout(1,12,false,true);
  var low=DF72A.magReadout(2,12,false,false);
  var empty=DF72A.magReadout(0,12,false,false);
  return !full.show&&!melee.show&&
   !reloading.show&&low.show&&
   low.urgency==="warn"&&
   empty.urgency==="critical"?
   low.text+" | "+empty.text+
   "; quiet when full, melee and reloading":false;
 });
 step("map-room-growth",function(){
  var f1=DF72B.refreshMap(0,1);
  var f3=DF72B.refreshMap(6,3);
  var f6=DF72B.refreshMap(14,6);
  DF72B.refreshMap();
  return f1.pins===0&&f3.pins===6&&f6.pins===12&&
   f6.parts>f3.parts&&f3.parts>f1.parts?
   "pins 0, 6, 12 with lore; scroll shelves, "+
   "plotting bench, roof, lamp by chapter; parts "+
   f1.parts+" to "+f3.parts+" to "+f6.parts:false;
 });
 step("ferry-pier",function(){
  var b=DF72B.state();
  return b.pier&&b.pierParts>=100?
   b.pierParts+" parts south-west horizon, terminal, "+
   "gantry, ramp, moored hull":false;
 });
 step("slot-census",function(){
  var code="x".repeat(2400)+"~R40~a~R72~b";
  var full=DF72A.censusReadout([
   {label:"autosave",code:code},
   {label:"backup",code:code},
   {label:"pinned",code:""},
   {label:"slot 1",code:code}]);
  var empty=DF72A.censusReadout([
   {label:"autosave",code:""}]);
  return full.present===3&&full.rows[0].trailers===2&&
   full.rows[0].fingerprint&&!empty.present?
   full.text+"; empty autosave named plainly":false;
 });
 step("draw-census",function(){
  var small=DF72A.drawReadout({activeMeshes:300,
   materials:80,lights:4,particles:2});
  var big=DF72A.drawReadout({activeMeshes:2400,
   materials:400,lights:12,particles:10});
  var none=DF72A.drawReadout(null);
  return small.ok&&small.score<900&&
   big.score>2600&&!none.ok?
   small.text+" | "+big.text:false;
 });
 step("truck-kit",function(){
  var t1=DF72B.refreshKit(1);
  var t3=DF72B.refreshKit(3);
  var t5=DF72B.refreshKit(5);
  DF72B.refreshKit();
  var b=DF72B.state();
  return b.kit&&b.kitParts>=30&&
   !t1.bull&&t3.bull&&!t3.steps&&t5.steps&&
   t5.parts>t3.parts&&t3.parts>t1.parts?
   b.kitParts+" parts on the truck; bull bar and "+
   "spot lamps at chapter 3, steps and can rack at 5":
   false;
 });
 step("durability-whisper",function(){
  var wall=DF72B.ghostReadout({name:"Scrap Wall",
   hp:480,ch:1,cat:"Defense"});
  var none=DF72B.ghostReadout(null);
  return wall&&wall.hp===480&&none===null?
   wall.text:false;
 });
 step("export-chain-r72",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R72 chain, "+code.length+
   " chars, audit pass, import ok":false;
 });
 var el=document.createElement("pre");el.id="r72proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 72 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 72\n"+
  JSON.stringify(DF72.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF72={
 auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){
  var a=aState(),b=bState();
  return {ready:S.ready,
   mag:a.mag,magText:a.magText,
   magShows:a.magShows,
   censuses:a.censuses,
   lastCensusText:a.lastCensusText,
   drawChecks:a.drawChecks,
   lastDrawText:a.lastDrawText,
   map:b.map,mapParts:b.mapParts,
   mapChapter:b.mapChapter,pinsOn:b.pinsOn,
   pier:b.pier,pierParts:b.pierParts,
   kit:b.kit,kitParts:b.kitParts,
   kitChapter:b.kitChapter,
   saveWrapped:S.saveWrapped,
   errors:S.errors+(a.errors||0)+(b.errors||0),
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 73: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start/HUD: the condition whisper. Only when the held
     weapon is worn (under 40 percent, critical under 25
     where damage and fire rate already suffer), one slim
     plate names it and points at repair. A new keeper
     learns wear exists before it costs a fight; the HUD
     stays clean with a sound weapon.
   - Save: export receipt. One button copies a plain
     receipt for the current run (day, phase, chapter,
     code size, fingerprint, trailer count, time) with
     no save code in it, safe to paste into a bug report.
   - Laptop: geometry census. Counts every mesh and its
     vertices in the scene and gives a plain laptop
     verdict. Nothing retunes.
   - Upgrades visible: a keeper's ropewalk south-west of
     the base grows spool rack, twisting frame, lean-to
     roof and lamp by chapter; its rope spools multiply
     with scrap on hand.
   - World: a derelict aerial tramway on the north
     horizon, station house, two pylons, sagging cables
     and two stranded cabins; its beacon blinks at dusk.
   - Vehicle: wheel-arch flares and mirror guards at
     chapter 4; exhaust stack, heat shield, recovery
     shackles and rear chevron plate at chapter 6.
   - Building: a facing whisper while placing, naming
     the ghost heading in degrees and compass point and
     the rotate keys, only while the ghost is up.
   - Atmosphere: recorded timber creaks near the
     ropewalk only. No synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,errors:0,
 cond:true,receipt:true,sounds:true,
 beacon:true,ghost:true,kitOn:true,
 condShows:0,receipts:0,geoChecks:0,
 lastReceipt:null,lastGeo:null,
 wasCond:false,lastCondHTML:""};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r73")||"null");
 if(p){
  ["cond","receipt","sounds","beacon","ghost","kitOn"]
   .forEach(function(k){
    if(p[k]===false)S[k]=false});
  ["condShows","receipts","geoChecks"].forEach(
   function(k){
    if(typeof p[k]==="number")S[k]=p[k]});
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r73",
  JSON.stringify({cond:S.cond,receipt:S.receipt,
   sounds:S.sounds,beacon:S.beacon,
   ghost:S.ghost,kitOn:S.kitOn,
   condShows:S.condShows,receipts:S.receipts,
   geoChecks:S.geoChecks}))}
 catch(e){}
}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){
 if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");
}
function checksum(str){
 var h=5381;
 for(var i=0;i<str.length;i++)
  h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);
}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{
  var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;
  var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});
  return true;
 }catch(e){return false}
}
function copyText(text){
 function fallback(){
  try{
   var ta=document.createElement("textarea");
   ta.value=text;ta.style.position="fixed";
   ta.style.opacity="0";
   document.body.appendChild(ta);
   ta.select();
   var ok=document.execCommand("copy");
   ta.remove();
   return !!ok;
  }catch(e){return false}
 }
 if(navigator.clipboard&&navigator.clipboard.writeText){
  return navigator.clipboard.writeText(text)
   .then(function(){return true})
   .catch(function(){return fallback()});
 }
 return Promise.resolve(fallback());
}

/* ===== condition whisper: held weapon wearing out ===== */
function condReadout(name,cond){
 if(!name||cond==null||!isFinite(cond))
  return {show:false,text:""};
 var pct=clamp(Math.round(cond),0,100);
 if(pct>=40)return {show:false,text:""};
 var urgency=pct<25?"critical":"warn";
 return {show:true,urgency:urgency,pct:pct,
  text:name+" · condition "+pct+"% · "+
   (urgency==="critical"?
    "damage and fire rate suffer; repair before night":
    "wearing thin; repair it at the workbench soon")};
}
function liveCond(){
 try{
  var ws=typeof WEAPONS!=="undefined"?WEAPONS:null;
  if(!ws||!window.PL)return condReadout(null,null);
  var w=ws[PL.weapon];
  if(!w)return condReadout(null,null);
  var cond=PL.cond&&PL.cond[w.id]!=null?
   PL.cond[w.id]:100;
  return condReadout(w.name,cond);
 }catch(e){return condReadout(null,null)}
}
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r73cond{position:fixed;left:50%;top:404px;"+
 "transform:translateX(-50%);z-index:6;"+
 "pointer-events:none;opacity:0;"+
 "transition:opacity .5s;white-space:nowrap;"+
 "background:rgba(20,22,20,.84);"+
 "border:1px solid rgba(212,185,106,.55);"+
 "border-radius:2px;padding:7px 16px;color:#e2dfd3;"+
 "font:600 13px 'Barlow Condensed',sans-serif;"+
 "letter-spacing:.13em;text-transform:uppercase}"+
 "#r73cond b{color:#d4b96a}"+
 "#r73cond.critical{border-color:rgba(188,81,70,.8)}"+
 "#r73cond.critical b{color:#bc5146}"+
 "@media (max-width:760px){#r73cond{top:390px;"+
 "white-space:normal;text-align:center;max-width:92vw}}";
 document.head.appendChild(st);
}
function condEl(){
 var el=document.getElementById("r73cond");
 if(!el){
  el=document.createElement("div");
  el.id="r73cond";
  el.setAttribute("role","status");
  el.setAttribute("aria-live","polite");
  document.body.appendChild(el);
 }
 return el;
}
function condTick(){
 var playing=!!(window.G&&G.playing);
 var r=liveCond();
 var on=S.cond&&playing&&r.show&&
  !G.sheetOpen&&!G.modalOpen;
 if(on&&!S.wasCond){S.condShows++;storePrefs()}
 S.wasCond=!!on;
 var el=condEl();
 if(!on){el.style.opacity="0";return}
 el.className=r.urgency==="critical"?"critical":"";
 var parts=r.text.split(" · ");
 var html="<b>"+esc(parts[0])+" "+esc(parts[1])+
  "</b> &middot; "+esc(parts.slice(2).join(" · "));
 if(html!==S.lastCondHTML){
  el.innerHTML=html;S.lastCondHTML=html;
 }
 el.style.opacity=".94";
}

/* ===== save: export receipt, no code inside ===== */
function receiptReadout(meta){
 if(!meta||!(meta.codeLength>0))
  return {ok:false,
   text:"export receipt · no save code to describe"};
 var kb=Math.round(meta.codeLength/102.4)/10;
 var lines=[
  "Dead Frequency save receipt",
  "Day "+meta.day+" · "+meta.phase+
   " · chapter "+meta.chapter,
  "Save code "+kb+" KB ("+meta.codeLength+
   " chars), "+meta.trailers+" trailers, #"+
   meta.fingerprint,
  "Quality "+meta.quality+" · "+meta.when,
  "Receipt only; the save code itself is not in here."];
 return {ok:true,kb:kb,lines:lines,
  text:"export receipt · day "+meta.day+" "+
   meta.phase+", chapter "+meta.chapter+", "+kb+
   " KB, "+meta.trailers+" trailers, #"+
   meta.fingerprint};
}
function runReceipt(){
 var meta=null;
 try{
  var code=window.DF&&DF.exportSave?DF.exportSave():"";
  if(code)meta={
   day:window.G?G.day:"?",
   phase:window.G?G.phase:"?",
   chapter:window.G&&G.quests?G.quests.chapter:"?",
   codeLength:code.length,
   trailers:(code.match(/~R\d+~/g)||[]).length,
   fingerprint:checksum(code),
   quality:window.G?G.quality:"?",
   when:new Date().toISOString()};
 }catch(e){}
 var r=receiptReadout(meta);
 S.lastReceipt=r;S.receipts++;storePrefs();
 if(!r.ok){
  toast("<b>Export receipt.</b> "+esc(r.text)+".",6000);
  refreshSections();
  return Promise.resolve(r);
 }
 return copyText(r.lines.join("\n")).then(function(ok){
  toast("<b>Export receipt "+
   (ok?"copied":"ready")+".</b> "+esc(r.text)+
   ". No save code inside.",7600);
  playSample("ui-click1",.3);
  refreshSections();
  return r;
 });
}

/* ===== laptop: geometry census ===== */
function geoReadout(counts){
 if(!counts||!(counts.meshes>=0))
  return {ok:false,
   text:"geometry census · scene not sampled"};
 var verts=counts.vertices||0;
 var verdict=verts<400000?
  "light for any laptop":
  verts<900000?"comfortable on integrated graphics":
  verts<1600000?"heavy; balanced preset advised":
  "very heavy; lower quality advised";
 return {ok:true,meshes:counts.meshes,vertices:verts,
  verdict:verdict,
  text:"geometry census · "+counts.meshes+
   " meshes, "+Math.round(verts/1000)+"k vertices · "+
   verdict};
}
function probeGeo(){
 var counts=null;
 try{
  if(window.scene&&scene.meshes){
   var verts=0;
   scene.meshes.forEach(function(m){
    try{verts+=m.getTotalVertices?
     m.getTotalVertices():0}catch(e){}
   });
   counts={meshes:scene.meshes.length,vertices:verts};
  }
 }catch(e){}
 var r=geoReadout(counts);
 S.lastGeo=r;S.geoChecks++;storePrefs();
 toast("<b>Geometry census.</b> "+esc(r.text)+".",7600);
 playSample("ui-click1",.3);
 refreshSections();
 return r;
}
function copyReport(){
 var cond=liveCond();
 var text="Dead Frequency round 73 report\n"+
  "Condition whisper: "+
  (cond.show?cond.text:"quiet")+
  "; shown "+S.condShows+" time(s)\n"+
  "Export receipt: "+
  (S.lastReceipt?S.lastReceipt.text:"not run yet")+
  "; runs "+S.receipts+"\n"+
  "Geometry census: "+
  (S.lastGeo?S.lastGeo.text:"not probed yet")+
  "; checks "+S.geoChecks+"\n"+
  "Quality "+(window.G?G.quality:"?");
 return copyText(text).then(function(ok){
  if(ok){
   toast("<b>Round 73 report copied.</b>",3800);
   playSample("ui-click1",.3);
  }
  return ok;
 });
}
function refreshSections(){
 try{if(window.DF73&&DF73.refreshSections)
  DF73.refreshSections()}catch(e){}
}
window.DF73A={condReadout:condReadout,liveCond:liveCond,
 receiptReadout:receiptReadout,runReceipt:runReceipt,
 geoReadout:geoReadout,probeGeo:probeGeo,
 copyReport:copyReport,css:css,
 tick:function(){condTick()},
 setPrefs:function(p){
  if(!p)return;
  ["cond","receipt","sounds","beacon","ghost","kitOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["condShows","receipts","geoChecks"].forEach(
   function(k){
    if(typeof p[k]==="number"&&isFinite(p[k]))
     S[k]=clamp(Math.round(p[k]),0,1e6)});
  storePrefs();
 },
 state:function(){
  var cond=liveCond();
  return {cond:S.cond,receipt:S.receipt,
   sounds:S.sounds,beacon:S.beacon,
   ghost:S.ghost,kitOn:S.kitOn,
   condText:cond.show?cond.text:"quiet",
   condShows:S.condShows,
   receipts:S.receipts,
   lastReceiptText:S.lastReceipt?S.lastReceipt.text:null,
   geoChecks:S.geoChecks,
   lastGeoText:S.lastGeo?S.lastGeo.text:null,
   errors:S.errors};
 }};
})();
;
/* Round 73 continued: ropewalk, aerial tramway, truck
   kit, facing whisper. Own helpers, publishes DF73B;
   final block wires panel, save trailer and proof. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 ghost:true,kitOn:true,
 rope:null,ropeParts:0,ropeStages:{},
 ropeChapter:-1,spools:[],spoolsOn:-1,
 wheel:null,ropeLampMat:null,
 tram:null,tramParts:0,tramLampMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 lastGhostHTML:"",lastSoundAt:0,frame:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r73")||"null");
 if(p)["sounds","beacon","ghost","kitOn"].forEach(
  function(k){if(p[k]===false)S[k]=false});
}catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){
 if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");
}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{
  var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;
  var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});
  return true;
 }catch(e){return false}
}
function chapterNow(){
 var ch=window.G&&G.quests?Number(G.quests.chapter):1;
 return clamp(Math.round(ch)||1,1,7);
}
function extrasOff(){
 try{return !!(window.DF54&&DF54.state().extrasOff)}
 catch(e){return false}
}
function scrapNow(){
 return window.G&&G.res?
  Math.max(0,Number(G.res.scrap)||0):0;
}
function isDark(){
 return !!(window.G&&(G.phase==="dusk"||
  G.phase==="night"));
}
function reducedMotion(){
 try{return window.matchMedia(
  "(prefers-reduced-motion: reduce)").matches}
 catch(e){return false}
}
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null){m.alpha=alpha;
  m.backFaceCulling=false}
 return m;
}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r73bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r73cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;
}
function segment(parent,a,b,thick,m){
 var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
 var len=Math.hypot(dx,dy,dz);
 var seg=bx(parent,(a[0]+b[0])/2,(a[1]+b[1])/2,
  (a[2]+b[2])/2,thick,thick,len,m,
  Math.atan2(dx,dz),0);
 seg.rotation.x=-Math.asin(clamp(dy/len,-1,1));
 return seg;
}
function finish(g){
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.computeWorldMatrix(true);
   m.refreshBoundingInfo()}catch(e){}
 });
}
function countVisible(g){
 return g.getChildMeshes().filter(function(m){
  return m.isEnabled()}).length;
}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;
}

/* ===== ropewalk: grows by chapter, spools track scrap */
function spoolsFor(scrap){
 var n=Number(scrap)||0;
 return n>=120?10:n>=80?8:n>=50?6:n>=30?4:
  n>=15?3:n>=6?2:n>=1?1:0;
}
function buildRope(){
 if(S.rope||!window.scene)return;
 var g=new BABYLON.TransformNode("r73rope",scene);
 var wood=mat("r73r_wood","#7a5c3a"),
  darkWood=mat("r73r_dwood","#54402a"),
  steel=mat("r73r_steel","#454e4a"),
  iron=mat("r73r_iron","#2e3436"),
  hemp=mat("r73r_hemp","#b3a37e"),
  olive=mat("r73r_olive","#596348"),
  red=mat("r73r_red","#94452e"),
  amber=mat("r73r_amber","#d58b45"),
  canvasM=mat("r73r_canvas","#8a8464"),
  slate=mat("r73r_slate","#5a625f"),
  cream=mat("r73r_cream","#ddd6c2");
 bx(g,0,.07,0,15,.14,8,
  mat("r73r_gravel","#6e6a5e"));
 /* chapter 1: long rope run on trestles, anchor post */
 for(var ti=0;ti<5;ti++){
  var tx=-5.6+ti*2.8;
  bx(g,tx,.55,-1.2,.14,1.1,.14,darkWood);
  bx(g,tx,.55,.2,.14,1.1,.14,darkWood);
  bx(g,tx,1.12,-.5,.16,.12,1.7,wood);
  cy(g,tx,1.28,-.5,.34,.1,iron,10);
 }
 segment(g,[-6.6,1.34,-.5],[6.6,1.34,-.5],.09,hemp);
 segment(g,[-6.6,1.2,-.72],[6.6,1.2,-.72],.06,hemp);
 segment(g,[-6.6,1.2,-.28],[6.6,1.2,-.28],.06,hemp);
 bx(g,-6.9,.8,-.5,.3,1.6,.3,darkWood);
 bx(g,-6.9,1.68,-.5,.5,.16,.5,iron);
 bx(g,6.9,.8,-.5,.3,1.6,.3,darkWood);
 var drum=cy(g,6.9,1.1,-.5,.85,.7,wood,12);
 drum.rotation.x=Math.PI/2;
 var wrap=cy(g,6.9,1.1,-.5,.95,.44,hemp,12);
 wrap.rotation.x=Math.PI/2;
 /* rope spools: count tracks scrap on hand */
 S.spools=[];
 for(var si=0;si<10;si++){
  var spool=stageNode(g,"r73spool");
  spool.position.set(-5.4+si*1.18,0,2.5);
  cy(spool,0,.42,0,.62,.84,hemp,11);
  cy(spool,0,.88,0,.78,.09,darkWood,11);
  cy(spool,0,.05,0,.78,.09,darkWood,11);
  cy(spool,0,.42,0,.2,.95,iron,8);
  bx(spool,0,.62,.34,.3,.12,.05,
   si%3===0?red:si%3===1?amber:olive);
  S.spools.push(spool);
 }
 [[-6.2,2.6,.3],[6.3,2.4,-.2]].forEach(
  function(p){
   bx(g,p[0],.5,p[1],1.25,1.0,1.0,olive,p[2]);
   bx(g,p[0],1.06,p[1],1.35,.12,1.1,darkWood,p[2]);
  });
 /* chapter 2: spool rack and fibre bales */
 var st2=stageNode(g,"r73rope_ch2");
 [-4.4,4.4].forEach(function(sx){
  bx(st2,sx,1.05,-2.9,.14,2.1,.14,darkWood);
  bx(st2,sx,1.05,-1.9,.14,2.1,.14,darkWood);
  for(var sh=0;sh<3;sh++){
   bx(st2,sx,.42+sh*.66,-2.4,.8,.08,1.3,wood);
   for(var bi=0;bi<3;bi++){
    var bob=cy(st2,sx,.62+sh*.66,
     -2.75+bi*.38,.26,.34,
     bi%2?hemp:canvasM,9);
    bob.rotation.z=Math.PI/2;
   }
  }
 });
 [[-2.2,-2.5],[0,-2.6],[2.2,-2.5]].forEach(
  function(p,i){
   bx(st2,p[0],.45,p[1],1.5,.9,1.0,
    i%2?canvasM:hemp,i*.25);
   bx(st2,p[0],.45,p[1],1.56,.14,1.06,red,i*.25);
  });
 S.ropeStages[2]=st2;
 /* chapter 3: twisting frame with turning wheel */
 var st3=stageNode(g,"r73rope_ch3");
 bx(st3,-3.4,.95,1.1,2.6,.14,1.1,wood);
 [[-1.1,-.4],[1.1,-.4],[-1.1,.4],[1.1,.4]]
  .forEach(function(p){
   bx(st3,-3.4+p[0],.45,1.1+p[1],.15,.9,.15,
    darkWood)});
 S.wheel=stageNode(st3,"r73wheel");
 S.wheel.position.set(-4.35,1.65,1.1);
 for(var sp=0;sp<6;sp++){
  var ang=sp*Math.PI/3;
  segment(S.wheel,[0,0,0],
   [0,Math.sin(ang)*.72,Math.cos(ang)*.72],.05,iron);
 }
 for(var rim=0;rim<12;rim++){
  var a1=rim*Math.PI/6,a2=(rim+1)*Math.PI/6;
  segment(S.wheel,
   [0,Math.sin(a1)*.74,Math.cos(a1)*.74],
   [0,Math.sin(a2)*.74,Math.cos(a2)*.74],.055,steel);
 }
 cy(S.wheel,0,0,0,.24,.3,iron,10)
  .rotation.z=Math.PI/2;
 segment(st3,[-4.35,.1,1.1],[-4.35,1.65,1.1],.1,
  darkWood);
 segment(st3,[-3.9,1.65,1.1],[-2.6,1.25,1.1],.05,
  hemp);
 segment(st3,[-3.9,1.5,1.25],[-2.6,1.18,1.25],.04,
  hemp);
 bx(st3,-2.45,1.12,1.1,.5,.3,.6,olive);
 bx(st3,-2.45,1.32,1.1,.54,.08,.64,darkWood);
 S.ropeStages[3]=st3;
 /* chapter 4: lean-to roof and awning */
 var st4=stageNode(g,"r73rope_ch4");
 [[-6.6,-3.1],[6.6,-3.1],[-6.6,3.3],[6.6,3.3]]
  .forEach(function(p){
   bx(st4,p[0],1.9,p[1],.18,3.8,.18,darkWood)});
 var roof=bx(st4,0,4.02,.1,14.4,.14,7.4,slate);
 roof.rotation.z=.04;
 for(var rb=0;rb<9;rb++)
  bx(st4,-6.4+rb*1.6,4.14-rb*.065,.1,.14,.1,7.4,
   iron);
 var awn=bx(st4,0,3.0,4.35,10,.09,2.0,canvasM);
 awn.rotation.x=.3;
 segment(st4,[-4.6,.1,5.05],[-4.6,2.65,4.95],.07,
  darkWood);
 segment(st4,[4.6,.1,5.05],[4.6,2.65,4.95],.07,
  darkWood);
 S.ropeStages[4]=st4;
 /* chapter 5: lamp, banner, net-drying rack */
 var st5=stageNode(g,"r73rope_ch5");
 cy(st5,-7.3,1.7,3.5,.15,3.4,iron,10);
 segment(st5,[-7.3,3.3,3.5],[-6.6,3.3,3.5],.06,
  iron);
 S.ropeLampMat=mat("r73r_lamp","#f2d49a","#000000");
 bx(st5,-6.52,3.02,3.5,.34,.46,.34,S.ropeLampMat);
 bx(st5,-6.52,3.32,3.5,.42,.08,.42,iron);
 bx(st5,7.4,2.5,3.3,.16,5,.16,darkWood);
 bx(st5,7.4,4.55,3.3,2.2,.85,.06,cream);
 bx(st5,7.4,4.55,3.38,.9,.5,.04,hemp);
 bx(st5,7.4,4.55,3.42,.42,.26,.03,red);
 bx(st5,3.2,1.15,3.9,.14,2.3,.14,darkWood);
 bx(st5,5.6,1.15,3.9,.14,2.3,.14,darkWood);
 segment(st5,[3.2,2.2,3.9],[5.6,2.2,3.9],.06,wood);
 for(var ni=0;ni<6;ni++){
  segment(st5,[3.45+ni*.4,2.18,3.9],
   [3.45+ni*.4,.55,3.9],.028,hemp);
 }
 for(var nj=0;nj<4;nj++){
  segment(st5,[3.3,.75+nj*.42,3.9],
   [5.5,.75+nj*.42,3.9],.028,hemp);
 }
 S.ropeStages[5]=st5;
 g.position.set(-28,0,-22);
 g.rotation.y=.5;
 finish(g);
 S.rope=g;
 refreshRope();
}
function refreshRope(forceScrap,forceChapter){
 if(!S.rope)return {parts:0,spools:0};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 var scrap=forceScrap!=null?forceScrap:scrapNow();
 [2,3,4,5].forEach(function(n){
  if(S.ropeStages[n])
   S.ropeStages[n].setEnabled(chapter>=n);
 });
 var spools=spoolsFor(scrap);
 S.spools.forEach(function(t,i){
  t.setEnabled(i<spools)});
 S.ropeChapter=chapter;S.spoolsOn=spools;
 S.ropeParts=countVisible(S.rope);
 return {parts:S.ropeParts,spools:spools,
  chapter:chapter};
}
function ropeTick(now){
 if(S.ropeLampMat)
  S.ropeLampMat.emissiveColor=
   (isDark()&&!extrasOff()&&S.ropeChapter>=5)?
   new BABYLON.Color3(.95,.66,.3):
   new BABYLON.Color3(0,0,0);
 if(S.tramLampMat){
  var blink=isDark()&&!extrasOff()&&S.beacon&&
   (Math.floor(now/2100)%2===0);
  S.tramLampMat.emissiveColor=blink?
   new BABYLON.Color3(.9,.35,.25):
   new BABYLON.Color3(0,0,0);
 }
 if(reducedMotion()||extrasOff())return;
 if(S.wheel&&S.ropeChapter>=3)
  S.wheel.rotation.x=now*.00045;
}
function ropeSoundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)
  return;
 var d=Math.hypot(PL.x+28,PL.z+22);
 var now=Date.now();
 if(d<15&&now-S.lastSoundAt>14000){
  S.lastSoundAt=now;
  playSample("creak",clamp(.3-d*.014,.05,.3));
 }
}

/* ===== derelict aerial tramway: north horizon ===== */
function pylon(g,x,z,steel,iron,concrete){
 bx(g,x,1,z,7,2,7,concrete);
 [[-2.4,-2.4],[2.4,-2.4],[-2.4,2.4],[2.4,2.4]]
  .forEach(function(p){
   segment(g,[x+p[0],1.8,z+p[1]],
    [x+p[0]*.32,24,z+p[1]*.32],.42,steel);
  });
 [7,13,19].forEach(function(h){
  var s=2.4*(1-(h-1.8)/22.2*.68);
  segment(g,[x-s,h,z-s],[x+s,h,z-s],.2,iron);
  segment(g,[x-s,h,z+s],[x+s,h,z+s],.2,iron);
  segment(g,[x-s,h,z-s],[x-s,h,z+s],.2,iron);
  segment(g,[x+s,h,z-s],[x+s,h,z+s],.2,iron);
  segment(g,[x-s,h,z-s],[x+s,h,z+s],.13,iron);
 });
 segment(g,[x-7,25.2,z],[x+7,25.2,z],.5,steel);
 segment(g,[x-7,23.8,z],[x-2,24.6,z],.22,iron);
 segment(g,[x+7,23.8,z],[x+2,24.6,z],.22,iron);
 [-5.5,-3.5,3.5,5.5].forEach(function(dx){
  var sheave=cy(g,x+dx,24.6,z,1.15,.32,iron,12);
  sheave.rotation.x=Math.PI/2;
 });
}
function cabin(g,x,y,z,tilt,body,cream,dark,iron){
 var c=stageNode(g,"r73cabin");
 c.position.set(x,y,z);c.rotation.z=tilt;
 segment(c,[0,5.6,0],[0,2.6,0],.16,iron);
 bx(c,0,2.5,0,1.5,.5,1.1,iron);
 bx(c,0,0,0,4.6,4.4,4.2,body);
 bx(c,0,2.42,0,5,.42,4.6,iron);
 bx(c,0,-2.42,0,4.8,.4,4.4,iron);
 for(var wi=0;wi<3;wi++){
  bx(c,-1.5+wi*1.5,.75,2.14,1.15,1.7,.1,
   wi===1?cream:dark);
  bx(c,-1.5+wi*1.5,.75,-2.14,1.15,1.7,.1,dark);
 }
 bx(c,2.34,.4,0,.1,2.8,2.2,dark);
 bx(c,-2.34,.4,0,.1,2.8,2.2,cream);
 bx(c,0,-1.35,2.14,4.0,.55,.1,cream);
 return c;
}
function buildTram(){
 if(S.tram||!window.scene)return;
 var g=new BABYLON.TransformNode("r73tram",scene);
 var wood=mat("r73w_wood","#6e5136"),
  darkWood=mat("r73w_dwood","#4c3826"),
  steel=mat("r73w_steel","#454e4a"),
  iron=mat("r73w_iron","#2e3436"),
  olive=mat("r73w_olive","#596348"),
  cream=mat("r73w_cream","#b9b2a0"),
  red=mat("r73w_red","#7e3d2c"),
  amber=mat("r73w_amber","#c07f3e"),
  canvasM=mat("r73w_canvas","#7d775c"),
  slate=mat("r73w_slate","#5a625f"),
  concrete=mat("r73w_conc","#8a8d84"),
  dark=mat("r73w_dark","#1d2122");
 bx(g,0,.08,0,104,.16,54,
  mat("r73w_shore","#6e6a5e"));
 /* station house with open cable bay */
 bx(g,-34,5,-8,24,10,16,cream);
 var roofL=bx(g,-40.4,11.6,-8,14.5,.45,17.4,red);
 roofL.rotation.z=.38;
 var roofR=bx(g,-27.6,11.6,-8,14.5,.45,17.4,slate);
 roofR.rotation.z=-.38;
 bx(g,-34,13.3,-8,.55,.55,17.6,iron);
 bx(g,-21.8,6.4,-8,.3,7.6,9.5,dark);
 for(var wi=0;wi<5;wi++){
  bx(g,-42+wi*4.2,6.8,.14,2.4,3.2,.14,
   wi%2?dark:amber);
  bx(g,-42+wi*4.2,2.4,.14,2,2.6,.14,dark);
 }
 bx(g,-34,8.9,.14,13,1.4,.18,olive);
 bx(g,-34,8.9,.26,8,.72,.06,cream);
 bx(g,-34,1,3.4,20,2,4.6,wood);
 for(var dp=0;dp<7;dp++)
  bx(g,-42.5+dp*2.9,.5,5.4,.26,1,.26,darkWood);
 var bull=cy(g,-24,8.6,-8,4.6,.7,iron,16);
 bull.rotation.z=Math.PI/2;
 /* two lattice pylons */
 pylon(g,-6,-8,steel,iron,concrete);
 pylon(g,38,-8,steel,iron,concrete);
 S.tramLampMat=mat("r73w_lamp","#f2b49a","#000000");
 bx(g,38,26.6,-8,.72,.72,.72,S.tramLampMat);
 cy(g,38,25.8,-8,.18,1.2,iron,8);
 /* sagging cables, station to pylon to pylon */
 [-3.5,3.5].forEach(function(off){
  var pts=[[-24,10.8,-8+off],[-15,17.5,-8+off],
   [-6,24.6,-8+off],[5,21.8,-8+off],
   [16,20.6,-8+off],[27,21.8,-8+off],
   [38,24.6,-8+off],[47,22.5,-8+off],
   [56,18.5,-8+off]];
  for(var ci=0;ci<pts.length-1;ci++)
   segment(g,pts[ci],pts[ci+1],.11,iron);
 });
 /* stranded cabins, one hanging true, one tilted */
 cabin(g,16,14.6,-4.5,0,red,cream,dark,iron);
 cabin(g,50,12.2,-11.5,.14,olive,cream,dark,iron);
 /* counterweight pit, fence, crates, barrels */
 bx(g,56,1.4,-8,6,2.8,8,concrete);
 bx(g,56,3.4,-8,3.4,1.4,4.4,iron);
 for(var fp=0;fp<18;fp++)
  bx(g,-46+fp*5.2,.85,16,.18,1.7,.18,wood);
 segment(g,[-46,1.42,16],[42,1.42,16],.08,wood);
 [[-18,9],[8,12],[30,8]].forEach(
  function(p,i){
   bx(g,p[0],.8,p[1],2.8,1.6,1.9,
    i%2?slate:canvasM,i*.5)});
 cy(g,-12,.7,6,1.3,1.4,red,12);
 cy(g,-10.2,.7,4.8,1.3,1.4,olive,12);
 g.position.set(-24,0,150);
 g.rotation.y=-.35;
 finish(g);
 S.tram=g;
 S.tramParts=g.getChildMeshes().length;
}

/* ===== truck flares, mirror guards, stack, shackles */
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r73kit",scene);
 g.parent=truck;
 var steel=mat("r73t_steel","#454e4a"),
  iron=mat("r73t_iron","#2e3436"),
  olive=mat("r73t_olive","#596348"),
  cream=mat("r73t_cream","#ddd6c2"),
  red=mat("r73t_red","#94452e"),
  amber=mat("r73t_amber","#d58b45"),
  rubber=mat("r73t_rubber","#232526");
 /* chapter 4: wheel-arch flares and mirror guards */
 var st4=stageNode(g,"r73kit_ch4");
 [-1,1].forEach(function(side){
  [1.55,-1.55].forEach(function(z){
   for(var ai=0;ai<5;ai++){
    var ang=(ai/4)*Math.PI;
    var seg=bx(st4,side*1.02,
     .52+Math.sin(ang)*.52,
     z+Math.cos(ang)*.58,.14,.13,.34,rubber);
    seg.rotation.x=ang-Math.PI/2;
   }
  });
  bx(st4,side*1.0,.62,.1,.08,.16,1.5,iron);
  segment(st4,[side*.92,1.42,1.18],
   [side*1.18,1.52,1.3],.05,iron);
  bx(st4,side*1.22,1.52,1.32,.07,.42,.26,iron);
  bx(st4,side*1.27,1.52,1.32,.03,.34,.19,cream);
  segment(st4,[side*1.22,1.78,1.18],
   [side*1.22,1.78,1.46],.04,steel);
  segment(st4,[side*1.22,1.26,1.18],
   [side*1.22,1.26,1.46],.04,steel);
  segment(st4,[side*1.22,1.26,1.18],
   [side*1.22,1.78,1.18],.04,steel);
  segment(st4,[side*1.22,1.26,1.46],
   [side*1.22,1.78,1.46],.04,steel);
 });
 S.kitStages[4]=st4;
 /* chapter 6: exhaust stack, shield, shackles, plate */
 var st6=stageNode(g,"r73kit_ch6");
 cy(st6,.98,1.45,-.95,.17,2.3,steel,11);
 cy(st6,.98,2.68,-.95,.21,.22,iron,11);
 var flap=bx(st6,1.06,2.86,-.95,.24,.05,.24,iron);
 flap.rotation.z=-.35;
 for(var hi=0;hi<5;hi++){
  var ring=cy(st6,.98,.75+hi*.34,-.95,.26,.09,
   iron,11);
  ring.scaling.z=.72;
 }
 segment(st6,[.98,.38,-.95],[.7,.3,-1.5],.13,steel);
 [-.62,.62].forEach(function(x){
  bx(st6,x,.34,2.72,.14,.3,.12,iron);
  var shackle=cy(st6,x,.2,2.8,.2,.07,amber,10);
  shackle.rotation.x=Math.PI/2;
  bx(st6,x,.34,-2.72,.14,.3,.12,iron);
  var rear=cy(st6,x,.2,-2.8,.2,.07,amber,10);
  rear.rotation.x=Math.PI/2;
 });
 bx(st6,0,.72,-2.78,1.5,.44,.06,cream);
 for(var ci=0;ci<4;ci++){
  var chev=bx(st6,-.54+ci*.36,.72,-2.83,
   .3,.12,.04,ci%2?red:amber);
  chev.rotation.z=ci%2?.6:-.6;
 }
 bx(st6,-.9,.95,-2.6,.1,.5,.3,olive);
 bx(st6,.9,.95,-2.6,.1,.5,.3,olive);
 S.kitStages[6]=st6;
 finish(g);
 S.kit=g;
 S.kitParts=g.getChildMeshes().length;
 refreshKit();
}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,flares:false,stack:false};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 if(S.kitStages[4])
  S.kitStages[4].setEnabled(chapter>=4);
 if(S.kitStages[6])
  S.kitStages[6].setEnabled(chapter>=6);
 S.kit.setEnabled(S.kitOn);
 S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  flares:chapter>=4,stack:chapter>=6,
  chapter:chapter};
}

/* ===== facing whisper while placing ===== */
var POINTS=["N","NE","E","SE","S","SW","W","NW"];
function facingReadout(ry){
 if(ry==null||!isFinite(ry))return null;
 var deg=((Math.round(ry*180/Math.PI)%360)+360)%360;
 var point=POINTS[Math.round(deg/45)%8];
 return {degrees:deg,point:point,
  text:"facing · "+deg+" degrees "+point+
   " · R turns 45, comma and period fine-tune"};
}
function ghostEl(){
 var el=document.getElementById("r73ghost");
 if(!el){
  el=document.createElement("div");
  el.id="r73ghost";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "bottom:calc(464px + max(env(safe-area-inset-bottom,0px),"+
   "var(--bottom-padding,0px)));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(167,188,174,.45);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);
 }
 return el;
}
function ghostTick(){
 var el=ghostEl();
 var ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}
 catch(e){}
 var on=S.ghost&&ghost&&ghost.type&&
  window.G&&G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var r=facingReadout(ghost.ry);
 if(!r){el.style.opacity="0";return}
 var html="<b style='color:#a7bcae'>Facing</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1)
   .join(" · "));
 if(html!==S.lastGhostHTML){
  el.innerHTML=html;S.lastGhostHTML=html;
 }
 el.style.opacity=".94";
}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{
  ropeTick(now||performance.now());
  if(S.frame%3===0)ghostTick();
 }catch(e){S.errors++}
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF72&&
      DF72.state().ready))
  return;
 S.ready=true;
 buildRope();buildTram();buildKit();
 requestAnimationFrame(animate);
 setInterval(function(){
  try{
   if(!S.rope)buildRope();
   if(!S.tram)buildTram();
   if(!S.kit)buildKit();
   refreshRope();refreshKit();
   ropeSoundTick();
  }catch(e){S.errors++}
 },700);
}
window.DF73B={
 refreshRope:refreshRope,spoolsFor:spoolsFor,
 refreshKit:refreshKit,
 facingReadout:facingReadout,
 setPrefs:function(p){
  if(!p)return;
  ["sounds","beacon","ghost","kitOn"].forEach(
   function(k){
    if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();
 },
 state:function(){
  return {ready:S.ready,
   rope:!!S.rope,ropeParts:S.ropeParts,
   ropeChapter:S.ropeChapter,spoolsOn:S.spoolsOn,
   tram:!!S.tram,tramParts:S.tramParts,
   kit:!!S.kit,kitParts:S.kitParts,
   kitChapter:S.kitChapter,errors:S.errors};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 73 wiring: panel section, R73 save trailer, proof. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 saveWrapped:false,tick:0};
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function checksum(str){
 var h=5381;
 for(var i=0;i<str.length;i++)
  h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);
}
function esc(s){
 if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");
}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{
  var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;
  var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});
  return true;
 }catch(e){return false}
}
function aState(){
 try{return window.DF73A?DF73A.state():{}}catch(e){
  return {}}
}
function bState(){
 try{return window.DF73B?DF73B.state():{}}catch(e){
  return {}}
}

/* ===== save chain audit including R73 ===== */
var EXPECTED=["~R40~","~R42~","~R45~","~R48~",
 "~R50~","~R51~","~R52~","~R53~","~R54~","~R55~",
 "~R56~","~R57~","~R58~","~R59~","~R60~","~R61~",
 "~R62~","~R63~","~R64~","~R65~","~R66~","~R67~",
 "~R68~","~R69~","~R70~","~R71~","~R72~","~R73~"];
function auditSaveChain(code){
 code=String(code||"");
 var missing=[],duplicated=[],positions=[];
 EXPECTED.forEach(function(marker){
  var first=code.indexOf(marker);
  var count=code.split(marker).length-1;
  if(first<0)missing.push(marker);
  if(count>1)duplicated.push(marker);
  positions.push(first);
 });
 var ordered=true,last=-1;
 positions.forEach(function(pos){
  if(pos>=0){
   if(pos<last)ordered=false;
   last=pos;
  }
 });
 var finalOk=false;
 var tail=code.split("~R73~");
 if(tail.length>1){
  var parts=tail[tail.length-1]
   .replace(/\s+/g,"").split("~");
  finalOk=parts.length>=2&&
   checksum(parts[0])===parts[1];
 }
 var ok=code.length>0&&!missing.length&&
  !duplicated.length&&ordered&&finalOk;
 var problems=[];
 if(missing.length)
  problems.push("missing "+missing.join(" "));
 if(duplicated.length)
  problems.push("duplicated "+duplicated.join(" "));
 if(!ordered)problems.push("markers out of order");
 if(!finalOk)problems.push("final checksum invalid");
 return {ok:ok,length:code.length,
  markers:EXPECTED.length-missing.length,
  expected:EXPECTED.length,missing:missing,
  duplicated:duplicated,ordered:ordered,
  finalOk:finalOk,
  text:ok?"chain complete, "+EXPECTED.length+
   " trailers in order, final checksum valid":
   problems.join("; ")||"empty code"};
}

/* ===== panel section ===== */
function sectionHTML(idPrefix){
 var a=aState(),b=bState();
 var auditText="not ready";
 try{
  if(window.DF&&DF.exportSave)
   auditText=auditSaveChain(DF.exportSave()).text;
 }catch(e){}
 return "<div id='"+idPrefix+"73' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>CONDITION WHISPER · ROPEWALK "+
  "· AERIAL TRAMWAY · ROUND 73</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Condition whisper "+(a.cond?"ON":"OFF")+
  " · "+esc(a.condText||"quiet")+"<br>"+
  "Export receipt · "+
  esc(a.lastReceiptText||"not run yet")+
  " ("+(a.receipts||0)+" runs)<br>"+
  "Geometry census · "+
  esc(a.lastGeoText||"not probed yet")+
  " ("+(a.geoChecks||0)+" checks)<br>"+
  "Keeper's ropewalk chapter "+
  Math.max(1,b.ropeChapter||1)+"/7 · "+
  Math.max(0,b.spoolsOn||0)+
  "/10 rope spools wound (scrap)<br>"+
  "Derelict aerial tramway north horizon · "+
  (b.tramParts||0)+" parts, beacon "+
  (a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, arch flares and mirror guards at "+
  "chapter 4, exhaust stack and shackles at 6, "+
  "now chapter "+Math.max(1,b.kitChapter||1)+"<br>"+
  "Facing whisper "+(a.ghost?"ON":"OFF")+
  " while placing<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r73='cond'>Condition "+
  (a.cond?"off":"on")+"</button>"+
  "<button data-r73='receiptRun'>Copy save receipt</button>"+
  "<button data-r73='probeGeo'>Probe geometry</button>"+
  "<button data-r73='sounds'>Ropewalk creaks "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r73='beacon'>Tramway beacon "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r73='ghost'>Facing "+
  (a.ghost?"off":"on")+"</button>"+
  "<button data-r73='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r73='copyreport'>Copy round 73 report</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r73]").forEach(
  function(btn){
   var act=btn.getAttribute("data-r73");
   btn.onclick=function(){
    playSample("ui-click1",.35);
    var a=aState();
    if(act==="receiptRun"){
     if(window.DF73A)DF73A.runReceipt();
     return;
    }
    if(act==="probeGeo"){
     if(window.DF73A)DF73A.probeGeo();
     return;
    }
    if(act==="copyreport"){
     if(window.DF73A)DF73A.copyReport();
     return;
    }
    var next={};
    next[act]=!a[act];
    if(window.DF73A)DF73A.setPrefs(next);
    if(window.DF73B)DF73B.setPrefs(next);
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"73"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);
}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"73");
   if(old)old.remove();
   injectInto(c,pair[1]);
  });
}
function watchPanels(){
 var body=document.getElementById("r42panelBody");
 if(body&&!S._panelObs){
  S._panelObs=new MutationObserver(function(){
   injectInto(body,"panel")});
  S._panelObs.observe(body,{childList:true});
  injectInto(body,"panel");
 }
 var sheet=document.getElementById("sheetBody");
 if(sheet&&!S._sheetObs){
  S._sheetObs=new MutationObserver(function(){
   if(document.getElementById("setQual")||
      document.getElementById("saveCode"))
    injectInto(sheet,"sheet")});
  S._sheetObs.observe(sheet,{childList:true});
 }
}

/* ===== R73 save trailer ===== */
function trailerData(){
 var a=aState();
 return {v:1,cond:!!a.cond,receipt:!!a.receipt,
  sounds:!!a.sounds,beacon:!!a.beacon,
  ghost:!!a.ghost,kitOn:!!a.kitOn,
  condShows:a.condShows||0,
  receipts:a.receipts||0,
  geoChecks:a.geoChecks||0};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF73A)DF73A.setPrefs(data);
 if(window.DF73B)DF73B.setPrefs(data);
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF72&&DF72.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R73~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R73~");
  var core=parts[0].replace(/\s+/g,"");
  var ok=origImport(core);
  if(!ok)return ok;
  if(parts.length>1){
   var tail=parts[1].replace(/\s+/g,"").split("~");
   try{
    if(tail.length<2||checksum(tail[0])!==tail[1])
     throw Error("trailer checksum");
    var data=JSON.parse(decodeURIComponent(
     escape(atob(tail[0]))));
    if(!applyTrailer(data))throw Error("trailer version");
   }catch(e){
    toast("<b>Save repaired.</b><br>Run loaded; the "+
     "Round 73 trailer was corrupt and was skipped.",
     5600);
   }
  }
  refreshSections();
  return ok;
 }
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;
 DF.importSave=wrappedImport;
 S.saveWrapped=true;
}

/* ===== init / proof ===== */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF72&&
      DF72.state().ready&&window.DF73A&&window.DF73B&&
      DF73B.state().ready))
  return;
 S.ready=true;
 if(window.DF73A)DF73A.css();
 watchPanels();
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF73A)DF73A.tick();
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest73/.test(location.search+location.hash))
  setTimeout(proof,3500);
}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{
   var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}
  }catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}
 }
 step("condition-whisper",function(){
  var sound=DF73A.condReadout("Pistol",88);
  var worn=DF73A.condReadout("Pistol",32);
  var critical=DF73A.condReadout("Bat",18);
  var none=DF73A.condReadout(null,null);
  return !sound.show&&worn.show&&
   worn.urgency==="warn"&&
   critical.urgency==="critical"&&!none.show?
   worn.text+" | "+critical.text+
   "; quiet when sound":false;
 });
 step("ropewalk-growth",function(){
  var f1=DF73B.refreshRope(0,1);
  var f3=DF73B.refreshRope(50,3);
  var f6=DF73B.refreshRope(200,6);
  DF73B.refreshRope();
  return f1.spools===0&&f3.spools===6&&
   f6.spools===10&&
   f6.parts>f3.parts&&f3.parts>f1.parts?
   "spools 0, 6, 10 with scrap; rack, twisting "+
   "frame, roof, lamp by chapter; parts "+
   f1.parts+" to "+f3.parts+" to "+f6.parts:false;
 });
 step("aerial-tramway",function(){
  var b=DF73B.state();
  return b.tram&&b.tramParts>=100?
   b.tramParts+" parts north horizon, station, "+
   "two pylons, sagging cables, stranded cabins":false;
 });
 step("export-receipt",function(){
  var r=DF73A.receiptReadout({day:3,phase:"dusk",
   chapter:2,codeLength:24576,trailers:28,
   fingerprint:"abc123",quality:"balanced",
   when:"2026-12-25T00:00:00.000Z"});
  var none=DF73A.receiptReadout(null);
  var joined=r.lines.join("\n");
  return r.ok&&r.kb===24&&!none.ok&&
   joined.indexOf("~R73~")<0&&
   joined.indexOf("not in here")>0?
   r.text+"; receipt carries no save code":false;
 });
 step("geometry-census",function(){
  var small=DF73A.geoReadout({meshes:900,
   vertices:280000});
  var big=DF73A.geoReadout({meshes:5200,
   vertices:2100000});
  var none=DF73A.geoReadout(null);
  return small.ok&&big.ok&&!none.ok&&
   small.verdict!==big.verdict?
   small.text+" | "+big.text:false;
 });
 step("truck-kit",function(){
  var t1=DF73B.refreshKit(1);
  var t4=DF73B.refreshKit(4);
  var t6=DF73B.refreshKit(6);
  DF73B.refreshKit();
  var b=DF73B.state();
  return b.kit&&b.kitParts>=40&&
   !t1.flares&&t4.flares&&!t4.stack&&t6.stack&&
   t6.parts>t4.parts&&t4.parts>t1.parts?
   b.kitParts+" parts on the truck; arch flares "+
   "and mirror guards at chapter 4, exhaust stack "+
   "and shackles at 6":false;
 });
 step("facing-whisper",function(){
  var north=DF73B.facingReadout(0);
  var east=DF73B.facingReadout(Math.PI/2);
  var wrapped=DF73B.facingReadout(-Math.PI/4);
  var none=DF73B.facingReadout(null);
  return north.degrees===0&&north.point==="N"&&
   east.degrees===90&&east.point==="E"&&
   wrapped.degrees===315&&wrapped.point==="NW"&&
   none===null?
   north.text+" | "+wrapped.text:false;
 });
 step("export-chain-r73",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R73 chain, "+code.length+
   " chars, audit pass, import ok":false;
 });
 var el=document.createElement("pre");el.id="r73proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 73 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 73\n"+
  JSON.stringify(DF73.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF73={
 auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){
  var a=aState(),b=bState();
  return {ready:S.ready,
   cond:a.cond,condText:a.condText,
   condShows:a.condShows,
   receipts:a.receipts,
   lastReceiptText:a.lastReceiptText,
   geoChecks:a.geoChecks,
   lastGeoText:a.lastGeoText,
   rope:b.rope,ropeParts:b.ropeParts,
   ropeChapter:b.ropeChapter,spoolsOn:b.spoolsOn,
   tram:b.tram,tramParts:b.tramParts,
   kit:b.kit,kitParts:b.kitParts,
   kitChapter:b.kitChapter,
   saveWrapped:S.saveWrapped,
   errors:S.errors+(a.errors||0)+(b.errors||0),
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 74: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start/HUD: the generator fuel whisper. Only when a
     generator stands and its tank runs low into dusk or
     night, one slim plate says so before the lights and
     turrets die mid-horde. Quiet with a full tank, quiet
     before any generator exists.
   - Save: save health score. One button grades the whole
     safety net out of 100: export chain audit, autosave,
     rotating backup and the three manual slots, with the
     weakest link named so it can be fixed in one step.
   - Laptop: input latency sampler. Passive, always on:
     every key press and click is timed to the next painted
     frame, and the panel shows median and p95 with a plain
     verdict. Nothing retunes, nothing is stored.
   - Upgrades visible: a keeper's net loft south-east of
     the base grows mending bench, loft platform, roof and
     hoist by chapter; its hung nets multiply with food on
     hand, so the larder reads from across the yard.
   - World: a derelict harbour gantry crane on the
     north-east horizon, four legs, trolley, a container
     still hanging from its cables; beacon blinks at dusk.
   - Vehicle: brush guard and limb risers at chapter 5;
     rear ladder and roof basket rails at chapter 7.
   - Building: a coverage whisper while placing a turret,
     naming the nearest turret and whether the arcs overlap,
     sit well spaced, or leave this one isolated.
   - Atmosphere: recorded harbour waves near the net loft
     only. No synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,errors:0,
 fuel:true,health:true,latency:true,
 sounds:true,beacon:true,cover:true,kitOn:true,
 fuelShows:0,healthChecks:0,
 lastHealth:null,wasFuel:false,lastFuelHTML:"",
 samples:[]};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r74")||"null");
 if(p){
  ["fuel","health","latency","sounds","beacon",
   "cover","kitOn"].forEach(function(k){
    if(p[k]===false)S[k]=false});
  ["fuelShows","healthChecks"].forEach(function(k){
   if(typeof p[k]==="number")S[k]=p[k]});
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r74",
  JSON.stringify({fuel:S.fuel,health:S.health,
   latency:S.latency,sounds:S.sounds,
   beacon:S.beacon,cover:S.cover,kitOn:S.kitOn,
   fuelShows:S.fuelShows,
   healthChecks:S.healthChecks}))}
 catch(e){}
}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){
 if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");
}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{
  var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;
  var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});
  return true;
 }catch(e){return false}
}

/* ===== generator fuel whisper: tank low into the dark ===== */
function fuelReadout(fuel,phase,hasGen){
 if(!hasGen||fuel==null||!isFinite(fuel))
  return {show:false,text:""};
 if(phase!=="dusk"&&phase!=="night")
  return {show:false,text:""};
 var pct=clamp(Math.round(fuel),0,100);
 if(pct>=25)return {show:false,text:""};
 var urgency=pct<10?"critical":"warn";
 return {show:true,urgency:urgency,pct:pct,
  text:"generator fuel "+pct+"% · "+
   (urgency==="critical"?
    "lights and turrets die soon; refuel now":
    "top up before the horde finds the dark")};
}
function liveFuel(){
 try{
  var list=typeof structs!=="undefined"?structs:[];
  var hasGen=list.some(function(s){
   return s&&s.type==="generator"&&!s.dead});
  return fuelReadout(
   window.G?G.genFuel:null,
   window.G?G.phase:null,hasGen);
 }catch(e){return fuelReadout(null,null,false)}
}
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r74fuel{position:fixed;left:50%;top:418px;"+
 "transform:translateX(-50%);z-index:6;"+
 "pointer-events:none;opacity:0;"+
 "transition:opacity .5s;white-space:nowrap;"+
 "background:rgba(20,22,20,.84);"+
 "border:1px solid rgba(213,139,69,.55);"+
 "border-radius:2px;padding:7px 16px;color:#e2dfd3;"+
 "font:600 13px 'Barlow Condensed',sans-serif;"+
 "letter-spacing:.13em;text-transform:uppercase}"+
 "#r74fuel b{color:#d58b45}"+
 "#r74fuel.critical{border-color:rgba(188,81,70,.8)}"+
 "#r74fuel.critical b{color:#bc5146}"+
 "@media (max-width:760px){#r74fuel{top:404px;"+
 "white-space:normal;text-align:center;max-width:92vw}}";
 document.head.appendChild(st);
}
function fuelEl(){
 var el=document.getElementById("r74fuel");
 if(!el){
  el=document.createElement("div");
  el.id="r74fuel";
  el.setAttribute("role","status");
  el.setAttribute("aria-live","polite");
  document.body.appendChild(el);
 }
 return el;
}
function fuelTick(){
 var playing=!!(window.G&&G.playing);
 var r=liveFuel();
 var on=S.fuel&&playing&&r.show&&
  !G.sheetOpen&&!G.modalOpen;
 if(on&&!S.wasFuel){S.fuelShows++;storePrefs()}
 S.wasFuel=!!on;
 var el=fuelEl();
 if(!on){el.style.opacity="0";return}
 el.className=r.urgency==="critical"?"critical":"";
 var parts=r.text.split(" · ");
 var html="<b>"+esc(parts[0])+"</b> &middot; "+
  esc(parts.slice(1).join(" · "));
 if(html!==S.lastFuelHTML){
  el.innerHTML=html;S.lastFuelHTML=html;
 }
 el.style.opacity=".94";
}

/* ===== save health score: grade the whole safety net ===== */
function healthReadout(meta){
 if(!meta)return {ok:false,score:0,text:""};
 var slots=Array.isArray(meta.slots)?meta.slots:[];
 var filled=slots.filter(Boolean).length;
 var score=0,weak=[];
 if(meta.chainOk)score+=40;
 else weak.push("export chain audit failing");
 if(meta.auto)score+=25;
 else weak.push("no autosave yet");
 if(meta.backup)score+=15;
 else weak.push("no rotating backup yet");
 score+=filled*20/3;
 if(filled<3)
  weak.push((3-filled)+" manual slot"+
   (3-filled===1?"":"s")+" empty");
 score=Math.round(score);
 var grade=score>=90?"keeper-grade":
  score>=70?"sound":score>=45?"thin":"fragile";
 return {ok:true,score:score,grade:grade,
  filled:filled,weak:weak,
  text:"save health "+score+"/100 · "+grade+
   (weak.length?"; weakest: "+weak[0]:
    "; every layer in place")};
}
function slotPresent(key){
 try{
  var raw=localStorage.getItem(key);
  if(!raw)return false;
  var rec=JSON.parse(raw);
  return !!(rec&&typeof rec.code==="string"&&
   rec.code.length>100);
 }catch(e){return false}
}
function runHealth(){
 var chainOk=false;
 try{
  if(window.DF&&DF.exportSave&&window.DF73)
   chainOk=DF73.auditSaveChain(DF.exportSave()).ok;
 }catch(e){}
 var r=healthReadout({chainOk:chainOk,
  auto:slotPresent("deadfrequency.save.auto"),
  backup:slotPresent("deadfrequency.save.backup"),
  slots:[slotPresent("deadfrequency.save.1"),
   slotPresent("deadfrequency.save.2"),
   slotPresent("deadfrequency.save.3")]});
 S.lastHealth=r;S.healthChecks++;storePrefs();
 playSample("ui-click1",.35);
 if(window.toast)
  toast("<b>"+esc(r.text)+".</b>"+
   (r.weak.length>1?"<br>Also: "+
    esc(r.weak.slice(1).join("; "))+".":""),5600);
 refreshSections();
 return r;
}

/* ===== input latency sampler: press to next painted frame ===== */
function latencyReadout(samples){
 if(!samples||samples.length<5)
  return {ok:false,text:"press keys or click in game; "+
   "samples so far "+(samples?samples.length:0)+"/5"};
 var sorted=samples.slice().sort(function(a,b){
  return a-b});
 var median=sorted[Math.floor(sorted.length/2)];
 var p95=sorted[Math.min(sorted.length-1,
  Math.floor(sorted.length*.95))];
 var verdict=p95<=34?"crisp, laptop is keeping up":
  p95<=50?"playable, a frame of slack":
  p95<=84?"heavy, try the balanced preset":
  "sluggish, drop render scale or quality";
 return {ok:true,median:Math.round(median),
  p95:Math.round(p95),count:samples.length,
  verdict:verdict,
  text:"input to frame median "+Math.round(median)+
   "ms · p95 "+Math.round(p95)+"ms over "+
   samples.length+" presses · "+verdict};
}
function sampleInput(){
 if(!S.latency)return;
 if(!(window.G&&G.playing))return;
 var t0=performance.now();
 requestAnimationFrame(function(){
  var d=performance.now()-t0;
  if(d>=0&&d<500){
   S.samples.push(d);
   if(S.samples.length>60)S.samples.shift();
  }
 });
}
function bindLatency(){
 window.addEventListener("pointerdown",sampleInput,
  {passive:true});
 window.addEventListener("keydown",function(e){
  if(!e.repeat)sampleInput();
 },{passive:true});
}

function copyReport(){
 var a=window.DF74A?DF74A.state():{};
 var b=window.DF74B?DF74B.state():{};
 var text="Dead Frequency round 74 report\n"+
  "Fuel whisper: "+(a.fuelText||"quiet")+
  " ("+(a.fuelShows||0)+" shows)\n"+
  "Save health: "+(a.lastHealthText||"not run yet")+
  " ("+(a.healthChecks||0)+" checks)\n"+
  "Input latency: "+(a.latencyText||"no samples")+"\n"+
  "Net loft chapter "+Math.max(1,b.loftChapter||1)+
  "/7, "+Math.max(0,b.netsOn||0)+
  "/8 nets hung (food)\n"+
  "Gantry crane parts: "+(b.craneParts||0)+"\n"+
  "Truck kit parts: "+(b.kitParts||0)+
  ", brush guard at chapter 5, ladder at 7\n"+
  "Coverage whisper while placing a turret\n"+
  "Local, unpushed. No push.";
 function done(ok){
  if(window.toast)
   toast(ok?"<b>Round 74 report copied.</b>":
    "<b>Copy failed.</b> Clipboard was refused.",3800);
 }
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);
}
function refreshSections(){
 try{if(window.DF74&&DF74.refreshSections)
  DF74.refreshSections()}catch(e){}
}
window.DF74A={fuelReadout:fuelReadout,liveFuel:liveFuel,
 healthReadout:healthReadout,runHealth:runHealth,
 latencyReadout:latencyReadout,
 copyReport:copyReport,css:css,bindLatency:bindLatency,
 tick:function(){fuelTick()},
 setPrefs:function(p){
  if(!p)return;
  ["fuel","health","latency","sounds","beacon",
   "cover","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["fuelShows","healthChecks"].forEach(function(k){
   if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  storePrefs();
 },
 state:function(){
  var fuel=liveFuel();
  return {fuel:S.fuel,health:S.health,
   latency:S.latency,sounds:S.sounds,
   beacon:S.beacon,cover:S.cover,kitOn:S.kitOn,
   fuelText:fuel.show?fuel.text:"quiet",
   fuelShows:S.fuelShows,
   healthChecks:S.healthChecks,
   lastHealthText:S.lastHealth?S.lastHealth.text:null,
   latencyText:latencyReadout(S.samples).text,
   latencySamples:S.samples.length,
   errors:S.errors};
 }};
})();
;
/* Round 74 continued: net loft, gantry crane, truck kit,
   coverage whisper. Own helpers, publishes DF74B; final
   block wires panel, save trailer and proof. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 cover:true,kitOn:true,
 loft:null,loftParts:0,loftStages:{},
 loftChapter:-1,nets:[],netsOn:-1,
 hoist:null,loftLampMat:null,
 crane:null,craneParts:0,craneLampMat:null,
 load:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 lastCoverHTML:"",lastSoundAt:0,frame:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r74")||"null");
 if(p)["sounds","beacon","cover","kitOn"].forEach(
  function(k){if(p[k]===false)S[k]=false});
}catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){
 if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");
}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{
  var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;
  var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});
  return true;
 }catch(e){return false}
}
function chapterNow(){
 var ch=window.G&&G.quests?Number(G.quests.chapter):1;
 return clamp(Math.round(ch)||1,1,7);
}
function extrasOff(){
 try{return !!(window.DF54&&DF54.state().extrasOff)}
 catch(e){return false}
}
function foodNow(){
 return window.G&&G.res?
  Math.max(0,Number(G.res.food)||0):0;
}
function isDark(){
 return !!(window.G&&(G.phase==="dusk"||
  G.phase==="night"));
}
function reducedMotion(){
 try{return window.matchMedia(
  "(prefers-reduced-motion: reduce)").matches}
 catch(e){return false}
}
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null){m.alpha=alpha;
  m.backFaceCulling=false}
 return m;
}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r74bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r74cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;
}
function segment(parent,a,b,thick,m){
 var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
 var len=Math.hypot(dx,dy,dz);
 var seg=bx(parent,(a[0]+b[0])/2,(a[1]+b[1])/2,
  (a[2]+b[2])/2,thick,thick,len,m,
  Math.atan2(dx,dz),0);
 seg.rotation.x=-Math.asin(clamp(dy/len,-1,1));
 return seg;
}
function finish(g){
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.computeWorldMatrix(true);
   m.refreshBoundingInfo()}catch(e){}
 });
}
function countVisible(g){
 return g.getChildMeshes().filter(function(m){
  return m.isEnabled()}).length;
}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;
}

/* ===== net loft: grows by chapter, nets track food ===== */
function netsFor(food){
 var n=Number(food)||0;
 return n>=90?8:n>=60?7:n>=40?6:n>=25?5:
  n>=15?4:n>=8?3:n>=3?2:n>=1?1:0;
}
function netPanel(parent,x,z,ry,twine,floatM){
 var n=stageNode(parent,"r74net");
 n.position.set(x,0,z);n.rotation.y=ry;
 bx(n,-1.5,1.35,0,.13,2.7,.13,floatM);
 bx(n,1.5,1.35,0,.13,2.7,.13,floatM);
 segment(n,[-1.5,2.62,0],[1.5,2.62,0],.06,floatM);
 for(var vi=0;vi<7;vi++)
  segment(n,[-1.35+vi*.45,2.58,0],
   [-1.35+vi*.45,.5,0],.026,twine);
 for(var hi=0;hi<5;hi++)
  segment(n,[-1.42,.62+hi*.48,0],
   [1.42,.62+hi*.48,0],.026,twine);
 for(var fi=0;fi<6;fi++)
  cy(n,-1.25+fi*.5,2.72,0,.17,.2,
   fi%2?floatM:twine,9);
 return n;
}
function buildLoft(){
 if(S.loft||!window.scene)return;
 var g=new BABYLON.TransformNode("r74loft",scene);
 var wood=mat("r74l_wood","#7a5c3a"),
  darkWood=mat("r74l_dwood","#54402a"),
  steel=mat("r74l_steel","#454e4a"),
  iron=mat("r74l_iron","#2e3436"),
  twine=mat("r74l_twine","#a99a76"),
  olive=mat("r74l_olive","#596348"),
  red=mat("r74l_red","#94452e"),
  amber=mat("r74l_amber","#d58b45"),
  canvasM=mat("r74l_canvas","#8a8464"),
  slate=mat("r74l_slate","#5a625f"),
  cream=mat("r74l_cream","#ddd6c2"),
  cork=mat("r74l_cork","#c2a878");
 bx(g,0,.07,0,14,.14,8.5,
  mat("r74l_gravel","#6e6a5e"));
 /* chapter 1: drying racks, floats, gutting table */
 S.nets=[];
 var spots=[[-4.6,-2.2,.12],[-1.4,-2.5,-.06],
  [1.8,-2.4,.08],[5,-2.1,-.14],
  [-4.8,2.4,-.1],[-1.6,2.6,.05],
  [1.6,2.5,-.04],[4.8,2.3,.16]];
 spots.forEach(function(p){
  S.nets.push(netPanel(g,p[0],p[1],p[2],twine,cork));
 });
 bx(g,0,.92,.1,3.4,.12,1.2,wood);
 [[-1.5,-.45],[1.5,-.45],[-1.5,.45],[1.5,.45]]
  .forEach(function(p){
   bx(g,p[0],.45,.1+p[1],.14,.9,.14,darkWood)});
 for(var ci=0;ci<4;ci++)
  bx(g,-1.2+ci*.8,1.06,.1,.55,.16,.7,
   ci%2?slate:steel,ci*.2);
 [[-6.2,.4,.3],[6.3,.2,-.25]].forEach(function(p){
  bx(g,p[0],.5,p[1],1.3,1.0,1.05,olive,p[2]);
  bx(g,p[0],1.06,p[1],1.4,.12,1.15,darkWood,p[2]);
 });
 for(var bi=0;bi<3;bi++){
  var barrel=cy(g,-6+bi*.95,.55,3.4,.78,1.1,
   bi%2?darkWood:wood,12);
  cy(g,-6+bi*.95,.95,3.4,.84,.09,iron,12);
  cy(g,-6+bi*.95,.2,3.4,.84,.09,iron,12);
 }
 /* chapter 2: mending bench, twine spools, needle rack */
 var st2=stageNode(g,"r74loft_ch2");
 bx(st2,3.6,.95,3.6,3.2,.13,1.15,wood);
 [[2.2,3.15],[5,3.15],[2.2,4.05],[5,4.05]]
  .forEach(function(p){
   bx(st2,p[0],.45,p[1],.14,.9,.14,darkWood)});
 for(var si=0;si<5;si++){
  cy(st2,2.5+si*.55,1.22,3.35,.3,.42,twine,10);
  cy(st2,2.5+si*.55,1.45,3.35,.38,.07,darkWood,10);
 }
 bx(st2,4.7,1.12,3.95,.7,.2,.45,red);
 segment(st2,[2.4,1.05,3.9],[3.6,1.02,3.75],
  .035,steel);
 bx(st2,-3.8,1.5,3.7,.12,3,.12,darkWood);
 bx(st2,-1.2,1.5,3.7,.12,3,.12,darkWood);
 segment(st2,[-3.8,2.85,3.7],[-1.2,2.85,3.7],
  .05,wood);
 for(var ni=0;ni<6;ni++)
  segment(st2,[-3.55+ni*.42,2.82,3.7],
   [-3.55+ni*.42,1.9,3.7],.024,twine);
 S.loftStages[2]=st2;
 /* chapter 3: loft platform, stairs, sail canvas */
 var st3=stageNode(g,"r74loft_ch3");
 [[-5.6,-3.6],[5.6,-3.6],[-5.6,3.9],[5.6,3.9],
  [0,-3.6],[0,3.9]].forEach(function(p){
   bx(st3,p[0],1.7,p[1],.2,3.4,.2,darkWood)});
 bx(st3,0,3.5,0,12.4,.16,8.2,wood);
 for(var pi=0;pi<8;pi++)
  bx(st3,-5.4+pi*1.55,3.62,0,.1,.06,8.2,darkWood);
 for(var ri=0;ri<9;ri++)
  bx(st3,-5.6+ri*1.4,4.05,3.9,.09,.95,.09,wood);
 segment(st3,[-5.6,4.5,3.9],[5.6,4.5,3.9],.07,wood);
 for(var step=0;step<7;step++)
  bx(st3,6.6,3.25-step*.48,2.6-step*.62,
   1.1,.1,.55,wood);
 segment(st3,[7.15,4.1,2.9],[7.15,.9,-1.2],
  .06,darkWood);
 var sail=bx(st3,-3.4,2.5,-3.55,4.6,1.7,.06,canvasM);
 sail.rotation.z=.05;
 bx(st3,-3.4,3.28,-3.5,4.6,.16,.08,red);
 bx(st3,3.8,4.05,-2.4,1.5,.95,1.1,olive,.15);
 bx(st3,5.2,3.95,-.6,1.1,.75,.9,canvasM,-.2);
 S.loftStages[3]=st3;
 /* chapter 4: roof, lamp, banner */
 var st4=stageNode(g,"r74loft_ch4");
 [[-5.6,-3.6],[5.6,-3.6],[-5.6,3.9],[5.6,3.9]]
  .forEach(function(p){
   bx(st4,p[0],4.6,p[1],.18,2.4,.18,darkWood)});
 var roof=bx(st4,0,5.95,.15,13.2,.14,9.2,slate);
 roof.rotation.x=.06;
 for(var rb=0;rb<9;rb++)
  bx(st4,-5.8+rb*1.45,6.1,.15,.13,.1,9.2,iron);
 cy(st4,-6.6,1.8,4.4,.15,3.6,iron,10);
 segment(st4,[-6.6,3.5,4.4],[-5.9,3.5,4.4],.06,iron);
 S.loftLampMat=mat("r74l_lamp","#f2d49a","#000000");
 bx(st4,-5.82,3.2,4.4,.34,.46,.34,S.loftLampMat);
 bx(st4,-5.82,3.5,4.4,.42,.08,.42,iron);
 bx(st4,6.7,2.6,4.2,.16,5.2,.16,darkWood);
 bx(st4,6.7,4.8,4.2,2.3,.9,.06,cream);
 bx(st4,6.7,4.8,4.28,1.0,.52,.04,olive);
 bx(st4,6.7,4.8,4.32,.44,.28,.03,amber);
 S.loftStages[4]=st4;
 /* chapter 5: hoist arm, swinging crate, gull poles */
 var st5=stageNode(g,"r74loft_ch5");
 bx(st5,7.6,2.6,-3.4,.24,5.2,.24,darkWood);
 segment(st5,[7.6,5.05,-3.4],[4.9,5.6,-3.4],.11,wood);
 segment(st5,[7.6,3.4,-3.4],[5.6,5.45,-3.4],.05,iron);
 S.hoist=stageNode(st5,"r74hoist");
 S.hoist.position.set(5.3,5.55,-3.4);
 segment(S.hoist,[0,0,0],[0,-2.1,0],.035,iron);
 bx(S.hoist,0,-2.55,0,1.05,.85,.85,olive);
 bx(S.hoist,0,-2.1,0,1.14,.1,.94,darkWood);
 bx(S.hoist,0,-2.55,.45,.6,.4,.04,amber);
 [[-7.2,-3.8],[7.4,3.9]].forEach(function(p){
  cy(st5,p[0],2.1,p[1],.13,4.2,darkWood,9);
  bx(st5,p[0],4.3,p[1],.7,.09,.16,wood);
  bx(st5,p[0],4.48,p[1],.34,.24,.2,cream);
  bx(st5,p[0]+.22,4.55,p[1],.2,.1,.12,amber);
 });
 S.loftStages[5]=st5;
 g.position.set(10,0,-19);
 g.rotation.y=-.35;
 finish(g);
 S.loft=g;
 refreshLoft();
}
function refreshLoft(forceFood,forceChapter){
 if(!S.loft)return {parts:0,nets:0};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 var food=forceFood!=null?forceFood:foodNow();
 [2,3,4,5].forEach(function(n){
  if(S.loftStages[n])
   S.loftStages[n].setEnabled(chapter>=n);
 });
 var nets=netsFor(food);
 S.nets.forEach(function(t,i){
  t.setEnabled(i<nets)});
 S.loftChapter=chapter;S.netsOn=nets;
 S.loftParts=countVisible(S.loft);
 return {parts:S.loftParts,nets:nets,
  chapter:chapter};
}
function loftTick(now){
 if(S.loftLampMat)
  S.loftLampMat.emissiveColor=
   (isDark()&&!extrasOff()&&S.loftChapter>=4)?
   new BABYLON.Color3(.95,.66,.3):
   new BABYLON.Color3(0,0,0);
 if(S.craneLampMat){
  var blink=isDark()&&!extrasOff()&&S.beacon&&
   (Math.floor(now/1900)%2===0);
  S.craneLampMat.emissiveColor=blink?
   new BABYLON.Color3(.9,.35,.25):
   new BABYLON.Color3(0,0,0);
 }
 if(reducedMotion()||extrasOff())return;
 if(S.hoist&&S.loftChapter>=5)
  S.hoist.rotation.z=Math.sin(now*.0007)*.07;
 if(S.load)
  S.load.rotation.z=.06+Math.sin(now*.00035)*.015;
}
function loftSoundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)
  return;
 var d=Math.hypot(PL.x-10,PL.z+19);
 var now=Date.now();
 if(d<16&&now-S.lastSoundAt>18000){
  S.lastSoundAt=now;
  playSample("waves",clamp(.26-d*.012,.04,.26));
 }
}

/* ===== derelict gantry crane: north-east horizon ===== */
function container(g,x,y,z,ry,m,iron){
 var c=stageNode(g,"r74cont");
 c.position.set(x,y,z);c.rotation.y=ry;
 bx(c,0,1.3,0,12,2.6,2.5,m);
 for(var ri=0;ri<10;ri++)
  bx(c,-5.4+ri*1.2,1.3,1.28,.28,2.4,.08,iron);
 for(var li=0;li<10;li++)
  bx(c,-5.4+li*1.2,1.3,-1.28,.28,2.4,.08,iron);
 bx(c,0,2.66,0,12.2,.12,2.6,iron);
 bx(c,-6.05,1.3,0,.1,2.6,2.5,iron);
 bx(c,6.05,1.3,0,.1,2.6,2.5,iron);
 return c;
}
function buildCrane(){
 if(S.crane||!window.scene)return;
 var g=new BABYLON.TransformNode("r74crane",scene);
 var steel=mat("r74c_steel","#4c5852"),
  iron=mat("r74c_iron","#2e3436"),
  rust=mat("r74c_rust","#8a5638"),
  olive=mat("r74c_olive","#596348"),
  slate=mat("r74c_slate","#5a625f"),
  cream=mat("r74c_cream","#ddd6c2"),
  concrete=mat("r74c_conc","#7c7f78"),
  amber=mat("r74c_amber","#d58b45");
 bx(g,0,.35,0,46,.7,26,concrete);
 /* four legs with cross bracing */
 [[-15,-8],[15,-8],[-15,8],[15,8]].forEach(
  function(p){
   bx(g,p[0],11,p[1],1.5,22,1.5,steel);
   bx(g,p[0],.9,p[1],3.2,1.1,3.2,concrete);
   for(var bi=0;bi<5;bi++)
    bx(g,p[0],3+bi*4.2,p[1],1.9,.4,1.9,iron);
  });
 [-8,8].forEach(function(z){
  segment(g,[-15,1.5,z],[15,20.5,z],.34,steel);
  segment(g,[-15,20.5,z],[15,1.5,z],.34,steel);
  bx(g,0,11,z,31,.7,.7,iron);
 });
 [-15,15].forEach(function(x){
  segment(g,[x,1.5,-8],[x,20.5,8],.3,steel);
  segment(g,[x,20.5,-8],[x,1.5,8],.3,steel);
 });
 /* top frame, boom reaching past the legs */
 bx(g,0,22.4,-8,44,1.6,1.8,steel);
 bx(g,0,22.4,8,44,1.6,1.8,steel);
 bx(g,-15,22.4,0,1.8,1.6,18,iron);
 bx(g,15,22.4,0,1.8,1.6,18,iron);
 bx(g,21,22.4,0,1.4,1.3,17,steel);
 for(var ti=0;ti<8;ti++)
  segment(g,[-19+ti*5.4,23.3,-8],
   [-16.4+ti*5.4,23.3,8],.22,iron);
 bx(g,-19,24.6,0,7,3.2,9,slate);
 bx(g,-19,26.5,0,7.6,.5,9.6,iron);
 for(var wi=0;wi<4;wi++)
  bx(g,-15.4,25,-3+wi*2,.1,1.2,1.4,cream);
 segment(g,[-19,26.8,0],[21,23.2,-6],.16,iron);
 segment(g,[-19,26.8,0],[21,23.2,6],.16,iron);
 /* trolley and the container it never set down */
 bx(g,9,21.3,0,4.6,1.1,15,iron);
 bx(g,9,20.5,-5,1.6,1.4,2.2,rust);
 bx(g,9,20.5,5,1.6,1.4,2.2,rust);
 S.load=stageNode(g,"r74load");
 S.load.position.set(9,20.2,0);
 [[-5,-1],[5,-1],[-5,1],[5,1]].forEach(function(p){
  segment(S.load,[0,0,p[1]],[p[0],-8.6,p[1]],
   .09,iron);
 });
 bx(S.load,0,-8.9,0,11.4,.5,2.7,amber);
 var hanging=container(S.load,0,-11.6,0,0,rust,iron);
 hanging.rotation.z=.03;
 /* stacked containers, one toppled */
 container(g,-9,.7,4,.04,olive,iron);
 container(g,-9,3.4,4,-.03,slate,iron);
 container(g,4,.7,-5.5,-.05,amber,iron);
 var toppled=container(g,17,.7,6,.7,rust,iron);
 toppled.rotation.z=.12;
 container(g,-18,.7,-6,.35,steel,iron);
 /* beacon on the machine house */
 cy(g,-19,27.6,0,.16,1.8,iron,8);
 S.craneLampMat=mat("r74c_lamp","#e8a08a","#000000");
 bx(g,-19,28.7,0,.55,.7,.55,S.craneLampMat);
 bx(g,-19,29.15,0,.7,.14,.7,iron);
 g.position.set(70,0,-150);
 g.rotation.y=.4;
 finish(g);
 S.crane=g;
 S.craneParts=g.getChildMeshes().length;
}

/* ===== truck brush guard, limb risers, ladder, rails ===== */
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r74kit",scene);
 g.parent=truck;
 var steel=mat("r74t_steel","#454e4a"),
  iron=mat("r74t_iron","#2e3436"),
  olive=mat("r74t_olive","#596348"),
  cream=mat("r74t_cream","#ddd6c2"),
  amber=mat("r74t_amber","#d58b45");
 /* chapter 5: brush guard and limb risers */
 var st5=stageNode(g,"r74kit_ch5");
 [-.78,-.26,.26,.78].forEach(function(x){
  segment(st5,[x,.32,2.78],[x,1.28,2.94],.09,steel);
 });
 [.42,.82,1.22].forEach(function(y){
  segment(st5,[-.92,y,2.8+(y-.32)*.17],
   [.92,y,2.8+(y-.32)*.17],.085,steel);
 });
 [-1,1].forEach(function(side){
  segment(st5,[side*.92,.42,2.82],
   [side*.98,.5,2.2],.08,steel);
  segment(st5,[side*.92,1.22,2.95],
   [side*.9,1.3,2.35],.08,steel);
  /* limb riser: guard top up to the roof corner */
  segment(st5,[side*.86,1.26,2.92],
   [side*.88,2.06,1.28],.045,iron);
  bx(st5,side*.88,2.08,1.24,.12,.1,.18,iron);
  bx(st5,side*.86,1.24,2.92,.14,.12,.14,iron);
 });
 bx(st5,0,.62,2.9,.62,.3,.06,olive);
 bx(st5,0,.62,2.94,.4,.16,.03,amber);
 S.kitStages[5]=st5;
 /* chapter 7: rear ladder and roof basket rails */
 var st7=stageNode(g,"r74kit_ch7");
 [.52,.92].forEach(function(x){
  segment(st7,[x,.35,-2.86],[x,2.15,-2.8],.06,steel);
 });
 for(var ri=0;ri<5;ri++)
  segment(st7,[.52,.62+ri*.36,-2.85+ri*.012],
   [.92,.62+ri*.36,-2.85+ri*.012],.05,iron);
 segment(st7,[.52,2.15,-2.8],[.52,2.3,-2.3],.055,steel);
 segment(st7,[.92,2.15,-2.8],[.92,2.3,-2.3],.055,steel);
 [-1,1].forEach(function(side){
  segment(st7,[side*.92,2.32,1.15],
   [side*.92,2.32,-2.25],.055,steel);
  segment(st7,[side*.92,2.14,1.15],
   [side*.92,2.14,-2.25],.04,iron);
  [1.1,.2,-.7,-1.6,-2.2].forEach(function(z){
   bx(st7,side*.92,2.2,z,.07,.3,.07,iron);
  });
 });
 segment(st7,[-.92,2.32,1.15],[.92,2.32,1.15],
  .055,steel);
 segment(st7,[-.92,2.32,-2.25],[.92,2.32,-2.25],
  .055,steel);
 bx(st7,-.55,2.24,-1.9,.7,.16,.6,olive);
 bx(st7,.45,2.22,-.4,.85,.13,.7,cream);
 S.kitStages[7]=st7;
 finish(g);
 S.kit=g;
 S.kitParts=g.getChildMeshes().length;
 refreshKit();
}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,guard:false,ladder:false};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 if(S.kitStages[5])
  S.kitStages[5].setEnabled(chapter>=5);
 if(S.kitStages[7])
  S.kitStages[7].setEnabled(chapter>=7);
 S.kit.setEnabled(S.kitOn);
 S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  guard:chapter>=5,ladder:chapter>=7,
  chapter:chapter};
}

/* ===== coverage whisper while placing a turret ===== */
function coverReadout(nearest,count){
 if(count==null||!isFinite(count))return null;
 if(count<=0||nearest==null||!isFinite(nearest))
  return {band:"first",
   text:"coverage · first turret, mind the gate lane"};
 var d=Math.round(nearest);
 if(d<8)return {band:"overlap",dist:d,
  text:"coverage · nearest turret "+d+
   "m, arcs overlap, spread them out"};
 if(d<=16)return {band:"good",dist:d,
  text:"coverage · nearest turret "+d+
   "m, well spaced, arcs cross at the fence"};
 return {band:"isolated",dist:d,
  text:"coverage · nearest turret "+d+
   "m, this one fights alone"};
}
function coverEl(){
 var el=document.getElementById("r74cover");
 if(!el){
  el=document.createElement("div");
  el.id="r74cover";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "bottom:calc(492px + max(env(safe-area-inset-bottom,0px),"+
   "var(--bottom-padding,0px)));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(141,167,124,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);
 }
 return el;
}
function coverTick(){
 var el=coverEl();
 var ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}
 catch(e){}
 var on=S.cover&&ghost&&ghost.type==="turret"&&
  window.G&&G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var list=[];
 try{
  list=(typeof structs!=="undefined"?structs:[])
   .filter(function(s){
    return s&&s.type==="turret"&&!s.dead});
 }catch(e){}
 var nearest=null;
 list.forEach(function(s){
  var d=Math.hypot(s.x-ghost.x,s.z-ghost.z);
  if(nearest==null||d<nearest)nearest=d;
 });
 var r=coverReadout(nearest,list.length);
 if(!r){el.style.opacity="0";return}
 var html="<b style='color:#8da77c'>Coverage</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1)
   .join(" · "));
 if(html!==S.lastCoverHTML){
  el.innerHTML=html;S.lastCoverHTML=html;
 }
 el.style.opacity=".94";
}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{
  loftTick(now||performance.now());
  if(S.frame%3===0)coverTick();
 }catch(e){S.errors++}
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF73&&
      DF73.state().ready))
  return;
 S.ready=true;
 buildLoft();buildCrane();buildKit();
 requestAnimationFrame(animate);
 setInterval(function(){
  try{
   if(!S.loft)buildLoft();
   if(!S.crane)buildCrane();
   if(!S.kit)buildKit();
   refreshLoft();refreshKit();
   loftSoundTick();
  }catch(e){S.errors++}
 },700);
}
window.DF74B={
 refreshLoft:refreshLoft,netsFor:netsFor,
 refreshKit:refreshKit,
 coverReadout:coverReadout,
 setPrefs:function(p){
  if(!p)return;
  ["sounds","beacon","cover","kitOn"].forEach(
   function(k){
    if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();
 },
 state:function(){
  return {ready:S.ready,
   loft:!!S.loft,loftParts:S.loftParts,
   loftChapter:S.loftChapter,netsOn:S.netsOn,
   crane:!!S.crane,craneParts:S.craneParts,
   kit:!!S.kit,kitParts:S.kitParts,
   kitChapter:S.kitChapter,errors:S.errors};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 74 wiring: panel section, R74 save trailer, proof. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 saveWrapped:false,tick:0};
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function checksum(str){
 var h=5381;
 for(var i=0;i<str.length;i++)
  h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);
}
function esc(s){
 if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");
}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{
  var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;
  var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});
  return true;
 }catch(e){return false}
}
function aState(){
 try{return window.DF74A?DF74A.state():{}}catch(e){
  return {}}
}
function bState(){
 try{return window.DF74B?DF74B.state():{}}catch(e){
  return {}}
}

/* ===== save chain audit including R74 ===== */
var EXPECTED=["~R40~","~R42~","~R45~","~R48~",
 "~R50~","~R51~","~R52~","~R53~","~R54~","~R55~",
 "~R56~","~R57~","~R58~","~R59~","~R60~","~R61~",
 "~R62~","~R63~","~R64~","~R65~","~R66~","~R67~",
 "~R68~","~R69~","~R70~","~R71~","~R72~","~R73~",
 "~R74~"];
function auditSaveChain(code){
 code=String(code||"");
 var missing=[],duplicated=[],positions=[];
 EXPECTED.forEach(function(marker){
  var first=code.indexOf(marker);
  var count=code.split(marker).length-1;
  if(first<0)missing.push(marker);
  if(count>1)duplicated.push(marker);
  positions.push(first);
 });
 var ordered=true,last=-1;
 positions.forEach(function(pos){
  if(pos>=0){
   if(pos<last)ordered=false;
   last=pos;
  }
 });
 var finalOk=false;
 var tail=code.split("~R74~");
 if(tail.length>1){
  var parts=tail[tail.length-1]
   .replace(/\s+/g,"").split("~");
  finalOk=parts.length>=2&&
   checksum(parts[0])===parts[1];
 }
 var ok=code.length>0&&!missing.length&&
  !duplicated.length&&ordered&&finalOk;
 var problems=[];
 if(missing.length)
  problems.push("missing "+missing.join(" "));
 if(duplicated.length)
  problems.push("duplicated "+duplicated.join(" "));
 if(!ordered)problems.push("markers out of order");
 if(!finalOk)problems.push("final checksum invalid");
 return {ok:ok,length:code.length,
  markers:EXPECTED.length-missing.length,
  expected:EXPECTED.length,missing:missing,
  duplicated:duplicated,ordered:ordered,
  finalOk:finalOk,
  text:ok?"chain complete, "+EXPECTED.length+
   " trailers in order, final checksum valid":
   problems.join("; ")||"empty code"};
}

/* ===== panel section ===== */
function sectionHTML(idPrefix){
 var a=aState(),b=bState();
 var auditText="not ready";
 try{
  if(window.DF&&DF.exportSave)
   auditText=auditSaveChain(DF.exportSave()).text;
 }catch(e){}
 return "<div id='"+idPrefix+"74' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>FUEL WHISPER · NET LOFT "+
  "· GANTRY CRANE · ROUND 74</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Generator fuel whisper "+(a.fuel?"ON":"OFF")+
  " · "+esc(a.fuelText||"quiet")+"<br>"+
  "Save health · "+
  esc(a.lastHealthText||"not run yet")+
  " ("+(a.healthChecks||0)+" checks)<br>"+
  "Input latency · "+esc(a.latencyText||"no samples")+
  "<br>"+
  "Keeper's net loft chapter "+
  Math.max(1,b.loftChapter||1)+"/7 · "+
  Math.max(0,b.netsOn||0)+
  "/8 nets hung (food)<br>"+
  "Derelict gantry crane north-east horizon · "+
  (b.craneParts||0)+" parts, beacon "+
  (a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, brush guard and limb risers at "+
  "chapter 5, rear ladder and roof rails at 7, "+
  "now chapter "+Math.max(1,b.kitChapter||1)+"<br>"+
  "Coverage whisper "+(a.cover?"ON":"OFF")+
  " while placing a turret<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r74='fuel'>Fuel whisper "+
  (a.fuel?"off":"on")+"</button>"+
  "<button data-r74='runHealth'>Check save health</button>"+
  "<button data-r74='latency'>Latency sampler "+
  (a.latency?"off":"on")+"</button>"+
  "<button data-r74='sounds'>Loft waves "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r74='beacon'>Crane beacon "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r74='cover'>Coverage "+
  (a.cover?"off":"on")+"</button>"+
  "<button data-r74='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r74='copyreport'>Copy round 74 report</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r74]").forEach(
  function(btn){
   var act=btn.getAttribute("data-r74");
   btn.onclick=function(){
    playSample("ui-click1",.35);
    var a=aState();
    if(act==="runHealth"){
     if(window.DF74A)DF74A.runHealth();
     return;
    }
    if(act==="copyreport"){
     if(window.DF74A)DF74A.copyReport();
     return;
    }
    var next={};
    next[act]=!a[act];
    if(window.DF74A)DF74A.setPrefs(next);
    if(window.DF74B)DF74B.setPrefs(next);
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"74"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);
}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"74");
   if(old)old.remove();
   injectInto(c,pair[1]);
  });
}
function watchPanels(){
 var body=document.getElementById("r42panelBody");
 if(body&&!S._panelObs){
  S._panelObs=new MutationObserver(function(){
   injectInto(body,"panel")});
  S._panelObs.observe(body,{childList:true});
  injectInto(body,"panel");
 }
 var sheet=document.getElementById("sheetBody");
 if(sheet&&!S._sheetObs){
  S._sheetObs=new MutationObserver(function(){
   if(document.getElementById("setQual")||
      document.getElementById("saveCode"))
    injectInto(sheet,"sheet")});
  S._sheetObs.observe(sheet,{childList:true});
 }
}

/* ===== R74 save trailer ===== */
function trailerData(){
 var a=aState();
 return {v:1,fuel:!!a.fuel,health:!!a.health,
  latency:!!a.latency,sounds:!!a.sounds,
  beacon:!!a.beacon,cover:!!a.cover,
  kitOn:!!a.kitOn,
  fuelShows:a.fuelShows||0,
  healthChecks:a.healthChecks||0};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF74A)DF74A.setPrefs(data);
 if(window.DF74B)DF74B.setPrefs(data);
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF73&&DF73.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R74~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R74~");
  var core=parts[0].replace(/\s+/g,"");
  var ok=origImport(core);
  if(!ok)return ok;
  if(parts.length>1){
   var tail=parts[1].replace(/\s+/g,"").split("~");
   try{
    if(tail.length<2||checksum(tail[0])!==tail[1])
     throw Error("trailer checksum");
    var data=JSON.parse(decodeURIComponent(
     escape(atob(tail[0]))));
    if(!applyTrailer(data))throw Error("trailer version");
   }catch(e){
    toast("<b>Save repaired.</b><br>Run loaded; the "+
     "Round 74 trailer was corrupt and was skipped.",
     5600);
   }
  }
  refreshSections();
  return ok;
 }
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;
 DF.importSave=wrappedImport;
 S.saveWrapped=true;
}

/* ===== init / proof ===== */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF73&&
      DF73.state().ready&&window.DF74A&&window.DF74B&&
      DF74B.state().ready))
  return;
 S.ready=true;
 if(window.DF74A){DF74A.css();DF74A.bindLatency()}
 watchPanels();
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF74A)DF74A.tick();
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest74/.test(location.search+location.hash))
  setTimeout(proof,3500);
}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{
   var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}
  }catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}
 }
 step("fuel-whisper",function(){
  var full=DF74A.fuelReadout(80,"night",true);
  var low=DF74A.fuelReadout(18,"dusk",true);
  var crit=DF74A.fuelReadout(6,"night",true);
  var day=DF74A.fuelReadout(6,"day",true);
  var none=DF74A.fuelReadout(6,"night",false);
  return !full.show&&low.show&&
   low.urgency==="warn"&&
   crit.urgency==="critical"&&
   !day.show&&!none.show?
   low.text+" | "+crit.text+
   "; quiet full, daytime, or no generator":false;
 });
 step("net-loft-growth",function(){
  var f1=DF74B.refreshLoft(0,1);
  var f3=DF74B.refreshLoft(25,3);
  var f5=DF74B.refreshLoft(90,5);
  DF74B.refreshLoft();
  return f1.nets===0&&f3.nets===5&&
   f5.nets===8&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   "nets 0, 5, 8 with food; bench, platform, "+
   "roof, hoist by chapter; parts "+
   f1.parts+" to "+f3.parts+" to "+f5.parts:false;
 });
 step("gantry-crane",function(){
  var b=DF74B.state();
  return b.crane&&b.craneParts>=140?
   b.craneParts+" parts north-east horizon, four "+
   "legs, trolley, hanging container, beacon":false;
 });
 step("save-health",function(){
  var full=DF74A.healthReadout({chainOk:true,
   auto:true,backup:true,slots:[true,true,true]});
  var thin=DF74A.healthReadout({chainOk:true,
   auto:true,backup:false,
   slots:[true,false,false]});
  var none=DF74A.healthReadout(null);
  return full.ok&&full.score===100&&
   thin.score<full.score&&thin.weak.length>=2&&
   !none.ok?
   full.text+" | "+thin.text:false;
 });
 step("input-latency",function(){
  var fast=DF74A.latencyReadout(
   [8,9,10,11,12,13,14,15,16,17]);
  var slow=DF74A.latencyReadout(
   [40,55,60,70,80,90,95,100,110,120]);
  var few=DF74A.latencyReadout([10,12]);
  return fast.ok&&slow.ok&&!few.ok&&
   fast.p95<slow.p95&&
   fast.verdict!==slow.verdict?
   fast.text+" | "+slow.text:false;
 });
 step("truck-kit",function(){
  var t1=DF74B.refreshKit(1);
  var t5=DF74B.refreshKit(5);
  var t7=DF74B.refreshKit(7);
  DF74B.refreshKit();
  var b=DF74B.state();
  return b.kit&&b.kitParts>=50&&
   !t1.guard&&t5.guard&&!t5.ladder&&t7.ladder&&
   t7.parts>t5.parts&&t5.parts>t1.parts?
   b.kitParts+" parts on the truck; brush guard "+
   "and limb risers at chapter 5, rear ladder "+
   "and roof rails at 7":false;
 });
 step("coverage-whisper",function(){
  var first=DF74B.coverReadout(null,0);
  var over=DF74B.coverReadout(5,2);
  var good=DF74B.coverReadout(12,2);
  var alone=DF74B.coverReadout(30,2);
  var none=DF74B.coverReadout(5,null);
  return first.band==="first"&&
   over.band==="overlap"&&good.band==="good"&&
   alone.band==="isolated"&&none===null?
   good.text+" | "+over.text:false;
 });
 step("export-chain-r74",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R74 chain, "+code.length+
   " chars, audit pass, import ok":false;
 });
 var el=document.createElement("pre");el.id="r74proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 74 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 74\n"+
  JSON.stringify(DF74.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF74={
 auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){
  var a=aState(),b=bState();
  return {ready:S.ready,
   fuel:a.fuel,fuelText:a.fuelText,
   fuelShows:a.fuelShows,
   healthChecks:a.healthChecks,
   lastHealthText:a.lastHealthText,
   latencyText:a.latencyText,
   latencySamples:a.latencySamples,
   loft:b.loft,loftParts:b.loftParts,
   loftChapter:b.loftChapter,netsOn:b.netsOn,
   crane:b.crane,craneParts:b.craneParts,
   kit:b.kit,kitParts:b.kitParts,
   kitChapter:b.kitChapter,
   saveWrapped:S.saveWrapped,
   errors:S.errors+(a.errors||0)+(b.errors||0),
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 75: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start/HUD: the power whisper. Only when the base draws
     more than its generators make, has powered kit with no
     generator at all, or the tank is dry, one slim plate
     names the draw and the cap before turrets brown out
     mid-horde. Quiet while the grid holds.
   - Save: slot age ledger. One button reads autosave,
     rotating backup and the three manual slots and reports
     each one's day, chapter and age, flagging any slot gone
     stale so the oldest can be overwritten on purpose.
   - Laptop: frame-spike watchdog. Passive rAF sampler keeps
     the last 240 frame times while playing; the panel shows
     median, p95 and spike count, a one-tap relief button
     drops quality a single step, and a sustained bad p95
     earns one quiet suggestion. Nothing auto-retunes.
   - Upgrades visible: a keeper's bicycle co-op west of the
     base grows parts wall, canopy, lit sign and a roof
     tandem by chapter; hung bikes multiply with scrap on
     hand, so the salvage pile reads from across the yard.
   - World: a collapsed stadium on the south-west horizon,
     broken stand ring, four floodlight pylons with one
     fallen, scoreboard; beacon blinks at dusk.
   - Vehicle: rock sliders and side steps at chapter 4;
     snorkel and raised breathers at chapter 6.
   - Building: a seal whisper while placing a wall or gate,
     naming the nearest wall and whether the line seals,
     overlaps, or leaves a gap the horde will find.
   - Atmosphere: recorded metal clinks near the co-op only.
     No synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,errors:0,
 power:true,ledger:true,spikes:true,
 sounds:true,beacon:true,seal:true,kitOn:true,
 powerShows:0,ledgerChecks:0,reliefs:0,
 lastLedger:null,wasPower:false,lastPowerHTML:"",
 samples:[],suggested:false};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r75")||"null");
 if(p){
  ["power","ledger","spikes","sounds","beacon",
   "seal","kitOn"].forEach(function(k){
    if(p[k]===false)S[k]=false});
  ["powerShows","ledgerChecks","reliefs"].forEach(
   function(k){
    if(typeof p[k]==="number")S[k]=p[k]});
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r75",
  JSON.stringify({power:S.power,ledger:S.ledger,
   spikes:S.spikes,sounds:S.sounds,
   beacon:S.beacon,seal:S.seal,kitOn:S.kitOn,
   powerShows:S.powerShows,
   ledgerChecks:S.ledgerChecks,
   reliefs:S.reliefs}))}
 catch(e){}
}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){
 if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");
}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{
  var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;
  var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});
  return true;
 }catch(e){return false}
}

/* ===== power whisper: draw over cap, no gen, dry tank ===== */
function powerReadout(cap,use,fuel){
 cap=Number(cap)||0;use=Number(use)||0;
 if(use<=0)return {show:false,text:""};
 if(cap<=0)return {show:true,urgency:"critical",
  cap:cap,use:use,
  text:"power · no generator, "+use+
   " draw unpowered; turrets and lights are dark"};
 if(fuel!=null&&isFinite(fuel)&&fuel<=0)
  return {show:true,urgency:"critical",
   cap:cap,use:use,
   text:"power · generator dry, "+use+
    " draw dead until you refuel"};
 if(use>cap){
  var over=use-cap;
  var urgency=over>=15?"critical":"warn";
  return {show:true,urgency:urgency,cap:cap,use:use,
   text:"power overloaded · "+use+"/"+cap+
    ", shed "+over+" draw or raise another generator"};
 }
 return {show:false,text:"",cap:cap,use:use};
}
function livePower(){
 try{
  var list=typeof structs!=="undefined"?structs:[];
  var cap=0,use=0;
  list.forEach(function(s){
   if(!s||s.dead)return;
   if(s.type==="generator")cap+=30;
   if(s.def&&s.def.power)use+=s.def.power;
  });
  return powerReadout(cap,use,
   window.G?G.genFuel:null);
 }catch(e){return powerReadout(0,0,null)}
}
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r75power{position:fixed;left:50%;top:452px;"+
 "transform:translateX(-50%);z-index:6;"+
 "pointer-events:none;opacity:0;"+
 "transition:opacity .5s;white-space:nowrap;"+
 "background:rgba(20,22,20,.84);"+
 "border:1px solid rgba(213,139,69,.55);"+
 "border-radius:2px;padding:7px 16px;color:#e2dfd3;"+
 "font:600 13px 'Barlow Condensed',sans-serif;"+
 "letter-spacing:.13em;text-transform:uppercase}"+
 "#r75power b{color:#d58b45}"+
 "#r75power.critical{border-color:rgba(188,81,70,.8)}"+
 "#r75power.critical b{color:#bc5146}"+
 "@media (max-width:760px){#r75power{top:438px;"+
 "white-space:normal;text-align:center;max-width:92vw}}";
 document.head.appendChild(st);
}
function powerEl(){
 var el=document.getElementById("r75power");
 if(!el){
  el=document.createElement("div");
  el.id="r75power";
  el.setAttribute("role","status");
  el.setAttribute("aria-live","polite");
  document.body.appendChild(el);
 }
 return el;
}
function powerTick(){
 var playing=!!(window.G&&G.playing);
 var r=livePower();
 var on=S.power&&playing&&r.show&&
  !G.sheetOpen&&!G.modalOpen;
 if(on&&!S.wasPower){S.powerShows++;storePrefs()}
 S.wasPower=!!on;
 var el=powerEl();
 if(!on){el.style.opacity="0";return}
 el.className=r.urgency==="critical"?"critical":"";
 var parts=r.text.split(" · ");
 var html="<b>"+esc(parts[0])+"</b> &middot; "+
  esc(parts.slice(1).join(" · "));
 if(html!==S.lastPowerHTML){
  el.innerHTML=html;S.lastPowerHTML=html;
 }
 el.style.opacity=".94";
}

/* ===== slot age ledger: day, chapter, age, stale flags ===== */
function ageText(ms){
 if(ms==null||!isFinite(ms)||ms<0)return "age unknown";
 var mins=Math.floor(ms/60000);
 if(mins<2)return "just now";
 if(mins<60)return mins+"m old";
 var hrs=Math.floor(mins/60);
 if(hrs<48)return hrs+"h old";
 return Math.floor(hrs/24)+"d old";
}
function ledgerReadout(entries,now,curChap){
 if(!Array.isArray(entries))
  return {ok:false,text:"",lines:[],stale:[]};
 var lines=[],stale=[],oldestManual=null;
 entries.forEach(function(e){
  if(!e||!e.present){
   lines.push((e?e.name:"slot")+": empty");
   return;
  }
  var age=e.savedAt?now-e.savedAt:null;
  var isStale=(age!=null&&age>7*864e5)||
   (curChap&&e.chap&&e.chap<=curChap-3);
  if(isStale)stale.push(e.name);
  lines.push(e.name+": day "+(e.day||"?")+
   ", chapter "+(e.chap||"?")+", "+ageText(age)+
   (isStale?" (stale)":""));
  if(e.manual&&e.savedAt&&
     (!oldestManual||e.savedAt<oldestManual.savedAt))
   oldestManual=e;
 });
 var text="save ledger · "+lines.join("; ")+
  (stale.length?"; stale: "+stale.join(", ")+
   (oldestManual?"; overwrite "+oldestManual.name+
    " first":""):
   "; nothing stale");
 return {ok:true,lines:lines,stale:stale,
  oldestManual:oldestManual?oldestManual.name:null,
  text:text};
}
function slotEntry(name,key,manual){
 try{
  var raw=localStorage.getItem(key);
  if(!raw)return {name:name,present:false,manual:manual};
  var rec=JSON.parse(raw);
  if(!rec||typeof rec.code!=="string"||
     rec.code.length<=100)
   return {name:name,present:false,manual:manual};
  return {name:name,present:true,manual:manual,
   day:rec.day||null,chap:rec.chap||null,
   savedAt:rec.savedAt||null};
 }catch(e){
  return {name:name,present:false,manual:manual};
 }
}
function runLedger(){
 var curChap=1;
 try{
  curChap=window.G&&G.quests?
   clamp(Math.round(G.quests.chapter)||1,1,7):1;
 }catch(e){}
 var r=ledgerReadout([
  slotEntry("autosave","deadfrequency.save.auto",false),
  slotEntry("backup","deadfrequency.save.backup",false),
  slotEntry("slot 1","deadfrequency.save.1",true),
  slotEntry("slot 2","deadfrequency.save.2",true),
  slotEntry("slot 3","deadfrequency.save.3",true)],
  Date.now(),curChap);
 S.lastLedger=r;S.ledgerChecks++;storePrefs();
 playSample("paper1",.35);
 if(window.toast)
  toast("<b>Save ledger.</b><br>"+
   esc(r.lines.join("<br>"))+
   (r.stale.length?"<br>Stale: "+esc(r.stale.join(", "))+
    (r.oldestManual?". Overwrite "+
     esc(r.oldestManual)+" first.":"."):
    "<br>Nothing stale."),6400);
 refreshSections();
 return r;
}

/* ===== frame-spike watchdog: sample, verdict, relief ===== */
function spikeReadout(samples){
 if(!samples||samples.length<30)
  return {ok:false,text:"sampling frames; "+
   (samples?samples.length:0)+"/30 so far"};
 var sorted=samples.slice().sort(function(a,b){
  return a-b});
 var median=sorted[Math.floor(sorted.length/2)];
 var p95=sorted[Math.min(sorted.length-1,
  Math.floor(sorted.length*.95))];
 var spikes=samples.filter(function(d){
  return d>50}).length;
 var verdict=p95<=20?"smooth, laptop is cruising":
  p95<=34?"steady, occasional hitch":
  p95<=55?"spiky, relief would help":
  "rough, drop a quality step";
 return {ok:true,median:Math.round(median*10)/10,
  p95:Math.round(p95),spikes:spikes,
  count:samples.length,verdict:verdict,
  text:"frame median "+(Math.round(median*10)/10)+
   "ms · p95 "+Math.round(p95)+"ms · "+spikes+
   " spikes over 50ms in "+samples.length+
   " frames · "+verdict};
}
var lastFrameAt=0;
function spikeLoop(now){
 requestAnimationFrame(spikeLoop);
 if(!S.spikes||document.hidden||
    !(window.G&&G.playing)){
  lastFrameAt=0;return;
 }
 if(lastFrameAt){
  var d=now-lastFrameAt;
  if(d>0&&d<1000){
   S.samples.push(d);
   if(S.samples.length>240)S.samples.shift();
   if(!S.suggested&&S.samples.length>=180){
    var r=spikeReadout(S.samples);
    if(r.ok&&r.p95>55&&G.quality==="high"){
     S.suggested=true;
     if(window.toast)
      toast("<b>Frames are spiking.</b><br>"+
       esc(r.text)+". The round 75 panel has a "+
       "one-tap relief button.",6400);
    }
   }
  }
 }
 lastFrameAt=now;
}
function applyRelief(){
 if(!window.G)return null;
 var order=["low","med","high"];
 var i=order.indexOf(G.quality);
 if(i<=0){
  if(window.toast)
   toast("<b>Already at low quality.</b><br>"+
    "Nothing left to shed here.",4200);
  return G.quality;
 }
 G.quality=order[i-1];
 try{if(typeof aN==="function")aN()}catch(e){}
 var q=document.getElementById("setQual");
 if(q)q.value=G.quality;
 S.reliefs++;S.samples=[];storePrefs();
 playSample("ui-switch7",.35);
 if(window.toast)
  toast("<b>Quality eased to "+esc(G.quality)+
   ".</b><br>Frame sampler restarted; give it a "+
   "minute of play.",5200);
 refreshSections();
 return G.quality;
}

function copyReport(){
 var a=window.DF75A?DF75A.state():{};
 var b=window.DF75B?DF75B.state():{};
 var text="Dead Frequency round 75 report\n"+
  "Power whisper: "+(a.powerText||"quiet")+
  " ("+(a.powerShows||0)+" shows)\n"+
  "Save ledger: "+(a.lastLedgerText||"not run yet")+
  " ("+(a.ledgerChecks||0)+" checks)\n"+
  "Frame spikes: "+(a.spikeText||"no samples")+
  ", reliefs applied "+(a.reliefs||0)+"\n"+
  "Bicycle co-op chapter "+
  Math.max(1,b.coopChapter||1)+"/7, "+
  Math.max(0,b.bikesOn||0)+
  "/8 bikes hung (scrap)\n"+
  "Stadium parts: "+(b.stadiumParts||0)+"\n"+
  "Truck kit parts: "+(b.kitParts||0)+
  ", rock sliders at chapter 4, snorkel at 6\n"+
  "Seal whisper while placing a wall or gate\n"+
  "Local, unpushed. No push.";
 function done(ok){
  if(window.toast)
   toast(ok?"<b>Round 75 report copied.</b>":
    "<b>Copy failed.</b> Clipboard was refused.",3800);
 }
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);
}
function refreshSections(){
 try{if(window.DF75&&DF75.refreshSections)
  DF75.refreshSections()}catch(e){}
}
window.DF75A={powerReadout:powerReadout,
 livePower:livePower,
 ledgerReadout:ledgerReadout,runLedger:runLedger,
 spikeReadout:spikeReadout,applyRelief:applyRelief,
 copyReport:copyReport,css:css,
 startSpikes:function(){
  requestAnimationFrame(spikeLoop)},
 tick:function(){powerTick()},
 setPrefs:function(p){
  if(!p)return;
  ["power","ledger","spikes","sounds","beacon",
   "seal","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["powerShows","ledgerChecks","reliefs"].forEach(
   function(k){
   if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  storePrefs();
 },
 state:function(){
  var power=livePower();
  return {power:S.power,ledger:S.ledger,
   spikes:S.spikes,sounds:S.sounds,
   beacon:S.beacon,seal:S.seal,kitOn:S.kitOn,
   powerText:power.show?power.text:"quiet",
   powerShows:S.powerShows,
   ledgerChecks:S.ledgerChecks,
   lastLedgerText:S.lastLedger?S.lastLedger.text:null,
   spikeText:spikeReadout(S.samples).text,
   spikeSamples:S.samples.length,
   reliefs:S.reliefs,
   errors:S.errors};
 }};
})();
;
/* Round 75 continued: bicycle co-op, stadium, truck kit,
   seal whisper. Own helpers, publishes DF75B; final block
   wires panel, save trailer and proof. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 seal:true,kitOn:true,
 coop:null,coopParts:0,coopStages:{},
 coopChapter:-1,bikes:[],bikesOn:-1,
 signMat:null,flag:null,
 stadium:null,stadiumParts:0,stadiumLampMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 lastSealHTML:"",lastSoundAt:0,frame:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r75")||"null");
 if(p)["sounds","beacon","seal","kitOn"].forEach(
  function(k){if(p[k]===false)S[k]=false});
}catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){
 if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");
}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{
  var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;
  var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});
  return true;
 }catch(e){return false}
}
function chapterNow(){
 var ch=window.G&&G.quests?Number(G.quests.chapter):1;
 return clamp(Math.round(ch)||1,1,7);
}
function extrasOff(){
 try{return !!(window.DF54&&DF54.state().extrasOff)}
 catch(e){return false}
}
function scrapNow(){
 return window.G&&G.res?
  Math.max(0,Number(G.res.scrap)||0):0;
}
function isDark(){
 return !!(window.G&&(G.phase==="dusk"||
  G.phase==="night"));
}
function reducedMotion(){
 try{return window.matchMedia(
  "(prefers-reduced-motion: reduce)").matches}
 catch(e){return false}
}
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null){m.alpha=alpha;
  m.backFaceCulling=false}
 return m;
}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r75bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r75cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;
}
function tor(parent,x,y,z,d,thick,m){
 var t=BABYLON.MeshBuilder.CreateTorus("r75tor",
  {diameter:d,thickness:thick,tessellation:20},scene);
 t.position.set(x,y,z);t.material=m;
 if(parent)t.parent=parent;t.isPickable=false;return t;
}
function segment(parent,a,b,thick,m){
 var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
 var len=Math.hypot(dx,dy,dz);
 var seg=bx(parent,(a[0]+b[0])/2,(a[1]+b[1])/2,
  (a[2]+b[2])/2,thick,thick,len,m,
  Math.atan2(dx,dz),0);
 seg.rotation.x=-Math.asin(clamp(dy/len,-1,1));
 return seg;
}
function finish(g){
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.computeWorldMatrix(true);
   m.refreshBoundingInfo()}catch(e){}
 });
}
function countVisible(g){
 return g.getChildMeshes().filter(function(m){
  return m.isEnabled()}).length;
}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;
}

/* ===== bicycle co-op: grows by chapter, bikes track scrap ===== */
function bikesFor(scrap){
 var n=Number(scrap)||0;
 return n>=140?8:n>=100?7:n>=70?6:n>=45?5:
  n>=28?4:n>=16?3:n>=7?2:n>=1?1:0;
}
function bike(parent,x,z,ry,frameM,tyreM,chromeM){
 var n=stageNode(parent,"r75bike");
 n.position.set(x,0,z);n.rotation.y=ry;
 /* wheels in the local XY plane, bike faces +x */
 [-.52,.52].forEach(function(wx){
  var w=tor(n,wx,.36,0,.68,.055,tyreM);
  w.rotation.y=Math.PI/2;
  for(var si=0;si<4;si++){
   var a=si*Math.PI/4;
   segment(n,[wx,.36,0],
    [wx+Math.cos(a)*.31,.36+Math.sin(a)*.31,0],
    .018,chromeM);
  }
  cy(n,wx,.36,0,.09,.12,chromeM,8)
   .rotation.x=Math.PI/2;
 });
 segment(n,[-.52,.36,0],[-.14,.82,0],.05,frameM);
 segment(n,[-.14,.82,0],[.4,.78,0],.05,frameM);
 segment(n,[.4,.78,0],[.52,.36,0],.05,frameM);
 segment(n,[-.52,.36,0],[.02,.34,0],.05,frameM);
 segment(n,[.02,.34,0],[.4,.78,0],.05,frameM);
 segment(n,[.02,.34,0],[-.14,.82,0],.045,frameM);
 bx(n,-.18,.88,0,.34,.07,.16,tyreM);
 segment(n,[.4,.78,0],[.46,.94,0],.04,chromeM);
 segment(n,[.46,.94,-.24],[.46,.94,.24],.04,chromeM);
 bx(n,.02,.3,.09,.3,.05,.05,chromeM,0,.5);
 bx(n,.02,.38,-.09,.3,.05,.05,chromeM,0,.5);
 return n;
}
function buildCoop(){
 if(S.coop||!window.scene)return;
 var g=new BABYLON.TransformNode("r75coop",scene);
 var wood=mat("r75b_wood","#7a5c3a"),
  darkWood=mat("r75b_dwood","#54402a"),
  steel=mat("r75b_steel","#454e4a"),
  iron=mat("r75b_iron","#2e3436"),
  olive=mat("r75b_olive","#596348"),
  red=mat("r75b_red","#94452e"),
  amber=mat("r75b_amber","#d58b45"),
  teal=mat("r75b_teal","#3f6b62"),
  cream=mat("r75b_cream","#ddd6c2"),
  tyre=mat("r75b_tyre","#23262a"),
  chrome=mat("r75b_chrome","#9aa3a0"),
  slate=mat("r75b_slate","#5a625f");
 bx(g,0,.07,0,15,.14,9,
  mat("r75b_gravel","#6e6a5e"));
 /* chapter 1: rack, work stand, tyre stack, crates */
 S.bikes=[];
 var frameMs=[red,teal,olive,amber,slate,red,teal,olive];
 var spots=[[-5.4,-2.6,.06],[-2.7,-2.8,-.04],
  [0,-2.6,.03],[2.7,-2.8,-.06],[5.4,-2.6,.05],
  [-4.2,2.7,-.08],[-1.4,2.9,.04],[1.4,2.7,-.03]];
 spots.forEach(function(p,i){
  S.bikes.push(bike(g,p[0],p[1],p[2],
   frameMs[i],tyre,chrome));
 });
 segment(g,[-6.4,.1,-2.6],[6.4,.1,-2.6],.07,steel);
 [-6.4,-3.2,0,3.2,6.4].forEach(function(x){
  bx(g,x,.5,-2.6,.1,1,.1,steel)});
 segment(g,[-6.4,1,-2.6],[6.4,1,-2.6],.06,steel);
 bx(g,5.2,.95,2.6,2.6,.12,1.1,wood);
 [[4.1,2.15],[6.3,2.15],[4.1,3.05],[6.3,3.05]]
  .forEach(function(p){
   bx(g,p[0],.45,p[1],.14,.9,.14,darkWood)});
 for(var ti=0;ti<4;ti++){
  var stack=tor(g,-6.2,.16+ti*.24,2.8,.72,.11,tyre);
  stack.rotation.x=Math.PI/2;
 }
 [[-6.4,.2,.3],[6.5,-.4,-.2]].forEach(function(p){
  bx(g,p[0],.5,p[1],1.25,1,1.05,olive,p[2]);
  bx(g,p[0],1.06,p[1],1.35,.12,1.15,darkWood,p[2]);
 });
 /* chapter 2: parts wall, wheel truing stand, pump */
 var st2=stageNode(g,"r75coop_ch2");
 bx(st2,0,1.5,-4.1,11,3,.16,darkWood);
 for(var pi=0;pi<8;pi++)
  bx(st2,-4.9+pi*1.4,1.5,-4,.09,2.9,.06,wood);
 for(var wi=0;wi<5;wi++){
  var hung=tor(st2,-4.2+wi*2.1,1.95,-3.9,.66,.05,tyre);
  hung.rotation.y=0;
  segment(st2,[-4.2+wi*2.1,2.95,-4],
   [-4.2+wi*2.1,2.3,-3.9],.03,chrome);
 }
 for(var ci=0;ci<6;ci++)
  bx(st2,-4.6+ci*1.8,.55,-3.75,.9,.7,.5,
   ci%2?slate:steel,ci*.08);
 bx(st2,4.6,1.1,1.2,.12,2.2,.12,steel);
 segment(st2,[4.6,2.1,1.2],[3.9,1.6,1.2],.05,steel);
 var truing=tor(st2,3.85,1.25,1.2,.68,.05,tyre);
 truing.rotation.y=Math.PI/2;
 cy(st2,-3.4,.55,1.4,.16,1.1,red,10);
 segment(st2,[-3.4,1.1,1.4],[-3.05,1.35,1.4],.035,iron);
 bx(st2,-3.4,.06,1.4,.6,.08,.3,iron);
 S.coopStages[2]=st2;
 /* chapter 3: canopy, bench, tool board, banner */
 var st3=stageNode(g,"r75coop_ch3");
 [[-6.8,-3.9],[6.8,-3.9],[-6.8,3.9],[6.8,3.9],
  [0,-3.9],[0,3.9]].forEach(function(p){
   bx(st3,p[0],1.8,p[1],.18,3.6,.18,darkWood)});
 var canopy=bx(st3,0,3.75,0,14.6,.12,8.8,olive);
 canopy.rotation.x=.05;
 for(var rb=0;rb<10;rb++)
  bx(st3,-6.5+rb*1.45,3.86,0,.12,.09,8.8,iron);
 bx(st3,-4.6,.95,.6,3.4,.13,1.15,wood);
 [[-6.1,.15],[-3.1,.15],[-6.1,1.05],[-3.1,1.05]]
  .forEach(function(p){
   bx(st3,p[0],.45,p[1],.14,.9,.14,darkWood)});
 for(var ti2=0;ti2<7;ti2++)
  bx(st3,-5.9+ti2*.45,1.1,.45,.09,.16,.5,
   ti2%2?chrome:amber,ti2*.3);
 bx(st3,0,3.1,4.35,5.4,.95,.07,cream);
 bx(st3,0,3.1,4.42,2.6,.5,.04,teal);
 bx(st3,0,3.1,4.46,1.1,.26,.03,amber);
 S.coopStages[3]=st3;
 /* chapter 4: lit sign, lamp post, chain hoist */
 var st4=stageNode(g,"r75coop_ch4");
 bx(st4,7.4,2.2,4.2,.16,4.4,.16,darkWood);
 S.signMat=mat("r75b_sign","#f2d49a","#000000");
 bx(st4,7.4,4.15,4.2,2.5,1,.1,S.signMat);
 bx(st4,7.4,4.15,4.28,1.7,.55,.04,teal);
 bx(st4,7.4,4.72,4.2,2.7,.12,.2,iron);
 cy(st4,-7.3,1.8,4.3,.15,3.6,iron,10);
 segment(st4,[-7.3,3.5,4.3],[-6.6,3.5,4.3],.06,iron);
 bx(st4,-6.55,3.2,4.3,.34,.46,.34,S.signMat);
 segment(st4,[-2,3.6,.6],[-2,2.2,.6],.03,iron);
 bx(st4,-2,2,.6,.4,.34,.3,steel);
 var lifted=bike(st4,-2,0,0,red,tyre,chrome);
 lifted.position.y=1.05;
 S.coopStages[4]=st4;
 /* chapter 5: roof tandem, flag, spare wheel arch */
 var st5=stageNode(g,"r75coop_ch5");
 var tandem=bike(st5,-3.4,0,.12,amber,tyre,chrome);
 tandem.position.y=3.95;
 tandem.scaling.set(1.5,1,1);
 bx(st5,-3.4,3.88,0,3.4,.1,.5,darkWood);
 bx(st5,6.9,3,3.8,.14,6,.14,darkWood);
 S.flag=stageNode(st5,"r75flag");
 S.flag.position.set(6.9,5.6,3.8);
 bx(S.flag,.85,0,0,1.7,.85,.05,teal);
 bx(S.flag,.85,0,.04,.8,.4,.03,cream);
 for(var ai=0;ai<5;ai++){
  var arch=tor(st5,4.6+ai*.9,.75,4.1,.7,.06,tyre);
  arch.rotation.y=.2;
 }
 S.coopStages[5]=st5;
 g.position.set(-36,0,-8);
 g.rotation.y=.55;
 finish(g);
 S.coop=g;
 refreshCoop();
}
function refreshCoop(forceScrap,forceChapter){
 if(!S.coop)return {parts:0,bikes:0};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 var scrap=forceScrap!=null?forceScrap:scrapNow();
 [2,3,4,5].forEach(function(n){
  if(S.coopStages[n])
   S.coopStages[n].setEnabled(chapter>=n);
 });
 var bikes=bikesFor(scrap);
 S.bikes.forEach(function(t,i){
  t.setEnabled(i<bikes)});
 S.coopChapter=chapter;S.bikesOn=bikes;
 S.coopParts=countVisible(S.coop);
 return {parts:S.coopParts,bikes:bikes,
  chapter:chapter};
}
function coopTick(now){
 if(S.signMat)
  S.signMat.emissiveColor=
   (isDark()&&!extrasOff()&&S.coopChapter>=4)?
   new BABYLON.Color3(.95,.66,.3):
   new BABYLON.Color3(0,0,0);
 if(S.stadiumLampMat){
  var blink=isDark()&&!extrasOff()&&S.beacon&&
   (Math.floor(now/2100)%2===0);
  S.stadiumLampMat.emissiveColor=blink?
   new BABYLON.Color3(.9,.35,.25):
   new BABYLON.Color3(0,0,0);
 }
 if(reducedMotion()||extrasOff())return;
 if(S.flag&&S.coopChapter>=5)
  S.flag.rotation.y=Math.sin(now*.0011)*.16;
}
function coopSoundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)
  return;
 var d=Math.hypot(PL.x+36,PL.z+8);
 var now=Date.now();
 if(d<16&&now-S.lastSoundAt>17000){
  S.lastSoundAt=now;
  playSample("clink2",clamp(.3-d*.014,.05,.3));
 }
}

/* ===== collapsed stadium: south-west horizon ===== */
function floodPylon(g,x,z,ry,steel,iron,lampM,fallen){
 var p=stageNode(g,"r75pylon");
 p.position.set(x,0,z);p.rotation.y=ry;
 if(fallen){
  p.rotation.z=1.18;p.position.y=2.2;
 }
 bx(p,0,13,0,1.1,26,1.1,steel);
 for(var bi=0;bi<6;bi++)
  bx(p,0,2.5+bi*4.2,0,1.5,.35,1.5,iron);
 segment(p,[-3.4,.4,-3.4],[0,9,0],.22,steel);
 segment(p,[3.4,.4,-3.4],[0,9,0],.22,steel);
 segment(p,[-3.4,.4,3.4],[0,9,0],.22,steel);
 segment(p,[3.4,.4,3.4],[0,9,0],.22,steel);
 bx(p,0,27,0,7.5,3.4,.7,iron);
 for(var li=0;li<8;li++)
  bx(p,-3.1+(li%4)*2.05,26.2+Math.floor(li/4)*1.6,
   .45,1.5,1.15,.18,li===5?iron:lampM);
 return p;
}
function buildStadium(){
 if(S.stadium||!window.scene)return;
 var g=new BABYLON.TransformNode("r75stadium",scene);
 var concrete=mat("r75s_conc","#7c7f78"),
  darkConc=mat("r75s_dconc","#5c6058"),
  steel=mat("r75s_steel","#4c5852"),
  iron=mat("r75s_iron","#2e3436"),
  olive=mat("r75s_olive","#596348"),
  rust=mat("r75s_rust","#8a5638"),
  cream=mat("r75s_cream","#ddd6c2"),
  pitch=mat("r75s_pitch","#4c5a3e"),
  lampM=mat("r75s_lamp","#cfd4c8");
 bx(g,0,.4,0,86,.8,62,concrete);
 bx(g,0,.95,0,58,.3,38,pitch);
 bx(g,0,1.14,0,58,.06,1.2,cream);
 bx(g,0,1.14,0,1.2,.06,38,cream);
 var ring=tor(g,0,1.16,0,15,.28,cream);
 ring.rotation.x=Math.PI/2;
 /* broken stand ring: two tiers, one collapsed arc */
 for(var i=0;i<28;i++){
  var a=i/28*Math.PI*2;
  var collapsed=a>2.2&&a<3.1;
  var ex=Math.cos(a)*36,ez=Math.sin(a)*25;
  var seg=bx(g,ex,collapsed?1.6:4.4,ez,8.6,
   collapsed?2.4:8,5.5,collapsed?darkConc:concrete,
   -a+Math.PI/2);
  if(collapsed)seg.rotation.z=.14;
  if(!collapsed){
   bx(g,Math.cos(a)*33.4,8.9,Math.sin(a)*23.2,
    8.2,.7,4.6,darkConc,-a+Math.PI/2);
   for(var ri=0;ri<3;ri++)
    bx(g,Math.cos(a)*(34.6-ri*1.1),
     6.4-ri*1.5,Math.sin(a)*(24-ri*.75),
     8,.5,1.1,ri%2?olive:rust,-a+Math.PI/2);
  }
 }
 for(var di=0;di<9;di++){
  var da=2.3+di*.1;
  bx(g,Math.cos(da)*31,1.2+((di*7)%3)*.5,
   Math.sin(da)*21.5,3.4,1.1,2.2,darkConc,di*.7);
 }
 /* scoreboard over the far stand */
 bx(g,-30,12,0,1.2,16,1.2,steel);
 bx(g,-30,12,-9,1.2,16,1.2,steel);
 bx(g,-30,21,-4.5,1,8.5,17,iron);
 bx(g,-29.4,21,-4.5,.25,6.8,15,cream);
 bx(g,-29.2,22.4,-8,.2,1.6,5.5,rust);
 bx(g,-29.2,19.8,-1,.2,1.6,5.5,olive);
 bx(g,-30,26.2,-4.5,1.4,1.6,18,steel);
 /* floodlights, one down across the pitch edge */
 floodPylon(g,-40,-27,.7,steel,iron,lampM,false);
 floodPylon(g,40,-27,-.7,steel,iron,lampM,false);
 floodPylon(g,40,27,-2.4,steel,iron,lampM,false);
 floodPylon(g,-34,24,2.2,steel,iron,lampM,true);
 /* beacon on the scoreboard */
 cy(g,-30,27.8,-4.5,.16,1.8,iron,8);
 S.stadiumLampMat=mat("r75s_beacon","#e8a08a","#000000");
 bx(g,-30,28.9,-4.5,.55,.7,.55,S.stadiumLampMat);
 bx(g,-30,29.35,-4.5,.7,.14,.7,iron);
 g.position.set(-152,0,138);
 g.rotation.y=-.6;
 finish(g);
 S.stadium=g;
 S.stadiumParts=g.getChildMeshes().length;
}

/* ===== truck rock sliders, side steps, snorkel ===== */
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r75kit",scene);
 g.parent=truck;
 var steel=mat("r75t_steel","#454e4a"),
  iron=mat("r75t_iron","#2e3436"),
  olive=mat("r75t_olive","#596348"),
  amber=mat("r75t_amber","#d58b45"),
  cream=mat("r75t_cream","#ddd6c2");
 /* chapter 4: rock sliders and side steps */
 var st4=stageNode(g,"r75kit_ch4");
 [-1,1].forEach(function(side){
  segment(st4,[side*1.02,.42,1.55],
   [side*1.02,.42,-1.55],.09,steel);
  segment(st4,[side*1.02,.42,1.55],
   [side*.9,.5,1.95],.08,steel);
  segment(st4,[side*1.02,.42,-1.55],
   [side*.9,.5,-1.95],.08,steel);
  [1.1,0,-1.1].forEach(function(z){
   segment(st4,[side*1.02,.42,z],
    [side*.78,.55,z],.06,iron);
  });
  bx(st4,side*1.06,.52,.35,.3,.06,1.5,iron);
  for(var gi=0;gi<6;gi++)
   bx(st4,side*1.06,.56,-.28+gi*.25,.24,.03,.1,
    amber);
  bx(st4,side*1.06,.52,-1.05,.3,.06,.7,iron);
 });
 S.kitStages[4]=st4;
 /* chapter 6: snorkel, breathers, raised intake head */
 var st6=stageNode(g,"r75kit_ch6");
 segment(st6,[.98,.95,2.15],[.98,2.2,1.62],.11,iron);
 segment(st6,[.98,2.2,1.62],[.98,2.34,1.3],.11,iron);
 bx(st6,.98,2.38,1.18,.3,.24,.42,olive);
 bx(st6,.98,2.38,.95,.24,.17,.06,iron);
 [.72,.52].forEach(function(x){
  segment(st6,[x,1.05,2.2],[x,2.05,1.78],.045,steel);
  bx(st6,x,2.1,1.74,.11,.13,.14,amber);
 });
 [.98].forEach(function(x){
  [1.35,1.75,2.05].forEach(function(y){
   bx(st6,x,y,2.15-(y-.95)*.42,.16,.07,.16,steel);
  });
 });
 segment(st6,[-.98,.8,-2.3],[-.98,1.9,-2.55],.06,iron);
 bx(st6,-.98,1.98,-2.58,.2,.18,.24,olive);
 bx(st6,0,.68,2.86,.7,.34,.06,cream);
 bx(st6,0,.68,2.9,.46,.18,.03,amber);
 S.kitStages[6]=st6;
 finish(g);
 S.kit=g;
 S.kitParts=g.getChildMeshes().length;
 refreshKit();
}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,sliders:false,snorkel:false};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 if(S.kitStages[4])
  S.kitStages[4].setEnabled(chapter>=4);
 if(S.kitStages[6])
  S.kitStages[6].setEnabled(chapter>=6);
 S.kit.setEnabled(S.kitOn);
 S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  sliders:chapter>=4,snorkel:chapter>=6,
  chapter:chapter};
}

/* ===== seal whisper while placing a wall or gate ===== */
function sealReadout(nearest,count,kind){
 if(count==null||!isFinite(count))return null;
 var what=kind==="gate"?"gate":"wall";
 if(count<=0||nearest==null||!isFinite(nearest))
  return {band:"first",
   text:"seal · first "+what+
    ", anchor it to the core lane"};
 var d=Math.round(nearest*10)/10;
 if(d<1.1)return {band:"overlap",dist:d,
  text:"seal · nearest wall "+d+
   "m, overlapping the line, nudge it out"};
 if(d<=3.4)return {band:"sealed",dist:d,
  text:"seal · nearest wall "+d+
   "m, line seals, no gap for the horde"};
 return {band:"gap",dist:d,
  text:"seal · nearest wall "+d+
   "m, gap in the line, they will find it"};
}
function sealEl(){
 var el=document.getElementById("r75seal");
 if(!el){
  el=document.createElement("div");
  el.id="r75seal";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "bottom:calc(528px + max(env(safe-area-inset-bottom,0px),"+
   "var(--bottom-padding,0px)));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(141,167,124,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);
 }
 return el;
}
function sealTick(){
 var el=sealEl();
 var ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}
 catch(e){}
 var on=S.seal&&ghost&&
  (ghost.type==="wall"||ghost.type==="gate")&&
  window.G&&G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var list=[];
 try{
  list=(typeof structs!=="undefined"?structs:[])
   .filter(function(s){
    return s&&!s.dead&&
     (s.type==="wall"||s.type==="gate")});
 }catch(e){}
 var nearest=null;
 list.forEach(function(s){
  var d=Math.hypot(s.x-ghost.x,s.z-ghost.z);
  if(nearest==null||d<nearest)nearest=d;
 });
 var r=sealReadout(nearest,list.length,ghost.type);
 if(!r){el.style.opacity="0";return}
 var html="<b style='color:#8da77c'>Seal</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1)
   .join(" · "));
 if(html!==S.lastSealHTML){
  el.innerHTML=html;S.lastSealHTML=html;
 }
 el.style.opacity=".94";
}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{
  coopTick(now||performance.now());
  if(S.frame%3===0)sealTick();
 }catch(e){S.errors++}
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF74&&
      DF74.state().ready))
  return;
 S.ready=true;
 buildCoop();buildStadium();buildKit();
 requestAnimationFrame(animate);
 setInterval(function(){
  try{
   if(!S.coop)buildCoop();
   if(!S.stadium)buildStadium();
   if(!S.kit)buildKit();
   refreshCoop();refreshKit();
   coopSoundTick();
  }catch(e){S.errors++}
 },700);
}
window.DF75B={
 refreshCoop:refreshCoop,bikesFor:bikesFor,
 refreshKit:refreshKit,
 sealReadout:sealReadout,
 setPrefs:function(p){
  if(!p)return;
  ["sounds","beacon","seal","kitOn"].forEach(
   function(k){
    if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();
 },
 state:function(){
  return {ready:S.ready,
   coop:!!S.coop,coopParts:S.coopParts,
   coopChapter:S.coopChapter,bikesOn:S.bikesOn,
   stadium:!!S.stadium,stadiumParts:S.stadiumParts,
   kit:!!S.kit,kitParts:S.kitParts,
   kitChapter:S.kitChapter,errors:S.errors};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 75 wiring: panel section, R75 save trailer, proof. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 saveWrapped:false,tick:0};
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function checksum(str){
 var h=5381;
 for(var i=0;i<str.length;i++)
  h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);
}
function esc(s){
 if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");
}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{
  var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;
  var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});
  return true;
 }catch(e){return false}
}
function aState(){
 try{return window.DF75A?DF75A.state():{}}catch(e){
  return {}}
}
function bState(){
 try{return window.DF75B?DF75B.state():{}}catch(e){
  return {}}
}

/* ===== save chain audit including R75 ===== */
var EXPECTED=["~R40~","~R42~","~R45~","~R48~",
 "~R50~","~R51~","~R52~","~R53~","~R54~","~R55~",
 "~R56~","~R57~","~R58~","~R59~","~R60~","~R61~",
 "~R62~","~R63~","~R64~","~R65~","~R66~","~R67~",
 "~R68~","~R69~","~R70~","~R71~","~R72~","~R73~",
 "~R74~","~R75~"];
function auditSaveChain(code){
 code=String(code||"");
 var missing=[],duplicated=[],positions=[];
 EXPECTED.forEach(function(marker){
  var first=code.indexOf(marker);
  var count=code.split(marker).length-1;
  if(first<0)missing.push(marker);
  if(count>1)duplicated.push(marker);
  positions.push(first);
 });
 var ordered=true,last=-1;
 positions.forEach(function(pos){
  if(pos>=0){
   if(pos<last)ordered=false;
   last=pos;
  }
 });
 var finalOk=false;
 var tail=code.split("~R75~");
 if(tail.length>1){
  var parts=tail[tail.length-1]
   .replace(/\s+/g,"").split("~");
  finalOk=parts.length>=2&&
   checksum(parts[0])===parts[1];
 }
 var ok=code.length>0&&!missing.length&&
  !duplicated.length&&ordered&&finalOk;
 var problems=[];
 if(missing.length)
  problems.push("missing "+missing.join(" "));
 if(duplicated.length)
  problems.push("duplicated "+duplicated.join(" "));
 if(!ordered)problems.push("markers out of order");
 if(!finalOk)problems.push("final checksum invalid");
 return {ok:ok,length:code.length,
  markers:EXPECTED.length-missing.length,
  expected:EXPECTED.length,missing:missing,
  duplicated:duplicated,ordered:ordered,
  finalOk:finalOk,
  text:ok?"chain complete, "+EXPECTED.length+
   " trailers in order, final checksum valid":
   problems.join("; ")||"empty code"};
}

/* ===== panel section ===== */
function sectionHTML(idPrefix){
 var a=aState(),b=bState();
 var auditText="not ready";
 try{
  if(window.DF&&DF.exportSave)
   auditText=auditSaveChain(DF.exportSave()).text;
 }catch(e){}
 return "<div id='"+idPrefix+"75' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>POWER WHISPER · BIKE CO-OP "+
  "· STADIUM · ROUND 75</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Power whisper "+(a.power?"ON":"OFF")+
  " · "+esc(a.powerText||"quiet")+"<br>"+
  "Save ledger · "+
  esc(a.lastLedgerText||"not run yet")+
  " ("+(a.ledgerChecks||0)+" checks)<br>"+
  "Frame spikes · "+esc(a.spikeText||"no samples")+
  ", reliefs applied "+(a.reliefs||0)+"<br>"+
  "Bicycle co-op chapter "+
  Math.max(1,b.coopChapter||1)+"/7 · "+
  Math.max(0,b.bikesOn||0)+
  "/8 bikes hung (scrap)<br>"+
  "Collapsed stadium south-west horizon · "+
  (b.stadiumParts||0)+" parts, beacon "+
  (a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, rock sliders and side steps at "+
  "chapter 4, snorkel and breathers at 6, "+
  "now chapter "+Math.max(1,b.kitChapter||1)+"<br>"+
  "Seal whisper "+(a.seal?"ON":"OFF")+
  " while placing a wall or gate<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r75='power'>Power whisper "+
  (a.power?"off":"on")+"</button>"+
  "<button data-r75='runLedger'>Read save ledger</button>"+
  "<button data-r75='spikes'>Spike watchdog "+
  (a.spikes?"off":"on")+"</button>"+
  "<button data-r75='relief'>Relief: ease quality</button>"+
  "<button data-r75='sounds'>Co-op clinks "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r75='beacon'>Stadium beacon "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r75='seal'>Seal whisper "+
  (a.seal?"off":"on")+"</button>"+
  "<button data-r75='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r75='copyreport'>Copy round 75 report</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r75]").forEach(
  function(btn){
   var act=btn.getAttribute("data-r75");
   btn.onclick=function(){
    playSample("ui-click1",.35);
    var a=aState();
    if(act==="runLedger"){
     if(window.DF75A)DF75A.runLedger();
     return;
    }
    if(act==="relief"){
     if(window.DF75A)DF75A.applyRelief();
     return;
    }
    if(act==="copyreport"){
     if(window.DF75A)DF75A.copyReport();
     return;
    }
    var next={};
    next[act]=!a[act];
    if(window.DF75A)DF75A.setPrefs(next);
    if(window.DF75B)DF75B.setPrefs(next);
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"75"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);
}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"75");
   if(old)old.remove();
   injectInto(c,pair[1]);
  });
}
function watchPanels(){
 var body=document.getElementById("r42panelBody");
 if(body&&!S._panelObs){
  S._panelObs=new MutationObserver(function(){
   injectInto(body,"panel")});
  S._panelObs.observe(body,{childList:true});
  injectInto(body,"panel");
 }
 var sheet=document.getElementById("sheetBody");
 if(sheet&&!S._sheetObs){
  S._sheetObs=new MutationObserver(function(){
   if(document.getElementById("setQual")||
      document.getElementById("saveCode"))
    injectInto(sheet,"sheet")});
  S._sheetObs.observe(sheet,{childList:true});
 }
}

/* ===== R75 save trailer ===== */
function trailerData(){
 var a=aState();
 return {v:1,power:!!a.power,ledger:!!a.ledger,
  spikes:!!a.spikes,sounds:!!a.sounds,
  beacon:!!a.beacon,seal:!!a.seal,
  kitOn:!!a.kitOn,
  powerShows:a.powerShows||0,
  ledgerChecks:a.ledgerChecks||0,
  reliefs:a.reliefs||0};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF75A)DF75A.setPrefs(data);
 if(window.DF75B)DF75B.setPrefs(data);
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF74&&DF74.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R75~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R75~");
  var core=parts[0].replace(/\s+/g,"");
  var ok=origImport(core);
  if(!ok)return ok;
  if(parts.length>1){
   var tail=parts[1].replace(/\s+/g,"").split("~");
   try{
    if(tail.length<2||checksum(tail[0])!==tail[1])
     throw Error("trailer checksum");
    var data=JSON.parse(decodeURIComponent(
     escape(atob(tail[0]))));
    if(!applyTrailer(data))throw Error("trailer version");
   }catch(e){
    toast("<b>Save repaired.</b><br>Run loaded; the "+
     "Round 75 trailer was corrupt and was skipped.",
     5600);
   }
  }
  refreshSections();
  return ok;
 }
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;
 DF.importSave=wrappedImport;
 S.saveWrapped=true;
}

/* ===== init / proof ===== */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF74&&
      DF74.state().ready&&window.DF75A&&window.DF75B&&
      DF75B.state().ready))
  return;
 S.ready=true;
 if(window.DF75A){DF75A.css();DF75A.startSpikes()}
 watchPanels();
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF75A)DF75A.tick();
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest75/.test(location.search+location.hash))
  setTimeout(proof,3500);
}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{
   var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}
  }catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}
 }
 step("power-whisper",function(){
  var fine=DF75A.powerReadout(60,42,80);
  var over=DF75A.powerReadout(30,42,80);
  var none=DF75A.powerReadout(0,12,80);
  var dry=DF75A.powerReadout(30,12,0);
  var idle=DF75A.powerReadout(0,0,0);
  return !fine.show&&over.show&&
   over.urgency==="warn"&&
   none.urgency==="critical"&&
   dry.urgency==="critical"&&!idle.show?
   over.text+" | "+none.text+
   "; quiet while the grid holds":false;
 });
 step("bike-coop-growth",function(){
  var f1=DF75B.refreshCoop(0,1);
  var f3=DF75B.refreshCoop(45,3);
  var f5=DF75B.refreshCoop(140,5);
  DF75B.refreshCoop();
  return f1.bikes===0&&f3.bikes===5&&
   f5.bikes===8&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   "bikes 0, 5, 8 with scrap; parts wall, canopy, "+
   "lit sign, roof tandem by chapter; parts "+
   f1.parts+" to "+f3.parts+" to "+f5.parts:false;
 });
 step("stadium",function(){
  var b=DF75B.state();
  return b.stadium&&b.stadiumParts>=180?
   b.stadiumParts+" parts south-west horizon, broken "+
   "stand ring, floodlights, scoreboard, beacon":false;
 });
 step("save-ledger",function(){
  var now=Date.now();
  var fresh=DF75A.ledgerReadout([
   {name:"autosave",present:true,day:9,chap:4,
    savedAt:now-3600e3},
   {name:"slot 1",present:true,manual:true,day:9,
    chap:4,savedAt:now-7200e3},
   {name:"slot 2",present:false,manual:true}],
   now,4);
  var stale=DF75A.ledgerReadout([
   {name:"autosave",present:true,day:12,chap:6,
    savedAt:now-3600e3},
   {name:"slot 1",present:true,manual:true,day:3,
    chap:2,savedAt:now-12*864e5},
   {name:"slot 3",present:true,manual:true,day:11,
    chap:6,savedAt:now-864e5}],now,6);
  var none=DF75A.ledgerReadout(null,now,1);
  return fresh.ok&&!fresh.stale.length&&
   stale.stale.length===1&&
   stale.oldestManual==="slot 1"&&!none.ok?
   fresh.lines.join("; ")+" | "+stale.text:false;
 });
 step("frame-spikes",function(){
  var smooth=[],rough=[];
  for(var i=0;i<60;i++){
   smooth.push(16+(i%3));
   rough.push(i%5===0?88:26+(i%7));
  }
  var a=DF75A.spikeReadout(smooth);
  var b=DF75A.spikeReadout(rough);
  var few=DF75A.spikeReadout([16,17,18]);
  return a.ok&&b.ok&&!few.ok&&
   a.p95<b.p95&&b.spikes>=10&&
   a.verdict!==b.verdict?
   a.text+" | "+b.text:false;
 });
 step("truck-kit",function(){
  var t1=DF75B.refreshKit(1);
  var t4=DF75B.refreshKit(4);
  var t6=DF75B.refreshKit(6);
  DF75B.refreshKit();
  var b=DF75B.state();
  return b.kit&&b.kitParts>=40&&
   !t1.sliders&&t4.sliders&&!t4.snorkel&&t6.snorkel&&
   t6.parts>t4.parts&&t4.parts>t1.parts?
   b.kitParts+" parts on the truck; rock sliders "+
   "and side steps at chapter 4, snorkel at 6":false;
 });
 step("seal-whisper",function(){
  var first=DF75B.sealReadout(null,0,"wall");
  var over=DF75B.sealReadout(.6,3,"wall");
  var good=DF75B.sealReadout(2.4,3,"gate");
  var gap=DF75B.sealReadout(6.2,3,"wall");
  var none=DF75B.sealReadout(2,null,"wall");
  return first.band==="first"&&
   over.band==="overlap"&&good.band==="sealed"&&
   gap.band==="gap"&&none===null?
   good.text+" | "+gap.text:false;
 });
 step("export-chain-r75",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R75 chain, "+code.length+
   " chars, audit pass, import ok":false;
 });
 var el=document.createElement("pre");el.id="r75proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 75 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 75\n"+
  JSON.stringify(DF75.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF75={
 auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){
  var a=aState(),b=bState();
  return {ready:S.ready,
   power:a.power,powerText:a.powerText,
   powerShows:a.powerShows,
   ledgerChecks:a.ledgerChecks,
   lastLedgerText:a.lastLedgerText,
   spikeText:a.spikeText,
   spikeSamples:a.spikeSamples,
   reliefs:a.reliefs,
   coop:b.coop,coopParts:b.coopParts,
   coopChapter:b.coopChapter,bikesOn:b.bikesOn,
   stadium:b.stadium,stadiumParts:b.stadiumParts,
   kit:b.kit,kitParts:b.kitParts,
   kitChapter:b.kitChapter,
   saveWrapped:S.saveWrapped,
   errors:S.errors+(a.errors||0)+(b.errors||0),
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 76: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start/HUD: the breach whisper. At dusk or night only,
     when the weakest wall or gate drops under 35% health,
     one slim plate names it, its compass bearing and
     distance from you, and the repair it needs before the
     horde finds it. Quiet while the line holds.
   - Save: storage budget readout. One button weighs every
     Dead Frequency key in local storage against a typical
     5 MB browser budget, names the heaviest slot, and says
     plainly whether there is room to keep autosaving.
   - Laptop: long-task watchdog. A passive PerformanceObserver
     counts main-thread tasks over 50ms while playing and
     reports count, worst and blocked time, so a hitchy
     laptop can be told apart from a slow frame rate.
     Nothing auto-retunes.
   - Upgrades visible: a keeper's distillery west of the
     base grows mash tuns, canopy, lit sign, second still
     and a roof tank by chapter; glass demijohns multiply
     with water on hand, so the still reads from the yard.
   - World: a beached cargo ship on the south horizon,
     container stacks, deck cranes, superstructure and
     funnel; beacon blinks at dusk.
   - Vehicle: cab sun visor and roof marker lights at
     chapter 3; rear ladder, twin jerry racks and an amber
     marker strip at chapter 7.
   - Building: a reserve whisper while placing, shown only
     when the build would leave you unable to raise another
     like it, naming the ingredient that runs dry first.
   - Atmosphere: recorded glass clinks near the distillery
     only. No synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,errors:0,
 breach:true,quota:true,tasks:true,
 sounds:true,beacon:true,reserve:true,kitOn:true,
 breachShows:0,quotaChecks:0,taskResets:0,
 lastQuota:null,wasBreach:false,lastBreachHTML:"",
 taskDurations:[],taskSupported:false,taskSince:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r76")||"null");
 if(p){
  ["breach","quota","tasks","sounds","beacon",
   "reserve","kitOn"].forEach(function(k){
    if(p[k]===false)S[k]=false});
  ["breachShows","quotaChecks","taskResets"].forEach(
   function(k){
    if(typeof p[k]==="number")S[k]=p[k]});
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r76",
  JSON.stringify({breach:S.breach,quota:S.quota,
   tasks:S.tasks,sounds:S.sounds,
   beacon:S.beacon,reserve:S.reserve,kitOn:S.kitOn,
   breachShows:S.breachShows,
   quotaChecks:S.quotaChecks,
   taskResets:S.taskResets}))}
 catch(e){}
}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){
 if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");
}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{
  var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;
  var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});
  return true;
 }catch(e){return false}
}

/* ===== breach whisper: weakest wall or gate at dusk ===== */
function bearingPoint(dx,dz){
 var deg=Math.atan2(dx,-dz)*180/Math.PI;
 deg=((deg%360)+360)%360;
 var pts=["N","NE","E","SE","S","SW","W","NW"];
 return pts[Math.round(deg/45)%8];
}
function breachReadout(list,px,pz,phase){
 if(phase!=="dusk"&&phase!=="night")
  return {show:false,text:""};
 if(!Array.isArray(list))return {show:false,text:""};
 var weak=null;
 list.forEach(function(s){
  if(!s||s.dead)return;
  if(s.type!=="wall"&&s.type!=="gate")return;
  var frac=Number(s.frac);
  if(!isFinite(frac))return;
  if(frac>=.35)return;
  if(!weak||frac<weak.frac)
   weak={type:s.type,frac:frac,x:s.x,z:s.z};
 });
 if(!weak)return {show:false,text:""};
 var dx=weak.x-px,dz=weak.z-pz;
 var dist=Math.round(Math.hypot(dx,dz));
 var pct=Math.max(1,Math.round(weak.frac*100));
 var urgency=weak.frac<.15?"critical":"warn";
 return {show:true,urgency:urgency,type:weak.type,
  frac:weak.frac,pct:pct,dist:dist,
  point:bearingPoint(dx,dz),
  text:"breach risk · "+weak.type+" at "+pct+
   "% health, "+dist+"m "+bearingPoint(dx,dz)+
   ", repair it before the horde finds it"};
}
function liveBreach(){
 try{
  var list=typeof structs!=="undefined"?structs:[];
  var mapped=list.map(function(s){
   return {type:s&&s.type,dead:s&&s.dead,
    frac:s&&s.maxhp>0?s.hp/s.maxhp:NaN,
    x:s&&s.x,z:s&&s.z};
  });
  var px=window.PL?PL.x:4,pz=window.PL?PL.z:-3;
  return breachReadout(mapped,px,pz,
   window.G?G.phase:null);
 }catch(e){return {show:false,text:""}}
}
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r76breach{position:fixed;left:50%;top:486px;"+
 "transform:translateX(-50%);z-index:6;"+
 "pointer-events:none;opacity:0;"+
 "transition:opacity .5s;white-space:nowrap;"+
 "background:rgba(20,22,20,.84);"+
 "border:1px solid rgba(213,139,69,.55);"+
 "border-radius:2px;padding:7px 16px;color:#e2dfd3;"+
 "font:600 13px 'Barlow Condensed',sans-serif;"+
 "letter-spacing:.13em;text-transform:uppercase}"+
 "#r76breach b{color:#d58b45}"+
 "#r76breach.critical{border-color:rgba(188,81,70,.8)}"+
 "#r76breach.critical b{color:#bc5146}"+
 "@media (max-width:760px){#r76breach{top:472px;"+
 "white-space:normal;text-align:center;max-width:92vw}}";
 document.head.appendChild(st);
}
function breachEl(){
 var el=document.getElementById("r76breach");
 if(!el){
  el=document.createElement("div");
  el.id="r76breach";
  el.setAttribute("role","status");
  el.setAttribute("aria-live","polite");
  document.body.appendChild(el);
 }
 return el;
}
function breachTick(){
 var playing=!!(window.G&&G.playing);
 var r=liveBreach();
 var on=S.breach&&playing&&r.show&&
  !G.sheetOpen&&!G.modalOpen;
 if(on&&!S.wasBreach){S.breachShows++;storePrefs()}
 S.wasBreach=!!on;
 var el=breachEl();
 if(!on){el.style.opacity="0";return}
 el.className=r.urgency==="critical"?"critical":"";
 var parts=r.text.split(" · ");
 var html="<b>"+esc(parts[0])+"</b> &middot; "+
  esc(parts.slice(1).join(" · "));
 if(html!==S.lastBreachHTML){
  el.innerHTML=html;S.lastBreachHTML=html;
 }
 el.style.opacity=".94";
}

/* ===== storage budget: weigh every save key ===== */
function quotaReadout(entries,budget){
 if(!Array.isArray(entries))
  return {ok:false,text:"",total:0,heaviest:null};
 budget=Number(budget)>0?Number(budget):5*1024*1024;
 var total=0,heaviest=null;
 entries.forEach(function(e){
  if(!e)return;
  var bytes=Math.max(0,Number(e.bytes)||0);
  total+=bytes;
  if(bytes>0&&(!heaviest||bytes>heaviest.bytes))
   heaviest={name:String(e.name||"key"),bytes:bytes};
 });
 var pct=Math.round(total/budget*1000)/10;
 var verdict=pct<50?"roomy, autosave away":
  pct<80?"watch it, clear an old slot soon":
  "tight, clear an old slot before it bites";
 var kb=function(n){return Math.round(n/102.4)/10};
 return {ok:true,total:total,budget:budget,pct:pct,
  heaviest:heaviest?heaviest.name:null,
  verdict:verdict,
  text:"storage budget · "+kb(total)+" KB of about "+
   kb(budget)+" KB ("+pct+"%)"+
   (heaviest?"; heaviest "+heaviest.name+" at "+
    kb(heaviest.bytes)+" KB":"; nothing stored yet")+
   "; "+verdict};
}
function runQuota(){
 var entries=[];
 try{
  for(var i=0;i<localStorage.length;i++){
   var key=localStorage.key(i);
   if(!key||key.indexOf("deadfrequency.")!==0)
    continue;
   var val=localStorage.getItem(key)||"";
   entries.push({name:key.replace("deadfrequency.",""),
    bytes:(key.length+val.length)*2});
  }
 }catch(e){}
 var r=quotaReadout(entries,5*1024*1024);
 S.lastQuota=r;S.quotaChecks++;storePrefs();
 playSample("paper2",.35);
 if(window.toast)
  toast("<b>Storage budget.</b><br>"+
   esc(r.text.split(" · ").slice(1).join(" · "))+
   ".",6400);
 refreshSections();
 return r;
}

/* ===== long-task watchdog: main-thread hitches ===== */
function taskReadout(durations,supported,spanMs){
 if(!supported)
  return {ok:false,supported:false,
   text:"long-task watch not supported in this browser"};
 var list=Array.isArray(durations)?durations:[];
 var count=list.length;
 var worst=0,blocked=0;
 list.forEach(function(d){
  var n=Math.max(0,Number(d)||0);
  if(n>worst)worst=n;
  blocked+=n;
 });
 var mins=spanMs>0?spanMs/60000:0;
 var perMin=mins>=.5?
  Math.round(count/mins*10)/10:null;
 var verdict=count===0?"no hitches over 50ms yet":
  worst<120&&count<10?"minor hitches, laptop coping":
  worst<250?"noticeable hitches, relief may help":
  "heavy hitches, drop a quality step";
 return {ok:true,supported:true,count:count,
  worst:Math.round(worst),blocked:Math.round(blocked),
  perMin:perMin,verdict:verdict,
  text:"long tasks · "+count+" over 50ms"+
   (perMin!=null?" ("+perMin+"/min)":"")+
   ", worst "+Math.round(worst)+"ms, "+
   Math.round(blocked)+"ms blocked · "+verdict};
}
function startTasks(){
 if(!S.tasks||S.taskSupported)return;
 try{
  if(typeof PerformanceObserver==="undefined")
   return;
  var obs=new PerformanceObserver(function(list){
   if(!(window.G&&G.playing))return;
   list.getEntries().forEach(function(en){
    if(en.duration>50){
     S.taskDurations.push(en.duration);
     if(S.taskDurations.length>200)
      S.taskDurations.shift();
    }
   });
  });
  obs.observe({entryTypes:["longtask"]});
  S.taskSupported=true;
  S.taskSince=Date.now();
 }catch(e){S.taskSupported=false}
}
function resetTasks(){
 S.taskDurations=[];
 S.taskSince=Date.now();
 S.taskResets++;storePrefs();
 playSample("ui-switch7",.35);
 if(window.toast)
  toast("<b>Long-task watch reset.</b><br>"+
   "Give it a minute of play, then read the panel.",
   4200);
 refreshSections();
 return taskReadout(S.taskDurations,S.taskSupported,0);
}

function copyReport(){
 var a=window.DF76A?DF76A.state():{};
 var b=window.DF76B?DF76B.state():{};
 var text="Dead Frequency round 76 report\n"+
  "Breach whisper: "+(a.breachText||"quiet")+
  " ("+(a.breachShows||0)+" shows)\n"+
  "Storage budget: "+(a.lastQuotaText||"not run yet")+
  " ("+(a.quotaChecks||0)+" checks)\n"+
  "Long tasks: "+(a.taskText||"no samples")+
  ", resets "+(a.taskResets||0)+"\n"+
  "Distillery chapter "+
  Math.max(1,b.stillChapter||1)+"/7, "+
  Math.max(0,b.jugsOn||0)+
  "/8 demijohns out (water)\n"+
  "Cargo ship parts: "+(b.shipParts||0)+"\n"+
  "Truck kit parts: "+(b.kitParts||0)+
  ", visor and markers at chapter 3, ladder and "+
  "jerry racks at 7\n"+
  "Reserve whisper while placing, only when a build "+
  "would strand the next one\n"+
  "Local, unpushed. No push.";
 function done(ok){
  if(window.toast)
   toast(ok?"<b>Round 76 report copied.</b>":
    "<b>Copy failed.</b> Clipboard was refused.",3800);
 }
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);
}
function refreshSections(){
 try{if(window.DF76&&DF76.refreshSections)
  DF76.refreshSections()}catch(e){}
}
window.DF76A={breachReadout:breachReadout,
 liveBreach:liveBreach,
 quotaReadout:quotaReadout,runQuota:runQuota,
 taskReadout:taskReadout,resetTasks:resetTasks,
 copyReport:copyReport,css:css,
 startTasks:startTasks,
 tick:function(){breachTick()},
 setPrefs:function(p){
  if(!p)return;
  ["breach","quota","tasks","sounds","beacon",
   "reserve","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["breachShows","quotaChecks","taskResets"].forEach(
   function(k){
   if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  storePrefs();
  if(S.tasks)startTasks();
 },
 state:function(){
  var breach=liveBreach();
  var span=S.taskSince?Date.now()-S.taskSince:0;
  return {breach:S.breach,quota:S.quota,
   tasks:S.tasks,sounds:S.sounds,
   beacon:S.beacon,reserve:S.reserve,kitOn:S.kitOn,
   breachText:breach.show?breach.text:"quiet",
   breachShows:S.breachShows,
   quotaChecks:S.quotaChecks,
   lastQuotaText:S.lastQuota?S.lastQuota.text:null,
   taskText:taskReadout(S.taskDurations,
    S.taskSupported,span).text,
   taskCount:S.taskDurations.length,
   taskSupported:S.taskSupported,
   taskResets:S.taskResets,
   errors:S.errors};
 }};
})();
;
/* Round 76 continued: distillery, cargo ship, truck kit,
   reserve whisper. Own helpers, publishes DF76B; final
   block wires panel, save trailer and proof. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 reserve:true,kitOn:true,
 still:null,stillParts:0,stillStages:{},
 stillChapter:-1,jugs:[],jugsOn:-1,
 signMat:null,flag:null,smoke:[],smokeMats:[],
 ship:null,shipParts:0,shipLampMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 lastReserveHTML:"",lastSoundAt:0,frame:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r76")||"null");
 if(p)["sounds","beacon","reserve","kitOn"].forEach(
  function(k){if(p[k]===false)S[k]=false});
}catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){
 if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");
}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{
  var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;
  var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});
  return true;
 }catch(e){return false}
}
function chapterNow(){
 var ch=window.G&&G.quests?Number(G.quests.chapter):1;
 return clamp(Math.round(ch)||1,1,7);
}
function extrasOff(){
 try{return !!(window.DF54&&DF54.state().extrasOff)}
 catch(e){return false}
}
function waterNow(){
 return window.G&&G.res?
  Math.max(0,Number(G.res.water)||0):0;
}
function resNow(k){
 var r=window.G&&G.res?G.res:null;
 if(!r){try{r=typeof RS!=="undefined"?RS:null}
  catch(e){}}
 return r?Math.max(0,Number(r[k])||0):0;
}
function isDark(){
 return !!(window.G&&(G.phase==="dusk"||
  G.phase==="night"));
}
function reducedMotion(){
 try{return window.matchMedia(
  "(prefers-reduced-motion: reduce)").matches}
 catch(e){return false}
}
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null){m.alpha=alpha;
  m.backFaceCulling=false}
 return m;
}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r76bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r76cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;
}
function tor(parent,x,y,z,d,thick,m){
 var t=BABYLON.MeshBuilder.CreateTorus("r76tor",
  {diameter:d,thickness:thick,tessellation:20},scene);
 t.position.set(x,y,z);t.material=m;
 if(parent)t.parent=parent;t.isPickable=false;return t;
}
function segment(parent,a,b,thick,m){
 var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
 var len=Math.hypot(dx,dy,dz);
 var seg=bx(parent,(a[0]+b[0])/2,(a[1]+b[1])/2,
  (a[2]+b[2])/2,thick,thick,len,m,
  Math.atan2(dx,dz),0);
 seg.rotation.x=-Math.asin(clamp(dy/len,-1,1));
 return seg;
}
function finish(g){
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.computeWorldMatrix(true);
   m.refreshBoundingInfo()}catch(e){}
 });
}
function countVisible(g){
 return g.getChildMeshes().filter(function(m){
  return m.isEnabled()}).length;
}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;
}

/* ===== distillery: grows by chapter, jugs track water ===== */
function jugsFor(water){
 var n=Number(water)||0;
 return n>=120?8:n>=85?7:n>=60?6:n>=40?5:
  n>=25?4:n>=14?3:n>=6?2:n>=1?1:0;
}
function barrel(parent,x,z,woodM,ironM,scale){
 var n=stageNode(parent,"r76barrel");
 n.position.set(x,0,z);
 var s=scale||1;
 cy(n,0,.55*s,0,.92*s,1.1*s,woodM,14);
 [.18,.55,.92].forEach(function(y){
  var hoop=tor(n,0,y*s,0,.94*s,.045*s,ironM);
  hoop.rotation.x=Math.PI/2;
 });
 cy(n,0,1.12*s,0,.8*s,.06*s,woodM,14);
 return n;
}
function potStill(parent,x,z,ry,copperM,darkCopperM,
    brickM,ironM,scale){
 var n=stageNode(parent,"r76still");
 n.position.set(x,0,z);n.rotation.y=ry;
 var s=scale||1;
 /* brick firebox with a dark mouth */
 bx(n,0,.45*s,0,1.9*s,.9*s,1.9*s,brickM);
 bx(n,0,.42*s,.97*s,.8*s,.55*s,.06*s,ironM);
 bx(n,0,.95*s,0,2.05*s,.14*s,2.05*s,brickM);
 /* copper pot, onion head, swan neck */
 cy(n,0,1.55*s,0,1.55*s,1.1*s,copperM,18,.95*s);
 cy(n,0,2.35*s,0,.95*s,.55*s,copperM,16,.34*s);
 segment(n,[0,2.6*s,0],[.75*s,3.05*s,0],.13*s,
  darkCopperM);
 segment(n,[.75*s,3.05*s,0],[1.85*s,2.55*s,0],.11*s,
  darkCopperM);
 /* condenser barrel with coil rings */
 cy(n,2.15*s,1.05*s,0,1.05*s,2.1*s,darkCopperM,16);
 for(var ci=0;ci<4;ci++){
  var coil=tor(n,2.15*s,.45*s+ci*.42*s,0,
   1.12*s,.05*s,copperM);
  coil.rotation.x=Math.PI/2;
 }
 segment(n,[1.85*s,2.55*s,0],[2.15*s,2.2*s,0],.09*s,
  copperM);
 segment(n,[2.15*s,.32*s,0],[2.75*s,.18*s,0],.06*s,
  copperM);
 /* rivet bands on the pot */
 [.15,.55,.95].forEach(function(y){
  var band=tor(n,0,(1.05+y)*s,0,
   (1.58-y*.55)*s,.04*s,darkCopperM);
  band.rotation.x=Math.PI/2;
 });
 return n;
}
function demijohn(parent,x,z,glassM,corkM,crateM){
 var n=stageNode(parent,"r76jug");
 n.position.set(x,0,z);
 bx(n,0,.16,0,.72,.32,.72,crateM);
 bx(n,0,.34,0,.78,.06,.78,crateM);
 cy(n,0,.68,0,.58,.62,glassM,14,.3);
 cy(n,0,1.08,0,.2,.22,glassM,10);
 cy(n,0,1.24,0,.16,.12,corkM,8);
 segment(n,[-.3,.95,0],[-.34,.62,0],.035,crateM);
 segment(n,[.3,.95,0],[.34,.62,0],.035,crateM);
 return n;
}
function buildStill(){
 if(S.still||!window.scene)return;
 var g=new BABYLON.TransformNode("r76still",scene);
 var wood=mat("r76d_wood","#7a5c3a"),
  darkWood=mat("r76d_dwood","#54402a"),
  steel=mat("r76d_steel","#454e4a"),
  iron=mat("r76d_iron","#2e3436"),
  olive=mat("r76d_olive","#596348"),
  copper=mat("r76d_copper","#a86a42"),
  darkCopper=mat("r76d_dcopper","#7d4f30"),
  brick=mat("r76d_brick","#7c4a3a"),
  cream=mat("r76d_cream","#ddd6c2"),
  amber=mat("r76d_amber","#d58b45"),
  teal=mat("r76d_teal","#3f6b62"),
  glass=mat("r76d_glass","#5d7a68"),
  cork=mat("r76d_cork","#b08d5a"),
  canvas=mat("r76d_canvas","#8a7f63");
 bx(g,0,.07,0,15,.14,9.5,
  mat("r76d_gravel","#6e6a5e"));
 /* chapter 1: pot still, barrels, wood pile, demijohns */
 potStill(g,-3.4,-1.4,.25,copper,darkCopper,
  brick,iron,1);
 barrel(g,1.6,-3.2,wood,iron,1);
 barrel(g,2.8,-3.4,wood,iron,.9);
 barrel(g,2.2,-2.1,darkWood,iron,.85);
 for(var li=0;li<7;li++){
  var log=cy(g,5.6,.22+Math.floor(li/4)*.4,
   -3.4+(li%4)*.42,.34,2.2,darkWood,9);
  log.rotation.z=Math.PI/2;
 }
 bx(g,5.6,.95,-2.75,2.4,.1,1.9,wood);
 S.jugs=[];
 var spots=[[-6.2,2.9],[-4.4,3.1],[-2.6,2.9],
  [-.8,3.1],[1,2.9],[2.8,3.1],[4.6,2.9],[6.3,3.1]];
 spots.forEach(function(p){
  S.jugs.push(demijohn(g,p[0],p[1],glass,cork,
   darkWood));
 });
 [[-6.6,-3.6,.2],[6.7,.6,-.15]].forEach(
  function(p){
   bx(g,p[0],.5,p[1],1.25,1,1.05,olive,p[2]);
   bx(g,p[0],1.06,p[1],1.35,.12,1.15,darkWood,p[2]);
  });
 /* chapter 2: mash tuns, grain sacks, ladder */
 var st2=stageNode(g,"r76still_ch2");
 [[-1.2,-3.5],[.6,-3.6]].forEach(function(p){
  cy(st2,p[0],.85,p[1],1.7,1.7,wood,16);
  [.3,.9,1.5].forEach(function(y){
   var hoop=tor(st2,p[0],y,p[1],1.74,.05,iron);
   hoop.rotation.x=Math.PI/2;
  });
  cy(st2,p[0],1.74,p[1],1.5,.08,darkWood,16);
 });
 for(var si=0;si<5;si++){
  bx(st2,4.2+(si%3)*.95,.42,-.6+
   Math.floor(si/3)*.95,.85,.84,.85,
   si%2?canvas:olive,si*.22);
  bx(st2,4.2+(si%3)*.95,.9,-.6+
   Math.floor(si/3)*.95,.5,.14,.5,darkWood,si*.22);
 }
 segment(st2,[-.2,.1,-2.4],[-.2,2.5,-3.3],.07,
  darkWood);
 segment(st2,[.55,.1,-2.4],[.55,2.5,-3.3],.07,
  darkWood);
 for(var ri=0;ri<5;ri++)
  segment(st2,[-.2,.5+ri*.45,-2.56-ri*.17],
   [.55,.5+ri*.45,-2.56-ri*.17],.05,wood);
 S.stillStages[2]=st2;
 /* chapter 3: canopy, bench, banner, bottle shelf */
 var st3=stageNode(g,"r76still_ch3");
 [[-6.8,-4.1],[6.8,-4.1],[-6.8,4.1],[6.8,4.1],
  [0,-4.1],[0,4.1]].forEach(function(p){
   bx(st3,p[0],1.9,p[1],.18,3.8,.18,darkWood)});
 var canopy=bx(st3,0,3.95,0,14.6,.12,9.2,olive);
 canopy.rotation.x=.05;
 for(var rb=0;rb<10;rb++)
  bx(st3,-6.5+rb*1.45,4.06,0,.12,.09,9.2,iron);
 bx(st3,-4.8,.95,.8,3.4,.13,1.15,wood);
 [[-6.3,.35],[-3.3,.35],[-6.3,1.25],[-3.3,1.25]]
  .forEach(function(p){
   bx(st3,p[0],.45,p[1],.14,.9,.14,darkWood)});
 for(var bi=0;bi<8;bi++){
  cy(st3,-6.1+bi*.38,1.22,.65,.17,.42,
   bi%2?glass:teal,8,.07);
 }
 bx(st3,0,3.25,4.55,5.6,.95,.07,cream);
 bx(st3,0,3.25,4.62,2.8,.5,.04,copper);
 bx(st3,0,3.25,4.66,1.2,.26,.03,amber);
 S.stillStages[3]=st3;
 /* chapter 4: lit sign, lamp post, second still */
 var st4=stageNode(g,"r76still_ch4");
 bx(st4,7.4,2.2,4.4,.16,4.4,.16,darkWood);
 S.signMat=mat("r76d_sign","#f2d49a","#000000");
 bx(st4,7.4,4.15,4.4,2.5,1,.1,S.signMat);
 bx(st4,7.4,4.15,4.48,1.7,.55,.04,copper);
 bx(st4,7.4,4.72,4.4,2.7,.12,.2,iron);
 cy(st4,-7.3,1.8,4.5,.15,3.6,iron,10);
 segment(st4,[-7.3,3.5,4.5],[-6.6,3.5,4.5],.06,iron);
 bx(st4,-6.55,3.2,4.5,.34,.46,.34,S.signMat);
 potStill(st4,3.9,.9,-.4,copper,darkCopper,
  brick,iron,.72);
 segment(st4,[1.2,2.6,-1.2],[3.4,2.2,.4],.06,
  darkCopper);
 S.stillStages[4]=st4;
 /* chapter 5: roof tank, chimney smoke, flag */
 var st5=stageNode(g,"r76still_ch5");
 [[-5.9,-3.9],[-3.9,-3.9],[-5.9,-1.9],[-3.9,-1.9]]
  .forEach(function(p){
   bx(st5,p[0],2.4,p[1],.16,4.8,.16,steel)});
 cy(st5,-4.9,5.5,-2.9,2.3,1.5,steel,16);
 cy(st5,-4.9,6.45,-2.9,2.3,.45,iron,16,.5);
 segment(st5,[-4.9,4.8,-2.9],[-3.6,3.1,-1.6],.07,
  darkCopper);
 cy(st5,-5.6,3.4,-.4,.42,3.4,brick,10);
 bx(st5,-5.6,5.2,-.4,.62,.22,.62,iron);
 S.smoke=[];S.smokeMats=[];
 for(var pi=0;pi<5;pi++){
  var sm=mat("r76d_smoke"+pi,"#9aa0a0",null,.22);
  var puff=bx(st5,-5.6,5.7+pi*.8,-.4,
   .55+pi*.16,.5,.55+pi*.16,sm,pi*.6);
  S.smoke.push(puff);S.smokeMats.push(sm);
 }
 bx(st5,6.9,3,3.9,.14,6,.14,darkWood);
 S.flag=stageNode(st5,"r76flag");
 S.flag.position.set(6.9,5.6,3.9);
 bx(S.flag,.85,0,0,1.7,.85,.05,copper);
 bx(S.flag,.85,0,.04,.8,.4,.03,cream);
 S.stillStages[5]=st5;
 g.position.set(-42,0,6);
 g.rotation.y=.5;
 finish(g);
 S.still=g;
 refreshStill();
}
function refreshStill(forceWater,forceChapter){
 if(!S.still)return {parts:0,jugs:0};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 var water=forceWater!=null?forceWater:waterNow();
 [2,3,4,5].forEach(function(n){
  if(S.stillStages[n])
   S.stillStages[n].setEnabled(chapter>=n);
 });
 var jugs=jugsFor(water);
 S.jugs.forEach(function(t,i){
  t.setEnabled(i<jugs)});
 S.stillChapter=chapter;S.jugsOn=jugs;
 S.stillParts=countVisible(S.still);
 return {parts:S.stillParts,jugs:jugs,
  chapter:chapter};
}
function stillTick(now){
 if(S.signMat)
  S.signMat.emissiveColor=
   (isDark()&&!extrasOff()&&S.stillChapter>=4)?
   new BABYLON.Color3(.95,.66,.3):
   new BABYLON.Color3(0,0,0);
 if(S.shipLampMat){
  var blink=isDark()&&!extrasOff()&&S.beacon&&
   (Math.floor(now/2300)%2===0);
  S.shipLampMat.emissiveColor=blink?
   new BABYLON.Color3(.9,.35,.25):
   new BABYLON.Color3(0,0,0);
 }
 if(reducedMotion()||extrasOff())return;
 if(S.flag&&S.stillChapter>=5)
  S.flag.rotation.y=Math.sin(now*.0012)*.16;
 if(S.stillChapter>=5)
  S.smoke.forEach(function(puff,i){
   var t=((now*.00012)+i/5)%1;
   puff.position.y=5.7+t*3.6;
   puff.position.x=-5.6+t*1.4;
   var sc=.7+t*1.1;
   puff.scaling.set(sc,1,sc);
   if(S.smokeMats[i])
    S.smokeMats[i].alpha=.24*(1-t);
  });
}
function stillSoundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)
  return;
 var d=Math.hypot(PL.x+42,PL.z-6);
 var now=Date.now();
 if(d<16&&now-S.lastSoundAt>17000){
  S.lastSoundAt=now;
  playSample("glass1",clamp(.3-d*.014,.05,.3));
 }
}

/* ===== beached cargo ship: south horizon ===== */
function deckCrane(g,x,steel,iron,rust){
 var c=stageNode(g,"r76crane");
 c.position.set(x,9.5,0);
 cy(c,0,7,0,1.6,14,steel,12);
 bx(c,0,14.4,0,2.6,1.6,2.6,iron);
 segment(c,[0,15,0],[11,19.5,0],.5,steel);
 segment(c,[0,15,0],[-7,18.5,0],.45,steel);
 segment(c,[0,17.5,0],[11,19.5,0],.09,iron);
 segment(c,[10.4,19.3,0],[10.4,10.5,0],.07,iron);
 bx(c,10.4,9.8,0,1.1,1.3,1.1,rust);
 segment(c,[-6.6,18.4,0],[-6.6,12,0],.07,iron);
 bx(c,-6.6,11.4,0,.9,1.1,.9,iron);
 for(var bi=0;bi<5;bi++)
  bx(c,0,2.5+bi*2.6,0,1.95,.4,1.95,iron);
 return c;
}
function buildShip(){
 if(S.ship||!window.scene)return;
 var g=new BABYLON.TransformNode("r76ship",scene);
 var hull=mat("r76s_hull","#5c4a3d"),
  hullDark=mat("r76s_hdark","#42362d"),
  rust=mat("r76s_rust","#8a5638"),
  steel=mat("r76s_steel","#4c5852"),
  iron=mat("r76s_iron","#2e3436"),
  cream=mat("r76s_cream","#cfc9b8"),
  olive=mat("r76s_olive","#596348"),
  teal=mat("r76s_teal","#3f6b62"),
  red=mat("r76s_red","#94452e"),
  amber=mat("r76s_amber","#b07a3e"),
  slate=mat("r76s_slate","#5a625f"),
  sand=mat("r76s_sand","#7d7460");
 bx(g,0,.5,0,104,1,34,sand);
 /* hull: main run, raked bow, stern, waterline band */
 bx(g,-4,5,0,72,9,15,hull);
 bx(g,-4,1.6,0,72,2.4,15.4,hullDark);
 bx(g,-4,9.2,0,72,1,15.6,rust);
 var bow=bx(g,38,5.4,0,16,8.2,12.5,hull,.0);
 bow.rotation.y=.0;bow.rotation.z=.06;
 var bowTip=bx(g,47,6.2,0,9,6.4,7.5,hullDark);
 bowTip.rotation.z=.16;
 bx(g,-42,5.6,0,8,10.2,14,hull);
 bx(g,-4,9.9,0,70,.5,13.6,steel);
 for(var ri=0;ri<15;ri++){
  bx(g,-36+ri*4.8,5,7.62,.7,8.4,.25,hullDark);
  bx(g,-36+ri*4.8,5,-7.62,.7,8.4,.25,hullDark);
 }
 for(var pi=0;pi<12;pi++){
  bx(g,-34+pi*5.6,7.4,7.66,.85,.85,.14,iron);
  bx(g,-34+pi*5.6,7.4,-7.66,.85,.85,.14,iron);
 }
 bx(g,44,10.6,0,7,.5,9,steel);
 segment(g,[46,10.8,3],[52,1.5,9],.14,iron);
 segment(g,[46,10.8,-3],[52,1.5,-9],.14,iron);
 bx(g,52.5,1.2,9.5,2.2,1.6,1.4,rust,.5);
 bx(g,52.5,1.2,-9.5,2.2,1.6,1.4,rust,-.5);
 /* container stacks, one row toppled */
 var boxMats=[olive,teal,red,amber,slate,rust];
 for(var lvl=0;lvl<3;lvl++)
  for(var ci=0;ci<7;ci++)
   for(var row=0;row<2;row++){
    if(lvl===2&&(ci===2||ci===5))continue;
    var cm=boxMats[(ci+lvl*2+row)%6];
    bx(g,-26+ci*7.4,11.6+lvl*2.7,-3.4+row*6.8,
     6.8,2.6,3.1,cm);
    bx(g,-26+ci*7.4,11.6+lvl*2.7,
     -3.4+row*6.8+(row?1.62:-1.62),
     6.2,2.1,.12,iron);
   }
 var toppled=bx(g,8,2.2,13.5,6.8,2.6,3.1,teal,.4);
 toppled.rotation.z=.22;
 bx(g,-2,1.8,14.5,6.8,2.6,3.1,red,-.25);
 bx(g,18,1.8,-13.8,6.8,2.6,3.1,amber,.3);
 /* superstructure, funnel, lifeboat */
 bx(g,-36,15.5,0,10,11,12,cream);
 for(var wi=0;wi<4;wi++)
  bx(g,-30.9,12.6+wi*2.3,0,.25,1.15,9.5,iron);
 for(var wj=0;wj<5;wj++)
  bx(g,-36,19.8,-4.8+wj*2.4,7.5,1.3,.25,iron);
 bx(g,-36,21.6,0,11,.7,13,steel);
 cy(g,-39,24.5,0,3.6,5.4,rust,14);
 cy(g,-39,27.4,0,3.8,.7,iron,14);
 bx(g,-33,23.8,0,.5,3.6,.5,steel);
 segment(g,[-33,25.4,0],[-29,26.6,0],.12,steel);
 var boat=bx(g,-36,13.4,7.6,5.4,1.5,2,amber);
 boat.rotation.z=.08;
 segment(g,[-38.4,17,6.4],[-38.4,14.4,7.4],.1,iron);
 segment(g,[-33.6,17,6.4],[-33.6,14.4,7.4],.1,iron);
 /* cranes, broken fore mast, beacon */
 deckCrane(g,-14,steel,iron,rust);
 deckCrane(g,16,steel,iron,rust);
 cy(g,34,15,0,.7,11,steel,10);
 segment(g,[34,20.2,0],[39,14.5,2.5],.16,iron);
 segment(g,[34,19,0],[28,10.4,-4],.07,iron);
 cy(g,-33,27.8,0,.16,1.8,iron,8);
 S.shipLampMat=mat("r76s_beacon","#e8a08a","#000000");
 bx(g,-33,28.9,0,.55,.7,.55,S.shipLampMat);
 bx(g,-33,29.35,0,.7,.14,.7,iron);
 /* spill of crates and drums on the sand */
 for(var di=0;di<10;di++)
  bx(g,-30+di*6.5,1.1,15.5+(di%3)*2.2,
   2.2,1.6,1.7,boxMats[di%6],di*.55);
 for(var ui=0;ui<8;ui++)
  cy(g,-24+ui*7,1.05,-15.5-(ui%2)*2.4,
   1.25,1.9,ui%2?rust:olive,12);
 g.position.set(18,0,164);
 g.rotation.y=-.35;
 g.rotation.z=.025;
 finish(g);
 S.ship=g;
 S.shipParts=g.getChildMeshes().length;
}

/* ===== truck visor, markers, ladder, jerry racks ===== */
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r76kit",scene);
 g.parent=truck;
 var steel=mat("r76t_steel","#454e4a"),
  iron=mat("r76t_iron","#2e3436"),
  olive=mat("r76t_olive","#596348"),
  amber=mat("r76t_amber","#d58b45"),
  cream=mat("r76t_cream","#ddd6c2");
 /* chapter 3: sun visor and roof marker lights */
 var st3=stageNode(g,"r76kit_ch3");
 var visor=bx(st3,0,2.14,1.72,1.95,.07,.62,olive);
 visor.rotation.x=.32;
 [-.8,0,.8].forEach(function(x){
  segment(st3,[x,2.02,1.42],[x,2.18,1.86],.045,
   iron);
 });
 bx(st3,0,2.3,1.3,1.7,.09,.16,iron);
 for(var mi=0;mi<5;mi++)
  bx(st3,-.64+mi*.32,2.34,1.4,.17,.1,.06,amber);
 [-1,1].forEach(function(side){
  bx(st3,side*1.0,1.62,1.98,.07,.3,.12,amber);
  segment(st3,[side*.92,1.95,1.5],
   [side*1.0,1.78,1.95],.04,iron);
 });
 S.kitStages[3]=st3;
 /* chapter 7: rear ladder, jerry racks, marker strip */
 var st7=stageNode(g,"r76kit_ch7");
 [.32,.78].forEach(function(x){
  segment(st7,[x,.45,-2.66],[x,2.15,-2.66],.055,
   steel);
 });
 for(var ri=0;ri<5;ri++)
  segment(st7,[.32,.66+ri*.36,-2.66],
   [.78,.66+ri*.36,-2.66],.045,iron);
 segment(st7,[.32,2.15,-2.66],[.32,2.28,-2.3],.05,
  steel);
 segment(st7,[.78,2.15,-2.66],[.78,2.28,-2.3],.05,
  steel);
 [-1,1].forEach(function(side){
  var cx=side*.82;
  bx(st7,cx,1.05,-2.62,.52,.78,.2,olive);
  bx(st7,cx,1.05,-2.74,.4,.6,.04,iron);
  segment(st7,[cx-.16,1.44,-2.62],
   [cx+.16,1.44,-2.62],.05,iron);
  bx(st7,cx+.16,1.32,-2.66,.12,.14,.1,amber);
  segment(st7,[cx,.62,-2.62],[cx,.5,-2.35],.05,
   steel);
  segment(st7,[cx,1.48,-2.62],[cx,1.6,-2.35],.05,
   steel);
 });
 bx(st7,0,.58,-2.72,1.9,.13,.06,iron);
 for(var ai=0;ai<6;ai++)
  bx(st7,-.78+ai*.31,.58,-2.76,.18,.08,.04,amber);
 bx(st7,-.55,1.72,-2.7,.62,.3,.05,cream);
 bx(st7,-.55,1.72,-2.74,.4,.15,.03,amber);
 S.kitStages[7]=st7;
 finish(g);
 S.kit=g;
 S.kitParts=g.getChildMeshes().length;
 refreshKit();
}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,visor:false,ladder:false};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 if(S.kitStages[3])
  S.kitStages[3].setEnabled(chapter>=3);
 if(S.kitStages[7])
  S.kitStages[7].setEnabled(chapter>=7);
 S.kit.setEnabled(S.kitOn);
 S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  visor:chapter>=3,ladder:chapter>=7,
  chapter:chapter};
}

/* ===== reserve whisper while placing ===== */
function reserveReadout(cost,stock){
 if(!cost||!Object.keys(cost).length)return null;
 var tight=null,short=null;
 Object.keys(cost).forEach(function(k){
  var need=Math.max(0,Number(cost[k])||0);
  if(need<=0)return;
  var have=Math.max(0,Number(stock&&stock[k])||0);
  var left=have-need;
  var more=Math.floor(left/need);
  if(left<0){
   if(!short)short={res:k,need:need,have:have};
  }else if(more<1){
   if(!tight||left<tight.left)
    tight={res:k,need:need,have:have,left:left};
  }
 });
 if(short)return {band:"short",res:short.res,
  text:"reserve · short on "+short.res+", "+
   short.have+" of "+short.need+" needed"};
 if(tight)return {band:"tight",res:tight.res,
  left:tight.left,
  text:"reserve · placing leaves "+tight.left+" "+
   tight.res+", not enough for another like it"};
 return {band:"comfortable",
  text:"reserve · stock covers another like it"};
}
function reserveEl(){
 var el=document.getElementById("r76reserve");
 if(!el){
  el=document.createElement("div");
  el.id="r76reserve";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "bottom:calc(564px + max(env(safe-area-inset-bottom,0px),"+
   "var(--bottom-padding,0px)));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(213,139,69,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);
 }
 return el;
}
function reserveTick(){
 var el=reserveEl();
 var ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}
 catch(e){}
 var on=S.reserve&&ghost&&ghost.type&&
  window.G&&G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var def=null;
 try{
  var defs=typeof BUILD!=="undefined"?BUILD:[];
  defs.forEach(function(d){
   if(d&&(d.id===ghost.type||d.type===ghost.type))
    def=d});
 }catch(e){}
 if(!def||!def.cost){el.style.opacity="0";return}
 var stock={};
 Object.keys(def.cost).forEach(function(k){
  stock[k]=resNow(k)});
 var r=reserveReadout(def.cost,stock);
 if(!r||r.band==="comfortable"){
  el.style.opacity="0";return;
 }
 var html="<b style='color:"+
  (r.band==="short"?"#bc5146":"#d58b45")+
  "'>Reserve</b> &middot; "+
  esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastReserveHTML){
  el.innerHTML=html;S.lastReserveHTML=html;
 }
 el.style.opacity=".94";
}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{
  stillTick(now||performance.now());
  if(S.frame%3===0)reserveTick();
 }catch(e){S.errors++}
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF75&&
      DF75.state().ready))
  return;
 S.ready=true;
 buildStill();buildShip();buildKit();
 requestAnimationFrame(animate);
 setInterval(function(){
  try{
   if(!S.still)buildStill();
   if(!S.ship)buildShip();
   if(!S.kit)buildKit();
   refreshStill();refreshKit();
   stillSoundTick();
  }catch(e){S.errors++}
 },700);
}
window.DF76B={
 refreshStill:refreshStill,jugsFor:jugsFor,
 refreshKit:refreshKit,
 reserveReadout:reserveReadout,
 setPrefs:function(p){
  if(!p)return;
  ["sounds","beacon","reserve","kitOn"].forEach(
   function(k){
    if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();
 },
 state:function(){
  return {ready:S.ready,
   still:!!S.still,stillParts:S.stillParts,
   stillChapter:S.stillChapter,jugsOn:S.jugsOn,
   ship:!!S.ship,shipParts:S.shipParts,
   kit:!!S.kit,kitParts:S.kitParts,
   kitChapter:S.kitChapter,errors:S.errors};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
