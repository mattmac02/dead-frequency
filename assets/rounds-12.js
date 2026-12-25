/* Dead Frequency round layers chunk 12/15 (extracted R109, deferred; order preserved). */
/* Round 91 wiring: panel section, R91 save trailer, proof. */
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
function aState(){try{return window.DF91A?DF91A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF91B?DF91B.state():{}}
 catch(e){return {}}}
var EXPECTED=["~R40~","~R42~","~R45~","~R48~","~R50~",
 "~R51~","~R52~","~R53~","~R54~","~R55~","~R56~",
 "~R57~","~R58~","~R59~","~R60~","~R61~","~R62~",
 "~R63~","~R64~","~R65~","~R66~","~R67~","~R68~",
 "~R69~","~R70~","~R71~","~R72~","~R73~","~R74~",
 "~R75~","~R76~","~R77~","~R78~","~R79~","~R80~",
 "~R81~","~R82~","~R83~","~R84~","~R85~","~R86~",
 "~R87~","~R88~","~R89~","~R90~","~R91~"];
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
 var finalOk=false,tail=code.split("~R91~");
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
 try{if(window.DF&&DF.exportSave)
  auditText=auditSaveChain(DF.exportSave()).text;}
 catch(e){}
 return "<div id='"+idPrefix+"91' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>THIRD MORNING · SMOKEHOUSE "+
  "· GONDOLA STATION · ROUND 91</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Third-morning plate "+
  (a.morning?"ON":"OFF")+
  " · shown "+(a.morningShown||0)+" third mornings"+
  (a.lastMorningText?" · "+esc(a.lastMorningText):"")+
  (a.morningVisible?", showing now":"")+"<br>"+
  "Dawn-survived checkpoint "+
  (a.dawnSave?"ON":"OFF")+" · "+
  (a.dawnSaves||0)+" saved, once per survived night"+
  (a.dawnPending?", one pending":"")+"<br>"+
  "Laptop screen wake lock "+(a.wake?"ON":"OFF")+
  " · "+(a.wakeHolds||0)+" holds"+
  (a.wakeHeld?", screen held now":"")+
  (a.lastWakeText?"<br>"+esc(a.lastWakeText):"")+
  "<br>Smokehouse chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.racksOn||0)+
  "/12 smoking racks loaded (stored food)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Gondola station north horizon · "+
  (b.landParts||0)+" parts, towers, cabins, "+
  "bullwheel hall, beacon "+
  (a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, work lights at chapter 2, recovery kit "+
  "at 6, now chapter "+Math.max(1,b.kitChapter||1)+"<br>"+
  "Bed whisper "+(a.bed?"ON":"OFF")+
  " while placing a bed<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r91='morning'>Morning plate "+
  (a.morning?"off":"on")+"</button>"+
  "<button data-r91='dawnSave'>Dawn checkpoint "+
  (a.dawnSave?"off":"on")+"</button>"+
  "<button data-r91='wake'>Wake lock "+
  (a.wake?"off":"on")+"</button>"+
  "<button data-r91='wakecheck'>Check wake lock</button>"+
  "<button data-r91='sounds'>Smokehouse sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r91='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r91='bed'>Bed whisper "+
  (a.bed?"off":"on")+"</button>"+
  "<button data-r91='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r91='copyreport'>Copy round 91 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r91]").forEach(
  function(btn){var act=btn.getAttribute("data-r91");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="wakecheck"){
     if(window.DF91A)DF91A.wakeCheck(true);
     refreshSections();return;}
    if(act==="copyreport"){
     if(window.DF91A)DF91A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF91A)DF91A.setPrefs(next);
    if(window.DF91B)DF91B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"91"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"91");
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
  dawnSave:!!a.dawnSave,wake:!!a.wake,
  sounds:!!a.sounds,beacon:!!a.beacon,
  bed:!!a.bed,kitOn:!!a.kitOn,
  dawnSaves:a.dawnSaves||0,
  morningShown:a.morningShown||0,
  wakeHolds:a.wakeHolds||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF91A)DF91A.setPrefs(data);
 if(window.DF91B)DF91B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF90&&DF90.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R91~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R91~");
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
     "the Round 91 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF90&&
      DF90.state().ready&&window.DF91A&&window.DF91B&&
      DF91B.state().ready))return;
 S.ready=true;
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF91A)DF91A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest91/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("third-morning-plate",function(){
  var thin=DF91A.morningDecision(3,"day",20,4,20,8,
   true,false);
  var light=DF91A.morningDecision(3,"day",60,20,20,3,
   true,false);
  var push=DF91A.morningDecision(3,"day",60,20,20,9,
   true,false);
  var late=DF91A.morningDecision(3,"day",140,20,20,9,
   true,false);
  var day2=DF91A.morningDecision(2,"day",20,20,20,9,
   true,false);
  var night=DF91A.morningDecision(3,"night",20,20,20,9,
   true,false);
  return thin.show&&light.show&&push.show&&
   thin.title.indexOf("Stores thin")>=0&&
   !late.show&&!day2.show&&!night.show?
   "Day 3 morning only, stores and yard read in the "+
   "title, then it leaves":false;});
 step("dawn-survived-checkpoint",function(){
  var first=DF91A.dawnDecision(1,"day",0,true,false,false);
  var due=DF91A.dawnDecision(3,"day",2,true,false,false);
  var busy=DF91A.dawnDecision(4,"day",3,true,false,true);
  var susp=DF91A.dawnDecision(4,"day",3,true,true,false);
  var same=DF91A.dawnDecision(3,"day",3,true,false,false);
  var night=DF91A.dawnDecision(3,"night",2,true,false,false);
  return !first.save&&due.save&&due.day===3&&
   !busy.save&&busy.postpone&&!susp.save&&
   susp.postpone&&!same.save&&!night.save?
   "each survived dawn saves once, busy and suspended "+
   "postpone instead of dropping it":false;});
 step("laptop-wake-lock",function(){
  var ask=DF91A.wakeDecision(true,false,true,false,true);
  var held=DF91A.wakeDecision(true,false,true,true,true);
  var menu=DF91A.wakeDecision(false,false,true,true,true);
  var hidden=DF91A.wakeDecision(true,true,true,true,true);
  var none=DF91A.wakeDecision(true,false,false,false,true);
  var off=DF91A.wakeDecision(true,false,true,true,false);
  return ask.action==="request"&&held.action==="none"&&
   menu.action==="release"&&hidden.action==="release"&&
   none.action==="none"&&off.action==="release"?
   "screen held only during a visible run, released "+
   "for menu, hidden tab and off":false;});
 step("smokehouse",function(){
  var f1=DF91B.refreshYard(0,1);
  var f3=DF91B.refreshYard(15,3);
  var f5=DF91B.refreshYard(40,5);
  DF91B.refreshYard();
  var b=DF91B.state();
  return b.yard&&f5.parts>=110&&
   f1.racks===0&&f3.racks===7&&f5.racks===12&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   f5.parts+" parts at full load, smoking racks track "+
   "stored food 0/7/12, chapters 2-5 add stages":false;});
 step("gondola-station",function(){
  var b=DF91B.state();
  return b.land&&b.landParts>=100?
   b.landParts+" parts north horizon, towers, cabins, "+
   "bullwheel hall, beacon mast":
   false;});
 step("truck-kit",function(){
  var t1=DF91B.refreshKit(1);
  var t2=DF91B.refreshKit(2);
  var t6=DF91B.refreshKit(6);
  DF91B.refreshKit();
  var b=DF91B.state();
  return b.kit&&b.kitParts>=40&&
   !t1.lights&&t2.lights&&!t2.recovery&&t6.recovery&&
   t6.parts>t2.parts&&t2.parts>t1.parts?
   b.kitParts+" parts on the truck; work lights at "+
   "chapter 2, recovery kit at 6":false;});
 step("bed-whisper",function(){
  var close=DF91B.bedReadout("bed",6);
  var good=DF91B.bedReadout("bed",15);
  var far=DF91B.bedReadout("bed",28);
  var wall=DF91B.bedReadout("wall",15);
  return close.band==="close"&&good.band==="good"&&
   far.band==="far"&&wall===null?
   close.text+" | "+far.text+
   "; silent for other builds":false;});
 step("export-chain-r91",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R91 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r91proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 91 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 91\n"+JSON.stringify(DF91.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF91={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,morning:a.morning,
   morningVisible:a.morningVisible,
   morningShown:a.morningShown,
   dawnSaves:a.dawnSaves,
   wakeHeld:a.wakeHeld,wakeHolds:a.wakeHolds,
   lastWakeText:a.lastWakeText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,racksOn:b.racksOn,
   yardCulled:b.yardCulled,land:b.land,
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
/* Round 92: fourth-morning plate, return-home checkpoint
   autosave, laptop long-session guard. DF92A. */
(function(){
"use strict";
var S={ready:false,errors:0,morning:true,
 returnSave:true,sessionGuard:true,sounds:true,
 beacon:true,workbench:true,kitOn:true,
 returnSaves:0,morningShown:0,sessionGuards:0,
 morningSince:0,wasMorning:false,morningVisible:false,
 morningCounted:false,wasAway:false,pendingAt:0,
 sessionStart:0,lastGuardMin:0,lastSessionText:"",
 lastMorningText:""};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r92")||"null");
 if(p){["morning","returnSave","sessionGuard","sounds",
  "beacon","workbench","kitOn"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["returnSaves","morningShown","sessionGuards"].forEach(
   function(k){if(typeof p[k]==="number")S[k]=p[k]});}}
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
 "deadfrequency.r92",JSON.stringify({
  morning:S.morning,returnSave:S.returnSave,
  sessionGuard:S.sessionGuard,sounds:S.sounds,
  beacon:S.beacon,workbench:S.workbench,
  kitOn:S.kitOn,returnSaves:S.returnSaves,
  morningShown:S.morningShown,
  sessionGuards:S.sessionGuards}))}catch(e){}}
function refreshSections(){try{if(window.DF92&&
 DF92.refreshSections)DF92.refreshSections()}catch(e){}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 return r?Math.max(0,Number(r[k])||0):0;}
/* ===== fourth morning: the run stops being new ===== */
function morningDecision(day,phase,elapsed,ammo,meds,
 built,playing,busy){
 if(!playing)return {show:false,reason:"not in a run"};
 if(day!==4)return {show:false,reason:"fourth morning only"};
 if(phase!=="day")
  return {show:false,reason:"morning only"};
 if(busy)return {show:false,reason:"sheet or modal open"};
 if(elapsed>100)
  return {show:false,reason:"morning window closed"};
 ammo=Math.max(0,Number(ammo)||0);
 meds=Math.max(0,Number(meds)||0);
 built=Math.max(0,Number(built)||0);
 var thin=ammo<30||meds<2;
 var title=thin?
  "Kit thin · restock ammo and meds today":
  built<10?"Base still shallow · add a second line":
  "Holding well · take the long route today";
 var text=thin?
  "Three nights in, the quiet kills are the empty "+
   "pouches. Hit the clinic and hardware rows first.":
  built<10?
  "One wall and good luck got you here. Night 4 "+
   "sends weight; give it two lines to spend itself on.":
  "Stores, walls and kit all say go. Pick the far "+
   "district, mark the way home, and do not linger.";
 return {show:true,title:title,text:text};}
function morningEl(){
 var el=document.getElementById("r92morning");
 if(!el){el=document.createElement("div");
  el.id="r92morning";el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:14px;"+
   "bottom:252px;z-index:6;pointer-events:none;"+
   "opacity:0;transition:opacity .35s;"+
   "max-width:min(304px,74vw);"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(212,185,106,.5);"+
   "border-left:3px solid #d4b96a;border-radius:2px;"+
   "padding:9px 13px;color:#e2dfd3;"+
   "font:500 13.5px 'IBM Plex Sans',sans-serif;"+
   "line-height:1.45";
  document.body.appendChild(el);}
 return el;}
function morningTick(){
 var el=morningEl();
 var playing=!!(window.G&&G.playing&&!G.menuOrbit);
 var inMorning=playing&&G.day===4&&G.phase==="day";
 if(inMorning&&!S.wasMorning){
  S.morningSince=Date.now();S.morningCounted=false;}
 S.wasMorning=inMorning;
 if(!playing){el.style.opacity="0";
  S.morningVisible=false;return;}
 var elapsed=S.morningSince?
  (Date.now()-S.morningSince)/1000:999;
 var d=morningDecision(G.day,G.phase,elapsed,
  resNow("ammo"),resNow("meds"),G.builtCount||0,true,
  !!(G.sheetOpen||G.modalOpen));
 if(!S.morning||!d.show){el.style.opacity="0";
  S.morningVisible=false;return;}
 var html="<b style='color:#d4b96a;"+
  "letter-spacing:.14em;text-transform:uppercase;"+
  "font-family:'Barlow Condensed',sans-serif;"+
  "font-size:13px'>Fourth morning · "+
  esc(d.title)+"</b><br>"+esc(d.text);
 if(el.innerHTML!==html)el.innerHTML=html;
 if(!S.morningCounted){
  S.morningCounted=true;S.morningShown++;
  S.lastMorningText=d.title;storePrefs();
  playSample("wind",.12);}
 el.style.opacity=".94";S.morningVisible=true;}
/* ===== return home: a survived excursion is kept ===== */
function returnDecision(dist,wasAway,playing,suspended,busy){
 dist=Math.max(0,Number(dist)||0);
 if(!playing)return {save:false,reason:"not in a run"};
 if(!wasAway)return {save:false,reason:"never left home"};
 if(dist>18)return {save:false,reason:"still out there"};
 if(suspended)return {save:false,postpone:true,
  reason:"return checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"return checkpoint postponed, sheet or modal open"};
 return {save:true,reason:"home again at "+
  Math.round(dist)+"m from the core"};}
function returnTick(){
 if(!(window.G&&G.playing&&window.PL))return;
 var dist=Math.hypot(PL.x-4,PL.z+3);
 if(dist>=60)S.wasAway=true;
 var busy=!!(G.sheetOpen||G.modalOpen);
 var suspended=false;
 try{suspended=!!(window.DF42&&
  DF42.state().suspended)}catch(e){}
 var now=Date.now();
 var d=returnDecision(dist,S.wasAway,true,suspended,busy);
 if(!S.returnSave){S.pendingAt=0;
  if(d.save)S.wasAway=false;return;}
 if(d.save&&!S.pendingAt)S.pendingAt=now+1500;
 if(S.pendingAt&&now>=S.pendingAt){
  var d2=returnDecision(Math.hypot(PL.x-4,PL.z+3),
   S.wasAway,true,suspended,busy);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("return-home")!==false)}catch(e){}
   if(ok){S.returnSaves++;S.wasAway=false;
    S.pendingAt=0;playSample("clink2",.16);
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+3000;
  else S.pendingAt=0;}}
/* ===== laptop long-session guard: save, stretch, keep going ===== */
function sessionDecision(elapsedMin,lastGuardMin,playing,
 hidden,enabled){
 elapsedMin=Math.max(0,Number(elapsedMin)||0);
 lastGuardMin=Math.max(0,Number(lastGuardMin)||0);
 if(!enabled)return {guard:false,
  text:"long-session guard off in settings"};
 if(!playing||hidden)return {guard:false,
  text:hidden?"tab hidden, session clock paused":
   "in the menu, session clock reset"};
 if(elapsedMin-lastGuardMin<45)return {guard:false,
  text:Math.max(1,Math.round(45-(elapsedMin-lastGuardMin)))+
   " minutes to the next session checkpoint"};
 return {guard:true,
  text:"45 minutes in: checkpoint saved, good moment "+
   "to stretch and let the laptop breathe"};}
function sessionCheck(force){
 var elapsed=S.sessionStart?
  (Date.now()-S.sessionStart)/60000:0;
 var d=sessionDecision(elapsed,S.lastGuardMin,
  !!(window.G&&G.playing),!!document.hidden,
  S.sessionGuard);
 var out={elapsedMin:Math.round(elapsed),
  guards:S.sessionGuards,
  text:S.lastSessionText||d.text};
 if(force&&window.toast)toast(
  "<b>Long-session guard.</b><br>"+esc(d.text)+
  " Session "+out.elapsedMin+" minutes.",5600);
 return out;}
function sessionTick(){
 var playing=!!(window.G&&G.playing&&!G.menuOrbit);
 if(!playing){S.sessionStart=0;S.lastGuardMin=0;return;}
 if(!S.sessionStart)S.sessionStart=Date.now();
 if(document.hidden)return;
 var elapsed=(Date.now()-S.sessionStart)/60000;
 var d=sessionDecision(elapsed,S.lastGuardMin,true,
  false,S.sessionGuard);
 if(!d.guard)return;
 S.lastGuardMin=elapsed;
 var ok=false;
 try{ok=!!(window.DF42&&
  DF42.autosave("long-session")!==false)}catch(e){}
 S.sessionGuards++;
 S.lastSessionText=ok?d.text:
  "45 minutes in: checkpoint could not save, "+
  "use the save panel before you stretch";
 storePrefs();refreshSections();
 if(window.toast)toast("<b>Session checkpoint.</b><br>"+
  esc(S.lastSessionText),6400);
 playSample("paper2",.18);}
function copyReport(){
 var a=window.DF92A?DF92A.state():{};
 var b=window.DF92B?DF92B.state():{};
 var text="Dead Frequency round 92 report\n"+
  "Fourth-morning plate "+
  (a.morning?"on":"off")+", shown "+
  (a.morningShown||0)+" fourth mornings"+
  (a.lastMorningText?" ("+a.lastMorningText+")":"")+
  "\nReturn-home checkpoints saved: "+
  (a.returnSaves||0)+" (once per survived excursion)\n"+
  "Laptop long-session guard "+
  (a.sessionGuard?"on":"off")+", "+(a.sessionGuards||0)+
  " checkpoints"+(a.lastSessionText?
  " ("+a.lastSessionText+")":"")+
  "\nMalthouse chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.sacksOn||0)+
  "/12 malt sacks stacked (stored food)\n"+
  "Salt pans parts: "+(b.landParts||0)+"\n"+
  "Truck kit parts: "+(b.kitParts||0)+
  ", roof rack and awning at chapter 3, camper "+
  "shell and roof tent at 7\n"+
  "Workbench whisper while placing a workbench\n"+
  "Local, unpushed. No push.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 92 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}
function tick(){morningTick();returnTick();sessionTick();}
window.DF92A={morningDecision:morningDecision,
 returnDecision:returnDecision,
 sessionDecision:sessionDecision,sessionCheck:sessionCheck,
 copyReport:copyReport,tick:tick,
 setPrefs:function(p){if(!p)return;
  ["morning","returnSave","sessionGuard","sounds",
   "beacon","workbench","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["returnSaves","morningShown","sessionGuards"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(!S.morning){var el=document.getElementById(
   "r92morning");if(el)el.style.opacity="0";}
  storePrefs();},
 state:function(){return {morning:S.morning,
  returnSave:S.returnSave,sessionGuard:S.sessionGuard,
  sounds:S.sounds,beacon:S.beacon,
  workbench:S.workbench,kitOn:S.kitOn,
  morningVisible:S.morningVisible,
  morningShown:S.morningShown,
  lastMorningText:S.lastMorningText||null,
  returnSaves:S.returnSaves,
  returnPending:!!S.pendingAt,wasAway:S.wasAway,
  sessionGuards:S.sessionGuards,
  lastSessionText:S.lastSessionText||null,
  errors:S.errors};}};
})();
;
/* Round 92 continued: malthouse yard, salt-pan terraces,
   truck roof-rack/camper kit, workbench whisper. DF92B. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 workbench:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,sacks:[],sacksOn:-1,
 signMat:null,gaugeMat:null,beaconMat:null,glowMat:null,
 yardCulled:false,land:null,landParts:0,
 landCulled:false,lampMat:null,saltMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 kitLampMat:null,lastBenchHTML:"",lastSoundAt:0,
 lastLandAt:0,frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r92")||"null");
 if(p)["sounds","beacon","workbench","kitOn"]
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
 var b=BABYLON.MeshBuilder.CreateBox("r92bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r92cy",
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
    if(m.metadata!=="r92moving")
     m.freezeWorldMatrix();}
  }catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){return m.isEnabled()}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
function maltSack(parent,x,z,canvas,amber,seed){
 var n=stageNode(parent,"r92sack");
 n.position.set(x,0,z);
 bx(n,0,.28,0,1.25,.56,.85,canvas,seed*.07);
 bx(n,0,.82,0,1.1,.52,.78,seed%2?amber:canvas,-seed*.05);
 bx(n,0,1.28,0,.92,.42,.66,canvas,seed*.09);
 bx(n,0,1.56,0,.5,.16,.4,amber,seed*.12);
 bx(n,-.68,.5,0,.1,.9,.1,amber);
 bx(n,.68,.5,0,.1,.9,.1,amber);
 return n;}
function sacksFor(food){var n=Number(food)||0;
 return n>=40?12:n>=34?11:n>=28?10:n>=23?9:
  n>=19?8:n>=15?7:n>=12?6:n>=9?5:n>=6?4:
  n>=4?3:n>=2?2:n>0?1:0;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r92yard",scene);
 var wood=mat("r92y_wood","#7a5c3a"),
  darkWood=mat("r92y_dwood","#54402a"),
  steel=mat("r92y_steel","#6a7370"),
  iron=mat("r92y_iron","#2e3436"),
  olive=mat("r92y_olive","#596348"),
  sage=mat("r92y_sage","#8da77c"),
  cream=mat("r92y_cream","#ddd6c2"),
  amber=mat("r92y_amber","#d58b45"),
  slate=mat("r92y_slate","#3d5a63"),
  rust=mat("r92y_rust","#9a4a32"),
  canvas=mat("r92y_canvas","#8a7f63"),
  brick=mat("r92y_brick","#7a4a3c"),
  grain=mat("r92y_grain","#c9a45c");
 S.glowMat=mat("r92y_glow","#e8a05a","#000000");
 bx(g,0,.07,0,17,.14,12,mat("r92y_gravel","#565a54"));
 bx(g,0,.16,0,13,.08,1.1,slate);
 bx(g,0,.16,0,1.1,.08,9,slate);
 /* malthouse: long hall, conical kiln cowl, steeping tanks */
 bx(g,-3.4,2.1,-3.4,8.6,4.2,4.4,brick);
 var roofL=bx(g,-5.7,4.75,-3.4,4.9,.18,5,iron);
 roofL.rotation.z=.34;
 var roofR=bx(g,-1.1,4.75,-3.4,4.9,.18,5,iron);
 roofR.rotation.z=-.34;
 bx(g,-3.4,5.55,-3.4,.55,.3,5,iron);
 cy(g,2.6,2.2,-3.6,3.4,4.4,slate,18);
 cy(g,2.6,5.15,-3.6,3.9,1.6,rust,18,.7);
 cy(g,2.6,6.25,-3.6,.75,.9,steel,12);
 bx(g,-5.8,1.5,-1.15,1.7,3,.14,darkWood);
 bx(g,-5.8,3.25,-1.12,1.9,.32,.1,amber);
 [-3.4,-1.4,.6].forEach(function(x){
  bx(g,x,2.9,-1.16,1.15,1.25,.1,S.glowMat);
  bx(g,x,2.9,-1.1,.09,1.25,.06,iron);});
 [-6.8,-4.9,-3,-1.1].forEach(function(x){
  cy(g,x,.72,.2,1.35,1.44,steel,14);
  cy(g,x,1.5,.2,1.45,.12,iron,14);
  bx(g,x,1.02,.9,.5,.34,.08,amber);});
 for(var gi=0;gi<6;gi++){
  var heap=cy(g,4.9+(gi%3)*1.15,.34,-.4+
   Math.floor(gi/3)*1.35,1.05,.68,grain,12,.12);
  heap.rotation.y=gi*.4;}
 bx(g,5.9,.5,2.2,3.4,.16,1.4,wood);
 [-1.2,0,1.2].forEach(function(o){
  bx(g,5.9+o,.26,2.2,.16,.52,1.1,darkWood);});
 for(var ji=0;ji<5;ji++){
  cy(g,4.7+ji*.62,.86,2.2,.34,.56,
   ji%2?cream:grain,10);
  bx(g,4.7+ji*.62,1.19,2.2,.38,.09,.38,iron);}
 S.sacks=[];
 for(var bi=0;bi<12;bi++){
  var col=bi%6,row=Math.floor(bi/6);
  S.sacks.push(maltSack(g,-5.9+col*1.95,
   2.6+row*2.15,canvas,amber,bi));}
 /* ch2: steeping troughs, barrel wall, sack hoist */
 var st2=stageNode(g,"r92yard_ch2");
 [-4.6,-.6,3.4].forEach(function(x){
  bx(st2,x,.48,5.25,3.2,.82,1.05,slate);
  bx(st2,x,.93,5.25,2.9,.1,.8,
   mat("r92y_steep","#789eae"));});
 for(var ki=0;ki<5;ki++){
  cy(st2,7.35,.78,-4.4+ki*1.55,1,1.56,
   ki%2?wood:olive,12);
  cy(st2,7.35,1.62,-4.4+ki*1.55,1.06,.12,iron,12);}
 bx(st2,-7.5,2.7,-.6,.18,5.4,.18,darkWood);
 segment(st2,[-7.5,5.25,-.6],[-5.9,4.4,.4],.07,steel);
 segment(st2,[-5.9,4.4,.4],[-5.9,2.5,.4],.035,iron);
 bx(st2,-5.9,2.15,.4,.95,.62,.7,canvas,.08);
 bx(st2,-7.5,.55,-.6,1.1,1.1,1.1,iron);
 var drum=cy(st2,-7.5,1.35,-.6,.55,.8,amber,12);
 drum.rotation.x=Math.PI/2;
 S.yardStages[2]=st2;
 /* ch3: lit sign, lanterns, sample shelf */
 var st3=stageNode(g,"r92yard_ch3");
 bx(st3,-7.6,2.5,3.6,.16,5,.16,darkWood);
 S.signMat=mat("r92y_sign","#f2d49a","#000000");
 bx(st3,-7.6,4.55,3.6,.1,1.05,3.2,S.signMat);
 bx(st3,-7.52,4.55,3.6,.04,.55,2.2,iron);
 bx(st3,-7.6,5.16,3.6,.2,.12,3.4,iron);
 [[-7.6,-4.8],[7.6,4.8]].forEach(function(p){
  cy(st3,p[0],1.8,p[1],.15,3.6,iron,10);
  bx(st3,p[0],3.75,p[1],.36,.48,.36,S.signMat);
  bx(st3,p[0],4.06,p[1],.5,.12,.5,iron);});
 bx(st3,7.45,1.35,2.6,.14,2.7,3.2,slate);
 S.gaugeMat=mat("r92y_gauge","#e8a05a","#000000");
 for(var sj=0;sj<3;sj++){
  bx(st3,7.53,.75+sj*.75,2.6,.05,.1,2.8,wood);
  for(var bj=0;bj<5;bj++)
   cy(st3,7.56,1.02+sj*.75,1.5+bj*.56,.3,.44,
    bj%2?S.gaugeMat:grain,8);}
 segment(st3,[-7.6,4.9,3.6],[7.6,4.1,4.8],.03,iron);
 for(var li=0;li<7;li++)
  bx(st3,-5.2+li*2.05,4.72-li*.11,3.8+li*.15,
   .18,.24,.18,S.signMat);
 S.yardStages[3]=st3;
 /* ch4: second kiln, grain cart, auger pipe */
 var st4=stageNode(g,"r92yard_ch4");
 cy(st4,6.2,1.9,-4.2,2.7,3.8,brick,16);
 cy(st4,6.2,4.45,-4.2,3.1,1.35,rust,16,.6);
 cy(st4,6.2,5.45,-4.2,.6,.8,steel,10);
 segment(st4,[6.2,4.6,-4.2],[2.6,5.5,-3.6],.09,steel);
 bx(st4,-.6,.62,4.65,2.3,.16,1.25,wood);
 [-1.45,.25].forEach(function(x){
  var wheel=cy(st4,x,.42,4.65,.84,.16,iron,14);
  wheel.rotation.x=Math.PI/2;});
 segment(st4,[.6,.7,4.35],[1.85,1.25,4.35],.05,steel);
 segment(st4,[.6,.7,4.95],[1.85,1.25,4.95],.05,steel);
 bx(st4,-1,1.05,4.65,1,.7,.95,canvas,.08);
 bx(st4,-.05,1,4.65,.85,.6,.85,grain,-.06);
 for(var fi=0;fi<4;fi++)
  cy(st4,-6.9+fi*1.25,.7,-5.2,.88,1.4,
   fi%2?rust:wood,12);
 S.yardStages[4]=st4;
 /* ch5: beacon post, banner line, tasting bench */
 var st5=stageNode(g,"r92yard_ch5");
 bx(st5,7.6,3.1,-5.1,.14,6.2,.14,darkWood);
 S.beaconMat=mat("r92y_beacon","#f2d49a","#000000");
 bx(st5,7.6,6.55,-5.1,.55,.7,.55,S.beaconMat);
 bx(st5,7.6,7,-5.1,.72,.14,.72,iron);
 segment(st5,[-7.6,5,3.6],[7.6,6.2,-5.1],.03,iron);
 for(var fj=0;fj<7;fj++)
  bx(st5,-5+fj*2.05,5.25+fj*.16,2.4-fj*1.15,
   .5,.66,.035,fj%2?grain:canvas,fj*.35);
 bx(st5,.4,.55,-5.35,6.2,.18,1.15,wood);
 [-2.4,.4,3.2].forEach(function(x){
  bx(st5,x,.28,-5.35,.16,.56,.95,darkWood);});
 for(var mj=0;mj<8;mj++){
  bx(st5,-2.2+mj*.76,.86,-5.35,.5,.3,.6,
   mj%2?grain:amber,mj*.07);
  cy(st5,-2.2+mj*.76,1.12,-5.35,.26,.24,cream,8);}
 S.yardStages[5]=st5;
 g.position.set(34,0,92);g.rotation.y=-.3;
 finish(g,true);S.yard=g;refreshYard();}
