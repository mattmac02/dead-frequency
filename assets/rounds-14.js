/* Dead Frequency round layers chunk 14/15 (extracted R109, deferred; order preserved). */
/* Round 100 wiring: panel section, R100 save trailer, proof. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 saveWrapped:false,tick:0};
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function checksum(str){var h=5381;
 for(var i=0;i<str.length;i++)
  h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);}
function esc(s){if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;}catch(e){return false}}
function aState(){try{return window.DF100A?DF100A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF100B?DF100B.state():{}}
 catch(e){return {}}}
var EXPECTED=["~R40~","~R42~","~R45~","~R48~","~R50~",
 "~R51~","~R52~","~R53~","~R54~","~R55~","~R56~",
 "~R57~","~R58~","~R59~","~R60~","~R61~","~R62~",
 "~R63~","~R64~","~R65~","~R66~","~R67~","~R68~",
 "~R69~","~R70~","~R71~","~R72~","~R73~","~R74~",
 "~R75~","~R76~","~R77~","~R78~","~R79~","~R80~",
 "~R81~","~R82~","~R83~","~R84~","~R85~","~R86~",
 "~R87~","~R88~","~R89~","~R90~","~R91~","~R92~",
 "~R93~","~R94~","~R95~","~R96~","~R97~","~R98~",
 "~R99~","~R100~"];
function auditSaveChain(code){
 code=String(code||"");
 var missing=[],duplicated=[],positions=[];
 EXPECTED.forEach(function(marker){
  var first=code.indexOf(marker);
  var count=code.split(marker).length-1;
  if(first<0)missing.push(marker);
  if(count>1)duplicated.push(marker);
  positions.push(first);});
 var ordered=true,last=-1;
 positions.forEach(function(pos){
  if(pos>=0){if(pos<last)ordered=false;last=pos;}});
 var finalOk=false,tail=code.split("~R100~");
 if(tail.length>1){
  var parts=tail[tail.length-1]
   .replace(/\s+/g,"").split("~");
  finalOk=parts.length>=2&&checksum(parts[0])===parts[1];}
 var ok=code.length>0&&!missing.length&&
  !duplicated.length&&ordered&&finalOk;
 var problems=[];
 if(missing.length)problems.push("missing "+missing.join(" "));
 if(duplicated.length)
  problems.push("duplicated "+duplicated.join(" "));
 if(!ordered)problems.push("markers out of order");
 if(!finalOk)problems.push("final checksum invalid");
 return {ok:ok,length:code.length,
  markers:EXPECTED.length-missing.length,
  expected:EXPECTED.length,missing:missing,
  duplicated:duplicated,ordered:ordered,finalOk:finalOk,
  text:ok?"chain complete, "+EXPECTED.length+
   " trailers in order, final checksum valid":
   problems.join("; ")||"empty code"};}
function sectionHTML(idPrefix){
 var a=aState(),b=bState(),auditText="not ready";
 try{if(!S.saveWrapped)wrapSave();}catch(e){}
 try{if(window.DF&&DF.exportSave)
  auditText=auditSaveChain(DF.exportSave()).text;}
 catch(e){}
 return "<div id='"+idPrefix+"100' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>TWELFTH MORNING · BRICKYARD "+
  "· VIADUCT · ROUND 100</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Twelfth-morning plate "+
  (a.morning?"ON":"OFF")+
  " · shown "+(a.morningShown||0)+" twelfth mornings"+
  (a.lastMorningText?" · "+esc(a.lastMorningText):"")+
  (a.morningVisible?", showing now":"")+"<br>"+
  "Day-twelve checkpoint "+
  (a.twelveDay?"ON":"OFF")+" · "+
  (a.twelveSaves||0)+" saved, first light of day 12"+
  (a.twelvePending?", one pending":"")+"<br>"+
  "Laptop hitch guard "+
  (a.hitchGuard?"ON":"OFF")+
  " · "+(a.hitchSaves||0)+" stall checkpoints"+
  (a.lastGapMs?", worst stall "+
   (a.lastGapMs/1000).toFixed(1)+"s":"")+
  (a.lastHitchText?"<br>"+esc(a.lastHitchText):"")+
  "<br>Chapter brickyard chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.palletsOn||0)+
  "/12 brick pallets (stored scrap)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Stone viaduct far horizon · "+
  (b.landParts||0)+" parts, nine piers, arches, "+
  "wagons, beacon "+(a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, roof basket at chapter 6, "+
  "marker lamps and flag at 7, now chapter "+
  Math.max(1,b.kitChapter||1)+"<br>"+
  "Barrel whisper "+
  (a.barrel?"ON":"OFF")+
  " while placing explosive barrels<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r100='morning'>Morning plate "+
  (a.morning?"off":"on")+"</button>"+
  "<button data-r100='twelveDay'>Day-twelve checkpoint "+
  (a.twelveDay?"off":"on")+"</button>"+
  "<button data-r100='hitchGuard'>Hitch guard "+
  (a.hitchGuard?"off":"on")+"</button>"+
  "<button data-r100='sounds'>Brickyard sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r100='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r100='barrel'>Barrel whisper "+
  (a.barrel?"off":"on")+"</button>"+
  "<button data-r100='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r100='copyreport'>Copy round 100 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r100]").forEach(
  function(btn){var act=btn.getAttribute("data-r100");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="copyreport"){
     if(window.DF100A)DF100A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF100A)DF100A.setPrefs(next);
    if(window.DF100B)DF100B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"100"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"100");
   if(old)old.remove();injectInto(c,pair[1]);});}
function watchPanels(){
 var body=document.getElementById("r42panelBody");
 if(body&&!S._panelObs){
  S._panelObs=new MutationObserver(function(){
   injectInto(body,"panel")});
  S._panelObs.observe(body,{childList:true});
  injectInto(body,"panel");}
 var sheet=document.getElementById("sheetBody");
 if(sheet&&!S._sheetObs){
  S._sheetObs=new MutationObserver(function(){
   if(document.getElementById("setQual")||
      document.getElementById("saveCode"))
    injectInto(sheet,"sheet")});
  S._sheetObs.observe(sheet,{childList:true});}}
function trailerData(){var a=aState();
 return {v:1,morning:!!a.morning,
  twelveDay:!!a.twelveDay,
  hitchGuard:!!a.hitchGuard,
  sounds:!!a.sounds,beacon:!!a.beacon,
  barrel:!!a.barrel,kitOn:!!a.kitOn,
  twelveSaves:a.twelveSaves||0,
  morningShown:a.morningShown||0,
  hitchSaves:a.hitchSaves||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF100A)DF100A.setPrefs(data);
 if(window.DF100B)DF100B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF99&&DF99.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R100~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R100~");
  var core=parts[0].replace(/\s+/g,"");
  var ok=origImport(core);if(!ok)return ok;
  if(parts.length>1){
   var tail=parts[1].replace(/\s+/g,"").split("~");
   try{if(tail.length<2||checksum(tail[0])!==tail[1])
     throw Error("trailer checksum");
    var data=JSON.parse(decodeURIComponent(
     escape(atob(tail[0]))));
    if(!applyTrailer(data))throw Error("trailer version");
   }catch(e){toast("<b>Save repaired.</b><br>Run loaded; "+
     "the Round 100 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF99&&
      DF99.state().ready&&window.DF100A&&window.DF100B&&
      DF100B.state().ready))return;
 S.ready=true;
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF100A)DF100A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest100/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("twelfth-morning-plate",function(){
  var mags=DF100A.morningDecision(12,"day",20,20,20,60,
   true,false);
  var tank=DF100A.morningDecision(12,"day",20,200,2,60,
   true,false);
  var steel=DF100A.morningDecision(12,"day",20,200,20,5,
   true,false);
  var full=DF100A.morningDecision(12,"day",20,200,20,60,
   true,false);
  var late=DF100A.morningDecision(12,"day",140,200,20,60,
   true,false);
  var day11=DF100A.morningDecision(11,"day",20,200,20,60,
   true,false);
  var night=DF100A.morningDecision(12,"night",20,200,20,60,
   true,false);
  return mags.show&&tank.show&&steel.show&&
   full.show&&
   mags.title.indexOf("Magazines")>=0&&
   tank.title.indexOf("Tank")>=0&&
   steel.title.indexOf("Steel")>=0&&
   !late.show&&!day11.show&&!night.show?
   "Day 12 morning only, ammo, fuel and metal "+
   "read in the title, then it leaves":false;});
 step("day-twelve-checkpoint",function(){
  var dawn=DF100A.twelveDecision(12,"day",false,true,
   false,false);
  var again=DF100A.twelveDecision(12,"day",true,true,
   false,false);
  var before=DF100A.twelveDecision(11,"day",false,true,
   false,false);
  var night=DF100A.twelveDecision(12,"night",false,true,
   false,false);
  var busy=DF100A.twelveDecision(12,"day",false,true,
   false,true);
  var susp=DF100A.twelveDecision(12,"day",false,true,
   true,false);
  return dawn.save&&!again.save&&!before.save&&
   !night.save&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone?
   "once at first light of day 12, "+
   "busy and suspended postpone":false;});
 step("laptop-hitch-guard",function(){
  var calm=DF100A.hitchDecision(420,true,false,
   false,true,9999,false);
  var stall=DF100A.hitchDecision(4200,true,false,
   false,true,9999,false);
  var busy=DF100A.hitchDecision(4200,true,false,
   true,true,9999,false);
  var susp=DF100A.hitchDecision(4200,true,true,
   false,true,9999,false);
  var recent=DF100A.hitchDecision(4200,true,false,
   false,true,60,false);
  var off=DF100A.hitchDecision(4200,true,false,
   false,false,9999,false);
  var hidden=DF100A.hitchDecision(4200,true,false,
   false,true,9999,true);
  return !calm.save&&stall.save&&
   stall.reason.indexOf("4.2s")>=0&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone&&
   !recent.save&&!off.save&&!hidden.save?
   "checkpoints after a 2.5s+ visible stall, busy "+
   "and suspended postpone, hidden tab ignored":false;});
 step("chapter-brickyard",function(){
  var f1=DF100B.refreshYard(0,1);
  var f3=DF100B.refreshYard(21,3);
  var f5=DF100B.refreshYard(90,5);
  DF100B.refreshYard();
  var b=DF100B.state();
  return b.yard&&f5.parts>=150&&
   f1.pallets===0&&f3.pallets===6&&f5.pallets===12&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   f5.parts+" parts at full stores, brick pallets "+
   "track stored scrap 0/6/12, chapters 2-5 add stages":
   false;});
 step("stone-viaduct",function(){
  var b=DF100B.state();
  return b.land&&b.landParts>=260?
   b.landParts+" parts far horizon, nine piers, "+
   "arched spandrels, wagons on the deck":false;});
 step("truck-kit",function(){
  var t1=DF100B.refreshKit(1);
  var t6=DF100B.refreshKit(6);
  var t7=DF100B.refreshKit(7);
  DF100B.refreshKit();
  var b=DF100B.state();
  return b.kit&&b.kitParts>=55&&
   !t1.basket&&t6.basket&&!t6.lamps&&t7.lamps&&
   t7.parts>t6.parts&&t6.parts>t1.parts?
   b.kitParts+" parts on the truck; roof basket "+
   "at chapter 6, marker lamps and flag at 7":false;});
 step("barrel-whisper",function(){
  var close=DF100B.barrelReadout("barrel",3);
  var good=DF100B.barrelReadout("barrel",12);
  var far=DF100B.barrelReadout("barrel",26);
  var wall=DF100B.barrelReadout("wall",12);
  return close.band==="close"&&good.band==="good"&&
   far.band==="far"&&wall===null?
   close.text+" | "+far.text+
   "; silent for other builds":false;});
 step("export-chain-r100",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R100 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r100proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 100 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 100\n"+JSON.stringify(DF100.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF100={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,morning:a.morning,
   morningVisible:a.morningVisible,
   morningShown:a.morningShown,
   twelveSaves:a.twelveSaves,
   hitchSaves:a.hitchSaves,
   lastGapMs:a.lastGapMs,
   lastHitchText:a.lastHitchText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,palletsOn:b.palletsOn,
   yardCulled:b.yardCulled,
   land:b.land,
   landParts:b.landParts,
   landCulled:b.landCulled,
   kit:b.kit,kitParts:b.kitParts,
   kitChapter:b.kitChapter,
   saveWrapped:S.saveWrapped,
   errors:S.errors+(a.errors||0)+(b.errors||0),
   proof:S.proof};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 101: thirteenth-morning plate, day-thirteen
   checkpoint autosave, laptop display-shift guard. DF101A. */
(function(){
"use strict";
var S={ready:false,errors:0,morning:true,
 thirteenDay:true,displayGuard:true,sounds:true,
 beacon:true,gate:true,kitOn:true,
 thirteenSaves:0,morningShown:0,displaySaves:0,
 morningSince:0,wasMorning:false,morningVisible:false,
 morningCounted:false,thirteenDone:false,pendingAt:0,
 displayPendingAt:0,lastDisplayAt:0,lastDisplayText:"",
 lastMorningText:"",baseArea:0,baseDpr:0,shiftSince:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r101")||"null");
 if(p){["morning","thirteenDay","displayGuard","sounds",
  "beacon","gate","kitOn"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["thirteenSaves","morningShown","displaySaves"].forEach(
   function(k){if(typeof p[k]==="number")S[k]=p[k]});
  if(S.thirteenSaves>0)S.thirteenDone=true;}}
catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted||!S.sounds)return false;
 try{var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;}catch(e){return false}}
function storePrefs(){try{localStorage.setItem(
 "deadfrequency.r101",JSON.stringify({
  morning:S.morning,thirteenDay:S.thirteenDay,
  displayGuard:S.displayGuard,sounds:S.sounds,
  beacon:S.beacon,gate:S.gate,
  kitOn:S.kitOn,thirteenSaves:S.thirteenSaves,
  morningShown:S.morningShown,
  displaySaves:S.displaySaves}))}catch(e){}}
function refreshSections(){try{if(window.DF101&&
 DF101.refreshSections)DF101.refreshSections()}catch(e){}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 return r?Math.max(0,Number(r[k])||0):0;}
/* ===== thirteenth morning: core, stores, medicine ===== */
function morningDecision(day,phase,elapsed,coreRatio,
 food,water,meds,playing,busy){
 if(!playing)return {show:false,reason:"not in a run"};
 if(day!==13)return {show:false,reason:"thirteenth morning only"};
 if(phase!=="day")
  return {show:false,reason:"morning only"};
 if(busy)return {show:false,reason:"sheet or modal open"};
 if(elapsed>100)
  return {show:false,reason:"morning window closed"};
 coreRatio=clamp(Number(coreRatio)||0,0,1);
 food=Math.max(0,Number(food)||0);
 water=Math.max(0,Number(water)||0);
 meds=Math.max(0,Number(meds)||0);
 var title,text;
 if(coreRatio<.45){
  title="Core scarred · mend the heart first";
  text="Thirteen days in, the radio core is carrying "+
   "every scar. Spend steel and components on it "+
   "before anything pretty; a dead core ends the run.";}
 else if(food<4||water<4){
  title="Stores thin · eat and drink come first";
  text="Food or water will not cover another dawn "+
   "comfortably. Work the grocery, bakery and pump "+
   "house today, then build with what is left.";}
 else if(meds<3){
  title="Medicine low · one bad bite from trouble";
  text="The medbay shelf is nearly bare. Sweep the "+
   "hospital and herb barn, craft bandages, and do "+
   "not trade hits with anything tonight.";}
 else{
  title="House in order · push the line outward";
  text="Core, stores and medicine all hold. Extend "+
   "the lanes, raise the weak wall a tier, and make "+
   "night thirteen break farther from home.";}
 return {show:true,title:title,text:text};}
function morningEl(){
 var el=document.getElementById("r101morning");
 if(!el){el=document.createElement("div");
  el.id="r101morning";el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:14px;"+
   "bottom:252px;z-index:6;pointer-events:none;"+
   "opacity:0;transition:opacity .35s;"+
   "max-width:min(304px,74vw);"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(212,185,106,.55);"+
   "border-left:3px solid #d4b96a;border-radius:2px;"+
   "padding:9px 13px;color:#e2dfd3;"+
   "font:500 13.5px 'IBM Plex Sans',sans-serif;"+
   "line-height:1.45";
  document.body.appendChild(el);}
 return el;}
function morningTick(){
 var el=morningEl();
 var playing=!!(window.G&&G.playing&&!G.menuOrbit);
 var inMorning=playing&&G.day===13&&G.phase==="day";
 if(inMorning&&!S.wasMorning){
  S.morningSince=Date.now();S.morningCounted=false;}
 S.wasMorning=inMorning;
 if(!playing){el.style.opacity="0";
  S.morningVisible=false;return;}
 var elapsed=S.morningSince?
  (Date.now()-S.morningSince)/1000:999;
 var coreRatio=G.coreMax?G.coreHP/G.coreMax:1;
 var d=morningDecision(G.day,G.phase,elapsed,coreRatio,
  resNow("food"),resNow("water"),resNow("meds"),true,
  !!(G.sheetOpen||G.modalOpen));
 if(!S.morning||!d.show){el.style.opacity="0";
  S.morningVisible=false;return;}
 var html="<b style='color:#e8d49a;"+
  "letter-spacing:.14em;text-transform:uppercase;"+
  "font-family:'Barlow Condensed',sans-serif;"+
  "font-size:13px'>Thirteenth morning · "+
  esc(d.title)+"</b><br>"+esc(d.text);
 if(el.innerHTML!==html)el.innerHTML=html;
 if(!S.morningCounted){
  S.morningCounted=true;S.morningShown++;
  S.lastMorningText=d.title;storePrefs();
  playSample("static",.06);}
 el.style.opacity=".94";S.morningVisible=true;}
/* ===== day-thirteen checkpoint: past the second week ===== */
function thirteenDecision(day,phase,already,playing,
 suspended,busy){
 day=Math.max(0,Number(day)||0);
 if(!playing)return {save:false,reason:"not in a run"};
 if(day!==13)
  return {save:false,reason:"thirteenth morning only"};
 if(phase!=="day")
  return {save:false,reason:"checkpoint at first light"};
 if(already)return {save:false,
  reason:"day-thirteen checkpoint already saved"};
 if(suspended)return {save:false,postpone:true,
  reason:"checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"checkpoint postponed, sheet or modal open"};
 return {save:true,reason:"thirteen days standing, "+
  "checkpoint at first light"};}
function suspendedNow(){
 try{return !!(window.DF42&&
  DF42.state().suspended)}catch(e){return false}}
function thirteenTick(){
 if(!(window.G&&G.playing))return;
 if(G.day<13)S.thirteenDone=false;
 var busy=!!(G.sheetOpen||G.modalOpen);
 var suspended=suspendedNow();
 var now=Date.now();
 var d=thirteenDecision(G.day,G.phase,S.thirteenDone,
  true,suspended,busy);
 if(!S.thirteenDay){S.pendingAt=0;return;}
 if(d.save&&!S.pendingAt)S.pendingAt=now+2500;
 if(S.pendingAt&&now>=S.pendingAt){
  var d2=thirteenDecision(G.day,G.phase,S.thirteenDone,
   true,suspended,busy);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("day-thirteen")!==false)}catch(e){}
   if(ok){S.thirteenSaves++;S.thirteenDone=true;
    S.pendingAt=0;playSample("static",.12);
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+3000;
  else S.pendingAt=0;}}
/* ===== laptop display-shift guard: dock, undock, monitor
   move. A big viewport-area or pixel-ratio change while
   playing usually means the laptop was docked, undocked
   or dragged to another display, exactly when a driver
   reset can eat the tab. Wait for the size to settle,
   then checkpoint, at most twice an hour. Small window
   drags are ignored. */
function displayDecision(areaRatio,dprDelta,playing,
 suspended,busy,enabled,sinceLastSec,hidden){
 areaRatio=Math.max(1,Number(areaRatio)||1);
 dprDelta=Math.abs(Number(dprDelta)||0);
 if(!enabled)return {save:false,reason:"guard off"};
 if(!playing)return {save:false,reason:"not in a run"};
 if(hidden)return {save:false,
  reason:"tab hidden, size change is not a dock event"};
 if(areaRatio<1.18&&dprDelta<.25)return {save:false,
  reason:"display steady, window drag only"};
 if(sinceLastSec<1800)return {save:false,
  reason:"display checkpoint saved recently"};
 if(suspended)return {save:false,postpone:true,
  reason:"display checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"display checkpoint postponed, sheet or modal open"};
 return {save:true,
  reason:"display changed (area x"+
   areaRatio.toFixed(2)+", pixel ratio shift "+
   dprDelta.toFixed(2)+"), checkpoint saved"};}
function displayTick(){
 var now=Date.now();
 var area=Math.max(1,window.innerWidth*window.innerHeight);
 var dpr=window.devicePixelRatio||1;
 if(!S.baseArea){S.baseArea=area;S.baseDpr=dpr;return;}
 var ratio=Math.max(area,S.baseArea)/
  Math.min(area,S.baseArea);
 var dprDelta=Math.abs(dpr-S.baseDpr);
 var shifted=ratio>=1.18||dprDelta>=.25;
 if(S.displayPendingAt&&now>=S.displayPendingAt){
  var busy=!!(window.G&&(G.sheetOpen||G.modalOpen));
  var d=displayDecision(1.3,.3,
   !!(window.G&&G.playing),suspendedNow(),busy,
   S.displayGuard,(now-S.lastDisplayAt)/1000,
   document.hidden);
  if(d.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("display-shift")!==false)}catch(e){}
   if(ok){S.displaySaves++;S.displayPendingAt=0;
    S.lastDisplayAt=now;S.baseArea=area;S.baseDpr=dpr;
    S.shiftSince=0;playSample("static",.12);
    storePrefs();refreshSections();
    if(window.toast)toast(
     "<b>Display changed.</b><br>"+
     esc(S.lastDisplayText)+
     ". The run is checkpointed on this screen.",5600);}
   else S.displayPendingAt=now+8000;}
  else if(d.postpone)S.displayPendingAt=now+3000;
  else{S.displayPendingAt=0;S.baseArea=area;
   S.baseDpr=dpr;S.shiftSince=0;}
  return;}
 if(!shifted){S.shiftSince=0;
  if(ratio<1.05&&dprDelta<.05){
   S.baseArea=area;S.baseDpr=dpr;}
  return;}
 if(!S.displayGuard||!(window.G&&G.playing)){
  S.baseArea=area;S.baseDpr=dpr;S.shiftSince=0;return;}
 if(!S.shiftSince)S.shiftSince=now;
 if(now-S.shiftSince<1200)return;
 var d2=displayDecision(ratio,dprDelta,true,
  suspendedNow(),!!(G.sheetOpen||G.modalOpen),
  S.displayGuard,(now-S.lastDisplayAt)/1000,
  document.hidden);
 if(d2.save||d2.postpone){
  S.lastDisplayText=d2.reason;
  S.displayPendingAt=now+400;S.shiftSince=0;}
 else{S.baseArea=area;S.baseDpr=dpr;S.shiftSince=0;}}
function copyReport(){
 var a=window.DF101A?DF101A.state():{};
 var b=window.DF101B?DF101B.state():{};
 var text="Dead Frequency round 101 report\n"+
  "Thirteenth-morning plate "+
  (a.morning?"on":"off")+", shown "+
  (a.morningShown||0)+" thirteenth mornings"+
  (a.lastMorningText?" ("+a.lastMorningText+")":"")+
  "\nDay-thirteen checkpoints saved: "+
  (a.thirteenSaves||0)+" (once, first light of day 13)"+
  "\nLaptop display-shift guard "+
  (a.displayGuard?"on":"off")+", "+(a.displaySaves||0)+
  " dock/display checkpoints"+
  (a.lastDisplayText?" ("+a.lastDisplayText+")":"")+
  "\nChapter sawmill chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.stacksOn||0)+
  "/12 log stacks (stored wood)"+
  "\nObservatory parts: "+(b.landParts||0)+
  "\nTruck kit parts: "+(b.kitParts||0)+
  ", fold-out workbench at chapter 6, "+
  "light bar and chevrons at 7"+
  "\nGate whisper while placing gates"+
  "\nDeploy bundle prepared for GitHub Pages.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 101 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}
function tick(){morningTick();thirteenTick();displayTick();}
window.DF101A={morningDecision:morningDecision,
 thirteenDecision:thirteenDecision,
 displayDecision:displayDecision,
 copyReport:copyReport,tick:tick,
 setPrefs:function(p){if(!p)return;
  ["morning","thirteenDay","displayGuard","sounds",
   "beacon","gate","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["thirteenSaves","morningShown","displaySaves"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(S.thirteenSaves>0)S.thirteenDone=true;
  if(!S.morning){var el=document.getElementById(
   "r101morning");if(el)el.style.opacity="0";}
  storePrefs();},
 state:function(){return {morning:S.morning,
  thirteenDay:S.thirteenDay,displayGuard:S.displayGuard,
  sounds:S.sounds,beacon:S.beacon,
  gate:S.gate,kitOn:S.kitOn,
  morningVisible:S.morningVisible,
  morningShown:S.morningShown,
  lastMorningText:S.lastMorningText||null,
  thirteenSaves:S.thirteenSaves,
  thirteenPending:!!S.pendingAt,
  displaySaves:S.displaySaves,
  displayPending:!!S.displayPendingAt,
  lastDisplayText:S.lastDisplayText||null,
  errors:S.errors};}};
})();
;
/* Round 101 continued: chapter sawmill, observatory,
   truck workbench kit, gate whisper. DF101B. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 gate:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,stacks:[],stacksOn:-1,
 signMat:null,beaconMat:null,glowMat:null,
 yardCulled:false,land:null,landParts:0,
 landCulled:false,lampMat:null,winMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 kitLampMat:null,lastGateHTML:"",lastSoundAt:0,
 lastLandAt:0,frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r101")||"null");
 if(p)["sounds","beacon","gate","kitOn"]
  .forEach(function(k){
   if(p[k]===false)S[k]=false});}catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted||!S.sounds)return false;
 try{var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;}catch(e){return false}}
function chapterNow(){var ch=window.G&&G.quests?
 Number(G.quests.chapter):1;
 return clamp(Math.round(ch)||1,1,7);}
function extrasOff(){try{return !!(window.DF54&&
 DF54.state().extrasOff)}catch(e){return false}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 if(!r){try{r=typeof RS!=="undefined"?RS:null}catch(e){}}
 return r?Math.max(0,Number(r[k])||0):0;}
function isDark(){return !!(window.G&&(G.phase==="dusk"||
 G.phase==="night"));}
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null){m.alpha=alpha;m.backFaceCulling=false}
 return m;}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r101bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r101cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;}
function segment(parent,a,b,thick,m){
 var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
 var len=Math.hypot(dx,dy,dz);
 var seg=bx(parent,(a[0]+b[0])/2,(a[1]+b[1])/2,
  (a[2]+b[2])/2,thick,thick,len,m,Math.atan2(dx,dz),0);
 seg.rotation.x=-Math.asin(clamp(dy/len,-1,1));
 return seg;}
function finish(g,freezeStatic){
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.computeWorldMatrix(true);
   m.refreshBoundingInfo();
   if(freezeStatic){
    m.doNotSyncBoundingInfo=true;
    if(m.metadata!=="r101moving")
     m.freezeWorldMatrix();}
  }catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){return m.isEnabled()}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
function logStack(parent,x,z,bark,end,wood,seed){
 var n=stageNode(parent,"r101stack");
 n.position.set(x,0,z);n.rotation.y=seed*.05;
 bx(n,0,.12,-.55,2.3,.24,.18,wood);
 bx(n,0,.12,.55,2.3,.24,.18,wood);
 [[-.62,.42],[0,.42],[.62,.42],[-.31,.95],[.31,.95],
  [0,1.45]].forEach(function(o,i){
  var log=cy(n,o[0],o[1],0,.56,2.2,i%2?end:bark,10);
  log.rotation.x=Math.PI/2;});
 [-.95,.95].forEach(function(o){
  bx(n,o,.75,0,.1,1.5,1.5,wood);});
 return n;}
function stacksFor(wood){var n=Number(wood)||0;
 return n>=110?12:n>=88?11:n>=70?10:n>=55?9:
  n>=43?8:n>=33?7:n>=25?6:n>=18?5:
  n>=12?4:n>=7?3:n>=3?2:n>=1?1:0;}
function sawBench(parent,x,z,ry,steel,iron,wood,blade){
 var n=stageNode(parent,"r101saw");
 n.position.set(x,0,z);n.rotation.y=ry||0;
 bx(n,0,1.02,0,3.4,.16,1.5,wood);
 [-1.5,-.5,.5,1.5].forEach(function(o){
  bx(n,o,.5,-.6,.14,1,.14,iron);
  bx(n,o,.5,.6,.14,1,.14,iron);});
 var disc=cy(n,0,1.45,0,1.35,.07,blade,24);
 disc.rotation.x=Math.PI/2;
 bx(n,0,2.12,0,1.5,.12,.3,steel);
 segment(n,[-.7,2.12,0],[-1.1,1.1,0],.05,iron);
 segment(n,[.7,2.12,0],[1.1,1.1,0],.05,iron);
 bx(n,1.25,.55,0,.8,.75,.9,iron);
 cy(n,-1.25,.45,0,.7,.9,steel,12);
 bx(n,-.4,1.18,.45,2.2,.1,.34,wood);
 bx(n,.3,1.18,-.45,1.7,.1,.3,wood);
 return n;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r101yard",scene);
 var wood=mat("r101y_wood","#8a6a44"),
  darkWood=mat("r101y_dwood","#54402a"),
  bark=mat("r101y_bark","#5d4a34"),
  end=mat("r101y_end","#c8a878"),
  steel=mat("r101y_steel","#6a7370"),
  iron=mat("r101y_iron","#2e3436"),
  olive=mat("r101y_olive","#596348"),
  sage=mat("r101y_sage","#8da77c"),
  cream=mat("r101y_cream","#e3dcc4"),
  canvas=mat("r101y_canvas","#6d7256"),
  gravel=mat("r101y_gravel","#6b6a60"),
  sawdust=mat("r101y_dust","#b89a68");
 S.glowMat=mat("r101y_glow","#e8a05a","#000000");
 bx(g,0,.07,0,19,.14,14,gravel);
 bx(g,2,.16,2,7,.06,5,sawdust);
 /* open saw shed: board walls, lean-to roof */
 bx(g,-3,2.6,-5.8,12,5.2,.3,darkWood);
 [-8.9,2.9].forEach(function(x){
  bx(g,x,2.6,-2.9,.3,5.2,6,wood);});
 for(var rp=0;rp<5;rp++){
  var roof=bx(g,-7.6+rp*2.35,5.75,-2.9,2.5,.14,7.4,
   rp%2?iron:steel);
  roof.rotation.z=.13;}
 bx(g,-3,5.05,.25,12.2,.45,.3,darkWood);
 [-8.9,-5.9,-3,-.1,2.9].forEach(function(x){
  bx(g,x,2.55,.25,.28,5.1,.28,darkWood);});
 [-6.4,.4].forEach(function(x){
  bx(g,x,3.7,-5.62,1.5,1.3,.1,S.glowMat);
  bx(g,x,3.7,-5.56,.09,1.3,.06,iron);});
 bx(g,-3,4.75,-5.62,4.8,.55,.1,cream);
 bx(g,-3,4.75,-5.55,3.4,.26,.05,bark);
 for(var bd=0;bd<9;bd++)
  bx(g,-8.2+bd*1.3,1.1,-5.6,.9,2.2,.08,
   bd%2?wood:end);
 sawBench(g,-4.6,-2.6,.06,steel,iron,wood,steel);
 sawBench(g,.6,-3.1,-.04,steel,iron,end,steel);
 /* log deck rails, cant hooks, barrels, crates */
 [-.7,.7].forEach(function(o){
  bx(g,6.2,.32,-3.4+o,5.6,.18,.16,iron);});
 for(var sl=0;sl<6;sl++)
  bx(g,3.9+sl*.95,.18,-3.4,.3,.14,1.9,darkWood);
 [[4.6,-1.2],[7.6,-5.4]].forEach(function(p,i){
  segment(g,[p[0],.2,p[1]],[p[0]+.5,1.7,p[1]+.3],.05,wood);
  segment(g,[p[0]+.5,1.7,p[1]+.3],
   [p[0]+.85,1.45,p[1]+.45],.04,iron);});
 [[-8.4,1.8],[8.6,1.8]].forEach(function(p,i){
  cy(g,p[0],.72,p[1],1.05,1.44,i?olive:bark,12);
  cy(g,p[0],1.48,p[1],1.1,.1,iron,12);});
 [[-6.8,1.4],[-5.4,1.6]].forEach(function(p,i){
  bx(g,p[0],.55,p[1],1.25,1.1,1.15,i?canvas:wood,i*.2);
  bx(g,p[0],1.14,p[1],1.32,.09,1.22,darkWood,i*.2);});
 S.stacks=[];
 for(var bi=0;bi<12;bi++){
  var col=bi%6,row=Math.floor(bi/6);
  S.stacks.push(logStack(g,-7+col*2.8,
   3.6+row*2.3,bark,end,wood,bi));}
 /* ch2: dust cyclone, lumber racks, edger line */
 var st2=stageNode(g,"r101yard_ch2");
 cy(st2,8.4,4.4,-5.2,1.7,6.4,steel,14,1.1);
 cy(st2,8.4,1.1,-5.2,1.1,1.4,iron,12,.45);
 cy(st2,8.4,7.9,-5.2,.8,.7,iron,12);
 segment(st2,[7.8,6.8,-5.2],[2.2,5.6,-4.4],.22,steel);
 segment(st2,[2.2,5.6,-4.4],[-1,4.9,-3.6],.18,steel);
 [-8.2,-6.2].forEach(function(x){
  [-.9,.9].forEach(function(o){
   bx(st2,x+o,1.5,-.4,.14,3,.14,darkWood);});
  for(var sh=0;sh<3;sh++){
   bx(st2,x,.55+sh*.95,-.4,2.1,.1,1.3,wood);
   for(var pl=0;pl<4;pl++)
    bx(st2,x-.75+pl*.5,.78+sh*.95,-.4,.4,.32,1.2,
     (sh+pl)%2?end:wood);}});
 bx(st2,4.8,1,-.8,4.4,1.1,1.2,iron);
 for(var cv=0;cv<6;cv++)
  bx(st2,3+cv*.72,1.68,-.8,.55,.14,.8,
   cv%2?end:wood);
 segment(st2,[-8.6,4.4,6.4],[8.6,4.4,6.4],.03,iron);
 for(var li=0;li<7;li++)
  bx(st2,-6.6+li*2.2,3.62,6.4,.95,1.5,.05,
   li%3===0?cream:li%2?canvas:sage,(li-3)*.04);
 [-8.6,8.6].forEach(function(x){
  bx(st2,x,2.2,6.4,.16,4.4,.16,darkWood);});
 S.yardStages[2]=st2;
 /* ch3: lit sign, lanterns, blade shelf, hand truck */
 var st3=stageNode(g,"r101yard_ch3");
 bx(st3,-8.8,2.5,6.2,.16,5,.16,darkWood);
 S.signMat=mat("r101y_sign","#f2d49a","#000000");
 bx(st3,-8.8,4.55,6.2,.1,1.05,3.4,S.signMat);
 bx(st3,-8.72,4.55,6.2,.04,.55,2.4,bark);
 bx(st3,-8.8,5.16,6.2,.2,.12,3.6,iron);
 [[-8.8,-6.2],[8.8,6.2]].forEach(function(p){
  cy(st3,p[0],1.8,p[1],.15,3.6,iron,10);
  bx(st3,p[0],3.75,p[1],.36,.48,.36,S.signMat);
  bx(st3,p[0],4.06,p[1],.5,.12,.5,iron);});
 bx(st3,-4.6,1.5,-5.4,3.8,.14,.7,wood);
 bx(st3,-4.6,2.3,-5.4,3.8,.14,.7,wood);
 for(var sj=0;sj<7;sj++){
  var blade=cy(st3,-6.1+sj*.5,1.85,-5.4,.62,.05,
   sj%2?steel:iron,18);
  blade.rotation.x=Math.PI/2;
  bx(st3,-6.1+sj*.5,2.58,-5.4,.36,.42,.52,
   sj%2?cream:end);}
 segment(st3,[7.8,.2,4.6],[7.8,1.7,5.3],.06,steel);
 bx(st3,7.8,.85,4.95,.8,.1,.9,iron);
 [-.35,.35].forEach(function(o){
  var wheel=cy(st3,7.8+o,.3,4.65,.6,.14,iron,12);
  wheel.rotation.z=Math.PI/2;});
 bx(st3,7.8,1.15,5,.7,.55,.7,end);
 segment(st3,[-8.8,4.9,6.2],[8.8,4.1,6.2],.03,iron);
 for(var fj=0;fj<7;fj++)
  bx(st3,-6.2+fj*2.3,4.72-fj*.11,6.2,
   .18,.24,.18,S.signMat);
 S.yardStages[3]=st3;
 /* ch4: planer line, water tank, board pallets */
 var st4=stageNode(g,"r101yard_ch4");
 bx(st4,5.8,1.1,-6,4.6,1.5,1.3,steel);
 cy(st4,3.8,1.6,-6,1.15,1.6,end,12);
 segment(st4,[7.9,1.5,-6],[9.4,2.6,-5.2],.16,iron);
 bx(st4,9.5,2.9,-5.1,.9,.7,.9,wood);
 for(var pv=0;pv<6;pv++)
  bx(st4,4+pv*.72,1.95,-6,.55,.18,.8,
   pv%2?end:wood);
 cy(st4,-8.5,3.2,-5,2.1,3.2,steel,14);
 cy(st4,-8.5,5.05,-5,2.2,.45,bark,14,.5);
 [-.8,.8].forEach(function(o){
  bx(st4,-8.5+o,.8,-5,.18,1.6,.18,iron);});
 [[-6.9,6.3],[-5,6.3]].forEach(function(p){
  bx(st4,p[0],.14,p[1],1.7,.28,1.4,wood);
  for(var ly=0;ly<3;ly++)
   bx(st4,p[0],.45+ly*.3,p[1],1.5,.24,1.2,
    ly%2?end:wood);});
 S.yardStages[4]=st4;
 /* ch5: beacon post, gantry crane, loading dock */
 var st5=stageNode(g,"r101yard_ch5");
 bx(st5,8.8,3.1,-6.2,.14,6.2,.14,darkWood);
 S.beaconMat=mat("r101y_beacon","#f2d49a","#000000");
 bx(st5,8.8,6.55,-6.2,.55,.7,.55,S.beaconMat);
 bx(st5,8.8,7,-6.2,.72,.14,.72,iron);
 [-6,6].forEach(function(x){
  bx(st5,x,3.4,2.2,.24,6.8,.24,iron);
  bx(st5,x,3.4,-.6,.24,6.8,.24,iron);
  segment(st5,[x,.3,2.2],[x,3.4,-.6],.06,steel);
  segment(st5,[x,.3,-.6],[x,3.4,2.2],.06,steel);});
 bx(st5,0,6.95,.8,13,.3,.34,steel);
 bx(st5,0,6.6,.8,13,.14,.14,iron);
 bx(st5,2.4,6.35,.8,.7,.5,.6,iron);
 segment(st5,[2.4,6.1,.8],[2.4,3.6,.8],.035,iron);
 var hookLog=cy(st5,2.4,3.25,.8,.62,3.4,bark,10);
 hookLog.rotation.z=Math.PI/2;
 segment(st5,[1.2,3.6,.8],[2.4,3.6,.8],.03,iron);
 segment(st5,[3.6,3.6,.8],[2.4,3.6,.8],.03,iron);
 bx(st5,0,.55,6.8,7.4,.5,1.7,wood);
 [-3.2,-1.1,1.1,3.2].forEach(function(x){
  bx(st5,x,.28,6.8,.24,.56,1.5,darkWood);});
 bx(st5,-4.8,1,6.8,1.2,.9,1.1,end);
 cy(st5,4.8,1.25,6.8,.85,1.1,cream,12);
 S.yardStages[5]=st5;
 g.position.set(124,0,-236);g.rotation.y=-.34;
 finish(g,true);S.yard=g;refreshYard();}
function refreshYard(forceWood,forceChapter){
 if(!S.yard)return {parts:0,stacks:0};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 var wood=forceWood!=null?forceWood:resNow("wood");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);});
 var stacks=stacksFor(wood);
 S.stacks.forEach(function(b,i){
  b.setEnabled(i<stacks)});
 S.yardChapter=chapter;S.stacksOn=stacks;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,stacks:stacks,
  chapter:chapter};}
function pine(parent,x,y,z,scale,trunk,leaf){
 var n=stageNode(parent,"r101pine");
 n.position.set(x,y,z);n.scaling.setAll(scale);
 cy(n,0,1.6,0,.42,3.2,trunk,8);
 cy(n,0,4.2,0,2.6,3.4,leaf,9,.5);
 cy(n,0,6.1,0,1.8,2.8,leaf,9,.28);
 cy(n,0,7.7,0,1.1,2.2,leaf,9,.1);
 return n;}
function buildLand(){
 if(S.land||!window.scene)return;
 var g=new BABYLON.TransformNode("r101land",scene);
 var stone=mat("r101l_stone","#8b8578"),
  darkStone=mat("r101l_dstone","#4c4a44"),
  steel=mat("r101l_steel","#6a7370"),
  iron=mat("r101l_iron","#2e3436"),
  slate=mat("r101l_slate","#3d5a63"),
  olive=mat("r101l_olive","#596348"),
  leaf=mat("r101l_leaf","#44543e"),
  trunk=mat("r101l_trunk","#4c3a28"),
  rust=mat("r101l_rust","#9a4a32"),
  cream=mat("r101l_cream","#ddd6c2"),
  canvas=mat("r101l_canvas","#8a7f63"),
  grass=mat("r101l_grass","#565a4c"),
  wood=mat("r101l_wood","#7a5c3a"),
  brick=mat("r101l_brick","#7d4636");
 S.winMat=mat("r101l_win","#e8a05a","#000000");
 /* observatory hill: terraces, dome, annex, pines */
 cy(g,0,1.2,0,86,2.4,grass,28,72);
 cy(g,0,3.2,0,64,2,grass,26,52);
 cy(g,0,5,0,44,1.8,stone,24,38);
 for(var tb=0;tb<30;tb++){
  var ta=tb/30*Math.PI*2;
  bx(g,Math.cos(ta)*24.5,4.6,Math.sin(ta)*24.5,
   3.4,1.5,.7,tb%2?stone:darkStone,-ta);}
 for(var ps=0;ps<16;ps++)
  bx(g,0,1.1+ps*.34,34-ps*1.55,3.6,.3,1.7,
   ps%2?stone:cream);
 [-2.2,2.2].forEach(function(x){
  for(var rp2=0;rp2<9;rp2++)
   bx(g,x,1.9+rp2*.68,33-rp2*3.1,.13,1.5,.13,iron);
  segment(g,[x,2.6,33],[x,7.6,8.5],.05,iron);});
 /* main drum and faceted dome, slit open to the sky */
 cy(g,0,10.4,0,21,9,stone,22);
 cy(g,0,15.2,0,22,.9,darkStone,22);
 for(var wi=0;wi<10;wi++){
  var wa=wi/10*Math.PI*2;
  bx(g,Math.cos(wa)*10.55,11.4,Math.sin(wa)*10.55,
   1.5,2.4,.14,wi%3===0?S.winMat:slate,-wa);}
 bx(g,0,8.2,10.55,3,4.6,.18,darkStone);
 bx(g,0,10.8,10.6,4.4,.5,.2,cream);
 cy(g,0,17.6,0,20.5,4.2,slate,22,16.5);
 cy(g,0,20.9,0,16.5,3.4,slate,20,11);
 cy(g,0,23.6,0,11,2.8,slate,18,5.5);
 cy(g,0,25.6,0,5.5,1.8,slate,14,1.6);
 bx(g,0,20.4,8.6,3.2,9.6,.5,iron);
 bx(g,0,24.9,5.2,3.2,.45,7.4,iron);
 var scope=cy(g,0,20.8,6.4,1.5,9,cream,14,1.1);
 scope.rotation.x=.72;
 var scopeBase=cy(g,0,16.8,2.6,2.6,2.6,iron,12);
 bx(g,-3.4,17.4,4.4,1.6,1.1,1.2,rust);
 bx(g,3.6,17.2,4.8,1.3,.9,1.1,canvas);
 /* annex, keeper cottage, dish, weather mast */
 bx(g,-19,7.6,6,13,5.6,9,brick);
 var annexRoof=bx(g,-19,10.8,6,14,.55,10,iron);
 annexRoof.rotation.z=.08;
 for(var aw=0;aw<4;aw++)
  bx(g,-23.4+aw*3,8.4,10.56,1.4,1.9,.12,
   aw%2?S.winMat:slate);
 bx(g,-19,6.9,10.56,2,3.8,.14,darkStone);
 bx(g,19,7.2,8,9,4.8,7.5,cream);
 var cotRoof=bx(g,19,10.1,8,10,.5,8.5,rust);
 cotRoof.rotation.z=-.12;
 for(var cw=0;cw<3;cw++)
  bx(g,16.4+cw*2.6,7.8,11.8,1.2,1.6,.12,
   cw%2?slate:S.winMat);
 bx(g,19,6.6,11.8,1.7,3.4,.14,darkStone);
 cy(g,23.5,11.6,5,.7,3,iron,10);
 bx(g,-14,6.4,16,.22,7,.22,steel);
 var dish=cy(g,-14,10.6,16,5.4,.4,cream,20,4.6);
 dish.rotation.x=-.85;
 segment(g,[-14,10.6,16],[-14,12.4,18.6],.07,iron);
 bx(g,-14,12.5,18.7,.4,.4,.4,iron);
 bx(g,14,9.5,-12,.16,9,.16,steel);
 for(var cup=0;cup<3;cup++){
  var ca=cup/3*Math.PI*2;
  bx(g,14+Math.cos(ca)*.75,13.4,-12+Math.sin(ca)*.75,
   .55,.3,.55,steel,-ca);}
 bx(g,14,12.2,-12,.9,.6,.14,cream);
 /* fence ring, lamps, crates, pines, beacon */
 for(var fp=0;fp<40;fp++){
  var fa=fp/40*Math.PI*2;
  if(Math.abs(fa-Math.PI/2)<.14)continue;
  bx(g,Math.cos(fa)*31,5.6,Math.sin(fa)*31,
   .15,1.7,.15,fp%2?olive:wood,-fa);}
 for(var lr=0;lr<8;lr++){
  var la=lr/8*Math.PI*2+.4;
  bx(g,Math.cos(la)*27,6.6,Math.sin(la)*27,
   .15,3.4,.15,iron);
  bx(g,Math.cos(la)*27,8.55,Math.sin(la)*27,
   .42,.54,.42,S.winMat);
  bx(g,Math.cos(la)*27,8.95,Math.sin(la)*27,
   .56,.13,.56,iron);}
 for(var ci=0;ci<8;ci++)
  bx(g,-26+ci*3.4,5.6,20+(ci%2)*2.4,2.2,1.5,1.8,
   ci%2?canvas:wood,ci*.14);
 for(var pi=0;pi<18;pi++){
  var pa=pi/18*Math.PI*2+.22;
  pine(g,Math.cos(pa)*(36+(pi%3)*4),3.4,
   Math.sin(pa)*(36+(pi%3)*4),
   .85+(pi%4)*.16,trunk,leaf);}
 S.lampMat=mat("r101l_lamp","#e8a08a","#000000");
 bx(g,0,27.6,0,.16,3.4,.16,steel);
 bx(g,0,29.6,0,.72,.72,.72,S.lampMat);
 bx(g,0,30.1,0,.92,.14,.92,iron);
 g.position.set(-356,0,64);g.rotation.y=.5;
 finish(g,true);S.land=g;
 S.landParts=g.getChildMeshes().length;}
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r101kit",scene);
 g.parent=truck;
 var steel=mat("r101t_steel","#454e4a"),
  iron=mat("r101t_iron","#2e3436"),
  olive=mat("r101t_olive","#596348"),
  amber=mat("r101t_amber","#c8b98a"),
  cream=mat("r101t_cream","#ddd6c2"),
  slate=mat("r101t_slate","#3d5a63"),
  rust=mat("r101t_rust","#9a4a32"),
  canvas=mat("r101t_canvas","#8a7f63"),
  wood=mat("r101t_wood","#7a5c3a");
 /* ch6: fold-out workbench, vice, toolboxes, cable reel */
 var st6=stageNode(g,"r101kit_ch6");
 S.kitLampMat=mat("r101t_lamp","#f2d49a","#000000");
 bx(st6,1.42,.98,-.6,.85,.1,2.3,wood);
 bx(st6,1.42,.9,-.6,.9,.07,2.36,iron);
 [-1.55,.35].forEach(function(z){
  segment(st6,[1.02,.92,z],[1.78,.1,z],.045,steel);
  segment(st6,[1.78,.92,z],[1.78,.1,z],.045,steel);
  bx(st6,1.78,.06,z,.3,.1,.24,iron);});
 bx(st6,1.42,1.14,-1.45,.5,.24,.55,iron);
 bx(st6,1.42,1.34,-1.45,.42,.18,.14,steel);
 bx(st6,1.42,1.34,-1.18,.42,.18,.12,steel);
 segment(st6,[1.42,1.22,-1.05],[1.42,1.22,-.72],.035,steel);
 bx(st6,1.3,1.1,-.35,.62,.14,.8,olive);
 bx(st6,1.3,1.2,-.35,.5,.07,.66,iron);
 segment(st6,[1.18,1.12,.28],[1.6,1.12,.28],.03,steel);
 bx(st6,1.62,1.12,.28,.14,.16,.2,rust);
 bx(st6,1.25,1.09,.62,.44,.1,.34,canvas);
 segment(st6,[1.05,1.7,-1.7],[1.5,2.05,-1.55],.035,steel);
 bx(st6,1.56,2.1,-1.5,.3,.22,.3,S.kitLampMat);
 bx(st6,1.9,.42,-.6,.55,.12,.55,wood);
 [-.18,.18].forEach(function(o){
  bx(st6,1.9+o,.2,-.78,.07,.42,.07,iron);
  bx(st6,1.9+o,.2,-.42,.07,.42,.07,iron);});
 [-1.16,-1.16].forEach(function(x){
  bx(st6,x,.78,-1.5,.3,.62,1.1,olive);
  bx(st6,x,.78,-.2,.3,.62,1.1,slate);
  bx(st6,x,1.13,-1.5,.34,.09,1.16,iron);
  bx(st6,x,1.13,-.2,.34,.09,1.16,iron);});
 var reel=cy(st6,-1.18,.62,1.15,.95,.34,iron,16);
 reel.rotation.z=Math.PI/2;
 var reel2=cy(st6,-1.18,.62,1.15,.55,.4,rust,14);
 reel2.rotation.z=Math.PI/2;
 segment(st6,[-1.02,1.05,1.15],[-1.02,.2,1.15],.04,steel);
 cy(st6,1.15,.34,1.5,.52,.68,rust,12);
 cy(st6,1.15,.72,1.5,.56,.09,iron,12);
 S.kitStages[6]=st6;
 /* ch7: roof light bar, chevrons, reflective strips */
 var st7=stageNode(g,"r101kit_ch7");
 bx(st7,0,2.78,1.32,2.2,.14,.3,iron);
 [-1,-.5,0,.5,1].forEach(function(x){
  bx(st7,x,2.78,1.52,.36,.3,.12,S.kitLampMat);
  bx(st7,x,2.98,1.46,.42,.09,.3,iron);});
 [-.95,.95].forEach(function(x){
  segment(st7,[x,2.72,1.32],[x,2.45,1.05],.045,steel);});
 for(var cv=0;cv<5;cv++){
  var ch1=bx(st7,-.8+cv*.4,.72,-3.02,.42,.16,.05,
   cv%2?amber:rust,0,.6);
  var ch2=bx(st7,-.8+cv*.4,.34,-3.02,.42,.16,.05,
   cv%2?rust:amber,0,-.6);}
 [-1.24,1.24].forEach(function(x){
  for(var rs=0;rs<4;rs++)
   bx(st7,x,.62,-2.1+rs*1.25,.05,.18,.8,
    rs%2?amber:cream);
  bx(st7,x,1.62,2.2,.06,.5,.34,S.kitLampMat);});
 bx(st7,0,2.95,-.4,.4,.32,.4,S.kitLampMat);
 bx(st7,0,2.74,-.4,.5,.12,.5,iron);
 segment(st7,[-1.1,2.6,-2.7],[1.1,2.6,-2.7],.018,iron);
 for(var fj=0;fj<7;fj++)
  bx(st7,-1.02+fj*.34,2.39,-2.7,.24,.4,.03,
   fj%2?cream:amber,fj*.3);
 S.kitStages[7]=st7;
 finish(g,false);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,bench:false,lights:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[6])S.kitStages[6].setEnabled(chapter>=6);
 if(S.kitStages[7])S.kitStages[7].setEnabled(chapter>=7);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  bench:chapter>=6,lights:chapter>=7,
  chapter:chapter};}
function gateReadout(type,dist){
 if(type!=="gate")return null;
 dist=Math.max(0,Number(dist)||0);
 var band=dist<=7?"close":dist<=20?"good":"far";
 var text=band==="close"?
  "gate · "+Math.round(dist)+
   "m from the core, too tight, runners and the truck need room to swing":
  band==="good"?
  "gate · "+Math.round(dist)+
   "m from the core, on the fence line, lanes can funnel through it":
  "gate · "+Math.round(dist)+
   "m from the core, stranded out there, nothing will funnel to it";
 return {band:band,dist:Math.round(dist),text:text};}
function gateEl(){
 var el=document.getElementById("r101gate");
 if(!el){el=document.createElement("div");
  el.id="r101gate";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "top:min(712px,calc(100vh - 94px));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(141,167,124,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);}
 return el;}
function gateTick(){
 var el=gateEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.gate&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var dist=Math.hypot((ghost.x||0)-4,(ghost.z||0)+3);
 var r=gateReadout(ghost.type,dist);
 if(!r){el.style.opacity="0";return}
 var colour=r.band==="close"?"#bc5146":
  r.band==="good"?"#d4b96a":"#8da77c";
 var html="<b style='color:"+colour+"'>Gate</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastGateHTML){
  el.innerHTML=html;S.lastGateHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x-124,PL.z+236);
  var cy2=dy>200;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.land){var dt=Math.hypot(PL.x+356,PL.z-64);
  var ct=dt>560;if(ct!==S.landCulled){
   S.landCulled=ct;
   S.land.setEnabled(!ct);}}}
function yardTick(now){
 var dark=isDark()&&!extrasOff();
 if(S.glowMat)S.glowMat.emissiveColor=
  dark?new BABYLON.Color3(.62,.32,.1):
  new BABYLON.Color3(.24,.12,.04);
 if(S.signMat)S.signMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.66,.52,.28):
  new BABYLON.Color3(0,0,0);
 if(S.beaconMat)S.beaconMat.emissiveColor=
  dark&&S.beacon&&S.yardChapter>=5&&
  Math.floor(now/2000)%2===0?
  new BABYLON.Color3(.7,.54,.3):
  new BABYLON.Color3(0,0,0);
 if(S.winMat)S.winMat.emissiveColor=
  dark&&S.beacon?
  new BABYLON.Color3(.55,.34,.14):
  new BABYLON.Color3(0,0,0);
 if(S.lampMat)S.lampMat.emissiveColor=
  dark&&S.beacon&&Math.floor(now/2600)%2===0?
  new BABYLON.Color3(.9,.35,.25):
  new BABYLON.Color3(0,0,0);
 if(S.kitLampMat)S.kitLampMat.emissiveColor=
  dark&&S.beacon&&S.kitChapter>=7?
  new BABYLON.Color3(.85,.62,.3):
  new BABYLON.Color3(0,0,0);}
function soundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)return;
 var now=Date.now();
 var d=Math.hypot(PL.x-124,PL.z+236);
 if(d<18&&now-S.lastSoundAt>30000){
  S.lastSoundAt=now;
  playSample("hitwood",clamp(.2-d*.008,.05,.2));}
 var dt=Math.hypot(PL.x+356,PL.z-64);
 if(dt<130&&now-S.lastLandAt>34000){
  S.lastLandAt=now;
  playSample("wind",clamp(.18-dt*.0011,.04,.18));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)gateTick();}
 catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF100&&
      DF100.state().ready))return;
 S.ready=true;
 buildYard();buildLand();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.land)buildLand();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF101B={refreshYard:refreshYard,
 stacksFor:stacksFor,refreshKit:refreshKit,
 gateReadout:gateReadout,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","gate","kitOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();},
 state:function(){return {ready:S.ready,
  yard:!!S.yard,yardParts:S.yardParts,
  yardChapter:S.yardChapter,stacksOn:S.stacksOn,
  yardCulled:S.yardCulled,land:!!S.land,
  landParts:S.landParts,landCulled:S.landCulled,
  kit:!!S.kit,kitParts:S.kitParts,
  kitChapter:S.kitChapter,errors:S.errors};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 101 wiring: panel section, R101 save trailer, proof. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 saveWrapped:false,tick:0};
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function checksum(str){var h=5381;
 for(var i=0;i<str.length;i++)
  h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);}
function esc(s){if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;}catch(e){return false}}
function aState(){try{return window.DF101A?DF101A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF101B?DF101B.state():{}}
 catch(e){return {}}}
var EXPECTED=["~R40~","~R42~","~R45~","~R48~","~R50~",
 "~R51~","~R52~","~R53~","~R54~","~R55~","~R56~",
 "~R57~","~R58~","~R59~","~R60~","~R61~","~R62~",
 "~R63~","~R64~","~R65~","~R66~","~R67~","~R68~",
 "~R69~","~R70~","~R71~","~R72~","~R73~","~R74~",
 "~R75~","~R76~","~R77~","~R78~","~R79~","~R80~",
 "~R81~","~R82~","~R83~","~R84~","~R85~","~R86~",
 "~R87~","~R88~","~R89~","~R90~","~R91~","~R92~",
 "~R93~","~R94~","~R95~","~R96~","~R97~","~R98~",
 "~R99~","~R100~","~R101~"];
function auditSaveChain(code){
 code=String(code||"");
 var missing=[],duplicated=[],positions=[];
 EXPECTED.forEach(function(marker){
  var first=code.indexOf(marker);
  var count=code.split(marker).length-1;
  if(first<0)missing.push(marker);
  if(count>1)duplicated.push(marker);
  positions.push(first);});
 var ordered=true,last=-1;
 positions.forEach(function(pos){
  if(pos>=0){if(pos<last)ordered=false;last=pos;}});
 var finalOk=false,tail=code.split("~R101~");
 if(tail.length>1){
  var parts=tail[tail.length-1]
   .replace(/\s+/g,"").split("~");
  finalOk=parts.length>=2&&checksum(parts[0])===parts[1];}
 var ok=code.length>0&&!missing.length&&
  !duplicated.length&&ordered&&finalOk;
 var problems=[];
 if(missing.length)problems.push("missing "+missing.join(" "));
 if(duplicated.length)
  problems.push("duplicated "+duplicated.join(" "));
 if(!ordered)problems.push("markers out of order");
 if(!finalOk)problems.push("final checksum invalid");
 return {ok:ok,length:code.length,
  markers:EXPECTED.length-missing.length,
  expected:EXPECTED.length,missing:missing,
  duplicated:duplicated,ordered:ordered,finalOk:finalOk,
  text:ok?"chain complete, "+EXPECTED.length+
   " trailers in order, final checksum valid":
   problems.join("; ")||"empty code"};}