function refreshYard(forceFood,forceChapter){
 if(!S.yard)return {parts:0,sacks:0};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 var food=forceFood!=null?forceFood:resNow("food");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);});
 var sacks=sacksFor(food);
 S.sacks.forEach(function(b,i){
  b.setEnabled(i<sacks)});
 S.yardChapter=chapter;S.sacksOn=sacks;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,sacks:sacks,
  chapter:chapter};}
function buildLand(){
 if(S.land||!window.scene)return;
 var g=new BABYLON.TransformNode("r92land",scene);
 var concrete=mat("r92l_conc","#8b8d84"),
  darkConc=mat("r92l_dconc","#5c6058"),
  steel=mat("r92l_steel","#6a7370"),
  iron=mat("r92l_iron","#2e3436"),
  slate=mat("r92l_slate","#3d5a63"),
  olive=mat("r92l_olive","#596348"),
  amber=mat("r92l_amber","#d58b45"),
  rust=mat("r92l_rust","#9a4a32"),
  cream=mat("r92l_cream","#ddd6c2"),
  rock=mat("r92l_rock","#4c4f4a"),
  canvas=mat("r92l_canvas","#8a7f63"),
  brine=mat("r92l_brine","#7fa8b5");
 S.saltMat=mat("r92l_salt","#e6e2d4","#000000");
 for(var ri=0;ri<12;ri++){
  var a=ri/12*Math.PI*2;
  bx(g,Math.cos(a)*42,.55,Math.sin(a)*30,
   5,1.7,3.4,rock,a,ri%3*.05);}
 bx(g,0,.22,0,80,.44,56,darkConc);
 /* terraced evaporation pans: brine, crust, bund walls */
 for(var row=0;row<4;row++)for(var col=0;col<5;col++){
  var x=-30+col*15,z=-19.5+row*13,y=.55+row*.34;
  var dry=(row+col)%3===0;
  bx(g,x,y,z,13.4,.3,11.4,dry?S.saltMat:brine);
  bx(g,x,y+.22,z-5.85,13.8,.55,.5,concrete);
  bx(g,x,y+.22,z+5.85,13.8,.55,.5,concrete);
  bx(g,x-6.85,y+.22,z,.5,.55,11.4,concrete);
  bx(g,x+6.85,y+.22,z,.5,.55,11.4,concrete);
  if(dry)for(var pi=0;pi<3;pi++)
   cy(g,x-3.6+pi*3.6,y+.75,z+(pi%2?1.8:-1.8),
    2.1,1.15,S.saltMat,12,.15);}
 /* central channel, sluice gates, plank bridges */
 bx(g,0,.5,0,3.4,.5,54,brine);
 [-19.5,-6.5,6.5,19.5].forEach(function(z){
  bx(g,-2.1,1.15,z,.28,2.3,.28,darkConc);
  bx(g,2.1,1.15,z,.28,2.3,.28,darkConc);
  bx(g,0,2.35,z,4.7,.3,.4,steel);
  bx(g,0,1.05,z,3.2,1.7,.16,rust);
  bx(g,0,.95,z+3.4,6.4,.16,1.5,canvas);});
 /* wind pumps at the pan corners */
 [[-37,-24],[37,-24],[-37,24],[37,24]].forEach(
  function(p,idx){
   [[-1.3,-1.3],[1.3,-1.3],[-1.3,1.3],[1.3,1.3]]
    .forEach(function(o){
     segment(g,[p[0]+o[0],0,p[1]+o[1]],
      [p[0]+o[0]*.3,8.6,p[1]+o[1]*.3],.13,steel);});
   [2.6,5.2].forEach(function(y){
    bx(g,p[0],y,p[1],2.2,.11,.11,iron);
    bx(g,p[0],y,p[1],.11,.11,2.2,iron);});
   var hub=cy(g,p[0],9.3,p[1],.55,.5,amber,12);
   hub.rotation.x=Math.PI/2;
   for(var bi=0;bi<8;bi++){
    var ba=bi/8*Math.PI*2+idx*.3;
    var blade=bx(g,p[0]+Math.cos(ba)*1.75,
     9.3+Math.sin(ba)*1.75,p[1],.62,1.9,.06,
     bi%2?canvas:cream);
    blade.rotation.z=ba+Math.PI/2;}
   bx(g,p[0],.5,p[1],3.4,1,3.4,concrete);});
 /* salt store, huts, sack rows, carts */
 bx(g,-24,2.2,27,11,4.4,5.5,olive);
 var storeRoofL=bx(g,-27,5.05,27,6.2,.18,6.2,rust);
 storeRoofL.rotation.z=.3;
 var storeRoofR=bx(g,-21,5.05,27,6.2,.18,6.2,rust);
 storeRoofR.rotation.z=-.3;
 bx(g,-24,1.6,24.2,2.4,3.2,.14,darkConc);
 bx(g,-24,3.7,24.18,3,.34,.1,amber);
 [-27.5,-20.5].forEach(function(x){
  bx(g,x,2.8,24.2,1.5,1.2,.1,S.saltMat);});
 [[14,27],[24,27]].forEach(function(p,i){
  bx(g,p[0],1.7,p[1],5,3.4,4,i?slate:canvas);
  bx(g,p[0],3.6,p[1],5.6,.2,4.6,rust);
  bx(g,p[0],1.25,p[1]-2.05,1.4,2.4,.12,iron);
  bx(g,p[0]+1.5,2.4,p[1]-2.05,1.1,1,.1,amber);});
 for(var si=0;si<8;si++){
  bx(g,-8+si*2.1,.42,26.5,1.5,.84,1.05,
   si%2?canvas:S.saltMat,si*.06);
  bx(g,-8+si*2.1,1.05,26.5,1.25,.45,.9,
   si%2?S.saltMat:canvas,-si*.05);}
 for(var ci=0;ci<3;ci++){
  var cx=-14+ci*13;
  bx(g,cx,.75,21.5,2.6,.18,1.5,canvas);
  [-.85,.85].forEach(function(o){
   var wheel=cy(g,cx+o,.45,21.5,.9,.16,iron,14);
   wheel.rotation.x=Math.PI/2;});
  cy(g,cx,1.35,21.5,1.7,1,S.saltMat,12,.2);
  segment(g,[cx+1.3,.85,21.1],[cx+2.6,1.3,21.1],.05,steel);
  segment(g,[cx+1.3,.85,21.9],[cx+2.6,1.3,21.9],.05,steel);}
 for(var fi=0;fi<18;fi++){
  var fa=fi/18*Math.PI*2;
  bx(g,Math.cos(fa)*38,1,Math.sin(fa)*26.5,
   .14,2,.14,darkConc);}
 bx(g,8,4.5,28,.16,9,.16,steel);
 S.lampMat=mat("r92l_lamp","#e8a08a","#000000");
 bx(g,8,9.35,28,.7,.7,.7,S.lampMat);
 bx(g,8,9.85,28,.9,.14,.9,iron);
 segment(g,[8,8.8,28],[-24,5.6,27],.03,iron);
 for(var li=0;li<7;li++)
  bx(g,3.5-li*4.2,8.35-li*.42,27.85-li*.1,
   .2,.26,.2,cream);
 g.position.set(-168,0,214);g.rotation.y=.42;
 finish(g,true);S.land=g;
 S.landParts=g.getChildMeshes().length;}
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r92kit",scene);
 g.parent=truck;
 var steel=mat("r92t_steel","#454e4a"),
  iron=mat("r92t_iron","#2e3436"),
  olive=mat("r92t_olive","#596348"),
  amber=mat("r92t_amber","#d58b45"),
  cream=mat("r92t_cream","#ddd6c2"),
  slate=mat("r92t_slate","#3d5a63"),
  rust=mat("r92t_rust","#9a4a32"),
  canvas=mat("r92t_canvas","#8a7f63"),
  wood=mat("r92t_wood","#7a5c3a");
 /* ch3: roof rack, side awning, crate load */
 var st3=stageNode(g,"r92kit_ch3");
 S.kitLampMat=mat("r92t_lamp","#f2d49a","#000000");
 [-.82,.82].forEach(function(x){
  segment(st3,[x,2.42,1.05],[x,2.42,-.75],.045,steel);});
 [1,.42,-.16,-.72].forEach(function(z){
  segment(st3,[-.82,2.44,z],[.82,2.44,z],.04,steel);});
 [[-.82,1],[.82,1],[-.82,-.72],[.82,-.72]]
  .forEach(function(p){
   segment(st3,[p[0],2.42,p[1]],
    [p[0]*.92,2.12,p[1]],.04,iron);});
 bx(st3,-.42,2.72,.55,.78,.5,1.05,canvas,.05);
 bx(st3,.45,2.68,.5,.72,.44,.95,olive,-.04);
 bx(st3,0,2.66,-.42,1.35,.4,.55,wood,.02);
 [-.55,0,.55].forEach(function(x,i){
  bx(st3,x,2.5,1.12,.34,.24,.1,
   i===1?S.kitLampMat:amber);});
 var awning=bx(st3,1.72,2.28,-.9,1.5,.06,2.6,canvas);
 awning.rotation.z=.16;
 segment(st3,[.95,2.42,.35],[2.42,2.16,.35],.04,steel);
 segment(st3,[.95,2.42,-2.15],[2.42,2.16,-2.15],.04,steel);
 [0.35,-2.15].forEach(function(z){
  segment(st3,[2.42,2.16,z],[2.42,.1,z],.035,iron);
  bx(st3,2.42,.06,z,.3,.1,.3,iron);});
 bx(st3,1.05,1.15,-2.5,.16,.9,.7,rust);
 S.kitStages[3]=st3;
 /* ch7: camper shell, roof tent, ladder, rear porch */
 var st7=stageNode(g,"r92kit_ch7");
 bx(st7,0,1.72,-1.85,1.95,1.25,2.5,slate);
 var shellRoof=bx(st7,0,2.42,-1.85,2.1,.14,2.65,cream);
 shellRoof.rotation.z=.03;
 [-1,1].forEach(function(side){
  bx(st7,side*1,1.92,-1.55,.06,.62,1.15,
   S.kitLampMat);
  bx(st7,side*1,1.38,-2.45,.06,.4,.7,amber);
  segment(st7,[side*.92,2.36,-.75],
   [side*.92,2.36,-2.95],.04,steel);});
 bx(st7,0,1.78,-3.13,1.25,1.05,.08,iron);
 bx(st7,0,2.02,-3.18,.95,.5,.05,S.kitLampMat);
 bx(st7,-.35,2.78,-1.7,1.25,.5,1.9,olive,.03);
 var tentRoof=bx(st7,-.35,3.12,-1.7,1.45,.12,2.05,canvas);
 tentRoof.rotation.z=.1;
 bx(st7,.62,2.72,-1.7,.5,.38,1.5,rust,-.03);
 [-.75,.05].forEach(function(x){
  segment(st7,[x,2.48,-.85],[x,2.56,-.85],.04,iron);});
 [-.28,.28].forEach(function(x){
  segment(st7,[x,2.45,-3.2],[x,.35,-3.55],.04,steel);});
 [.75,1.25,1.75,2.25].forEach(function(y){
  var z=-3.55+(y-.35)*.167;
  segment(st7,[-.28,y,z],[.28,y,z],.035,steel);});
 bx(st7,0,.42,-3.62,1.7,.12,.75,wood);
 [-.72,.72].forEach(function(x){
  segment(st7,[x,.42,-3.9],[x,.05,-3.9],.04,iron);
  bx(st7,x,.95,-3.25,.3,.42,.12,amber);});
 bx(st7,.78,1.05,-3.3,.42,.72,.3,olive);
 bx(st7,-.78,1.05,-3.3,.42,.72,.3,canvas);
 S.kitStages[7]=st7;
 finish(g,false);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,rack:false,camper:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[3])S.kitStages[3].setEnabled(chapter>=3);
 if(S.kitStages[7])S.kitStages[7].setEnabled(chapter>=7);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  rack:chapter>=3,camper:chapter>=7,
  chapter:chapter};}
function benchReadout(type,dist){
 if(type!=="workbench")return null;
 dist=Math.max(0,Number(dist)||0);
 var band=dist<=10?"close":dist<=20?"good":"far";
 var text=band==="close"?
  "workbench · "+Math.round(dist)+
   "m from the core, repairs under the wall's eye":
  band==="good"?
  "workbench · "+Math.round(dist)+
   "m from the core, room to swing, still covered":
  "workbench · "+Math.round(dist)+
   "m from the core, a long carry for every broken part";
 return {band:band,dist:Math.round(dist),text:text};}
function benchEl(){
 var el=document.getElementById("r92bench");
 if(!el){el=document.createElement("div");
  el.id="r92bench";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "top:min(712px,calc(100vh - 94px));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(212,185,106,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);}
 return el;}
function benchTick(){
 var el=benchEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.workbench&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var dist=Math.hypot((ghost.x||0)-4,(ghost.z||0)+3);
 var r=benchReadout(ghost.type,dist);
 if(!r){el.style.opacity="0";return}
 var colour=r.band==="close"?"#8da77c":
  r.band==="good"?"#d4b96a":"#bc5146";
 var html="<b style='color:"+colour+"'>Workbench</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastBenchHTML){
  el.innerHTML=html;S.lastBenchHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x-34,PL.z-92);
  var cy2=dy>180;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.land){var dt=Math.hypot(PL.x+168,PL.z-214);
  var ct=dt>450;if(ct!==S.landCulled){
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
 if(S.gaugeMat)S.gaugeMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.58,.36,.14):
  new BABYLON.Color3(0,0,0);
 if(S.beaconMat)S.beaconMat.emissiveColor=
  dark&&S.beacon&&S.yardChapter>=5&&
  Math.floor(now/2000)%2===0?
  new BABYLON.Color3(.7,.54,.3):
  new BABYLON.Color3(0,0,0);
 if(S.saltMat)S.saltMat.emissiveColor=
  dark&&S.beacon?
  new BABYLON.Color3(.16,.16,.13):
  new BABYLON.Color3(0,0,0);
 if(S.lampMat)S.lampMat.emissiveColor=
  dark&&S.beacon&&Math.floor(now/2600)%2===0?
  new BABYLON.Color3(.9,.35,.25):
  new BABYLON.Color3(0,0,0);
 if(S.kitLampMat)S.kitLampMat.emissiveColor=
  dark&&S.beacon&&S.kitChapter>=3?
  new BABYLON.Color3(.85,.62,.3):
  new BABYLON.Color3(0,0,0);}
function soundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)return;
 var now=Date.now();
 var d=Math.hypot(PL.x-34,PL.z-92);
 if(d<18&&now-S.lastSoundAt>30000){
  S.lastSoundAt=now;
  playSample("creak",clamp(.26-d*.012,.05,.26));}
 var dt=Math.hypot(PL.x+168,PL.z-214);
 if(dt<95&&now-S.lastLandAt>34000){
  S.lastLandAt=now;
  playSample("waves",clamp(.2-dt*.0016,.05,.2));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)benchTick();}
 catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF91&&
      DF91.state().ready))return;
 S.ready=true;
 buildYard();buildLand();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.land)buildLand();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF92B={refreshYard:refreshYard,
 sacksFor:sacksFor,refreshKit:refreshKit,
 benchReadout:benchReadout,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","workbench","kitOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();},
 state:function(){return {ready:S.ready,
  yard:!!S.yard,yardParts:S.yardParts,
  yardChapter:S.yardChapter,sacksOn:S.sacksOn,
  yardCulled:S.yardCulled,land:!!S.land,
  landParts:S.landParts,
  landCulled:S.landCulled,
  kit:!!S.kit,kitParts:S.kitParts,
  kitChapter:S.kitChapter,errors:S.errors};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 92 wiring: panel section, R92 save trailer, proof. */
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
function aState(){try{return window.DF92A?DF92A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF92B?DF92B.state():{}}
 catch(e){return {}}}
var EXPECTED=["~R40~","~R42~","~R45~","~R48~","~R50~",
 "~R51~","~R52~","~R53~","~R54~","~R55~","~R56~",
 "~R57~","~R58~","~R59~","~R60~","~R61~","~R62~",
 "~R63~","~R64~","~R65~","~R66~","~R67~","~R68~",
 "~R69~","~R70~","~R71~","~R72~","~R73~","~R74~",
 "~R75~","~R76~","~R77~","~R78~","~R79~","~R80~",
 "~R81~","~R82~","~R83~","~R84~","~R85~","~R86~",
 "~R87~","~R88~","~R89~","~R90~","~R91~","~R92~"];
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
 var finalOk=false,tail=code.split("~R92~");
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
 try{if(window.DF&&DF.exportSave)
  auditText=auditSaveChain(DF.exportSave()).text;}
 catch(e){}
 return "<div id='"+idPrefix+"92' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>FOURTH MORNING · MALTHOUSE "+
  "· SALT PANS · ROUND 92</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Fourth-morning plate "+
  (a.morning?"ON":"OFF")+
  " · shown "+(a.morningShown||0)+" fourth mornings"+
  (a.lastMorningText?" · "+esc(a.lastMorningText):"")+
  (a.morningVisible?", showing now":"")+"<br>"+
  "Return-home checkpoint "+
  (a.returnSave?"ON":"OFF")+" · "+
  (a.returnSaves||0)+" saved, once per survived excursion"+
  (a.wasAway?", excursion in progress":"")+
  (a.returnPending?", one pending":"")+"<br>"+
  "Laptop long-session guard "+(a.sessionGuard?"ON":"OFF")+
  " · "+(a.sessionGuards||0)+" session checkpoints"+
  (a.lastSessionText?"<br>"+esc(a.lastSessionText):"")+
  "<br>Malthouse chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.sacksOn||0)+
  "/12 malt sacks stacked (stored food)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Salt-pan terraces north-west horizon · "+
  (b.landParts||0)+" parts, brine pans, wind pumps, "+
  "salt store, beacon "+
  (a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, roof rack and awning at chapter 3, camper "+
  "shell and roof tent at 7, now chapter "+
  Math.max(1,b.kitChapter||1)+"<br>"+
  "Workbench whisper "+(a.workbench?"ON":"OFF")+
  " while placing a workbench<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r92='morning'>Morning plate "+
  (a.morning?"off":"on")+"</button>"+
  "<button data-r92='returnSave'>Return checkpoint "+
  (a.returnSave?"off":"on")+"</button>"+
  "<button data-r92='sessionGuard'>Session guard "+
  (a.sessionGuard?"off":"on")+"</button>"+
  "<button data-r92='sessioncheck'>Check session guard</button>"+
  "<button data-r92='sounds'>Malthouse sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r92='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r92='workbench'>Workbench whisper "+
  (a.workbench?"off":"on")+"</button>"+
  "<button data-r92='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r92='copyreport'>Copy round 92 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r92]").forEach(
  function(btn){var act=btn.getAttribute("data-r92");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="sessioncheck"){
     if(window.DF92A)DF92A.sessionCheck(true);
     refreshSections();return;}
    if(act==="copyreport"){
     if(window.DF92A)DF92A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF92A)DF92A.setPrefs(next);
    if(window.DF92B)DF92B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"92"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"92");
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
  returnSave:!!a.returnSave,
  sessionGuard:!!a.sessionGuard,
  sounds:!!a.sounds,beacon:!!a.beacon,
  workbench:!!a.workbench,kitOn:!!a.kitOn,
  returnSaves:a.returnSaves||0,
  morningShown:a.morningShown||0,
  sessionGuards:a.sessionGuards||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF92A)DF92A.setPrefs(data);
 if(window.DF92B)DF92B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF91&&DF91.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R92~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R92~");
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
     "the Round 92 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF91&&
      DF91.state().ready&&window.DF92A&&window.DF92B&&
      DF92B.state().ready))return;
 S.ready=true;
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF92A)DF92A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest92/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("fourth-morning-plate",function(){
  var thin=DF92A.morningDecision(4,"day",20,12,4,12,
   true,false);
  var shallow=DF92A.morningDecision(4,"day",60,60,4,5,
   true,false);
  var push=DF92A.morningDecision(4,"day",60,60,4,14,
   true,false);
  var late=DF92A.morningDecision(4,"day",140,60,4,14,
   true,false);
  var day3=DF92A.morningDecision(3,"day",20,60,4,14,
   true,false);
  var night=DF92A.morningDecision(4,"night",20,60,4,14,
   true,false);
  return thin.show&&shallow.show&&push.show&&
   thin.title.indexOf("Kit thin")>=0&&
   !late.show&&!day3.show&&!night.show?
   "Day 4 morning only, kit and base depth read in "+
   "the title, then it leaves":false;});
 step("return-home-checkpoint",function(){
  var home=DF92A.returnDecision(9,false,true,false,false);
  var out=DF92A.returnDecision(80,true,true,false,false);
  var back=DF92A.returnDecision(12,true,true,false,false);
  var busy=DF92A.returnDecision(12,true,true,false,true);
  var susp=DF92A.returnDecision(12,true,true,true,false);
  return !home.save&&!out.save&&back.save&&
   !busy.save&&busy.postpone&&!susp.save&&
   susp.postpone?
   "only a real excursion saves, on return; busy and "+
   "suspended postpone instead of dropping it":false;});
 step("laptop-long-session-guard",function(){
  var early=DF92A.sessionDecision(20,0,true,false,true);
  var due=DF92A.sessionDecision(46,0,true,false,true);
  var again=DF92A.sessionDecision(80,46,true,false,true);
  var menu=DF92A.sessionDecision(90,0,false,false,true);
  var hidden=DF92A.sessionDecision(90,0,true,true,true);
  var off=DF92A.sessionDecision(90,0,true,false,false);
  return !early.guard&&due.guard&&!again.guard&&
   !menu.guard&&!hidden.guard&&!off.guard?
   "checkpoint every 45 minutes of visible play, "+
   "quiet in menu, hidden tab and off":false;});
 step("malthouse",function(){
  var f1=DF92B.refreshYard(0,1);
  var f3=DF92B.refreshYard(15,3);
  var f5=DF92B.refreshYard(40,5);
  DF92B.refreshYard();
  var b=DF92B.state();
  return b.yard&&f5.parts>=110&&
   f1.sacks===0&&f3.sacks===7&&f5.sacks===12&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   f5.parts+" parts at full stack, malt sacks track "+
   "stored food 0/7/12, chapters 2-5 add stages":false;});
 step("salt-pans",function(){
  var b=DF92B.state();
  return b.land&&b.landParts>=140?
   b.landParts+" parts north-west horizon, terraced "+
   "brine pans, wind pumps, salt store, beacon mast":
   false;});
 step("truck-kit",function(){
  var t1=DF92B.refreshKit(1);
  var t3=DF92B.refreshKit(3);
  var t7=DF92B.refreshKit(7);
  DF92B.refreshKit();
  var b=DF92B.state();
  return b.kit&&b.kitParts>=50&&
   !t1.rack&&t3.rack&&!t3.camper&&t7.camper&&
   t7.parts>t3.parts&&t3.parts>t1.parts?
   b.kitParts+" parts on the truck; roof rack and "+
   "awning at chapter 3, camper shell at 7":false;});
 step("workbench-whisper",function(){
  var close=DF92B.benchReadout("workbench",6);
  var good=DF92B.benchReadout("workbench",15);
  var far=DF92B.benchReadout("workbench",28);
  var wall=DF92B.benchReadout("wall",15);
  return close.band==="close"&&good.band==="good"&&
   far.band==="far"&&wall===null?
   close.text+" | "+far.text+
   "; silent for other builds":false;});
 step("export-chain-r92",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R92 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r92proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 92 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 92\n"+JSON.stringify(DF92.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF92={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,morning:a.morning,
   morningVisible:a.morningVisible,
   morningShown:a.morningShown,
   returnSaves:a.returnSaves,
   sessionGuards:a.sessionGuards,
   lastSessionText:a.lastSessionText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,sacksOn:b.sacksOn,
   yardCulled:b.yardCulled,land:b.land,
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
/* Round 93: fifth-morning plate, truck-parked-home checkpoint
   autosave, laptop low-battery checkpoint. DF93A. */
(function(){
"use strict";
var S={ready:false,errors:0,morning:true,
 parkSave:true,batteryGuard:true,sounds:true,
 beacon:true,garden:true,kitOn:true,
 parkSaves:0,morningShown:0,batterySaves:0,
 morningSince:0,wasMorning:false,morningVisible:false,
 morningCounted:false,truckFar:false,pendingAt:0,
 batteryArmed:true,lastBatteryText:"",
 lastMorningText:""};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r93")||"null");
 if(p){["morning","parkSave","batteryGuard","sounds",
  "beacon","garden","kitOn"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["parkSaves","morningShown","batterySaves"].forEach(
   function(k){if(typeof p[k]==="number")S[k]=p[k]});}}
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
 "deadfrequency.r93",JSON.stringify({
  morning:S.morning,parkSave:S.parkSave,
  batteryGuard:S.batteryGuard,sounds:S.sounds,
  beacon:S.beacon,garden:S.garden,
  kitOn:S.kitOn,parkSaves:S.parkSaves,
  morningShown:S.morningShown,
  batterySaves:S.batterySaves}))}catch(e){}}