function sectionHTML(idPrefix){
 var a=aState(),b=bState(),auditText="not ready";
 try{if(!S.saveWrapped)wrapSave();}catch(e){}
 try{if(window.DF&&DF.exportSave)
  auditText=auditSaveChain(DF.exportSave()).text;}
 catch(e){}
 return "<div id='"+idPrefix+"101' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>THIRTEENTH MORNING · SAWMILL "+
  "· OBSERVATORY · ROUND 101</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Thirteenth-morning plate "+
  (a.morning?"ON":"OFF")+
  " · shown "+(a.morningShown||0)+" thirteenth mornings"+
  (a.lastMorningText?" · "+esc(a.lastMorningText):"")+
  (a.morningVisible?", showing now":"")+"<br>"+
  "Day-thirteen checkpoint "+
  (a.thirteenDay?"ON":"OFF")+" · "+
  (a.thirteenSaves||0)+" saved, first light of day 13"+
  (a.thirteenPending?", one pending":"")+"<br>"+
  "Laptop display-shift guard "+
  (a.displayGuard?"ON":"OFF")+
  " · "+(a.displaySaves||0)+" dock/display checkpoints"+
  (a.lastDisplayText?"<br>"+esc(a.lastDisplayText):"")+
  "<br>Chapter sawmill chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.stacksOn||0)+
  "/12 log stacks (stored wood)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Observatory far horizon · "+
  (b.landParts||0)+" parts, faceted dome, telescope, "+
  "dish, beacon "+(a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, fold-out workbench at chapter 6, "+
  "light bar and chevrons at 7, now chapter "+
  Math.max(1,b.kitChapter||1)+"<br>"+
  "Gate whisper "+
  (a.gate?"ON":"OFF")+
  " while placing gates<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r101='morning'>Morning plate "+
  (a.morning?"off":"on")+"</button>"+
  "<button data-r101='thirteenDay'>Day-thirteen checkpoint "+
  (a.thirteenDay?"off":"on")+"</button>"+
  "<button data-r101='displayGuard'>Display guard "+
  (a.displayGuard?"off":"on")+"</button>"+
  "<button data-r101='sounds'>Sawmill sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r101='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r101='gate'>Gate whisper "+
  (a.gate?"off":"on")+"</button>"+
  "<button data-r101='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r101='copyreport'>Copy round 101 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r101]").forEach(
  function(btn){var act=btn.getAttribute("data-r101");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="copyreport"){
     if(window.DF101A)DF101A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF101A)DF101A.setPrefs(next);
    if(window.DF101B)DF101B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"101"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"101");
   if(old)old.remove();injectInto(c,pair[1]);});}
function watchPanels(){
 var body=document.getElementById("r42panelBody");
 if(body&&!S._panelObs){
  S._panelObs=new MutationObserver(function(){
   injectInto(body,"panel")});
  S._panelObs.observe(body,{childList:true});
  injectInto(body,"panel");}
 var sheet=document.getElementById("sheetBody");
 if(sheet&&!S._sheetObs){
  S._sheetObs=new MutationObserver(function(){
   if(document.getElementById("setQual")||
      document.getElementById("saveCode"))
    injectInto(sheet,"sheet")});
  S._sheetObs.observe(sheet,{childList:true});}}
function trailerData(){var a=aState();
 return {v:1,morning:!!a.morning,
  thirteenDay:!!a.thirteenDay,
  displayGuard:!!a.displayGuard,
  sounds:!!a.sounds,beacon:!!a.beacon,
  gate:!!a.gate,kitOn:!!a.kitOn,
  thirteenSaves:a.thirteenSaves||0,
  morningShown:a.morningShown||0,
  displaySaves:a.displaySaves||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF101A)DF101A.setPrefs(data);
 if(window.DF101B)DF101B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF100&&DF100.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R101~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R101~");
  var core=parts[0].replace(/\s+/g,"");
  var ok=origImport(core);if(!ok)return ok;
  if(parts.length>1){
   var tail=parts[1].replace(/\s+/g,"").split("~");
   try{if(tail.length<2||checksum(tail[0])!==tail[1])
     throw Error("trailer checksum");
    var data=JSON.parse(decodeURIComponent(
     escape(atob(tail[0]))));
    if(!applyTrailer(data))throw Error("trailer version");
   }catch(e){toast("<b>Save repaired.</b><br>Run loaded; "+
     "the Round 101 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF100&&
      DF100.state().ready&&window.DF101A&&window.DF101B&&
      DF101B.state().ready))return;
 S.ready=true;
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF101A)DF101A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest101/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("thirteenth-morning-plate",function(){
  var core=DF101A.morningDecision(13,"day",20,.3,9,9,9,
   true,false);
  var stores=DF101A.morningDecision(13,"day",20,.9,2,9,9,
   true,false);
  var meds=DF101A.morningDecision(13,"day",20,.9,9,9,1,
   true,false);
  var full=DF101A.morningDecision(13,"day",20,.9,9,9,9,
   true,false);
  var late=DF101A.morningDecision(13,"day",140,.9,9,9,9,
   true,false);
  var day12=DF101A.morningDecision(12,"day",20,.9,9,9,9,
   true,false);
  var night=DF101A.morningDecision(13,"night",20,.9,9,9,9,
   true,false);
  return core.show&&stores.show&&meds.show&&
   full.show&&
   core.title.indexOf("Core")>=0&&
   stores.title.indexOf("Stores")>=0&&
   meds.title.indexOf("Medicine")>=0&&
   !late.show&&!day12.show&&!night.show?
   "Day 13 morning only, core, stores and medicine "+
   "read in the title, then it leaves":false;});
 step("day-thirteen-checkpoint",function(){
  var dawn=DF101A.thirteenDecision(13,"day",false,true,
   false,false);
  var again=DF101A.thirteenDecision(13,"day",true,true,
   false,false);
  var before=DF101A.thirteenDecision(12,"day",false,true,
   false,false);
  var night=DF101A.thirteenDecision(13,"night",false,true,
   false,false);
  var busy=DF101A.thirteenDecision(13,"day",false,true,
   false,true);
  var susp=DF101A.thirteenDecision(13,"day",false,true,
   true,false);
  return dawn.save&&!again.save&&!before.save&&
   !night.save&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone?
   "once at first light of day 13, "+
   "busy and suspended postpone":false;});
 step("laptop-display-shift-guard",function(){
  var drag=DF101A.displayDecision(1.05,.02,true,false,
   false,true,9999,false);
  var dock=DF101A.displayDecision(1.6,.5,true,false,
   false,true,9999,false);
  var busy=DF101A.displayDecision(1.6,.5,true,false,
   true,true,9999,false);
  var susp=DF101A.displayDecision(1.6,.5,true,true,
   false,true,9999,false);
  var recent=DF101A.displayDecision(1.6,.5,true,false,
   false,true,60,false);
  var off=DF101A.displayDecision(1.6,.5,true,false,
   false,false,9999,false);
  var hidden=DF101A.displayDecision(1.6,.5,true,false,
   false,true,9999,true);
  return !drag.save&&dock.save&&
   dock.reason.indexOf("x1.60")>=0&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone&&
   !recent.save&&!off.save&&!hidden.save?
   "checkpoints after a settled dock/display shift, "+
   "small drags and hidden tab ignored":false;});
 step("chapter-sawmill",function(){
  var f1=DF101B.refreshYard(0,1);
  var f3=DF101B.refreshYard(25,3);
  var f5=DF101B.refreshYard(110,5);
  DF101B.refreshYard();
  var b=DF101B.state();
  return b.yard&&f5.parts>=150&&
   f1.stacks===0&&f3.stacks===6&&f5.stacks===12&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   f5.parts+" parts at full stores, log stacks "+
   "track stored wood 0/6/12, chapters 2-5 add stages":
   false;});
 step("observatory",function(){
  var b=DF101B.state();
  return b.land&&b.landParts>=240?
   b.landParts+" parts far horizon, terraced hill, "+
   "faceted dome, telescope and dish":false;});
 step("truck-kit",function(){
  var t1=DF101B.refreshKit(1);
  var t6=DF101B.refreshKit(6);
  var t7=DF101B.refreshKit(7);
  DF101B.refreshKit();
  var b=DF101B.state();
  return b.kit&&b.kitParts>=50&&
   !t1.bench&&t6.bench&&!t6.lights&&t7.lights&&
   t7.parts>t6.parts&&t6.parts>t1.parts?
   b.kitParts+" parts on the truck; fold-out "+
   "workbench at chapter 6, light bar at 7":false;});
 step("gate-whisper",function(){
  var close=DF101B.gateReadout("gate",4);
  var good=DF101B.gateReadout("gate",14);
  var far=DF101B.gateReadout("gate",28);
  var wall=DF101B.gateReadout("wall",14);
  return close.band==="close"&&good.band==="good"&&
   far.band==="far"&&wall===null?
   close.text+" | "+far.text+
   "; silent for other builds":false;});
 step("export-chain-r101",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R101 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r101proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 101 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 101\n"+JSON.stringify(DF101.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF101={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,morning:a.morning,
   morningVisible:a.morningVisible,
   morningShown:a.morningShown,
   thirteenSaves:a.thirteenSaves,
   displaySaves:a.displaySaves,
   lastDisplayText:a.lastDisplayText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,stacksOn:b.stacksOn,
   yardCulled:b.yardCulled,
   land:b.land,
   landParts:b.landParts,
   landCulled:b.landCulled,
   kit:b.kit,kitParts:b.kitParts,
   kitChapter:b.kitChapter,
   saveWrapped:S.saveWrapped,
   errors:S.errors+(a.errors||0)+(b.errors||0),
   proof:S.proof};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 102: fourteenth-morning plate, day-fourteen
   checkpoint autosave, laptop power-source guard. DF102A. */
(function(){
"use strict";
var S={ready:false,errors:0,morning:true,
 fourteenDay:true,powerGuard:true,sounds:true,
 beacon:true,spikes:true,kitOn:true,
 fourteenSaves:0,morningShown:0,powerSaves:0,
 morningSince:0,wasMorning:false,morningVisible:false,
 morningCounted:false,fourteenDone:false,pendingAt:0,
 powerPendingAt:0,lastPowerAt:0,lastPowerText:"",
 lastMorningText:"",batt:null,battCharging:null,
 powerChanged:false,powerFrom:"",powerTo:""};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r102")||"null");
 if(p){["morning","fourteenDay","powerGuard","sounds",
  "beacon","spikes","kitOn"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["fourteenSaves","morningShown","powerSaves"].forEach(
   function(k){if(typeof p[k]==="number")S[k]=p[k]});
  if(S.fourteenSaves>0)S.fourteenDone=true;}}
catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted||!S.sounds)return false;
 try{var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;}catch(e){return false}}
function storePrefs(){try{localStorage.setItem(
 "deadfrequency.r102",JSON.stringify({
  morning:S.morning,fourteenDay:S.fourteenDay,
  powerGuard:S.powerGuard,sounds:S.sounds,
  beacon:S.beacon,spikes:S.spikes,
  kitOn:S.kitOn,fourteenSaves:S.fourteenSaves,
  morningShown:S.morningShown,
  powerSaves:S.powerSaves}))}catch(e){}}
function refreshSections(){try{if(window.DF102&&
 DF102.refreshSections)DF102.refreshSections()}catch(e){}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 return r?Math.max(0,Number(r[k])||0):0;}
/* ===== fourteenth morning: fuel, magazines, fever ===== */
function morningDecision(day,phase,elapsed,genFuel,
 ammo,infection,playing,busy){
 if(!playing)return {show:false,reason:"not in a run"};
 if(day!==14)return {show:false,reason:"fourteenth morning only"};
 if(phase!=="day")
  return {show:false,reason:"morning only"};
 if(busy)return {show:false,reason:"sheet or modal open"};
 if(elapsed>100)
  return {show:false,reason:"morning window closed"};
 genFuel=Math.max(0,Number(genFuel)||0);
 ammo=Math.max(0,Number(ammo)||0);
 infection=clamp(Number(infection)||0,0,100);
 var title,text;
 if(genFuel<2){
  title="Generator dry · lights before walls";
  text="Two weeks in, the generator tank is nearly "+
   "empty. Run fuel today: floodlights, turrets and "+
   "the medbay all go dark together without it.";}
 else if(ammo<40){
  title="Magazines light · count every round";
  text="Ammo will not cover a long night fourteen. "+
   "Sweep the ordnance depot and police post, craft "+
   "what you can, and let spikes and wire do the work.";}
 else if(infection>25){
  title="Fever creeping · treat it before dusk";
  text="Infection is climbing. Rest, eat, use the "+
   "medbay and cure samples now; fighting tonight "+
   "with a fever is how runs end quietly.";}
 else{
  title="Two weeks standing · make it three";
  text="Fuel, magazines and health all hold. Repair "+
   "the weak lane, bank a surplus in storage, and "+
   "let night fourteen spend itself on your walls.";}
 return {show:true,title:title,text:text};}
function morningEl(){
 var el=document.getElementById("r102morning");
 if(!el){el=document.createElement("div");
  el.id="r102morning";el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:14px;"+
   "bottom:252px;z-index:6;pointer-events:none;"+
   "opacity:0;transition:opacity .35s;"+
   "max-width:min(304px,74vw);"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(141,167,124,.55);"+
   "border-left:3px solid #8da77c;border-radius:2px;"+
   "padding:9px 13px;color:#e2dfd3;"+
   "font:500 13.5px 'IBM Plex Sans',sans-serif;"+
   "line-height:1.45";
  document.body.appendChild(el);}
 return el;}
function morningTick(){
 var el=morningEl();
 var playing=!!(window.G&&G.playing&&!G.menuOrbit);
 var inMorning=playing&&G.day===14&&G.phase==="day";
 if(inMorning&&!S.wasMorning){
  S.morningSince=Date.now();S.morningCounted=false;}
 S.wasMorning=inMorning;
 if(!playing){el.style.opacity="0";
  S.morningVisible=false;return;}
 var elapsed=S.morningSince?
  (Date.now()-S.morningSince)/1000:999;
 var infection=G.player?G.player.infection:0;
 var d=morningDecision(G.day,G.phase,elapsed,
  Math.max(0,Number(G.genFuel)||0),resNow("ammo"),
  infection,true,!!(G.sheetOpen||G.modalOpen));
 if(!S.morning||!d.show){el.style.opacity="0";
  S.morningVisible=false;return;}
 var html="<b style='color:#cfe0bd;"+
  "letter-spacing:.14em;text-transform:uppercase;"+
  "font-family:'Barlow Condensed',sans-serif;"+
  "font-size:13px'>Fourteenth morning · "+
  esc(d.title)+"</b><br>"+esc(d.text);
 if(el.innerHTML!==html)el.innerHTML=html;
 if(!S.morningCounted){
  S.morningCounted=true;S.morningShown++;
  S.lastMorningText=d.title;storePrefs();
  playSample("static",.06);}
 el.style.opacity=".94";S.morningVisible=true;}
/* ===== day-fourteen checkpoint: two full weeks ===== */
function fourteenDecision(day,phase,already,playing,
 suspended,busy){
 day=Math.max(0,Number(day)||0);
 if(!playing)return {save:false,reason:"not in a run"};
 if(day!==14)
  return {save:false,reason:"fourteenth morning only"};
 if(phase!=="day")
  return {save:false,reason:"checkpoint at first light"};
 if(already)return {save:false,
  reason:"day-fourteen checkpoint already saved"};
 if(suspended)return {save:false,postpone:true,
  reason:"checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"checkpoint postponed, sheet or modal open"};
 return {save:true,reason:"fourteen days standing, "+
  "checkpoint at first light"};}
function suspendedNow(){
 try{return !!(window.DF42&&
  DF42.state().suspended)}catch(e){return false}}
function fourteenTick(){
 if(!(window.G&&G.playing))return;
 if(G.day<14)S.fourteenDone=false;
 var busy=!!(G.sheetOpen||G.modalOpen);
 var suspended=suspendedNow();
 var now=Date.now();
 var d=fourteenDecision(G.day,G.phase,S.fourteenDone,
  true,suspended,busy);
 if(!S.fourteenDay){S.pendingAt=0;return;}
 if(d.save&&!S.pendingAt)S.pendingAt=now+2500;
 if(S.pendingAt&&now>=S.pendingAt){
  var d2=fourteenDecision(G.day,G.phase,S.fourteenDone,
   true,suspended,busy);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("day-fourteen")!==false)}catch(e){}
   if(ok){S.fourteenSaves++;S.fourteenDone=true;
    S.pendingAt=0;playSample("static",.12);
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+3000;
  else S.pendingAt=0;}}
/* ===== laptop power-source guard: plug in, unplug.
   A charger connect or disconnect mid-run often comes
   with a GPU power-state flip, a brightness jump and
   sometimes a driver reset. Checkpoint once the change
   lands, at most twice an hour. Browsers without the
   Battery API simply never fire it. */
function powerDecision(changed,playing,suspended,busy,
 enabled,sinceLastSec,hidden){
 if(!enabled)return {save:false,reason:"guard off"};
 if(!playing)return {save:false,reason:"not in a run"};
 if(hidden)return {save:false,
  reason:"tab hidden, power change noted only"};
 if(!changed)return {save:false,
  reason:"power source steady"};
 if(sinceLastSec<1800)return {save:false,
  reason:"power checkpoint saved recently"};
 if(suspended)return {save:false,postpone:true,
  reason:"power checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"power checkpoint postponed, sheet or modal open"};
 return {save:true,
  reason:"power source changed, checkpoint saved"};}
function watchBattery(){
 if(S.batt||!navigator.getBattery)return;
 try{navigator.getBattery().then(function(b){
  S.batt=b;S.battCharging=!!b.charging;
  b.addEventListener("chargingchange",function(){
   var nowCharging=!!b.charging;
   if(nowCharging===S.battCharging)return;
   S.powerFrom=S.battCharging?"plugged in":"on battery";
   S.powerTo=nowCharging?"plugged in":"on battery";
   S.battCharging=nowCharging;
   S.powerChanged=true;});
 }).catch(function(){});}catch(e){}}
function powerTick(){
 watchBattery();
 var now=Date.now();
 if(S.powerPendingAt&&now>=S.powerPendingAt){
  var busy=!!(window.G&&(G.sheetOpen||G.modalOpen));
  var d=powerDecision(true,
   !!(window.G&&G.playing),suspendedNow(),busy,
   S.powerGuard,(now-S.lastPowerAt)/1000,
   document.hidden);
  if(d.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("power-source")!==false)}catch(e){}
   if(ok){S.powerSaves++;S.powerPendingAt=0;
    S.lastPowerAt=now;S.powerChanged=false;
    S.lastPowerText="went from "+S.powerFrom+
     " to "+S.powerTo;
    playSample("static",.12);
    storePrefs();refreshSections();
    if(window.toast)toast(
     "<b>Power source changed.</b><br>"+
     esc(S.lastPowerText)+
     ". The run is checkpointed either way.",5600);}
   else S.powerPendingAt=now+8000;}
  else if(d.postpone)S.powerPendingAt=now+3000;
  else{S.powerPendingAt=0;S.powerChanged=false;}
  return;}
 if(!S.powerChanged)return;
 var d2=powerDecision(true,
  !!(window.G&&G.playing),suspendedNow(),
  !!(window.G&&(G.sheetOpen||G.modalOpen)),
  S.powerGuard,(now-S.lastPowerAt)/1000,
  document.hidden);
 if(d2.save||d2.postpone)S.powerPendingAt=now+600;
 else S.powerChanged=false;}
function copyReport(){
 var a=window.DF102A?DF102A.state():{};
 var b=window.DF102B?DF102B.state():{};
 var text="Dead Frequency round 102 report\n"+
  "Fourteenth-morning plate "+
  (a.morning?"on":"off")+", shown "+
  (a.morningShown||0)+" fourteenth mornings"+
  (a.lastMorningText?" ("+a.lastMorningText+")":"")+
  "\nDay-fourteen checkpoints saved: "+
  (a.fourteenSaves||0)+" (once, first light of day 14)"+
  "\nLaptop power-source guard "+
  (a.powerGuard?"on":"off")+", "+(a.powerSaves||0)+
  " plug/unplug checkpoints"+
  (a.lastPowerText?" ("+a.lastPowerText+")":"")+
  "\nChapter dye works chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.vatsOn||0)+
  "/12 dye vats filled (cure samples)"+
  "\nWindmill ridge parts: "+(b.landParts||0)+
  "\nTruck kit parts: "+(b.kitParts||0)+
  ", roof solar kit at chapter 6, "+
  "rear rack and ladder at 7"+
  "\nSpike whisper while placing spike strips"+
  "\nDeploy bundle prepared for GitHub Pages.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 102 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}
function tick(){morningTick();fourteenTick();powerTick();}
window.DF102A={morningDecision:morningDecision,
 fourteenDecision:fourteenDecision,
 powerDecision:powerDecision,
 copyReport:copyReport,tick:tick,
 setPrefs:function(p){if(!p)return;
  ["morning","fourteenDay","powerGuard","sounds",
   "beacon","spikes","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["fourteenSaves","morningShown","powerSaves"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(S.fourteenSaves>0)S.fourteenDone=true;
  if(!S.morning){var el=document.getElementById(
   "r102morning");if(el)el.style.opacity="0";}
  storePrefs();},
 state:function(){return {morning:S.morning,
  fourteenDay:S.fourteenDay,powerGuard:S.powerGuard,
  sounds:S.sounds,beacon:S.beacon,
  spikes:S.spikes,kitOn:S.kitOn,
  morningVisible:S.morningVisible,
  morningShown:S.morningShown,
  lastMorningText:S.lastMorningText||null,
  fourteenSaves:S.fourteenSaves,
  fourteenPending:!!S.pendingAt,
  powerSaves:S.powerSaves,
  powerPending:!!S.powerPendingAt,
  batteryApi:!!S.batt,
  lastPowerText:S.lastPowerText||null,
  errors:S.errors};}};
})();
;
/* Round 102 continued: chapter dye works, windmill
   ridge, truck solar/rack kit, spike whisper. DF102B. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 spikes:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,vats:[],vatsOn:-1,
 signMat:null,beaconMat:null,glowMat:null,
 yardCulled:false,land:null,landParts:0,
 landCulled:false,lampMat:null,winMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 kitLampMat:null,lastSpikeHTML:"",lastSoundAt:0,
 lastLandAt:0,frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r102")||"null");
 if(p)["sounds","beacon","spikes","kitOn"]
  .forEach(function(k){
   if(p[k]===false)S[k]=false});}catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted||!S.sounds)return false;
 try{var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;}catch(e){return false}}
function chapterNow(){var ch=window.G&&G.quests?
 Number(G.quests.chapter):1;
 return clamp(Math.round(ch)||1,1,7);}
function extrasOff(){try{return !!(window.DF54&&
 DF54.state().extrasOff)}catch(e){return false}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 if(!r){try{r=typeof RS!=="undefined"?RS:null}catch(e){}}
 return r?Math.max(0,Number(r[k])||0):0;}
function isDark(){return !!(window.G&&(G.phase==="dusk"||
 G.phase==="night"));}
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null){m.alpha=alpha;m.backFaceCulling=false}
 return m;}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r102bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r102cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;}
function segment(parent,a,b,thick,m){
 var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
 var len=Math.hypot(dx,dy,dz);
 var seg=bx(parent,(a[0]+b[0])/2,(a[1]+b[1])/2,
  (a[2]+b[2])/2,thick,thick,len,m,Math.atan2(dx,dz),0);
 seg.rotation.x=-Math.asin(clamp(dy/len,-1,1));
 return seg;}
function finish(g,freezeStatic){
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.computeWorldMatrix(true);
   m.refreshBoundingInfo();
   if(freezeStatic){
    m.doNotSyncBoundingInfo=true;
    if(m.metadata!=="r102moving")
     m.freezeWorldMatrix();}
  }catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){return m.isEnabled()}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
function dyeVat(parent,x,z,iron,wood,dye,seed){
 var n=stageNode(parent,"r102vat");
 n.position.set(x,0,z);n.rotation.y=seed*.07;
 cy(n,0,.55,0,1.7,1.1,iron,14,1.5);
 cy(n,0,1.12,0,1.78,.12,wood,14);
 var fill=cy(n,0,1.02,0,1.42,.1,dye,14);
 fill.metadata="r102moving";
 [-.95,.95].forEach(function(o){
  bx(n,o,.5,0,.12,1,.12,wood);});
 segment(n,[-.6,1.15,-.4],[.7,1.5,.5],.05,wood);
 bx(n,.78,1.52,.55,.3,.08,.24,wood);
 return fill;}
function vatsFor(cure){var n=Number(cure)||0;
 return n>=24?12:n>=20?11:n>=16?10:n>=13?9:
  n>=10?8:n>=8?7:n>=6?6:n>=5?5:
  n>=4?4:n>=3?3:n>=2?2:n>=1?1:0;}
function clothRack(parent,x,z,ry,wood,cloths){
 var n=stageNode(parent,"r102rack");
 n.position.set(x,0,z);n.rotation.y=ry||0;
 [-1.9,1.9].forEach(function(o){
  bx(n,o,1.15,0,.12,2.3,.12,wood);
  bx(n,o,.06,-.4,.12,.12,.9,wood);});
 bx(n,0,2.28,0,4,.1,.1,wood);
 bx(n,0,1.5,0,4,.07,.07,wood);
 for(var i=0;i<5;i++){
  var c=bx(n,-1.55+i*.78,1.82,0,.62,.92,.04,
   cloths[i%cloths.length],(i%2?.06:-.05));
  bx(n,-1.55+i*.78,1.34,0,.62,.1,.05,
   cloths[(i+2)%cloths.length]);}
 return n;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r102yard",scene);
 var wood=mat("r102y_wood","#7a5c3a"),
  darkWood=mat("r102y_dwood","#4c3a28"),
  steel=mat("r102y_steel","#6a7370"),
  iron=mat("r102y_iron","#2e3436"),
  olive=mat("r102y_olive","#596348"),
  sage=mat("r102y_sage","#8da77c"),
  cream=mat("r102y_cream","#e3dcc4"),
  canvas=mat("r102y_canvas","#8a7f63"),
  gravel=mat("r102y_gravel","#6b6a60"),
  indigo=mat("r102y_indigo","#2c3e63"),
  madder=mat("r102y_madder","#8a3324"),
  weld=mat("r102y_weld","#c8a83a"),
  teal=mat("r102y_teal","#2e5c5c"),
  plum=mat("r102y_plum","#5c3a4e");
 S.glowMat=mat("r102y_glow","#e8a05a","#000000");
 bx(g,0,.07,0,20,.14,15,gravel);
 bx(g,-3,.15,3,8,.06,5,mat("r102y_stain","#3a4450"));
 /* dye shed: brick-red walls, open front, slate roof */
 bx(g,-2,2.7,-6,13,5.4,.3,mat("r102y_brick","#7d4636"));
 [-8.4,4.4].forEach(function(x){
  bx(g,x,2.7,-3,.3,5.4,6.2,wood);});
 for(var rp=0;rp<6;rp++){
  var roof=bx(g,-7.4+rp*2.2,5.95,-3,2.35,.14,7.6,
   rp%2?iron:steel);
  roof.rotation.z=.11;}
 bx(g,-2,5.25,.15,13.2,.45,.3,darkWood);
 [-8.4,-5.2,-2,1.2,4.4].forEach(function(x){
  bx(g,x,2.55,.1,.24,5.1,.24,darkWood);});
 bx(g,-5.5,3.6,-5.8,2,1.6,.12,S.glowMat);
 bx(g,1.5,3.6,-5.8,2,1.6,.12,teal);
 bx(g,-2,1.15,-4.6,7,.16,1.6,wood);
 for(var jr=0;jr<8;jr++)
  cy(g,-4.9+jr*.85,1.5,-4.6,.42,.55,
   [indigo,madder,weld,teal][jr%4],10);
 cy(g,5.9,3.4,-5.2,.8,6.8,iron,12);
 cy(g,5.9,6.9,-5.2,1,.3,steel,12);
 /* twelve vats in two rows, fill tracks cure samples */
 var dyes=[indigo,madder,weld,teal,plum,sage];
 S.vats=[];
 for(var v=0;v<12;v++){
  var vx=-7.6+(v%6)*2.55,vz=v<6?2.6:5.6;
  S.vats.push(dyeVat(g,vx,vz,iron,wood,
   dyes[v%dyes.length],v));}
 clothRack(g,7.6,3.4,.5,wood,[indigo,cream,madder]);
 clothRack(g,7.2,-1.4,.5,wood,[weld,teal,cream]);
 for(var br=0;br<6;br++){
  cy(g,-8.6+(br%3)*1.3,.62,-1.8+Math.floor(br/3)*1.5,
   1.05,1.24,br%2?wood:olive,12);
  cy(g,-8.6+(br%3)*1.3,1.28,-1.8+Math.floor(br/3)*1.5,
   1.12,.1,iron,12);}
 for(var fp=0;fp<12;fp++)
  bx(g,-9.4+fp*1.72,.55,7.2,.13,1.1,.13,
   fp%2?olive:wood);
 bx(g,0,1.02,7.2,19,.09,.09,wood);
 /* ch2: second drying line, pigment shelf, hand cart */
 var st2=stageNode(g,"r102yard_ch2");
 clothRack(st2,-5.5,-.6,-.25,wood,[plum,sage,cream]);
 bx(st2,3.4,1.5,-5.5,3.2,.12,.7,wood);
 bx(st2,3.4,2.2,-5.5,3.2,.12,.7,wood);
 for(var pg=0;pg<7;pg++){
  bx(st2,2.1+pg*.45,1.78,-5.5,.36,.42,.5,
   dyes[pg%dyes.length]);
  cy(st2,2.1+pg*.45,2.45,-5.5,.3,.4,
   dyes[(pg+3)%dyes.length],9);}
 bx(st2,6.8,.55,1.8,1.7,.12,1.1,wood,.4);
 [-.55,.55].forEach(function(o){
  var wh=cy(st2,6.8+o,.42,2.35,.8,.1,iron,14);
  wh.rotation.z=Math.PI/2;});
 segment(st2,[6.2,.6,1.5],[5.2,1.1,.6],.05,steel);
 segment(st2,[7.4,.6,1.5],[6.4,1.1,.6],.05,steel);
 bx(st2,6.8,.85,1.8,1.2,.5,.8,canvas,.4);
 S.yardStages[2]=st2;
 /* ch3: lit sign, lanterns, steam pipes, rinse trough */
 var st3=stageNode(g,"r102yard_ch3");
 S.signMat=mat("r102y_sign","#c8b98a","#000000");
 bx(st3,-2,4.55,.42,6.4,.85,.14,darkWood);
 for(var lt=0;lt<9;lt++)
  bx(st3,-4.6+lt*.65,4.55,.52,.4,.5,.05,S.signMat);
 [-8.2,4.2].forEach(function(x){
  bx(st3,x,3.1,.5,.14,1.6,.14,iron);
  bx(st3,x,4.05,.5,.4,.52,.4,S.glowMat);
  bx(st3,x,4.4,.5,.54,.12,.54,iron);});
 segment(st3,[5.9,5.6,-5.2],[5.9,3.2,-1],.09,steel);
 segment(st3,[5.9,3.2,-1],[-6,3.2,-1],.09,steel);
 for(var dp=0;dp<5;dp++)
  segment(st3,[-5+dp*2.4,3.2,-1],[-5+dp*2.4,1.7,-.4],
   .05,steel);
 bx(st3,2.8,.5,-.6,3.6,1,1.3,steel);
 bx(st3,2.8,1.04,-.6,3.3,.1,1.05,teal);
 S.yardStages[3]=st3;
 /* ch4: mordant store, press, extra racks, water butt */
 var st4=stageNode(g,"r102yard_ch4");
 bx(st4,8.3,1.5,-4.6,3,3,3.4,olive);
 var st4roof=bx(st4,8.3,3.2,-4.6,3.4,.35,3.8,iron);
 st4roof.rotation.z=-.1;
 bx(st4,8.3,1.3,-2.85,1.2,2.4,.12,darkWood);
 bx(st4,7.2,2.2,-2.85,.8,.9,.1,S.glowMat);
 bx(st4,-8.4,.9,4.6,1.4,1.8,1.1,iron);
 bx(st4,-8.4,2,4.6,1.1,.35,.9,steel);
 segment(st4,[-8.4,2.2,4.6],[-7.2,2.9,4.6],.05,steel);
 cy(st4,-8.4,2.95,4.6,.22,.22,wood,8);
 clothRack(st4,1.5,7.9,0,wood,[madder,indigo,weld]);
 cy(st4,9,1,-.2,1.5,2,wood,14);
 cy(st4,9,2.05,-.2,1.58,.12,iron,14);
 S.yardStages[4]=st4;
 /* ch5: beacon mast, banner line, pigment garden */
 var st5=stageNode(g,"r102yard_ch5");
 S.beaconMat=mat("r102y_beacon","#f2d49a","#000000");
 bx(st5,-9.2,3.4,-6.2,.16,6.8,.16,steel);
 bx(st5,-9.2,7.05,-6.2,.55,.55,.55,S.beaconMat);
 bx(st5,-9.2,7.42,-6.2,.72,.12,.72,iron);
 segment(st5,[-9.2,6.4,-6.2],[4.4,5.6,.2],.018,iron);
 for(var bn=0;bn<8;bn++){
  var t=bn/7;
  bx(st5,-8.6+t*12.2,6.05-t*.75,-5.7+t*5.5,
   .55,.75,.04,dyes[bn%dyes.length],.45);}
 bx(st5,6.4,.35,6.6,4.6,.7,2.2,darkWood);
 for(var gd=0;gd<10;gd++){
  cy(st5,4.6+(gd%5)*.95,.95,6.1+Math.floor(gd/5)*1,
   .5,.55,dyes[gd%dyes.length],8,.2);}
 cy(st5,-1,1.25,8.6,.85,1.1,cream,12);
 S.yardStages[5]=st5;
 g.position.set(-52,0,148);g.rotation.y=.42;
 finish(g,true);S.yard=g;refreshYard();}