function refreshSections(){try{if(window.DF93&&
 DF93.refreshSections)DF93.refreshSections()}catch(e){}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 return r?Math.max(0,Number(r[k])||0):0;}
/* ===== fifth morning: the middle of the week ===== */
function morningDecision(day,phase,elapsed,fuel,food,
 built,playing,busy){
 if(!playing)return {show:false,reason:"not in a run"};
 if(day!==5)return {show:false,reason:"fifth morning only"};
 if(phase!=="day")
  return {show:false,reason:"morning only"};
 if(busy)return {show:false,reason:"sheet or modal open"};
 if(elapsed>100)
  return {show:false,reason:"morning window closed"};
 fuel=Math.max(0,Number(fuel)||0);
 food=Math.max(0,Number(food)||0);
 built=Math.max(0,Number(built)||0);
 var thin=fuel<15||food<12;
 var title=thin?
  "Fuel or food thin · run the pumps and grocery rows":
  built<16?"Walls still light · spend today building":
  "Midweek strong · scout the far quarry road";
 var text=thin?
  "Night 5 is not the night to discover an empty tank "+
   "or an empty shelf. Top both up before dusk.":
  built<16?
  "You have survived on nerve so far. Give Night 5 "+
   "a second line, a gate that shuts, and lit corners.":
  "Stores and walls are ahead of the curve. Use the "+
   "daylight for distance, and be home before dark.";
 return {show:true,title:title,text:text};}
function morningEl(){
 var el=document.getElementById("r93morning");
 if(!el){el=document.createElement("div");
  el.id="r93morning";el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:14px;"+
   "bottom:252px;z-index:6;pointer-events:none;"+
   "opacity:0;transition:opacity .35s;"+
   "max-width:min(304px,74vw);"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(212,185,106,.5);"+
   "border-left:3px solid #d4b96a;border-radius:2px;"+
   "padding:9px 13px;color:#e2dfd3;"+
   "font:500 13.5px 'IBM Plex Sans',sans-serif;"+
   "line-height:1.45";
  document.body.appendChild(el);}
 return el;}
function morningTick(){
 var el=morningEl();
 var playing=!!(window.G&&G.playing&&!G.menuOrbit);
 var inMorning=playing&&G.day===5&&G.phase==="day";
 if(inMorning&&!S.wasMorning){
  S.morningSince=Date.now();S.morningCounted=false;}
 S.wasMorning=inMorning;
 if(!playing){el.style.opacity="0";
  S.morningVisible=false;return;}
 var elapsed=S.morningSince?
  (Date.now()-S.morningSince)/1000:999;
 var d=morningDecision(G.day,G.phase,elapsed,
  resNow("fuel"),resNow("food"),G.builtCount||0,true,
  !!(G.sheetOpen||G.modalOpen));
 if(!S.morning||!d.show){el.style.opacity="0";
  S.morningVisible=false;return;}
 var html="<b style='color:#d4b96a;"+
  "letter-spacing:.14em;text-transform:uppercase;"+
  "font-family:'Barlow Condensed',sans-serif;"+
  "font-size:13px'>Fifth morning · "+
  esc(d.title)+"</b><br>"+esc(d.text);
 if(el.innerHTML!==html)el.innerHTML=html;
 if(!S.morningCounted){
  S.morningCounted=true;S.morningShown++;
  S.lastMorningText=d.title;storePrefs();
  playSample("wind",.12);}
 el.style.opacity=".94";S.morningVisible=true;}
/* ===== truck parked home: the haul is kept ===== */
function parkDecision(dist,wasFar,playing,suspended,busy){
 dist=Math.max(0,Number(dist)||0);
 if(!playing)return {save:false,reason:"not in a run"};
 if(!wasFar)return {save:false,reason:"truck never left"};
 if(dist>24)return {save:false,reason:"truck still out"};
 if(suspended)return {save:false,postpone:true,
  reason:"park checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"park checkpoint postponed, sheet or modal open"};
 return {save:true,reason:"truck home at "+
  Math.round(dist)+"m from the core"};}
function truckDist(){
 try{var t=scene.getTransformNodeByName("r30truck");
  if(!t)return null;
  var pos=t.getAbsolutePosition();
  return Math.hypot(pos.x-4,pos.z+3);}catch(e){return null}}
function parkTick(){
 if(!(window.G&&G.playing&&window.scene))return;
 var dist=truckDist();if(dist==null)return;
 if(dist>=75)S.truckFar=true;
 var busy=!!(G.sheetOpen||G.modalOpen);
 var suspended=false;
 try{suspended=!!(window.DF42&&
  DF42.state().suspended)}catch(e){}
 var now=Date.now();
 var d=parkDecision(dist,S.truckFar,true,suspended,busy);
 if(!S.parkSave){S.pendingAt=0;
  if(d.save)S.truckFar=false;return;}
 if(d.save&&!S.pendingAt)S.pendingAt=now+2000;
 if(S.pendingAt&&now>=S.pendingAt){
  var d2=parkDecision(truckDist(),S.truckFar,true,
   suspended,busy);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("truck-parked-home")!==false)}catch(e){}
   if(ok){S.parkSaves++;S.truckFar=false;
    S.pendingAt=0;playSample("door2",.16);
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+3000;
  else S.pendingAt=0;}}
/* ===== laptop low battery: save before the lid decides ===== */
function batteryDecision(level,charging,playing,enabled,armed){
 if(!enabled)return {save:false,rearm:false,
  text:"low-battery checkpoint off in settings"};
 if(level==null||!isFinite(level))
  return {save:false,rearm:false,
   text:"battery level not reported by this browser"};
 level=clamp(Number(level),0,1);
 if(charging||level>=.3)return {save:false,rearm:true,
  text:charging?"plugged in, battery guard re-armed":
   "battery "+Math.round(level*100)+
   "%, guard re-armed"};
 if(level>.2)return {save:false,rearm:false,
  text:"battery "+Math.round(level*100)+
   "%, checkpoint at 20%"};
 if(!playing)return {save:false,rearm:false,
  text:"battery low, but no run to checkpoint"};
 if(!armed)return {save:false,rearm:false,
  text:"battery low, checkpoint already saved this dip"};
 return {save:true,rearm:false,
  text:"battery "+Math.round(level*100)+
   "%: checkpoint saved, plug in or drop quality "+
   "before the laptop decides for you"};}
function batteryCheck(force){
 function report(text){
  S.lastBatteryText=text;
  if(force&&window.toast)toast(
   "<b>Low-battery checkpoint.</b><br>"+
   esc(text),5600);
  refreshSections();}
 if(!(navigator.getBattery)){
  report("battery level not reported by this browser");
  return {available:false,text:S.lastBatteryText};}
 navigator.getBattery().then(function(b){
  var d=batteryDecision(b.level,b.charging,
   !!(window.G&&G.playing),S.batteryGuard,
   S.batteryArmed);
  if(d.rearm)S.batteryArmed=true;
  if(d.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("low-battery")!==false)}catch(e){}
   S.batteryArmed=false;
   if(ok){S.batterySaves++;storePrefs();
    playSample("ui-switch7",.2);
    if(window.toast)toast(
     "<b>Battery checkpoint.</b><br>"+esc(d.text),6400);}
   else d.text="battery low, checkpoint could not "+
    "save, use the save panel now";}
  report(d.text);
 }).catch(function(){
  report("battery level not reported by this browser")});
 return {available:true,text:S.lastBatteryText||"checking"};}
var lastBatteryAt=0;
function batteryTick(){
 var now=Date.now();
 if(now-lastBatteryAt<60000)return;
 lastBatteryAt=now;
 if(S.batteryGuard)batteryCheck(false);}
function copyReport(){
 var a=window.DF93A?DF93A.state():{};
 var b=window.DF93B?DF93B.state():{};
 var text="Dead Frequency round 93 report\n"+
  "Fifth-morning plate "+
  (a.morning?"on":"off")+", shown "+
  (a.morningShown||0)+" fifth mornings"+
  (a.lastMorningText?" ("+a.lastMorningText+")":"")+
  "\nTruck-parked-home checkpoints saved: "+
  (a.parkSaves||0)+" (once per haul brought home)\n"+
  "Laptop low-battery checkpoint "+
  (a.batteryGuard?"on":"off")+", "+(a.batterySaves||0)+
  " checkpoints"+(a.lastBatteryText?
  " ("+a.lastBatteryText+")":"")+
  "\nApiary chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.hivesOn||0)+
  "/12 hives stacked (stored meds)\n"+
  "Quarry parts: "+(b.landParts||0)+"\n"+
  "Truck kit parts: "+(b.kitParts||0)+
  ", winch bumper at chapter 4, expedition "+
  "trailer at 6\n"+
  "Garden whisper while placing a garden plot\n"+
  "Local, unpushed. No push.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 93 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}
function tick(){morningTick();parkTick();batteryTick();}
window.DF93A={morningDecision:morningDecision,
 parkDecision:parkDecision,
 batteryDecision:batteryDecision,
 batteryCheck:batteryCheck,
 copyReport:copyReport,tick:tick,
 setPrefs:function(p){if(!p)return;
  ["morning","parkSave","batteryGuard","sounds",
   "beacon","garden","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["parkSaves","morningShown","batterySaves"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(!S.morning){var el=document.getElementById(
   "r93morning");if(el)el.style.opacity="0";}
  storePrefs();},
 state:function(){return {morning:S.morning,
  parkSave:S.parkSave,batteryGuard:S.batteryGuard,
  sounds:S.sounds,beacon:S.beacon,
  garden:S.garden,kitOn:S.kitOn,
  morningVisible:S.morningVisible,
  morningShown:S.morningShown,
  lastMorningText:S.lastMorningText||null,
  parkSaves:S.parkSaves,
  parkPending:!!S.pendingAt,truckFar:S.truckFar,
  batterySaves:S.batterySaves,
  lastBatteryText:S.lastBatteryText||null,
  errors:S.errors};}};
})();
;
/* Round 93 continued: apiary yard, quarry terraces,
   truck winch/trailer kit, garden whisper. DF93B. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 garden:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,hives:[],hivesOn:-1,
 signMat:null,gaugeMat:null,beaconMat:null,glowMat:null,
 yardCulled:false,land:null,landParts:0,
 landCulled:false,lampMat:null,poolMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 kitLampMat:null,lastGardenHTML:"",lastSoundAt:0,
 lastLandAt:0,frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r93")||"null");
 if(p)["sounds","beacon","garden","kitOn"]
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
 var b=BABYLON.MeshBuilder.CreateBox("r93bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r93cy",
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
    if(m.metadata!=="r93moving")
     m.freezeWorldMatrix();}
  }catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){return m.isEnabled()}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
function hiveStack(parent,x,z,cream,honey,wood,seed){
 var n=stageNode(parent,"r93hive");
 n.position.set(x,0,z);n.rotation.y=seed*.09;
 bx(n,0,.18,0,1.3,.36,1,wood);
 bx(n,-.45,.42,0,.14,.5,.8,wood);
 bx(n,.45,.42,0,.14,.5,.8,wood);
 bx(n,0,.85,0,1.15,.55,.9,seed%2?cream:honey);
 bx(n,0,1.38,0,1.05,.5,.84,seed%2?honey:cream);
 bx(n,0,1.86,0,.95,.46,.78,cream);
 var lid=bx(n,0,2.22,0,1.2,.16,1,wood);
 lid.rotation.z=.06;
 bx(n,0,.62,.48,.6,.14,.06,wood);
 return n;}
function hivesFor(meds){var n=Number(meds)||0;
 return n>=24?12:n>=20?11:n>=17?10:n>=14?9:
  n>=11?8:n>=9?7:n>=7?6:n>=5?5:n>=4?4:
  n>=3?3:n>=2?2:n>0?1:0;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r93yard",scene);
 var wood=mat("r93y_wood","#7a5c3a"),
  darkWood=mat("r93y_dwood","#54402a"),
  steel=mat("r93y_steel","#6a7370"),
  iron=mat("r93y_iron","#2e3436"),
  olive=mat("r93y_olive","#596348"),
  sage=mat("r93y_sage","#8da77c"),
  cream=mat("r93y_cream","#e3dcc4"),
  honey=mat("r93y_honey","#d9a441"),
  slate=mat("r93y_slate","#3d5a63"),
  rust=mat("r93y_rust","#9a4a32"),
  canvas=mat("r93y_canvas","#8a7f63"),
  grass=mat("r93y_grass","#5d6b45");
 S.glowMat=mat("r93y_glow","#e8a05a","#000000");
 bx(g,0,.07,0,17,.14,12,grass);
 bx(g,0,.16,0,13,.08,1.1,canvas);
 bx(g,0,.16,0,1.1,.08,9,canvas);
 /* honey house: shed, extractor drum, frame racks */
 bx(g,-3.6,2,-3.6,7.6,4,4.2,olive);
 var roofL=bx(g,-5.7,4.55,-3.6,4.4,.18,4.8,iron);
 roofL.rotation.z=.32;
 var roofR=bx(g,-1.5,4.55,-3.6,4.4,.18,4.8,iron);
 roofR.rotation.z=-.32;
 bx(g,-3.6,5.3,-3.6,.5,.28,4.8,iron);
 bx(g,-5.6,1.45,-1.45,1.6,2.9,.14,darkWood);
 bx(g,-5.6,3.15,-1.42,1.8,.3,.1,honey);
 [-3.4,-1.6].forEach(function(x){
  bx(g,x,2.8,-1.46,1.1,1.2,.1,S.glowMat);
  bx(g,x,2.8,-1.4,.09,1.2,.06,iron);});
 cy(g,2.2,1.15,-3.8,1.7,2.3,steel,16);
 cy(g,2.2,2.45,-3.8,1.85,.3,iron,16);
 segment(g,[2.2,2.6,-3.8],[3.3,3.2,-3.8],.06,steel);
 cy(g,3.35,3.25,-3.8,.34,.3,honey,10);
 bx(g,4.9,.55,-3.4,2.6,.14,1.2,wood);
 [-.9,0,.9].forEach(function(o){
  bx(g,4.9+o,.27,-3.4,.14,.54,1,darkWood);});
 for(var ji=0;ji<6;ji++){
  cy(g,3.95+ji*.4,.85,-3.4,.28,.46,
   ji%2?honey:cream,10);
  bx(g,3.95+ji*.4,1.12,-3.4,.3,.08,.3,iron);}
 for(var fi=0;fi<5;fi++){
  var fr=bx(g,6.9,1.05,-4.6+fi*.62,.08,1.7,.5,
   fi%2?cream:honey);
  fr.rotation.z=.18;}
 /* wildflower strips the bees work */
 for(var wi=0;wi<14;wi++){
  var wx=-7.6+wi*1.18;
  cy(g,wx,.32,5.45,.16,.64,sage,6);
  cy(g,wx,.72,5.45,.34,.28,
   wi%3===0?honey:wi%3===1?cream:rust,8,.1);}
 S.hives=[];
 for(var bi=0;bi<12;bi++){
  var col=bi%6,row=Math.floor(bi/6);
  S.hives.push(hiveStack(g,-6.1+col*2.05,
   1.2+row*2.5,cream,honey,wood,bi));}
 /* ch2: smoker bench, veil stand, water trough */
 var st2=stageNode(g,"r93yard_ch2");
 bx(st2,6.8,.5,-.6,2.2,.16,1.3,wood);
 [-.8,.8].forEach(function(o){
  bx(st2,6.8+o,.25,-.6,.16,.5,1.1,darkWood);});
 cy(st2,6.3,.95,-.6,.55,.75,steel,12,.24);
 segment(st2,[6.55,1.1,-.6],[7.25,1.35,-.6],.05,iron);
 bx(st2,7.3,.85,-.6,.5,.55,.7,canvas,.1);
 bx(st2,-7.6,1.5,.4,.14,3,.14,darkWood);
 bx(st2,-7.6,2.85,.4,.9,.1,.9,iron);
 cy(st2,-7.6,2.35,.4,.95,.95,cream,14,.7);
 bx(st2,0,.42,-5.35,4.6,.7,1,slate);
 bx(st2,0,.82,-5.35,4.2,.1,.7,
  mat("r93y_water","#789eae"));
 for(var si=0;si<5;si++)
  bx(st2,-1.8+si*.9,.95,-5.35,.5,.16,.5,canvas,si*.2);
 S.yardStages[2]=st2;
 /* ch3: lit sign, lanterns, jar shelf */
 var st3=stageNode(g,"r93yard_ch3");
 bx(st3,-7.7,2.5,4.4,.16,5,.16,darkWood);
 S.signMat=mat("r93y_sign","#f2d49a","#000000");
 bx(st3,-7.7,4.55,4.4,.1,1.05,3.2,S.signMat);
 bx(st3,-7.62,4.55,4.4,.04,.55,2.2,iron);
 bx(st3,-7.7,5.16,4.4,.2,.12,3.4,iron);
 [[-7.7,-5],[7.7,5]].forEach(function(p){
  cy(st3,p[0],1.8,p[1],.15,3.6,iron,10);
  bx(st3,p[0],3.75,p[1],.36,.48,.36,S.signMat);
  bx(st3,p[0],4.06,p[1],.5,.12,.5,iron);});
 bx(st3,7.55,1.35,2.8,.14,2.7,3.2,slate);
 S.gaugeMat=mat("r93y_gauge","#e8a05a","#000000");
 for(var sj=0;sj<3;sj++){
  bx(st3,7.63,.75+sj*.75,2.8,.05,.1,2.8,wood);
  for(var bj=0;bj<5;bj++)
   cy(st3,7.66,1.02+sj*.75,1.7+bj*.56,.3,.44,
    bj%2?S.gaugeMat:honey,8);}
 segment(st3,[-7.7,4.9,4.4],[7.7,4.1,5],.03,iron);
 for(var li=0;li<7;li++)
  bx(st3,-5.4+li*2.1,4.72-li*.11,4.5+li*.08,
   .18,.24,.18,S.signMat);
 S.yardStages[3]=st3;
 /* ch4: second extractor, crate cart, frame store */
 var st4=stageNode(g,"r93yard_ch4");
 cy(st4,5.6,1.5,-5,2,3,slate,16);
 cy(st4,5.6,3.2,-5,2.15,.4,rust,16);
 segment(st4,[5.6,3.4,-5],[2.2,2.7,-3.8],.07,steel);
 bx(st4,-.8,.62,4.7,2.3,.16,1.25,wood);
 [-1.65,.05].forEach(function(x){
  var wheel=cy(st4,x,.42,4.7,.84,.16,iron,14);
  wheel.rotation.x=Math.PI/2;});
 segment(st4,[.4,.7,4.4],[1.65,1.25,4.4],.05,steel);
 segment(st4,[.4,.7,5],[1.65,1.25,5],.05,steel);
 bx(st4,-1.2,1.05,4.7,1,.7,.95,honey,.08);
 bx(st4,-.25,1,4.7,.85,.6,.85,cream,-.06);
 bx(st4,-6.9,1.1,-5.1,2,2.2,1.4,canvas);
 bx(st4,-6.9,2.35,-5.1,2.2,.18,1.6,iron);
 for(var ki=0;ki<4;ki++)
  bx(st4,-7.55+ki*.44,1.15,-4.35,.3,1.5,.06,
   ki%2?cream:honey);
 S.yardStages[4]=st4;
 /* ch5: beacon post, banner line, tasting bench */
 var st5=stageNode(g,"r93yard_ch5");
 bx(st5,7.7,3.1,-5.2,.14,6.2,.14,darkWood);
 S.beaconMat=mat("r93y_beacon","#f2d49a","#000000");
 bx(st5,7.7,6.55,-5.2,.55,.7,.55,S.beaconMat);
 bx(st5,7.7,7,-5.2,.72,.14,.72,iron);
 segment(st5,[-7.7,5,4.4],[7.7,6.2,-5.2],.03,iron);
 for(var fj=0;fj<7;fj++)
  bx(st5,-5.2+fj*2.1,5.25+fj*.16,3.2-fj*1.2,
   .5,.66,.035,fj%2?honey:cream,fj*.35);
 bx(st5,.2,.55,-5.5,6.2,.18,1.15,wood);
 [-2.6,.2,3].forEach(function(x){
  bx(st5,x,.28,-5.5,.16,.56,.95,darkWood);});
 for(var mj=0;mj<8;mj++){
  bx(st5,-2.4+mj*.76,.86,-5.5,.5,.3,.6,
   mj%2?honey:cream,mj*.07);
  cy(st5,-2.4+mj*.76,1.12,-5.5,.26,.24,cream,8);}
 S.yardStages[5]=st5;
 g.position.set(72,0,64);g.rotation.y=.35;
 finish(g,true);S.yard=g;refreshYard();}
function refreshYard(forceMeds,forceChapter){
 if(!S.yard)return {parts:0,hives:0};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 var meds=forceMeds!=null?forceMeds:resNow("meds");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);});
 var hives=hivesFor(meds);
 S.hives.forEach(function(b,i){
  b.setEnabled(i<hives)});
 S.yardChapter=chapter;S.hivesOn=hives;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,hives:hives,
  chapter:chapter};}