function refreshYard(forceCure,forceChapter){
 if(!S.yard)return {parts:0,vats:0};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 var cure=forceCure!=null?forceCure:resNow("cure");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);});
 var vats=vatsFor(cure);
 S.vats.forEach(function(b,i){
  b.setEnabled(i<vats)});
 S.yardChapter=chapter;S.vatsOn=vats;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,vats:vats,
  chapter:chapter};}
function pine(parent,x,y,z,scale,trunk,leaf){
 var n=stageNode(parent,"r102pine");
 n.position.set(x,y,z);n.scaling.setAll(scale);
 cy(n,0,1.6,0,.42,3.2,trunk,8);
 cy(n,0,4.2,0,2.6,3.4,leaf,9,.5);
 cy(n,0,6.1,0,1.8,2.8,leaf,9,.28);
 cy(n,0,7.7,0,1.1,2.2,leaf,9,.1);
 return n;}
function buildLand(){
 if(S.land||!window.scene)return;
 var g=new BABYLON.TransformNode("r102land",scene);
 var stone=mat("r102l_stone","#8b8578"),
  darkStone=mat("r102l_dstone","#4c4a44"),
  steel=mat("r102l_steel","#6a7370"),
  iron=mat("r102l_iron","#2e3436"),
  slate=mat("r102l_slate","#3d5a63"),
  olive=mat("r102l_olive","#596348"),
  leaf=mat("r102l_leaf","#44543e"),
  trunk=mat("r102l_trunk","#4c3a28"),
  rust=mat("r102l_rust","#9a4a32"),
  cream=mat("r102l_cream","#ddd6c2"),
  canvas=mat("r102l_canvas","#8a7f63"),
  grass=mat("r102l_grass","#565a4c"),
  wood=mat("r102l_wood","#7a5c3a"),
  brick=mat("r102l_brick","#7d4636");
 S.winMat=mat("r102l_win","#e8a05a","#000000");
 /* windmill ridge: terraces, tower mill, cottage */
 cy(g,0,1.2,0,88,2.4,grass,28,74);
 cy(g,0,3.2,0,66,2,grass,26,54);
 cy(g,0,5,0,46,1.8,stone,24,40);
 for(var tb=0;tb<30;tb++){
  var ta=tb/30*Math.PI*2;
  bx(g,Math.cos(ta)*25.5,4.6,Math.sin(ta)*25.5,
   3.4,1.5,.7,tb%2?stone:darkStone,-ta);}
 for(var ps=0;ps<16;ps++)
  bx(g,0,1.1+ps*.34,35-ps*1.55,3.6,.3,1.7,
   ps%2?stone:cream);
 [-2.2,2.2].forEach(function(x){
  for(var rp2=0;rp2<9;rp2++)
   bx(g,x,1.9+rp2*.68,34-rp2*3.1,.13,1.5,.13,iron);
  segment(g,[x,2.6,34],[x,7.6,9.5],.05,iron);});
 /* tapered stone tower, cap, four lattice sails */
 cy(g,0,13.5,0,15,15,stone,20,10.5);
 cy(g,0,6.4,0,16.4,1.2,darkStone,20);
 cy(g,0,21.4,0,11.4,.9,darkStone,20);
 cy(g,0,23.6,0,10.6,3.6,slate,18,5.2);
 cy(g,0,26.2,0,5.2,1.8,slate,14,1.4);
 for(var wi=0;wi<8;wi++){
  var wa=wi/8*Math.PI*2+.3;
  var wr=6.4-wi*.12;
  bx(g,Math.cos(wa)*wr,10+wi*1.35,Math.sin(wa)*wr,
   1.3,1.9,.14,wi%3===0?S.winMat:slate,-wa);}
 bx(g,0,8,7.1,2.8,4.2,.18,darkStone);
 bx(g,0,10.4,7.15,4,.5,.2,cream);
 var hub=cy(g,0,22.6,6.4,1.7,1.6,iron,12);
 hub.rotation.x=Math.PI/2;
 for(var sail=0;sail<4;sail++){
  var ang=sail*Math.PI/2+.5;
  var sx=Math.cos(ang),sy=Math.sin(ang);
  segment(g,[0,22.6,6.6],[sx*13.5,22.6+sy*13.5,6.6],
   .22,wood);
  for(var rung=1;rung<=6;rung++){
   var rr=2.2+rung*1.8;
   var px=-sy*1.35,py=sx*1.35;
   segment(g,[sx*rr,22.6+sy*rr,6.6],
    [sx*rr+px,22.6+sy*rr+py,6.6],.09,wood);
   if(rung%2===0)
    bx(g,sx*rr+px/2,22.6+sy*rr+py/2,6.55,
     1.7,1.5,.05,canvas,-ang);}
  segment(g,[sx*3.4-sy*1.35,22.6+sy*3.4+sx*1.35,6.6],
   [sx*13-sy*1.35,22.6+sy*13+sx*1.35,6.6],.08,wood);}
 segment(g,[0,21,4.5],[0,9,13.5],.14,wood);
 bx(g,0,8.4,14,2.4,.5,.8,iron);
 /* miller cottage, barn, grain sacks, cart */
 bx(g,-19,7.4,7,12,5.2,8.5,brick);
 var cotRoof=bx(g,-19,10.4,7,13,.55,9.5,slate);
 cotRoof.rotation.z=.09;
 for(var cw=0;cw<4;cw++)
  bx(g,-23.2+cw*2.9,8.1,11.3,1.3,1.8,.12,
   cw%2?S.winMat:slate);
 bx(g,-19,6.7,11.3,1.9,3.6,.14,darkStone);
 cy(g,-23.5,11.4,5,.7,2.8,stone,10);
 bx(g,18.5,7,6,10,4.6,7.5,wood);
 var barnRoof=bx(g,18.5,9.7,6,11,.5,8.5,rust);
 barnRoof.rotation.z=-.11;
 bx(g,16.5,6.8,9.8,3.4,3.6,.14,wood);
 bx(g,20.8,7.9,9.8,1.4,1.5,.12,S.winMat);
 for(var sk=0;sk<9;sk++)
  bx(g,11.5+(sk%3)*1.5,6.3+Math.floor(sk/3)*.75,12.5,
   1.25,.7,.95,sk%2?canvas:cream,sk*.16);
 bx(g,13,6.6,16.5,3.4,.18,1.9,wood,.3);
 [-1.2,1.2].forEach(function(o){
  var cwh=cy(g,13+o,6.15,17.5,1.15,.12,iron,16);
  cwh.rotation.z=Math.PI/2;});
 segment(g,[11.8,6.6,15.8],[9.8,7.2,13.8],.06,steel);
 segment(g,[14.2,6.6,15.8],[12.2,7.2,13.8],.06,steel);
 /* fence ring, lamps, crates, pines, beacon */
 for(var fp=0;fp<40;fp++){
  var fa=fp/40*Math.PI*2;
  if(Math.abs(fa-Math.PI/2)<.14)continue;
  bx(g,Math.cos(fa)*32,5.6,Math.sin(fa)*32,
   .15,1.7,.15,fp%2?olive:wood,-fa);}
 for(var lr=0;lr<8;lr++){
  var la=lr/8*Math.PI*2+.4;
  bx(g,Math.cos(la)*28,6.6,Math.sin(la)*28,
   .15,3.4,.15,iron);
  bx(g,Math.cos(la)*28,8.55,Math.sin(la)*28,
   .42,.54,.42,S.winMat);
  bx(g,Math.cos(la)*28,8.95,Math.sin(la)*28,
   .56,.13,.56,iron);}
 for(var ci=0;ci<8;ci++)
  bx(g,-27+ci*3.4,5.6,20+(ci%2)*2.4,2.2,1.5,1.8,
   ci%2?canvas:wood,ci*.14);
 for(var pi=0;pi<18;pi++){
  var pa=pi/18*Math.PI*2+.22;
  pine(g,Math.cos(pa)*(37+(pi%3)*4),3.4,
   Math.sin(pa)*(37+(pi%3)*4),
   .85+(pi%4)*.16,trunk,leaf);}
 S.lampMat=mat("r102l_lamp","#e8a08a","#000000");
 bx(g,0,28.2,0,.16,3,.16,steel);
 bx(g,0,30,0,.72,.72,.72,S.lampMat);
 bx(g,0,30.5,0,.92,.14,.92,iron);
 g.position.set(376,0,40);g.rotation.y=-.55;
 finish(g,true);S.land=g;
 S.landParts=g.getChildMeshes().length;}
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r102kit",scene);
 g.parent=truck;
 var steel=mat("r102t_steel","#454e4a"),
  iron=mat("r102t_iron","#2e3436"),
  olive=mat("r102t_olive","#596348"),
  amber=mat("r102t_amber","#c8b98a"),
  cream=mat("r102t_cream","#ddd6c2"),
  slate=mat("r102t_slate","#3d5a63"),
  rust=mat("r102t_rust","#9a4a32"),
  canvas=mat("r102t_canvas","#8a7f63"),
  panel=mat("r102t_panel","#22384a"),
  wood=mat("r102t_wood","#7a5c3a");
 /* ch6: roof solar kit, battery boxes, charge cable */
 var st6=stageNode(g,"r102kit_ch6");
 S.kitLampMat=mat("r102t_lamp","#f2d49a","#000000");
 [-1.15,0,1.15].forEach(function(z,i){
  var p=bx(st6,0,2.92,z,.98,.07,1.02,panel);
  p.rotation.z=.1;
  bx(st6,0,2.97,z,.86,.03,.9,slate).rotation.z=.1;
  [-.4,.4].forEach(function(x){
   segment(st6,[x,2.62,z-.42],[x,2.88,z-.42],.035,steel);
   segment(st6,[x,2.62,z+.42],[x,2.94,z+.42],.035,steel);});});
 segment(st6,[-.55,2.86,-1.6],[-.55,2.86,1.6],.03,steel);
 segment(st6,[.55,2.92,-1.6],[.55,2.92,1.6],.03,steel);
 [-1.18,1.18].forEach(function(x){
  bx(st6,x,.62,1.9,.3,.72,1.15,olive);
  bx(st6,x,1.02,1.9,.34,.09,1.2,iron);
  bx(st6,x,1.1,1.65,.16,.1,.16,rust);
  bx(st6,x,1.1,2.15,.16,.1,.16,steel);});
 segment(st6,[1.18,1.1,1.9],[.4,2.7,1.2],.028,iron);
 segment(st6,[-1.18,1.1,1.9],[-.4,2.7,1.2],.028,iron);
 bx(st6,1.24,1.32,.9,.08,.4,.55,slate);
 bx(st6,1.3,1.36,.9,.04,.24,.36,S.kitLampMat);
 S.kitStages[6]=st6;
 /* ch7: rear rack, jerry cans, ladder, mud flaps */
 var st7=stageNode(g,"r102kit_ch7");
 bx(st7,0,1.55,-3.28,2.1,.1,.5,iron);
 [-.95,.95].forEach(function(x){
  segment(st7,[x,1.5,-3.05],[x,1.55,-3.5],.045,steel);
  segment(st7,[x,.75,-3.05],[x,1.5,-3.48],.045,steel);
  bx(st7,x,1.95,-3.42,.09,.85,.09,steel);});
 bx(st7,0,2.36,-3.42,2,.09,.09,steel);
 [-.62,0,.62].forEach(function(x,i){
  bx(st7,x,1.92,-3.3,.5,.68,.24,i===1?rust:olive);
  bx(st7,x,2.32,-3.3,.34,.1,.2,iron);
  segment(st7,[x-.18,1.7,-3.44],[x+.18,2.14,-3.44],
   .03,steel);});
 /* ladder offset to the left of the rack */
 [-1.32,-.82].forEach(function(x){
  bx(st7,x,1.35,-2.98,.06,2.5,.06,steel);});
 for(var rg=0;rg<6;rg++)
  bx(st7,-1.07,.35+rg*.42,-2.98,.56,.06,.06,steel);
 [-1.05,1.05].forEach(function(x){
  bx(st7,x,.32,-2.55,.62,.64,.06,iron);
  bx(st7,x,.1,-2.58,.62,.12,.05,amber);
  bx(st7,x,.62,2.62,.62,.5,.06,iron);});
 bx(st7,0,.42,-3.3,.16,.16,.55,iron);
 bx(st7,0,.42,-3.62,.3,.22,.12,steel);
 [-.8,.8].forEach(function(x){
  bx(st7,x,.95,-3.08,.34,.2,.06,S.kitLampMat);});
 segment(st7,[-1.1,2.62,-2.7],[1.1,2.62,-2.7],.018,iron);
 for(var fj=0;fj<7;fj++)
  bx(st7,-1.02+fj*.34,2.41,-2.7,.24,.4,.03,
   fj%2?cream:amber,fj*.3);
 S.kitStages[7]=st7;
 finish(g,false);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,solar:false,rack:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[6])S.kitStages[6].setEnabled(chapter>=6);
 if(S.kitStages[7])S.kitStages[7].setEnabled(chapter>=7);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  solar:chapter>=6,rack:chapter>=7,
  chapter:chapter};}
function spikeReadout(type,dist){
 if(type!=="spikes")return null;
 dist=Math.max(0,Number(dist)||0);
 var band=dist<=6?"close":dist<=18?"good":"far";
 var text=band==="close"?
  "spikes · "+Math.round(dist)+
   "m from the core, too close, they will already be on the wall":
  band==="good"?
  "spikes · "+Math.round(dist)+
   "m from the core, in the lane where they bunch and slow":
  "spikes · "+Math.round(dist)+
   "m from the core, far out, most will walk around it";
 return {band:band,dist:Math.round(dist),text:text};}
function spikeEl(){
 var el=document.getElementById("r102spikes");
 if(!el){el=document.createElement("div");
  el.id="r102spikes";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "top:min(712px,calc(100vh - 94px));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(141,167,124,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);}
 return el;}
function spikeTick(){
 var el=spikeEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.spikes&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var dist=Math.hypot((ghost.x||0)-4,(ghost.z||0)+3);
 var r=spikeReadout(ghost.type,dist);
 if(!r){el.style.opacity="0";return}
 var colour=r.band==="close"?"#bc5146":
  r.band==="good"?"#d4b96a":"#8da77c";
 var html="<b style='color:"+colour+"'>Spikes</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastSpikeHTML){
  el.innerHTML=html;S.lastSpikeHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x+52,PL.z-148);
  var cy2=dy>200;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.land){var dt=Math.hypot(PL.x-376,PL.z-40);
  var ct=dt>560;if(ct!==S.landCulled){
   S.landCulled=ct;
   S.land.setEnabled(!ct);}}}
function yardTick(now){
 var dark=isDark()&&!extrasOff();
 if(S.glowMat)S.glowMat.emissiveColor=
  dark?new BABYLON.Color3(.62,.32,.1):
  new BABYLON.Color3(.24,.12,.04);
 if(S.signMat)S.signMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.66,.52,.28):
  new BABYLON.Color3(0,0,0);
 if(S.beaconMat)S.beaconMat.emissiveColor=
  dark&&S.beacon&&S.yardChapter>=5&&
  Math.floor(now/2000)%2===0?
  new BABYLON.Color3(.7,.54,.3):
  new BABYLON.Color3(0,0,0);
 if(S.winMat)S.winMat.emissiveColor=
  dark&&S.beacon?
  new BABYLON.Color3(.55,.34,.14):
  new BABYLON.Color3(0,0,0);
 if(S.lampMat)S.lampMat.emissiveColor=
  dark&&S.beacon&&Math.floor(now/2600)%2===0?
  new BABYLON.Color3(.9,.35,.25):
  new BABYLON.Color3(0,0,0);
 if(S.kitLampMat)S.kitLampMat.emissiveColor=
  dark&&S.beacon&&S.kitChapter>=6?
  new BABYLON.Color3(.85,.62,.3):
  new BABYLON.Color3(0,0,0);}
function soundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)return;
 var now=Date.now();
 var d=Math.hypot(PL.x+52,PL.z-148);
 if(d<18&&now-S.lastSoundAt>30000){
  S.lastSoundAt=now;
  playSample("clink2",clamp(.2-d*.008,.05,.2));}
 var dt=Math.hypot(PL.x-376,PL.z-40);
 if(dt<130&&now-S.lastLandAt>34000){
  S.lastLandAt=now;
  playSample("wind",clamp(.18-dt*.0011,.04,.18));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)spikeTick();}
 catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF101&&
      DF101.state().ready))return;
 S.ready=true;
 buildYard();buildLand();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.land)buildLand();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF102B={refreshYard:refreshYard,
 vatsFor:vatsFor,refreshKit:refreshKit,
 spikeReadout:spikeReadout,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","spikes","kitOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();},
 state:function(){return {ready:S.ready,
  yard:!!S.yard,yardParts:S.yardParts,
  yardChapter:S.yardChapter,vatsOn:S.vatsOn,
  yardCulled:S.yardCulled,land:!!S.land,
  landParts:S.landParts,landCulled:S.landCulled,
  kit:!!S.kit,kitParts:S.kitParts,
  kitChapter:S.kitChapter,errors:S.errors};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 102 wiring: panel section, R102 save trailer, proof. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 saveWrapped:false,tick:0};
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function checksum(str){var h=5381;
 for(var i=0;i<str.length;i++)
  h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);}
function esc(s){if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;}catch(e){return false}}
function aState(){try{return window.DF102A?DF102A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF102B?DF102B.state():{}}
 catch(e){return {}}}
var EXPECTED=["~R40~","~R42~","~R45~","~R48~","~R50~",
 "~R51~","~R52~","~R53~","~R54~","~R55~","~R56~",
 "~R57~","~R58~","~R59~","~R60~","~R61~","~R62~",
 "~R63~","~R64~","~R65~","~R66~","~R67~","~R68~",
 "~R69~","~R70~","~R71~","~R72~","~R73~","~R74~",
 "~R75~","~R76~","~R77~","~R78~","~R79~","~R80~",
 "~R81~","~R82~","~R83~","~R84~","~R85~","~R86~",
 "~R87~","~R88~","~R89~","~R90~","~R91~","~R92~",
 "~R93~","~R94~","~R95~","~R96~","~R97~","~R98~",
 "~R99~","~R100~","~R101~","~R102~"];
function auditSaveChain(code){
 code=String(code||"");
 var missing=[],duplicated=[],positions=[];
 EXPECTED.forEach(function(marker){
  var first=code.indexOf(marker);
  var count=code.split(marker).length-1;
  if(first<0)missing.push(marker);
  if(count>1)duplicated.push(marker);
  positions.push(first);});
 var ordered=true,last=-1;
 positions.forEach(function(pos){
  if(pos>=0){if(pos<last)ordered=false;last=pos;}});
 var finalOk=false,tail=code.split("~R102~");
 if(tail.length>1){
  var parts=tail[tail.length-1]
   .replace(/\s+/g,"").split("~");
  finalOk=parts.length>=2&&checksum(parts[0])===parts[1];}
 var ok=code.length>0&&!missing.length&&
  !duplicated.length&&ordered&&finalOk;
 var problems=[];
 if(missing.length)problems.push("missing "+missing.join(" "));
 if(duplicated.length)
  problems.push("duplicated "+duplicated.join(" "));
 if(!ordered)problems.push("markers out of order");
 if(!finalOk)problems.push("final checksum invalid");
 return {ok:ok,length:code.length,
  markers:EXPECTED.length-missing.length,
  expected:EXPECTED.length,missing:missing,
  duplicated:duplicated,ordered:ordered,finalOk:finalOk,
  text:ok?"chain complete, "+EXPECTED.length+
   " trailers in order, final checksum valid":
   problems.join("; ")||"empty code"};}
function sectionHTML(idPrefix){
 var a=aState(),b=bState(),auditText="not ready";
 try{if(!S.saveWrapped)wrapSave();}catch(e){}
 try{if(window.DF&&DF.exportSave)
  auditText=auditSaveChain(DF.exportSave()).text;}
 catch(e){}
 return "<div id='"+idPrefix+"102' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>FOURTEENTH MORNING · DYE WORKS "+
  "· WINDMILL · ROUND 102</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Fourteenth-morning plate "+
  (a.morning?"ON":"OFF")+
  " · shown "+(a.morningShown||0)+" fourteenth mornings"+
  (a.lastMorningText?" · "+esc(a.lastMorningText):"")+
  (a.morningVisible?", showing now":"")+"<br>"+
  "Day-fourteen checkpoint "+
  (a.fourteenDay?"ON":"OFF")+" · "+
  (a.fourteenSaves||0)+" saved, first light of day 14"+
  (a.fourteenPending?", one pending":"")+"<br>"+
  "Laptop power-source guard "+
  (a.powerGuard?"ON":"OFF")+
  " · "+(a.powerSaves||0)+" plug/unplug checkpoints"+
  (a.lastPowerText?"<br>"+esc(a.lastPowerText):"")+
  "<br>Chapter dye works chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.vatsOn||0)+
  "/12 dye vats filled (cure samples)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Windmill ridge far horizon · "+
  (b.landParts||0)+" parts, stone tower, four lattice sails, "+
  "cottage, beacon "+(a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, roof solar kit at chapter 6, "+
  "rear rack and ladder at 7, now chapter "+
  Math.max(1,b.kitChapter||1)+"<br>"+
  "Spike whisper "+
  (a.spikes?"ON":"OFF")+
  " while placing spike strips<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r102='morning'>Morning plate "+
  (a.morning?"off":"on")+"</button>"+
  "<button data-r102='fourteenDay'>Day-fourteen checkpoint "+
  (a.fourteenDay?"off":"on")+"</button>"+
  "<button data-r102='powerGuard'>Power guard "+
  (a.powerGuard?"off":"on")+"</button>"+
  "<button data-r102='sounds'>Dye works sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r102='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r102='spikes'>Spike whisper "+
  (a.spikes?"off":"on")+"</button>"+
  "<button data-r102='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r102='copyreport'>Copy round 102 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r102]").forEach(
  function(btn){var act=btn.getAttribute("data-r102");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="copyreport"){
     if(window.DF102A)DF102A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF102A)DF102A.setPrefs(next);
    if(window.DF102B)DF102B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"102"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"102");
   if(old)old.remove();injectInto(c,pair[1]);});}
function watchPanels(){
 var body=document.getElementById("r42panelBody");
 if(body&&!S._panelObs){
  S._panelObs=new MutationObserver(function(){
   injectInto(body,"panel")});
  S._panelObs.observe(body,{childList:true});
  injectInto(body,"panel");}
 var sheet=document.getElementById("sheetBody");
 if(sheet&&!S._sheetObs){
  S._sheetObs=new MutationObserver(function(){
   if(document.getElementById("setQual")||
      document.getElementById("saveCode"))
    injectInto(sheet,"sheet")});
  S._sheetObs.observe(sheet,{childList:true});}}