function buildLand(){
 if(S.land||!window.scene)return;
 var g=new BABYLON.TransformNode("r93land",scene);
 var concrete=mat("r93l_conc","#8b8d84"),
  darkConc=mat("r93l_dconc","#5c6058"),
  steel=mat("r93l_steel","#6a7370"),
  iron=mat("r93l_iron","#2e3436"),
  slate=mat("r93l_slate","#3d5a63"),
  olive=mat("r93l_olive","#596348"),
  amber=mat("r93l_amber","#d58b45"),
  rust=mat("r93l_rust","#9a4a32"),
  cream=mat("r93l_cream","#ddd6c2"),
  rock=mat("r93l_rock","#5a5c55"),
  paleRock=mat("r93l_prock","#8f9186"),
  canvas=mat("r93l_canvas","#8a7f63");
 S.poolMat=mat("r93l_pool","#6f9aa8","#000000");
 bx(g,0,.22,0,86,.44,60,darkConc);
 /* stepped quarry benches cut into the hill */
 for(var step=0;step<5;step++){
  var w=78-step*13,d=52-step*9,y=.8+step*2.1;
  bx(g,-step*2,y,-step*1.5,w,1.7,d,
   step%2?paleRock:rock);
  bx(g,-step*2,y+.95,-step*1.5+d/2,w,.25,.6,concrete);
  for(var pi=0;pi<6;pi++)
   bx(g,-w/2+6+pi*(w-12)/5,y+1.25,
    -step*1.5+d/2-1.6,1.6,1.1,1.2,
    pi%2?amber:concrete,pi*.3);}
 /* flooded pit floor, haul road switchbacks */
 bx(g,16,1.05,14,30,.3,18,S.poolMat);
 bx(g,16,1.3,4.6,31,.5,.6,concrete);
 bx(g,16,1.3,23.4,31,.5,.6,concrete);
 for(var ri=0;ri<4;ri++){
  var ramp=bx(g,-26+ri*4,1.4+ri*2.05,20-ri*7,
   26,.35,4.4,canvas);
  ramp.rotation.z=.1-ri*.02;
  for(var ci=0;ci<5;ci++)
   bx(g,-37+ri*4+ci*5.5,2+ri*2.05,22.2-ri*7,
    .18,1,.18,darkConc);}
 /* conveyor from pit to crusher house */
 segment(g,[10,2,10],[-30,13,-16],.5,steel);
 segment(g,[12,2,12],[-28,13,-14],.5,steel);
 for(var ti=0;ti<6;ti++){
  var tx=8-ti*7.4,tz=8-ti*4.6,ty=2+ti*2.1;
  segment(g,[tx-1.6,0,tz],[tx,ty,tz],.16,iron);
  segment(g,[tx+1.6,0,tz],[tx,ty,tz],.16,iron);
  bx(g,tx,ty+.35,tz,1.7,.3,1.2,rock,ti*.4);}
 bx(g,-34,5,-18,12,10,9,slate);
 var crushRoof=bx(g,-34,10.6,-18,13,.4,10,rust);
 crushRoof.rotation.z=.08;
 bx(g,-34,2.2,-13.4,3.4,4.4,.16,iron);
 bx(g,-34,7.6,-13.4,5,.5,.12,amber);
 [-38,-30].forEach(function(x){
  bx(g,x,7,-13.45,1.6,1.6,.1,S.poolMat);});
 cy(g,-42,7,-20,2.2,14,concrete,14);
 cy(g,-42,14.4,-20,2.5,.8,rust,14);
 /* gantry crane over the loading bay */
 [[24,-20],[24,-6],[40,-20],[40,-6]].forEach(
  function(p){bx(g,p[0],6,p[1],.4,12,.4,steel);});
 bx(g,32,12.3,-20,17,.5,.5,amber);
 bx(g,32,12.3,-6,17,.5,.5,amber);
 bx(g,32,12.7,-13,.6,.5,15,iron);
 segment(g,[32,12.5,-13],[32,7.5,-13],.05,iron);
 bx(g,32,6.8,-13,3.4,1.2,2.4,rock,.1);
 bx(g,32,1.6,-13,9,2.4,5,olive);
 bx(g,32,3.1,-13,9.4,.35,5.4,iron);
 for(var wi=0;wi<4;wi++){
  var wheel=cy(g,28.6+wi*2.3,.75,-10.4,1.5,.3,iron,14);
  wheel.rotation.x=Math.PI/2;}
 /* spoil heaps, block rows, site huts */
 for(var hi=0;hi<7;hi++)
  cy(g,-38+hi*6.5,1.1,25-(hi%2)*4,4.6,2.2,
   hi%2?paleRock:rock,12,.25);
 for(var bi=0;bi<10;bi++){
  bx(g,6+bi*3.6,.85,27,3,1.7,2,bi%2?concrete:paleRock,
   bi*.05);
  if(bi%3===0)bx(g,6+bi*3.6,2.35,27,2.6,1.3,1.8,
   paleRock,-bi*.04);}
 [[-14,26],[2,26]].forEach(function(p,i){
  bx(g,p[0],1.8,p[1],6,3.6,4.4,i?canvas:olive);
  bx(g,p[0],3.8,p[1],6.6,.2,5,rust);
  bx(g,p[0]-1.4,1.35,p[1]-2.25,1.5,2.7,.12,iron);
  bx(g,p[0]+1.5,2.5,p[1]-2.25,1.3,1.1,.1,amber);});
 for(var fi=0;fi<20;fi++){
  var fa=fi/20*Math.PI*2;
  bx(g,Math.cos(fa)*41,1,Math.sin(fa)*28.5,
   .14,2,.14,darkConc);}
 bx(g,-8,5,28,.16,10,.16,steel);
 S.lampMat=mat("r93l_lamp","#e8a08a","#000000");
 bx(g,-8,10.4,28,.7,.7,.7,S.lampMat);
 bx(g,-8,10.9,28,.9,.14,.9,iron);
 segment(g,[-8,9.8,28],[-34,10.8,-14],.03,iron);
 for(var li=0;li<7;li++)
  bx(g,-11.5-li*3.4,9.95+li*.12,22-li*5.4,
   .2,.26,.2,cream);
 g.position.set(214,0,-196);g.rotation.y=-.5;
 finish(g,true);S.land=g;
 S.landParts=g.getChildMeshes().length;}
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r93kit",scene);
 g.parent=truck;
 var steel=mat("r93t_steel","#454e4a"),
  iron=mat("r93t_iron","#2e3436"),
  olive=mat("r93t_olive","#596348"),
  amber=mat("r93t_amber","#d58b45"),
  cream=mat("r93t_cream","#ddd6c2"),
  slate=mat("r93t_slate","#3d5a63"),
  rust=mat("r93t_rust","#9a4a32"),
  canvas=mat("r93t_canvas","#8a7f63"),
  wood=mat("r93t_wood","#7a5c3a");
 /* ch4: winch bumper, tow hooks, skid plate, mud flaps */
 var st4=stageNode(g,"r93kit_ch4");
 S.kitLampMat=mat("r93t_lamp","#f2d49a","#000000");
 bx(st4,0,.72,2.62,2.05,.42,.3,steel);
 bx(st4,0,.78,2.82,.9,.5,.22,iron);
 var drum=cy(st4,0,.82,2.95,.34,.62,amber,12);
 drum.rotation.z=Math.PI/2;
 segment(st4,[0,.82,3.05],[0,.55,3.45],.035,iron);
 bx(st4,0,.48,3.5,.22,.3,.1,steel);
 [-.78,.78].forEach(function(x){
  bx(st4,x,.42,2.72,.3,.34,.18,rust);
  bx(st4,x,1.06,2.66,.42,.2,.12,S.kitLampMat);});
 var skid=bx(st4,0,.28,1.9,1.5,.08,1.5,steel);
 skid.rotation.x=.22;
 [-.95,.95].forEach(function(x){
  bx(st4,x,.42,1.32,.42,.72,.07,iron);
  bx(st4,x,.42,-2.62,.42,.72,.07,iron);
  segment(st4,[x,.95,2.35],[x*.88,1.5,1.7],.04,steel);});
 S.kitStages[4]=st4;
 /* ch6: expedition trailer, crates, spare, tarp, lights */
 var st6=stageNode(g,"r93kit_ch6");
 segment(st6,[0,.62,-3.15],[0,.62,-4.35],.07,iron);
 segment(st6,[-.5,.62,-4.3],[0,.62,-3.3],.05,steel);
 segment(st6,[.5,.62,-4.3],[0,.62,-3.3],.05,steel);
 bx(st6,0,.95,-5.55,1.9,.5,2.5,olive);
 bx(st6,0,1.28,-5.55,2,.16,2.6,wood);
 [-.98,.98].forEach(function(x){
  bx(st6,x,1.05,-5.55,.08,.72,2.5,steel);
  var tw=cy(st6,x,0.52,-5.75,1.04,.26,iron,16);
  tw.rotation.z=Math.PI/2;
  cy(st6,x*1.02,.52,-5.75,.44,.3,amber,12)
   .rotation.z=Math.PI/2;
  bx(st6,x,.42,-6.55,.4,.66,.07,iron);});
 bx(st6,0,1.05,-4.28,1.9,.72,.08,steel);
 bx(st6,0,1.05,-6.82,1.9,.72,.08,steel);
 bx(st6,-.48,1.72,-5.05,.82,.66,1.05,canvas,.04);
 bx(st6,.48,1.68,-5.05,.78,.58,.95,slate,-.03);
 bx(st6,-.45,1.66,-6.15,.8,.6,.9,wood,-.02);
 bx(st6,.5,1.62,-6.2,.72,.52,.82,rust,.05);
 var tarp=bx(st6,0,2.12,-5.6,1.85,.12,2.2,canvas);
 tarp.rotation.z=.05;
 [-.7,0,.7].forEach(function(x){
  segment(st6,[x,1.32,-4.55],[x,2.2,-5.6],.03,iron);
  segment(st6,[x,2.2,-5.6],[x,1.32,-6.65],.03,iron);});
 var spare=cy(st6,0,1.35,-6.95,1.05,.26,iron,16);
 spare.rotation.x=Math.PI/2;
 cy(st6,0,1.35,-7.1,.45,.1,amber,12).rotation.x=
  Math.PI/2;
 [-.72,.72].forEach(function(x){
  bx(st6,x,.92,-6.9,.34,.26,.1,S.kitLampMat);
  bx(st6,x,.62,-6.88,.26,.18,.08,rust);});
 segment(st6,[.85,.62,-4.45],[.85,.05,-4.45],.04,steel);
 bx(st6,.85,.05,-4.45,.34,.1,.34,iron);
 bx(st6,-.82,1.45,-4.55,.34,.62,.5,rust);
 bx(st6,.82,1.45,-4.55,.34,.62,.5,olive);
 S.kitStages[6]=st6;
 finish(g,false);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,winch:false,trailer:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[4])S.kitStages[4].setEnabled(chapter>=4);
 if(S.kitStages[6])S.kitStages[6].setEnabled(chapter>=6);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  winch:chapter>=4,trailer:chapter>=6,
  chapter:chapter};}
function gardenReadout(type,dist){
 if(type!=="garden")return null;
 dist=Math.max(0,Number(dist)||0);
 var band=dist<=10?"close":dist<=20?"good":"far";
 var text=band==="close"?
  "garden plot · "+Math.round(dist)+
   "m from the core, water and guard both close":
  band==="good"?
  "garden plot · "+Math.round(dist)+
   "m from the core, sun room without a long carry":
  "garden plot · "+Math.round(dist)+
   "m from the core, crops will wait on every trip";
 return {band:band,dist:Math.round(dist),text:text};}
function gardenEl(){
 var el=document.getElementById("r93garden");
 if(!el){el=document.createElement("div");
  el.id="r93garden";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "top:min(712px,calc(100vh - 94px));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(212,185,106,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);}
 return el;}
function gardenTick(){
 var el=gardenEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.garden&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var dist=Math.hypot((ghost.x||0)-4,(ghost.z||0)+3);
 var r=gardenReadout(ghost.type,dist);
 if(!r){el.style.opacity="0";return}
 var colour=r.band==="close"?"#8da77c":
  r.band==="good"?"#d4b96a":"#bc5146";
 var html="<b style='color:"+colour+"'>Garden</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastGardenHTML){
  el.innerHTML=html;S.lastGardenHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x-72,PL.z-64);
  var cy2=dy>180;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.land){var dt=Math.hypot(PL.x-214,PL.z+196);
  var ct=dt>480;if(ct!==S.landCulled){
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
 if(S.gaugeMat)S.gaugeMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.58,.36,.14):
  new BABYLON.Color3(0,0,0);
 if(S.beaconMat)S.beaconMat.emissiveColor=
  dark&&S.beacon&&S.yardChapter>=5&&
  Math.floor(now/2000)%2===0?
  new BABYLON.Color3(.7,.54,.3):
  new BABYLON.Color3(0,0,0);
 if(S.poolMat)S.poolMat.emissiveColor=
  dark&&S.beacon?
  new BABYLON.Color3(.1,.18,.2):
  new BABYLON.Color3(0,0,0);
 if(S.lampMat)S.lampMat.emissiveColor=
  dark&&S.beacon&&Math.floor(now/2600)%2===0?
  new BABYLON.Color3(.9,.35,.25):
  new BABYLON.Color3(0,0,0);
 if(S.kitLampMat)S.kitLampMat.emissiveColor=
  dark&&S.beacon&&S.kitChapter>=4?
  new BABYLON.Color3(.85,.62,.3):
  new BABYLON.Color3(0,0,0);}
function soundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)return;
 var now=Date.now();
 var d=Math.hypot(PL.x-72,PL.z-64);
 if(d<18&&now-S.lastSoundAt>30000){
  S.lastSoundAt=now;
  playSample("clink3",clamp(.24-d*.01,.05,.24));}
 var dt=Math.hypot(PL.x-214,PL.z+196);
 if(dt<100&&now-S.lastLandAt>34000){
  S.lastLandAt=now;
  playSample("hitmetal",clamp(.18-dt*.0014,.04,.18));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)gardenTick();}
 catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF92&&
      DF92.state().ready))return;
 S.ready=true;
 buildYard();buildLand();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.land)buildLand();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF93B={refreshYard:refreshYard,
 hivesFor:hivesFor,refreshKit:refreshKit,
 gardenReadout:gardenReadout,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","garden","kitOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();},
 state:function(){return {ready:S.ready,
  yard:!!S.yard,yardParts:S.yardParts,
  yardChapter:S.yardChapter,hivesOn:S.hivesOn,
  yardCulled:S.yardCulled,land:!!S.land,
  landParts:S.landParts,
  landCulled:S.landCulled,
  kit:!!S.kit,kitParts:S.kitParts,
  kitChapter:S.kitChapter,errors:S.errors};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 93 wiring: panel section, R93 save trailer, proof. */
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
function aState(){try{return window.DF93A?DF93A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF93B?DF93B.state():{}}
 catch(e){return {}}}
var EXPECTED=["~R40~","~R42~","~R45~","~R48~","~R50~",
 "~R51~","~R52~","~R53~","~R54~","~R55~","~R56~",
 "~R57~","~R58~","~R59~","~R60~","~R61~","~R62~",
 "~R63~","~R64~","~R65~","~R66~","~R67~","~R68~",
 "~R69~","~R70~","~R71~","~R72~","~R73~","~R74~",
 "~R75~","~R76~","~R77~","~R78~","~R79~","~R80~",
 "~R81~","~R82~","~R83~","~R84~","~R85~","~R86~",
 "~R87~","~R88~","~R89~","~R90~","~R91~","~R92~","~R93~"];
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
 var finalOk=false,tail=code.split("~R93~");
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
 try{if(window.DF&&DF.exportSave)
  auditText=auditSaveChain(DF.exportSave()).text;}
 catch(e){}
 return "<div id='"+idPrefix+"93' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>FIFTH MORNING · APIARY "+
  "· QUARRY · ROUND 93</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Fifth-morning plate "+
  (a.morning?"ON":"OFF")+
  " · shown "+(a.morningShown||0)+" fifth mornings"+
  (a.lastMorningText?" · "+esc(a.lastMorningText):"")+
  (a.morningVisible?", showing now":"")+"<br>"+
  "Truck-parked-home checkpoint "+
  (a.parkSave?"ON":"OFF")+" · "+
  (a.parkSaves||0)+" saved, once per haul brought home"+
  (a.truckFar?", truck is out":"")+
  (a.parkPending?", one pending":"")+"<br>"+
  "Laptop low-battery checkpoint "+
  (a.batteryGuard?"ON":"OFF")+
  " · "+(a.batterySaves||0)+" battery checkpoints"+
  (a.lastBatteryText?"<br>"+esc(a.lastBatteryText):"")+
  "<br>Apiary chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.hivesOn||0)+
  "/12 hives stacked (stored meds)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Quarry terraces south-east horizon · "+
  (b.landParts||0)+" parts, benches, conveyor, "+
  "crusher house, gantry crane, beacon "+
  (a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, winch bumper at chapter 4, expedition "+
  "trailer at 6, now chapter "+
  Math.max(1,b.kitChapter||1)+"<br>"+
  "Garden whisper "+(a.garden?"ON":"OFF")+
  " while placing a garden plot<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r93='morning'>Morning plate "+
  (a.morning?"off":"on")+"</button>"+
  "<button data-r93='parkSave'>Truck checkpoint "+
  (a.parkSave?"off":"on")+"</button>"+
  "<button data-r93='batteryGuard'>Battery guard "+
  (a.batteryGuard?"off":"on")+"</button>"+
  "<button data-r93='batterycheck'>Check battery guard</button>"+
  "<button data-r93='sounds'>Apiary sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r93='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r93='garden'>Garden whisper "+
  (a.garden?"off":"on")+"</button>"+
  "<button data-r93='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r93='copyreport'>Copy round 93 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r93]").forEach(
  function(btn){var act=btn.getAttribute("data-r93");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="batterycheck"){
     if(window.DF93A)DF93A.batteryCheck(true);
     refreshSections();return;}
    if(act==="copyreport"){
     if(window.DF93A)DF93A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF93A)DF93A.setPrefs(next);
    if(window.DF93B)DF93B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"93"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"93");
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
  parkSave:!!a.parkSave,
  batteryGuard:!!a.batteryGuard,
  sounds:!!a.sounds,beacon:!!a.beacon,
  garden:!!a.garden,kitOn:!!a.kitOn,
  parkSaves:a.parkSaves||0,
  morningShown:a.morningShown||0,
  batterySaves:a.batterySaves||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF93A)DF93A.setPrefs(data);
 if(window.DF93B)DF93B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF92&&DF92.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R93~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R93~");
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
     "the Round 93 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF92&&
      DF92.state().ready&&window.DF93A&&window.DF93B&&
      DF93B.state().ready))return;
 S.ready=true;
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF93A)DF93A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest93/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("fifth-morning-plate",function(){
  var thin=DF93A.morningDecision(5,"day",20,5,30,20,
   true,false);
  var shallow=DF93A.morningDecision(5,"day",60,40,30,8,
   true,false);
  var push=DF93A.morningDecision(5,"day",60,40,30,20,
   true,false);
  var late=DF93A.morningDecision(5,"day",140,40,30,20,
   true,false);
  var day4=DF93A.morningDecision(4,"day",20,40,30,20,
   true,false);
  var night=DF93A.morningDecision(5,"night",20,40,30,20,
   true,false);
  return thin.show&&shallow.show&&push.show&&
   thin.title.indexOf("thin")>=0&&
   !late.show&&!day4.show&&!night.show?
   "Day 5 morning only, fuel/food and wall depth read "+
   "in the title, then it leaves":false;});
 step("truck-parked-home",function(){
  var home=DF93A.parkDecision(9,false,true,false,false);
  var out=DF93A.parkDecision(90,true,true,false,false);
  var back=DF93A.parkDecision(14,true,true,false,false);
  var busy=DF93A.parkDecision(14,true,true,false,true);
  var susp=DF93A.parkDecision(14,true,true,true,false);
  return !home.save&&!out.save&&back.save&&
   !busy.save&&busy.postpone&&!susp.save&&
   susp.postpone?
   "only a truck that went out saves, on parking home; "+
   "busy and suspended postpone":false;});
 step("laptop-low-battery",function(){
  var okLvl=DF93A.batteryDecision(.55,false,true,true,true);
  var low=DF93A.batteryDecision(.18,false,true,true,true);
  var again=DF93A.batteryDecision(.15,false,true,true,false);
  var plugged=DF93A.batteryDecision(.15,true,true,true,false);
  var menu=DF93A.batteryDecision(.15,false,false,true,true);
  var unknown=DF93A.batteryDecision(null,false,true,true,true);
  var off=DF93A.batteryDecision(.15,false,true,false,true);
  return !okLvl.save&&okLvl.rearm&&low.save&&
   !again.save&&!plugged.save&&plugged.rearm&&
   !menu.save&&!unknown.save&&!off.save?
   "one checkpoint per dip to 20%, re-arms plugged in "+
   "or above 30%, honest when unreported":false;});
 step("apiary",function(){
  var f1=DF93B.refreshYard(0,1);
  var f3=DF93B.refreshYard(9,3);
  var f5=DF93B.refreshYard(24,5);
  DF93B.refreshYard();
  var b=DF93B.state();
  return b.yard&&f5.parts>=110&&
   f1.hives===0&&f3.hives===7&&f5.hives===12&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   f5.parts+" parts at full stack, hives track "+
   "stored meds 0/7/12, chapters 2-5 add stages":false;});
 step("quarry",function(){
  var b=DF93B.state();
  return b.land&&b.landParts>=140?
   b.landParts+" parts south-east horizon, stepped "+
   "benches, conveyor, crusher, gantry crane":false;});
 step("truck-kit",function(){
  var t1=DF93B.refreshKit(1);
  var t4=DF93B.refreshKit(4);
  var t6=DF93B.refreshKit(6);
  DF93B.refreshKit();
  var b=DF93B.state();
  return b.kit&&b.kitParts>=50&&
   !t1.winch&&t4.winch&&!t4.trailer&&t6.trailer&&
   t6.parts>t4.parts&&t4.parts>t1.parts?
   b.kitParts+" parts on the truck; winch bumper at "+
   "chapter 4, expedition trailer at 6":false;});
 step("garden-whisper",function(){
  var close=DF93B.gardenReadout("garden",6);
  var good=DF93B.gardenReadout("garden",15);
  var far=DF93B.gardenReadout("garden",28);
  var wall=DF93B.gardenReadout("wall",15);
  return close.band==="close"&&good.band==="good"&&
   far.band==="far"&&wall===null?
   close.text+" | "+far.text+
   "; silent for other builds":false;});
 step("export-chain-r93",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R93 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r93proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 93 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 93\n"+JSON.stringify(DF93.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF93={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,morning:a.morning,
   morningVisible:a.morningVisible,
   morningShown:a.morningShown,
   parkSaves:a.parkSaves,
   batterySaves:a.batterySaves,
   lastBatteryText:a.lastBatteryText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,hivesOn:b.hivesOn,
   yardCulled:b.yardCulled,land:b.land,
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
/* Round 94: sixth-morning plate, deep-run checkpoint
   autosave, laptop offline guard. DF94A. */
(function(){
"use strict";
var S={ready:false,errors:0,morning:true,
 deepSave:true,offlineGuard:true,sounds:true,
 beacon:true,spikes:true,kitOn:true,
 deepSaves:0,morningShown:0,offlineSaves:0,
 morningSince:0,wasMorning:false,morningVisible:false,
 morningCounted:false,deepArmed:true,pendingAt:0,
 wasOnline:true,lastOfflineText:"",
 lastMorningText:""};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r94")||"null");
 if(p){["morning","deepSave","offlineGuard","sounds",
  "beacon","spikes","kitOn"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["deepSaves","morningShown","offlineSaves"].forEach(
   function(k){if(typeof p[k]==="number")S[k]=p[k]});}}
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
 "deadfrequency.r94",JSON.stringify({
  morning:S.morning,deepSave:S.deepSave,
  offlineGuard:S.offlineGuard,sounds:S.sounds,
  beacon:S.beacon,spikes:S.spikes,
  kitOn:S.kitOn,deepSaves:S.deepSaves,
  morningShown:S.morningShown,
  offlineSaves:S.offlineSaves}))}catch(e){}}
function refreshSections(){try{if(window.DF94&&
 DF94.refreshSections)DF94.refreshSections()}catch(e){}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 return r?Math.max(0,Number(r[k])||0):0;}
/* ===== sixth morning: one night from the Blood Moon ===== */
function morningDecision(day,phase,elapsed,ammo,meds,
 built,playing,busy){
 if(!playing)return {show:false,reason:"not in a run"};
 if(day!==6)return {show:false,reason:"sixth morning only"};
 if(phase!=="day")
  return {show:false,reason:"morning only"};
 if(busy)return {show:false,reason:"sheet or modal open"};
 if(elapsed>100)
  return {show:false,reason:"morning window closed"};
 ammo=Math.max(0,Number(ammo)||0);
 meds=Math.max(0,Number(meds)||0);
 built=Math.max(0,Number(built)||0);
 var thin=ammo<60||meds<4;
 var title=thin?
  "Rounds or meds thin · today is the last easy shop":
  built<22?"Walls still light · tomorrow is not a drill":
  "Blood Moon ready · bank the surplus, scout far";
 var text=thin?
  "Night 6 spends what you have. Night 7 takes what "+
   "is left. Fill the ammo crate and the med shelf today.":
  built<22?
  "One more daylight to close the gaps: second line, "+
   "lit corners, spikes where the fence bends.":
  "Stores and walls can carry the week. Use today for "+
   "distance and spares, and be home before dark.";
 return {show:true,title:title,text:text};}