function trailerData(){var a=aState();
 return {v:1,morning:!!a.morning,
  fourteenDay:!!a.fourteenDay,
  powerGuard:!!a.powerGuard,
  sounds:!!a.sounds,beacon:!!a.beacon,
  spikes:!!a.spikes,kitOn:!!a.kitOn,
  fourteenSaves:a.fourteenSaves||0,
  morningShown:a.morningShown||0,
  powerSaves:a.powerSaves||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF102A)DF102A.setPrefs(data);
 if(window.DF102B)DF102B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF101&&DF101.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R102~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R102~");
  var core=parts[0].replace(/\s+/g,"");
  var ok=origImport(core);if(!ok)return ok;
  if(parts.length>1){
   var tail=parts[1].replace(/\s+/g,"").split("~");
   try{if(tail.length<2||checksum(tail[0])!==tail[1])
     throw Error("trailer checksum");
    var data=JSON.parse(decodeURIComponent(
     escape(atob(tail[0]))));
    if(!applyTrailer(data))throw Error("trailer version");
   }catch(e){toast("<b>Save repaired.</b><br>Run loaded; "+
     "the Round 102 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF101&&
      DF101.state().ready&&window.DF102A&&window.DF102B&&
      DF102B.state().ready))return;
 S.ready=true;
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF102A)DF102A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest102/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("fourteenth-morning-plate",function(){
  var fuel=DF102A.morningDecision(14,"day",20,0,200,0,
   true,false);
  var ammo=DF102A.morningDecision(14,"day",20,9,10,0,
   true,false);
  var fever=DF102A.morningDecision(14,"day",20,9,200,60,
   true,false);
  var full=DF102A.morningDecision(14,"day",20,9,200,0,
   true,false);
  var late=DF102A.morningDecision(14,"day",140,9,200,0,
   true,false);
  var day13=DF102A.morningDecision(13,"day",20,9,200,0,
   true,false);
  var night=DF102A.morningDecision(14,"night",20,9,200,0,
   true,false);
  return fuel.show&&ammo.show&&fever.show&&
   full.show&&
   fuel.title.indexOf("Generator")>=0&&
   ammo.title.indexOf("Magazines")>=0&&
   fever.title.indexOf("Fever")>=0&&
   !late.show&&!day13.show&&!night.show?
   "Day 14 morning only, fuel, magazines and fever "+
   "read in the title, then it leaves":false;});
 step("day-fourteen-checkpoint",function(){
  var dawn=DF102A.fourteenDecision(14,"day",false,true,
   false,false);
  var again=DF102A.fourteenDecision(14,"day",true,true,
   false,false);
  var before=DF102A.fourteenDecision(13,"day",false,true,
   false,false);
  var night=DF102A.fourteenDecision(14,"night",false,true,
   false,false);
  var busy=DF102A.fourteenDecision(14,"day",false,true,
   false,true);
  var susp=DF102A.fourteenDecision(14,"day",false,true,
   true,false);
  return dawn.save&&!again.save&&!before.save&&
   !night.save&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone?
   "once at first light of day 14, "+
   "busy and suspended postpone":false;});
 step("laptop-power-source-guard",function(){
  var steady=DF102A.powerDecision(false,true,false,
   false,true,9999,false);
  var unplug=DF102A.powerDecision(true,true,false,
   false,true,9999,false);
  var busy=DF102A.powerDecision(true,true,false,
   true,true,9999,false);
  var susp=DF102A.powerDecision(true,true,true,
   false,true,9999,false);
  var recent=DF102A.powerDecision(true,true,false,
   false,true,60,false);
  var off=DF102A.powerDecision(true,true,false,
   false,false,9999,false);
  var hidden=DF102A.powerDecision(true,true,false,
   false,true,9999,true);
  return !steady.save&&unplug.save&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone&&
   !recent.save&&!off.save&&!hidden.save?
   "checkpoints on plug/unplug, steady power and "+
   "hidden tab ignored, busy postpones":false;});
 step("chapter-dye-works",function(){
  var f1=DF102B.refreshYard(0,1);
  var f3=DF102B.refreshYard(6,3);
  var f5=DF102B.refreshYard(24,5);
  DF102B.refreshYard();
  var b=DF102B.state();
  return b.yard&&f5.parts>=150&&
   f1.vats===0&&f3.vats===6&&f5.vats===12&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   f5.parts+" parts at full stores, dye vats "+
   "track cure samples 0/6/12, chapters 2-5 add stages":
   false;});
 step("windmill-ridge",function(){
  var b=DF102B.state();
  return b.land&&b.landParts>=240?
   b.landParts+" parts far horizon, terraced ridge, "+
   "stone tower and four lattice sails":false;});
 step("truck-kit",function(){
  var t1=DF102B.refreshKit(1);
  var t6=DF102B.refreshKit(6);
  var t7=DF102B.refreshKit(7);
  DF102B.refreshKit();
  var b=DF102B.state();
  return b.kit&&b.kitParts>=50&&
   !t1.solar&&t6.solar&&!t6.rack&&t7.rack&&
   t7.parts>t6.parts&&t6.parts>t1.parts?
   b.kitParts+" parts on the truck; roof solar "+
   "kit at chapter 6, rear rack at 7":false;});
 step("spike-whisper",function(){
  var close=DF102B.spikeReadout("spikes",3);
  var good=DF102B.spikeReadout("spikes",12);
  var far=DF102B.spikeReadout("spikes",26);
  var wall=DF102B.spikeReadout("wall",12);
  return close.band==="close"&&good.band==="good"&&
   far.band==="far"&&wall===null?
   close.text+" | "+far.text+
   "; silent for other builds":false;});
 step("export-chain-r102",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R102 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r102proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 102 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 102\n"+JSON.stringify(DF102.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF102={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,morning:a.morning,
   morningVisible:a.morningVisible,
   morningShown:a.morningShown,
   fourteenSaves:a.fourteenSaves,
   powerSaves:a.powerSaves,
   lastPowerText:a.lastPowerText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,vatsOn:b.vatsOn,
   yardCulled:b.yardCulled,
   land:b.land,
   landParts:b.landParts,
   landCulled:b.landCulled,
   kit:b.kit,kitParts:b.kitParts,
   kitChapter:b.kitChapter,
   saveWrapped:S.saveWrapped,
   errors:S.errors+(a.errors||0)+(b.errors||0),
   proof:S.proof};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 103: fifteenth-morning plate, day-fifteen
   checkpoint autosave, laptop sleep-wake guard. DF103A. */
(function(){
"use strict";
var S={ready:false,errors:0,morning:true,
 fifteenDay:true,sleepGuard:true,sounds:true,
 beacon:true,sniper:true,kitOn:true,
 fifteenSaves:0,morningShown:0,sleepSaves:0,
 morningSince:0,wasMorning:false,morningVisible:false,
 morningCounted:false,fifteenDone:false,pendingAt:0,
 sleepPendingAt:0,lastSleepAt:0,lastSleepText:"",
 lastMorningText:"",lastTickAt:0,pendingGap:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r103")||"null");
 if(p){["morning","fifteenDay","sleepGuard","sounds",
  "beacon","sniper","kitOn"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["fifteenSaves","morningShown","sleepSaves"].forEach(
   function(k){if(typeof p[k]==="number")S[k]=p[k]});
  if(S.fifteenSaves>0)S.fifteenDone=true;}}
catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted||!S.sounds)return false;
 try{var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;}catch(e){return false}}
function storePrefs(){try{localStorage.setItem(
 "deadfrequency.r103",JSON.stringify({
  morning:S.morning,fifteenDay:S.fifteenDay,
  sleepGuard:S.sleepGuard,sounds:S.sounds,
  beacon:S.beacon,sniper:S.sniper,
  kitOn:S.kitOn,fifteenSaves:S.fifteenSaves,
  morningShown:S.morningShown,
  sleepSaves:S.sleepSaves}))}catch(e){}}
function refreshSections(){try{if(window.DF103&&
 DF103.refreshSections)DF103.refreshSections()}catch(e){}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 return r?Math.max(0,Number(r[k])||0):0;}
/* ===== fifteenth morning: stores, water, meds ===== */
function morningDecision(day,phase,elapsed,food,
 water,meds,playing,busy){
 if(!playing)return {show:false,reason:"not in a run"};
 if(day!==15)return {show:false,reason:"fifteenth morning only"};
 if(phase!=="day")
  return {show:false,reason:"morning only"};
 if(busy)return {show:false,reason:"sheet or modal open"};
 if(elapsed>100)
  return {show:false,reason:"morning window closed"};
 food=Math.max(0,Number(food)||0);
 water=Math.max(0,Number(water)||0);
 meds=Math.max(0,Number(meds)||0);
 var title,text;
 if(food<8){
  title="Stores thin · fifteen days eats a lot";
  text="The pantry will not carry another week. "+
   "Run the cannery and the smokehouse today, "+
   "cook what you bring back, and bank the surplus.";}
 else if(water<8){
  title="Water low · collectors before walls";
  text="Drinking water is the quiet clock. Check "+
   "the rain collectors and the pump house before "+
   "you spend a single board on new defenses.";}
 else if(meds<3){
  title="Meds gone · one bad night ends it";
  text="Almost nothing left to patch anyone with. "+
   "Sweep the clinic and the herb barn, and keep "+
   "the medbay stocked before dusk.";}
 else{
  title="Fifteen days standing · the frequency holds";
  text="Food, water and meds all hold. Repair the "+
   "weak lane, top up the truck, and let night "+
   "fifteen spend itself on your walls.";}
 return {show:true,title:title,text:text};}
function morningEl(){
 var el=document.getElementById("r103morning");
 if(!el){el=document.createElement("div");
  el.id="r103morning";el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:14px;"+
   "bottom:252px;z-index:6;pointer-events:none;"+
   "opacity:0;transition:opacity .35s;"+
   "max-width:min(304px,74vw);"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(141,167,124,.55);"+
   "border-left:3px solid #8da77c;border-radius:2px;"+
   "padding:9px 13px;color:#e2dfd3;"+
   "font:500 13.5px 'IBM Plex Sans',sans-serif;"+
   "line-height:1.45";
  document.body.appendChild(el);}
 return el;}
function morningTick(){
 var el=morningEl();
 var playing=!!(window.G&&G.playing&&!G.menuOrbit);
 var inMorning=playing&&G.day===15&&G.phase==="day";
 if(inMorning&&!S.wasMorning){
  S.morningSince=Date.now();S.morningCounted=false;}
 S.wasMorning=inMorning;
 if(!playing){el.style.opacity="0";
  S.morningVisible=false;return;}
 var elapsed=S.morningSince?
  (Date.now()-S.morningSince)/1000:999;
 var d=morningDecision(G.day,G.phase,elapsed,
  resNow("food"),resNow("water"),resNow("meds"),
  true,!!(G.sheetOpen||G.modalOpen));
 if(!S.morning||!d.show){el.style.opacity="0";
  S.morningVisible=false;return;}
 var html="<b style='color:#cfe0bd;"+
  "letter-spacing:.14em;text-transform:uppercase;"+
  "font-family:'Barlow Condensed',sans-serif;"+
  "font-size:13px'>Fifteenth morning · "+
  esc(d.title)+"</b><br>"+esc(d.text);
 if(el.innerHTML!==html)el.innerHTML=html;
 if(!S.morningCounted){
  S.morningCounted=true;S.morningShown++;
  S.lastMorningText=d.title;storePrefs();
  playSample("static",.06);}
 el.style.opacity=".94";S.morningVisible=true;}
/* ===== day-fifteen checkpoint: past two weeks ===== */
function fifteenDecision(day,phase,already,playing,
 suspended,busy){
 day=Math.max(0,Number(day)||0);
 if(!playing)return {save:false,reason:"not in a run"};
 if(day!==15)
  return {save:false,reason:"fifteenth morning only"};
 if(phase!=="day")
  return {save:false,reason:"checkpoint at first light"};
 if(already)return {save:false,
  reason:"day-fifteen checkpoint already saved"};
 if(suspended)return {save:false,postpone:true,
  reason:"checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"checkpoint postponed, sheet or modal open"};
 return {save:true,reason:"fifteen days standing, "+
  "checkpoint at first light"};}
function suspendedNow(){
 try{return !!(window.DF42&&
  DF42.state().suspended)}catch(e){return false}}
function fifteenTick(){
 if(!(window.G&&G.playing))return;
 if(G.day<15)S.fifteenDone=false;
 var busy=!!(G.sheetOpen||G.modalOpen);
 var suspended=suspendedNow();
 var now=Date.now();
 var d=fifteenDecision(G.day,G.phase,S.fifteenDone,
  true,suspended,busy);
 if(!S.fifteenDay){S.pendingAt=0;return;}
 if(d.save&&!S.pendingAt)S.pendingAt=now+2500;
 if(S.pendingAt&&now>=S.pendingAt){
  var d2=fifteenDecision(G.day,G.phase,S.fifteenDone,
   true,suspended,busy);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("day-fifteen")!==false)}catch(e){}
   if(ok){S.fifteenSaves++;S.fifteenDone=true;
    S.pendingAt=0;playSample("static",.12);
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+3000;
  else S.pendingAt=0;}}
/* ===== laptop sleep-wake guard: lid shut, lid open.
   Closing a laptop mid-run suspends timers, drops the
   GPU context on some drivers and can leave the tab
   throttled on wake. If the tick heartbeat sees a long
   gap while a run is live, checkpoint once the machine
   is back, at most once every ten minutes. A plain
   alt-tab also counts, which is harmless: the run is
   simply saved where you left it. */
function sleepDecision(gapSec,playing,suspended,busy,
 enabled,sinceLastSec,hidden){
 if(!enabled)return {save:false,reason:"guard off"};
 if(!playing)return {save:false,reason:"not in a run"};
 if(hidden)return {save:false,
  reason:"tab still hidden, wake not confirmed"};
 if(gapSec<25)return {save:false,
  reason:"heartbeat steady, no sleep gap"};
 if(sinceLastSec<600)return {save:false,
  reason:"wake checkpoint saved recently"};
 if(suspended)return {save:false,postpone:true,
  reason:"wake checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"wake checkpoint postponed, sheet or modal open"};
 return {save:true,
  reason:"machine woke after a gap, checkpoint saved"};}
function gapText(sec){
 sec=Math.max(0,Math.round(sec));
 if(sec<90)return sec+" seconds";
 var m=Math.round(sec/60);
 if(m<90)return m+" minutes";
 return (Math.round(sec/360)/10)+" hours";}
function sleepTick(){
 var now=Date.now();
 if(!S.lastTickAt){S.lastTickAt=now;return;}
 var gap=(now-S.lastTickAt)/1000;
 S.lastTickAt=now;
 if(gap>=25&&!S.sleepPendingAt)S.pendingGap=gap;
 if(S.pendingGap&&!S.sleepPendingAt){
  var d=sleepDecision(S.pendingGap,
   !!(window.G&&G.playing),suspendedNow(),
   !!(window.G&&(G.sheetOpen||G.modalOpen)),
   S.sleepGuard,(now-S.lastSleepAt)/1000,
   document.hidden);
  if(d.save||d.postpone)S.sleepPendingAt=now+800;
  else S.pendingGap=0;
  return;}
 if(!S.sleepPendingAt||now<S.sleepPendingAt)return;
 var busy=!!(window.G&&(G.sheetOpen||G.modalOpen));
 var d2=sleepDecision(S.pendingGap,
  !!(window.G&&G.playing),suspendedNow(),busy,
  S.sleepGuard,(now-S.lastSleepAt)/1000,
  document.hidden);
 if(d2.save){var ok=false;
  try{ok=!!(window.DF42&&
   DF42.autosave("sleep-wake")!==false)}catch(e){}
  if(ok){S.sleepSaves++;S.sleepPendingAt=0;
   S.lastSleepAt=now;
   S.lastSleepText="away about "+gapText(S.pendingGap);
   S.pendingGap=0;
   playSample("static",.12);
   storePrefs();refreshSections();
   if(window.toast)toast(
    "<b>Welcome back.</b><br>The run was "+
    esc(S.lastSleepText)+
    ". Checkpoint saved on wake.",5600);}
  else S.sleepPendingAt=now+8000;}
 else if(d2.postpone)S.sleepPendingAt=now+3000;
 else{S.sleepPendingAt=0;S.pendingGap=0;}}
function copyReport(){
 var a=window.DF103A?DF103A.state():{};
 var b=window.DF103B?DF103B.state():{};
 var text="Dead Frequency round 103 report\n"+
  "Fifteenth-morning plate "+
  (a.morning?"on":"off")+", shown "+
  (a.morningShown||0)+" fifteenth mornings"+
  (a.lastMorningText?" ("+a.lastMorningText+")":"")+
  "\nDay-fifteen checkpoints saved: "+
  (a.fifteenSaves||0)+" (once, first light of day 15)"+
  "\nLaptop sleep-wake guard "+
  (a.sleepGuard?"on":"off")+", "+(a.sleepSaves||0)+
  " wake checkpoints"+
  (a.lastSleepText?" ("+a.lastSleepText+")":"")+
  "\nChapter ropewalk chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.coilsOn||0)+
  "/12 rope coils wound (components)"+
  "\nLightship anchorage parts: "+(b.landParts||0)+
  "\nTruck kit parts: "+(b.kitParts||0)+
  ", roof cargo basket at chapter 6, "+
  "side spare and tool chest at 7"+
  "\nSniper turret whisper while placing one"+
  "\nDeploy bundle prepared for GitHub Pages.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 103 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}
function tick(){morningTick();fifteenTick();sleepTick();}
window.DF103A={morningDecision:morningDecision,
 fifteenDecision:fifteenDecision,
 sleepDecision:sleepDecision,
 copyReport:copyReport,tick:tick,
 setPrefs:function(p){if(!p)return;
  ["morning","fifteenDay","sleepGuard","sounds",
   "beacon","sniper","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["fifteenSaves","morningShown","sleepSaves"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(S.fifteenSaves>0)S.fifteenDone=true;
  if(!S.morning){var el=document.getElementById(
   "r103morning");if(el)el.style.opacity="0";}
  storePrefs();},
 state:function(){return {morning:S.morning,
  fifteenDay:S.fifteenDay,sleepGuard:S.sleepGuard,
  sounds:S.sounds,beacon:S.beacon,
  sniper:S.sniper,kitOn:S.kitOn,
  morningVisible:S.morningVisible,
  morningShown:S.morningShown,
  lastMorningText:S.lastMorningText||null,
  fifteenSaves:S.fifteenSaves,
  fifteenPending:!!S.pendingAt,
  sleepSaves:S.sleepSaves,
  sleepPending:!!S.sleepPendingAt,
  lastSleepText:S.lastSleepText||null,
  errors:S.errors};}};
})();
;
/* Round 103 continued: chapter ropewalk, lightship
   anchorage, truck basket/chest kit, sniper whisper.
   DF103B. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 sniper:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,coils:[],coilsOn:-1,
 signMat:null,beaconMat:null,glowMat:null,
 yardCulled:false,land:null,landParts:0,
 landCulled:false,lampMat:null,winMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 kitLampMat:null,lastSniperHTML:"",lastSoundAt:0,
 lastLandAt:0,frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r103")||"null");
 if(p)["sounds","beacon","sniper","kitOn"]
  .forEach(function(k){
   if(p[k]===false)S[k]=false});}catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted||!S.sounds)return false;
 try{var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;}catch(e){return false}}
function chapterNow(){var ch=window.G&&G.quests?
 Number(G.quests.chapter):1;
 return clamp(Math.round(ch)||1,1,7);}
function extrasOff(){try{return !!(window.DF54&&
 DF54.state().extrasOff)}catch(e){return false}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 if(!r){try{r=typeof RS!=="undefined"?RS:null}catch(e){}}
 return r?Math.max(0,Number(r[k])||0):0;}
function isDark(){return !!(window.G&&(G.phase==="dusk"||
 G.phase==="night"));}
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null){m.alpha=alpha;m.backFaceCulling=false}
 return m;}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r103bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r103cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;}
function segment(parent,a,b,thick,m){
 var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
 var len=Math.hypot(dx,dy,dz);
 var seg=bx(parent,(a[0]+b[0])/2,(a[1]+b[1])/2,
  (a[2]+b[2])/2,thick,thick,len,m,Math.atan2(dx,dz),0);
 seg.rotation.x=-Math.asin(clamp(dy/len,-1,1));
 return seg;}
function finish(g,freezeStatic){
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.computeWorldMatrix(true);
   m.refreshBoundingInfo();
   if(freezeStatic){
    m.doNotSyncBoundingInfo=true;
    if(m.metadata!=="r103moving")
     m.freezeWorldMatrix();}
  }catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){return m.isEnabled()}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
function ropeCoil(parent,x,z,rope,wood,seed){
 var n=stageNode(parent,"r103coil");
 n.position.set(x,0,z);n.rotation.y=seed*.13;
 bx(n,0,.09,0,1.7,.18,1.7,wood);
 cy(n,0,.34,0,1.5,.32,rope,16);
 cy(n,0,.62,0,1.28,.28,rope,16);
 cy(n,0,.88,0,1.02,.26,rope,14);
 cy(n,0,1.06,0,.62,.16,wood,12);
 var tail=segment(n,[.5,.5,.4],[1.25,.12,1.05],.07,rope);
 tail.metadata="r103moving";
 return n;}
function coilsFor(comp){var n=Number(comp)||0;
 return n>=30?12:n>=26?11:n>=22?10:n>=19?9:
  n>=16?8:n>=13?7:n>=11?6:n>=9?5:
  n>=7?4:n>=5?3:n>=3?2:n>=1?1:0;}
function ropeRack(parent,x,z,ry,wood,ropes){
 var n=stageNode(parent,"r103rack");
 n.position.set(x,0,z);n.rotation.y=ry||0;
 [-2.1,2.1].forEach(function(o){
  bx(n,o,1.25,0,.13,2.5,.13,wood);
  bx(n,o,.07,-.45,.13,.14,1,wood);});
 bx(n,0,2.46,0,4.5,.1,.1,wood);
 bx(n,0,1.62,0,4.5,.07,.07,wood);
 for(var i=0;i<6;i++){
  var hx=-1.85+i*.74;
  segment(n,[hx,2.42,0],[hx+(i%2?.08:-.08),.72,.06],
   .045,ropes[i%ropes.length]);
  cy(n,hx,.6,.06,.2,.26,wood,8);
  bx(n,hx,1.62,.05,.3,.09,.06,
   ropes[(i+1)%ropes.length]);}
 return n;}
function spinFrame(parent,x,z,ry,wood,iron,rope){
 var n=stageNode(parent,"r103spin");
 n.position.set(x,0,z);n.rotation.y=ry||0;
 bx(n,0,.32,0,2.2,.16,.9,wood);
 [-.9,.9].forEach(function(o){
  bx(n,o,.75,0,.12,1.1,.12,wood);});
 var wheel=cy(n,-.9,1.55,0,1.7,.1,iron,18);
 wheel.rotation.z=Math.PI/2;
 for(var sp=0;sp<4;sp++){
  var a=sp*Math.PI/4;
  segment(n,[-.9,1.55-Math.sin(a)*.78,
   -Math.cos(a)*.78],
   [-.9,1.55+Math.sin(a)*.78,Math.cos(a)*.78],
   .045,wood);}
 cy(n,.55,1.05,0,.5,.7,rope,12);
 segment(n,[-.9,1.9,.2],[.55,1.35,0],.035,rope);
 segment(n,[.55,1.35,0],[1.7,1.5,.3],.035,rope);
 bx(n,1.78,1.5,.3,.22,.3,.22,iron);
 return n;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r103yard",scene);
 var wood=mat("r103y_wood","#7a5c3a"),
  darkWood=mat("r103y_dwood","#4c3a28"),
  steel=mat("r103y_steel","#6a7370"),
  iron=mat("r103y_iron","#2e3436"),
  olive=mat("r103y_olive","#596348"),
  sage=mat("r103y_sage","#8da77c"),
  cream=mat("r103y_cream","#e3dcc4"),
  canvas=mat("r103y_canvas","#8a7f63"),
  gravel=mat("r103y_gravel","#6b6a60"),
  hemp=mat("r103y_hemp","#b39b6d"),
  hempDark=mat("r103y_hempd","#8a7350"),
  tar=mat("r103y_tar","#26241f"),
  slate=mat("r103y_slate","#3d5a63");
 S.glowMat=mat("r103y_glow","#e8a05a","#000000");
 bx(g,0,.07,0,22,.14,16,gravel);
 bx(g,2,.15,3.4,9,.06,5.4,mat("r103y_stain","#4a4234"));
 /* ropewalk shed: long open front, slate roof */
 bx(g,-1,2.7,-6.4,15,5.4,.3,mat("r103y_brick","#6e4a3a"));
 [-8.4,6.4].forEach(function(x){
  bx(g,x,2.7,-3.2,.3,5.4,6.6,wood);});
 for(var rp=0;rp<7;rp++){
  var roof=bx(g,-7.6+rp*2.25,5.95,-3.2,2.4,.14,8,
   rp%2?iron:slate);
  roof.rotation.z=.1;}
 bx(g,-1,5.25,.15,15.4,.45,.3,darkWood);
 [-8.4,-5,-1.6,1.8,5.2,6.4].forEach(function(x){
  bx(g,x,2.55,.1,.24,5.1,.24,darkWood);});
 bx(g,-4.8,3.7,-6.2,2.1,1.6,.12,S.glowMat);
 bx(g,2.4,3.7,-6.2,2.1,1.6,.12,slate);
 bx(g,-1,1.1,-5,8,.16,1.5,wood);
 for(var jr=0;jr<9;jr++)
  cy(g,-4.4+jr*.9,1.45,-5,.42,.55,
   [hemp,tar,olive,cream][jr%4],10);
 cy(g,7.6,3.3,-5.6,.8,6.6,iron,12);
 cy(g,7.6,6.75,-5.6,1,.3,steel,12);
 spinFrame(g,-5.6,-2.6,.12,wood,iron,hemp);
 spinFrame(g,.4,-2.8,-.06,wood,iron,hempDark);
 /* twelve coils in two rows, wound count tracks
    the components in store */
 S.coils=[];
 for(var v=0;v<12;v++){
  var vx=-8.2+(v%6)*2.9,vz=v<6?2.4:5.4;
  S.coils.push(ropeCoil(g,vx,vz,
   v%2?hemp:hempDark,wood,v));}
 ropeRack(g,8.6,3.2,.55,wood,[hemp,hempDark,cream]);
 ropeRack(g,8.2,-1.6,.55,wood,[hempDark,hemp,sage]);
 for(var br=0;br<6;br++){
  cy(g,-9.4+(br%3)*1.35,.62,-1.6+Math.floor(br/3)*1.55,
   1.05,1.24,br%2?wood:olive,12);
  cy(g,-9.4+(br%3)*1.35,1.28,-1.6+Math.floor(br/3)*1.55,
   1.12,.1,iron,12);}
 for(var fp=0;fp<13;fp++)
  bx(g,-10.4+fp*1.74,.55,7.6,.13,1.1,.13,
   fp%2?olive:wood);
 bx(g,0,1.02,7.6,21,.09,.09,wood);
 /* ch2: third spinning frame, fibre store, hand cart */
 var st2=stageNode(g,"r103yard_ch2");
 spinFrame(st2,5.4,-2.7,.05,wood,iron,hemp);
 bx(st2,-6.4,1.35,-5.2,3.6,.12,.8,wood);
 bx(st2,-6.4,2.05,-5.2,3.6,.12,.8,wood);
 for(var pg=0;pg<8;pg++){
  bx(st2,-7.9+pg*.45,1.66,-5.2,.38,.5,.6,
   pg%2?hemp:canvas);
  bx(st2,-7.9+pg*.45,2.36,-5.2,.38,.5,.6,
   pg%2?canvas:hempDark);}
 bx(st2,7,.55,1.2,1.8,.12,1.15,wood,.4);
 [-.58,.58].forEach(function(o){
  var wh=cy(st2,7+o,.42,1.78,.82,.1,iron,14);
  wh.rotation.z=Math.PI/2;});
 segment(st2,[6.4,.6,.9],[5.4,1.1,.1],.05,steel);
 segment(st2,[7.6,.6,.9],[6.6,1.1,.1],.05,steel);
 cy(st2,7,.95,1.2,1.05,.6,hemp,14);
 S.yardStages[2]=st2;
 /* ch3: lit sign, lanterns, tar pipes, wash trough */
 var st3=stageNode(g,"r103yard_ch3");
 S.signMat=mat("r103y_sign","#c8b98a","#000000");
 bx(st3,-1,4.55,.42,7,.85,.14,darkWood);
 for(var lt=0;lt<9;lt++)
  bx(st3,-3.9+lt*.72,4.55,.52,.44,.5,.05,S.signMat);
 [-8.2,6.2].forEach(function(x){
  bx(st3,x,3.1,.5,.14,1.6,.14,iron);
  bx(st3,x,4.05,.5,.4,.52,.4,S.glowMat);
  bx(st3,x,4.4,.5,.54,.12,.54,iron);});
 segment(st3,[7.6,5.4,-5.6],[7.6,3.2,-.8],.09,steel);
 segment(st3,[7.6,3.2,-.8],[-6,3.2,-.8],.09,steel);
 for(var dp=0;dp<6;dp++)
  segment(st3,[-5+dp*2.3,3.2,-.8],[-5+dp*2.3,1.7,-.2],
   .05,steel);
 bx(st3,3.4,.5,-.2,3.8,1,1.35,steel);
 bx(st3,3.4,1.04,-.2,3.5,.1,1.1,tar);
 cy(st3,-7.4,.75,-.2,1.25,1.5,iron,14);
 cy(st3,-7.4,1.56,-.2,1.32,.12,tar,14);
 S.yardStages[3]=st3;
 /* ch4: store hut, rope press, extra rack, water butt */
 var st4=stageNode(g,"r103yard_ch4");
 bx(st4,9.2,1.5,-4.8,3.1,3,3.5,olive);
 var st4roof=bx(st4,9.2,3.2,-4.8,3.5,.35,3.9,iron);
 st4roof.rotation.z=-.1;
 bx(st4,9.2,1.3,-2.98,1.2,2.4,.12,darkWood);
 bx(st4,8.1,2.2,-2.98,.8,.9,.1,S.glowMat);
 bx(st4,-9.6,.9,4.4,1.5,1.8,1.15,iron);
 bx(st4,-9.6,2,4.4,1.15,.35,.95,steel);
 segment(st4,[-9.6,2.2,4.4],[-8.3,2.95,4.4],.05,steel);
 cy(st4,-9.6,3,4.4,.22,.22,wood,8);
 ropeRack(st4,1.8,8.3,0,wood,[hemp,cream,hempDark]);
 cy(st4,9.8,1,.2,1.5,2,wood,14);
 cy(st4,9.8,2.05,.2,1.58,.12,iron,14);
 S.yardStages[4]=st4;
 /* ch5: beacon mast, banner line, hemp garden */
 var st5=stageNode(g,"r103yard_ch5");
 S.beaconMat=mat("r103y_beacon","#f2d49a","#000000");
 bx(st5,-10.2,3.4,-6.4,.16,6.8,.16,steel);
 bx(st5,-10.2,7.05,-6.4,.55,.55,.55,S.beaconMat);
 bx(st5,-10.2,7.42,-6.4,.72,.12,.72,iron);
 segment(st5,[-10.2,6.4,-6.4],[6.4,5.6,.2],.018,iron);
 var banners=[hemp,olive,cream,sage,hempDark,canvas];
 for(var bn=0;bn<9;bn++){
  var t=bn/8;
  bx(st5,-9.5+t*15.2,6.05-t*.75,-5.9+t*5.7,
   .55,.78,.04,banners[bn%banners.length],.42);}
 bx(st5,7,.35,6.8,4.8,.7,2.3,darkWood);
 for(var gd=0;gd<12;gd++){
  cy(st5,5.1+(gd%6)*.78,1.05,6.25+Math.floor(gd/6)*1.1,
   .42,1.15,gd%2?sage:olive,7,.12);}
 cy(st5,-1.4,1.25,8.9,.85,1.1,cream,12);
 S.yardStages[5]=st5;
 g.position.set(-168,0,-150);g.rotation.y=-.38;
 finish(g,true);S.yard=g;refreshYard();}
function refreshYard(forceComp,forceChapter){
 if(!S.yard)return {parts:0,coils:0};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 var comp=forceComp!=null?forceComp:resNow("comp");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);});
 var coils=coilsFor(comp);
 S.coils.forEach(function(c,i){
  c.setEnabled(i<coils)});
 S.yardChapter=chapter;S.coilsOn=coils;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,coils:coils,
  chapter:chapter};}
function pine(parent,x,y,z,scale,trunk,leaf){
 var n=stageNode(parent,"r103pine");
 n.position.set(x,y,z);n.scaling.setAll(scale);
 cy(n,0,1.6,0,.42,3.2,trunk,8);
 cy(n,0,4.2,0,2.6,3.4,leaf,9,.5);
 cy(n,0,6.1,0,1.8,2.8,leaf,9,.28);
 cy(n,0,7.7,0,1.1,2.2,leaf,9,.1);
 return n;}