function morningEl(){
 var el=document.getElementById("r94morning");
 if(!el){el=document.createElement("div");
  el.id="r94morning";el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:14px;"+
   "bottom:252px;z-index:6;pointer-events:none;"+
   "opacity:0;transition:opacity .35s;"+
   "max-width:min(304px,74vw);"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(212,185,106,.5);"+
   "border-left:3px solid #d4b96a;border-radius:2px;"+
   "padding:9px 13px;color:#e2dfd3;"+
   "font:500 13.5px 'IBM Plex Sans',sans-serif;"+
   "line-height:1.45";
  document.body.appendChild(el);}
 return el;}
function morningTick(){
 var el=morningEl();
 var playing=!!(window.G&&G.playing&&!G.menuOrbit);
 var inMorning=playing&&G.day===6&&G.phase==="day";
 if(inMorning&&!S.wasMorning){
  S.morningSince=Date.now();S.morningCounted=false;}
 S.wasMorning=inMorning;
 if(!playing){el.style.opacity="0";
  S.morningVisible=false;return;}
 var elapsed=S.morningSince?
  (Date.now()-S.morningSince)/1000:999;
 var d=morningDecision(G.day,G.phase,elapsed,
  resNow("ammo"),resNow("meds"),G.builtCount||0,true,
  !!(G.sheetOpen||G.modalOpen));
 if(!S.morning||!d.show){el.style.opacity="0";
  S.morningVisible=false;return;}
 var html="<b style='color:#d4b96a;"+
  "letter-spacing:.14em;text-transform:uppercase;"+
  "font-family:'Barlow Condensed',sans-serif;"+
  "font-size:13px'>Sixth morning · "+
  esc(d.title)+"</b><br>"+esc(d.text);
 if(el.innerHTML!==html)el.innerHTML=html;
 if(!S.morningCounted){
  S.morningCounted=true;S.morningShown++;
  S.lastMorningText=d.title;storePrefs();
  playSample("wind",.12);}
 el.style.opacity=".94";S.morningVisible=true;}
/* ===== deep run: checkpoint before the far loot ===== */
function deepDecision(dist,armed,playing,suspended,busy){
 dist=Math.max(0,Number(dist)||0);
 if(!playing)return {save:false,reason:"not in a run"};
 if(dist<40)return {save:false,rearm:true,
  reason:"back inside 40m, deep checkpoint re-armed"};
 if(dist<150)return {save:false,
  reason:"deep checkpoint at 150m from the core"};
 if(!armed)return {save:false,
  reason:"deep checkpoint already saved this excursion"};
 if(suspended)return {save:false,postpone:true,
  reason:"deep checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"deep checkpoint postponed, sheet or modal open"};
 return {save:true,reason:"deep run at "+
  Math.round(dist)+"m from the core"};}
function deepTick(){
 if(!(window.G&&G.playing&&window.PL))return;
 var dist=Math.hypot(PL.x-4,PL.z+3);
 var busy=!!(G.sheetOpen||G.modalOpen);
 var suspended=false;
 try{suspended=!!(window.DF42&&
  DF42.state().suspended)}catch(e){}
 var now=Date.now();
 var d=deepDecision(dist,S.deepArmed,true,suspended,busy);
 if(d.rearm)S.deepArmed=true;
 if(!S.deepSave){S.pendingAt=0;
  if(d.save)S.deepArmed=false;return;}
 if(d.save&&!S.pendingAt)S.pendingAt=now+1500;
 if(S.pendingAt&&now>=S.pendingAt){
  var d2=deepDecision(Math.hypot(PL.x-4,PL.z+3),
   S.deepArmed,true,suspended,busy);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("deep-run")!==false)}catch(e){}
   if(ok){S.deepSaves++;S.deepArmed=false;
    S.pendingAt=0;playSample("clink1",.16);
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+3000;
  else S.pendingAt=0;}}
/* ===== laptop offline guard: the run is already local ===== */
function offlineDecision(online,wasOnline,playing,enabled){
 if(!enabled)return {save:false,
  text:"offline guard off in settings"};
 if(online)return {save:false,
  text:wasOnline?"online":"back online, nothing to sync, "+
   "the run never left this laptop"};
 if(!wasOnline)return {save:false,
  text:"still offline, checkpoint already saved"};
 if(!playing)return {save:false,
  text:"offline, but no run to checkpoint; the city, "+
   "sounds and saves are already on this machine"};
 return {save:true,
  text:"connection dropped: checkpoint saved. The city, "+
   "recorded sounds and your saves are local, so keep "+
   "playing; only web fonts may fall back"};}
function offlineCheck(force){
 var online=navigator.onLine!==false;
 var d=offlineDecision(online,S.wasOnline,
  !!(window.G&&G.playing),S.offlineGuard);
 S.wasOnline=online;
 S.lastOfflineText=d.text;
 if(d.save){var ok=false;
  try{ok=!!(window.DF42&&
   DF42.autosave("offline")!==false)}catch(e){}
  if(ok){S.offlineSaves++;storePrefs();
   playSample("static",.14);
   if(window.toast)toast(
    "<b>Offline checkpoint.</b><br>"+esc(d.text),6400);}
  else S.lastOfflineText="offline, checkpoint could "+
   "not save, use the save panel now";}
 else if(force&&window.toast)toast(
  "<b>Offline guard.</b><br>"+esc(S.lastOfflineText),5600);
 refreshSections();
 return {online:online,text:S.lastOfflineText};}
var offlineBound=false;
function bindOffline(){
 if(offlineBound)return;offlineBound=true;
 S.wasOnline=navigator.onLine!==false;
 window.addEventListener("offline",function(){
  offlineCheck(false);});
 window.addEventListener("online",function(){
  offlineCheck(false);});}
function copyReport(){
 var a=window.DF94A?DF94A.state():{};
 var b=window.DF94B?DF94B.state():{};
 var text="Dead Frequency round 94 report\n"+
  "Sixth-morning plate "+
  (a.morning?"on":"off")+", shown "+
  (a.morningShown||0)+" sixth mornings"+
  (a.lastMorningText?" ("+a.lastMorningText+")":"")+
  "\nDeep-run checkpoints saved: "+
  (a.deepSaves||0)+" (once per excursion past 150m, "+
  "re-armed inside 40m)\n"+
  "Laptop offline guard "+
  (a.offlineGuard?"on":"off")+", "+(a.offlineSaves||0)+
  " checkpoints"+(a.lastOfflineText?
  " ("+a.lastOfflineText+")":"")+
  "\nCharging yard chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.cellsOn||0)+
  "/12 battery banks lit (stored elec)\n"+
  "Gasometer parts: "+(b.landParts||0)+"\n"+
  "Truck kit parts: "+(b.kitParts||0)+
  ", field clinic at chapter 5, broadcast "+
  "mast at 7\n"+
  "Spike-line whisper while placing spikes\n"+
  "Local, unpushed. No push.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 94 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}
function tick(){morningTick();deepTick();}
window.DF94A={morningDecision:morningDecision,
 deepDecision:deepDecision,
 offlineDecision:offlineDecision,
 offlineCheck:offlineCheck,
 copyReport:copyReport,tick:tick,
 setPrefs:function(p){if(!p)return;
  ["morning","deepSave","offlineGuard","sounds",
   "beacon","spikes","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["deepSaves","morningShown","offlineSaves"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(!S.morning){var el=document.getElementById(
   "r94morning");if(el)el.style.opacity="0";}
  storePrefs();},
 state:function(){return {morning:S.morning,
  deepSave:S.deepSave,offlineGuard:S.offlineGuard,
  sounds:S.sounds,beacon:S.beacon,
  spikes:S.spikes,kitOn:S.kitOn,
  morningVisible:S.morningVisible,
  morningShown:S.morningShown,
  lastMorningText:S.lastMorningText||null,
  deepSaves:S.deepSaves,
  deepPending:!!S.pendingAt,deepArmed:S.deepArmed,
  offlineSaves:S.offlineSaves,
  lastOfflineText:S.lastOfflineText||null,
  errors:S.errors};}};
bindOffline();
})();
;
/* Round 94 continued: charging yard, gasometer,
   truck clinic/mast kit, spike-line whisper. DF94B. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 spikes:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,cells:[],cellsOn:-1,
 signMat:null,gaugeMat:null,beaconMat:null,glowMat:null,
 yardCulled:false,land:null,landParts:0,
 landCulled:false,lampMat:null,bellMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 kitLampMat:null,lastSpikesHTML:"",lastSoundAt:0,
 lastLandAt:0,frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r94")||"null");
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
 var b=BABYLON.MeshBuilder.CreateBox("r94bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r94cy",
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
    if(m.metadata!=="r94moving")
     m.freezeWorldMatrix();}
  }catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){return m.isEnabled()}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
function batteryBank(parent,x,z,slate,amber,iron,seed){
 var n=stageNode(parent,"r94cell");
 n.position.set(x,0,z);n.rotation.y=seed*.05;
 bx(n,0,.16,0,1.5,.32,1,iron);
 bx(n,0,.95,0,1.35,1.3,.88,slate);
 bx(n,0,1.72,0,1.45,.16,.96,iron);
 [-.42,0,.42].forEach(function(o,i){
  bx(n,o,1.02,.47,.3,.72,.05,
   (seed+i)%2?amber:iron);});
 cy(n,-.42,1.95,0,.2,.3,amber,8);
 cy(n,.42,1.95,0,.2,.3,iron,8);
 segment(n,[-.42,2.05,0],[.42,2.05,0],.045,iron);
 bx(n,0,.42,.47,.9,.16,.05,amber);
 return n;}
function cellsFor(elec){var n=Number(elec)||0;
 return n>=30?12:n>=26?11:n>=22?10:n>=18?9:
  n>=15?8:n>=12?7:n>=10?6:n>=8?5:n>=6?4:
  n>=4?3:n>=2?2:n>0?1:0;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r94yard",scene);
 var wood=mat("r94y_wood","#7a5c3a"),
  darkWood=mat("r94y_dwood","#54402a"),
  steel=mat("r94y_steel","#6a7370"),
  iron=mat("r94y_iron","#2e3436"),
  olive=mat("r94y_olive","#596348"),
  sage=mat("r94y_sage","#8da77c"),
  cream=mat("r94y_cream","#e3dcc4"),
  amber=mat("r94y_amber","#d58b45"),
  slate=mat("r94y_slate","#3d5a63"),
  rust=mat("r94y_rust","#9a4a32"),
  canvas=mat("r94y_canvas","#8a7f63"),
  gravel=mat("r94y_gravel","#6b6a60");
 S.glowMat=mat("r94y_glow","#e8a05a","#000000");
 bx(g,0,.07,0,17,.14,12,gravel);
 bx(g,0,.16,0,13,.08,1.1,canvas);
 bx(g,0,.16,0,1.1,.08,9,canvas);
 /* charge house: shed, transformer, cable drums */
 bx(g,-3.6,2,-3.6,7.6,4,4.2,slate);
 var roofL=bx(g,-5.7,4.55,-3.6,4.4,.18,4.8,iron);
 roofL.rotation.z=.32;
 var roofR=bx(g,-1.5,4.55,-3.6,4.4,.18,4.8,iron);
 roofR.rotation.z=-.32;
 bx(g,-3.6,5.3,-3.6,.5,.28,4.8,iron);
 bx(g,-5.6,1.45,-1.45,1.6,2.9,.14,darkWood);
 bx(g,-5.6,3.15,-1.42,1.8,.3,.1,amber);
 [-3.4,-1.6].forEach(function(x){
  bx(g,x,2.8,-1.46,1.1,1.2,.1,S.glowMat);
  bx(g,x,2.8,-1.4,.09,1.2,.06,iron);});
 bx(g,2.2,1.3,-3.8,2,2.6,1.6,olive);
 for(var fi=0;fi<5;fi++)
  bx(g,1.45+fi*.38,1.3,-2.95,.16,2.2,.1,steel);
 [-.6,0,.6].forEach(function(o){
  cy(g,2.2+o,2.95,-3.8,.24,.7,cream,10);
  cy(g,2.2+o,3.4,-3.8,.34,.2,amber,10);});
 segment(g,[1.6,3.4,-3.8],[-1.6,4.6,-3.6],.04,iron);
 segment(g,[2.8,3.4,-3.8],[5.6,4.2,-3.4],.04,iron);
 bx(g,5.6,2.1,-3.4,.14,4.2,.14,darkWood);
 bx(g,5.6,4.05,-3.4,1.5,.12,.12,darkWood);
 [[4.6,-1.2],[6.4,-1.2]].forEach(function(p,i){
  var drum=cy(g,p[0],.75,p[1],1.5,.9,i?wood:darkWood,14);
  drum.rotation.x=Math.PI/2;
  var hub=cy(g,p[0],.75,p[1]+.5,.5,.12,iron,10);
  hub.rotation.x=Math.PI/2;});
 S.cells=[];
 for(var bi=0;bi<12;bi++){
  var col=bi%6,row=Math.floor(bi/6);
  S.cells.push(batteryBank(g,-6.1+col*2.05,
   1.2+row*2.5,slate,amber,iron,bi));}
 /* ch2: test bench, hydrometer shelf, acid store */
 var st2=stageNode(g,"r94yard_ch2");
 bx(st2,6.8,.5,-.6,2.2,.16,1.3,wood);
 [-.8,.8].forEach(function(o){
  bx(st2,6.8+o,.25,-.6,.16,.5,1.1,darkWood);});
 bx(st2,6.35,.95,-.6,.8,.75,.9,olive);
 bx(st2,6.35,1.1,-.12,.6,.4,.05,S.glowMat);
 cy(st2,7.25,.95,-.6,.3,.8,cream,10);
 segment(st2,[7.25,1.35,-.6],[6.6,1.5,-.6],.035,iron);
 bx(st2,-7.6,1.1,.4,1.4,2.2,2.4,rust);
 bx(st2,-7.6,2.35,.4,1.6,.16,2.6,iron);
 for(var si=0;si<4;si++)
  cy(st2,-7.6,.55+si*.5,-.35+ (si%2)*1.5,.42,.44,
   si%2?amber:cream,10);
 bx(st2,0,.42,-5.35,4.6,.7,1,iron);
 for(var ci=0;ci<5;ci++){
  cy(st2,-1.8+ci*.9,.95,-5.35,.5,.5,
   ci%2?slate:olive,10);
  bx(st2,-1.8+ci*.9,1.26,-5.35,.54,.1,.54,amber);}
 S.yardStages[2]=st2;
 /* ch3: lit sign, lanterns, charge gauge wall */
 var st3=stageNode(g,"r94yard_ch3");
 bx(st3,-7.7,2.5,4.4,.16,5,.16,darkWood);
 S.signMat=mat("r94y_sign","#f2d49a","#000000");
 bx(st3,-7.7,4.55,4.4,.1,1.05,3.2,S.signMat);
 bx(st3,-7.62,4.55,4.4,.04,.55,2.2,iron);
 bx(st3,-7.7,5.16,4.4,.2,.12,3.4,iron);
 [[-7.7,-5],[7.7,5]].forEach(function(p){
  cy(st3,p[0],1.8,p[1],.15,3.6,iron,10);
  bx(st3,p[0],3.75,p[1],.36,.48,.36,S.signMat);
  bx(st3,p[0],4.06,p[1],.5,.12,.5,iron);});
 bx(st3,7.55,1.35,2.8,.14,2.7,3.2,slate);
 S.gaugeMat=mat("r94y_gauge","#e8a05a","#000000");
 for(var sj=0;sj<3;sj++){
  bx(st3,7.63,.75+sj*.75,2.8,.05,.1,2.8,wood);
  for(var bj=0;bj<5;bj++)
   cy(st3,7.66,1.02+sj*.75,1.7+bj*.56,.3,.44,
    bj%2?S.gaugeMat:amber,8);}
 segment(st3,[-7.7,4.9,4.4],[7.7,4.1,5],.03,iron);
 for(var li=0;li<7;li++)
  bx(st3,-5.4+li*2.1,4.72-li*.11,4.5+li*.08,
   .18,.24,.18,S.signMat);
 S.yardStages[3]=st3;
 /* ch4: second transformer, hand cart, busbar run */
 var st4=stageNode(g,"r94yard_ch4");
 bx(st4,5.6,1.6,-5,2.4,3.2,1.9,olive);
 bx(st4,5.6,3.4,-5,2.6,.35,2.1,rust);
 [-.7,0,.7].forEach(function(o){
  cy(st4,5.6+o,3.85,-5,.26,.6,cream,10);});
 segment(st4,[5,4.1,-5],[2.2,3.4,-3.8],.05,steel);
 segment(st4,[-6.4,2.3,1.2],[4.4,2.3,1.2],.06,amber);
 segment(st4,[-6.4,2.3,3.7],[4.4,2.3,3.7],.06,amber);
 bx(st4,-.8,.62,4.7,2.3,.16,1.25,wood);
 [-1.65,.05].forEach(function(x){
  var wheel=cy(st4,x,.42,4.7,.84,.16,iron,14);
  wheel.rotation.x=Math.PI/2;});
 segment(st4,[.4,.7,4.4],[1.65,1.25,4.4],.05,steel);
 segment(st4,[.4,.7,5],[1.65,1.25,5],.05,steel);
 bx(st4,-1.2,1.05,4.7,1,.7,.95,slate,.08);
 bx(st4,-.25,1,4.7,.85,.6,.85,amber,-.06);
 bx(st4,-6.9,1.1,-5.1,2,2.2,1.4,canvas);
 bx(st4,-6.9,2.35,-5.1,2.2,.18,1.6,iron);
 for(var ki=0;ki<4;ki++)
  bx(st4,-7.55+ki*.44,1.15,-4.35,.3,1.5,.06,
   ki%2?cream:amber);
 S.yardStages[4]=st4;
 /* ch5: beacon post, banner line, swap bench */
 var st5=stageNode(g,"r94yard_ch5");
 bx(st5,7.7,3.1,-5.2,.14,6.2,.14,darkWood);
 S.beaconMat=mat("r94y_beacon","#f2d49a","#000000");
 bx(st5,7.7,6.55,-5.2,.55,.7,.55,S.beaconMat);
 bx(st5,7.7,7,-5.2,.72,.14,.72,iron);
 segment(st5,[-7.7,5,4.4],[7.7,6.2,-5.2],.03,iron);
 for(var fj=0;fj<7;fj++)
  bx(st5,-5.2+fj*2.1,5.25+fj*.16,3.2-fj*1.2,
   .5,.66,.035,fj%2?amber:cream,fj*.35);
 bx(st5,.2,.55,-5.5,6.2,.18,1.15,wood);
 [-2.6,.2,3].forEach(function(x){
  bx(st5,x,.28,-5.5,.16,.56,.95,darkWood);});
 for(var mj=0;mj<8;mj++){
  bx(st5,-2.4+mj*.76,.86,-5.5,.5,.3,.6,
   mj%2?slate:olive,mj*.07);
  cy(st5,-2.4+mj*.76,1.12,-5.5,.26,.24,amber,8);}
 S.yardStages[5]=st5;
 g.position.set(-44,0,-112);g.rotation.y=.3;
 finish(g,true);S.yard=g;refreshYard();}
function refreshYard(forceElec,forceChapter){
 if(!S.yard)return {parts:0,cells:0};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 var elec=forceElec!=null?forceElec:resNow("elec");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);});
 var cells=cellsFor(elec);
 S.cells.forEach(function(b,i){
  b.setEnabled(i<cells)});
 S.yardChapter=chapter;S.cellsOn=cells;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,cells:cells,
  chapter:chapter};}
function buildLand(){
 if(S.land||!window.scene)return;
 var g=new BABYLON.TransformNode("r94land",scene);
 var concrete=mat("r94l_conc","#8b8d84"),
  darkConc=mat("r94l_dconc","#5c6058"),
  steel=mat("r94l_steel","#6a7370"),
  iron=mat("r94l_iron","#2e3436"),
  slate=mat("r94l_slate","#3d5a63"),
  olive=mat("r94l_olive","#596348"),
  amber=mat("r94l_amber","#d58b45"),
  rust=mat("r94l_rust","#9a4a32"),
  cream=mat("r94l_cream","#ddd6c2"),
  canvas=mat("r94l_canvas","#8a7f63");
 S.bellMat=mat("r94l_bell","#7d8a84","#000000");
 bx(g,0,.22,0,86,.44,60,darkConc);
 /* gasometer: lattice frame around a telescoping bell */
 var R=19,cols=16;
 for(var ci=0;ci<cols;ci++){
  var a=ci/cols*Math.PI*2;
  var x=Math.cos(a)*R,z=Math.sin(a)*R;
  bx(g,x,11,z,.45,22,.45,steel,a);
  var a2=(ci+1)/cols*Math.PI*2;
  var x2=Math.cos(a2)*R,z2=Math.sin(a2)*R;
  [4,9,14,19,21.8].forEach(function(y){
   segment(g,[x,y,z],[x2,y,z2],.22,iron);});
  segment(g,[x,4,z],[x2,9,z2],.14,steel);
  segment(g,[x,14,z],[x2,19,z2],.14,steel);}
 cy(g,0,6.5,0,R*1.86,13,S.bellMat,36);
 cy(g,0,13.6,0,R*1.92,1.2,rust,36);
 cy(g,0,14.6,0,R*1.2,1,slate,28);
 for(var ri=0;ri<12;ri++){
  var ra=ri/12*Math.PI*2;
  segment(g,[Math.cos(ra)*R*.92,14.1,Math.sin(ra)*R*.92],
   [0,17.5,0],.16,iron);}
 cy(g,0,17.8,0,2.4,1.4,rust,14);
 /* spiral stair up the frame */
 for(var si=0;si<28;si++){
  var sa=si/28*Math.PI*2.2;
  var sx=Math.cos(sa)*(R+1.6),sz=Math.sin(sa)*(R+1.6);
  bx(g,sx,.8+si*.72,sz,2.2,.16,1,si%2?steel:iron,-sa);
  if(si%4===0)
   segment(g,[sx,.8+si*.72,sz],
    [sx,2+si*.72,sz],.07,iron);}
 /* pipe bridge to the valve house */
 segment(g,[R*.8,3,6],[38,3.4,10],.55,rust);
 segment(g,[R*.8,1.8,8],[38,2.2,12],.4,steel);
 for(var pi=0;pi<4;pi++){
  bx(g,22+pi*5,1.5,7+pi*1.1,.3,3,.3,iron);
  var valve=cy(g,22+pi*5,3.9,7+pi*1.1,.9,.16,amber,12);
  valve.rotation.x=Math.PI/2;}
 bx(g,40,3.2,11,11,6.4,8,slate);
 var vhRoof=bx(g,40,6.8,11,12,.4,9,rust);
 vhRoof.rotation.z=.07;
 bx(g,40,1.9,6.9,3,3.8,.16,iron);
 bx(g,40,5.2,6.9,5,.5,.12,amber);
 [36.5,43.5].forEach(function(x){
  bx(g,x,4.4,6.95,1.6,1.5,.1,S.bellMat);});
 cy(g,47,6,14,2,12,concrete,14);
 cy(g,47,12.4,14,2.3,.8,rust,14);
 /* tar tanks, drum rows, site huts */
 for(var ti=0;ti<3;ti++){
  cy(g,-30+ti*9,2.6,20,6.4,5.2,ti%2?olive:slate,18);
  cy(g,-30+ti*9,5.5,20,6.7,.6,rust,18);
  segment(g,[-30+ti*9,5.8,20],[-30+ti*9,7.4,20],.12,iron);}
 for(var di=0;di<10;di++){
  cy(g,-34+di*3.4,.75,-24,.95,1.5,
   di%3===0?rust:di%3===1?olive:slate,12);
  if(di%4===0)cy(g,-34+di*3.4,2.2,-24,.9,1.4,rust,12);}
 [[18,-24],[32,-24]].forEach(function(p,i){
  bx(g,p[0],1.8,p[1],6,3.6,4.4,i?canvas:olive);
  bx(g,p[0],3.8,p[1],6.6,.2,5,rust);
  bx(g,p[0]-1.4,1.35,p[1]-2.25,1.5,2.7,.12,iron);
  bx(g,p[0]+1.5,2.5,p[1]-2.25,1.3,1.1,.1,amber);});
 for(var fi=0;fi<20;fi++){
  var fa=fi/20*Math.PI*2;
  bx(g,Math.cos(fa)*41,1,Math.sin(fa)*28.5,
   .14,2,.14,darkConc);}
 bx(g,-8,5,28,.16,10,.16,steel);
 S.lampMat=mat("r94l_lamp","#e8a08a","#000000");
 bx(g,-8,10.4,28,.7,.7,.7,S.lampMat);
 bx(g,-8,10.9,28,.9,.14,.9,iron);
 segment(g,[-8,9.8,28],[0,17.4,0],.03,iron);
 for(var li=0;li<7;li++)
  bx(g,-6.8+li*1.05,10.9+li*.95,23.5-li*3.4,
   .2,.26,.2,cream);
 g.position.set(-238,0,-168);g.rotation.y=.5;
 finish(g,true);S.land=g;
 S.landParts=g.getChildMeshes().length;}
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r94kit",scene);
 g.parent=truck;
 var steel=mat("r94t_steel","#454e4a"),
  iron=mat("r94t_iron","#2e3436"),
  olive=mat("r94t_olive","#596348"),
  amber=mat("r94t_amber","#d58b45"),
  cream=mat("r94t_cream","#ddd6c2"),
  slate=mat("r94t_slate","#3d5a63"),
  rust=mat("r94t_rust","#9a4a32"),
  canvas=mat("r94t_canvas","#8a7f63"),
  wood=mat("r94t_wood","#7a5c3a");
 /* ch5: field clinic, stretcher, oxygen, cross cabinet */
 var st5=stageNode(g,"r94kit_ch5");
 S.kitLampMat=mat("r94t_lamp","#f2d49a","#000000");
 bx(st5,-.62,1.28,-1.5,.72,.95,1.7,cream);
 bx(st5,-.62,1.32,-.62,.4,.14,.06,rust);
 bx(st5,-.62,1.32,-.62,.14,.4,.06,rust);
 bx(st5,-.62,.86,-1.5,.8,.12,1.85,steel);
 [.55,-.55].forEach(function(o){
  cy(st5,.55,1.35,-1.5+o,.34,1.15,slate,12);
  cy(st5,.55,2.02,-1.5+o,.16,.2,amber,8);
  segment(st5,[.55,2.05,-1.5+o],[.1,1.75,-1.5],.03,iron);});
 bx(st5,.15,1.62,-2.35,1.15,.14,1.9,canvas);
 [-.32,.62].forEach(function(x){
  segment(st5,[x,1.55,-3.2],[x,1.55,-1.5],.045,wood);
  bx(st5,x,1.28,-3.05,.07,.55,.07,steel);
  bx(st5,x,1.28,-1.65,.07,.55,.07,steel);});
 bx(st5,.15,1.78,-3.05,.7,.2,.45,cream);
 segment(st5,[-.95,1.9,-.7],[-.95,2.6,-.7],.04,steel);
 bx(st5,-.95,2.72,-.7,.34,.3,.34,S.kitLampMat);
 bx(st5,.82,1.05,-.75,.5,.6,.7,olive);
 bx(st5,.82,1.42,-.75,.54,.12,.74,amber);
 S.kitStages[5]=st5;
 /* ch7: broadcast mast, dish, floodlights, banner */
 var st7=stageNode(g,"r94kit_ch7");
 bx(st7,0,1.15,.55,1.5,.5,1.1,iron);
 cy(st7,0,2.6,.55,.16,3.2,steel,10);
 cy(st7,0,4.9,.55,.11,2.6,steel,8);
 cy(st7,0,6.6,.55,.07,1.6,iron,8);
 bx(st7,0,7.5,.55,.3,.42,.3,S.kitLampMat);
 [-.85,.85].forEach(function(x){
  segment(st7,[x,1.35,-.2],[0,3.6,.55],.035,iron);
  segment(st7,[x,1.35,1.3],[0,3.6,.55],.035,iron);});
 [3.1,4.3,5.5].forEach(function(y,i){
  bx(st7,0,y,.55,1.5-i*.35,.07,.07,steel);
  bx(st7,0,y,.55,.07,.07,1.1-i*.25,steel);});
 var dish=cy(st7,.75,3.9,.1,1.15,.3,cream,18,.25);
 dish.rotation.z=-.7;dish.rotation.x=.4;
 segment(st7,[.35,3.7,.4],[.85,4.15,.05],.035,iron);
 [-.95,.95].forEach(function(x){
  bx(st7,x,2.15,1.15,.42,.34,.16,S.kitLampMat);
  segment(st7,[x,1.35,1.05],[x,2,1.12],.04,steel);});
 segment(st7,[0,6.9,.55],[-1,2.2,-2.6],.025,iron);
 segment(st7,[0,6.9,.55],[1,2.2,-2.6],.025,iron);
 for(var fj=0;fj<5;fj++)
  bx(st7,-.72+fj*.36,4.55-Math.abs(fj-2)*.22,-1.15,
   .3,.44,.03,fj%2?amber:cream,fj*.3);
 bx(st7,-.55,1.05,.55,.7,.8,.9,slate);
 bx(st7,.55,1.05,.55,.7,.8,.9,olive);
 [-.55,.55].forEach(function(x){
  bx(st7,x,1.32,1.02,.44,.3,.05,S.kitLampMat);});
 S.kitStages[7]=st7;
 finish(g,false);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,clinic:false,mast:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[5])S.kitStages[5].setEnabled(chapter>=5);
 if(S.kitStages[7])S.kitStages[7].setEnabled(chapter>=7);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  clinic:chapter>=5,mast:chapter>=7,
  chapter:chapter};}