function buildLand(){
 if(S.land||!window.scene)return;
 var g=new BABYLON.TransformNode("r103land",scene);
 var stone=mat("r103l_stone","#8b8578"),
  darkStone=mat("r103l_dstone","#4c4a44"),
  steel=mat("r103l_steel","#6a7370"),
  iron=mat("r103l_iron","#2e3436"),
  slate=mat("r103l_slate","#3d5a63"),
  olive=mat("r103l_olive","#596348"),
  leaf=mat("r103l_leaf","#44543e"),
  trunk=mat("r103l_trunk","#4c3a28"),
  rust=mat("r103l_rust","#9a4a32"),
  cream=mat("r103l_cream","#ddd6c2"),
  canvas=mat("r103l_canvas","#8a7f63"),
  water=mat("r103l_water","#24383e"),
  foam=mat("r103l_foam","#9db3ad"),
  hullRed=mat("r103l_hull","#7d3a2c"),
  wood=mat("r103l_wood","#7a5c3a");
 S.winMat=mat("r103l_win","#e8a05a","#000000");
 /* lightship anchorage: moored hull, lamp mast,
    buoy ring, rocky shore with pines */
 cy(g,0,.35,0,104,.7,water,30,98);
 cy(g,0,.78,0,72,.22,mat("r103l_water2","#2c444a"),28,68);
 for(var wv=0;wv<20;wv++){
  var wa=wv/20*Math.PI*2+wv*.37;
  var wr=24+(wv%4)*6.5;
  bx(g,Math.cos(wa)*wr,.95,Math.sin(wa)*wr,
   5.5+(wv%3)*2,.14,.55,foam,-wa+.3);}
 /* hull: straked sides, tapered bow and stern */
 bx(g,0,2.6,0,34,3.6,8.6,hullRed);
 bx(g,0,4.15,0,34.4,.55,9,iron);
 bx(g,0,1.15,0,33,.7,8.2,darkStone);
 for(var st=0;st<9;st++){
  bx(g,-15.2+st*3.8,3.1,4.42,3.5,.5,.16,
   st%2?rust:hullRed);
  bx(g,-15.2+st*3.8,3.1,-4.42,3.5,.5,.16,
   st%2?hullRed:rust);}
 var bow=bx(g,19.6,2.7,0,7.5,3.4,6.4,hullRed,.0);
 bow.rotation.y=.0;bow.scaling.z=.72;
 var bowTip=bx(g,24.6,2.9,0,4.6,3,3.4,hullRed);
 bowTip.rotation.y=.62;
 var stern=bx(g,-19.4,2.7,0,6.8,3.4,7,hullRed);
 stern.scaling.z=.8;
 var sternTip=bx(g,-23.8,2.9,0,4,3,4.2,hullRed);
 sternTip.rotation.y=-.55;
 bx(g,0,4.55,0,36,.28,8.2,wood);
 for(var dp2=0;dp2<12;dp2++)
  bx(g,-16.5+dp2*3,4.72,0,2.7,.08,7.8,
   dp2%2?wood:canvas);
 /* railing posts and rails both sides */
 for(var rp3=0;rp3<13;rp3++){
  bx(g,-17+rp3*2.85,5.35,3.95,.11,1.25,.11,steel);
  bx(g,-17+rp3*2.85,5.35,-3.95,.11,1.25,.11,steel);}
 bx(g,0,5.95,3.95,35,.09,.09,steel);
 bx(g,0,5.95,-3.95,35,.09,.09,steel);
 bx(g,0,5.45,3.95,35,.06,.06,steel);
 bx(g,0,5.45,-3.95,35,.06,.06,steel);
 /* deckhouse, wheelhouse, funnel */
 bx(g,-8,6.3,0,11,3.2,6,cream);
 var dhRoof=bx(g,-8,8.05,0,11.8,.4,6.7,slate);
 dhRoof.rotation.z=.05;
 for(var cw=0;cw<5;cw++){
  bx(g,-12.2+cw*2.15,6.6,3.06,1.25,1.5,.12,
   cw%2?S.winMat:slate);
  bx(g,-12.2+cw*2.15,6.6,-3.06,1.25,1.5,.12,
   cw%2?slate:S.winMat);}
 bx(g,-8,5.6,3.06,1.7,2.1,.14,darkStone);
 bx(g,4.5,6.7,0,6.4,4,5.4,olive);
 bx(g,4.5,8.85,0,7,.4,6,iron);
 for(var ww=0;ww<4;ww++)
  bx(g,2.2+ww*1.55,7.5,2.76,1.15,1.35,.12,S.winMat);
 bx(g,7.76,7.5,0,.12,1.5,3.6,S.winMat);
 cy(g,-1.5,8.6,0,1.7,4.6,iron,14);
 cy(g,-1.5,10.95,0,1.95,.4,rust,14);
 /* lamp mast amidships with gallery and lamp room */
 bx(g,11,11.5,0,.34,14,.34,steel);
 bx(g,11,5.2,0,1.6,1.4,1.6,iron);
 cy(g,11,15.6,0,3.4,.3,iron,16);
 for(var gp=0;gp<10;gp++){
  var ga=gp/10*Math.PI*2;
  bx(g,11+Math.cos(ga)*1.6,16.25,Math.sin(ga)*1.6,
   .09,1.1,.09,steel);}
 cy(g,11,16.75,0,3.3,.09,steel,16);
 S.lampMat=mat("r103l_lamp","#f2d49a","#000000");
 cy(g,11,17.6,0,1.9,1.7,S.lampMat,12);
 cy(g,11,18.7,0,2.5,.5,slate,12,.7);
 bx(g,11,19.35,0,.14,1,.14,steel);
 bx(g,11,19.95,0,.5,.5,.5,S.lampMat);
 /* fore and mizzen masts, booms, rigging */
 [[20.5,13],[-17.5,11]].forEach(function(mst){
  bx(g,mst[0],4.7+mst[1]/2,0,.26,mst[1],.26,wood);
  bx(g,mst[0],4.7+mst[1]-1.6,0,.12,.12,5.4,wood);
  bx(g,mst[0],4.7+mst[1]-4.2,0,.12,.12,4.2,wood);});
 segment(g,[11,18.6,0],[20.5,17.2,0],.035,iron);
 segment(g,[11,18.6,0],[-17.5,15.2,0],.035,iron);
 segment(g,[20.5,17.2,0],[26.5,5,0],.035,iron);
 segment(g,[-17.5,15.2,0],[-25.5,5,0],.035,iron);
 [[20.5,17.2],[11,18.6],[-17.5,15.2]].forEach(
  function(mst){
   [-3.9,3.9].forEach(function(z){
    segment(g,[mst[0],mst[1],0],
     [mst[0]+(z>0?2.5:-2.5),5,z],.028,iron);
    segment(g,[mst[0],mst[1]-3.4,0],
     [mst[0],5,z],.028,iron);});});
 segment(g,[11,9,0],[17.5,6.2,2.8],.09,wood);
 segment(g,[-17.5,10,0],[-22.5,6.4,-2.6],.09,wood);
 /* lifeboat on davits, crates, barrels, anchor gear */
 var boat=bx(g,-8,9.15,0,6.4,.9,2.2,cream);
 boat.scaling.z=.85;
 bx(g,-8,9.68,0,5.6,.22,1.7,wood);
 [-10.6,-5.4].forEach(function(x){
  segment(g,[x,8.2,1.6],[x,9.6,.4],.06,steel);
  segment(g,[x,8.2,-1.6],[x,9.6,-.4],.06,steel);});
 for(var ci=0;ci<8;ci++)
  bx(g,13.5+(ci%4)*2.1,5.45+Math.floor(ci/4)*1.25,
   ci%2?2.2:-2.2,1.8,1.15,1.6,ci%2?canvas:wood,ci*.15);
 for(var bl=0;bl<7;bl++){
  cy(g,-15.5+bl*1.45,5.35,bl%2?2.6:-2.6,
   1.05,1.25,bl%2?olive:rust,12);
  cy(g,-15.5+bl*1.45,6.02,bl%2?2.6:-2.6,
   1.12,.1,iron,12);}
 cy(g,24,5.3,0,1.5,1.1,iron,14);
 segment(g,[24,5.6,0],[29,1.2,3.5],.07,iron);
 segment(g,[-24,5.4,0],[-29.5,1.2,-3.5],.07,iron);
 /* buoy ring marking the anchorage */
 for(var by=0;by<12;by++){
  var ba=by/12*Math.PI*2+.26;
  var bxr=Math.cos(ba)*40,bzr=Math.sin(ba)*40;
  cy(g,bxr,1.15,bzr,1.7,1.1,by%2?rust:cream,10,.8);
  bx(g,bxr,2.05,bzr,.14,1,.14,iron);
  bx(g,bxr,2.7,bzr,.42,.42,.42,
   by%3===0?S.winMat:steel);}
 /* rocky shore strip, lamps, pines behind */
 for(var rk=0;rk<16;rk++){
  var rock=bx(g,-46+rk*6.1,1.3+(rk%3)*.5,
   44+(rk%4)*2.2,4.6,2.4+(rk%3),3.8,
   rk%2?stone:darkStone,rk*.4);
  rock.rotation.z=(rk%3-1)*.14;}
 bx(g,0,2.2,52,104,1.6,10,mat("r103l_shore","#565a4c"));
 for(var lr=0;lr<6;lr++){
  bx(g,-40+lr*16,5,49,.16,4.2,.16,iron);
  bx(g,-40+lr*16,7.35,49,.46,.58,.46,S.winMat);
  bx(g,-40+lr*16,7.78,49,.6,.14,.6,iron);}
 for(var pi=0;pi<15;pi++)
  pine(g,-48+pi*6.8,2.8,56+(pi%3)*3.4,
   .9+(pi%4)*.18,trunk,leaf);
 g.position.set(-428,0,-88);g.rotation.y=.62;
 finish(g,true);S.land=g;
 S.landParts=g.getChildMeshes().length;}
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r103kit",scene);
 g.parent=truck;
 var steel=mat("r103t_steel","#454e4a"),
  iron=mat("r103t_iron","#2e3436"),
  olive=mat("r103t_olive","#596348"),
  amber=mat("r103t_amber","#c8b98a"),
  cream=mat("r103t_cream","#ddd6c2"),
  slate=mat("r103t_slate","#3d5a63"),
  rust=mat("r103t_rust","#9a4a32"),
  canvas=mat("r103t_canvas","#8a7f63"),
  wood=mat("r103t_wood","#7a5c3a"),
  tyre=mat("r103t_tyre","#1e2122");
 /* ch6: roof cargo basket over the cab rear,
    crates, jerry can and a tarp roll strapped in */
 var st6=stageNode(g,"r103kit_ch6");
 S.kitLampMat=mat("r103t_lamp","#f2d49a","#000000");
 bx(st6,0,3.02,-1.95,2.05,.09,1.5,iron);
 [-.98,.98].forEach(function(x){
  bx(st6,x,3.3,-1.95,.07,.62,1.5,steel);
  [-2.62,-1.95,-1.28].forEach(function(z){
   bx(st6,x,3.3,z,.09,.66,.09,steel);});});
 [-2.68,-1.22].forEach(function(z){
  bx(st6,0,3.3,z,2.05,.62,.07,steel);
  [-.66,0,.66].forEach(function(x){
   bx(st6,x,3.3,z,.09,.66,.09,steel);});});
 bx(st6,0,3.62,-1.95,2.1,.07,.09,steel);
 bx(st6,-.52,3.38,-2.15,.88,.62,.95,wood);
 bx(st6,-.52,3.72,-2.15,.94,.08,1,iron);
 bx(st6,.55,3.34,-2.2,.8,.55,.85,olive);
 bx(st6,.55,3.65,-2.2,.86,.07,.9,steel);
 bx(st6,.58,3.4,-1.45,.52,.68,.3,rust);
 bx(st6,.58,3.8,-1.45,.36,.1,.24,iron);
 var roll=cy(st6,-.55,3.42,-1.42,.52,1.05,canvas,12);
 roll.rotation.z=Math.PI/2;
 [-.85,-.25].forEach(function(x){
  var strap=cy(st6,x,3.42,-1.42,.56,.09,iron,12);
  strap.rotation.z=Math.PI/2;});
 segment(st6,[-.95,3.05,-2.6],[-.7,2.62,-2.75],.04,steel);
 segment(st6,[.95,3.05,-2.6],[.7,2.62,-2.75],.04,steel);
 segment(st6,[-.95,3.05,-1.3],[-.7,2.62,-1.15],.04,steel);
 segment(st6,[.95,3.05,-1.3],[.7,2.62,-1.15],.04,steel);
 bx(st6,1.06,3.32,-1.95,.06,.34,.5,S.kitLampMat);
 S.kitStages[6]=st6;
 /* ch7: side spare wheel, tool chest, rear step,
    marker lamps and a pennant on the basket */
 var st7=stageNode(g,"r103kit_ch7");
 var spare=cy(st7,1.38,1.28,.35,1.28,.42,tyre,18);
 spare.rotation.z=Math.PI/2;
 var hub=cy(st7,1.62,1.28,.35,.52,.1,steel,12);
 hub.rotation.z=Math.PI/2;
 for(var lug=0;lug<5;lug++){
  var la=lug/5*Math.PI*2;
  bx(st7,1.68,1.28+Math.sin(la)*.17,.35+Math.cos(la)*.17,
   .07,.09,.09,iron);}
 segment(st7,[1.05,.75,.35],[1.35,1.2,.35],.06,steel);
 segment(st7,[1.05,1.8,.35],[1.35,1.36,.35],.06,steel);
 bx(st7,-1.32,.92,.5,.34,1.05,1.7,olive);
 bx(st7,-1.32,1.5,.5,.38,.1,1.76,iron);
 [-.15,.5,1.15].forEach(function(z){
  bx(st7,-1.52,.92,z,.05,.8,.09,steel);});
 bx(st7,-1.54,1.28,.5,.05,.16,.5,amber);
 bx(st7,-1.3,.32,.5,.3,.16,1.5,steel);
 segment(st7,[-1.05,.6,-.2],[-1.3,.85,-.2],.045,steel);
 segment(st7,[-1.05,.6,1.2],[-1.3,.85,1.2],.045,steel);
 bx(st7,0,.52,-3.42,1.7,.1,.42,steel);
 [-.72,.72].forEach(function(x){
  segment(st7,[x,.55,-3.2],[x,.52,-3.6],.045,steel);
  bx(st7,x,.3,-3.55,.5,.42,.06,iron);});
 [-.85,.85].forEach(function(x){
  bx(st7,x,1.02,-3.14,.3,.18,.06,S.kitLampMat);
  bx(st7,x,1.02,2.78,.3,.18,.06,amber);});
 bx(st7,.98,4.15,-2.62,.05,1.15,.05,steel);
 bx(st7,.72,4.52,-2.62,.52,.34,.03,amber,.25);
 bx(st7,.78,4.14,-2.62,.4,.26,.03,cream,.25);
 segment(st7,[-1.1,2.66,-2.95],[1.1,2.66,-2.95],.018,iron);
 for(var fj=0;fj<7;fj++)
  bx(st7,-1.02+fj*.34,2.45,-2.95,.24,.4,.03,
   fj%2?cream:slate,fj*.3);
 S.kitStages[7]=st7;
 finish(g,false);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,basket:false,chest:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[6])S.kitStages[6].setEnabled(chapter>=6);
 if(S.kitStages[7])S.kitStages[7].setEnabled(chapter>=7);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  basket:chapter>=6,chest:chapter>=7,
  chapter:chapter};}
function sniperReadout(type,dist){
 if(type!=="turret_sniper")return null;
 dist=Math.max(0,Number(dist)||0);
 var band=dist<=8?"close":dist<=22?"good":"far";
 var text=band==="close"?
  "sniper turret · "+Math.round(dist)+
   "m from the core, wasted here, it needs a long lane":
  band==="good"?
  "sniper turret · "+Math.round(dist)+
   "m from the core, long lane covered, specials die early":
  "sniper turret · "+Math.round(dist)+
   "m from the core, far out, nothing supports it there";
 return {band:band,dist:Math.round(dist),text:text};}
function sniperEl(){
 var el=document.getElementById("r103sniper");
 if(!el){el=document.createElement("div");
  el.id="r103sniper";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "top:min(712px,calc(100vh - 94px));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(141,167,124,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);}
 return el;}
function sniperTick(){
 var el=sniperEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.sniper&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var dist=Math.hypot((ghost.x||0)-4,(ghost.z||0)+3);
 var r=sniperReadout(ghost.type,dist);
 if(!r){el.style.opacity="0";return}
 var colour=r.band==="close"?"#bc5146":
  r.band==="good"?"#d4b96a":"#8da77c";
 var html="<b style='color:"+colour+"'>Sniper turret</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastSniperHTML){
  el.innerHTML=html;S.lastSniperHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x+168,PL.z+150);
  var cy2=dy>210;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.land){var dt=Math.hypot(PL.x+428,PL.z+88);
  var ct=dt>580;if(ct!==S.landCulled){
   S.landCulled=ct;
   S.land.setEnabled(!ct);}}}
function yardTick(now){
 var dark=isDark()&&!extrasOff();
 if(S.glowMat)S.glowMat.emissiveColor=
  dark?new BABYLON.Color3(.62,.32,.1):
  new BABYLON.Color3(.24,.12,.04);
 if(S.signMat)S.signMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.66,.52,.28):
  new BABYLON.Color3(0,0,0);
 if(S.beaconMat)S.beaconMat.emissiveColor=
  dark&&S.beacon&&S.yardChapter>=5&&
  Math.floor(now/2000)%2===0?
  new BABYLON.Color3(.7,.54,.3):
  new BABYLON.Color3(0,0,0);
 if(S.winMat)S.winMat.emissiveColor=
  dark&&S.beacon?
  new BABYLON.Color3(.55,.34,.14):
  new BABYLON.Color3(0,0,0);
 if(S.lampMat)S.lampMat.emissiveColor=
  dark&&S.beacon&&Math.floor(now/2400)%2===0?
  new BABYLON.Color3(.85,.62,.3):
  new BABYLON.Color3(.12,.09,.05);
 if(S.kitLampMat)S.kitLampMat.emissiveColor=
  dark&&S.beacon&&S.kitChapter>=6?
  new BABYLON.Color3(.85,.62,.3):
  new BABYLON.Color3(0,0,0);}
function soundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)return;
 var now=Date.now();
 var d=Math.hypot(PL.x+168,PL.z+150);
 if(d<18&&now-S.lastSoundAt>30000){
  S.lastSoundAt=now;
  playSample("creak",clamp(.2-d*.008,.05,.2));}
 var dt=Math.hypot(PL.x+428,PL.z+88);
 if(dt<140&&now-S.lastLandAt>34000){
  S.lastLandAt=now;
  playSample("waves",clamp(.18-dt*.001,.04,.18));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)sniperTick();}
 catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF102&&
      DF102.state().ready))return;
 S.ready=true;
 buildYard();buildLand();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.land)buildLand();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF103B={refreshYard:refreshYard,
 coilsFor:coilsFor,refreshKit:refreshKit,
 sniperReadout:sniperReadout,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","sniper","kitOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();},
 state:function(){return {ready:S.ready,
  yard:!!S.yard,yardParts:S.yardParts,
  yardChapter:S.yardChapter,coilsOn:S.coilsOn,
  yardCulled:S.yardCulled,land:!!S.land,
  landParts:S.landParts,landCulled:S.landCulled,
  kit:!!S.kit,kitParts:S.kitParts,
  kitChapter:S.kitChapter,errors:S.errors};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 103 wiring: panel section, R103 save trailer,
   proof. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 saveWrapped:false,tick:0};
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function checksum(str){var h=5381;
 for(var i=0;i<str.length;i++)
  h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);}
function esc(s){if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;}catch(e){return false}}
function aState(){try{return window.DF103A?DF103A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF103B?DF103B.state():{}}
 catch(e){return {}}}
var EXPECTED=["~R40~","~R42~","~R45~","~R48~","~R50~",
 "~R51~","~R52~","~R53~","~R54~","~R55~","~R56~",
 "~R57~","~R58~","~R59~","~R60~","~R61~","~R62~",
 "~R63~","~R64~","~R65~","~R66~","~R67~","~R68~",
 "~R69~","~R70~","~R71~","~R72~","~R73~","~R74~",
 "~R75~","~R76~","~R77~","~R78~","~R79~","~R80~",
 "~R81~","~R82~","~R83~","~R84~","~R85~","~R86~",
 "~R87~","~R88~","~R89~","~R90~","~R91~","~R92~",
 "~R93~","~R94~","~R95~","~R96~","~R97~","~R98~",
 "~R99~","~R100~","~R101~","~R102~","~R103~"];
function auditSaveChain(code){
 code=String(code||"");
 var missing=[],duplicated=[],positions=[];
 EXPECTED.forEach(function(marker){
  var first=code.indexOf(marker);
  var count=code.split(marker).length-1;
  if(first<0)missing.push(marker);
  if(count>1)duplicated.push(marker);
  positions.push(first);});
 var ordered=true,last=-1;
 positions.forEach(function(pos){
  if(pos>=0){if(pos<last)ordered=false;last=pos;}});
 var finalOk=false,tail=code.split("~R103~");
 if(tail.length>1){
  var parts=tail[tail.length-1]
   .replace(/\s+/g,"").split("~");
  finalOk=parts.length>=2&&checksum(parts[0])===parts[1];}
 var ok=code.length>0&&!missing.length&&
  !duplicated.length&&ordered&&finalOk;
 var problems=[];
 if(missing.length)problems.push("missing "+missing.join(" "));
 if(duplicated.length)
  problems.push("duplicated "+duplicated.join(" "));
 if(!ordered)problems.push("markers out of order");
 if(!finalOk)problems.push("final checksum invalid");
 return {ok:ok,length:code.length,
  markers:EXPECTED.length-missing.length,
  expected:EXPECTED.length,missing:missing,
  duplicated:duplicated,ordered:ordered,finalOk:finalOk,
  text:ok?"chain complete, "+EXPECTED.length+
   " trailers in order, final checksum valid":
   problems.join("; ")||"empty code"};}
function sectionHTML(idPrefix){
 var a=aState(),b=bState(),auditText="not ready";
 try{if(!S.saveWrapped)wrapSave();}catch(e){}
 try{if(window.DF&&DF.exportSave)
  auditText=auditSaveChain(DF.exportSave()).text;}
 catch(e){}
 return "<div id='"+idPrefix+"103' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>FIFTEENTH MORNING · ROPEWALK "+
  "· LIGHTSHIP · ROUND 103</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Fifteenth-morning plate "+
  (a.morning?"ON":"OFF")+
  " · shown "+(a.morningShown||0)+" fifteenth mornings"+
  (a.lastMorningText?" · "+esc(a.lastMorningText):"")+
  (a.morningVisible?", showing now":"")+"<br>"+
  "Day-fifteen checkpoint "+
  (a.fifteenDay?"ON":"OFF")+" · "+
  (a.fifteenSaves||0)+" saved, first light of day 15"+
  (a.fifteenPending?", one pending":"")+"<br>"+
  "Laptop sleep-wake guard "+
  (a.sleepGuard?"ON":"OFF")+
  " · "+(a.sleepSaves||0)+" wake checkpoints"+
  (a.lastSleepText?"<br>"+esc(a.lastSleepText):"")+
  "<br>Chapter ropewalk chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.coilsOn||0)+
  "/12 rope coils wound (components)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Lightship anchorage far horizon · "+
  (b.landParts||0)+" parts, lamp mast, buoy ring, "+
  "rocky shore, beacon "+(a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, roof cargo basket at chapter 6, "+
  "side spare and tool chest at 7, now chapter "+
  Math.max(1,b.kitChapter||1)+"<br>"+
  "Sniper turret whisper "+
  (a.sniper?"ON":"OFF")+
  " while placing a sniper turret<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r103='morning'>Morning plate "+
  (a.morning?"off":"on")+"</button>"+
  "<button data-r103='fifteenDay'>Day-fifteen checkpoint "+
  (a.fifteenDay?"off":"on")+"</button>"+
  "<button data-r103='sleepGuard'>Sleep guard "+
  (a.sleepGuard?"off":"on")+"</button>"+
  "<button data-r103='sounds'>Ropewalk sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r103='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r103='sniper'>Sniper whisper "+
  (a.sniper?"off":"on")+"</button>"+
  "<button data-r103='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r103='copyreport'>Copy round 103 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r103]").forEach(
  function(btn){var act=btn.getAttribute("data-r103");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="copyreport"){
     if(window.DF103A)DF103A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF103A)DF103A.setPrefs(next);
    if(window.DF103B)DF103B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"103"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"103");
   if(old)old.remove();injectInto(c,pair[1]);});}
function watchPanels(){
 var body=document.getElementById("r42panelBody");
 if(body&&!S._panelObs){
  S._panelObs=new MutationObserver(function(){
   injectInto(body,"panel")});
  S._panelObs.observe(body,{childList:true});
  injectInto(body,"panel");}
 var sheet=document.getElementById("sheetBody");
 if(sheet&&!S._sheetObs){
  S._sheetObs=new MutationObserver(function(){
   if(document.getElementById("setQual")||
      document.getElementById("saveCode"))
    injectInto(sheet,"sheet")});
  S._sheetObs.observe(sheet,{childList:true});}}