function spikesReadout(type,dist){
 if(type!=="spikes")return null;
 dist=Math.max(0,Number(dist)||0);
 var band=dist<=10?"close":dist<=20?"good":"far";
 var text=band==="close"?
  "spike line · "+Math.round(dist)+
   "m from the core, last teeth before the door":
  band==="good"?
  "spike line · "+Math.round(dist)+
   "m from the core, slows them inside turret range":
  "spike line · "+Math.round(dist)+
   "m from the core, a long walk to repair at dawn";
 return {band:band,dist:Math.round(dist),text:text};}
function spikesEl(){
 var el=document.getElementById("r94spikes");
 if(!el){el=document.createElement("div");
  el.id="r94spikes";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "top:min(712px,calc(100vh - 94px));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(212,185,106,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);}
 return el;}
function spikesTick(){
 var el=spikesEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.spikes&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var dist=Math.hypot((ghost.x||0)-4,(ghost.z||0)+3);
 var r=spikesReadout(ghost.type,dist);
 if(!r){el.style.opacity="0";return}
 var colour=r.band==="close"?"#8da77c":
  r.band==="good"?"#d4b96a":"#bc5146";
 var html="<b style='color:"+colour+"'>Spikes</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastSpikesHTML){
  el.innerHTML=html;S.lastSpikesHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x+44,PL.z+112);
  var cy2=dy>180;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.land){var dt=Math.hypot(PL.x+238,PL.z+168);
  var ct=dt>480;if(ct!==S.landCulled){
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
 if(S.gaugeMat)S.gaugeMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.58,.36,.14):
  new BABYLON.Color3(0,0,0);
 if(S.beaconMat)S.beaconMat.emissiveColor=
  dark&&S.beacon&&S.yardChapter>=5&&
  Math.floor(now/2000)%2===0?
  new BABYLON.Color3(.7,.54,.3):
  new BABYLON.Color3(0,0,0);
 if(S.bellMat)S.bellMat.emissiveColor=
  dark&&S.beacon?
  new BABYLON.Color3(.08,.12,.11):
  new BABYLON.Color3(0,0,0);
 if(S.lampMat)S.lampMat.emissiveColor=
  dark&&S.beacon&&Math.floor(now/2600)%2===0?
  new BABYLON.Color3(.9,.35,.25):
  new BABYLON.Color3(0,0,0);
 if(S.kitLampMat)S.kitLampMat.emissiveColor=
  dark&&S.beacon&&S.kitChapter>=5?
  new BABYLON.Color3(.85,.62,.3):
  new BABYLON.Color3(0,0,0);}
function soundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)return;
 var now=Date.now();
 var d=Math.hypot(PL.x+44,PL.z+112);
 if(d<18&&now-S.lastSoundAt>30000){
  S.lastSoundAt=now;
  playSample("static",clamp(.2-d*.008,.05,.2));}
 var dt=Math.hypot(PL.x+238,PL.z+168);
 if(dt<100&&now-S.lastLandAt>34000){
  S.lastLandAt=now;
  playSample("hitmetal",clamp(.18-dt*.0014,.04,.18));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)spikesTick();}
 catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF93&&
      DF93.state().ready))return;
 S.ready=true;
 buildYard();buildLand();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.land)buildLand();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF94B={refreshYard:refreshYard,
 cellsFor:cellsFor,refreshKit:refreshKit,
 spikesReadout:spikesReadout,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","spikes","kitOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();},
 state:function(){return {ready:S.ready,
  yard:!!S.yard,yardParts:S.yardParts,
  yardChapter:S.yardChapter,cellsOn:S.cellsOn,
  yardCulled:S.yardCulled,land:!!S.land,
  landParts:S.landParts,
  landCulled:S.landCulled,
  kit:!!S.kit,kitParts:S.kitParts,
  kitChapter:S.kitChapter,errors:S.errors};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 94 wiring: panel section, R94 save trailer, proof. */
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
function aState(){try{return window.DF94A?DF94A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF94B?DF94B.state():{}}
 catch(e){return {}}}
var EXPECTED=["~R40~","~R42~","~R45~","~R48~","~R50~",
 "~R51~","~R52~","~R53~","~R54~","~R55~","~R56~",
 "~R57~","~R58~","~R59~","~R60~","~R61~","~R62~",
 "~R63~","~R64~","~R65~","~R66~","~R67~","~R68~",
 "~R69~","~R70~","~R71~","~R72~","~R73~","~R74~",
 "~R75~","~R76~","~R77~","~R78~","~R79~","~R80~",
 "~R81~","~R82~","~R83~","~R84~","~R85~","~R86~",
 "~R87~","~R88~","~R89~","~R90~","~R91~","~R92~",
 "~R93~","~R94~"];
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
 var finalOk=false,tail=code.split("~R94~");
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
 try{if(window.DF&&DF.exportSave)
  auditText=auditSaveChain(DF.exportSave()).text;}
 catch(e){}
 return "<div id='"+idPrefix+"94' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>SIXTH MORNING · CHARGING YARD "+
  "· GASOMETER · ROUND 94</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Sixth-morning plate "+
  (a.morning?"ON":"OFF")+
  " · shown "+(a.morningShown||0)+" sixth mornings"+
  (a.lastMorningText?" · "+esc(a.lastMorningText):"")+
  (a.morningVisible?", showing now":"")+"<br>"+
  "Deep-run checkpoint "+
  (a.deepSave?"ON":"OFF")+" · "+
  (a.deepSaves||0)+" saved, once per excursion past 150m"+
  (a.deepArmed?", armed":", spent until you come home")+
  (a.deepPending?", one pending":"")+"<br>"+
  "Laptop offline guard "+
  (a.offlineGuard?"ON":"OFF")+
  " · "+(a.offlineSaves||0)+" offline checkpoints"+
  (a.lastOfflineText?"<br>"+esc(a.lastOfflineText):"")+
  "<br>Charging yard chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.cellsOn||0)+
  "/12 battery banks lit (stored elec)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Gasometer south-west horizon · "+
  (b.landParts||0)+" parts, lattice frame, "+
  "telescoping bell, spiral stair, beacon "+
  (a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, field clinic at chapter 5, broadcast "+
  "mast at 7, now chapter "+
  Math.max(1,b.kitChapter||1)+"<br>"+
  "Spike-line whisper "+(a.spikes?"ON":"OFF")+
  " while placing spikes<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r94='morning'>Morning plate "+
  (a.morning?"off":"on")+"</button>"+
  "<button data-r94='deepSave'>Deep checkpoint "+
  (a.deepSave?"off":"on")+"</button>"+
  "<button data-r94='offlineGuard'>Offline guard "+
  (a.offlineGuard?"off":"on")+"</button>"+
  "<button data-r94='offlinecheck'>Check offline guard</button>"+
  "<button data-r94='sounds'>Charging sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r94='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r94='spikes'>Spike whisper "+
  (a.spikes?"off":"on")+"</button>"+
  "<button data-r94='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r94='copyreport'>Copy round 94 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r94]").forEach(
  function(btn){var act=btn.getAttribute("data-r94");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="offlinecheck"){
     if(window.DF94A)DF94A.offlineCheck(true);
     refreshSections();return;}
    if(act==="copyreport"){
     if(window.DF94A)DF94A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF94A)DF94A.setPrefs(next);
    if(window.DF94B)DF94B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"94"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"94");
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
  deepSave:!!a.deepSave,
  offlineGuard:!!a.offlineGuard,
  sounds:!!a.sounds,beacon:!!a.beacon,
  spikes:!!a.spikes,kitOn:!!a.kitOn,
  deepSaves:a.deepSaves||0,
  morningShown:a.morningShown||0,
  offlineSaves:a.offlineSaves||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF94A)DF94A.setPrefs(data);
 if(window.DF94B)DF94B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF93&&DF93.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R94~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R94~");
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
     "the Round 94 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF93&&
      DF93.state().ready&&window.DF94A&&window.DF94B&&
      DF94B.state().ready))return;
 S.ready=true;
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF94A)DF94A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest94/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("sixth-morning-plate",function(){
  var thin=DF94A.morningDecision(6,"day",20,20,8,30,
   true,false);
  var shallow=DF94A.morningDecision(6,"day",60,120,8,10,
   true,false);
  var ready=DF94A.morningDecision(6,"day",60,120,8,30,
   true,false);
  var late=DF94A.morningDecision(6,"day",140,120,8,30,
   true,false);
  var day5=DF94A.morningDecision(5,"day",20,120,8,30,
   true,false);
  var night=DF94A.morningDecision(6,"night",20,120,8,30,
   true,false);
  return thin.show&&shallow.show&&ready.show&&
   thin.title.indexOf("thin")>=0&&
   !late.show&&!day5.show&&!night.show?
   "Day 6 morning only, ammo/meds and wall depth read "+
   "in the title, then it leaves":false;});
 step("deep-run-checkpoint",function(){
  var near=DF94A.deepDecision(90,true,true,false,false);
  var deep=DF94A.deepDecision(170,true,true,false,false);
  var spent=DF94A.deepDecision(190,false,true,false,false);
  var home=DF94A.deepDecision(20,false,true,false,false);
  var busy=DF94A.deepDecision(170,true,true,false,true);
  var susp=DF94A.deepDecision(170,true,true,true,false);
  return !near.save&&deep.save&&!spent.save&&
   !home.save&&home.rearm&&!busy.save&&busy.postpone&&
   !susp.save&&susp.postpone?
   "one checkpoint past 150m per excursion, re-armed "+
   "inside 40m; busy and suspended postpone":false;});
 step("laptop-offline-guard",function(){
  var on=DF94A.offlineDecision(true,true,true,true);
  var drop=DF94A.offlineDecision(false,true,true,true);
  var still=DF94A.offlineDecision(false,false,true,true);
  var back=DF94A.offlineDecision(true,false,true,true);
  var menu=DF94A.offlineDecision(false,true,false,true);
  var off=DF94A.offlineDecision(false,true,true,false);
  return !on.save&&drop.save&&!still.save&&
   !back.save&&!menu.save&&!off.save?
   "one checkpoint on the drop, honest that the run "+
   "is local, silent on reconnect":false;});
 step("charging-yard",function(){
  var f1=DF94B.refreshYard(0,1);
  var f3=DF94B.refreshYard(12,3);
  var f5=DF94B.refreshYard(30,5);
  DF94B.refreshYard();
  var b=DF94B.state();
  return b.yard&&f5.parts>=110&&
   f1.cells===0&&f3.cells===7&&f5.cells===12&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   f5.parts+" parts at full charge, battery banks "+
   "track stored elec 0/7/12, chapters 2-5 add stages":false;});
 step("gasometer",function(){
  var b=DF94B.state();
  return b.land&&b.landParts>=180?
   b.landParts+" parts south-west horizon, lattice "+
   "frame, telescoping bell, spiral stair":false;});
 step("truck-kit",function(){
  var t1=DF94B.refreshKit(1);
  var t5=DF94B.refreshKit(5);
  var t7=DF94B.refreshKit(7);
  DF94B.refreshKit();
  var b=DF94B.state();
  return b.kit&&b.kitParts>=45&&
   !t1.clinic&&t5.clinic&&!t5.mast&&t7.mast&&
   t7.parts>t5.parts&&t5.parts>t1.parts?
   b.kitParts+" parts on the truck; field clinic at "+
   "chapter 5, broadcast mast at 7":false;});
 step("spike-whisper",function(){
  var close=DF94B.spikesReadout("spikes",6);
  var good=DF94B.spikesReadout("spikes",15);
  var far=DF94B.spikesReadout("spikes",28);
  var wall=DF94B.spikesReadout("wall",15);
  return close.band==="close"&&good.band==="good"&&
   far.band==="far"&&wall===null?
   close.text+" | "+far.text+
   "; silent for other builds":false;});
 step("export-chain-r94",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R94 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r94proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 94 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 94\n"+JSON.stringify(DF94.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF94={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,morning:a.morning,
   morningVisible:a.morningVisible,
   morningShown:a.morningShown,
   deepSaves:a.deepSaves,
   offlineSaves:a.offlineSaves,
   lastOfflineText:a.lastOfflineText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,cellsOn:b.cellsOn,
   yardCulled:b.yardCulled,land:b.land,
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
/* Round 95: seventh-morning plate, Blood Moon checkpoint
   autosave, laptop storage-quota guard. DF95A. */
(function(){
"use strict";
var S={ready:false,errors:0,morning:true,
 bloodSave:true,quotaGuard:true,sounds:true,
 beacon:true,flood:true,kitOn:true,
 bloodSaves:0,morningShown:0,quotaWarns:0,
 morningSince:0,wasMorning:false,morningVisible:false,
 morningCounted:false,bloodDoneDay:0,pendingAt:0,
 quotaBand:"",lastQuotaText:"",nextQuotaAt:0,
 lastMorningText:""};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r95")||"null");
 if(p){["morning","bloodSave","quotaGuard","sounds",
  "beacon","flood","kitOn"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["bloodSaves","morningShown","quotaWarns"].forEach(
   function(k){if(typeof p[k]==="number")S[k]=p[k]});}}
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
 "deadfrequency.r95",JSON.stringify({
  morning:S.morning,bloodSave:S.bloodSave,
  quotaGuard:S.quotaGuard,sounds:S.sounds,
  beacon:S.beacon,flood:S.flood,
  kitOn:S.kitOn,bloodSaves:S.bloodSaves,
  morningShown:S.morningShown,
  quotaWarns:S.quotaWarns}))}catch(e){}}
function refreshSections(){try{if(window.DF95&&
 DF95.refreshSections)DF95.refreshSections()}catch(e){}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 return r?Math.max(0,Number(r[k])||0):0;}
/* ===== seventh morning: the Blood Moon is tonight ===== */
function morningDecision(day,phase,elapsed,ammo,built,
 elec,playing,busy){
 if(!playing)return {show:false,reason:"not in a run"};
 if(day!==7)return {show:false,reason:"seventh morning only"};
 if(phase!=="day")
  return {show:false,reason:"morning only"};
 if(busy)return {show:false,reason:"sheet or modal open"};
 if(elapsed>100)
  return {show:false,reason:"morning window closed"};
 ammo=Math.max(0,Number(ammo)||0);
 built=Math.max(0,Number(built)||0);
 elec=Math.max(0,Number(elec)||0);
 var title,text;
 if(ammo<80){
  title="Ammo thin · the last shop run is today";
  text="Tonight is the Blood Moon and she comes with "+
   "it. One daylight left: fill the ammo crate first, "+
   "then walls, and be home before dusk.";}
 else if(built<26){
  title="Walls light · spend daylight on the second line";
  text="Rounds can carry tonight, the fence may not. "+
   "Close the gaps, spike the bends, light the corners "+
   "the turrets cannot see.";}
 else if(elec<8){
  title="Power thin · turrets go dark without elec";
  text="Walls and rounds are ready, the grid is not. "+
   "Scavenge elec and fuel today so the floodlights "+
   "and turrets stay awake all night.";}
 else{
  title="Blood Moon ready · repair, reload, be home by dusk";
  text="Stores, walls and power can carry the week. "+
   "Top up, mend the gate, set the spare meds by the "+
   "core, and save the heroics for her.";}
 return {show:true,title:title,text:text};}
function morningEl(){
 var el=document.getElementById("r95morning");
 if(!el){el=document.createElement("div");
  el.id="r95morning";el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:14px;"+
   "bottom:252px;z-index:6;pointer-events:none;"+
   "opacity:0;transition:opacity .35s;"+
   "max-width:min(304px,74vw);"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(188,81,70,.55);"+
   "border-left:3px solid #bc5146;border-radius:2px;"+
   "padding:9px 13px;color:#e2dfd3;"+
   "font:500 13.5px 'IBM Plex Sans',sans-serif;"+
   "line-height:1.45";
  document.body.appendChild(el);}
 return el;}
function morningTick(){
 var el=morningEl();
 var playing=!!(window.G&&G.playing&&!G.menuOrbit);
 var inMorning=playing&&G.day===7&&G.phase==="day";
 if(inMorning&&!S.wasMorning){
  S.morningSince=Date.now();S.morningCounted=false;}
 S.wasMorning=inMorning;
 if(!playing){el.style.opacity="0";
  S.morningVisible=false;return;}
 var elapsed=S.morningSince?
  (Date.now()-S.morningSince)/1000:999;
 var d=morningDecision(G.day,G.phase,elapsed,
  resNow("ammo"),G.builtCount||0,resNow("elec"),true,
  !!(G.sheetOpen||G.modalOpen));
 if(!S.morning||!d.show){el.style.opacity="0";
  S.morningVisible=false;return;}
 var html="<b style='color:#e8a08a;"+
  "letter-spacing:.14em;text-transform:uppercase;"+
  "font-family:'Barlow Condensed',sans-serif;"+
  "font-size:13px'>Seventh morning · "+
  esc(d.title)+"</b><br>"+esc(d.text);
 if(el.innerHTML!==html)el.innerHTML=html;
 if(!S.morningCounted){
  S.morningCounted=true;S.morningShown++;
  S.lastMorningText=d.title;storePrefs();
  playSample("siren",.07);}
 el.style.opacity=".94";S.morningVisible=true;}
/* ===== Blood Moon checkpoint: saved before she arrives ===== */
function bloodDecision(day,phase,already,playing,
 suspended,busy){
 day=Math.max(0,Number(day)||0);
 if(!playing)return {save:false,reason:"not in a run"};
 if(day<7||day%7!==0)
  return {save:false,reason:"Blood Moon nights only"};
 if(phase!=="night")
  return {save:false,reason:"checkpoint at nightfall"};
 if(already)return {save:false,
  reason:"Blood Moon checkpoint already saved tonight"};
 if(suspended)return {save:false,postpone:true,
  reason:"checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"checkpoint postponed, sheet or modal open"};
 return {save:true,reason:"Blood Moon night "+day+
  ", checkpoint before the horde"};}
function bloodTick(){
 if(!(window.G&&G.playing))return;
 var busy=!!(G.sheetOpen||G.modalOpen);
 var suspended=false;
 try{suspended=!!(window.DF42&&
  DF42.state().suspended)}catch(e){}
 var now=Date.now();
 var already=S.bloodDoneDay===G.day;
 var d=bloodDecision(G.day,G.phase,already,true,
  suspended,busy);
 if(!S.bloodSave){S.pendingAt=0;return;}
 if(d.save&&!S.pendingAt)S.pendingAt=now+2500;
 if(S.pendingAt&&now>=S.pendingAt){
  var d2=bloodDecision(G.day,G.phase,
   S.bloodDoneDay===G.day,true,suspended,busy);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("blood-moon")!==false)}catch(e){}
   if(ok){S.bloodSaves++;S.bloodDoneDay=G.day;
    S.pendingAt=0;playSample("static",.12);
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+3000;
  else S.pendingAt=0;}}
/* ===== laptop quota guard: warn while saving still works ===== */
function quotaDecision(used,quota,playing,enabled,lastBand){
 used=Math.max(0,Number(used)||0);
 quota=Math.max(0,Number(quota)||0);
 if(!enabled)return {warn:false,band:"off",
  text:"quota guard off in settings"};
 if(!quota)return {warn:false,band:"unknown",
  text:"storage estimate unavailable on this browser"};
 var pct=used/quota*100;
 var band=pct>=95?"critical":pct>=85?"warn":"ok";
 var freeMB=Math.max(0,Math.round((quota-used)/1048576));
 var text="browser storage "+Math.round(pct)+
  "% full, about "+freeMB+" MB free";
 if(band==="ok")return {warn:false,band:band,
  text:text+", saves have room"};
 if(band===lastBand)return {warn:false,band:band,
  text:text+", already warned this session"};
 return {warn:true,band:band,checkpoint:!!playing,
  text:text+". Export a save code or clear an old slot "+
   "before autosaves start failing"};}
function quotaCheck(force){
 if(!navigator.storage||!navigator.storage.estimate){
  S.lastQuotaText="storage estimate unavailable";
  if(force&&window.toast)toast(
   "<b>Quota guard.</b><br>"+esc(S.lastQuotaText),5200);
  refreshSections();return;}
 navigator.storage.estimate().then(function(est){
  var d=quotaDecision(est.usage,est.quota,
   !!(window.G&&G.playing),S.quotaGuard,S.quotaBand);
  S.quotaBand=d.band;S.lastQuotaText=d.text;
  if(d.warn){S.quotaWarns++;storePrefs();
   playSample("static",.14);
   var saved=false;
   if(d.checkpoint){try{saved=!!(window.DF42&&
    DF42.autosave("quota-guard")!==false)}catch(e){}}
   if(window.toast)toast(
    "<b>Storage nearly full.</b><br>"+esc(d.text)+
    (saved?" Checkpoint saved while it still fits.":
     d.checkpoint?" Checkpoint could not save. Export "+
      "a save code now.":""),7200);}
  else if(force&&window.toast)toast(
   "<b>Quota guard.</b><br>"+esc(d.text),5600);
  refreshSections();
 }).catch(function(){
  S.lastQuotaText="storage estimate refused";
  refreshSections();});}
function quotaTick(){
 var now=Date.now();
 if(!S.nextQuotaAt){S.nextQuotaAt=now+30000;return;}
 if(now>=S.nextQuotaAt){
  S.nextQuotaAt=now+300000;quotaCheck(false);}}
function copyReport(){
 var a=window.DF95A?DF95A.state():{};
 var b=window.DF95B?DF95B.state():{};
 var text="Dead Frequency round 95 report\n"+
  "Seventh-morning plate "+
  (a.morning?"on":"off")+", shown "+
  (a.morningShown||0)+" seventh mornings"+
  (a.lastMorningText?" ("+a.lastMorningText+")":"")+
  "\nBlood Moon checkpoints saved: "+
  (a.bloodSaves||0)+" (once per Blood Moon night, "+
  "2.5s after nightfall)\n"+
  "Laptop quota guard "+
  (a.quotaGuard?"on":"off")+", "+(a.quotaWarns||0)+
  " warnings"+(a.lastQuotaText?
  " ("+a.lastQuotaText+")":"")+
  "\nBoathouse yard chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.planksOn||0)+
  "/12 plank stacks (stored wood)\n"+
  "Gantry port parts: "+(b.landParts||0)+"\n"+
  "Truck kit parts: "+(b.kitParts||0)+
  ", roof dinghy at chapter 5, flare rack and "+
  "searchlight at 7\n"+
  "Floodlight whisper while placing floodlights\n"+
  "Local, unpushed. No push.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 95 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}
function tick(){morningTick();bloodTick();quotaTick();}
window.DF95A={morningDecision:morningDecision,
 bloodDecision:bloodDecision,
 quotaDecision:quotaDecision,
 quotaCheck:quotaCheck,
 copyReport:copyReport,tick:tick,
 setPrefs:function(p){if(!p)return;
  ["morning","bloodSave","quotaGuard","sounds",
   "beacon","flood","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["bloodSaves","morningShown","quotaWarns"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(!S.morning){var el=document.getElementById(
   "r95morning");if(el)el.style.opacity="0";}
  storePrefs();},
 state:function(){return {morning:S.morning,
  bloodSave:S.bloodSave,quotaGuard:S.quotaGuard,
  sounds:S.sounds,beacon:S.beacon,
  flood:S.flood,kitOn:S.kitOn,
  morningVisible:S.morningVisible,
  morningShown:S.morningShown,
  lastMorningText:S.lastMorningText||null,
  bloodSaves:S.bloodSaves,
  bloodPending:!!S.pendingAt,
  bloodDoneDay:S.bloodDoneDay,
  quotaWarns:S.quotaWarns,quotaBand:S.quotaBand||null,
  lastQuotaText:S.lastQuotaText||null,
  errors:S.errors};}};
})();
;
/* Round 95 continued: boathouse yard, gantry port,
   truck dinghy/flare kit, floodlight whisper. DF95B. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 flood:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,planks:[],planksOn:-1,
 signMat:null,lanternMat:null,beaconMat:null,glowMat:null,
 yardCulled:false,land:null,landParts:0,
 landCulled:false,lampMat:null,winMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 kitLampMat:null,lastFloodHTML:"",lastSoundAt:0,
 lastLandAt:0,frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r95")||"null");
 if(p)["sounds","beacon","flood","kitOn"]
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
 var b=BABYLON.MeshBuilder.CreateBox("r95bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r95cy",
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
    if(m.metadata!=="r95moving")
     m.freezeWorldMatrix();}
  }catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){return m.isEnabled()}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
function plankStack(parent,x,z,wood,darkWood,amber,seed){
 var n=stageNode(parent,"r95planks");
 n.position.set(x,0,z);n.rotation.y=seed*.04;
 bx(n,0,.12,0,2.3,.24,1.1,darkWood);
 for(var i=0;i<5;i++)
  bx(n,(i%2?.06:-.06),.36+i*.17,0,2.2,.13,.95,
   i%2?wood:darkWood,(seed+i)*.015);
 [-.85,.85].forEach(function(o){
  bx(n,o,1.28,0,.12,.14,1.02,amber);});
 bx(n,0,1.42,0,2.26,.1,1,wood);
 return n;}
function planksFor(wood){var n=Number(wood)||0;
 return n>=120?12:n>=100?11:n>=85?10:n>=70?9:
  n>=58?8:n>=47?7:n>=37?6:n>=28?5:n>=20?4:
  n>=13?3:n>=7?2:n>0?1:0;}
function hullFrame(parent,x,z,scale,wood,darkWood,slate,
 cream){
 var n=stageNode(parent,"r95hull");
 n.position.set(x,0,z);n.scaling.setAll(scale);
 /* keel, stem and stern posts on building blocks */
 [-2.6,0,2.6].forEach(function(o){
  bx(n,0,.3,o,.7,.6,.7,darkWood);});
 segment(n,[0,.72,-3.4],[0,.72,3.2],.22,darkWood);
 segment(n,[0,.72,3.2],[0,2.05,4.15],.2,darkWood);
 segment(n,[0,.72,-3.4],[0,1.8,-3.75],.2,darkWood);
 bx(n,0,1.45,-3.72,1.7,1.15,.14,slate);
 /* ribs: bottom and two flaring sides each */
 for(var i=0;i<7;i++){
  var rz=-3+i*1.02;
  var w=1.05-Math.abs(i-3)*.13;
  segment(n,[-w,.78,rz],[w,.78,rz],.13,wood);
  segment(n,[-w,.78,rz],[-w-.42,1.95,rz],.13,wood);
  segment(n,[w,.78,rz],[w+.42,1.95,rz],.13,wood);}
 /* gunwale rails and two planked strakes */
 [-1,1].forEach(function(side){
  for(var j=0;j<6;j++){
   var z1=-3+j*1.02,z2=z1+1.02;
   var w1=1.47-Math.abs(j-3)*.13;
   var w2=1.47-Math.abs(j+1-3)*.13;
   segment(n,[side*w1,1.98,z1],[side*w2,1.98,z2],
    .15,darkWood);
   segment(n,[side*(w1-.2),1.35,z1],
    [side*(w2-.2),1.35,z2],.3,j%2?slate:wood);}});
 [-1.6,.2,1.9].forEach(function(o){
  bx(n,0,1.55,o,2.35,.12,.55,cream);});
 cy(n,0,3.1,1.1,.14,3.4,darkWood,10);
 segment(n,[0,4.55,1.1],[0,2.1,3.9],.035,darkWood);
 segment(n,[0,4.55,1.1],[0,2,-3.6],.035,darkWood);
 return n;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r95yard",scene);
 var wood=mat("r95y_wood","#7a5c3a"),
  darkWood=mat("r95y_dwood","#54402a"),
  steel=mat("r95y_steel","#6a7370"),
  iron=mat("r95y_iron","#2e3436"),
  olive=mat("r95y_olive","#596348"),
  sage=mat("r95y_sage","#8da77c"),
  cream=mat("r95y_cream","#e3dcc4"),
  amber=mat("r95y_amber","#d58b45"),
  slate=mat("r95y_slate","#3d5a63"),
  rust=mat("r95y_rust","#9a4a32"),
  canvas=mat("r95y_canvas","#8a7f63"),
  gravel=mat("r95y_gravel","#6b6a60");
 S.glowMat=mat("r95y_glow","#e8a05a","#000000");
 bx(g,0,.07,0,18,.14,13,gravel);
 /* slipway rails running out of the shed */
 [-1.1,1.1].forEach(function(x){
  bx(g,x,.2,1.5,.18,.16,11,steel);});
 for(var ti=0;ti<7;ti++)
  bx(g,0,.14,-3.4+ti*1.55,2.9,.1,.5,darkWood);
 /* boathouse: back and side walls, open front, pitched roof */
 bx(g,0,2.6,-5.6,11,5.2,.3,slate);
 [-5.4,5.4].forEach(function(x){
  bx(g,x,2.6,-2.4,.3,5.2,6.6,olive);});
 var roofL=bx(g,-2.85,6.05,-2.4,6.1,.18,7.4,iron);
 roofL.rotation.z=.34;
 var roofR=bx(g,2.85,6.05,-2.4,6.1,.18,7.4,iron);
 roofR.rotation.z=-.34;
 bx(g,0,7.05,-2.4,.5,.3,7.4,rust);
 bx(g,0,5.35,.95,11.2,.5,.3,darkWood);
 [-5.4,-2.7,0,2.7,5.4].forEach(function(x){
  bx(g,x,2.65,.95,.28,5.3,.28,darkWood);});
 [-3.4,3.4].forEach(function(x){
  bx(g,x,3.6,-5.42,1.5,1.3,.1,S.glowMat);
  bx(g,x,3.6,-5.36,.09,1.3,.06,iron);});
 bx(g,0,4.75,-5.42,4.6,.55,.1,amber);
 hullFrame(g,0,-1.2,1,wood,darkWood,slate,cream);
 /* workbench, sawhorses, rope coils, barrels */
 bx(g,-7.3,.95,-3.4,2.6,.16,1.2,wood);
 [-1,.9].forEach(function(o){
  bx(g,-7.3+o,.48,-3.4,.16,.95,1,darkWood);});
 bx(g,-7.7,1.25,-3.4,.9,.45,.7,olive);
 cy(g,-6.8,1.28,-3.4,.4,.5,amber,10);
 [[6.9,-3.8],[6.9,-1.6]].forEach(function(p){
  bx(g,p[0],.72,p[1],1.7,.14,.4,wood);
  [-.65,.65].forEach(function(o){
   segment(g,[p[0]+o,.68,p[1]],[p[0]+o*1.25,0,p[1]],
    .09,darkWood);});});
 bx(g,6.9,1.02,-2.7,.5,.16,2.6,wood);
 [[-7.4,.6],[7.5,1.4]].forEach(function(p,i){
  cy(g,p[0],.32,p[1],1.15,.6,i?canvas:darkWood,14);
  cy(g,p[0],.68,p[1],.9,.14,i?darkWood:canvas,14);});
 [[-7.6,3.4],[7.7,4]].forEach(function(p,i){
  cy(g,p[0],.75,p[1],.95,1.5,i?rust:olive,12);
  cy(g,p[0],1.56,p[1],1,.12,iron,12);});
 S.planks=[];
 for(var bi=0;bi<12;bi++){
  var col=bi%6,row=Math.floor(bi/6);
  S.planks.push(plankStack(g,-6.6+col*2.65,
   3.1+row*2.1,wood,darkWood,amber,bi));}
 /* ch2: steam box, boiler, rib templates, clamp rack */
 var st2=stageNode(g,"r95yard_ch2");
 bx(st2,-7.5,.75,-.9,.95,.85,4.6,wood);
 bx(st2,-7.5,1.28,-.9,1.05,.16,4.8,darkWood);
 cy(st2,-7.5,.8,2.1,1.15,1.6,iron,14);
 cy(st2,-7.5,1.95,2.1,.3,.8,rust,10);
 segment(st2,[-7.5,1.5,1.7],[-7.5,1.2,.9],.07,steel);
 [-.5,.4,1.3].forEach(function(o,i){
  var rib=bx(st2,7.9,1.35,o,.12,2.7,.5,
   i%2?wood:darkWood);
  rib.rotation.z=.22;});
 bx(st2,7.9,.25,.4,.5,.5,2.6,darkWood);
 bx(st2,-4.4,1.1,-5,2.2,2.2,.24,olive);
 for(var ci=0;ci<5;ci++){
  bx(st2,-5.2+ci*.42,1.55,-4.85,.2,.7,.1,amber);
  bx(st2,-5.2+ci*.42,.85,-4.85,.2,.55,.1,steel);}
 S.yardStages[2]=st2;
 /* ch3: lit sign, lanterns, oar rack, paint shelf */
 var st3=stageNode(g,"r95yard_ch3");
 bx(st3,-8.2,2.5,5.2,.16,5,.16,darkWood);
 S.signMat=mat("r95y_sign","#f2d49a","#000000");
 bx(st3,-8.2,4.55,5.2,.1,1.05,3.4,S.signMat);
 bx(st3,-8.12,4.55,5.2,.04,.55,2.4,slate);
 bx(st3,-8.2,5.16,5.2,.2,.12,3.6,iron);
 [[-8.2,-5.6],[8.2,5.6]].forEach(function(p){
  cy(st3,p[0],1.8,p[1],.15,3.6,iron,10);
  bx(st3,p[0],3.75,p[1],.36,.48,.36,S.signMat);
  bx(st3,p[0],4.06,p[1],.5,.12,.5,iron);});
 bx(st3,8.1,1.2,-4.6,.16,2.4,3.2,darkWood);
 for(var oi=0;oi<5;oi++){
  segment(st3,[7.95,.25,-5.8+oi*.62],
   [8.25,2.35,-5.8+oi*.62],.05,wood);
  bx(st3,8.3,2.55,-5.8+oi*.62,.06,.55,.24,cream);}
 bx(st3,4.6,1.3,-5.1,3.4,.14,.8,wood);
 for(var pj=0;pj<6;pj++)
  cy(st3,3.3+pj*.55,1.62,-5.1,.36,.5,
   pj%3===0?rust:pj%3===1?amber:sage,10);
 segment(st3,[-8.2,4.9,5.2],[8.2,4.1,5.6],.03,iron);
 for(var li=0;li<7;li++)
  bx(st3,-5.8+li*2.2,4.72-li*.11,5.25+li*.05,
   .18,.24,.18,S.signMat);
 S.yardStages[3]=st3;
 /* ch4: lifting gantry, second hull, timber cart */
 var st4=stageNode(g,"r95yard_ch4");
 [-3.6,3.6].forEach(function(x){
  segment(st4,[x,0,2.2],[x*.82,5.6,2.2],.16,darkWood);
  segment(st4,[x,0,3.6],[x*.82,5.6,2.2],.16,darkWood);
  bx(st4,x,.18,2.9,.8,.36,1.9,iron);});
 bx(st4,0,5.75,2.2,7.6,.3,.34,steel);
 bx(st4,.8,5.35,2.2,.7,.55,.7,rust);
 segment(st4,[.8,5.1,2.2],[.8,3.3,2.2],.04,iron);
 bx(st4,.8,3.15,2.2,.34,.3,.34,amber);
 segment(st4,[.8,3,2.2],[-.3,2.35,2.2],.035,iron);
 segment(st4,[.8,3,2.2],[1.9,2.35,2.2],.035,iron);
 bx(st4,.8,2.25,2.2,2.6,.16,.8,wood);
 bx(st4,.8,2.48,2.2,2.4,.14,.7,darkWood);
 hullFrame(st4,-6.9,-4.9,.55,wood,darkWood,olive,cream);
 bx(st4,6.4,.62,-5.2,2.5,.16,1.3,wood);
 [-.85,.85].forEach(function(o){
  var wheel=cy(st4,6.4+o,.42,-5.2,.84,.16,iron,14);
  wheel.rotation.x=Math.PI/2;});
 segment(st4,[7.6,.7,-5.5],[8.7,1.25,-5.5],.05,steel);
 segment(st4,[7.6,.7,-4.9],[8.7,1.25,-4.9],.05,steel);
 bx(st4,6.1,1.05,-5.2,1.4,.7,1,wood,.06);
 bx(st4,7.15,1,-5.2,.9,.6,.9,canvas,-.05);
 S.yardStages[4]=st4;
 /* ch5: beacon post, banner line, launch trolley, life ring */
 var st5=stageNode(g,"r95yard_ch5");
 bx(st5,8.2,3.1,-5.8,.14,6.2,.14,darkWood);
 S.beaconMat=mat("r95y_beacon","#f2d49a","#000000");
 bx(st5,8.2,6.55,-5.8,.55,.7,.55,S.beaconMat);
 bx(st5,8.2,7,-5.8,.72,.14,.72,iron);
 segment(st5,[-8.2,5,5.2],[8.2,6.2,-5.8],.03,iron);
 for(var fj=0;fj<7;fj++)
  bx(st5,-5.6+fj*2.25,5.28+fj*.15,3.7-fj*1.35,
   .5,.66,.035,fj%2?amber:cream,fj*.35);
 bx(st5,0,.42,6.1,2.6,.3,1.6,steel);
 [-.95,.95].forEach(function(x){
  [-.55,.55].forEach(function(o){
   var roller=cy(st5,x,.24,6.1+o,.48,.2,iron,12);
   roller.rotation.z=Math.PI/2;});});
 segment(st5,[-.9,.55,6.1],[0,1.5,6.1],.09,darkWood);
 segment(st5,[.9,.55,6.1],[0,1.5,6.1],.09,darkWood);
 bx(st5,-8.2,1.5,-1.5,.14,3,.14,darkWood);
 for(var ri=0;ri<8;ri++){
  var ra=ri/8*Math.PI*2;
  bx(st5,-8.2+Math.cos(ra)*.42,2.6+Math.sin(ra)*.42,
   -1.32,.3,.3,.12,ri%2?rust:cream,ra);}
 bx(st5,4.9,.8,5.9,2.2,1.6,1.1,canvas);
 bx(st5,4.9,1.72,5.9,2.4,.16,1.3,iron);
 S.yardStages[5]=st5;
 g.position.set(104,0,-56);g.rotation.y=-.35;
 finish(g,true);S.yard=g;refreshYard();}
function refreshYard(forceWood,forceChapter){
 if(!S.yard)return {parts:0,planks:0};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 var wood=forceWood!=null?forceWood:resNow("wood");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);});
 var planks=planksFor(wood);
 S.planks.forEach(function(b,i){
  b.setEnabled(i<planks)});
 S.yardChapter=chapter;S.planksOn=planks;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,planks:planks,
  chapter:chapter};}
function container(parent,x,y,z,m,iron,ry){
 var n=stageNode(parent,"r95box");
 n.position.set(x,y,z);if(ry)n.rotation.y=ry;
 bx(n,0,0,0,6,2.6,2.45,m);
 for(var i=0;i<3;i++)
  bx(n,-2+i*2,0,1.26,.16,2.3,.06,iron);
 bx(n,0,1.36,0,6.1,.14,2.55,iron);
 return n;}
function gantry(parent,x,z,steel,iron,rust,amber,cream,
 hangMat){
 var n=stageNode(parent,"r95gantry");
 n.position.set(x,0,z);
 [-9,9].forEach(function(o){
  [-5,5].forEach(function(zo){
   bx(n,o,11,zo,.8,22,.8,steel);
   bx(n,o,.5,zo,2,1,2,iron);});
  segment(n,[o,3,-5],[o,19,5],.22,iron);
  segment(n,[o,3,5],[o,19,-5],.22,iron);
  bx(n,o,22.3,0,1,.7,11.5,steel);});
 bx(n,0,23,0,21,.9,1.1,rust);
 bx(n,0,21.9,0,21,.5,.6,steel);
 for(var i=0;i<8;i++)
  segment(n,[-8.75+i*2.5,22.5,-.55],
   [-6.25+i*2.5,23.4,-.55],.12,iron);
 bx(n,-10.8,23.6,0,2.4,1.6,2,cream);
 bx(n,-10.8,23.6,1.05,1.6,.9,.08,amber);
 bx(n,2.5,22.2,0,2.2,1.1,1.6,iron);
 [[-2.6,-1],[-2.6,1],[2.6,-1],[2.6,1]].forEach(
  function(o){
   segment(n,[2.5+o[0]*.4,21.7,o[1]*.5],
    [2.5+o[0],14.6,o[1]],.05,iron);});
 bx(n,2.5,14.4,0,6.2,.45,2.6,amber);
 container(n,2.5,12.8,0,hangMat,iron,0);
 bx(n,9,24.6,0,.14,3.2,.14,steel);
 return n;}
function buildLand(){
 if(S.land||!window.scene)return;
 var g=new BABYLON.TransformNode("r95land",scene);
 var concrete=mat("r95l_conc","#8b8d84"),
  darkConc=mat("r95l_dconc","#5c6058"),
  steel=mat("r95l_steel","#6a7370"),
  iron=mat("r95l_iron","#2e3436"),
  slate=mat("r95l_slate","#3d5a63"),
  olive=mat("r95l_olive","#596348"),
  amber=mat("r95l_amber","#d58b45"),
  rust=mat("r95l_rust","#9a4a32"),
  cream=mat("r95l_cream","#ddd6c2"),
  canvas=mat("r95l_canvas","#8a7f63"),
  water=mat("r95l_water","#2e4a4e");
 S.winMat=mat("r95l_win","#e8a05a","#000000");
 bx(g,0,.22,0,118,.44,66,darkConc);
 bx(g,0,.3,24,118,.6,20,water);
 bx(g,0,.55,13.6,118,.5,1.2,concrete);
 for(var bi=0;bi<14;bi++)
  cy(g,-52+bi*8,1,13.2,.55,1,iron,10);
 /* container ship alongside the quay */
 var ship=stageNode(g,"r95ship");
 ship.position.set(-6,0,26);
 bx(ship,0,2.6,0,74,5.2,11,rust);
 bx(ship,0,5.5,0,74,.6,11.4,iron);
 var bow=bx(ship,40,2.6,0,9,5.2,7.5,rust);
 bow.rotation.y=.5;
 var stern=bx(ship,-39.5,2.6,0,7,5.2,9,rust);
 stern.rotation.y=-.35;
 bx(ship,-30,10.5,0,8,10,9.5,cream);
 bx(ship,-30,15.8,0,8.6,.7,10.2,iron);
 for(var wi=0;wi<4;wi++)
  bx(ship,-33+wi*2,13.6,-4.82,1.3,1.1,.1,S.winMat);
 bx(ship,-30,11,-4.82,5,.8,.1,amber);
 cy(ship,-34.5,17.5,0,2.4,4.4,slate,14);
 cy(ship,-34.5,19.9,0,2.6,.6,rust,14);
 var shipMats=[slate,olive,rust,canvas,amber];
 for(var sx=0;sx<6;sx++)
  for(var sy=0;sy<3;sy++){
   if((sx+sy)%4===3)continue;
   container(ship,-18+sx*7.2,7.1+sy*2.75,-2.6,
    shipMats[(sx+sy)%5],iron,0);
   if(sy<2)container(ship,-18+sx*7.2,7.1+sy*2.75,2.7,
    shipMats[(sx+sy+2)%5],iron,0);}
 /* two gantry cranes over ship and quay */
 gantry(g,-26,10,steel,iron,rust,amber,cream,slate);
 gantry(g,22,10,steel,iron,slate,amber,cream,rust);
 /* container yard stacks behind the cranes */
 var yardMats=[rust,slate,olive,canvas,amber,cream];
 for(var gx=0;gx<5;gx++)
  for(var gz=0;gz<2;gz++){
   var h=1+((gx*2+gz)%3);
   for(var gy=0;gy<h;gy++)
    container(g,-44+gx*15,1.75+gy*2.75,-18-gz*7,
     yardMats[(gx+gz+gy)%6],iron,
     (gx+gz)%5===0?.04:0);}
 /* lamp posts, fence, beacon mast, site huts */
 [[-50,8],[0,8],[50,8],[-50,-28],[50,-28]].forEach(
  function(p){
   cy(g,p[0],5,p[1],.22,10,steel,10);
   bx(g,p[0],10.3,p[1],1.5,.35,.5,S.winMat);
   bx(g,p[0],10.6,p[1],1.7,.14,.7,iron);});
 for(var fi=0;fi<24;fi++)
  bx(g,-57+fi*5,1,-31.5,.14,2,.14,darkConc);
 bx(g,54,6,-24,.18,12,.18,steel);
 S.lampMat=mat("r95l_lamp","#e8a08a","#000000");
 bx(g,54,12.5,-24,.75,.75,.75,S.lampMat);
 bx(g,54,13.05,-24,.95,.14,.95,iron);
 segment(g,[54,11.8,-24],[31,26.2,10],.03,iron);
 for(var li=0;li<7;li++)
  bx(g,51.5-li*3.2,13.4+li*1.9,-20.5+li*4.3,
   .22,.28,.22,cream);
 [[-54,-12],[54,-8]].forEach(function(p,i){
  bx(g,p[0],1.8,p[1],6,3.6,4.4,i?canvas:olive);
  bx(g,p[0],3.8,p[1],6.6,.2,5,rust);
  bx(g,p[0]-1.4,1.35,p[1]-2.25,1.5,2.7,.12,iron);
  bx(g,p[0]+1.5,2.5,p[1]-2.25,1.3,1.1,.1,S.winMat);});
 g.position.set(148,0,242);g.rotation.y=-.45;
 finish(g,true);S.land=g;
 S.landParts=g.getChildMeshes().length;}
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r95kit",scene);
 g.parent=truck;
 var steel=mat("r95t_steel","#454e4a"),
  iron=mat("r95t_iron","#2e3436"),
  olive=mat("r95t_olive","#596348"),
  amber=mat("r95t_amber","#d58b45"),
  cream=mat("r95t_cream","#ddd6c2"),
  slate=mat("r95t_slate","#3d5a63"),
  rust=mat("r95t_rust","#9a4a32"),
  canvas=mat("r95t_canvas","#8a7f63"),
  wood=mat("r95t_wood","#7a5c3a");
 /* ch5: roof dinghy, oars, life ring, lantern */
 var st5=stageNode(g,"r95kit_ch5");
 S.kitLampMat=mat("r95t_lamp","#f2d49a","#000000");
 bx(st5,0,2.62,-1.3,1.15,.14,2.7,slate);
 [-1,1].forEach(function(side){
  var sidePlank=bx(st5,side*.68,2.85,-1.3,.12,.5,2.9,
   side<0?olive:slate);
  sidePlank.rotation.z=side*-.28;
  bx(st5,side*.82,3.12,-1.3,.14,.1,3,wood);});
 var bowP=bx(st5,0,2.88,.32,1.05,.52,.85,slate);
 bowP.rotation.y=.0;bowP.rotation.x=-.3;
 bx(st5,0,2.9,-2.78,1.35,.55,.12,olive);
 [-2.15,-1.3,-.45].forEach(function(o){
  bx(st5,0,2.92,o,1.3,.09,.42,cream);});
 [-1,1].forEach(function(side){
  segment(st5,[side*.35,3.2,-2.5],
   [side*.95,3.05,.1],.04,wood);
  bx(st5,side*.98,3.03,.32,.2,.05,.55,cream,
   side*.25);});
 segment(st5,[-.6,2.45,-2.5],[.6,2.45,-2.5],.05,iron);
 segment(st5,[-.6,2.45,-.1],[.6,2.45,-.1],.05,iron);
 for(var ri=0;ri<8;ri++){
  var ra=ri/8*Math.PI*2;
  bx(st5,.88,2.1+Math.sin(ra)*.34,
   -2.2+Math.cos(ra)*.34,.1,.26,.26,
   ri%2?rust:cream,0,ra);}
 cy(st5,-.82,1.95,-2.3,.55,.4,canvas,12);
 segment(st5,[-.9,2.2,-.35],[-.9,2.85,-.35],.035,steel);
 bx(st5,-.9,2.98,-.35,.3,.28,.3,S.kitLampMat);
 S.kitStages[5]=st5;
 /* ch7: searchlight, flare rack, horn, pennants */
 var st7=stageNode(g,"r95kit_ch7");
 bx(st7,0,1.5,1.55,1.3,.5,.9,iron);
 [-.55,.55].forEach(function(x){
  segment(st7,[x,1.7,1.55],[x,2.35,1.55],.05,steel);});
 var drum=cy(st7,0,2.55,1.55,.95,.85,olive,16);
 drum.rotation.x=Math.PI/2-.18;
 var lens=cy(st7,0,2.63,1.98,.8,.1,S.kitLampMat,16);
 lens.rotation.x=Math.PI/2-.18;
 bx(st7,0,2.2,1.2,.5,.3,.4,rust);
 bx(st7,-.78,1.15,.75,.55,.85,1.15,slate);
 for(var fi=0;fi<6;fi++){
  var tube=cy(st7,-.78,1.85,.32+fi*.18,.11,.62,
   fi%2?amber:rust,8);
  tube.rotation.x=-.35;}
 bx(st7,.78,1.1,.75,.55,.75,1.1,olive);
 bx(st7,.78,1.32,1.33,.4,.3,.05,S.kitLampMat);
 var horn=cy(st7,.72,2.05,1.5,.42,.7,cream,12,.14);
 horn.rotation.x=Math.PI/2;
 segment(st7,[0,3.05,1.55],[-.95,2.3,-2.7],.022,iron);
 segment(st7,[0,3.05,1.55],[.95,2.3,-2.7],.022,iron);
 for(var fj=0;fj<5;fj++)
  bx(st7,-.72+fj*.36,2.62-Math.abs(fj-2)*.1,-.65,
   .3,.42,.03,fj%2?amber:cream,fj*.3);
 bx(st7,-.5,1.02,1.55,.65,.55,.8,canvas);
 bx(st7,.5,1.02,1.55,.65,.55,.8,wood);
 S.kitStages[7]=st7;
 finish(g,false);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,dinghy:false,flare:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[5])S.kitStages[5].setEnabled(chapter>=5);
 if(S.kitStages[7])S.kitStages[7].setEnabled(chapter>=7);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  dinghy:chapter>=5,flare:chapter>=7,
  chapter:chapter};}