function trailerData(){var a=aState();
 return {v:1,morning:!!a.morning,
  fifteenDay:!!a.fifteenDay,
  sleepGuard:!!a.sleepGuard,
  sounds:!!a.sounds,beacon:!!a.beacon,
  sniper:!!a.sniper,kitOn:!!a.kitOn,
  fifteenSaves:a.fifteenSaves||0,
  morningShown:a.morningShown||0,
  sleepSaves:a.sleepSaves||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF103A)DF103A.setPrefs(data);
 if(window.DF103B)DF103B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF102&&DF102.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R103~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R103~");
  var core=parts[0].replace(/\s+/g,"");
  var ok=origImport(core);if(!ok)return ok;
  if(parts.length>1){
   var tail=parts[1].replace(/\s+/g,"").split("~");
   try{if(tail.length<2||checksum(tail[0])!==tail[1])
     throw Error("trailer checksum");
    var data=JSON.parse(decodeURIComponent(
     escape(atob(tail[0]))));
    if(!applyTrailer(data))throw Error("trailer version");
   }catch(e){toast("<b>Save repaired.</b><br>Run loaded; "+
     "the Round 103 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF102&&
      DF102.state().ready&&window.DF103A&&window.DF103B&&
      DF103B.state().ready))return;
 S.ready=true;
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF103A)DF103A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest103/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("fifteenth-morning-plate",function(){
  var food=DF103A.morningDecision(15,"day",20,2,30,9,
   true,false);
  var water=DF103A.morningDecision(15,"day",20,30,2,9,
   true,false);
  var meds=DF103A.morningDecision(15,"day",20,30,30,0,
   true,false);
  var full=DF103A.morningDecision(15,"day",20,30,30,9,
   true,false);
  var late=DF103A.morningDecision(15,"day",140,30,30,9,
   true,false);
  var day14=DF103A.morningDecision(14,"day",20,30,30,9,
   true,false);
  var night=DF103A.morningDecision(15,"night",20,30,30,9,
   true,false);
  return food.show&&water.show&&meds.show&&
   full.show&&
   food.title.indexOf("Stores")>=0&&
   water.title.indexOf("Water")>=0&&
   meds.title.indexOf("Meds")>=0&&
   !late.show&&!day14.show&&!night.show?
   "Day 15 morning only, stores, water and meds "+
   "read in the title, then it leaves":false;});
 step("day-fifteen-checkpoint",function(){
  var dawn=DF103A.fifteenDecision(15,"day",false,true,
   false,false);
  var again=DF103A.fifteenDecision(15,"day",true,true,
   false,false);
  var before=DF103A.fifteenDecision(14,"day",false,true,
   false,false);
  var night=DF103A.fifteenDecision(15,"night",false,true,
   false,false);
  var busy=DF103A.fifteenDecision(15,"day",false,true,
   false,true);
  var susp=DF103A.fifteenDecision(15,"day",false,true,
   true,false);
  return dawn.save&&!again.save&&!before.save&&
   !night.save&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone?
   "once at first light of day 15, "+
   "busy and suspended postpone":false;});
 step("laptop-sleep-wake-guard",function(){
  var steady=DF103A.sleepDecision(1,true,false,
   false,true,9999,false);
  var woke=DF103A.sleepDecision(3600,true,false,
   false,true,9999,false);
  var busy=DF103A.sleepDecision(3600,true,false,
   true,true,9999,false);
  var susp=DF103A.sleepDecision(3600,true,true,
   false,true,9999,false);
  var recent=DF103A.sleepDecision(3600,true,false,
   false,true,60,false);
  var off=DF103A.sleepDecision(3600,true,false,
   false,false,9999,false);
  var hidden=DF103A.sleepDecision(3600,true,false,
   false,true,9999,true);
  return !steady.save&&woke.save&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone&&
   !recent.save&&!off.save&&!hidden.save?
   "checkpoints after a sleep gap, steady heartbeat "+
   "and hidden tab ignored, busy postpones":false;});
 step("chapter-ropewalk",function(){
  var f1=DF103B.refreshYard(0,1);
  var f3=DF103B.refreshYard(11,3);
  var f5=DF103B.refreshYard(30,5);
  DF103B.refreshYard();
  var b=DF103B.state();
  return b.yard&&f5.parts>=150&&
   f1.coils===0&&f3.coils===6&&f5.coils===12&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   f5.parts+" parts at full stores, rope coils "+
   "track components 0/6/12, chapters 2-5 add stages":
   false;});
 step("lightship-anchorage",function(){
  var b=DF103B.state();
  return b.land&&b.landParts>=240?
   b.landParts+" parts far horizon, moored lightship, "+
   "lamp mast, buoy ring and rocky shore":false;});
 step("truck-kit",function(){
  var t1=DF103B.refreshKit(1);
  var t6=DF103B.refreshKit(6);
  var t7=DF103B.refreshKit(7);
  DF103B.refreshKit();
  var b=DF103B.state();
  return b.kit&&b.kitParts>=50&&
   !t1.basket&&t6.basket&&!t6.chest&&t7.chest&&
   t7.parts>t6.parts&&t6.parts>t1.parts?
   b.kitParts+" parts on the truck; roof cargo "+
   "basket at chapter 6, side spare and chest at 7":
   false;});
 step("sniper-whisper",function(){
  var close=DF103B.sniperReadout("turret_sniper",4);
  var good=DF103B.sniperReadout("turret_sniper",16);
  var far=DF103B.sniperReadout("turret_sniper",30);
  var wall=DF103B.sniperReadout("wall",16);
  return close.band==="close"&&good.band==="good"&&
   far.band==="far"&&wall===null?
   close.text+" | "+far.text+
   "; silent for other builds":false;});
 step("export-chain-r103",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R103 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r103proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 103 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 103\n"+JSON.stringify(DF103.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF103={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,morning:a.morning,
   morningVisible:a.morningVisible,
   morningShown:a.morningShown,
   fifteenSaves:a.fifteenSaves,
   sleepSaves:a.sleepSaves,
   lastSleepText:a.lastSleepText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,coilsOn:b.coilsOn,
   yardCulled:b.yardCulled,
   land:b.land,
   landParts:b.landParts,
   landCulled:b.landCulled,
   kit:b.kit,kitParts:b.kitParts,
   kitChapter:b.kitChapter,
   saveWrapped:S.saveWrapped,
   errors:S.errors+(a.errors||0)+(b.errors||0),
   proof:S.proof};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 104: sixteenth-morning plate, day-sixteen
   checkpoint autosave, laptop slow-connection guard.
   DF104A. */
(function(){
"use strict";
var S={ready:false,errors:0,morning:true,
 sixteenDay:true,connGuard:true,sounds:true,
 beacon:true,flame:true,kitOn:true,
 sixteenSaves:0,morningShown:0,connSaves:0,
 morningSince:0,wasMorning:false,morningVisible:false,
 morningCounted:false,sixteenDone:false,pendingAt:0,
 connPendingAt:0,lastConnAt:0,lastConnText:"",
 wasConstrained:null,connLabel:"",
 lastMorningText:""};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r104")||"null");
 if(p){["morning","sixteenDay","connGuard","sounds",
  "beacon","flame","kitOn"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["sixteenSaves","morningShown","connSaves"].forEach(
   function(k){if(typeof p[k]==="number")S[k]=p[k]});
  if(S.sixteenSaves>0)S.sixteenDone=true;}}
catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted||!S.sounds)return false;
 try{var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;}catch(e){return false}}
function storePrefs(){try{localStorage.setItem(
 "deadfrequency.r104",JSON.stringify({
  morning:S.morning,sixteenDay:S.sixteenDay,
  connGuard:S.connGuard,sounds:S.sounds,
  beacon:S.beacon,flame:S.flame,
  kitOn:S.kitOn,sixteenSaves:S.sixteenSaves,
  morningShown:S.morningShown,
  connSaves:S.connSaves}))}catch(e){}}
function refreshSections(){try{if(window.DF104&&
 DF104.refreshSections)DF104.refreshSections()}catch(e){}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 return r?Math.max(0,Number(r[k])||0):0;}
/* ===== sixteenth morning: fuel, ammo, metal ===== */
function morningDecision(day,phase,elapsed,fuel,
 ammo,metal,playing,busy){
 if(!playing)return {show:false,reason:"not in a run"};
 if(day!==16)return {show:false,reason:"sixteenth morning only"};
 if(phase!=="day")
  return {show:false,reason:"morning only"};
 if(busy)return {show:false,reason:"sheet or modal open"};
 if(elapsed>100)
  return {show:false,reason:"morning window closed"};
 fuel=Math.max(0,Number(fuel)||0);
 ammo=Math.max(0,Number(ammo)||0);
 metal=Math.max(0,Number(metal)||0);
 var title,text;
 if(fuel<6){
  title="Fuel dry · the generator eats first";
  text="Almost nothing left to burn. Run the fuel "+
   "station and the distillery today, refine what "+
   "you can, and keep the flame turrets fed.";}
 else if(ammo<60){
  title="Ammo thin · every burst counts";
  text="The reserve will not cover a loud night. "+
   "Sweep the ordnance depot and the police lockers, "+
   "and craft rounds before you craft anything else.";}
 else if(metal<8){
  title="Metal gone · repairs will stall";
  text="No plate left for gates or turret frames. "+
   "Strip the hardware store and the scrapyard, "+
   "and bank the metal before dusk.";}
 else{
  title="Sixteen days standing · the frequency holds";
  text="Fuel, ammo and metal all hold. Repair the "+
   "weak lane, top up the truck, and let night "+
   "sixteen spend itself on your walls.";}
 return {show:true,title:title,text:text};}
function morningEl(){
 var el=document.getElementById("r104morning");
 if(!el){el=document.createElement("div");
  el.id="r104morning";el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:14px;"+
   "bottom:252px;z-index:6;pointer-events:none;"+
   "opacity:0;transition:opacity .35s;"+
   "max-width:min(304px,74vw);"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(141,167,124,.55);"+
   "border-left:3px solid #8da77c;border-radius:2px;"+
   "padding:9px 13px;color:#e2dfd3;"+
   "font:500 13.5px 'IBM Plex Sans',sans-serif;"+
   "line-height:1.45";
  document.body.appendChild(el);}
 return el;}
function morningTick(){
 var el=morningEl();
 var playing=!!(window.G&&G.playing&&!G.menuOrbit);
 var inMorning=playing&&G.day===16&&G.phase==="day";
 if(inMorning&&!S.wasMorning){
  S.morningSince=Date.now();S.morningCounted=false;}
 S.wasMorning=inMorning;
 if(!playing){el.style.opacity="0";
  S.morningVisible=false;return;}
 var elapsed=S.morningSince?
  (Date.now()-S.morningSince)/1000:999;
 var d=morningDecision(G.day,G.phase,elapsed,
  resNow("fuel"),resNow("ammo"),resNow("metal"),
  true,!!(G.sheetOpen||G.modalOpen));
 if(!S.morning||!d.show){el.style.opacity="0";
  S.morningVisible=false;return;}
 var html="<b style='color:#cfe0bd;"+
  "letter-spacing:.14em;text-transform:uppercase;"+
  "font-family:'Barlow Condensed',sans-serif;"+
  "font-size:13px'>Sixteenth morning · "+
  esc(d.title)+"</b><br>"+esc(d.text);
 if(el.innerHTML!==html)el.innerHTML=html;
 if(!S.morningCounted){
  S.morningCounted=true;S.morningShown++;
  S.lastMorningText=d.title;storePrefs();
  playSample("static",.06);}
 el.style.opacity=".94";S.morningVisible=true;}
/* ===== day-sixteen checkpoint: past two weeks ===== */
function sixteenDecision(day,phase,already,playing,
 suspended,busy){
 day=Math.max(0,Number(day)||0);
 if(!playing)return {save:false,reason:"not in a run"};
 if(day!==16)
  return {save:false,reason:"sixteenth morning only"};
 if(phase!=="day")
  return {save:false,reason:"checkpoint at first light"};
 if(already)return {save:false,
  reason:"day-sixteen checkpoint already saved"};
 if(suspended)return {save:false,postpone:true,
  reason:"checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"checkpoint postponed, sheet or modal open"};
 return {save:true,reason:"sixteen days standing, "+
  "checkpoint at first light"};}
function suspendedNow(){
 try{return !!(window.DF42&&
  DF42.state().suspended)}catch(e){return false}}
function sixteenTick(){
 if(!(window.G&&G.playing))return;
 if(G.day<16)S.sixteenDone=false;
 var busy=!!(G.sheetOpen||G.modalOpen);
 var suspended=suspendedNow();
 var now=Date.now();
 var d=sixteenDecision(G.day,G.phase,S.sixteenDone,
  true,suspended,busy);
 if(!S.sixteenDay){S.pendingAt=0;return;}
 if(d.save&&!S.pendingAt)S.pendingAt=now+2500;
 if(S.pendingAt&&now>=S.pendingAt){
  var d2=sixteenDecision(G.day,G.phase,S.sixteenDone,
   true,suspended,busy);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("day-sixteen")!==false)}catch(e){ }
   if(ok){S.sixteenSaves++;S.sixteenDone=true;
    S.pendingAt=0;playSample("static",.12);
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+3000;
  else S.pendingAt=0;}}
/* ===== laptop slow-connection guard: tethering, travel,
   a throttled hotspot. District assets stream in as you
   move, so when the link drops to 2g or data saver
   switches on mid-run, checkpoint once in case the
   stream stalls or the tab gets discarded. Only the
   transition into the constrained state counts, at
   most once every ten minutes. Browsers that do not
   report a connection simply never trigger it. */
function connectionDecision(constrained,transition,
 playing,suspended,busy,enabled,sinceLastSec){
 if(!enabled)return {save:false,reason:"guard off"};
 if(!playing)return {save:false,reason:"not in a run"};
 if(!constrained)return {save:false,
  reason:"connection not constrained"};
 if(!transition)return {save:false,
  reason:"already constrained, no new drop"};
 if(sinceLastSec<600)return {save:false,
  reason:"connection checkpoint saved recently"};
 if(suspended)return {save:false,postpone:true,
  reason:"connection checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"connection checkpoint postponed, sheet or modal open"};
 return {save:true,
  reason:"connection thinned, checkpoint saved"};}
function connectionNow(){
 try{var c=navigator.connection;
  if(!c)return null;
  var type=String(c.effectiveType||"");
  var constrained=!!c.saveData||
   type==="slow-2g"||type==="2g";
  return {constrained:constrained,
   label:c.saveData?"data saver on":
    (type||"unknown link")};}catch(e){return null}}
function connTick(){
 var now=Date.now();
 var c=connectionNow();
 if(!c)return;
 if(S.wasConstrained===null){
  S.wasConstrained=c.constrained;
  S.connLabel=c.label;return;}
 var transition=c.constrained&&!S.wasConstrained;
 S.wasConstrained=c.constrained;
 if(c.constrained)S.connLabel=c.label;
 if(transition&&!S.connPendingAt){
  var d=connectionDecision(true,true,
   !!(window.G&&G.playing),suspendedNow(),
   !!(window.G&&(G.sheetOpen||G.modalOpen)),
   S.connGuard,(now-S.lastConnAt)/1000);
  if(d.save||d.postpone)S.connPendingAt=now+800;
  return;}
 if(!S.connPendingAt||now<S.connPendingAt)return;
 if(!c.constrained){S.connPendingAt=0;return;}
 var busy=!!(window.G&&(G.sheetOpen||G.modalOpen));
 var d2=connectionDecision(true,true,
  !!(window.G&&G.playing),suspendedNow(),busy,
  S.connGuard,(now-S.lastConnAt)/1000);
 if(d2.save){var ok=false;
  try{ok=!!(window.DF42&&
   DF42.autosave("slow-connection")!==false)}catch(e){ }
  if(ok){S.connSaves++;S.connPendingAt=0;
   S.lastConnAt=now;
   S.lastConnText="link dropped to "+S.connLabel;
   playSample("static",.12);
   storePrefs();refreshSections();
   if(window.toast)toast(
    "<b>Connection thinned.</b><br>The "+
    esc(S.lastConnText)+
    ". Checkpoint saved in case streaming stalls.",5600);}
  else S.connPendingAt=now+8000;}
 else if(d2.postpone)S.connPendingAt=now+3000;
 else S.connPendingAt=0;}
function copyReport(){
 var a=window.DF104A?DF104A.state():{};
 var b=window.DF104B?DF104B.state():{};
 var text="Dead Frequency round 104 report\n"+
  "Sixteenth-morning plate "+
  (a.morning?"on":"off")+", shown "+
  (a.morningShown||0)+" sixteenth mornings"+
  (a.lastMorningText?" ("+a.lastMorningText+")":"")+
  "\nDay-sixteen checkpoints saved: "+
  (a.sixteenSaves||0)+" (once, first light of day 16)"+
  "\nLaptop slow-connection guard "+
  (a.connGuard?"on":"off")+", "+(a.connSaves||0)+
  " connection checkpoints"+
  (a.lastConnText?" ("+a.lastConnText+")":"")+
  "\nChapter charcoal yard chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.sacksOn||0)+
  "/12 charcoal sacks stacked (fuel)"+
  "\nBascule bridge parts: "+(b.landParts||0)+
  "\nTruck kit parts: "+(b.kitParts||0)+
  ", bed crane at chapter 6, "+
  "stabilisers and slung crate at 7"+
  "\nFlame turret whisper while placing one"+
  "\nDeploy bundle prepared for GitHub Pages.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 104 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}
function tick(){morningTick();sixteenTick();connTick();}
window.DF104A={morningDecision:morningDecision,
 sixteenDecision:sixteenDecision,
 connectionDecision:connectionDecision,
 copyReport:copyReport,tick:tick,
 setPrefs:function(p){if(!p)return;
  ["morning","sixteenDay","connGuard","sounds",
   "beacon","flame","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["sixteenSaves","morningShown","connSaves"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(S.sixteenSaves>0)S.sixteenDone=true;
  if(!S.morning){var el=document.getElementById(
   "r104morning");if(el)el.style.opacity="0";}
  storePrefs();},
 state:function(){return {morning:S.morning,
  sixteenDay:S.sixteenDay,connGuard:S.connGuard,
  sounds:S.sounds,beacon:S.beacon,
  flame:S.flame,kitOn:S.kitOn,
  morningVisible:S.morningVisible,
  morningShown:S.morningShown,
  lastMorningText:S.lastMorningText||null,
  sixteenSaves:S.sixteenSaves,
  sixteenPending:!!S.pendingAt,
  connSaves:S.connSaves,
  connPending:!!S.connPendingAt,
  connLabel:S.connLabel||null,
  lastConnText:S.lastConnText||null,
  errors:S.errors};}};
})();
;
/* Round 104 continued: chapter charcoal yard, bascule
   bridge, truck crane kit, flame turret whisper.
   DF104B. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 flame:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,sacks:[],sacksOn:-1,
 signMat:null,beaconMat:null,glowMat:null,emberMat:null,
 yardCulled:false,land:null,landParts:0,
 landCulled:false,lampMat:null,winMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 kitLampMat:null,lastFlameHTML:"",lastSoundAt:0,
 lastLandAt:0,frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r104")||"null");
 if(p)["sounds","beacon","flame","kitOn"]
  .forEach(function(k){
   if(p[k]===false)S[k]=false});}catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted||!S.sounds)return false;
 try{var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;}catch(e){return false}}
function chapterNow(){var ch=window.G&&G.quests?
 Number(G.quests.chapter):1;
 return clamp(Math.round(ch)||1,1,7);}
function extrasOff(){try{return !!(window.DF54&&
 DF54.state().extrasOff)}catch(e){return false}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 if(!r){try{r=typeof RS!=="undefined"?RS:null}catch(e){}}
 return r?Math.max(0,Number(r[k])||0):0;}
function isDark(){return !!(window.G&&(G.phase==="dusk"||
 G.phase==="night"));}
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null){m.alpha=alpha;m.backFaceCulling=false}
 return m;}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r104bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r104cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;}
function segment(parent,a,b,thick,m){
 var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
 var len=Math.hypot(dx,dy,dz);
 var seg=bx(parent,(a[0]+b[0])/2,(a[1]+b[1])/2,
  (a[2]+b[2])/2,thick,thick,len,m,Math.atan2(dx,dz),0);
 seg.rotation.x=-Math.asin(clamp(dy/len,-1,1));
 return seg;}
function finish(g,freezeStatic){
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.computeWorldMatrix(true);
   m.refreshBoundingInfo();
   if(freezeStatic){
    m.doNotSyncBoundingInfo=true;
    if(m.metadata!=="r104moving")
     m.freezeWorldMatrix();}
  }catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){return m.isEnabled()}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
function kiln(parent,x,z,brick,iron,ember,seed){
 var n=stageNode(parent,"r104kiln");
 n.position.set(x,0,z);n.rotation.y=seed*.21;
 cy(n,0,.28,0,3.5,.56,brick,16,3.1);
 cy(n,0,1.35,0,3.1,1.7,brick,16,1.9);
 cy(n,0,2.55,0,1.9,.95,brick,14,.85);
 cy(n,0,3.12,0,.95,.28,iron,12);
 cy(n,0,1.02,0,3.24,.14,iron,16);
 cy(n,0,2.02,0,2.5,.12,iron,14);
 bx(n,0,.82,1.52,1.05,1.35,.22,iron);
 bx(n,0,.66,1.66,.78,.95,.08,ember);
 bx(n,-.68,1.62,1.24,.34,.5,.14,iron,.4);
 segment(n,[.5,2.9,-.4],[1.15,4.15,-.85],.17,iron);
 cy(n,1.18,4.3,-.88,.34,.34,iron,10);
 bx(n,0,.12,1.95,1.7,.24,.85,brick);
 return n;}
function logStack(parent,x,z,ry,wood,darkWood){
 var n=stageNode(parent,"r104logs");
 n.position.set(x,0,z);n.rotation.y=ry||0;
 [-1.55,1.55].forEach(function(o){
  bx(n,o,.75,0,.13,1.5,.13,darkWood);});
 var rows=[[0,.3,5],[0,.82,4],[0,1.3,3]];
 rows.forEach(function(row,ri){
  for(var i=0;i<row[2];i++){
   var log=cy(n,-(row[2]-1)*.34+i*.68,row[1],0,
    .56,2.7,(i+ri)%2?wood:darkWood,10);
   log.rotation.x=Math.PI/2;}});
 bx(n,0,1.68,0,3.4,.1,2.9,darkWood);
 return n;}
function charcoalSack(parent,x,z,canvas,coal,seed){
 var n=stageNode(parent,"r104sack");
 n.position.set(x,0,z);n.rotation.y=seed*.17;
 bx(n,0,.14,0,1.45,.28,1.45,coal);
 var body=cy(n,0,.78,0,1.18,1.05,canvas,12,.92);
 body.scaling.z=.86;
 cy(n,0,1.42,0,.52,.34,canvas,10,.34);
 bx(n,0,1.3,0,.6,.1,.6,coal);
 bx(n,.34,.86,.5,.34,.44,.06,coal,.3);
 return n;}
function sacksFor(fuel){var n=Number(fuel)||0;
 return n>=38?12:n>=34?11:n>=30?10:n>=26?9:
  n>=22?8:n>=18?7:n>=15?6:n>=12?5:
  n>=9?4:n>=6?3:n>=4?2:n>=2?1:0;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r104yard",scene);
 var wood=mat("r104y_wood","#7a5c3a"),
  darkWood=mat("r104y_dwood","#4c3a28"),
  steel=mat("r104y_steel","#6a7370"),
  iron=mat("r104y_iron","#2e3436"),
  olive=mat("r104y_olive","#596348"),
  sage=mat("r104y_sage","#8da77c"),
  cream=mat("r104y_cream","#e3dcc4"),
  canvas=mat("r104y_canvas","#8a7f63"),
  gravel=mat("r104y_gravel","#5d5a52"),
  brick=mat("r104y_brick","#6e4a3a"),
  coal=mat("r104y_coal","#22211e"),
  slate=mat("r104y_slate","#3d5a63");
 S.glowMat=mat("r104y_glow","#e8a05a","#000000");
 S.emberMat=mat("r104y_ember","#c65a2e","#000000");
 bx(g,0,.07,0,22,.14,16,gravel);
 bx(g,-2,.15,3.2,10,.06,5.6,mat("r104y_ash","#3c3a34"));
 /* burning shed: long open front, slate roof */
 bx(g,1,2.7,-6.4,15,5.4,.3,brick);
 [-6.4,8.4].forEach(function(x){
  bx(g,x,2.7,-3.2,.3,5.4,6.6,wood);});
 for(var rp=0;rp<7;rp++){
  var roof=bx(g,-5.6+rp*2.25,5.95,-3.2,2.4,.14,8,
   rp%2?iron:slate);
  roof.rotation.z=-.1;}
 bx(g,1,5.25,.15,15.4,.45,.3,darkWood);
 [-6.4,-3,.4,3.8,7.2,8.4].forEach(function(x){
  bx(g,x,2.55,.1,.24,5.1,.24,darkWood);});
 bx(g,-2.8,3.7,-6.2,2.1,1.6,.12,S.glowMat);
 bx(g,4.4,3.7,-6.2,2.1,1.6,.12,slate);
 bx(g,1,1.1,-5,8,.16,1.5,wood);
 for(var jr=0;jr<9;jr++)
  cy(g,-2.4+jr*.9,1.45,-5,.42,.55,
   [canvas,coal,olive,cream][jr%4],10);
 cy(g,-7.6,3.3,-5.6,.8,6.6,iron,12);
 cy(g,-7.6,6.75,-5.6,1,.3,steel,12);
 /* three beehive kilns, embers in the mouths */
 kiln(g,-6.2,-1.4,brick,iron,S.emberMat,1);
 kiln(g,-1.4,-2,brick,iron,S.emberMat,2);
 kiln(g,3.6,-1.4,brick,iron,S.emberMat,3);
 logStack(g,8.2,-2.6,.35,wood,darkWood);
 /* twelve sacks in two rows, stacked count tracks
    the fuel in store */
 S.sacks=[];
 for(var v=0;v<12;v++){
  var vx=-8.2+(v%6)*2.9,vz=v<6?2.4:5.4;
  S.sacks.push(charcoalSack(g,vx,vz,
   v%2?canvas:olive,coal,v));}
 logStack(g,-9.2,4.6,1.2,wood,darkWood);
 for(var br=0;br<6;br++){
  cy(g,7.6+(br%3)*1.35,.62,2.2+Math.floor(br/3)*1.55,
   1.05,1.24,br%2?wood:olive,12);
  cy(g,7.6+(br%3)*1.35,1.28,2.2+Math.floor(br/3)*1.55,
   1.12,.1,iron,12);}
 for(var fp=0;fp<13;fp++)
  bx(g,-10.4+fp*1.74,.55,7.6,.13,1.1,.13,
   fp%2?olive:wood);
 bx(g,0,1.02,7.6,21,.09,.09,wood);
 /* ch2: fourth kiln, log splitter, hand cart */
 var st2=stageNode(g,"r104yard_ch2");
 kiln(st2,8.4,-5.4,brick,iron,S.emberMat,4);
 bx(st2,-6.4,.5,-4.6,2.6,.5,1,steel);
 bx(st2,-7.5,1.05,-4.6,.3,1.1,.9,iron);
 bx(st2,-5.4,1,-4.6,.16,.9,.7,steel);
 segment(st2,[-7.3,1.2,-4.6],[-5.6,1.05,-4.6],.14,iron);
 segment(st2,[-6.4,.8,-4.1],[-5.7,1.7,-3.7],.05,steel);
 cy(st2,-5.65,1.76,-3.66,.16,.16,wood,8);
 var splitLog=cy(st2,-6.45,1.02,-4.6,.52,1.5,wood,10);
 splitLog.rotation.z=Math.PI/2;
 bx(st2,-7,1.35,-5.2,3.6,.12,.8,wood);
 for(var pg=0;pg<8;pg++)
  bx(st2,-8.5+pg*.45,1.66,-5.2,.38,.5,.6,
   pg%2?canvas:coal);
 bx(st2,6.8,.55,6.2,1.8,.12,1.15,wood,-.4);
 [-.58,.58].forEach(function(o){
  var wh=cy(st2,6.8+o,.42,6.78,.82,.1,iron,14);
  wh.rotation.z=Math.PI/2;});
 segment(st2,[6.2,.6,5.9],[5.2,1.1,5.1],.05,steel);
 segment(st2,[7.4,.6,5.9],[6.4,1.1,5.1],.05,steel);
 charcoalSack(st2,6.8,6.2,canvas,coal,9);
 S.yardStages[2]=st2;
 /* ch3: lit sign, lanterns, quench trough, hoist */
 var st3=stageNode(g,"r104yard_ch3");
 S.signMat=mat("r104y_sign","#c8b98a","#000000");
 bx(st3,1,4.55,.42,7,.85,.14,darkWood);
 for(var lt=0;lt<9;lt++)
  bx(st3,-1.9+lt*.72,4.55,.52,.44,.5,.05,S.signMat);
 [-6.2,8.2].forEach(function(x){
  bx(st3,x,3.1,.5,.14,1.6,.14,iron);
  bx(st3,x,4.05,.5,.4,.52,.4,S.glowMat);
  bx(st3,x,4.4,.5,.54,.12,.54,iron);});
 bx(st3,-3.4,.5,.9,3.8,1,1.35,steel);
 bx(st3,-3.4,1.04,.9,3.5,.1,1.1,
  mat("r104y_water","#24383e"));
 bx(st3,5.6,2.6,.6,.16,5.2,.16,steel);
 segment(st3,[5.6,5,.6],[3.9,4.2,1.6],.07,steel);
 segment(st3,[4.15,4.32,1.45],[4.15,2.5,1.45],.03,iron);
 bx(st3,4.15,2.1,1.45,.85,.7,.85,olive);
 segment(st3,[5.6,4.6,.6],[6.9,.4,-.6],.03,iron);
 cy(st3,7.4,.75,.9,1.25,1.5,iron,14);
 cy(st3,7.4,1.56,.9,1.32,.12,coal,14);
 S.yardStages[3]=st3;
 /* ch4: store hut, sack press, water butt, rack */
 var st4=stageNode(g,"r104yard_ch4");
 bx(st4,-9.2,1.5,-4.8,3.1,3,3.5,olive);
 var st4roof=bx(st4,-9.2,3.2,-4.8,3.5,.35,3.9,iron);
 st4roof.rotation.z=.1;
 bx(st4,-9.2,1.3,-2.98,1.2,2.4,.12,darkWood);
 bx(st4,-10.3,2.2,-2.98,.8,.9,.1,S.glowMat);
 bx(st4,9.6,.9,4.6,1.5,1.8,1.15,iron);
 bx(st4,9.6,2,4.6,1.15,.35,.95,steel);
 segment(st4,[9.6,2.2,4.6],[8.3,2.95,4.6],.05,steel);
 cy(st4,8.25,3,4.6,.22,.22,wood,8);
 charcoalSack(st4,9.6,3.1,canvas,coal,5);
 cy(st4,-9.8,1,.2,1.5,2,wood,14);
 cy(st4,-9.8,2.05,.2,1.58,.12,iron,14);
 logStack(st4,-1.8,8.6,0,wood,darkWood);
 S.yardStages[4]=st4;
 /* ch5: beacon mast, banner line, coppice stools */
 var st5=stageNode(g,"r104yard_ch5");
 S.beaconMat=mat("r104y_beacon","#f2d49a","#000000");
 bx(st5,10.2,3.4,-6.4,.16,6.8,.16,steel);
 bx(st5,10.2,7.05,-6.4,.55,.55,.55,S.beaconMat);
 bx(st5,10.2,7.42,-6.4,.72,.12,.72,iron);
 segment(st5,[10.2,6.4,-6.4],[-6.4,5.6,.2],.018,iron);
 var banners=[canvas,olive,cream,sage,coal,brick];
 for(var bn=0;bn<9;bn++){
  var t=bn/8;
  bx(st5,9.5-t*15.2,6.05-t*.75,-5.9+t*5.7,
   .55,.78,.04,banners[bn%banners.length],-.42);}
 bx(st5,-7,.35,6.8,4.8,.7,2.3,darkWood);
 for(var gd=0;gd<12;gd++){
  cy(st5,-8.9+(gd%6)*.78,.95,6.25+Math.floor(gd/6)*1.1,
   .34,.85,gd%2?sage:olive,7,.1);
  cy(st5,-8.9+(gd%6)*.78,.62,6.25+Math.floor(gd/6)*1.1,
   .44,.24,darkWood,8);}
 cy(st5,1.4,1.25,8.9,.85,1.1,cream,12);
 S.yardStages[5]=st5;
 g.position.set(196,0,-132);g.rotation.y=.44;
 finish(g,true);S.yard=g;refreshYard();}
function refreshYard(forceFuel,forceChapter){
 if(!S.yard)return {parts:0,sacks:0};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 var fuel=forceFuel!=null?forceFuel:resNow("fuel");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);});
 var sacks=sacksFor(fuel);
 S.sacks.forEach(function(s,i){
  s.setEnabled(i<sacks)});
 S.yardChapter=chapter;S.sacksOn=sacks;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,sacks:sacks,
  chapter:chapter};}
function pine(parent,x,y,z,scale,trunk,leaf){
 var n=stageNode(parent,"r104pine");
 n.position.set(x,y,z);n.scaling.setAll(scale);
 cy(n,0,1.6,0,.42,3.2,trunk,8);
 cy(n,0,4.2,0,2.6,3.4,leaf,9,.5);
 cy(n,0,6.1,0,1.8,2.8,leaf,9,.28);
 cy(n,0,7.7,0,1.1,2.2,leaf,9,.1);
 return n;}
function buildLand(){
 if(S.land||!window.scene)return;
 var g=new BABYLON.TransformNode("r104land",scene);
 var stone=mat("r104l_stone","#8b8578"),
  darkStone=mat("r104l_dstone","#4c4a44"),
  steel=mat("r104l_steel","#6a7370"),
  iron=mat("r104l_iron","#2e3436"),
  slate=mat("r104l_slate","#3d5a63"),
  olive=mat("r104l_olive","#596348"),
  leaf=mat("r104l_leaf","#44543e"),
  trunk=mat("r104l_trunk","#4c3a28"),
  rust=mat("r104l_rust","#9a4a32"),
  cream=mat("r104l_cream","#ddd6c2"),
  canvas=mat("r104l_canvas","#8a7f63"),
  water=mat("r104l_water","#24383e"),
  foam=mat("r104l_foam","#9db3ad"),
  asphalt=mat("r104l_asphalt","#35373a"),
  wood=mat("r104l_wood","#7a5c3a");
 S.winMat=mat("r104l_win","#e8a05a","#000000");
 S.lampMat=mat("r104l_lamp","#f2d49a","#000000");
 /* bascule bridge: raised leaf, twin towers,
    counterweights, river and road decks */
 bx(g,0,.3,0,120,.6,54,water);
 bx(g,0,.68,0,116,.18,34,mat("r104l_water2","#2c444a"));
 for(var wv=0;wv<22;wv++){
  var wx=-52+wv*4.9,wz=(wv%5-2)*6.4;
  bx(g,wx,.86,wz,4.6+(wv%3)*1.6,.13,.55,foam,
   (wv%4)*.12);}
 /* banks and approach decks, both sides */
 [-1,1].forEach(function(side){
  var cx=side*44;
  bx(g,cx,2.2,0,34,3.4,44,mat("r104l_bank","#565a4c"));
  bx(g,cx,4.15,0,34,.5,11,asphalt);
  [-5.2,5.2].forEach(function(z){
   bx(g,cx,4.55,z,34,.35,.5,stone);});
  for(var ds=0;ds<7;ds++)
   bx(g,cx-side*(3+ds*4.4),4.44,0,2.2,.07,.34,cream);
  for(var rp=0;rp<9;rp++){
   bx(g,cx-side*(2+rp*3.9),5.1,5.45,.11,1.3,.11,steel);
   bx(g,cx-side*(2+rp*3.9),5.1,-5.45,.11,1.3,.11,steel);}
  bx(g,cx,5.72,5.45,34,.09,.09,steel);
  bx(g,cx,5.72,-5.45,34,.09,.09,steel);
  for(var lp=0;lp<4;lp++){
   var lx=cx-side*(5+lp*8.6);
   bx(g,lx,7.1,5.9,.16,5.4,.16,iron);
   bx(g,lx,10.05,5.9,.48,.6,.48,S.lampMat);
   bx(g,lx,10.48,5.9,.62,.14,.62,iron);}
  for(var rk=0;rk<8;rk++){
   var rock=bx(g,cx-side*(15.5+(rk%2)*1.6),
    1.2+(rk%3)*.5,-18+rk*5.1,3.8,2.2+(rk%3),3.4,
    rk%2?stone:darkStone,rk*.4);
   rock.rotation.z=(rk%3-1)*.13;}});
 /* piers and fender piles in the channel */
 [-16,16].forEach(function(px){
  bx(g,px,1.6,0,7,3.2,15,stone);
  bx(g,px,3.45,0,7.8,.55,16,darkStone);
  [-5.5,-1.9,1.9,5.5].forEach(function(z){
   cy(g,px+(px<0?-4.6:4.6),1.5,z,.55,3.4,wood,9);});
  bx(g,px+(px<0?-4.6:4.6),3.05,0,.3,.28,13,wood);});
 for(var by=0;by<8;by++){
  var bxr=-38+by*10.8,bzr=by%2?14.5:-14.5;
  cy(g,bxr,1.05,bzr,1.5,1,by%2?rust:cream,10,.72);
  bx(g,bxr,1.9,bzr,.13,.9,.13,iron);
  bx(g,bxr,2.52,bzr,.4,.4,.4,
   by%3===0?S.winMat:steel);}
 /* twin towers with operator cabins */
 [-13,13].forEach(function(tx,ti){
  [-6.4,6.4].forEach(function(z){
   bx(g,tx,10.5,z,2.4,14,2.4,ti?rust:steel);
   bx(g,tx,4.2,z,3.4,1.6,3.4,darkStone);});
  [7,11.5,16].forEach(function(y){
   bx(g,tx,y,0,.5,.5,13.4,steel);
   segment(g,[tx,y-2,-6.4],[tx,y+2,6.4],.16,iron);
   segment(g,[tx,y+2,-6.4],[tx,y-2,6.4],.16,iron);});
  bx(g,tx,18.1,0,3.4,.7,15.4,iron);
  bx(g,tx,20.6,0,5.4,4.4,7,cream);
  var cabRoof=bx(g,tx,23.05,0,6,.5,7.8,slate);
  cabRoof.rotation.z=ti?-.06:.06;
  for(var cw=0;cw<3;cw++){
   bx(g,tx+(ti?-2.76:2.76),21.2,-2+cw*2,.12,1.7,1.45,
    cw%2?S.winMat:slate);
   bx(g,tx-1.6+cw*1.6,21.2,3.56,1.25,1.7,.12,
    cw%2?slate:S.winMat);}
  bx(g,tx,19.6,-3.56,1.5,2.3,.14,darkStone);
  bx(g,tx,24.15,0,.14,1.7,.14,steel);
  bx(g,tx,25.2,0,.52,.52,.52,S.lampMat);
  /* counterweight block hung behind each tower */
  bx(g,tx+(ti?4.4:-4.4),7.5,0,3.2,5.6,9.5,darkStone);
  bx(g,tx+(ti?4.4:-4.4),10.6,0,3.5,.5,10,iron);
  [-3.6,3.6].forEach(function(z){
   segment(g,[tx,17.6,z],
    [tx+(ti?4.4:-4.4),10.8,z],.14,iron);});});
 /* raised leaf, west side, tipped toward the sky */
 var leafG=stageNode(g,"r104leaf");
 leafG.position.set(-13,5.2,0);
 leafG.rotation.z=.92;
 bx(leafG,11,0,0,24,.55,10.4,asphalt);
 [-4.7,4.7].forEach(function(z){
  bx(leafG,11,-.85,z,24,1.2,.55,rust);
  bx(leafG,11,1.15,z,24,.09,.09,steel);
  bx(leafG,11,.62,z,24,.06,.06,steel);});
 for(var cb=0;cb<8;cb++)
  bx(leafG,1.6+cb*2.9,-.95,0,.4,.5,9.6,iron);
 for(var tp=0;tp<9;tp++){
  bx(leafG,1.4+tp*2.55,.62,4.7,.11,1.25,.11,steel);
  bx(leafG,1.4+tp*2.55,.62,-4.7,.11,1.25,.11,steel);
  if(tp<8){
   segment(leafG,[1.4+tp*2.55,.1,4.7],
    [3.95+tp*2.55,1.2,4.7],.07,iron);
   segment(leafG,[1.4+tp*2.55,.1,-4.7],
    [3.95+tp*2.55,1.2,-4.7],.07,iron);}}
 for(var dm=0;dm<6;dm++)
  bx(leafG,2.6+dm*3.6,.33,0,2,.07,.34,cream);
 [-3.4,0,3.4].forEach(function(z){
  bx(leafG,23.1,.55,z,.5,.7,.5,S.lampMat);});
 bx(leafG,-1.8,-1.5,0,3.6,2.6,9,darkStone);
 /* lowered leaf, east side, nearly home */
 var leaf2=stageNode(g,"r104leaf2");
 leaf2.position.set(13,5.2,0);
 leaf2.rotation.z=-.07;
 bx(leaf2,-11,0,0,24,.55,10.4,asphalt);
 [-4.7,4.7].forEach(function(z){
  bx(leaf2,-11,-.85,z,24,1.2,.55,steel);
  bx(leaf2,-11,1.15,z,24,.09,.09,steel);});
 for(var cb2=0;cb2<8;cb2++)
  bx(leaf2,-1.6-cb2*2.9,-.95,0,.4,.5,9.6,iron);
 for(var tp2=0;tp2<9;tp2++){
  bx(leaf2,-1.4-tp2*2.55,.62,4.7,.11,1.25,.11,steel);
  bx(leaf2,-1.4-tp2*2.55,.62,-4.7,.11,1.25,.11,steel);}
 for(var dm2=0;dm2<6;dm2++)
  bx(leaf2,-2.6-dm2*3.6,.33,0,2,.07,.34,cream);
 bx(leaf2,1.8,-1.5,0,3.6,2.6,9,darkStone);
 /* shore dressing: pines, crates, barrels */
 for(var pi=0;pi<14;pi++)
  pine(g,-56+(pi%7)*4.6+(pi>6?78:0),3.6,
   pi%2?17.5:-17.5,.85+(pi%4)*.17,trunk,leaf);
 for(var ci=0;ci<8;ci++)
  bx(g,-40+(ci%4)*2.2,4.95+Math.floor(ci/4)*1.25,
   ci%2?8.6:-8.6,1.9,1.15,1.7,ci%2?canvas:wood,ci*.15);
 for(var bl=0;bl<7;bl++){
  cy(g,34+bl*1.5,4.95,bl%2?8.8:-8.8,
   1.05,1.25,bl%2?olive:rust,12);
  cy(g,34+bl*1.5,5.62,bl%2?8.8:-8.8,
   1.12,.1,iron,12);}
 g.position.set(452,0,104);g.rotation.y=-.52;
 finish(g,true);S.land=g;
 S.landParts=g.getChildMeshes().length;}

function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r104kit",scene);
 g.parent=truck;
 var steel=mat("r104t_steel","#454e4a"),
  iron=mat("r104t_iron","#2e3436"),
  olive=mat("r104t_olive","#596348"),
  amber=mat("r104t_amber","#c8b98a"),
  cream=mat("r104t_cream","#ddd6c2"),
  slate=mat("r104t_slate","#3d5a63"),
  rust=mat("r104t_rust","#9a4a32"),
  canvas=mat("r104t_canvas","#8a7f63"),
  wood=mat("r104t_wood","#7a5c3a");
 /* ch6: bed crane behind the cab, boom over the
    rear, winch drum, cable and hook */
 var st6=stageNode(g,"r104kit_ch6");
 S.kitLampMat=mat("r104t_lamp","#f2d49a","#000000");
 bx(st6,.72,1.62,-2.35,.78,.34,.78,iron);
 for(var bt=0;bt<6;bt++){
  var ba=bt/6*Math.PI*2;
  bx(st6,.72+Math.cos(ba)*.32,1.84,-2.35+Math.sin(ba)*.32,
   .09,.1,.09,steel);}
 cy(st6,.72,2.02,-2.35,.62,.46,steel,14);
 bx(st6,.72,2.62,-2.35,.44,.85,.44,rust);
 bx(st6,.72,3.12,-2.35,.58,.22,.58,iron);
 segment(st6,[.72,3.05,-2.45],[.72,4.35,-4.15],.17,rust);
 segment(st6,[.72,4.35,-4.15],[.72,4.62,-4.85],.12,steel);
 for(var lc=0;lc<5;lc++){
  var lt2=lc/4;
  segment(st6,[.55,3.18+lt2*1.05,-2.62-lt2*1.35],
   [.89,3.32+lt2*1.05,-2.8-lt2*1.35],.04,iron);}
 segment(st6,[.72,3.18,-2.2],[.72,4.3,-4.05],.035,iron);
 segment(st6,[.5,2.85,-2.35],[.68,3.6,-3.25],.05,steel);
 segment(st6,[.94,2.85,-2.35],[.76,3.6,-3.25],.05,steel);
 var drum=cy(st6,.72,2.78,-2.02,.42,.5,iron,14);
 drum.rotation.z=Math.PI/2;
 [-.28,.28].forEach(function(o){
  var fl=cy(st6,.72+o,2.78,-2.02,.56,.07,steel,14);
  fl.rotation.z=Math.PI/2;});
 bx(st6,.3,2.62,-2.35,.3,.55,.5,olive);
 bx(st6,1.14,2.5,-2.1,.12,.62,.34,iron);
 segment(st6,[1.14,2.82,-2.1],[1.02,3.14,-2.24],.035,steel);
 cy(st6,1,3.18,-2.26,.11,.11,amber,8);
 segment(st6,[.72,4.6,-4.82],[.72,3.3,-4.82],.03,iron);
 bx(st6,.72,3.18,-4.82,.26,.34,.18,amber);
 segment(st6,[.72,3.02,-4.82],[.6,2.78,-4.9],.05,steel);
 segment(st6,[.6,2.78,-4.9],[.78,2.68,-4.78],.05,steel);
 for(var ws=0;ws<4;ws++)
  bx(st6,.5+ws*.15,1.62,-2.76,.11,.3,.04,
   ws%2?amber:iron,.0);
 bx(st6,.72,4.42,-4.5,.3,.2,.08,S.kitLampMat);
 S.kitStages[6]=st6;
 /* ch7: stabiliser legs, spreader bar with a slung
    crate on the hook, work lamps, pennants */
 var st7=stageNode(g,"r104kit_ch7");
 [-1,1].forEach(function(side){
  bx(st7,side*1.28,1.05,-2.5,.62,.18,.3,steel);
  bx(st7,side*1.56,.55,-2.5,.16,1.05,.16,rust);
  bx(st7,side*1.56,.08,-2.5,.52,.12,.52,iron);
  segment(st7,[side*1.02,.72,-2.28],
   [side*1.52,.95,-2.48],.045,steel);
  cy(st7,side*1.56,1.12,-2.5,.2,.16,amber,10);});
 bx(st7,.72,2.52,-4.82,1.25,.1,.12,steel);
 segment(st7,[.72,2.66,-4.82],[.18,2.56,-4.82],.03,iron);
 segment(st7,[.72,2.66,-4.82],[1.26,2.56,-4.82],.03,iron);
 segment(st7,[.18,2.52,-4.82],[.3,2.05,-4.82],.03,canvas);
 segment(st7,[1.26,2.52,-4.82],[1.14,2.05,-4.82],.03,canvas);
 bx(st7,.72,1.58,-4.82,1.05,.9,.95,wood);
 bx(st7,.72,2.08,-4.82,1.12,.1,1.02,iron);
 [-.3,.3].forEach(function(o){
  bx(st7,.72+o,1.58,-4.82,.09,.94,1,canvas);});
 bx(st7,.72,1.58,-5.32,.44,.4,.04,amber);
 [-.85,.85].forEach(function(x){
  bx(st7,x,1.32,-3.16,.34,.22,.07,S.kitLampMat);
  segment(st7,[x,1.45,-3.1],[x,1.7,-2.95],.04,steel);
  bx(st7,x*1.32,.95,-1.2,.06,.2,.42,amber);
  bx(st7,x*1.32,.95,1.6,.06,.2,.42,cream);});
 bx(st7,-.98,3.9,-2.62,.05,1.3,.05,steel);
 bx(st7,-.72,4.32,-2.62,.52,.34,.03,rust,-.25);
 bx(st7,-.78,3.92,-2.62,.4,.26,.03,cream,-.25);
 segment(st7,[-1.05,2.72,-3.3],[1.05,2.72,-3.3],.018,iron);
 for(var fj=0;fj<7;fj++)
  bx(st7,-.96+fj*.32,2.52,-3.3,.23,.38,.03,
   fj%2?slate:amber,fj*.3);
 bx(st7,-1.3,.92,-2.6,.3,.85,1.1,olive);
 bx(st7,-1.3,1.4,-2.6,.34,.1,1.16,iron);
 bx(st7,-1.47,1.05,-2.6,.05,.18,.5,amber);
 S.kitStages[7]=st7;
 finish(g,false);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,crane:false,crate:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[6])S.kitStages[6].setEnabled(chapter>=6);
 if(S.kitStages[7])S.kitStages[7].setEnabled(chapter>=7);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  crane:chapter>=6,crate:chapter>=7,
  chapter:chapter};}
function flameReadout(type,dist){
 if(type!=="turret_flame")return null;
 dist=Math.max(0,Number(dist)||0);
 var band=dist<=5?"close":dist<=14?"good":"far";
 var text=band==="close"?
  "flame turret · "+Math.round(dist)+
   "m from the core, fire lane crosses your own walls":
  band==="good"?
  "flame turret · "+Math.round(dist)+
   "m from the core, choke point covered, packs burn":
  "flame turret · "+Math.round(dist)+
   "m from the core, far out, fuel runs dry unsupported";
 return {band:band,dist:Math.round(dist),text:text};}
function flameEl(){
 var el=document.getElementById("r104flame");
 if(!el){el=document.createElement("div");
  el.id="r104flame";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "top:min(712px,calc(100vh - 94px));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(141,167,124,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);}
 return el;}
function flameTick(){
 var el=flameEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.flame&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var dist=Math.hypot((ghost.x||0)-4,(ghost.z||0)+3);
 var r=flameReadout(ghost.type,dist);
 if(!r){el.style.opacity="0";return}
 var colour=r.band==="close"?"#bc5146":
  r.band==="good"?"#d4b96a":"#8da77c";
 var html="<b style='color:"+colour+"'>Flame turret</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastFlameHTML){
  el.innerHTML=html;S.lastFlameHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x-196,PL.z+132);
  var cy2=dy>230;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.land){var dt=Math.hypot(PL.x-452,PL.z-104);
  var ct=dt>620;if(ct!==S.landCulled){
   S.landCulled=ct;
   S.land.setEnabled(!ct);}}}
function yardTick(now){
 var dark=isDark()&&!extrasOff();
 if(S.glowMat)S.glowMat.emissiveColor=
  dark?new BABYLON.Color3(.62,.32,.1):
  new BABYLON.Color3(.24,.12,.04);
 if(S.emberMat)S.emberMat.emissiveColor=
  dark?new BABYLON.Color3(.72,.3,.08):
  new BABYLON.Color3(.3,.12,.03);
 if(S.signMat)S.signMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.66,.52,.28):
  new BABYLON.Color3(0,0,0);
 if(S.beaconMat)S.beaconMat.emissiveColor=
  dark&&S.beacon&&S.yardChapter>=5&&
  Math.floor(now/2000)%2===0?
  new BABYLON.Color3(.7,.54,.3):
  new BABYLON.Color3(0,0,0);
 if(S.winMat)S.winMat.emissiveColor=
  dark&&S.beacon?
  new BABYLON.Color3(.55,.34,.14):
  new BABYLON.Color3(0,0,0);
 if(S.lampMat)S.lampMat.emissiveColor=
  dark&&S.beacon&&Math.floor(now/2400)%2===0?
  new BABYLON.Color3(.85,.62,.3):
  new BABYLON.Color3(.12,.09,.05);
 if(S.kitLampMat)S.kitLampMat.emissiveColor=
  dark&&S.beacon&&S.kitChapter>=6?
  new BABYLON.Color3(.85,.62,.3):
  new BABYLON.Color3(0,0,0);}
function soundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)return;
 var now=Date.now();
 var d=Math.hypot(PL.x-196,PL.z+132);
 if(d<18&&now-S.lastSoundAt>30000){
  S.lastSoundAt=now;
  playSample("fire",clamp(.2-d*.008,.05,.2));}
 var dt=Math.hypot(PL.x-452,PL.z-104);
 if(dt<150&&now-S.lastLandAt>34000){
  S.lastLandAt=now;
  playSample("wind",clamp(.18-dt*.001,.04,.18));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)flameTick();}
 catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF103&&
      DF103.state().ready))return;
 S.ready=true;
 buildYard();buildLand();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.land)buildLand();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF104B={refreshYard:refreshYard,
 sacksFor:sacksFor,refreshKit:refreshKit,
 flameReadout:flameReadout,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","flame","kitOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();},
 state:function(){return {ready:S.ready,
  yard:!!S.yard,yardParts:S.yardParts,
  yardChapter:S.yardChapter,sacksOn:S.sacksOn,
  yardCulled:S.yardCulled,land:!!S.land,
  landParts:S.landParts,landCulled:S.landCulled,
  kit:!!S.kit,kitParts:S.kitParts,
  kitChapter:S.kitChapter,errors:S.errors};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 104 wiring: panel section, R104 save trailer,
   proof. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 saveWrapped:false,tick:0};
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function checksum(str){var h=5381;
 for(var i=0;i<str.length;i++)
  h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);}
function esc(s){if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;}catch(e){return false}}
function aState(){try{return window.DF104A?DF104A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF104B?DF104B.state():{}}
 catch(e){return {}}}
var EXPECTED=["~R40~","~R42~","~R45~","~R48~","~R50~",
 "~R51~","~R52~","~R53~","~R54~","~R55~","~R56~",
 "~R57~","~R58~","~R59~","~R60~","~R61~","~R62~",
 "~R63~","~R64~","~R65~","~R66~","~R67~","~R68~",
 "~R69~","~R70~","~R71~","~R72~","~R73~","~R74~",
 "~R75~","~R76~","~R77~","~R78~","~R79~","~R80~",
 "~R81~","~R82~","~R83~","~R84~","~R85~","~R86~",
 "~R87~","~R88~","~R89~","~R90~","~R91~","~R92~",
 "~R93~","~R94~","~R95~","~R96~","~R97~","~R98~",
 "~R99~","~R100~","~R101~","~R102~","~R103~","~R104~"];
function auditSaveChain(code){
 code=String(code||"");
 var missing=[],duplicated=[],positions=[];
 EXPECTED.forEach(function(marker){
  var first=code.indexOf(marker);
  var count=code.split(marker).length-1;
  if(first<0)missing.push(marker);
  if(count>1)duplicated.push(marker);
  positions.push(first);});
 var ordered=true,last=-1;
 positions.forEach(function(pos){
  if(pos>=0){if(pos<last)ordered=false;last=pos;}});
 var finalOk=false,tail=code.split("~R104~");
 if(tail.length>1){
  var parts=tail[tail.length-1]
   .replace(/\s+/g,"").split("~");
  finalOk=parts.length>=2&&checksum(parts[0])===parts[1];}
 var ok=code.length>0&&!missing.length&&
  !duplicated.length&&ordered&&finalOk;
 var problems=[];
 if(missing.length)problems.push("missing "+missing.join(" "));
 if(duplicated.length)
  problems.push("duplicated "+duplicated.join(" "));
 if(!ordered)problems.push("markers out of order");
 if(!finalOk)problems.push("final checksum invalid");
 return {ok:ok,length:code.length,
  markers:EXPECTED.length-missing.length,
  expected:EXPECTED.length,missing:missing,
  duplicated:duplicated,ordered:ordered,finalOk:finalOk,
  text:ok?"chain complete, "+EXPECTED.length+
   " trailers in order, final checksum valid":
   problems.join("; ")||"empty code"};}
function sectionHTML(idPrefix){
 var a=aState(),b=bState(),auditText="not ready";
 try{if(!S.saveWrapped)wrapSave();}catch(e){}
 try{if(window.DF&&DF.exportSave)
  auditText=auditSaveChain(DF.exportSave()).text;}
 catch(e){}
 return "<div id='"+idPrefix+"104' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>SIXTEENTH MORNING · CHARCOAL YARD "+
  "· BASCULE BRIDGE · ROUND 104</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Sixteenth-morning plate "+
  (a.morning?"ON":"OFF")+
  " · shown "+(a.morningShown||0)+" sixteenth mornings"+
  (a.lastMorningText?" · "+esc(a.lastMorningText):"")+
  (a.morningVisible?", showing now":"")+"<br>"+
  "Day-sixteen checkpoint "+
  (a.sixteenDay?"ON":"OFF")+" · "+
  (a.sixteenSaves||0)+" saved, first light of day 16"+
  (a.sixteenPending?", one pending":"")+"<br>"+
  "Laptop slow-connection guard "+
  (a.connGuard?"ON":"OFF")+
  " · "+(a.connSaves||0)+" connection checkpoints"+
  (a.connLabel?" · link "+esc(a.connLabel):"")+
  (a.lastConnText?"<br>"+esc(a.lastConnText):"")+
  "<br>Chapter charcoal yard chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.sacksOn||0)+
  "/12 charcoal sacks stacked (fuel)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Bascule bridge far horizon · "+
  (b.landParts||0)+" parts, raised leaf, twin towers, "+
  "counterweights, beacon "+(a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, bed crane at chapter 6, "+
  "stabilisers and slung crate at 7, now chapter "+
  Math.max(1,b.kitChapter||1)+"<br>"+
  "Flame turret whisper "+
  (a.flame?"ON":"OFF")+
  " while placing a flame turret<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r104='morning'>Morning plate "+
  (a.morning?"off":"on")+"</button>"+
  "<button data-r104='sixteenDay'>Day-sixteen checkpoint "+
  (a.sixteenDay?"off":"on")+"</button>"+
  "<button data-r104='connGuard'>Connection guard "+
  (a.connGuard?"off":"on")+"</button>"+
  "<button data-r104='sounds'>Charcoal sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r104='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r104='flame'>Flame whisper "+
  (a.flame?"off":"on")+"</button>"+
  "<button data-r104='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r104='copyreport'>Copy round 104 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r104]").forEach(
  function(btn){var act=btn.getAttribute("data-r104");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="copyreport"){
     if(window.DF104A)DF104A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF104A)DF104A.setPrefs(next);
    if(window.DF104B)DF104B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"104"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"104");
   if(old)old.remove();injectInto(c,pair[1]);});}
function watchPanels(){
 var body=document.getElementById("r42panelBody");
 if(body&&!S._panelObs){
  S._panelObs=new MutationObserver(function(){
   injectInto(body,"panel")});
  S._panelObs.observe(body,{childList:true});
  injectInto(body,"panel");}
 var sheet=document.getElementById("sheetBody");
 if(sheet&&!S._sheetObs){
  S._sheetObs=new MutationObserver(function(){
   if(document.getElementById("setQual")||
      document.getElementById("saveCode"))
    injectInto(sheet,"sheet")});
  S._sheetObs.observe(sheet,{childList:true});}}
function trailerData(){var a=aState();
 return {v:1,morning:!!a.morning,
  sixteenDay:!!a.sixteenDay,
  connGuard:!!a.connGuard,
  sounds:!!a.sounds,beacon:!!a.beacon,
  flame:!!a.flame,kitOn:!!a.kitOn,
  sixteenSaves:a.sixteenSaves||0,
  morningShown:a.morningShown||0,
  connSaves:a.connSaves||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF104A)DF104A.setPrefs(data);
 if(window.DF104B)DF104B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF103&&DF103.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R104~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R104~");
  var core=parts[0].replace(/\s+/g,"");
  var ok=origImport(core);if(!ok)return ok;
  if(parts.length>1){
   var tail=parts[1].replace(/\s+/g,"").split("~");
   try{if(tail.length<2||checksum(tail[0])!==tail[1])
     throw Error("trailer checksum");
    var data=JSON.parse(decodeURIComponent(
     escape(atob(tail[0]))));
    if(!applyTrailer(data))throw Error("trailer version");
   }catch(e){toast("<b>Save repaired.</b><br>Run loaded; "+
     "the Round 104 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF103&&
      DF103.state().ready&&window.DF104A&&window.DF104B&&
      DF104B.state().ready))return;
 S.ready=true;
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF104A)DF104A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest104/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("sixteenth-morning-plate",function(){
  var fuel=DF104A.morningDecision(16,"day",20,2,200,30,
   true,false);
  var ammo=DF104A.morningDecision(16,"day",20,30,20,30,
   true,false);
  var metal=DF104A.morningDecision(16,"day",20,30,200,2,
   true,false);
  var full=DF104A.morningDecision(16,"day",20,30,200,30,
   true,false);
  var late=DF104A.morningDecision(16,"day",140,30,200,30,
   true,false);
  var day15=DF104A.morningDecision(15,"day",20,30,200,30,
   true,false);
  var night=DF104A.morningDecision(16,"night",20,30,200,30,
   true,false);
  return fuel.show&&ammo.show&&metal.show&&
   full.show&&
   fuel.title.indexOf("Fuel")>=0&&
   ammo.title.indexOf("Ammo")>=0&&
   metal.title.indexOf("Metal")>=0&&
   !late.show&&!day15.show&&!night.show?
   "Day 16 morning only, fuel, ammo and metal "+
   "read in the title, then it leaves":false;});
 step("day-sixteen-checkpoint",function(){
  var dawn=DF104A.sixteenDecision(16,"day",false,true,
   false,false);
  var again=DF104A.sixteenDecision(16,"day",true,true,
   false,false);
  var before=DF104A.sixteenDecision(15,"day",false,true,
   false,false);
  var night=DF104A.sixteenDecision(16,"night",false,true,
   false,false);
  var busy=DF104A.sixteenDecision(16,"day",false,true,
   false,true);
  var susp=DF104A.sixteenDecision(16,"day",false,true,
   true,false);
  return dawn.save&&!again.save&&!before.save&&
   !night.save&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone?
   "once at first light of day 16, "+
   "busy and suspended postpone":false;});
 step("laptop-slow-connection-guard",function(){
  var fast=DF104A.connectionDecision(false,true,true,
   false,false,true,9999);
  var dropped=DF104A.connectionDecision(true,true,true,
   false,false,true,9999);
  var steady=DF104A.connectionDecision(true,false,true,
   false,false,true,9999);
  var busy=DF104A.connectionDecision(true,true,true,
   false,true,true,9999);
  var susp=DF104A.connectionDecision(true,true,true,
   true,false,true,9999);
  var recent=DF104A.connectionDecision(true,true,true,
   false,false,true,60);
  var off=DF104A.connectionDecision(true,true,true,
   false,false,false,9999);
  var menu=DF104A.connectionDecision(true,true,false,
   false,false,true,9999);
  return !fast.save&&dropped.save&&!steady.save&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone&&
   !recent.save&&!off.save&&!menu.save?
   "checkpoints on the drop to 2g or data saver, "+
   "steady slow link ignored, busy postpones":false;});
 step("chapter-charcoal-yard",function(){
  var f1=DF104B.refreshYard(0,1);
  var f3=DF104B.refreshYard(15,3);
  var f5=DF104B.refreshYard(40,5);
  DF104B.refreshYard();
  var b=DF104B.state();
  return b.yard&&f5.parts>=170&&
   f1.sacks===0&&f3.sacks===6&&f5.sacks===12&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   f5.parts+" parts at full stores, charcoal sacks "+
   "track fuel 0/6/12, chapters 2-5 add stages":
   false;});
 step("bascule-bridge",function(){
  var b=DF104B.state();
  return b.land&&b.landParts>=240?
   b.landParts+" parts far horizon, raised leaf, "+
   "twin towers, counterweights and river decks":false;});
 step("truck-kit",function(){
  var t1=DF104B.refreshKit(1);
  var t6=DF104B.refreshKit(6);
  var t7=DF104B.refreshKit(7);
  DF104B.refreshKit();
  var b=DF104B.state();
  return b.kit&&b.kitParts>=50&&
   !t1.crane&&t6.crane&&!t6.crate&&t7.crate&&
   t7.parts>t6.parts&&t6.parts>t1.parts?
   b.kitParts+" parts on the truck; bed crane "+
   "at chapter 6, stabilisers and slung crate at 7":
   false;});
 step("flame-whisper",function(){
  var close=DF104B.flameReadout("turret_flame",3);
  var good=DF104B.flameReadout("turret_flame",10);
  var far=DF104B.flameReadout("turret_flame",22);
  var wall=DF104B.flameReadout("wall",10);
  return close.band==="close"&&good.band==="good"&&
   far.band==="far"&&wall===null?
   close.text+" | "+far.text+
   "; silent for other builds":false;});
 step("export-chain-r104",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R104 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r104proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 104 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 104\n"+JSON.stringify(DF104.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF104={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,morning:a.morning,
   morningVisible:a.morningVisible,
   morningShown:a.morningShown,
   sixteenSaves:a.sixteenSaves,
   connSaves:a.connSaves,
   lastConnText:a.lastConnText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,sacksOn:b.sacksOn,
   yardCulled:b.yardCulled,
   land:b.land,
   landParts:b.landParts,
   landCulled:b.landCulled,
   kit:b.kit,kitParts:b.kitParts,
   kitChapter:b.kitChapter,
   saveWrapped:S.saveWrapped,
   errors:S.errors+(a.errors||0)+(b.errors||0),
   proof:S.proof};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