function floodReadout(type,dist){
 if(type!=="flood")return null;
 dist=Math.max(0,Number(dist)||0);
 var band=dist<=10?"close":dist<=20?"good":"far";
 var text=band==="close"?
  "floodlight · "+Math.round(dist)+
   "m from the core, lights the door and the last teeth":
  band==="good"?
  "floodlight · "+Math.round(dist)+
   "m from the core, overlaps turret range, no dark lane":
  "floodlight · "+Math.round(dist)+
   "m from the core, a long repair walk in the dark";
 return {band:band,dist:Math.round(dist),text:text};}
function floodEl(){
 var el=document.getElementById("r95flood");
 if(!el){el=document.createElement("div");
  el.id="r95flood";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "top:min(712px,calc(100vh - 94px));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(212,185,106,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);}
 return el;}
function floodTick(){
 var el=floodEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.flood&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var dist=Math.hypot((ghost.x||0)-4,(ghost.z||0)+3);
 var r=floodReadout(ghost.type,dist);
 if(!r){el.style.opacity="0";return}
 var colour=r.band==="close"?"#8da77c":
  r.band==="good"?"#d4b96a":"#bc5146";
 var html="<b style='color:"+colour+"'>Floodlight</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastFloodHTML){
  el.innerHTML=html;S.lastFloodHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x-104,PL.z+56);
  var cy2=dy>180;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.land){var dt=Math.hypot(PL.x-148,PL.z-242);
  var ct=dt>480;if(ct!==S.landCulled){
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
  dark&&S.beacon&&S.kitChapter>=5?
  new BABYLON.Color3(.85,.62,.3):
  new BABYLON.Color3(0,0,0);}
function soundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)return;
 var now=Date.now();
 var d=Math.hypot(PL.x-104,PL.z+56);
 if(d<18&&now-S.lastSoundAt>30000){
  S.lastSoundAt=now;
  playSample("waves",clamp(.2-d*.008,.05,.2));}
 var dt=Math.hypot(PL.x-148,PL.z-242);
 if(dt<110&&now-S.lastLandAt>34000){
  S.lastLandAt=now;
  playSample("clink2",clamp(.18-dt*.0013,.04,.18));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)floodTick();}
 catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF94&&
      DF94.state().ready))return;
 S.ready=true;
 buildYard();buildLand();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.land)buildLand();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF95B={refreshYard:refreshYard,
 planksFor:planksFor,refreshKit:refreshKit,
 floodReadout:floodReadout,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","flood","kitOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();},
 state:function(){return {ready:S.ready,
  yard:!!S.yard,yardParts:S.yardParts,
  yardChapter:S.yardChapter,planksOn:S.planksOn,
  yardCulled:S.yardCulled,land:!!S.land,
  landParts:S.landParts,
  landCulled:S.landCulled,
  kit:!!S.kit,kitParts:S.kitParts,
  kitChapter:S.kitChapter,errors:S.errors};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 95 wiring: panel section, R95 save trailer, proof. */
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
function aState(){try{return window.DF95A?DF95A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF95B?DF95B.state():{}}
 catch(e){return {}}}
var EXPECTED=["~R40~","~R42~","~R45~","~R48~","~R50~",
 "~R51~","~R52~","~R53~","~R54~","~R55~","~R56~",
 "~R57~","~R58~","~R59~","~R60~","~R61~","~R62~",
 "~R63~","~R64~","~R65~","~R66~","~R67~","~R68~",
 "~R69~","~R70~","~R71~","~R72~","~R73~","~R74~",
 "~R75~","~R76~","~R77~","~R78~","~R79~","~R80~",
 "~R81~","~R82~","~R83~","~R84~","~R85~","~R86~",
 "~R87~","~R88~","~R89~","~R90~","~R91~","~R92~",
 "~R93~","~R94~","~R95~"];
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
 var finalOk=false,tail=code.split("~R95~");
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
 try{if(window.DF&&DF.exportSave)
  auditText=auditSaveChain(DF.exportSave()).text;}
 catch(e){}
 return "<div id='"+idPrefix+"95' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>SEVENTH MORNING · BOATHOUSE "+
  "· GANTRY PORT · ROUND 95</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Seventh-morning plate "+
  (a.morning?"ON":"OFF")+
  " · shown "+(a.morningShown||0)+" seventh mornings"+
  (a.lastMorningText?" · "+esc(a.lastMorningText):"")+
  (a.morningVisible?", showing now":"")+"<br>"+
  "Blood Moon checkpoint "+
  (a.bloodSave?"ON":"OFF")+" · "+
  (a.bloodSaves||0)+" saved, once per Blood Moon night"+
  (a.bloodPending?", one pending":"")+"<br>"+
  "Laptop quota guard "+
  (a.quotaGuard?"ON":"OFF")+
  " · "+(a.quotaWarns||0)+" storage warnings"+
  (a.lastQuotaText?"<br>"+esc(a.lastQuotaText):"")+
  "<br>Boathouse yard chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.planksOn||0)+
  "/12 plank stacks (stored wood)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Gantry port north-east horizon · "+
  (b.landParts||0)+" parts, container ship, two "+
  "cranes, beacon "+(a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, roof dinghy at chapter 5, flare rack and "+
  "searchlight at 7, now chapter "+
  Math.max(1,b.kitChapter||1)+"<br>"+
  "Floodlight whisper "+(a.flood?"ON":"OFF")+
  " while placing floodlights<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r95='morning'>Morning plate "+
  (a.morning?"off":"on")+"</button>"+
  "<button data-r95='bloodSave'>Blood checkpoint "+
  (a.bloodSave?"off":"on")+"</button>"+
  "<button data-r95='quotaGuard'>Quota guard "+
  (a.quotaGuard?"off":"on")+"</button>"+
  "<button data-r95='quotacheck'>Check storage</button>"+
  "<button data-r95='sounds'>Boathouse sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r95='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r95='flood'>Flood whisper "+
  (a.flood?"off":"on")+"</button>"+
  "<button data-r95='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r95='copyreport'>Copy round 95 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r95]").forEach(
  function(btn){var act=btn.getAttribute("data-r95");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="quotacheck"){
     if(window.DF95A)DF95A.quotaCheck(true);
     refreshSections();return;}
    if(act==="copyreport"){
     if(window.DF95A)DF95A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF95A)DF95A.setPrefs(next);
    if(window.DF95B)DF95B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"95"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"95");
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
  bloodSave:!!a.bloodSave,
  quotaGuard:!!a.quotaGuard,
  sounds:!!a.sounds,beacon:!!a.beacon,
  flood:!!a.flood,kitOn:!!a.kitOn,
  bloodSaves:a.bloodSaves||0,
  morningShown:a.morningShown||0,
  quotaWarns:a.quotaWarns||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF95A)DF95A.setPrefs(data);
 if(window.DF95B)DF95B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF94&&DF94.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R95~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R95~");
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
     "the Round 95 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF94&&
      DF94.state().ready&&window.DF95A&&window.DF95B&&
      DF95B.state().ready))return;
 S.ready=true;
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF95A)DF95A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest95/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("seventh-morning-plate",function(){
  var thin=DF95A.morningDecision(7,"day",20,30,40,20,
   true,false);
  var light=DF95A.morningDecision(7,"day",20,140,10,20,
   true,false);
  var dark=DF95A.morningDecision(7,"day",20,140,40,2,
   true,false);
  var ready=DF95A.morningDecision(7,"day",20,140,40,20,
   true,false);
  var late=DF95A.morningDecision(7,"day",140,140,40,20,
   true,false);
  var day6=DF95A.morningDecision(6,"day",20,140,40,20,
   true,false);
  var night=DF95A.morningDecision(7,"night",20,140,40,20,
   true,false);
  return thin.show&&light.show&&dark.show&&ready.show&&
   thin.title.indexOf("Ammo")>=0&&
   light.title.indexOf("Walls")>=0&&
   dark.title.indexOf("Power")>=0&&
   !late.show&&!day6.show&&!night.show?
   "Day 7 morning only, ammo, walls and power read "+
   "in the title, then it leaves":false;});
 step("blood-moon-checkpoint",function(){
  var dusk=DF95A.bloodDecision(7,"day",false,true,
   false,false);
  var night=DF95A.bloodDecision(7,"night",false,true,
   false,false);
  var again=DF95A.bloodDecision(7,"night",true,true,
   false,false);
  var plain=DF95A.bloodDecision(6,"night",false,true,
   false,false);
  var next=DF95A.bloodDecision(14,"night",false,true,
   false,false);
  var busy=DF95A.bloodDecision(7,"night",false,true,
   false,true);
  var susp=DF95A.bloodDecision(7,"night",false,true,
   true,false);
  return !dusk.save&&night.save&&!again.save&&
   !plain.save&&next.save&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone?
   "once per Blood Moon night after nightfall, "+
   "busy and suspended postpone":false;});
 step("laptop-quota-guard",function(){
  var mb=1048576;
  var okBand=DF95A.quotaDecision(10*mb,100*mb,true,
   true,"");
  var warn=DF95A.quotaDecision(90*mb,100*mb,true,
   true,"");
  var repeat=DF95A.quotaDecision(91*mb,100*mb,true,
   true,"warn");
  var crit=DF95A.quotaDecision(97*mb,100*mb,true,
   true,"warn");
  var off=DF95A.quotaDecision(97*mb,100*mb,true,
   false,"");
  var unknown=DF95A.quotaDecision(0,0,true,true,"");
  return !okBand.warn&&warn.warn&&warn.checkpoint&&
   !repeat.warn&&crit.warn&&crit.band==="critical"&&
   !off.warn&&!unknown.warn?
   "warns at 85 and 95 percent once per band, "+
   "checkpoints while saving still fits":false;});
 step("boathouse-yard",function(){
  var f1=DF95B.refreshYard(0,1);
  var f3=DF95B.refreshYard(37,3);
  var f5=DF95B.refreshYard(120,5);
  DF95B.refreshYard();
  var b=DF95B.state();
  return b.yard&&f5.parts>=110&&
   f1.planks===0&&f3.planks===6&&f5.planks===12&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   f5.parts+" parts at full timber, plank stacks "+
   "track stored wood 0/6/12, chapters 2-5 add stages":
   false;});
 step("gantry-port",function(){
  var b=DF95B.state();
  return b.land&&b.landParts>=180?
   b.landParts+" parts north-east horizon, container "+
   "ship, two gantry cranes, yard stacks":false;});
 step("truck-kit",function(){
  var t1=DF95B.refreshKit(1);
  var t5=DF95B.refreshKit(5);
  var t7=DF95B.refreshKit(7);
  DF95B.refreshKit();
  var b=DF95B.state();
  return b.kit&&b.kitParts>=45&&
   !t1.dinghy&&t5.dinghy&&!t5.flare&&t7.flare&&
   t7.parts>t5.parts&&t5.parts>t1.parts?
   b.kitParts+" parts on the truck; roof dinghy at "+
   "chapter 5, flare rack and searchlight at 7":false;});
 step("floodlight-whisper",function(){
  var close=DF95B.floodReadout("flood",6);
  var good=DF95B.floodReadout("flood",15);
  var far=DF95B.floodReadout("flood",28);
  var wall=DF95B.floodReadout("wall",15);
  return close.band==="close"&&good.band==="good"&&
   far.band==="far"&&wall===null?
   close.text+" | "+far.text+
   "; silent for other builds":false;});
 step("export-chain-r95",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R95 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r95proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 95 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 95\n"+JSON.stringify(DF95.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF95={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,morning:a.morning,
   morningVisible:a.morningVisible,
   morningShown:a.morningShown,
   bloodSaves:a.bloodSaves,
   quotaWarns:a.quotaWarns,
   lastQuotaText:a.lastQuotaText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,planksOn:b.planksOn,
   yardCulled:b.yardCulled,land:b.land,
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
/* Round 96: eighth-morning plate, survivor checkpoint
   autosave, laptop tab-return guard. DF96A. */
(function(){
"use strict";
var S={ready:false,errors:0,morning:true,
 survivor:true,returnGuard:true,sounds:true,
 beacon:true,sand:true,kitOn:true,
 survivorSaves:0,morningShown:0,returnSaves:0,
 morningSince:0,wasMorning:false,morningVisible:false,
 morningCounted:false,survivorDone:false,pendingAt:0,
 hiddenAt:0,returnPendingAt:0,lastReturnText:"",
 lastMorningText:""};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r96")||"null");
 if(p){["morning","survivor","returnGuard","sounds",
  "beacon","sand","kitOn"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["survivorSaves","morningShown","returnSaves"].forEach(
   function(k){if(typeof p[k]==="number")S[k]=p[k]});}}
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
 "deadfrequency.r96",JSON.stringify({
  morning:S.morning,survivor:S.survivor,
  returnGuard:S.returnGuard,sounds:S.sounds,
  beacon:S.beacon,sand:S.sand,
  kitOn:S.kitOn,survivorSaves:S.survivorSaves,
  morningShown:S.morningShown,
  returnSaves:S.returnSaves}))}catch(e){}}
function refreshSections(){try{if(window.DF96&&
 DF96.refreshSections)DF96.refreshSections()}catch(e){}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 return r?Math.max(0,Number(r[k])||0):0;}
/* ===== eighth morning: you outlived the Blood Moon ===== */
function morningDecision(day,phase,elapsed,meds,ammo,
 built,playing,busy){
 if(!playing)return {show:false,reason:"not in a run"};
 if(day!==8)return {show:false,reason:"eighth morning only"};
 if(phase!=="day")
  return {show:false,reason:"morning only"};
 if(busy)return {show:false,reason:"sheet or modal open"};
 if(elapsed>100)
  return {show:false,reason:"morning window closed"};
 meds=Math.max(0,Number(meds)||0);
 ammo=Math.max(0,Number(ammo)||0);
 built=Math.max(0,Number(built)||0);
 var title,text;
 if(meds<3){
  title="Wounds first · meds before anything else";
  text="You held the core and she is gone, for now. "+
   "Patch up, restock the medbay, and let the walls "+
   "wait until your hands stop shaking.";}
 else if(ammo<60){
  title="Magazines empty · refill before the next week";
  text="Last night spent the crate. Today is for "+
   "brass: scavenge ammo, reload every turret, and "+
   "count what is left twice.";}
 else if(built<22){
  title="Line breached · rebuild the gaps she found";
  text="She showed you exactly where the fence is "+
   "thin. Walk the perimeter, mend the bends, and "+
   "spike the lanes she used.";}
 else{
  title="Still standing · make week two unfair";
  text="Stores, walls and nerve all held. Spend the "+
   "quiet upgrading: second line, brighter corners, "+
   "and a truck ready to run.";}
 return {show:true,title:title,text:text};}
function morningEl(){
 var el=document.getElementById("r96morning");
 if(!el){el=document.createElement("div");
  el.id="r96morning";el.setAttribute("aria-hidden","true");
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
 var inMorning=playing&&G.day===8&&G.phase==="day";
 if(inMorning&&!S.wasMorning){
  S.morningSince=Date.now();S.morningCounted=false;}
 S.wasMorning=inMorning;
 if(!playing){el.style.opacity="0";
  S.morningVisible=false;return;}
 var elapsed=S.morningSince?
  (Date.now()-S.morningSince)/1000:999;
 var d=morningDecision(G.day,G.phase,elapsed,
  resNow("meds"),resNow("ammo"),G.builtCount||0,true,
  !!(G.sheetOpen||G.modalOpen));
 if(!S.morning||!d.show){el.style.opacity="0";
  S.morningVisible=false;return;}
 var html="<b style='color:#b7cfa4;"+
  "letter-spacing:.14em;text-transform:uppercase;"+
  "font-family:'Barlow Condensed',sans-serif;"+
  "font-size:13px'>Eighth morning · "+
  esc(d.title)+"</b><br>"+esc(d.text);
 if(el.innerHTML!==html)el.innerHTML=html;
 if(!S.morningCounted){
  S.morningCounted=true;S.morningShown++;
  S.lastMorningText=d.title;storePrefs();
  playSample("wind",.06);}
 el.style.opacity=".94";S.morningVisible=true;}
/* ===== survivor checkpoint: the morning after, saved ===== */
function survivorDecision(day,phase,already,playing,
 suspended,busy){
 day=Math.max(0,Number(day)||0);
 if(!playing)return {save:false,reason:"not in a run"};
 if(day!==8)
  return {save:false,reason:"eighth morning only"};
 if(phase!=="day")
  return {save:false,reason:"checkpoint at first light"};
 if(already)return {save:false,
  reason:"survivor checkpoint already saved"};
 if(suspended)return {save:false,postpone:true,
  reason:"checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"checkpoint postponed, sheet or modal open"};
 return {save:true,reason:"survived the Blood Moon, "+
  "checkpoint at first light"};}
function suspendedNow(){
 try{return !!(window.DF42&&
  DF42.state().suspended)}catch(e){return false}}
function survivorTick(){
 if(!(window.G&&G.playing))return;
 var busy=!!(G.sheetOpen||G.modalOpen);
 var suspended=suspendedNow();
 var now=Date.now();
 var d=survivorDecision(G.day,G.phase,S.survivorDone,
  true,suspended,busy);
 if(!S.survivor){S.pendingAt=0;return;}
 if(d.save&&!S.pendingAt)S.pendingAt=now+2500;
 if(S.pendingAt&&now>=S.pendingAt){
  var d2=survivorDecision(G.day,G.phase,S.survivorDone,
   true,suspended,busy);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("survivor")!==false)}catch(e){}
   if(ok){S.survivorSaves++;S.survivorDone=true;
    S.pendingAt=0;playSample("static",.12);
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+3000;
  else S.pendingAt=0;}}
/* ===== laptop tab-return guard: checkpoint on comeback ===== */
function returnDecision(hiddenSec,playing,suspended,
 busy,enabled){
 hiddenSec=Math.max(0,Number(hiddenSec)||0);
 if(!enabled)return {save:false,reason:"guard off"};
 if(!playing)return {save:false,reason:"not in a run"};
 if(hiddenSec<45)return {save:false,
  reason:"only away "+Math.round(hiddenSec)+
  "s, no checkpoint needed"};
 if(suspended)return {save:false,postpone:true,
  reason:"return checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"return checkpoint postponed, sheet or modal open"};
 var mins=Math.max(1,Math.round(hiddenSec/60));
 return {save:true,mins:mins,
  reason:"back after about "+mins+
  (mins===1?" minute":" minutes")+
  " away, checkpoint saved"};}
function returnTick(){
 if(!S.returnPendingAt)return;
 var now=Date.now();
 if(now<S.returnPendingAt)return;
 var busy=!!(window.G&&(G.sheetOpen||G.modalOpen));
 var d=returnDecision(S._hiddenSec||0,
  !!(window.G&&G.playing),suspendedNow(),busy,
  S.returnGuard);
 if(d.save){var ok=false;
  try{ok=!!(window.DF42&&
   DF42.autosave("tab-return")!==false)}catch(e){}
  if(ok){S.returnSaves++;S.returnPendingAt=0;
   S.lastReturnText=d.reason;playSample("static",.12);
   storePrefs();refreshSections();
   if(window.toast)toast(
    "<b>Welcome back.</b><br>"+esc(d.reason)+".",5200);}
  else S.returnPendingAt=now+8000;}
 else if(d.postpone)S.returnPendingAt=now+3000;
 else S.returnPendingAt=0;}
document.addEventListener("visibilitychange",function(){
 if(document.hidden){S.hiddenAt=Date.now();return;}
 if(!S.hiddenAt)return;
 var hiddenSec=(Date.now()-S.hiddenAt)/1000;
 S.hiddenAt=0;S._hiddenSec=hiddenSec;
 var d=returnDecision(hiddenSec,
  !!(window.G&&G.playing),suspendedNow(),
  !!(window.G&&(G.sheetOpen||G.modalOpen)),
  S.returnGuard);
 if(d.save||d.postpone)
  S.returnPendingAt=Date.now()+1200;});
function copyReport(){
 var a=window.DF96A?DF96A.state():{};
 var b=window.DF96B?DF96B.state():{};
 var text="Dead Frequency round 96 report\n"+
  "Eighth-morning plate "+
  (a.morning?"on":"off")+", shown "+
  (a.morningShown||0)+" eighth mornings"+
  (a.lastMorningText?" ("+a.lastMorningText+")":"")+
  "\nSurvivor checkpoints saved: "+
  (a.survivorSaves||0)+" (once, first light of day 8)"+
  "\nLaptop tab-return guard "+
  (a.returnGuard?"on":"off")+", "+(a.returnSaves||0)+
  " return checkpoints"+
  (a.lastReturnText?" ("+a.lastReturnText+")":"")+
  "\nDistillery yard chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.drumsOn||0)+
  "/12 fuel-drum stacks (stored fuel)"+
  "\nAirfield parts: "+(b.landParts||0)+
  "\nTruck kit parts: "+(b.kitParts||0)+
  ", cargo cage at chapter 6, light bar and "+
  "antennas at 7"+
  "\nSandbag whisper while placing sandbags"+
  "\nDeploy bundle prepared for GitHub Pages.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 96 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}
function tick(){morningTick();survivorTick();returnTick();}
window.DF96A={morningDecision:morningDecision,
 survivorDecision:survivorDecision,
 returnDecision:returnDecision,
 copyReport:copyReport,tick:tick,
 setPrefs:function(p){if(!p)return;
  ["morning","survivor","returnGuard","sounds",
   "beacon","sand","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["survivorSaves","morningShown","returnSaves"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(!S.morning){var el=document.getElementById(
   "r96morning");if(el)el.style.opacity="0";}
  storePrefs();},
 state:function(){return {morning:S.morning,
  survivor:S.survivor,returnGuard:S.returnGuard,
  sounds:S.sounds,beacon:S.beacon,
  sand:S.sand,kitOn:S.kitOn,
  morningVisible:S.morningVisible,
  morningShown:S.morningShown,
  lastMorningText:S.lastMorningText||null,
  survivorSaves:S.survivorSaves,
  survivorPending:!!S.pendingAt,
  returnSaves:S.returnSaves,
  returnPending:!!S.returnPendingAt,
  lastReturnText:S.lastReturnText||null,
  errors:S.errors};}};
})();
