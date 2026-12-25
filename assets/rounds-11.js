/* Dead Frequency round layers chunk 11/15 (extracted R109, deferred; order preserved). */
/* Round 86 wiring: panel section, R86 save trailer, proof. */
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
function aState(){try{return window.DF86A?DF86A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF86B?DF86B.state():{}}
 catch(e){return {}}}
var EXPECTED=["~R40~","~R42~","~R45~","~R48~","~R50~",
 "~R51~","~R52~","~R53~","~R54~","~R55~","~R56~",
 "~R57~","~R58~","~R59~","~R60~","~R61~","~R62~",
 "~R63~","~R64~","~R65~","~R66~","~R67~","~R68~",
 "~R69~","~R70~","~R71~","~R72~","~R73~","~R74~",
 "~R75~","~R76~","~R77~","~R78~","~R79~","~R80~",
 "~R81~","~R82~","~R83~","~R84~","~R85~","~R86~"];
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
 var finalOk=false,tail=code.split("~R86~");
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
 return "<div id='"+idPrefix+"86' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>READINESS · GLASSHOUSE "+
  "· WIND TURBINES · ROUND 86</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "First-night readiness whisper "+
  (a.readiness?"ON":"OFF")+
  " · shown "+(a.readinessShown||0)+" dusks"+
  (a.lastReadinessText?" · "+esc(a.lastReadinessText):"")+
  (a.readinessVisible?", showing now":"")+"<br>"+
  "Loot milestone checkpoint "+
  (a.lootSave?"ON":"OFF")+" · "+
  (a.lootSaves||0)+" saved, "+
  (a.sinceLoot||0)+"/10 containers since the last"+
  (a.lootPending?", one pending":"")+"<br>"+
  "Laptop memory watch "+(a.memory?"ON":"OFF")+
  " · "+(a.memoryWarns||0)+" warnings"+
  (a.lastMemoryText?"<br>"+esc(a.lastMemoryText):"")+
  "<br>Glasshouse chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.rowsOn||0)+
  "/12 crop rows up (food)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Wind turbines east horizon · "+
  (b.turbineParts||0)+" parts, slow rotors, mast light "+
  (a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, rear spare carrier at chapter 4, camp "+
  "lights at 7, now chapter "+
  Math.max(1,b.kitChapter||1)+"<br>"+
  "Storage whisper "+(a.storage?"ON":"OFF")+
  " while placing storage<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r86='readiness'>Readiness whisper "+
  (a.readiness?"off":"on")+"</button>"+
  "<button data-r86='lootSave'>Loot checkpoint "+
  (a.lootSave?"off":"on")+"</button>"+
  "<button data-r86='memory'>Memory watch "+
  (a.memory?"off":"on")+"</button>"+
  "<button data-r86='memcheck'>Check memory</button>"+
  "<button data-r86='sounds'>Glasshouse sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r86='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r86='storage'>Storage whisper "+
  (a.storage?"off":"on")+"</button>"+
  "<button data-r86='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r86='copyreport'>Copy round 86 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r86]").forEach(
  function(btn){var act=btn.getAttribute("data-r86");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="memcheck"){
     if(window.DF86A)DF86A.memoryCheck(true);
     refreshSections();return;}
    if(act==="copyreport"){
     if(window.DF86A)DF86A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF86A)DF86A.setPrefs(next);
    if(window.DF86B)DF86B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"86"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"86");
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
 return {v:1,readiness:!!a.readiness,
  lootSave:!!a.lootSave,memory:!!a.memory,
  sounds:!!a.sounds,beacon:!!a.beacon,
  storage:!!a.storage,kitOn:!!a.kitOn,
  lootSaves:a.lootSaves||0,
  memoryWarns:a.memoryWarns||0,
  readinessShown:a.readinessShown||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF86A)DF86A.setPrefs(data);
 if(window.DF86B)DF86B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF85&&DF85.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R86~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R86~");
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
     "the Round 86 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF85&&
      DF85.state().ready&&window.DF86A&&window.DF86B&&
      DF86B.state().ready))return;
 S.ready=true;
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF86A)DF86A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest86/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("readiness-whisper",function(){
  var ready=DF86A.readinessDecision(1,"dusk",6,1,40,.9,
   true,false);
  var thin=DF86A.readinessDecision(1,"dusk",6,0,5,.9,
   true,false);
  var bare=DF86A.readinessDecision(2,"dusk",0,0,0,.3,
   true,false);
  var day=DF86A.readinessDecision(1,"day",0,0,0,.3,
   true,false);
  var late=DF86A.readinessDecision(5,"dusk",0,0,0,.3,
   true,false);
  return ready.show&&ready.band==="ready"&&
   ready.score===4&&thin.band==="thin"&&
   bare.band==="exposed"&&!day.show&&!late.show?
   "dusk days 1-2 only, scores walls, turret, ammo "+
   "and core, names what is missing":false;});
 step("loot-checkpoint",function(){
  var few=DF86A.lootDecision(19,10,true,false,false);
  var due=DF86A.lootDecision(20,10,true,false,false);
  var busy=DF86A.lootDecision(25,10,true,false,true);
  var susp=DF86A.lootDecision(25,10,true,true,false);
  return !few.save&&due.save&&!busy.save&&
   busy.postpone&&!susp.save&&susp.postpone?
   "every ten containers saves, busy and suspended "+
   "postpone instead of dropping it":false;});
 step("laptop-memory-watch",function(){
  var steady=DF86A.memoryDecision(400,2000);
  var watch=DF86A.memoryDecision(1600,2000);
  var crit=DF86A.memoryDecision(1850,2000);
  var none=DF86A.memoryDecision(0,0);
  return !steady.warn&&watch.warn&&
   watch.band==="watch"&&crit.band==="critical"&&
   !none.warn&&none.band==="unknown"?
   crit.text+" · warns past 75%, critical past 88%, "+
   "quiet when the browser hides it":false;});
 step("glasshouse",function(){
  var f1=DF86B.refreshYard(0,1);
  var f3=DF86B.refreshYard(30,3);
  var f5=DF86B.refreshYard(80,5);
  DF86B.refreshYard();
  var b=DF86B.state();
  return b.yard&&f5.parts>=110&&
   f1.rows===0&&f3.rows===9&&f5.rows===12&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   f5.parts+" parts at full growth, crop rows track "+
   "food 0/9/12, chapters 2-5 add stages":false;});
 step("wind-turbines",function(){
  var b=DF86B.state();
  return b.turbines&&b.turbineParts>=60?
   b.turbineParts+" parts east horizon, three slow "+
   "rotors, substation, transformers, mast light":
   false;});
 step("truck-kit",function(){
  var t1=DF86B.refreshKit(1);
  var t4=DF86B.refreshKit(4);
  var t7=DF86B.refreshKit(7);
  DF86B.refreshKit();
  var b=DF86B.state();
  return b.kit&&b.kitParts>=26&&
   !t1.carrier&&t4.carrier&&!t4.lights&&t7.lights&&
   t7.parts>t4.parts&&t4.parts>t1.parts?
   b.kitParts+" parts on the truck; rear spare "+
   "carrier at chapter 4, camp lights at 7":false;});
 step("storage-whisper",function(){
  var close=DF86B.storageReadout("storage",5);
  var good=DF86B.storageReadout("storage",16);
  var far=DF86B.storageReadout("storage",34);
  var wall=DF86B.storageReadout("wall",16);
  return close.band==="close"&&good.band==="good"&&
   far.band==="far"&&wall===null?
   good.text+" | "+far.text+
   "; silent for other builds":false;});
 step("export-chain-r86",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R86 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r86proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 86 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 86\n"+JSON.stringify(DF86.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF86={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,readiness:a.readiness,
   readinessVisible:a.readinessVisible,
   readinessShown:a.readinessShown,
   lootSaves:a.lootSaves,
   memoryWarns:a.memoryWarns,
   lastMemoryText:a.lastMemoryText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,rowsOn:b.rowsOn,
   yardCulled:b.yardCulled,turbines:b.turbines,
   turbineParts:b.turbineParts,
   turbinesCulled:b.turbinesCulled,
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
/* Round 87: Day 1 bearings plate, build milestone
   autosave, laptop pixel-budget check. DF87A. */
(function(){
"use strict";
var S={ready:false,errors:0,bearings:true,
 buildSave:true,pixel:true,sounds:true,
 beacon:true,generator:true,kitOn:true,
 buildSaves:0,bearingsShown:0,pixelChecks:0,
 enteredAt:0,wasPlaying:false,bearingsVisible:false,
 bearingsCounted:false,lastSavedBuilt:-1,
 pendingAt:0,lastPixelAt:Date.now(),lastPixelWarnAt:0,
 lastPixelText:"",lastBearingsText:""};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r87")||"null");
 if(p){["bearings","buildSave","pixel","sounds",
  "beacon","generator","kitOn"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["buildSaves","bearingsShown","pixelChecks"].forEach(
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
 "deadfrequency.r87",JSON.stringify({
  bearings:S.bearings,buildSave:S.buildSave,
  pixel:S.pixel,sounds:S.sounds,
  beacon:S.beacon,generator:S.generator,
  kitOn:S.kitOn,buildSaves:S.buildSaves,
  bearingsShown:S.bearingsShown,
  pixelChecks:S.pixelChecks}))}catch(e){}}
function refreshSections(){try{if(window.DF87&&
 DF87.refreshSections)DF87.refreshSections()}catch(e){}}
function cardinal(deg){
 var dirs=["N","NE","E","SE","S","SW","W","NW"];
 deg=((Number(deg)||0)%360+360)%360;
 return dirs[Math.round(deg/45)%8];}
/* ===== first bearings: one quiet plate, then it leaves ===== */
function bearingsDecision(day,phase,elapsed,loot,built,
 dist,bearing,playing,busy){
 if(!playing)return {show:false,reason:"not in a run"};
 if(day!==1)return {show:false,reason:"past Day 1"};
 if(phase!=="day")
  return {show:false,reason:"daylight only"};
 if(busy)return {show:false,reason:"sheet or modal open"};
 if(elapsed>180)
  return {show:false,reason:"opening window closed"};
 if(loot>=3&&built>=2)
  return {show:false,reason:"opening jobs done"};
 if(dist>55)
  return {show:false,reason:"too far from the house"};
 var dir=cardinal(bearing);
 var title=loot<3?
  "Crates "+Math.max(0,loot)+"/3 · core "+
   Math.round(dist)+"m "+dir:
  "Return · core "+Math.round(dist)+"m "+dir;
 var text=loot<3?
  "Search the yard first. Cursor aims, W walks "+
   "toward it, E opens what glows.":
  "Back inside the radio house line. Then build "+
   "before the light turns.";
 return {show:true,title:title,text:text,dir:dir,
  dist:Math.round(dist)};}
function bearingsEl(){
 var el=document.getElementById("r87bearings");
 if(!el){el=document.createElement("div");
  el.id="r87bearings";el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:14px;"+
   "bottom:252px;z-index:6;pointer-events:none;"+
   "opacity:0;transition:opacity .35s;"+
   "max-width:min(304px,74vw);"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(212,185,106,.42);"+
   "border-left:3px solid #d4b96a;border-radius:2px;"+
   "padding:9px 13px;color:#e2dfd3;"+
   "font:500 13.5px 'IBM Plex Sans',sans-serif;"+
   "line-height:1.45";
  document.body.appendChild(el);}
 return el;}
function bearingsTick(){
 var el=bearingsEl();
 var playing=!!(window.G&&G.playing&&!G.menuOrbit);
 if(playing&&!S.wasPlaying){
  S.enteredAt=Date.now();S.bearingsCounted=false;}
 S.wasPlaying=playing;
 if(!playing||!window.PL){el.style.opacity="0";
  S.bearingsVisible=false;return;}
 var dx=4-PL.x,dz=-3-PL.z;
 var dist=Math.hypot(dx,dz);
 var bearing=Math.atan2(dx,-dz)*180/Math.PI;
 var elapsed=S.enteredAt?
  (Date.now()-S.enteredAt)/1000:999;
 var d=bearingsDecision(G.day,G.phase,elapsed,
  G.lootCount||0,G.builtCount||0,dist,bearing,true,
  !!(G.sheetOpen||G.modalOpen));
 if(!S.bearings||!d.show){el.style.opacity="0";
  S.bearingsVisible=false;return;}
 var html="<b style='color:#d4b96a;"+
  "letter-spacing:.14em;text-transform:uppercase;"+
  "font-family:'Barlow Condensed',sans-serif;"+
  "font-size:13px'>First bearings · "+
  esc(d.title)+"</b><br>"+esc(d.text);
 if(el.innerHTML!==html)el.innerHTML=html;
 if(!S.bearingsCounted){
  S.bearingsCounted=true;S.bearingsShown++;
  S.lastBearingsText=d.title;storePrefs();
  playSample("static",.12);}
 el.style.opacity=".94";S.bearingsVisible=true;}
/* ===== build milestone checkpoint: every five builds ===== */
function buildDecision(built,lastSaved,playing,
 suspended,busy){
 built=Math.max(0,Number(built)||0);
 lastSaved=Math.max(0,Number(lastSaved)||0);
 if(!playing)return {save:false,reason:"not in a run",
  since:built-lastSaved};
 if(built-lastSaved<5)
  return {save:false,reason:"milestone not reached",
   since:built-lastSaved};
 if(suspended)return {save:false,postpone:true,
  reason:"build checkpoint postponed, autosave suspended",
  since:built-lastSaved};
 if(busy)return {save:false,postpone:true,
  reason:"build checkpoint postponed, sheet or modal open",
  since:built-lastSaved};
 return {save:true,reason:"five more builds standing",
  since:built-lastSaved};}
function buildTick(){
 if(!(window.G&&G.playing))return;
 var built=G.builtCount||0;
 if(S.lastSavedBuilt<0){S.lastSavedBuilt=built;return;}
 if(built<S.lastSavedBuilt)S.lastSavedBuilt=built;
 var busy=!!(G.sheetOpen||G.modalOpen);
 var suspended=false;
 try{suspended=!!(window.DF42&&
  DF42.state().suspended)}catch(e){}
 var now=Date.now();
 var d=buildDecision(built,S.lastSavedBuilt,true,
  suspended,busy);
 if(!S.buildSave){S.pendingAt=0;
  if(d.save)S.lastSavedBuilt=built;return;}
 if(d.save&&!S.pendingAt)S.pendingAt=now+1200;
 if(S.pendingAt&&now>=S.pendingAt){
  var d2=buildDecision(built,S.lastSavedBuilt,true,
   suspended,busy);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("build-milestone")!==false)}catch(e){}
   if(ok){S.buildSaves++;S.lastSavedBuilt=built;
    S.pendingAt=0;playSample("clink2",.2);
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+3000;
  else S.pendingAt=0;}}
/* ===== laptop pixel budget: pixels first, advice second ===== */
function pixelDecision(width,height,fps,quality){
 width=Math.max(0,Number(width)||0);
 height=Math.max(0,Number(height)||0);
 fps=Math.max(0,Number(fps)||0);
 if(!width||!height)
  return {warn:false,band:"unknown",mp:0,
   text:"pixel budget unavailable on this browser"};
 var mp=width*height/1000000;
 var band=mp>=4.5||(mp>=3.2&&fps>0&&fps<45)?
  "heavy":mp>=3.2||(fps>0&&fps<40)?"watch":"steady";
 var advice=band==="heavy"?
  "Try 85% render scale or the Balanced preset.":
  band==="watch"?
  "Workable. Watch the frame rate at dusk.":
  "This laptop has headroom.";
 return {warn:band==="heavy",band:band,
  mp:Math.round(mp*10)/10,
  text:"pixels · "+Math.round(width)+" x "+
   Math.round(height)+" ("+(Math.round(mp*10)/10)+
   " MP)"+(fps?", "+Math.round(fps)+" fps":"")+
   ", quality "+(quality||"unknown")+". "+advice};}
function pixelCheck(force){
 var canvas=document.getElementById("game");
 var width=canvas?canvas.width:
  window.innerWidth*(window.devicePixelRatio||1);
 var height=canvas?canvas.height:
  window.innerHeight*(window.devicePixelRatio||1);
 var fps=0;
 try{if(window.engine&&engine.getFps)
  fps=engine.getFps()}catch(e){}
 var d=pixelDecision(width,height,fps,
  window.G?G.quality:null);
 S.lastPixelText=d.text;S.lastPixelAt=Date.now();
 if(force||d.warn){
  S.pixelChecks++;storePrefs();}
 if(S.pixel&&d.warn&&window.G&&G.playing&&
    (force||Date.now()-S.lastPixelWarnAt>600000)){
  S.lastPixelWarnAt=Date.now();
  var saved=false;
  try{saved=!!(window.DF42&&
   DF42.autosave("pixel-budget")!==false)}catch(e){}
  playSample("ui-switch7",.28);
  if(window.toast)toast(
   "<b>Laptop pixel budget heavy.</b><br>"+
   esc(d.text)+" "+
   (saved?"Autosaved just now.":""),7200);
  refreshSections();}
 else if(force&&window.toast)toast(
  "<b>Pixel budget checked.</b><br>"+esc(d.text),
  5600);
 return d;}
function copyReport(){
 var a=window.DF87A?DF87A.state():{};
 var b=window.DF87B?DF87B.state():{};
 var text="Dead Frequency round 87 report\n"+
  "Day 1 bearings plate "+
  (a.bearings?"on":"off")+", shown "+
  (a.bearingsShown||0)+" openings"+
  (a.lastBearingsText?" ("+a.lastBearingsText+")":"")+
  "\nBuild milestone checkpoints saved: "+
  (a.buildSaves||0)+"\n"+
  "Laptop pixel-budget check "+
  (a.pixel?"on":"off")+", "+(a.pixelChecks||0)+
  " checks"+(a.lastPixelText?
  " ("+a.lastPixelText+")":"")+
  "\nSignal yard chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.coilsOn||0)+
  "/12 tuning coils up (components)\n"+
  "Solar farm parts: "+(b.solarParts||0)+"\n"+
  "Truck kit parts: "+(b.kitParts||0)+
  ", side steps at chapter 2, light mast at 6\n"+
  "Generator whisper while placing a generator\n"+
  "Local, unpushed. No push.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 87 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}
function tick(){bearingsTick();buildTick();
 if(S.pixel&&window.G&&G.playing&&
    Date.now()-S.lastPixelAt>300000&&
    !G.sheetOpen&&!G.modalOpen){
  var d=pixelCheck(false);
  if(!d.warn)S.lastPixelAt=Date.now()-240000;}}
window.DF87A={bearingsDecision:bearingsDecision,
 buildDecision:buildDecision,
 pixelDecision:pixelDecision,pixelCheck:pixelCheck,
 copyReport:copyReport,tick:tick,
 setPrefs:function(p){if(!p)return;
  ["bearings","buildSave","pixel","sounds",
   "beacon","generator","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["buildSaves","bearingsShown","pixelChecks"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(!S.bearings){var el=document.getElementById(
   "r87bearings");if(el)el.style.opacity="0";}
  storePrefs();},
 state:function(){return {bearings:S.bearings,
  buildSave:S.buildSave,pixel:S.pixel,
  sounds:S.sounds,beacon:S.beacon,
  generator:S.generator,kitOn:S.kitOn,
  bearingsVisible:S.bearingsVisible,
  bearingsShown:S.bearingsShown,
  lastBearingsText:S.lastBearingsText||null,
  buildSaves:S.buildSaves,
  buildPending:!!S.pendingAt,
  sinceBuild:S.lastSavedBuilt<0?0:
   Math.max(0,(window.G?G.builtCount||0:0)-
    S.lastSavedBuilt),
  pixelChecks:S.pixelChecks,
  lastPixelText:S.lastPixelText||null,
  errors:S.errors};}};
})();
;
/* Round 87 continued: signal yard, solar farm,
   truck step/light-mast kit, generator whisper. DF87B. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 generator:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,coils:[],coilsOn:-1,
 signMat:null,gaugeMat:null,beaconMat:null,
 yardCulled:false,solar:null,solarParts:0,panels:[],
 solarCulled:false,lampMat:null,kit:null,kitParts:0,
 kitStages:{},kitChapter:-1,kitLampMat:null,
 lastGeneratorHTML:"",lastSoundAt:0,lastSolarAt:0,
 frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r87")||"null");
 if(p)["sounds","beacon","generator","kitOn"]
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
 var b=BABYLON.MeshBuilder.CreateBox("r87bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r87cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;}
function tor(parent,x,y,z,d,thick,m){
 var t=BABYLON.MeshBuilder.CreateTorus("r87tor",
  {diameter:d,thickness:thick,tessellation:24},scene);
 t.position.set(x,y,z);t.material=m;
 if(parent)t.parent=parent;t.isPickable=false;return t;}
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
    if(m.metadata!=="r87moving")
     m.freezeWorldMatrix();}
  }catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){return m.isEnabled()}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
function coil(parent,x,z,copper,iron,cream,seed){
 var n=stageNode(parent,"r87coil");
 n.position.set(x,0,z);
 bx(n,0,.18,0,1.15,.36,.9,iron);
 segment(n,[-.42,.3,-.3],[-.42,1.45,-.3],.06,iron);
 segment(n,[.42,.3,-.3],[.42,1.45,-.3],.06,iron);
 segment(n,[-.42,1.45,-.3],[.42,1.45,-.3],.06,iron);
 for(var i=0;i<3;i++)
  tor(n,0,.72+i*.3,0,.62-i*.07,.055,
   i%2?cream:copper);
 var core=cy(n,0,.95,0,.18,1.05,iron,10);
 core.rotation.x=Math.PI/2;
 bx(n,0,1.62,.08,.5,.16,.08,seed%2?copper:cream);
 return n;}
function coilsFor(comp){var n=Number(comp)||0;
 return n>=30?12:n>=25?11:n>=20?10:n>=16?9:
  n>=12?8:n>=9?7:n>=7?6:n>=5?5:n>=3?4:
  n>=2?3:n>=1?2:n>0?1:0;}
function mast(parent,x,z,h,iron,steel,amber){
 var n=stageNode(parent,"r87mast");
 n.position.set(x,0,z);
 cy(n,0,.45,0,1.5,.9,iron,12);
 cy(n,0,h/2,0,.22,h,steel,10,.12);
 [.48,.68,.86].forEach(function(f,i){
  var y=h*f,w=2.6-i*.55;
  segment(n,[-w/2,y,0],[w/2,y,0],.06,iron);
  [-w/2,0,w/2].forEach(function(px){
   bx(n,px,y+.28,0,.09,.56,.09,amber);});});
 bx(n,0,h+.25,0,.34,.5,.34,amber);
 [[-2.4,-2.4],[2.4,-2.4],[-2.4,2.4],[2.4,2.4]]
  .forEach(function(p){
   segment(n,[0,h*.78,0],[p[0],.25,p[1]],.025,iron);
   bx(n,p[0],.22,p[1],.55,.44,.55,iron);});
 return n;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r87yard",scene);
 var wood=mat("r87y_wood","#7a5c3a"),
  darkWood=mat("r87y_dwood","#54402a"),
  steel=mat("r87y_steel","#6a7370"),
  iron=mat("r87y_iron","#2e3436"),
  olive=mat("r87y_olive","#596348"),
  cream=mat("r87y_cream","#ddd6c2"),
  amber=mat("r87y_amber","#d58b45"),
  copper=mat("r87y_copper","#a86a42"),
  slate=mat("r87y_slate","#3d5a63"),
  rust=mat("r87y_rust","#9a4a32"),
  canvas=mat("r87y_canvas","#8a7f63");
 bx(g,0,.07,0,17,.14,12,mat("r87y_gravel","#565a54"));
 bx(g,0,.16,0,13,.08,1.1,slate);
 bx(g,0,.16,0,1.1,.08,9,slate);
 mast(g,-5.6,-3.2,8.6,iron,steel,amber);
 mast(g,5.8,-3.6,10.4,iron,steel,amber);
 mast(g,.2,3.9,7.2,iron,steel,amber);
 segment(g,[-5.6,7.4,-3.2],[5.8,8.8,-3.6],.025,iron);
 segment(g,[5.8,8.8,-3.6],[.2,6.1,3.9],.025,iron);
 segment(g,[.2,6.1,3.9],[-5.6,7.4,-3.2],.025,iron);
 /* dish, receiver arm, cable spools */
 cy(g,-6.7,1.1,3.7,1.1,2.2,iron,12);
 var dish=tor(g,-6.7,3.15,3.7,3.4,.16,cream);
 dish.rotation.x=.72;
 var dishBack=cy(g,-6.7,3.05,3.55,2.7,.18,slate,20,.7);
 dishBack.rotation.x=.72;
 segment(g,[-6.7,2.2,3.7],[-6.7,3.55,4.45],.06,iron);
 bx(g,-6.7,3.62,4.5,.34,.34,.34,amber);
 for(var si=0;si<4;si++){
  var spool=tor(g,6.9,.72,-.8+si*1.35,1.25,.28,
   si%2?darkWood:wood);
  spool.rotation.y=Math.PI/2;
  var hub=cy(g,6.9,.72,-.8+si*1.35,.42,.72,iron,12);
  hub.rotation.z=Math.PI/2;}
 S.coils=[];
 for(var ci=0;ci<12;ci++){
  var col=ci%6,row=Math.floor(ci/6);
  S.coils.push(coil(g,-5+col*2,-.7+row*2.1,
   copper,iron,cream,ci));}
 bx(g,-7.2,.65,-4.5,1.7,1.3,2.2,wood,.12);
 for(var bi=0;bi<4;bi++)
  bx(g,-7.2,1.48,-5.15+bi*.45,.95,.24,.36,
   bi%2?canvas:amber,bi*.1);
 /* ch2: battery bank, cable runs, workbench */
 var st2=stageNode(g,"r87yard_ch2");
 for(var bb=0;bb<6;bb++){
  bx(st2,-6.2+bb*1.35,.62,5,1.12,1.24,.9,
   bb%2?slate:olive);
  bx(st2,-6.2+bb*1.35,1.34,5,.72,.18,.55,iron);
  bx(st2,-6.45+bb*1.35,1.52,5,.16,.18,.16,copper);
  bx(st2,-5.95+bb*1.35,1.52,5,.16,.18,.16,amber);}
 segment(st2,[-6.2,1.2,4.5],[-5.6,2.2,-3.2],.045,copper);
 segment(st2,[.6,1.2,4.5],[.2,2,3.9],.045,copper);
 segment(st2,[.6,1.2,4.5],[5.8,2.4,-3.6],.045,copper);
 bx(st2,4.8,.58,4.9,4.6,.18,1.25,wood);
 [-.9,4.8,6.9].forEach(function(x){
  bx(st2,x+1.9,.28,4.9,.16,.56,1.05,darkWood);});
 for(var vi=0;vi<5;vi++)
  bx(st2,3.1+vi*.85,.95,4.9,.58,.55,.78,
   vi%2?copper:cream,vi*.12);
 S.yardStages[2]=st2;
 /* ch3: lit frequency board, lanterns, signal gauge */
 var st3=stageNode(g,"r87yard_ch3");
 bx(st3,-7.6,2.5,1.8,.16,5,.16,darkWood);
 S.signMat=mat("r87y_sign","#e8d9b0","#000000");
 bx(st3,-7.6,4.55,1.8,.1,1.05,3.2,S.signMat);
 bx(st3,-7.52,4.55,1.8,.04,.55,2.2,iron);
 bx(st3,-7.6,5.16,1.8,.2,.12,3.4,iron);
 [[-7.6,-4.8],[7.6,4.8]].forEach(function(p){
  cy(st3,p[0],1.8,p[1],.15,3.6,iron,10);
  bx(st3,p[0],3.75,p[1],.36,.48,.36,S.signMat);
  bx(st3,p[0],4.06,p[1],.5,.12,.5,iron);});
 bx(st3,7.45,1.15,-4.7,.12,2.3,3.4,slate);
 S.gaugeMat=mat("r87y_gauge","#8da77c","#000000");
 for(var gj=0;gj<4;gj++)
  bx(st3,7.53,1.85-gj*.42,-4.7,.04,.2,2.7-gj*.3,
   S.gaugeMat);
 segment(st3,[-7.6,4.9,1.8],[7.6,4.1,4.8],.03,iron);
 for(var li=0;li<7;li++)
  bx(st3,-5.2+li*2.05,4.72-li*.11,2.25+li*.42,
   .18,.24,.18,S.signMat);
 S.yardStages[3]=st3;
 /* ch4: relay cabinet, spare antenna rack, second dish */
 var st4=stageNode(g,"r87yard_ch4");
 bx(st4,6.6,1.5,1.6,1.5,3,3.8,olive);
 [0.75,1.5,2.25].forEach(function(y){
  bx(st4,5.8,y,1.6,.12,.12,3.4,iron);});
 for(var rn=0;rn<6;rn++)
  bx(st4,5.78,.95+(rn%3)*.75,.35+
   Math.floor(rn/3)*2.4,.08,.42,.9,
   rn%2?amber:cream);
 bx(st4,-3.8,1.25,-5,5.4,2.5,.14,darkWood);
 for(var ai=0;ai<7;ai++){
  segment(st4,[-6+ai*.72,.35,-4.82],
   [-6+ai*.72,2.35,-4.82],.035,steel);
  bx(st4,-6+ai*.72,2.48,-4.82,.2,.22,.08,
   ai%2?copper:amber);}
 cy(st4,7,1, -4.9,.9,2,iron,12);
 var dish2=tor(st4,7,2.8,-4.9,2.5,.13,cream);
 dish2.rotation.x=-.62;dish2.rotation.y=.4;
 segment(st4,[7,1.9,-4.9],[6.55,3.15,-4.35],.05,iron);
 bx(st4,6.5,3.2,-4.3,.28,.28,.28,copper);
 S.yardStages[4]=st4;
 /* ch5: beacon mast, banner line, listening table */
 var st5=stageNode(g,"r87yard_ch5");
 bx(st5,7.6,3.1,-5.1,.14,6.2,.14,darkWood);
 S.beaconMat=mat("r87y_beacon","#d4b96a","#000000");
 bx(st5,7.6,6.55,-5.1,.55,.7,.55,S.beaconMat);
 bx(st5,7.6,7,-5.1,.72,.14,.72,iron);
 segment(st5,[-7.6,5,1.8],[7.6,6.2,-5.1],.03,iron);
 for(var fi=0;fi<7;fi++)
  bx(st5,-5+fi*2.05,5.25+fi*.16,.75-fi*1.02,
   .5,.66,.035,fi%2?olive:canvas,fi*.35);
 bx(st5,0,.55,-5.15,6.4,.18,1.3,wood);
 [-2.8,0,2.8].forEach(function(x){
  bx(st5,x,.28,-5.15,.16,.56,1.05,darkWood);});
 for(var hi=0;hi<6;hi++)
  bx(st5,-2.6+hi*1.05,.9,-5.15,.8,.5,.85,
   hi%2?slate:copper,hi*.14);
 S.yardStages[5]=st5;
 g.position.set(-74,0,18);g.rotation.y=.45;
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
function solarPanel(parent,x,z,frame,panel,trim){
 var n=stageNode(parent,"r87panel");
 n.position.set(x,0,z);
 segment(n,[-1.7,0,-1.1],[-1.7,1.25,0],.09,frame);
 segment(n,[1.7,0,-1.1],[1.7,1.25,0],.09,frame);
 segment(n,[-1.7,0,1.1],[-1.7,.55,0],.09,frame);
 segment(n,[1.7,0,1.1],[1.7,.55,0],.09,frame);
 var tilt=stageNode(n,"r87tilt");
 tilt.position.set(0,.95,0);
 var face=bx(tilt,0,0,0,4.4,.12,2.7,panel);
 face.metadata="r87moving";
 for(var i=0;i<4;i++){
  var rib=bx(tilt,-1.65+i*1.1,.09,0,.08,.06,2.55,trim);
  rib.metadata="r87moving";}
 var edge=bx(tilt,0,.02,-1.38,4.5,.16,.1,trim);
 edge.metadata="r87moving";
 S.panels.push(tilt);
 return n;}
function buildSolar(){
 if(S.solar||!window.scene)return;
 var g=new BABYLON.TransformNode("r87solar",scene);
 var concrete=mat("r87s_conc","#8b8d84"),
  darkConc=mat("r87s_dconc","#5c6058"),
  panel=mat("r87s_panel","#263d4d"),
  trim=mat("r87s_trim","#9aa39b"),
  iron=mat("r87s_iron","#2e3436"),
  slate=mat("r87s_slate","#3d5a63"),
  olive=mat("r87s_olive","#596348"),
  amber=mat("r87s_amber","#d58b45"),
  rust=mat("r87s_rust","#9a4a32"),
  rock=mat("r87s_rock","#4c4f4a");
 for(var ri=0;ri<12;ri++){
  var a=ri/12*Math.PI*2;
  bx(g,Math.cos(a)*34,.55,Math.sin(a)*24,
   4.6,1.5,3.1,rock,a,ri%3*.05);}
 bx(g,0,.32,0,68,.64,48,darkConc);
 bx(g,0,.68,0,62,.1,5,concrete);
 for(var row=0;row<4;row++)
  for(var col=0;col<6;col++)
   solarPanel(g,-26+col*10.4,-16+row*8.4,
    iron,panel,trim);
 /* inverter sheds, battery containers, mast, fence */
 [-18,0,18].forEach(function(x,i){
  bx(g,x,2,18,8,4,5,i%2?olive:slate);
  var roof=bx(g,x,4.18,18,8.6,.22,5.6,rust);
  roof.rotation.x=.06;
  for(var wi=0;wi<3;wi++)
   bx(g,x-2.4+wi*2.4,2.55,20.55,1.15,1.25,.1,
    wi%2?amber:trim);
  bx(g,x,1.05,20.58,2.2,1.7,.1,iron);});
 for(var ti=0;ti<4;ti++){
  bx(g,-24+ti*7,1.35,-22.5,5.6,2.7,3.2,
   ti%2?olive:slate);
  for(var fin=0;fin<5;fin++)
   bx(g,-26+ti*7+fin*1.05,1.35,-20.85,.32,2.15,.12,
    iron);}
 cy(g,29,7.5,18,.18,15,iron,8);
 segment(g,[29,13.6,18],[27,13.6,18],.06,iron);
 segment(g,[29,13.6,18],[31,13.6,18],.06,iron);
 S.lampMat=mat("r87s_lamp","#e8a08a","#000000");
 bx(g,29,15.35,18,.55,.55,.55,S.lampMat);
 for(var fi=0;fi<18;fi++){
  var fa=fi/18*Math.PI*2;
  bx(g,Math.cos(fa)*35,1,Math.sin(fa)*25,
   .14,2,.14,darkConc);}
 for(var ci=0;ci<6;ci++)
  bx(g,-29+ci*1.7,.55,12,1.4,1.1,1.1,
   ci%2?olive:rust,ci*.16);
 g.position.set(238,0,118);g.rotation.y=-.5;
 finish(g,true);S.solar=g;
 S.solarParts=g.getChildMeshes().length;}
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r87kit",scene);
 g.parent=truck;
 var steel=mat("r87t_steel","#454e4a"),
  iron=mat("r87t_iron","#2e3436"),
  olive=mat("r87t_olive","#596348"),
  amber=mat("r87t_amber","#d58b45"),
  cream=mat("r87t_cream","#ddd6c2"),
  slate=mat("r87t_slate","#3d5a63"),
  rust=mat("r87t_rust","#9a4a32"),
  wood=mat("r87t_wood","#7a5c3a");
 /* ch2: side steps, mirror guards, mud scrapers */
 var st2=stageNode(g,"r87kit_ch2");
 [-1,1].forEach(function(side){
  bx(st2,side*1.22,.52,.15,.34,.12,2.7,steel);
  for(var gi=0;gi<6;gi++)
   bx(st2,side*1.22,.61,-.95+gi*.44,.38,.05,.16,
    iron);
  [-.95,.15,1.15].forEach(function(z){
   segment(st2,[side*.92,.72,z],
    [side*1.22,.52,z],.045,iron);});
  segment(st2,[side*1.02,1.72,1.48],
   [side*1.34,1.92,1.62],.04,iron);
  bx(st2,side*1.38,1.94,1.64,.1,.52,.34,slate);
  bx(st2,side*1.44,1.94,1.64,.035,.4,.24,cream);
  bx(st2,side*1.18,.38,1.72,.3,.5,.08,rust,0,side*.18);
  bx(st2,side*1.18,.38,-1.55,.3,.5,.08,rust,0,-side*.18);});
 bx(st2,0,.42,2.62,1.7,.16,.14,iron);
 [-.55,0,.55].forEach(function(x,i){
  bx(st2,x,.58,2.7,.34,.2,.05,i%2?cream:amber);});
 S.kitStages[2]=st2;
 /* ch6: telescopic light mast, cable reel, junction box */
 var st6=stageNode(g,"r87kit_ch6");
 segment(st6,[-.98,.72,-2.28],[-.98,4.25,-2.48],
  .055,iron);
 segment(st6,[-.98,2.35,-2.38],[-.98,4.25,-2.48],
  .04,steel);
 segment(st6,[-1.48,4.28,-2.5],[-.48,4.28,-2.5],
  .045,iron);
 S.kitLampMat=mat("r87t_lamp","#f2d49a","#000000");
 [-1.32,-.98,-.64].forEach(function(x){
  bx(st6,x,4.12,-2.58,.28,.34,.16,S.kitLampMat);
  bx(st6,x,4.34,-2.52,.36,.08,.24,iron);});
 segment(st6,[-.98,3.5,-2.44],[-.55,1.05,-2.35],
  .025,iron);
 var reel=tor(st6,1.3,1.18,-1.72,.78,.18,rust);
 reel.rotation.y=Math.PI/2;
 var reelHub=cy(st6,1.3,1.18,-1.72,.3,.34,steel,12);
 reelHub.rotation.z=Math.PI/2;
 for(var ri=0;ri<4;ri++)
  bx(st6,1.43,1.18,-1.72,.05,.12,.62,amber,ri*.78);
 bx(st6,.72,1.05,-2.62,.72,.62,.14,slate);
 bx(st6,.72,1.05,-2.72,.42,.32,.05,S.kitLampMat);
 [-.55,0,.55].forEach(function(x,i){
  bx(st6,x,.72,-2.78,.4,.24,.05,
   i%2?cream:amber,0,i%2?.5:-.5);});
 bx(st6,0,.5,-2.72,1.35,.28,.08,wood);
 S.kitStages[6]=st6;
 finish(g,false);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,steps:false,mast:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[2])S.kitStages[2].setEnabled(chapter>=2);
 if(S.kitStages[6])S.kitStages[6].setEnabled(chapter>=6);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  steps:chapter>=2,mast:chapter>=6,
  chapter:chapter};}
function generatorReadout(type,dist){
 if(type!=="generator")return null;
 dist=Math.max(0,Number(dist)||0);
 var band=dist<9?"close":dist<=24?"good":"far";
 var text=band==="close"?
  "generator · "+Math.round(dist)+
   "m from the core, noise and fumes right where you sleep":
  band==="good"?
  "generator · "+Math.round(dist)+
   "m from the core, short cable run, clear of the fight":
  "generator · "+Math.round(dist)+
   "m from the core, long cable run and a dark walk to refuel";
 return {band:band,dist:Math.round(dist),text:text};}
function generatorEl(){
 var el=document.getElementById("r87generator");
 if(!el){el=document.createElement("div");
  el.id="r87generator";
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
function generatorTick(){
 var el=generatorEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.generator&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var dist=Math.hypot((ghost.x||0)-4,(ghost.z||0)+3);
 var r=generatorReadout(ghost.type,dist);
 if(!r){el.style.opacity="0";return}
 var colour=r.band==="good"?"#8da77c":
  r.band==="close"?"#d4b96a":"#bc5146";
 var html="<b style='color:"+colour+"'>Generator</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastGeneratorHTML){
  el.innerHTML=html;S.lastGeneratorHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x+74,PL.z-18);
  var cy2=dy>150;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.solar){var ds=Math.hypot(PL.x-238,PL.z-118);
  var cs=ds>380;if(cs!==S.solarCulled){
   S.solarCulled=cs;
   S.solar.setEnabled(!cs);}}}
function yardTick(now){
 var dark=isDark()&&!extrasOff();
 if(S.signMat)S.signMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.72,.58,.3):
  new BABYLON.Color3(0,0,0);
 if(S.gaugeMat)S.gaugeMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.4,.58,.32):
  new BABYLON.Color3(0,0,0);
 if(S.beaconMat)S.beaconMat.emissiveColor=
  dark&&S.beacon&&S.yardChapter>=5&&
  Math.floor(now/2000)%2===0?
  new BABYLON.Color3(.75,.58,.28):
  new BABYLON.Color3(0,0,0);
 if(S.lampMat)S.lampMat.emissiveColor=
  dark&&S.beacon&&Math.floor(now/2600)%2===0?
  new BABYLON.Color3(.9,.35,.25):
  new BABYLON.Color3(0,0,0);
 if(S.kitLampMat)S.kitLampMat.emissiveColor=
  dark&&S.beacon&&S.kitChapter>=6?
  new BABYLON.Color3(.85,.62,.3):
  new BABYLON.Color3(0,0,0);
 if(!S.solarCulled&&!extrasOff()&&S.frame%6===0){
  var tilt=.34+Math.sin(now/9000)*.045;
  S.panels.forEach(function(p){p.rotation.x=tilt});}}
function soundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)return;
 var now=Date.now();
 var d=Math.hypot(PL.x+74,PL.z-18);
 if(d<16&&now-S.lastSoundAt>26000){
  S.lastSoundAt=now;
  playSample("static",clamp(.3-d*.014,.05,.3));}
 var ds=Math.hypot(PL.x-238,PL.z-118);
 if(ds<80&&now-S.lastSolarAt>32000){
  S.lastSolarAt=now;
  playSample("wind",clamp(.26-ds*.0025,.05,.26));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)generatorTick();}
 catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF86&&
      DF86.state().ready))return;
 S.ready=true;
 buildYard();buildSolar();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.solar)buildSolar();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF87B={refreshYard:refreshYard,
 coilsFor:coilsFor,refreshKit:refreshKit,
 generatorReadout:generatorReadout,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","generator","kitOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();},
 state:function(){return {ready:S.ready,
  yard:!!S.yard,yardParts:S.yardParts,
  yardChapter:S.yardChapter,coilsOn:S.coilsOn,
  yardCulled:S.yardCulled,solar:!!S.solar,
  solarParts:S.solarParts,
  solarCulled:S.solarCulled,
  kit:!!S.kit,kitParts:S.kitParts,
  kitChapter:S.kitChapter,errors:S.errors};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 87 wiring: panel section, R87 save trailer, proof. */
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
function aState(){try{return window.DF87A?DF87A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF87B?DF87B.state():{}}
 catch(e){return {}}}
var EXPECTED=["~R40~","~R42~","~R45~","~R48~","~R50~",
 "~R51~","~R52~","~R53~","~R54~","~R55~","~R56~",
 "~R57~","~R58~","~R59~","~R60~","~R61~","~R62~",
 "~R63~","~R64~","~R65~","~R66~","~R67~","~R68~",
 "~R69~","~R70~","~R71~","~R72~","~R73~","~R74~",
 "~R75~","~R76~","~R77~","~R78~","~R79~","~R80~",
 "~R81~","~R82~","~R83~","~R84~","~R85~","~R86~",
 "~R87~"];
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
 var finalOk=false,tail=code.split("~R87~");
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
 return "<div id='"+idPrefix+"87' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>BEARINGS · SIGNAL YARD "+
  "· SOLAR FARM · ROUND 87</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Day 1 bearings plate "+
  (a.bearings?"ON":"OFF")+
  " · shown "+(a.bearingsShown||0)+" openings"+
  (a.lastBearingsText?" · "+esc(a.lastBearingsText):"")+
  (a.bearingsVisible?", showing now":"")+"<br>"+
  "Build milestone checkpoint "+
  (a.buildSave?"ON":"OFF")+" · "+
  (a.buildSaves||0)+" saved, "+
  (a.sinceBuild||0)+"/5 builds since the last"+
  (a.buildPending?", one pending":"")+"<br>"+
  "Laptop pixel-budget check "+(a.pixel?"ON":"OFF")+
  " · "+(a.pixelChecks||0)+" checks"+
  (a.lastPixelText?"<br>"+esc(a.lastPixelText):"")+
  "<br>Signal yard chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.coilsOn||0)+
  "/12 tuning coils up (components)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Solar farm south-east horizon · "+
  (b.solarParts||0)+" parts, tracking panels, mast light "+
  (a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, side steps at chapter 2, light mast at 6, "+
  "now chapter "+Math.max(1,b.kitChapter||1)+"<br>"+
  "Generator whisper "+(a.generator?"ON":"OFF")+
  " while placing a generator<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r87='bearings'>Bearings plate "+
  (a.bearings?"off":"on")+"</button>"+
  "<button data-r87='buildSave'>Build checkpoint "+
  (a.buildSave?"off":"on")+"</button>"+
  "<button data-r87='pixel'>Pixel check "+
  (a.pixel?"off":"on")+"</button>"+
  "<button data-r87='pixelcheck'>Check pixels</button>"+
  "<button data-r87='sounds'>Signal sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r87='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r87='generator'>Generator whisper "+
  (a.generator?"off":"on")+"</button>"+
  "<button data-r87='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r87='copyreport'>Copy round 87 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r87]").forEach(
  function(btn){var act=btn.getAttribute("data-r87");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="pixelcheck"){
     if(window.DF87A)DF87A.pixelCheck(true);
     refreshSections();return;}
    if(act==="copyreport"){
     if(window.DF87A)DF87A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF87A)DF87A.setPrefs(next);
    if(window.DF87B)DF87B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"87"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"87");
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
 return {v:1,bearings:!!a.bearings,
  buildSave:!!a.buildSave,pixel:!!a.pixel,
  sounds:!!a.sounds,beacon:!!a.beacon,
  generator:!!a.generator,kitOn:!!a.kitOn,
  buildSaves:a.buildSaves||0,
  bearingsShown:a.bearingsShown||0,
  pixelChecks:a.pixelChecks||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF87A)DF87A.setPrefs(data);
 if(window.DF87B)DF87B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF86&&DF86.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R87~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R87~");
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
     "the Round 87 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF86&&
      DF86.state().ready&&window.DF87A&&window.DF87B&&
      DF87B.state().ready))return;
 S.ready=true;
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF87A)DF87A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest87/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("day1-bearings",function(){
  var start=DF87A.bearingsDecision(1,"day",20,0,0,
   11,22,true,false);
  var back=DF87A.bearingsDecision(1,"day",90,3,0,
   18,270,true,false);
  var done=DF87A.bearingsDecision(1,"day",90,3,2,
   8,0,true,false);
  var late=DF87A.bearingsDecision(1,"day",240,0,0,
   8,0,true,false);
  var day2=DF87A.bearingsDecision(2,"day",20,0,0,
   8,0,true,false);
  return start.show&&start.dir==="NE"&&
   back.show&&back.dir==="W"&&
   !done.show&&!late.show&&!day2.show?
   "Day 1 daylight only, crate count and core bearing, "+
   "leaves after the opening jobs or three minutes":false;});
 step("build-checkpoint",function(){
  var few=DF87A.buildDecision(9,5,true,false,false);
  var due=DF87A.buildDecision(10,5,true,false,false);
  var busy=DF87A.buildDecision(12,5,true,false,true);
  var susp=DF87A.buildDecision(12,5,true,true,false);
  return !few.save&&due.save&&!busy.save&&
   busy.postpone&&!susp.save&&susp.postpone?
   "every five builds saves, busy and suspended "+
   "postpone instead of dropping it":false;});
 step("laptop-pixel-budget",function(){
  var steady=DF87A.pixelDecision(1920,1080,60,"med");
  var watch=DF87A.pixelDecision(2560,1440,60,"med");
  var heavy=DF87A.pixelDecision(3840,2160,38,"high");
  var none=DF87A.pixelDecision(0,0,0,"med");
  return !steady.warn&&steady.band==="steady"&&
   watch.band==="watch"&&heavy.warn&&
   heavy.band==="heavy"&&!none.warn&&
   none.band==="unknown"?
   heavy.text+" · warns on very large canvases, "+
   "quiet when dimensions are hidden":false;});
 step("signal-yard",function(){
  var f1=DF87B.refreshYard(0,1);
  var f3=DF87B.refreshYard(12,3);
  var f5=DF87B.refreshYard(30,5);
  DF87B.refreshYard();
  var b=DF87B.state();
  return b.yard&&f5.parts>=110&&
   f1.coils===0&&f3.coils===8&&f5.coils===12&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   f5.parts+" parts at full signal, tuning coils track "+
   "components 0/8/12, chapters 2-5 add stages":false;});
 step("solar-farm",function(){
  var b=DF87B.state();
  return b.solar&&b.solarParts>=150?
   b.solarParts+" parts south-east horizon, 24 tracking "+
   "panels, inverter sheds, battery containers, mast light":
   false;});
 step("truck-kit",function(){
  var t1=DF87B.refreshKit(1);
  var t2=DF87B.refreshKit(2);
  var t6=DF87B.refreshKit(6);
  DF87B.refreshKit();
  var b=DF87B.state();
  return b.kit&&b.kitParts>=40&&
   !t1.steps&&t2.steps&&!t2.mast&&t6.mast&&
   t6.parts>t2.parts&&t2.parts>t1.parts?
   b.kitParts+" parts on the truck; side steps at "+
   "chapter 2, light mast at 6":false;});
 step("generator-whisper",function(){
  var close=DF87B.generatorReadout("generator",5);
  var good=DF87B.generatorReadout("generator",16);
  var far=DF87B.generatorReadout("generator",34);
  var wall=DF87B.generatorReadout("wall",16);
  return close.band==="close"&&good.band==="good"&&
   far.band==="far"&&wall===null?
   good.text+" | "+far.text+
   "; silent for other builds":false;});
 step("export-chain-r87",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R87 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r87proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 87 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 87\n"+JSON.stringify(DF87.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF87={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,bearings:a.bearings,
   bearingsVisible:a.bearingsVisible,
   bearingsShown:a.bearingsShown,
   buildSaves:a.buildSaves,
   pixelChecks:a.pixelChecks,
   lastPixelText:a.lastPixelText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,coilsOn:b.coilsOn,
   yardCulled:b.yardCulled,solar:b.solar,
   solarParts:b.solarParts,
   solarCulled:b.solarCulled,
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
/* Round 88: first-dusk plate, craft milestone
   autosave, laptop resize-settle check. DF88A. */
(function(){
"use strict";
var S={ready:false,errors:0,dusk:true,
 craftSave:true,resize:true,sounds:true,
 beacon:true,collector:true,kitOn:true,
 craftSaves:0,duskShown:0,resizeSettles:0,
 duskSince:0,wasDusk:false,duskVisible:false,
 duskCounted:false,lastSavedCraft:-1,
 pendingAt:0,lastW:(window.innerWidth||0)*
  (window.devicePixelRatio||1),
 lastH:(window.innerHeight||0)*
  (window.devicePixelRatio||1),resizeTimer:0,
 lastResizeText:"",lastDuskText:""};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r88")||"null");
 if(p){["dusk","craftSave","resize","sounds",
  "beacon","collector","kitOn"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["craftSaves","duskShown","resizeSettles"].forEach(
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
 "deadfrequency.r88",JSON.stringify({
  dusk:S.dusk,craftSave:S.craftSave,
  resize:S.resize,sounds:S.sounds,
  beacon:S.beacon,collector:S.collector,
  kitOn:S.kitOn,craftSaves:S.craftSaves,
  duskShown:S.duskShown,
  resizeSettles:S.resizeSettles}))}catch(e){}}
function refreshSections(){try{if(window.DF88&&
 DF88.refreshSections)DF88.refreshSections()}catch(e){}}
/* ===== first dusk: one quiet plate, then it leaves ===== */
function duskDecision(day,phase,elapsed,built,loot,
 playing,busy){
 if(!playing)return {show:false,reason:"not in a run"};
 if(day!==1)return {show:false,reason:"past Day 1"};
 if(phase!=="dusk")
  return {show:false,reason:"first dusk only"};
 if(busy)return {show:false,reason:"sheet or modal open"};
 if(elapsed>110)
  return {show:false,reason:"dusk window closed"};
 if(built>=4)
  return {show:false,reason:"line already standing"};
 var title=built<2?
  "Build the line · "+Math.max(0,built)+"/2 standing":
  "Close the gaps · "+built+" standing";
 var text=built<2?
  "Spend what you found: walls and sandbags across "+
   "the yard mouths, gate shut behind you.":
  "One more layer where the fence is thin, then "+
   "check the core and wait for dark.";
 if(loot<2)text="Light is going. Back to the radio "+
  "house now, build with whatever you are carrying.";
 return {show:true,title:title,text:text};}
function duskEl(){
 var el=document.getElementById("r88dusk");
 if(!el){el=document.createElement("div");
  el.id="r88dusk";el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:14px;"+
   "bottom:252px;z-index:6;pointer-events:none;"+
   "opacity:0;transition:opacity .35s;"+
   "max-width:min(304px,74vw);"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(213,139,69,.45);"+
   "border-left:3px solid #d58b45;border-radius:2px;"+
   "padding:9px 13px;color:#e2dfd3;"+
   "font:500 13.5px 'IBM Plex Sans',sans-serif;"+
   "line-height:1.45";
  document.body.appendChild(el);}
 return el;}
function duskTick(){
 var el=duskEl();
 var playing=!!(window.G&&G.playing&&!G.menuOrbit);
 var inDusk=playing&&G.day===1&&G.phase==="dusk";
 if(inDusk&&!S.wasDusk){
  S.duskSince=Date.now();S.duskCounted=false;}
 S.wasDusk=inDusk;
 if(!playing){el.style.opacity="0";
  S.duskVisible=false;return;}
 var elapsed=S.duskSince?
  (Date.now()-S.duskSince)/1000:999;
 var d=duskDecision(G.day,G.phase,elapsed,
  G.builtCount||0,G.lootCount||0,true,
  !!(G.sheetOpen||G.modalOpen));
 if(!S.dusk||!d.show){el.style.opacity="0";
  S.duskVisible=false;return;}
 var html="<b style='color:#d58b45;"+
  "letter-spacing:.14em;text-transform:uppercase;"+
  "font-family:'Barlow Condensed',sans-serif;"+
  "font-size:13px'>First dusk · "+
  esc(d.title)+"</b><br>"+esc(d.text);
 if(el.innerHTML!==html)el.innerHTML=html;
 if(!S.duskCounted){
  S.duskCounted=true;S.duskShown++;
  S.lastDuskText=d.title;storePrefs();
  playSample("static",.12);}
 el.style.opacity=".94";S.duskVisible=true;}
/* ===== craft milestone checkpoint: every five crafts ===== */
function craftDecision(crafted,lastSaved,playing,
 suspended,busy){
 crafted=Math.max(0,Number(crafted)||0);
 lastSaved=Math.max(0,Number(lastSaved)||0);
 if(!playing)return {save:false,reason:"not in a run",
  since:crafted-lastSaved};
 if(crafted-lastSaved<5)
  return {save:false,reason:"milestone not reached",
   since:crafted-lastSaved};
 if(suspended)return {save:false,postpone:true,
  reason:"craft checkpoint postponed, autosave suspended",
  since:crafted-lastSaved};
 if(busy)return {save:false,postpone:true,
  reason:"craft checkpoint postponed, sheet or modal open",
  since:crafted-lastSaved};
 return {save:true,reason:"five more things made by hand",
  since:crafted-lastSaved};}
function craftTick(){
 if(!(window.G&&G.playing))return;
 var crafted=G.craftCount||0;
 if(S.lastSavedCraft<0){S.lastSavedCraft=crafted;return;}
 if(crafted<S.lastSavedCraft)S.lastSavedCraft=crafted;
 var busy=!!(G.sheetOpen||G.modalOpen);
 var suspended=false;
 try{suspended=!!(window.DF42&&
  DF42.state().suspended)}catch(e){}
 var now=Date.now();
 var d=craftDecision(crafted,S.lastSavedCraft,true,
  suspended,busy);
 if(!S.craftSave){S.pendingAt=0;
  if(d.save)S.lastSavedCraft=crafted;return;}
 if(d.save&&!S.pendingAt)S.pendingAt=now+1200;
 if(S.pendingAt&&now>=S.pendingAt){
  var d2=craftDecision(crafted,S.lastSavedCraft,true,
   suspended,busy);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("craft-milestone")!==false)}catch(e){}
   if(ok){S.craftSaves++;S.lastSavedCraft=crafted;
    S.pendingAt=0;playSample("clink1",.2);
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+3000;
  else S.pendingAt=0;}}
/* ===== laptop resize settle: save, then judge pixels ===== */
function resizeDecision(oldW,oldH,newW,newH,playing){
 oldW=Math.max(0,Number(oldW)||0);
 oldH=Math.max(0,Number(oldH)||0);
 newW=Math.max(0,Number(newW)||0);
 newH=Math.max(0,Number(newH)||0);
 var delta=Math.max(Math.abs(newW-oldW),
  Math.abs(newH-oldH));
 var mp=newW*newH/1000000;
 if(!newW||!newH)
  return {settle:false,band:"unknown",mp:0,
   text:"display size unavailable on this browser"};
 if(delta<40)
  return {settle:false,band:"steady",
   mp:Math.round(mp*10)/10,
   text:"small resize, nothing to settle"};
 var band=mp>=4.5?"heavy":mp>=3.2?"watch":"steady";
 var advice=band==="heavy"?
  "Try 85% render scale or the Balanced preset.":
  band==="watch"?
  "Workable. Watch the frame rate at dusk.":
  "This laptop has headroom.";
 return {settle:!!playing,band:band,
  mp:Math.round(mp*10)/10,
  text:"display "+Math.round(newW)+" x "+
   Math.round(newH)+" ("+(Math.round(mp*10)/10)+
   " MP). "+advice};}
function resizeCheck(force){
 var canvas=document.getElementById("game");
 var width=canvas?canvas.width:
  window.innerWidth*(window.devicePixelRatio||1);
 var height=canvas?canvas.height:
  window.innerHeight*(window.devicePixelRatio||1);
 var d=resizeDecision(0,0,width,height,true);
 /* manual check: report current size even with no delta */
 if(force&&d.band==="steady"&&!d.settle){
  var mp=width*height/1000000;
  d={settle:false,band:mp>=4.5?"heavy":
   mp>=3.2?"watch":"steady",
   mp:Math.round(mp*10)/10,
   text:"display "+Math.round(width)+" x "+
    Math.round(height)+" ("+(Math.round(mp*10)/10)+
    " MP), quality "+
    (window.G&&G.quality?G.quality:"unknown")+". "+
    (mp>=4.5?"Try 85% render scale or Balanced.":
     mp>=3.2?"Workable. Watch dusk frame rate.":
     "This laptop has headroom.")};}
 S.lastResizeText=d.text;
 if(force&&window.toast)toast(
  "<b>Display checked.</b><br>"+esc(d.text),5600);
 return d;}
function onResize(){
 if(!S.resize)return;
 var canvas=document.getElementById("game");
 var dpr=window.devicePixelRatio||1;
 var w=canvas&&canvas.width?canvas.width:
  (window.innerWidth||0)*dpr;
 var h=canvas&&canvas.height?canvas.height:
  (window.innerHeight||0)*dpr;
 var d=resizeDecision(S.lastW,S.lastH,w,h,
  !!(window.G&&G.playing));
 S.lastW=w;S.lastH=h;
 if(!d.settle&&d.band!=="heavy")return;
 if(S.resizeTimer)clearTimeout(S.resizeTimer);
 S.resizeTimer=setTimeout(function(){
  S.resizeTimer=0;
  var saved=false;
  try{saved=!!(window.DF42&&window.G&&G.playing&&
   DF42.autosave("resize-settle")!==false)}catch(e){}
  S.resizeSettles++;S.lastResizeText=d.text;
  storePrefs();
  if(d.band==="heavy"&&window.toast){
   playSample("ui-switch7",.28);
   toast("<b>Display settled, pixels heavy.</b><br>"+
    esc(d.text)+" "+
    (saved?"Autosaved just now.":""),7200);}
  refreshSections();},900);}
try{window.addEventListener("resize",onResize);
 document.addEventListener("fullscreenchange",onResize);}
catch(e){}
function copyReport(){
 var a=window.DF88A?DF88A.state():{};
 var b=window.DF88B?DF88B.state():{};
 var text="Dead Frequency round 88 report\n"+
  "First-dusk plate "+
  (a.dusk?"on":"off")+", shown "+
  (a.duskShown||0)+" dusks"+
  (a.lastDuskText?" ("+a.lastDuskText+")":"")+
  "\nCraft milestone checkpoints saved: "+
  (a.craftSaves||0)+"\n"+
  "Laptop resize-settle check "+
  (a.resize?"on":"off")+", "+(a.resizeSettles||0)+
  " settles"+(a.lastResizeText?
  " ("+a.lastResizeText+")":"")+
  "\nPump house chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.barrelsOn||0)+
  "/12 water barrels full (stored water)\n"+
  "Water tower parts: "+(b.towerParts||0)+"\n"+
  "Truck kit parts: "+(b.kitParts||0)+
  ", door plates at chapter 3, beacon bar at 7\n"+
  "Rain-collector whisper while placing a collector\n"+
  "Local, unpushed. No push.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 88 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}
function tick(){duskTick();craftTick();}
window.DF88A={duskDecision:duskDecision,
 craftDecision:craftDecision,
 resizeDecision:resizeDecision,resizeCheck:resizeCheck,
 copyReport:copyReport,tick:tick,
 setPrefs:function(p){if(!p)return;
  ["dusk","craftSave","resize","sounds",
   "beacon","collector","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["craftSaves","duskShown","resizeSettles"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(!S.dusk){var el=document.getElementById(
   "r88dusk");if(el)el.style.opacity="0";}
  storePrefs();},
 state:function(){return {dusk:S.dusk,
  craftSave:S.craftSave,resize:S.resize,
  sounds:S.sounds,beacon:S.beacon,
  collector:S.collector,kitOn:S.kitOn,
  duskVisible:S.duskVisible,
  duskShown:S.duskShown,
  lastDuskText:S.lastDuskText||null,
  craftSaves:S.craftSaves,
  craftPending:!!S.pendingAt,
  sinceCraft:S.lastSavedCraft<0?0:
   Math.max(0,(window.G?G.craftCount||0:0)-
    S.lastSavedCraft),
  resizeSettles:S.resizeSettles,
  lastResizeText:S.lastResizeText||null,
  errors:S.errors};}};
})();
;
/* Round 88 continued: pump house, water tower,
   truck plate/beacon kit, collector whisper. DF88B. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 collector:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,barrels:[],barrelsOn:-1,
 signMat:null,gaugeMat:null,beaconMat:null,wheel:null,
 yardCulled:false,tower:null,towerParts:0,
 towerCulled:false,lampMat:null,kit:null,kitParts:0,
 kitStages:{},kitChapter:-1,kitLampMat:null,
 lastCollectorHTML:"",lastSoundAt:0,lastTowerAt:0,
 frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r88")||"null");
 if(p)["sounds","beacon","collector","kitOn"]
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
 var b=BABYLON.MeshBuilder.CreateBox("r88bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r88cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;}
function tor(parent,x,y,z,d,thick,m){
 var t=BABYLON.MeshBuilder.CreateTorus("r88tor",
  {diameter:d,thickness:thick,tessellation:24},scene);
 t.position.set(x,y,z);t.material=m;
 if(parent)t.parent=parent;t.isPickable=false;return t;}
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
    if(m.metadata!=="r88moving")
     m.freezeWorldMatrix();}
  }catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){return m.isEnabled()}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
function barrel(parent,x,z,steel,slate,cream,seed){
 var n=stageNode(parent,"r88barrel");
 n.position.set(x,0,z);
 cy(n,0,.55,0,.78,1.1,seed%2?slate:steel,14);
 [.18,.55,.92].forEach(function(y){
  var ring=tor(n,0,y,0,.8,.045,cream);
  ring.rotation.x=Math.PI/2;});
 cy(n,0,1.13,0,.66,.07,cream,14);
 bx(n,.3,1.28,0,.16,.22,.16,steel);
 return n;}
function barrelsFor(water){var n=Number(water)||0;
 return n>=60?12:n>=50?11:n>=42?10:n>=34?9:
  n>=27?8:n>=21?7:n>=16?6:n>=12?5:n>=8?4:
  n>=5?3:n>=3?2:n>0?1:0;}
function tank(parent,x,z,r,h,steel,slate,rust){
 var n=stageNode(parent,"r88tank");
 n.position.set(x,0,z);
 cy(n,0,.3,0,r*2.15,.6,slate,16);
 cy(n,0,h/2+.55,0,r*2,h,steel,18);
 cy(n,0,h+.75,0,r*2.06,.4,rust,18,r*.7);
 [.35,.6,.85].forEach(function(f){
  var ring=tor(n,0,.55+h*f,0,r*2.02,.06,rust);
  ring.rotation.x=Math.PI/2;});
 segment(n,[r*.7,.7,r*.7],[r*.7,h+.4,r*.7],.05,slate);
 for(var i=0;i<5;i++)
  bx(n,r*.7,1.1+i*(h/5),r*.7,.42,.06,.06,slate);
 return n;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r88yard",scene);
 var wood=mat("r88y_wood","#7a5c3a"),
  darkWood=mat("r88y_dwood","#54402a"),
  steel=mat("r88y_steel","#6a7370"),
  iron=mat("r88y_iron","#2e3436"),
  olive=mat("r88y_olive","#596348"),
  cream=mat("r88y_cream","#ddd6c2"),
  amber=mat("r88y_amber","#d58b45"),
  slate=mat("r88y_slate","#3d5a63"),
  rust=mat("r88y_rust","#9a4a32"),
  canvas=mat("r88y_canvas","#8a7f63"),
  waterM=mat("r88y_water","#33565e");
 bx(g,0,.07,0,17,.14,12,mat("r88y_gravel","#565a54"));
 bx(g,0,.16,0,13,.08,1.1,slate);
 bx(g,0,.16,0,1.1,.08,9,slate);
 /* pump shed with turning wheel */
 bx(g,-5.4,1.35,-3.4,4.6,2.7,3.4,olive);
 var shedRoof=bx(g,-5.4,2.92,-3.4,5.1,.24,3.9,rust);
 shedRoof.rotation.x=.07;
 bx(g,-5.4,1.15,-1.66,1.5,2.1,.1,iron);
 bx(g,-6.9,1.9,-1.66,1.1,1,.1,amber);
 bx(g,-3.9,1.9,-1.66,1.1,1,.1,cream);
 cy(g,-7.2,3.6,-4.4,.34,1.7,iron,10);
 S.wheel=stageNode(g,"r88wheel");
 S.wheel.position.set(-2.6,1.25,-3.4);
 var rim=tor(S.wheel,0,0,0,1.7,.11,rust);
 rim.metadata="r88moving";
 for(var wi=0;wi<4;wi++){
  var spoke=bx(S.wheel,0,0,0,.09,1.62,.09,iron,0,
   wi*Math.PI/4);
  spoke.metadata="r88moving";}
 var hub=cy(S.wheel,0,0,0,.34,.5,steel,12);
 hub.rotation.x=Math.PI/2;hub.metadata="r88moving";
 segment(g,[-2.6,.1,-3.4],[-2.6,1.25,-3.4],.09,iron);
 segment(g,[-2.6,1.25,-3.4],[-4.2,1.25,-3.4],.07,steel);
 tank(g,5.6,-3.6,1.7,3.6,steel,slate,rust);
 segment(g,[-3.2,1,-3.4],[3.9,1.4,-3.6],.11,steel);
 segment(g,[5.6,.8,-1.9],[5.6,.5,1.8],.09,slate);
 /* settling pond with plank walk */
 bx(g,5.4,.2,3.6,5.6,.4,3.6,slate);
 bx(g,5.4,.44,3.6,5,.08,3,waterM);
 for(var pi=0;pi<6;pi++)
  bx(g,3.3+pi*.85,.56,3.6,.72,.09,1.1,
   pi%2?darkWood:wood,pi*.04);
 S.barrels=[];
 for(var bi=0;bi<12;bi++){
  var col=bi%6,row=Math.floor(bi/6);
  S.barrels.push(barrel(g,-6.2+col*1.55,
   .6+row*1.7,steel,slate,cream,bi));}
 bx(g,-7.3,.6,4.6,1.5,1.2,2,wood,.14);
 for(var ci=0;ci<4;ci++)
  bx(g,-7.3,1.36,4.05+ci*.4,.85,.22,.32,
   ci%2?canvas:amber,ci*.1);
 /* ch2: filter rack, troughs, hose reels */
 var st2=stageNode(g,"r88yard_ch2");
 bx(st2,.4,1.25,-5.1,6.4,2.5,.16,darkWood);
 for(var fi=0;fi<6;fi++){
  cy(st2,-2.2+fi*1.05,1.35,-4.85,.62,1.9,
   fi%2?cream:slate,12);
  bx(st2,-2.2+fi*1.05,2.42,-4.85,.4,.2,.4,iron);
  segment(st2,[-2.2+fi*1.05,.5,-4.85],
   [-2.2+fi*1.05,.3,-3.9],.04,steel);}
 [-4.6,2.8].forEach(function(x){
  bx(st2,x,.42,5,3.4,.55,1.1,slate);
  bx(st2,x,.72,5,3.1,.07,.85,waterM);});
 for(var hi=0;hi<3;hi++){
  var reel=tor(st2,7.4,.85,-.6+hi*1.5,1.15,.2,
   hi%2?rust:olive);
  reel.rotation.y=Math.PI/2;
  var rh=cy(st2,7.4,.85,-.6+hi*1.5,.34,.5,iron,10);
  rh.rotation.z=Math.PI/2;}
 S.yardStages[2]=st2;
 /* ch3: lit gauge board, lanterns, level posts */
 var st3=stageNode(g,"r88yard_ch3");
 bx(st3,-7.6,2.5,-.6,.16,5,.16,darkWood);
 S.signMat=mat("r88y_sign","#cfe0d8","#000000");
 bx(st3,-7.6,4.55,-.6,.1,1.05,3.2,S.signMat);
 bx(st3,-7.52,4.55,-.6,.04,.55,2.2,iron);
 bx(st3,-7.6,5.16,-.6,.2,.12,3.4,iron);
 [[-7.6,-4.8],[7.6,4.8]].forEach(function(p){
  cy(st3,p[0],1.8,p[1],.15,3.6,iron,10);
  bx(st3,p[0],3.75,p[1],.36,.48,.36,S.signMat);
  bx(st3,p[0],4.06,p[1],.5,.12,.5,iron);});
 bx(st3,7.45,1.15,2.2,.12,2.3,3.2,slate);
 S.gaugeMat=mat("r88y_gauge","#789eae","#000000");
 for(var gj=0;gj<4;gj++)
  bx(st3,7.53,1.85-gj*.42,2.2,.04,.2,2.6-gj*.3,
   S.gaugeMat);
 segment(st3,[-7.6,4.9,-.6],[7.6,4.1,4.8],.03,iron);
 for(var li=0;li<7;li++)
  bx(st3,-5.2+li*2.05,4.72-li*.11,.1+li*.66,
   .18,.24,.18,S.signMat);
 S.yardStages[3]=st3;
 /* ch4: second tank, pipe bridge, valve wall */
 var st4=stageNode(g,"r88yard_ch4");
 tank(st4,-6.4,3.4,1.35,2.9,slate,iron,rust);
 segment(st4,[-6.4,3.2,3.4],[5.6,4.2,-3.6],.07,steel);
 segment(st4,[-6.4,2.9,3.4],[5.6,3.9,-3.6],.05,slate);
 bx(st4,2.2,1.3,5.15,5.6,2.6,.16,olive);
 for(var vi=0;vi<6;vi++){
  var valve=tor(st4,.2+vi*.85,1.7,5.02,.42,.06,
   vi%2?amber:rust);
  bx(st4,.2+vi*.85,.95,5.02,.14,.7,.14,iron);}
 for(var qi=0;qi<4;qi++)
  bx(st4,-1.4+qi*1.15,.5,4.4,.9,.85,.9,
   qi%2?canvas:cream,qi*.15);
 S.yardStages[4]=st4;
 /* ch5: beacon post, banner line, bottling table */
 var st5=stageNode(g,"r88yard_ch5");
 bx(st5,7.6,3.1,-5.1,.14,6.2,.14,darkWood);
 S.beaconMat=mat("r88y_beacon","#d4b96a","#000000");
 bx(st5,7.6,6.55,-5.1,.55,.7,.55,S.beaconMat);
 bx(st5,7.6,7,-5.1,.72,.14,.72,iron);
 segment(st5,[-7.6,5,-.6],[7.6,6.2,-5.1],.03,iron);
 for(var fj=0;fj<7;fj++)
  bx(st5,-5+fj*2.05,5.25+fj*.16,-1.2-fj*.55,
   .5,.66,.035,fj%2?slate:canvas,fj*.35);
 bx(st5,0,.55,-5.3,6.4,.18,1.2,wood);
 [-2.8,0,2.8].forEach(function(x){
  bx(st5,x,.28,-5.3,.16,.56,1,darkWood);});
 for(var bi2=0;bi2<8;bi2++){
  cy(st5,-2.7+bi2*.78,.95,-5.3,.3,.62,
   bi2%2?cream:slate,10);
  bx(st5,-2.7+bi2*.78,1.34,-5.3,.16,.16,.16,amber);}
 S.yardStages[5]=st5;
 g.position.set(-88,0,-52);g.rotation.y=.5;
 finish(g,true);S.yard=g;refreshYard();}
function refreshYard(forceWater,forceChapter){
 if(!S.yard)return {parts:0,barrels:0};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 var water=forceWater!=null?forceWater:resNow("water");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);});
 var barrels=barrelsFor(water);
 S.barrels.forEach(function(b,i){
  b.setEnabled(i<barrels)});
 S.yardChapter=chapter;S.barrelsOn=barrels;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,barrels:barrels,
  chapter:chapter};}
function buildTower(){
 if(S.tower||!window.scene)return;
 var g=new BABYLON.TransformNode("r88tower",scene);
 var concrete=mat("r88w_conc","#8b8d84"),
  darkConc=mat("r88w_dconc","#5c6058"),
  steel=mat("r88w_steel","#6a7370"),
  iron=mat("r88w_iron","#2e3436"),
  slate=mat("r88w_slate","#3d5a63"),
  olive=mat("r88w_olive","#596348"),
  amber=mat("r88w_amber","#d58b45"),
  rust=mat("r88w_rust","#9a4a32"),
  cream=mat("r88w_cream","#ddd6c2"),
  rock=mat("r88w_rock","#4c4f4a");
 for(var ri=0;ri<12;ri++){
  var a=ri/12*Math.PI*2;
  bx(g,Math.cos(a)*30,.55,Math.sin(a)*22,
   4.4,1.5,3,rock,a,ri%3*.05);}
 bx(g,0,.3,0,58,.6,42,darkConc);
 bx(g,0,.64,0,50,.1,4.6,concrete);
 /* four splayed legs with cross bracing */
 var feet=[[-7,-7],[7,-7],[-7,7],[7,7]];
 feet.forEach(function(f){
  segment(g,[f[0],0,f[1]],[f[0]*.55,17,f[1]*.55],
   .34,iron);
  bx(g,f[0],.5,f[1],2.2,1,2.2,concrete);});
 [.22,.45,.68].forEach(function(t){
  var s=7*(1-.45*t),y=17*t;
  segment(g,[-s,y,-s],[s,y,-s],.12,steel);
  segment(g,[-s,y,s],[s,y,s],.12,steel);
  segment(g,[-s,y,-s],[-s,y,s],.12,steel);
  segment(g,[s,y,-s],[s,y,s],.12,steel);
  segment(g,[-s,y,-s],[s,y+2.6,-s*.92],.07,steel);
  segment(g,[s,y,s],[-s,y+2.6,s*.92],.07,steel);});
 /* tank, catwalk, cone roof */
 cy(g,0,20.5,0,13.5,7,slate,24);
 [.16,.5,.84].forEach(function(f){
  var ring=tor(g,0,17+7*f,0,13.6,.16,rust);
  ring.rotation.x=Math.PI/2;});
 var walk=tor(g,0,17.3,0,15.4,.22,iron);
 walk.rotation.x=Math.PI/2;
 for(var pi=0;pi<16;pi++){
  var pa=pi/16*Math.PI*2;
  bx(g,Math.cos(pa)*7.7,17.9,Math.sin(pa)*7.7,
   .1,1.1,.1,steel,pa);}
 var rail=tor(g,0,18.45,0,15.4,.07,steel);
 rail.rotation.x=Math.PI/2;
 cy(g,0,25.6,0,14.6,3.4,rust,24,1.2);
 cy(g,0,27.8,0,.3,1.6,iron,8);
 S.lampMat=mat("r88w_lamp","#e8a08a","#000000");
 bx(g,0,28.85,0,.6,.6,.6,S.lampMat);
 bx(g,0,21,6.85,5.4,2.6,.18,cream);
 bx(g,0,21,6.98,3.8,1.4,.1,iron);
 /* riser pipe, ladder, valve house */
 cy(g,0,8.5,0,1.1,17,steel,14);
 segment(g,[0,1.2,0],[10,.8,9],.22,steel);
 segment(g,[10,.8,9],[19,.8,9],.22,slate);
 segment(g,[5.4,0,5.4],[3.2,17,3.2],.09,iron);
 for(var li=0;li<12;li++){
  var lt=li/12;
  bx(g,5.4-2.2*lt,1.2+15.4*lt,5.4-2.2*lt,
   .85,.07,.07,steel,.78);}
 bx(g,13,1.9,11,7,3.8,5,olive);
 var vhRoof=bx(g,13,4.05,11,7.6,.22,5.6,rust);
 vhRoof.rotation.x=.06;
 for(var wi=0;wi<3;wi++)
  bx(g,10.8+wi*2.2,2.5,13.56,1.1,1.2,.1,
   wi%2?amber:cream);
 bx(g,13,1,13.58,2,1.8,.1,iron);
 bx(g,-14,1.6,10,6,3.2,4.4,slate);
 var shRoof=bx(g,-14,3.42,10,6.6,.2,5,rust);
 shRoof.rotation.z=.05;
 for(var ci=0;ci<5;ci++)
  cy(g,-19+ci*2,.75,-12,.95,1.5,
   ci%2?slate:steel,12);
 for(var fi=0;fi<18;fi++){
  var fa=fi/18*Math.PI*2;
  bx(g,Math.cos(fa)*27,1,Math.sin(fa)*20,
   .14,2,.14,darkConc);}
 g.position.set(254,0,-18);g.rotation.y=-.35;
 finish(g,true);S.tower=g;
 S.towerParts=g.getChildMeshes().length;}
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r88kit",scene);
 g.parent=truck;
 var steel=mat("r88t_steel","#454e4a"),
  iron=mat("r88t_iron","#2e3436"),
  olive=mat("r88t_olive","#596348"),
  amber=mat("r88t_amber","#d58b45"),
  cream=mat("r88t_cream","#ddd6c2"),
  slate=mat("r88t_slate","#3d5a63"),
  rust=mat("r88t_rust","#9a4a32"),
  wood=mat("r88t_wood","#7a5c3a");
 /* ch3: door plates, window mesh, exhaust guard */
 var st3=stageNode(g,"r88kit_ch3");
 [-1,1].forEach(function(side){
  bx(st3,side*1.06,.95,.72,.08,.85,1.5,olive);
  bx(st3,side*1.11,.95,.72,.03,.6,1.24,steel);
  [[.45,.35],[.45,1.1],[1.42,.35],[1.42,1.1]]
   .forEach(function(p){
    bx(st3,side*1.14,p[0],p[1],.05,.12,.12,amber);});
  bx(st3,side*1.04,1.78,.78,.05,.62,1.1,iron);
  for(var mi=0;mi<4;mi++)
   bx(st3,side*1.08,1.78,.36+mi*.28,.03,.58,.05,
    steel);
  for(var mj=0;mj<3;mj++)
   bx(st3,side*1.08,1.56+mj*.22,.78,.03,.05,1.06,
    steel);
  bx(st3,side*.98,.55,1.95,.1,.5,.7,rust,0,side*.12);});
 segment(st3,[.95,.5,-1.1],[.95,2.5,-1.28],.09,iron);
 segment(st3,[.95,1.1,-1.16],[.95,2.42,-1.27],.13,
  steel);
 bx(st3,.95,2.58,-1.3,.24,.14,.24,iron);
 [-.5,0,.5].forEach(function(x,i){
  bx(st3,x,.6,2.72,.4,.26,.05,i%2?cream:amber);});
 S.kitStages[3]=st3;
 /* ch7: roof beacon bar, jerry rack, rear ladder */
 var st7=stageNode(g,"r88kit_ch7");
 bx(st7,0,2.32,1.02,1.9,.14,.3,iron);
 S.kitLampMat=mat("r88t_lamp","#f2d49a","#000000");
 [-.72,-.36,0,.36,.72].forEach(function(x,i){
  bx(st7,x,2.32,1.2,.28,.24,.1,
   i%2?S.kitLampMat:amber);
  bx(st7,x,2.48,1.08,.32,.07,.26,iron);});
 [-.8,.8].forEach(function(x){
  segment(st7,[x,2.05,1.02],[x,2.32,1.02],.05,iron);});
 [-1,1].forEach(function(side){
  bx(st7,side*1.24,1.05,-2.15,.3,.95,.62,rust);
  bx(st7,side*1.24,1.62,-2.15,.34,.14,.66,iron);
  bx(st7,side*1.42,1.05,-2.15,.05,.6,.4,amber);
  segment(st7,[side*1.05,1.5,-2.15],
   [side*1.24,1.5,-2.15],.04,iron);});
 segment(st7,[-.55,.35,-2.82],[-.55,2.15,-2.82],
  .05,steel);
 segment(st7,[.05,.35,-2.82],[.05,2.15,-2.82],
  .05,steel);
 for(var ri=0;ri<5;ri++)
  bx(st7,-.25,.62+ri*.36,-2.82,.62,.06,.06,iron);
 bx(st7,.72,.85,-2.8,.8,.7,.12,wood);
 bx(st7,.72,.85,-2.88,.5,.4,.05,cream);
 S.kitStages[7]=st7;
 finish(g,false);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,plates:false,beacon:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[3])S.kitStages[3].setEnabled(chapter>=3);
 if(S.kitStages[7])S.kitStages[7].setEnabled(chapter>=7);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  plates:chapter>=3,beacon:chapter>=7,
  chapter:chapter};}
function collectorReadout(type,dist){
 if(type!=="collector")return null;
 dist=Math.max(0,Number(dist)||0);
 var band=dist<8?"close":dist<=22?"good":"far";
 var text=band==="close"?
  "collector · "+Math.round(dist)+
   "m from the core, easy bucket run, fights will find it":
  band==="good"?
  "collector · "+Math.round(dist)+
   "m from the core, clear of the line, short carry home":
  "collector · "+Math.round(dist)+
   "m from the core, long wet carry for every bucket";
 return {band:band,dist:Math.round(dist),text:text};}
function collectorEl(){
 var el=document.getElementById("r88collector");
 if(!el){el=document.createElement("div");
  el.id="r88collector";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "top:min(712px,calc(100vh - 94px));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(120,158,174,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);}
 return el;}
function collectorTick(){
 var el=collectorEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.collector&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var dist=Math.hypot((ghost.x||0)-4,(ghost.z||0)+3);
 var r=collectorReadout(ghost.type,dist);
 if(!r){el.style.opacity="0";return}
 var colour=r.band==="good"?"#789eae":
  r.band==="close"?"#d4b96a":"#bc5146";
 var html="<b style='color:"+colour+"'>Collector</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastCollectorHTML){
  el.innerHTML=html;S.lastCollectorHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x+88,PL.z+52);
  var cy2=dy>170;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.tower){var dt=Math.hypot(PL.x-254,PL.z+18);
  var ct=dt>400;if(ct!==S.towerCulled){
   S.towerCulled=ct;
   S.tower.setEnabled(!ct);}}}
function yardTick(now){
 var dark=isDark()&&!extrasOff();
 if(S.signMat)S.signMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.55,.68,.62):
  new BABYLON.Color3(0,0,0);
 if(S.gaugeMat)S.gaugeMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.35,.52,.6):
  new BABYLON.Color3(0,0,0);
 if(S.beaconMat)S.beaconMat.emissiveColor=
  dark&&S.beacon&&S.yardChapter>=5&&
  Math.floor(now/2000)%2===0?
  new BABYLON.Color3(.75,.58,.28):
  new BABYLON.Color3(0,0,0);
 if(S.lampMat)S.lampMat.emissiveColor=
  dark&&S.beacon&&Math.floor(now/2600)%2===0?
  new BABYLON.Color3(.9,.35,.25):
  new BABYLON.Color3(0,0,0);
 if(S.kitLampMat)S.kitLampMat.emissiveColor=
  dark&&S.beacon&&S.kitChapter>=7?
  new BABYLON.Color3(.85,.62,.3):
  new BABYLON.Color3(0,0,0);
 if(S.wheel&&!S.yardCulled&&!extrasOff()&&
    S.frame%3===0)
  S.wheel.rotation.z=now/1400;}
function soundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)return;
 var now=Date.now();
 var d=Math.hypot(PL.x+88,PL.z+52);
 if(d<18&&now-S.lastSoundAt>30000){
  S.lastSoundAt=now;
  playSample("waves",clamp(.3-d*.014,.05,.3));}
 var dt=Math.hypot(PL.x-254,PL.z+18);
 if(dt<90&&now-S.lastTowerAt>34000){
  S.lastTowerAt=now;
  playSample("wind",clamp(.26-dt*.0025,.05,.26));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)collectorTick();}
 catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF87&&
      DF87.state().ready))return;
 S.ready=true;
 buildYard();buildTower();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.tower)buildTower();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF88B={refreshYard:refreshYard,
 barrelsFor:barrelsFor,refreshKit:refreshKit,
 collectorReadout:collectorReadout,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","collector","kitOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();},
 state:function(){return {ready:S.ready,
  yard:!!S.yard,yardParts:S.yardParts,
  yardChapter:S.yardChapter,barrelsOn:S.barrelsOn,
  yardCulled:S.yardCulled,tower:!!S.tower,
  towerParts:S.towerParts,
  towerCulled:S.towerCulled,
  kit:!!S.kit,kitParts:S.kitParts,
  kitChapter:S.kitChapter,errors:S.errors};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 88 wiring: panel section, R88 save trailer, proof. */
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
function aState(){try{return window.DF88A?DF88A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF88B?DF88B.state():{}}
 catch(e){return {}}}
var EXPECTED=["~R40~","~R42~","~R45~","~R48~","~R50~",
 "~R51~","~R52~","~R53~","~R54~","~R55~","~R56~",
 "~R57~","~R58~","~R59~","~R60~","~R61~","~R62~",
 "~R63~","~R64~","~R65~","~R66~","~R67~","~R68~",
 "~R69~","~R70~","~R71~","~R72~","~R73~","~R74~",
 "~R75~","~R76~","~R77~","~R78~","~R79~","~R80~",
 "~R81~","~R82~","~R83~","~R84~","~R85~","~R86~",
 "~R87~","~R88~"];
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
 var finalOk=false,tail=code.split("~R88~");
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
 return "<div id='"+idPrefix+"88' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>FIRST DUSK · PUMP HOUSE "+
  "· WATER TOWER · ROUND 88</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "First-dusk plate "+
  (a.dusk?"ON":"OFF")+
  " · shown "+(a.duskShown||0)+" dusks"+
  (a.lastDuskText?" · "+esc(a.lastDuskText):"")+
  (a.duskVisible?", showing now":"")+"<br>"+
  "Craft milestone checkpoint "+
  (a.craftSave?"ON":"OFF")+" · "+
  (a.craftSaves||0)+" saved, "+
  (a.sinceCraft||0)+"/5 crafts since the last"+
  (a.craftPending?", one pending":"")+"<br>"+
  "Laptop resize-settle check "+(a.resize?"ON":"OFF")+
  " · "+(a.resizeSettles||0)+" settles"+
  (a.lastResizeText?"<br>"+esc(a.lastResizeText):"")+
  "<br>Pump house chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.barrelsOn||0)+
  "/12 water barrels full (stored water)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Water tower east horizon · "+
  (b.towerParts||0)+" parts, catwalk, riser pipe, "+
  "mast light "+(a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, door plates at chapter 3, beacon bar at 7, "+
  "now chapter "+Math.max(1,b.kitChapter||1)+"<br>"+
  "Rain-collector whisper "+(a.collector?"ON":"OFF")+
  " while placing a collector<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r88='dusk'>Dusk plate "+
  (a.dusk?"off":"on")+"</button>"+
  "<button data-r88='craftSave'>Craft checkpoint "+
  (a.craftSave?"off":"on")+"</button>"+
  "<button data-r88='resize'>Resize check "+
  (a.resize?"off":"on")+"</button>"+
  "<button data-r88='resizecheck'>Check display</button>"+
  "<button data-r88='sounds'>Pump sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r88='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r88='collector'>Collector whisper "+
  (a.collector?"off":"on")+"</button>"+
  "<button data-r88='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r88='copyreport'>Copy round 88 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r88]").forEach(
  function(btn){var act=btn.getAttribute("data-r88");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="resizecheck"){
     if(window.DF88A)DF88A.resizeCheck(true);
     refreshSections();return;}
    if(act==="copyreport"){
     if(window.DF88A)DF88A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF88A)DF88A.setPrefs(next);
    if(window.DF88B)DF88B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"88"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"88");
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
 return {v:1,dusk:!!a.dusk,
  craftSave:!!a.craftSave,resize:!!a.resize,
  sounds:!!a.sounds,beacon:!!a.beacon,
  collector:!!a.collector,kitOn:!!a.kitOn,
  craftSaves:a.craftSaves||0,
  duskShown:a.duskShown||0,
  resizeSettles:a.resizeSettles||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF88A)DF88A.setPrefs(data);
 if(window.DF88B)DF88B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF87&&DF87.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R88~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R88~");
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
     "the Round 88 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF87&&
      DF87.state().ready&&window.DF88A&&window.DF88B&&
      DF88B.state().ready))return;
 S.ready=true;
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF88A)DF88A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest88/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("first-dusk-plate",function(){
  var start=DF88A.duskDecision(1,"dusk",20,0,3,
   true,false);
  var gaps=DF88A.duskDecision(1,"dusk",60,3,5,
   true,false);
  var done=DF88A.duskDecision(1,"dusk",60,5,5,
   true,false);
  var late=DF88A.duskDecision(1,"dusk",140,0,3,
   true,false);
  var day2=DF88A.duskDecision(2,"dusk",20,0,3,
   true,false);
  var noon=DF88A.duskDecision(1,"day",20,0,3,
   true,false);
  return start.show&&gaps.show&&
   !done.show&&!late.show&&!day2.show&&!noon.show?
   "Day 1 dusk only, build count in the title, "+
   "leaves once the line stands or dusk deepens":false;});
 step("craft-checkpoint",function(){
  var few=DF88A.craftDecision(9,5,true,false,false);
  var due=DF88A.craftDecision(10,5,true,false,false);
  var busy=DF88A.craftDecision(12,5,true,false,true);
  var susp=DF88A.craftDecision(12,5,true,true,false);
  return !few.save&&due.save&&!busy.save&&
   busy.postpone&&!susp.save&&susp.postpone?
   "every five crafts saves, busy and suspended "+
   "postpone instead of dropping it":false;});
 step("laptop-resize-settle",function(){
  var small=DF88A.resizeDecision(1440,900,1450,905,true);
  var steady=DF88A.resizeDecision(1280,800,1920,1080,true);
  var heavy=DF88A.resizeDecision(1440,900,3840,2160,true);
  var menu=DF88A.resizeDecision(1440,900,3840,2160,false);
  var none=DF88A.resizeDecision(0,0,0,0,true);
  return !small.settle&&steady.settle&&
   steady.band==="steady"&&heavy.settle&&
   heavy.band==="heavy"&&!menu.settle&&
   none.band==="unknown"?
   heavy.text+" · settles and autosaves on real "+
   "resizes, quiet for small ones and menus":false;});
 step("pump-house",function(){
  var f1=DF88B.refreshYard(0,1);
  var f3=DF88B.refreshYard(21,3);
  var f5=DF88B.refreshYard(60,5);
  DF88B.refreshYard();
  var b=DF88B.state();
  return b.yard&&f5.parts>=110&&
   f1.barrels===0&&f3.barrels===7&&f5.barrels===12&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   f5.parts+" parts at full flow, water barrels track "+
   "stored water 0/7/12, chapters 2-5 add stages":false;});
 step("water-tower",function(){
  var b=DF88B.state();
  return b.tower&&b.towerParts>=110?
   b.towerParts+" parts east horizon, braced legs, "+
   "catwalk, cone roof, riser pipe, mast light":
   false;});
 step("truck-kit",function(){
  var t1=DF88B.refreshKit(1);
  var t3=DF88B.refreshKit(3);
  var t7=DF88B.refreshKit(7);
  DF88B.refreshKit();
  var b=DF88B.state();
  return b.kit&&b.kitParts>=40&&
   !t1.plates&&t3.plates&&!t3.beacon&&t7.beacon&&
   t7.parts>t3.parts&&t3.parts>t1.parts?
   b.kitParts+" parts on the truck; door plates at "+
   "chapter 3, beacon bar at 7":false;});
 step("collector-whisper",function(){
  var close=DF88B.collectorReadout("collector",5);
  var good=DF88B.collectorReadout("collector",15);
  var far=DF88B.collectorReadout("collector",32);
  var wall=DF88B.collectorReadout("wall",15);
  return close.band==="close"&&good.band==="good"&&
   far.band==="far"&&wall===null?
   good.text+" | "+far.text+
   "; silent for other builds":false;});
 step("export-chain-r88",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R88 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r88proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 88 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 88\n"+JSON.stringify(DF88.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF88={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,dusk:a.dusk,
   duskVisible:a.duskVisible,
   duskShown:a.duskShown,
   craftSaves:a.craftSaves,
   resizeSettles:a.resizeSettles,
   lastResizeText:a.lastResizeText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,barrelsOn:b.barrelsOn,
   yardCulled:b.yardCulled,tower:b.tower,
   towerParts:b.towerParts,
   towerCulled:b.towerCulled,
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
/* Round 89: first-watch plate, level-up checkpoint
   autosave, laptop wake-return guard. DF89A. */
(function(){
"use strict";
var S={ready:false,errors:0,watch:true,
 levelSave:true,wake:true,sounds:true,
 beacon:true,medbay:true,kitOn:true,
 levelSaves:0,watchShown:0,wakeSettles:0,
 watchSince:0,wasWatch:false,watchVisible:false,
 watchCounted:false,lastSavedLevel:-1,
 pendingAt:0,hiddenAt:0,lastWakeText:"",
 lastWatchText:""};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r89")||"null");
 if(p){["watch","levelSave","wake","sounds",
  "beacon","medbay","kitOn"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["levelSaves","watchShown","wakeSettles"].forEach(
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
 "deadfrequency.r89",JSON.stringify({
  watch:S.watch,levelSave:S.levelSave,
  wake:S.wake,sounds:S.sounds,
  beacon:S.beacon,medbay:S.medbay,
  kitOn:S.kitOn,levelSaves:S.levelSaves,
  watchShown:S.watchShown,
  wakeSettles:S.wakeSettles}))}catch(e){}}
function refreshSections(){try{if(window.DF89&&
 DF89.refreshSections)DF89.refreshSections()}catch(e){}}
/* ===== first watch: Night 1, one plate, then silence ===== */
function watchDecision(day,phase,elapsed,built,corePct,
 playing,busy){
 if(!playing)return {show:false,reason:"not in a run"};
 if(day!==1)return {show:false,reason:"past Night 1"};
 if(phase!=="night")
  return {show:false,reason:"first watch only"};
 if(busy)return {show:false,reason:"sheet or modal open"};
 if(elapsed>100)
  return {show:false,reason:"watch window closed"};
 built=Math.max(0,Number(built)||0);
 corePct=clamp(Number(corePct)||0,0,100);
 var title=built<3?
  "Thin line · "+built+" standing":
  "Hold the yard mouths · "+built+" standing";
 var text=built<3?
  "Stay inside what you built. Let them come to the "+
   "fence, shoot over it, repair between pushes.":
  "Work the gaps, not the open street. Fall back to "+
   "the core if a mouth gives way.";
 if(corePct<45)text="The core is hurt. Fight from its "+
  "doorstep tonight and keep the tone alive.";
 return {show:true,title:title,text:text};}
function watchEl(){
 var el=document.getElementById("r89watch");
 if(!el){el=document.createElement("div");
  el.id="r89watch";el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:14px;"+
   "bottom:252px;z-index:6;pointer-events:none;"+
   "opacity:0;transition:opacity .35s;"+
   "max-width:min(304px,74vw);"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(188,81,70,.5);"+
   "border-left:3px solid #bc5146;border-radius:2px;"+
   "padding:9px 13px;color:#e2dfd3;"+
   "font:500 13.5px 'IBM Plex Sans',sans-serif;"+
   "line-height:1.45";
  document.body.appendChild(el);}
 return el;}
function watchTick(){
 var el=watchEl();
 var playing=!!(window.G&&G.playing&&!G.menuOrbit);
 var inWatch=playing&&G.day===1&&G.phase==="night";
 if(inWatch&&!S.wasWatch){
  S.watchSince=Date.now();S.watchCounted=false;}
 S.wasWatch=inWatch;
 if(!playing){el.style.opacity="0";
  S.watchVisible=false;return;}
 var elapsed=S.watchSince?
  (Date.now()-S.watchSince)/1000:999;
 var corePct=G.coreMax?
  (G.coreHP||0)/G.coreMax*100:100;
 var d=watchDecision(G.day,G.phase,elapsed,
  G.builtCount||0,corePct,true,
  !!(G.sheetOpen||G.modalOpen));
 if(!S.watch||!d.show){el.style.opacity="0";
  S.watchVisible=false;return;}
 var html="<b style='color:#bc5146;"+
  "letter-spacing:.14em;text-transform:uppercase;"+
  "font-family:'Barlow Condensed',sans-serif;"+
  "font-size:13px'>First watch · "+
  esc(d.title)+"</b><br>"+esc(d.text);
 if(el.innerHTML!==html)el.innerHTML=html;
 if(!S.watchCounted){
  S.watchCounted=true;S.watchShown++;
  S.lastWatchText=d.title;storePrefs();
  playSample("groan1",.14);}
 el.style.opacity=".94";S.watchVisible=true;}
/* ===== level-up checkpoint: growth is worth keeping ===== */
function levelDecision(level,lastSaved,playing,
 suspended,busy){
 level=Math.max(1,Number(level)||1);
 lastSaved=Math.max(0,Number(lastSaved)||0);
 if(!playing)return {save:false,reason:"not in a run",
  gained:Math.max(0,level-lastSaved)};
 if(level<=lastSaved)
  return {save:false,reason:"no new level",
   gained:0};
 if(suspended)return {save:false,postpone:true,
  reason:"level checkpoint postponed, autosave suspended",
  gained:level-lastSaved};
 if(busy)return {save:false,postpone:true,
  reason:"level checkpoint postponed, sheet or modal open",
  gained:level-lastSaved};
 return {save:true,reason:"level "+level+" reached",
  gained:level-lastSaved};}
function levelTick(){
 if(!(window.G&&G.playing&&window.PL))return;
 var level=Math.max(1,Number(PL.level)||1);
 if(S.lastSavedLevel<0){S.lastSavedLevel=level;return;}
 if(level<S.lastSavedLevel)S.lastSavedLevel=level;
 var busy=!!(G.sheetOpen||G.modalOpen);
 var suspended=false;
 try{suspended=!!(window.DF42&&
  DF42.state().suspended)}catch(e){}
 var now=Date.now();
 var d=levelDecision(level,S.lastSavedLevel,true,
  suspended,busy);
 if(!S.levelSave){S.pendingAt=0;
  if(d.save)S.lastSavedLevel=level;return;}
 if(d.save&&!S.pendingAt)S.pendingAt=now+1500;
 if(S.pendingAt&&now>=S.pendingAt){
  var d2=levelDecision(level,S.lastSavedLevel,true,
   suspended,busy);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("level-up")!==false)}catch(e){}
   if(ok){S.levelSaves++;S.lastSavedLevel=level;
    S.pendingAt=0;playSample("clink2",.2);
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+3000;
  else S.pendingAt=0;}}
/* ===== laptop wake guard: lid shut, lid open, save safe ===== */
function wakeDecision(hiddenMs,playing){
 hiddenMs=Math.max(0,Number(hiddenMs)||0);
 var secs=Math.round(hiddenMs/1000);
 if(hiddenMs<20000)
  return {settle:false,band:"brief",secs:secs,
   text:"away "+secs+"s, too brief to settle"};
 var band=hiddenMs>=7200000?"long sleep":
  hiddenMs>=300000?"long":"away";
 var mins=Math.round(hiddenMs/60000);
 var advice=band==="long sleep"?
  "Long sleep. Autosave refreshed on return; "+
   "check the clock before you trust the phase.":
  band==="long"?
  "Autosave refreshed on return.":
  "Settling quietly, autosave refreshed.";
 return {settle:!!playing,band:band,secs:secs,
  text:"away about "+mins+" min. "+advice};}
function wakeCheck(force){
 var d=S.lastWakeText?
  {band:"last",text:S.lastWakeText}:
  {band:"armed",text:"no wake yet this session; "+
   "the lid-close guard is armed and will autosave "+
   "when the laptop returns"};
 if(force&&window.toast)toast(
  "<b>Wake guard.</b><br>"+esc(d.text),5600);
 return d;}
function onHidden(){
 if(document.hidden)S.hiddenAt=Date.now();}
function onWake(){
 if(document.hidden||!S.hiddenAt)return;
 var hiddenMs=Date.now()-S.hiddenAt;
 S.hiddenAt=0;
 if(!S.wake)return;
 var d=wakeDecision(hiddenMs,
  !!(window.G&&G.playing));
 if(!d.settle)return;
 var saved=false;
 try{saved=!!(window.DF42&&
  DF42.autosave("wake-return")!==false)}catch(e){}
 S.wakeSettles++;S.lastWakeText=d.text;
 storePrefs();
 if(d.band!=="away"&&window.toast){
  playSample("ui-switch13",.28);
  toast("<b>Welcome back.</b><br>"+esc(d.text)+
   (saved?"":" Autosave was refused; quick-save "+
    "with F5."),7200);}
 refreshSections();}
try{document.addEventListener("visibilitychange",
  function(){if(document.hidden)onHidden();
   else onWake();});
 window.addEventListener("blur",function(){
  if(!S.hiddenAt)S.hiddenAt=Date.now();});
 window.addEventListener("focus",onWake);}
catch(e){}
function copyReport(){
 var a=window.DF89A?DF89A.state():{};
 var b=window.DF89B?DF89B.state():{};
 var text="Dead Frequency round 89 report\n"+
  "First-watch plate "+
  (a.watch?"on":"off")+", shown "+
  (a.watchShown||0)+" first watches"+
  (a.lastWatchText?" ("+a.lastWatchText+")":"")+
  "\nLevel-up checkpoints saved: "+
  (a.levelSaves||0)+"\n"+
  "Laptop wake guard "+
  (a.wake?"on":"off")+", "+(a.wakeSettles||0)+
  " wake settles"+(a.lastWakeText?
  " ("+a.lastWakeText+")":"")+
  "\nFoundry yard chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.ingotsOn||0)+
  "/12 ingot stacks poured (stored metal)\n"+
  "Trestle bridge parts: "+(b.bridgeParts||0)+"\n"+
  "Truck kit parts: "+(b.kitParts||0)+
  ", roof basket at chapter 4, canopy at 6\n"+
  "Medbay whisper while placing a medbay\n"+
  "Local, unpushed. No push.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 89 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}
function tick(){watchTick();levelTick();}
window.DF89A={watchDecision:watchDecision,
 levelDecision:levelDecision,
 wakeDecision:wakeDecision,wakeCheck:wakeCheck,
 copyReport:copyReport,tick:tick,
 setPrefs:function(p){if(!p)return;
  ["watch","levelSave","wake","sounds",
   "beacon","medbay","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["levelSaves","watchShown","wakeSettles"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(!S.watch){var el=document.getElementById(
   "r89watch");if(el)el.style.opacity="0";}
  storePrefs();},
 state:function(){return {watch:S.watch,
  levelSave:S.levelSave,wake:S.wake,
  sounds:S.sounds,beacon:S.beacon,
  medbay:S.medbay,kitOn:S.kitOn,
  watchVisible:S.watchVisible,
  watchShown:S.watchShown,
  lastWatchText:S.lastWatchText||null,
  levelSaves:S.levelSaves,
  levelPending:!!S.pendingAt,
  wakeSettles:S.wakeSettles,
  lastWakeText:S.lastWakeText||null,
  errors:S.errors};}};
})();
;
/* Round 89 continued: foundry yard, trestle bridge,
   truck basket/canopy kit, medbay whisper. DF89B. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 medbay:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,ingots:[],ingotsOn:-1,
 signMat:null,gaugeMat:null,beaconMat:null,glowMat:null,
 yardCulled:false,bridge:null,bridgeParts:0,
 bridgeCulled:false,lampMat:null,kit:null,kitParts:0,
 kitStages:{},kitChapter:-1,kitLampMat:null,
 lastMedbayHTML:"",lastSoundAt:0,lastBridgeAt:0,
 frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r89")||"null");
 if(p)["sounds","beacon","medbay","kitOn"]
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
 var b=BABYLON.MeshBuilder.CreateBox("r89bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r89cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;}
function tor(parent,x,y,z,d,thick,m){
 var t=BABYLON.MeshBuilder.CreateTorus("r89tor",
  {diameter:d,thickness:thick,tessellation:24},scene);
 t.position.set(x,y,z);t.material=m;
 if(parent)t.parent=parent;t.isPickable=false;return t;}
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
    if(m.metadata!=="r89moving")
     m.freezeWorldMatrix();}
  }catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){return m.isEnabled()}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
function ingotStack(parent,x,z,steel,iron,amber,seed){
 var n=stageNode(parent,"r89ingots");
 n.position.set(x,0,z);
 bx(n,0,.12,0,1.3,.24,1,iron,seed*.06);
 for(var i=0;i<3;i++)
  bx(n,(i%2?.16:-.16),.36+i*.26,0,1.05,.24,.62,
   i===2?amber:steel,(i-1)*.09);
 bx(n,0,1.12,0,.5,.14,.4,iron,.2);
 return n;}
function ingotsFor(metal){var n=Number(metal)||0;
 return n>=48?12:n>=40?11:n>=34?10:n>=28?9:
  n>=23?8:n>=19?7:n>=15?6:n>=12?5:n>=9?4:
  n>=6?3:n>=3?2:n>0?1:0;}
function furnace(parent,x,z,scale,brick,iron,glow,steel){
 var n=stageNode(parent,"r89furnace");
 n.position.set(x,0,z);
 cy(n,0,.35*scale,0,3.4*scale,.7*scale,iron,16);
 cy(n,0,1.9*scale,0,2.9*scale,2.5*scale,brick,16,
  2.1*scale);
 cy(n,0,3.55*scale,0,2.2*scale,.9*scale,iron,16,
  .8*scale);
 cy(n,0,4.9*scale,0,.62*scale,2*scale,steel,12);
 bx(n,0,1.05*scale,1.42*scale,1.1*scale,1.5*scale,
  .12,iron);
 bx(n,0,.72*scale,1.5*scale,.8*scale,.34*scale,
  .06,glow);
 bx(n,0,2.35*scale,1.18*scale,1.4*scale,.16,.1,steel);
 segment(n,[1.5*scale,.4*scale,.6*scale],
  [2.6*scale,1.1*scale,1.2*scale],.09,iron);
 return n;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r89yard",scene);
 var wood=mat("r89y_wood","#7a5c3a"),
  darkWood=mat("r89y_dwood","#54402a"),
  steel=mat("r89y_steel","#6a7370"),
  iron=mat("r89y_iron","#2e3436"),
  olive=mat("r89y_olive","#596348"),
  cream=mat("r89y_cream","#ddd6c2"),
  amber=mat("r89y_amber","#d58b45"),
  slate=mat("r89y_slate","#3d5a63"),
  rust=mat("r89y_rust","#9a4a32"),
  brick=mat("r89y_brick","#7c4a3a"),
  canvas=mat("r89y_canvas","#8a7f63"),
  waterM=mat("r89y_water","#33565e");
 S.glowMat=mat("r89y_glow","#e08a3c","#000000");
 bx(g,0,.07,0,17,.14,12,mat("r89y_gravel","#565a54"));
 bx(g,0,.16,0,13,.08,1.1,slate);
 bx(g,0,.16,0,1.1,.08,9,slate);
 /* main furnace, bellows, anvil, quench trough */
 furnace(g,-5.2,-3.2,1,brick,iron,S.glowMat,steel);
 bx(g,-1.9,.75,-3.6,1.7,.5,1.1,canvas,.3);
 bx(g,-1.9,1.12,-3.6,1.5,.24,.95,wood,.3);
 segment(g,[-2.6,.8,-3.4],[-4.1,.9,-3.2],.07,iron);
 bx(g,-2.4,.45,-.6,.5,.9,.5,darkWood);
 bx(g,-2.4,1.02,-.6,1.35,.26,.42,steel);
 bx(g,-3.25,1.02,-.6,.42,.18,.3,steel,.0);
 bx(g,.6,.42,-3.8,3.2,.6,1.1,slate);
 bx(g,.6,.74,-3.8,2.9,.07,.85,waterM);
 for(var qi=0;qi<3;qi++)
  segment(g,[-.4+qi*.9,.8,-3.8],
   [-.1+qi*.9,1.35,-3.1],.045,iron);
 S.ingots=[];
 for(var bi=0;bi<12;bi++){
  var col=bi%6,row=Math.floor(bi/6);
  S.ingots.push(ingotStack(g,-6.2+col*1.85,
   .9+row*2,steel,iron,amber,bi));}
 bx(g,6.9,.6,4.4,1.6,1.2,2.1,wood,-.12);
 for(var ci=0;ci<4;ci++)
  bx(g,6.9,1.36,3.9+ci*.4,.9,.22,.32,
   ci%2?canvas:rust,ci*.1);
 /* ch2: mould rack, tool wall, scrap bins */
 var st2=stageNode(g,"r89yard_ch2");
 bx(st2,1.8,1.25,-5.15,7,2.5,.16,darkWood);
 for(var fi=0;fi<6;fi++){
  bx(st2,-.9+fi*1.1,1.5,-4.95,.8,1.5,.18,
   fi%2?slate:iron);
  bx(st2,-.9+fi*1.1,1.5,-4.84,.5,1.1,.06,cream);
  segment(st2,[-.9+fi*1.1,.7,-4.9],
   [-.9+fi*1.1,.35,-4.1],.04,steel);}
 bx(st2,7.35,1.3,-1.5,.16,2.6,4.6,olive);
 for(var ti=0;ti<6;ti++){
  segment(st2,[7.2,2.2,-3.3+ti*.72],
   [7.2,1.15,-3.3+ti*.72],.05,ti%2?amber:steel);
  bx(st2,7.2,1.02,-3.3+ti*.72,.14,.24,.3,iron);}
 [-4.8,3.4].forEach(function(x){
  bx(st2,x,.55,5.05,3,.85,1.15,rust);
  bx(st2,x,1.02,5.05,2.7,.12,.9,steel);});
 S.yardStages[2]=st2;
 /* ch3: lit sign, lanterns, heat gauge board */
 var st3=stageNode(g,"r89yard_ch3");
 bx(st3,-7.6,2.5,.4,.16,5,.16,darkWood);
 S.signMat=mat("r89y_sign","#e6d9b8","#000000");
 bx(st3,-7.6,4.55,.4,.1,1.05,3.2,S.signMat);
 bx(st3,-7.52,4.55,.4,.04,.55,2.2,iron);
 bx(st3,-7.6,5.16,.4,.2,.12,3.4,iron);
 [[-7.6,-4.8],[7.6,4.8]].forEach(function(p){
  cy(st3,p[0],1.8,p[1],.15,3.6,iron,10);
  bx(st3,p[0],3.75,p[1],.36,.48,.36,S.signMat);
  bx(st3,p[0],4.06,p[1],.5,.12,.5,iron);});
 bx(st3,7.45,1.15,1.6,.12,2.3,3,slate);
 S.gaugeMat=mat("r89y_gauge","#d58b45","#000000");
 for(var gj=0;gj<4;gj++)
  bx(st3,7.53,1.85-gj*.42,1.6,.04,.2,2.5-gj*.35,
   S.gaugeMat);
 segment(st3,[-7.6,4.9,.4],[7.6,4.1,4.8],.03,iron);
 for(var li=0;li<7;li++)
  bx(st3,-5.2+li*2.05,4.72-li*.11,1.05+li*.56,
   .18,.24,.18,S.signMat);
 S.yardStages[3]=st3;
 /* ch4: second furnace, yard crane, ingot cart */
 var st4=stageNode(g,"r89yard_ch4");
 furnace(st4,5.9,-3.4,.72,brick,iron,S.glowMat,steel);
 bx(st4,0,3.1,4.9,.22,6.2,.22,iron);
 segment(st4,[0,6.1,4.9],[4.6,5.2,1.2],.11,steel);
 segment(st4,[0,6.1,4.9],[-3.4,5.4,4.9],.07,steel);
 segment(st4,[4.6,5.2,1.2],[4.6,2.6,1.2],.035,iron);
 bx(st4,4.6,2.35,1.2,.55,.45,.55,amber);
 bx(st4,-4.4,.55,4.7,2.6,.35,1.4,wood);
 [-5.4,-3.4].forEach(function(x){
  [-.55,.55].forEach(function(dz){
   var wheel=cy(st4,x,.34,4.7+dz,.68,.14,iron,14);
   wheel.rotation.x=Math.PI/2;});});
 for(var ii=0;ii<3;ii++)
  bx(st4,-5+ii*.65,.92,4.7,.55,.3,.9,steel,ii*.08);
 for(var cj=0;cj<4;cj++)
  bx(st4,2.6+cj*1.15,.5,4.55,.95,.85,.95,
   cj%2?canvas:cream,cj*.15);
 S.yardStages[4]=st4;
 /* ch5: beacon post, banner line, finishing bench */
 var st5=stageNode(g,"r89yard_ch5");
 bx(st5,7.6,3.1,-5.1,.14,6.2,.14,darkWood);
 S.beaconMat=mat("r89y_beacon","#d4b96a","#000000");
 bx(st5,7.6,6.55,-5.1,.55,.7,.55,S.beaconMat);
 bx(st5,7.6,7,-5.1,.72,.14,.72,iron);
 segment(st5,[-7.6,5,.4],[7.6,6.2,-5.1],.03,iron);
 for(var fj=0;fj<7;fj++)
  bx(st5,-5+fj*2.05,5.25+fj*.16,-.1-fj*.72,
   .5,.66,.035,fj%2?rust:canvas,fj*.35);
 bx(st5,-.6,.55,-5.35,6.2,.18,1.15,wood);
 [-3.4,-.6,2.2].forEach(function(x){
  bx(st5,x,.28,-5.35,.16,.56,.95,darkWood);});
 for(var bj=0;bj<8;bj++){
  bx(st5,-3.2+bj*.76,.82,-5.35,.58,.2,.34,
   bj%2?steel:amber,bj*.12);
  segment(st5,[-3.2+bj*.76,.92,-5.35],
   [-2.9+bj*.76,1.2,-5],.035,iron);}
 S.yardStages[5]=st5;
 g.position.set(-102,0,-18);g.rotation.y=.55;
 finish(g,true);S.yard=g;refreshYard();}
function refreshYard(forceMetal,forceChapter){
 if(!S.yard)return {parts:0,ingots:0};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 var metal=forceMetal!=null?forceMetal:resNow("metal");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);});
 var ingots=ingotsFor(metal);
 S.ingots.forEach(function(b,i){
  b.setEnabled(i<ingots)});
 S.yardChapter=chapter;S.ingotsOn=ingots;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,ingots:ingots,
  chapter:chapter};}
function buildBridge(){
 if(S.bridge||!window.scene)return;
 var g=new BABYLON.TransformNode("r89bridge",scene);
 var concrete=mat("r89b_conc","#8b8d84"),
  darkConc=mat("r89b_dconc","#5c6058"),
  steel=mat("r89b_steel","#6a7370"),
  iron=mat("r89b_iron","#2e3436"),
  slate=mat("r89b_slate","#3d5a63"),
  olive=mat("r89b_olive","#596348"),
  amber=mat("r89b_amber","#d58b45"),
  rust=mat("r89b_rust","#9a4a32"),
  cream=mat("r89b_cream","#ddd6c2"),
  rock=mat("r89b_rock","#4c4f4a"),
  waterM=mat("r89b_water","#2e4a52");
 for(var ri=0;ri<12;ri++){
  var a=ri/12*Math.PI*2;
  bx(g,Math.cos(a)*34,.55,Math.sin(a)*24,
   4.6,1.6,3.1,rock,a,ri%3*.05);}
 bx(g,0,.25,0,64,.5,44,darkConc);
 bx(g,0,.55,0,58,.12,17,waterM);
 /* piers standing in the channel */
 [-24,-12,0,12,24].forEach(function(x){
  [-3.4,3.4].forEach(function(z){
   bx(g,x,4.4,z,1.5,8.8,1.5,concrete);});
  bx(g,x,8.95,0,2,.7,9.4,concrete);
  segment(g,[x,1.2,-3.4],[x,8.4,3.4],.16,steel);
  segment(g,[x,1.2,3.4],[x,8.4,-3.4],.16,steel);});
 /* deck, rails, truss sides */
 bx(g,0,9.55,0,62,.7,8.6,slate);
 bx(g,0,9.95,0,62,.1,5.6,iron);
 [-4.1,4.1].forEach(function(z){
  bx(g,0,10.65,z,62,.16,.16,steel);
  bx(g,0,14.6,z,62,.24,.24,rust);
  for(var pi=0;pi<14;pi++){
   var x=-29.9+pi*4.6;
   bx(g,x,12.35,z,.2,4.6,.2,steel);
   if(pi<13)segment(g,[x,10.2,z],
    [x+4.6,14.5,z],.11,pi%2?steel:rust);}});
 for(var ci=0;ci<7;ci++)
  bx(g,-27.6+ci*9.2,14.75,0,.3,.3,8.6,iron);
 /* signal gantry and mast light */
 [-4.6,4.6].forEach(function(z){
  bx(g,18,12.4,z,.28,6.2,.28,iron);});
 bx(g,18,15.6,0,.34,.4,9.8,iron);
 [-2.6,0,2.6].forEach(function(z,i){
  bx(g,18.25,15,z,.14,.62,.62,i===1?amber:cream);});
 S.lampMat=mat("r89b_lamp","#e8a08a","#000000");
 bx(g,18,16.25,0,.55,.55,.55,S.lampMat);
 /* keeper sheds, crates, fence line */
 [[-26,11,olive],[26,-11,slate]].forEach(function(s){
  bx(g,s[0],1.9,s[1],7,3.8,5,s[2]);
  var roof=bx(g,s[0],4.05,s[1],7.6,.22,5.6,rust);
  roof.rotation.x=.06;
  bx(g,s[0]-1.8,2.5,s[1]+2.56,1.1,1.2,.1,amber);
  bx(g,s[0]+1.8,2.5,s[1]+2.56,1.1,1.2,.1,cream);
  bx(g,s[0],1.05,s[1]+2.58,1.8,1.9,.1,iron);});
 for(var ki=0;ki<5;ki++)
  cy(g,-19+ki*2,.75,-12,.95,1.5,
   ki%2?slate:steel,12);
 for(var fi=0;fi<18;fi++){
  var fa=fi/18*Math.PI*2;
  bx(g,Math.cos(fa)*30.5,1,Math.sin(fa)*21.5,
   .14,2,.14,darkConc);}
 g.position.set(268,0,72);g.rotation.y=-.42;
 finish(g,true);S.bridge=g;
 S.bridgeParts=g.getChildMeshes().length;}
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r89kit",scene);
 g.parent=truck;
 var steel=mat("r89t_steel","#454e4a"),
  iron=mat("r89t_iron","#2e3436"),
  olive=mat("r89t_olive","#596348"),
  amber=mat("r89t_amber","#d58b45"),
  cream=mat("r89t_cream","#ddd6c2"),
  slate=mat("r89t_slate","#3d5a63"),
  rust=mat("r89t_rust","#9a4a32"),
  canvas=mat("r89t_canvas","#8a7f63"),
  wood=mat("r89t_wood","#7a5c3a");
 /* ch4: roof basket, side toolboxes, running boards */
 var st4=stageNode(g,"r89kit_ch4");
 bx(st4,0,2.28,-.5,1.85,.09,2.5,iron);
 [-.92,.92].forEach(function(x){
  bx(st4,x,2.58,-.5,.06,.1,2.5,steel);
  for(var ui=0;ui<4;ui++)
   bx(st4,x,2.44,-1.6+ui*.74,.06,.36,.06,steel);});
 [-1.72,.72].forEach(function(z){
  bx(st4,0,2.58,z,1.85,.1,.06,steel);});
 bx(st4,-.45,2.5,-1.1,.8,.36,.9,olive,.08);
 bx(st4,.5,2.47,-.1,.72,.3,.8,canvas,-.06);
 [-1,1].forEach(function(side){
  bx(st4,side*1.18,.82,-1.55,.34,.62,1.25,olive);
  bx(st4,side*1.18,1.18,-1.55,.38,.1,1.32,iron);
  [-1.95,-1.15].forEach(function(z){
   bx(st4,side*1.37,.95,z,.04,.2,.14,amber);});
  bx(st4,side*1.16,.42,.55,.42,.09,2.1,steel);
  [-.25,.55,1.35].forEach(function(z){
   segment(st4,[side*.95,.55,z],
    [side*1.16,.44,z],.045,iron);});
  bx(st4,side*1.05,.5,-2.55,.08,.72,.5,rust,
   0,side*.1);});
 S.kitStages[4]=st4;
 /* ch6: bed canopy frame, rear work lights, ladder */
 var st6=stageNode(g,"r89kit_ch6");
 [-.88,.88].forEach(function(x){
  [-2.55,-.75].forEach(function(z){
   segment(st6,[x,1.15,z],[x,2.62,z],.055,steel);});
  bx(st6,x,2.66,-1.65,.08,.08,1.95,iron);});
 [-2.55,-.75].forEach(function(z){
  bx(st6,0,2.66,z,1.85,.08,.08,iron);});
 var canopy=bx(st6,0,2.76,-1.65,1.95,.07,2,canvas);
 canopy.rotation.x=.035;
 [-.6,0,.6].forEach(function(x){
  bx(st6,x,2.82,-1.65,.09,.05,1.9,olive);});
 bx(st6,0,2.42,-2.68,1.7,.13,.16,iron);
 S.kitLampMat=mat("r89t_lamp","#f2d49a","#000000");
 [-.63,-.21,.21,.63].forEach(function(x,i){
  bx(st6,x,2.42,-2.8,.3,.24,.09,
   i%2?S.kitLampMat:amber);
  bx(st6,x,2.58,-2.72,.34,.06,.24,iron);});
 segment(st6,[.62,.35,-2.86],[.62,2.3,-2.86],
  .045,steel);
 segment(st6,[1.02,.35,-2.86],[1.02,2.3,-2.86],
  .045,steel);
 for(var ri=0;ri<5;ri++)
  bx(st6,.82,.62+ri*.4,-2.86,.42,.055,.055,iron);
 bx(st6,-.72,.95,-2.82,.72,.85,.1,wood);
 bx(st6,-.72,.95,-2.9,.44,.5,.04,cream);
 S.kitStages[6]=st6;
 finish(g,false);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,basket:false,canopy:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[4])S.kitStages[4].setEnabled(chapter>=4);
 if(S.kitStages[6])S.kitStages[6].setEnabled(chapter>=6);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  basket:chapter>=4,canopy:chapter>=6,
  chapter:chapter};}
function medbayReadout(type,dist){
 if(type!=="medbay")return null;
 dist=Math.max(0,Number(dist)||0);
 var band=dist<=10?"close":dist<=20?"good":"far";
 var text=band==="close"?
  "medbay · "+Math.round(dist)+
   "m from the core, wounded reach it fast":
  band==="good"?
  "medbay · "+Math.round(dist)+
   "m from the core, clear of the fight, short carry":
  "medbay · "+Math.round(dist)+
   "m from the core, a long crawl when it matters";
 return {band:band,dist:Math.round(dist),text:text};}
function medbayEl(){
 var el=document.getElementById("r89medbay");
 if(!el){el=document.createElement("div");
  el.id="r89medbay";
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
function medbayTick(){
 var el=medbayEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.medbay&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var dist=Math.hypot((ghost.x||0)-4,(ghost.z||0)+3);
 var r=medbayReadout(ghost.type,dist);
 if(!r){el.style.opacity="0";return}
 var colour=r.band==="close"?"#8da77c":
  r.band==="good"?"#d4b96a":"#bc5146";
 var html="<b style='color:"+colour+"'>Medbay</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastMedbayHTML){
  el.innerHTML=html;S.lastMedbayHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x+102,PL.z+18);
  var cy2=dy>170;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.bridge){var dt=Math.hypot(PL.x-268,PL.z-72);
  var ct=dt>430;if(ct!==S.bridgeCulled){
   S.bridgeCulled=ct;
   S.bridge.setEnabled(!ct);}}}
function yardTick(now){
 var dark=isDark()&&!extrasOff();
 if(S.glowMat)S.glowMat.emissiveColor=
  dark?new BABYLON.Color3(.72,.36,.1):
  new BABYLON.Color3(.3,.14,.04);
 if(S.signMat)S.signMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.62,.56,.4):
  new BABYLON.Color3(0,0,0);
 if(S.gaugeMat)S.gaugeMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.68,.4,.16):
  new BABYLON.Color3(0,0,0);
 if(S.beaconMat)S.beaconMat.emissiveColor=
  dark&&S.beacon&&S.yardChapter>=5&&
  Math.floor(now/2000)%2===0?
  new BABYLON.Color3(.75,.58,.28):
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
 var d=Math.hypot(PL.x+102,PL.z+18);
 if(d<18&&now-S.lastSoundAt>30000){
  S.lastSoundAt=now;
  playSample("fire",clamp(.3-d*.014,.05,.3));}
 var dt=Math.hypot(PL.x-268,PL.z-72);
 if(dt<90&&now-S.lastBridgeAt>34000){
  S.lastBridgeAt=now;
  playSample("creak",clamp(.24-dt*.0022,.05,.24));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)medbayTick();}
 catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF88&&
      DF88.state().ready))return;
 S.ready=true;
 buildYard();buildBridge();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.bridge)buildBridge();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF89B={refreshYard:refreshYard,
 ingotsFor:ingotsFor,refreshKit:refreshKit,
 medbayReadout:medbayReadout,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","medbay","kitOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();},
 state:function(){return {ready:S.ready,
  yard:!!S.yard,yardParts:S.yardParts,
  yardChapter:S.yardChapter,ingotsOn:S.ingotsOn,
  yardCulled:S.yardCulled,bridge:!!S.bridge,
  bridgeParts:S.bridgeParts,
  bridgeCulled:S.bridgeCulled,
  kit:!!S.kit,kitParts:S.kitParts,
  kitChapter:S.kitChapter,errors:S.errors};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 89 wiring: panel section, R89 save trailer, proof. */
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
function aState(){try{return window.DF89A?DF89A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF89B?DF89B.state():{}}
 catch(e){return {}}}
var EXPECTED=["~R40~","~R42~","~R45~","~R48~","~R50~",
 "~R51~","~R52~","~R53~","~R54~","~R55~","~R56~",
 "~R57~","~R58~","~R59~","~R60~","~R61~","~R62~",
 "~R63~","~R64~","~R65~","~R66~","~R67~","~R68~",
 "~R69~","~R70~","~R71~","~R72~","~R73~","~R74~",
 "~R75~","~R76~","~R77~","~R78~","~R79~","~R80~",
 "~R81~","~R82~","~R83~","~R84~","~R85~","~R86~",
 "~R87~","~R88~","~R89~"];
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
 var finalOk=false,tail=code.split("~R89~");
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
 return "<div id='"+idPrefix+"89' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>FIRST WATCH · FOUNDRY YARD "+
  "· TRESTLE BRIDGE · ROUND 89</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "First-watch plate "+
  (a.watch?"ON":"OFF")+
  " · shown "+(a.watchShown||0)+" first watches"+
  (a.lastWatchText?" · "+esc(a.lastWatchText):"")+
  (a.watchVisible?", showing now":"")+"<br>"+
  "Level-up checkpoint "+
  (a.levelSave?"ON":"OFF")+" · "+
  (a.levelSaves||0)+" saved"+
  (a.levelPending?", one pending":"")+"<br>"+
  "Laptop wake guard "+(a.wake?"ON":"OFF")+
  " · "+(a.wakeSettles||0)+" wake settles"+
  (a.lastWakeText?"<br>"+esc(a.lastWakeText):"")+
  "<br>Foundry yard chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.ingotsOn||0)+
  "/12 ingot stacks poured (stored metal)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Trestle bridge east horizon · "+
  (b.bridgeParts||0)+" parts, truss sides, piers, "+
  "signal gantry, mast light "+(a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, roof basket at chapter 4, canopy at 6, "+
  "now chapter "+Math.max(1,b.kitChapter||1)+"<br>"+
  "Medbay whisper "+(a.medbay?"ON":"OFF")+
  " while placing a medbay<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r89='watch'>Watch plate "+
  (a.watch?"off":"on")+"</button>"+
  "<button data-r89='levelSave'>Level checkpoint "+
  (a.levelSave?"off":"on")+"</button>"+
  "<button data-r89='wake'>Wake guard "+
  (a.wake?"off":"on")+"</button>"+
  "<button data-r89='wakecheck'>Check wake guard</button>"+
  "<button data-r89='sounds'>Foundry sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r89='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r89='medbay'>Medbay whisper "+
  (a.medbay?"off":"on")+"</button>"+
  "<button data-r89='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r89='copyreport'>Copy round 89 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r89]").forEach(
  function(btn){var act=btn.getAttribute("data-r89");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="wakecheck"){
     if(window.DF89A)DF89A.wakeCheck(true);
     refreshSections();return;}
    if(act==="copyreport"){
     if(window.DF89A)DF89A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF89A)DF89A.setPrefs(next);
    if(window.DF89B)DF89B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"89"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"89");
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
 return {v:1,watch:!!a.watch,
  levelSave:!!a.levelSave,wake:!!a.wake,
  sounds:!!a.sounds,beacon:!!a.beacon,
  medbay:!!a.medbay,kitOn:!!a.kitOn,
  levelSaves:a.levelSaves||0,
  watchShown:a.watchShown||0,
  wakeSettles:a.wakeSettles||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF89A)DF89A.setPrefs(data);
 if(window.DF89B)DF89B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF88&&DF88.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R89~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R89~");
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
     "the Round 89 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF88&&
      DF88.state().ready&&window.DF89A&&window.DF89B&&
      DF89B.state().ready))return;
 S.ready=true;
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF89A)DF89A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest89/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("first-watch-plate",function(){
  var thin=DF89A.watchDecision(1,"night",20,1,90,
   true,false);
  var held=DF89A.watchDecision(1,"night",60,5,90,
   true,false);
  var hurt=DF89A.watchDecision(1,"night",60,5,30,
   true,false);
  var late=DF89A.watchDecision(1,"night",140,1,90,
   true,false);
  var day2=DF89A.watchDecision(2,"night",20,1,90,
   true,false);
  var dusk=DF89A.watchDecision(1,"dusk",20,1,90,
   true,false);
  return thin.show&&held.show&&hurt.show&&
   hurt.text.indexOf("core is hurt")>=0&&
   !late.show&&!day2.show&&!dusk.show?
   "Night 1 only, line strength in the title, "+
   "core warning overrides, then it leaves":false;});
 step("level-checkpoint",function(){
  var none=DF89A.levelDecision(3,3,true,false,false);
  var due=DF89A.levelDecision(4,3,true,false,false);
  var busy=DF89A.levelDecision(5,3,true,false,true);
  var susp=DF89A.levelDecision(5,3,true,true,false);
  return !none.save&&due.save&&!busy.save&&
   busy.postpone&&!susp.save&&susp.postpone?
   "a new level saves, busy and suspended "+
   "postpone instead of dropping it":false;});
 step("laptop-wake-guard",function(){
  var brief=DF89A.wakeDecision(8000,true);
  var away=DF89A.wakeDecision(120000,true);
  var long=DF89A.wakeDecision(1800000,true);
  var sleep=DF89A.wakeDecision(10800000,true);
  var menu=DF89A.wakeDecision(1800000,false);
  return !brief.settle&&away.settle&&
   away.band==="away"&&long.settle&&
   long.band==="long"&&sleep.band==="long sleep"&&
   !menu.settle?
   sleep.text+" · brief tab flips stay quiet, "+
   "real returns autosave":false;});
 step("foundry-yard",function(){
  var f1=DF89B.refreshYard(0,1);
  var f3=DF89B.refreshYard(19,3);
  var f5=DF89B.refreshYard(48,5);
  DF89B.refreshYard();
  var b=DF89B.state();
  return b.yard&&f5.parts>=110&&
   f1.ingots===0&&f3.ingots===7&&f5.ingots===12&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   f5.parts+" parts at full pour, ingot stacks track "+
   "stored metal 0/7/12, chapters 2-5 add stages":false;});
 step("trestle-bridge",function(){
  var b=DF89B.state();
  return b.bridge&&b.bridgeParts>=110?
   b.bridgeParts+" parts east horizon, piers, truss "+
   "sides, signal gantry, mast light":
   false;});
 step("truck-kit",function(){
  var t1=DF89B.refreshKit(1);
  var t4=DF89B.refreshKit(4);
  var t6=DF89B.refreshKit(6);
  DF89B.refreshKit();
  var b=DF89B.state();
  return b.kit&&b.kitParts>=40&&
   !t1.basket&&t4.basket&&!t4.canopy&&t6.canopy&&
   t6.parts>t4.parts&&t4.parts>t1.parts?
   b.kitParts+" parts on the truck; roof basket at "+
   "chapter 4, canopy at 6":false;});
 step("medbay-whisper",function(){
  var close=DF89B.medbayReadout("medbay",6);
  var good=DF89B.medbayReadout("medbay",15);
  var far=DF89B.medbayReadout("medbay",28);
  var wall=DF89B.medbayReadout("wall",15);
  return close.band==="close"&&good.band==="good"&&
   far.band==="far"&&wall===null?
   close.text+" | "+far.text+
   "; silent for other builds":false;});
 step("export-chain-r89",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R89 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r89proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 89 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 89\n"+JSON.stringify(DF89.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF89={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,watch:a.watch,
   watchVisible:a.watchVisible,
   watchShown:a.watchShown,
   levelSaves:a.levelSaves,
   wakeSettles:a.wakeSettles,
   lastWakeText:a.lastWakeText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,ingotsOn:b.ingotsOn,
   yardCulled:b.yardCulled,bridge:b.bridge,
   bridgeParts:b.bridgeParts,
   bridgeCulled:b.bridgeCulled,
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
/* Round 90: second-morning plate, kill-milestone
   checkpoint autosave, laptop fullscreen guard. DF90A. */
(function(){
"use strict";
var S={ready:false,errors:0,morning:true,
 killSave:true,fullGuard:true,sounds:true,
 beacon:true,kitchen:true,kitOn:true,
 killSaves:0,morningShown:0,fullSettles:0,
 morningSince:0,wasMorning:false,morningVisible:false,
 morningCounted:false,lastSavedMilestone:-1,
 pendingAt:0,wasFull:false,lastFullText:"",
 lastMorningText:""};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r90")||"null");
 if(p){["morning","killSave","fullGuard","sounds",
  "beacon","kitchen","kitOn"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["killSaves","morningShown","fullSettles"].forEach(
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
 "deadfrequency.r90",JSON.stringify({
  morning:S.morning,killSave:S.killSave,
  fullGuard:S.fullGuard,sounds:S.sounds,
  beacon:S.beacon,kitchen:S.kitchen,
  kitOn:S.kitOn,killSaves:S.killSaves,
  morningShown:S.morningShown,
  fullSettles:S.fullSettles}))}catch(e){}}
function refreshSections(){try{if(window.DF90&&
 DF90.refreshSections)DF90.refreshSections()}catch(e){}}
/* ===== second morning: you lived, now rebuild ===== */
function morningDecision(day,phase,elapsed,built,
 corePct,kills,playing,busy){
 if(!playing)return {show:false,reason:"not in a run"};
 if(day!==2)return {show:false,reason:"second morning only"};
 if(phase!=="day")
  return {show:false,reason:"morning only"};
 if(busy)return {show:false,reason:"sheet or modal open"};
 if(elapsed>100)
  return {show:false,reason:"morning window closed"};
 built=Math.max(0,Number(built)||0);
 kills=Math.max(0,Number(kills)||0);
 corePct=clamp(Number(corePct)||0,0,100);
 var title=corePct<45?
  "Core hurt · repair before you roam":
  built<4?"Thin line held · thicken it today":
  "Line held · "+kills+" down, yard standing";
 var text=corePct<45?
  "Patch the core first, then walk the fence. "+
   "Tonight hits a repaired yard or it hits a grave.":
  built<4?
  "Loot close, build the second layer, and be home "+
   "before the light goes. Day 2 is for depth.":
  "Repair, restock, push one street farther than "+
   "yesterday. Keep the return trip in daylight.";
 return {show:true,title:title,text:text};}
function morningEl(){
 var el=document.getElementById("r90morning");
 if(!el){el=document.createElement("div");
  el.id="r90morning";el.setAttribute("aria-hidden","true");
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
 var inMorning=playing&&G.day===2&&G.phase==="day";
 if(inMorning&&!S.wasMorning){
  S.morningSince=Date.now();S.morningCounted=false;}
 S.wasMorning=inMorning;
 if(!playing){el.style.opacity="0";
  S.morningVisible=false;return;}
 var elapsed=S.morningSince?
  (Date.now()-S.morningSince)/1000:999;
 var corePct=G.coreMax?
  (G.coreHP||0)/G.coreMax*100:100;
 var d=morningDecision(G.day,G.phase,elapsed,
  G.builtCount||0,corePct,G.kills||0,true,
  !!(G.sheetOpen||G.modalOpen));
 if(!S.morning||!d.show){el.style.opacity="0";
  S.morningVisible=false;return;}
 var html="<b style='color:#d4b96a;"+
  "letter-spacing:.14em;text-transform:uppercase;"+
  "font-family:'Barlow Condensed',sans-serif;"+
  "font-size:13px'>Second morning · "+
  esc(d.title)+"</b><br>"+esc(d.text);
 if(el.innerHTML!==html)el.innerHTML=html;
 if(!S.morningCounted){
  S.morningCounted=true;S.morningShown++;
  S.lastMorningText=d.title;storePrefs();
  playSample("wind",.12);}
 el.style.opacity=".94";S.morningVisible=true;}
/* ===== kill milestone: every 25 down is worth keeping ===== */
function milestoneFor(kills){
 kills=Math.max(0,Number(kills)||0);
 return Math.floor(kills/25)*25;}
function killDecision(kills,lastSaved,playing,
 suspended,busy){
 var milestone=milestoneFor(kills);
 lastSaved=Math.max(0,Number(lastSaved)||0);
 if(!playing)return {save:false,reason:"not in a run",
  milestone:milestone};
 if(milestone<=0||milestone<=lastSaved)
  return {save:false,reason:"no new milestone",
   milestone:milestone};
 if(suspended)return {save:false,postpone:true,
  reason:"kill checkpoint postponed, autosave suspended",
  milestone:milestone};
 if(busy)return {save:false,postpone:true,
  reason:"kill checkpoint postponed, sheet or modal open",
  milestone:milestone};
 return {save:true,reason:milestone+" kills reached",
  milestone:milestone};}
function killTick(){
 if(!(window.G&&G.playing))return;
 var kills=Math.max(0,Number(G.kills)||0);
 var milestone=milestoneFor(kills);
 if(S.lastSavedMilestone<0){
  S.lastSavedMilestone=milestone;return;}
 if(milestone<S.lastSavedMilestone)
  S.lastSavedMilestone=milestone;
 var busy=!!(G.sheetOpen||G.modalOpen);
 var suspended=false;
 try{suspended=!!(window.DF42&&
  DF42.state().suspended)}catch(e){}
 var now=Date.now();
 var d=killDecision(kills,S.lastSavedMilestone,true,
  suspended,busy);
 if(!S.killSave){S.pendingAt=0;
  if(d.save)S.lastSavedMilestone=milestone;return;}
 if(d.save&&!S.pendingAt)S.pendingAt=now+1500;
 if(S.pendingAt&&now>=S.pendingAt){
  var d2=killDecision(kills,S.lastSavedMilestone,true,
   suspended,busy);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("kill-milestone")!==false)}catch(e){}
   if(ok){S.killSaves++;
    S.lastSavedMilestone=d2.milestone;
    S.pendingAt=0;playSample("clink3",.18);
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+3000;
  else S.pendingAt=0;}}
/* ===== laptop fullscreen guard: resize never eats a run ===== */
function fullDecision(isFull,wasFull,playing){
 if(!!isFull===!!wasFull)
  return {settle:false,changed:false,
   text:"fullscreen unchanged"};
 var text=isFull?
  "Entered fullscreen. Autosave settled; the HUD "+
   "reflows to the bigger frame.":
  "Left fullscreen. Autosave settled; click the "+
   "yard to take the mouse back.";
 return {settle:!!playing,changed:true,
  entered:!!isFull,text:text};}
function fullCheck(force){
 var isFull=!!document.fullscreenElement;
 var d={full:isFull,text:S.lastFullText||
  (isFull?"in fullscreen; leaving it autosaves first":
   "windowed; entering or leaving fullscreen "+
   "autosaves on the settle")};
 if(force&&window.toast)toast(
  "<b>Fullscreen guard.</b><br>"+esc(d.text),5600);
 return d;}
function onFullChange(){
 var isFull=!!document.fullscreenElement;
 var d=fullDecision(isFull,S.wasFull,
  !!(window.G&&G.playing));
 S.wasFull=isFull;
 if(!S.fullGuard||!d.settle)return;
 var saved=false;
 try{saved=!!(window.DF42&&
  DF42.autosave("fullscreen-settle")!==false)}catch(e){}
 S.fullSettles++;S.lastFullText=d.text;
 storePrefs();
 if(!d.entered&&window.toast){
  playSample("ui-switch7",.26);
  toast("<b>Fullscreen settled.</b><br>"+esc(d.text)+
   (saved?"":" Autosave was refused; quick-save "+
    "with F5."),6400);}
 refreshSections();}
try{document.addEventListener("fullscreenchange",
  onFullChange);
 S.wasFull=!!document.fullscreenElement;}
catch(e){}
function copyReport(){
 var a=window.DF90A?DF90A.state():{};
 var b=window.DF90B?DF90B.state():{};
 var text="Dead Frequency round 90 report\n"+
  "Second-morning plate "+
  (a.morning?"on":"off")+", shown "+
  (a.morningShown||0)+" second mornings"+
  (a.lastMorningText?" ("+a.lastMorningText+")":"")+
  "\nKill-milestone checkpoints saved: "+
  (a.killSaves||0)+" (every 25 kills)\n"+
  "Laptop fullscreen guard "+
  (a.fullGuard?"on":"off")+", "+(a.fullSettles||0)+
  " fullscreen settles"+(a.lastFullText?
  " ("+a.lastFullText+")":"")+
  "\nHerb barn chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.bundlesOn||0)+
  "/12 herb bundles hung (stored meds)\n"+
  "Drive-in screen parts: "+(b.screenParts||0)+"\n"+
  "Truck kit parts: "+(b.kitParts||0)+
  ", brush guard at chapter 3, expedition cage at 7\n"+
  "Kitchen whisper while placing a kitchen\n"+
  "Local, unpushed. No push.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 90 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}
function tick(){morningTick();killTick();}
window.DF90A={morningDecision:morningDecision,
 killDecision:killDecision,milestoneFor:milestoneFor,
 fullDecision:fullDecision,fullCheck:fullCheck,
 copyReport:copyReport,tick:tick,
 setPrefs:function(p){if(!p)return;
  ["morning","killSave","fullGuard","sounds",
   "beacon","kitchen","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["killSaves","morningShown","fullSettles"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(!S.morning){var el=document.getElementById(
   "r90morning");if(el)el.style.opacity="0";}
  storePrefs();},
 state:function(){return {morning:S.morning,
  killSave:S.killSave,fullGuard:S.fullGuard,
  sounds:S.sounds,beacon:S.beacon,
  kitchen:S.kitchen,kitOn:S.kitOn,
  morningVisible:S.morningVisible,
  morningShown:S.morningShown,
  lastMorningText:S.lastMorningText||null,
  killSaves:S.killSaves,
  killPending:!!S.pendingAt,
  fullSettles:S.fullSettles,
  lastFullText:S.lastFullText||null,
  errors:S.errors};}};
})();
;
/* Round 90 continued: herb barn, drive-in screen,
   truck brush-guard/expedition kit, kitchen whisper. DF90B. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 kitchen:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,bundles:[],bundlesOn:-1,
 signMat:null,gaugeMat:null,beaconMat:null,glowMat:null,
 yardCulled:false,screen:null,screenParts:0,
 screenCulled:false,lampMat:null,screenMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 kitLampMat:null,lastKitchenHTML:"",lastSoundAt:0,
 lastScreenAt:0,frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r90")||"null");
 if(p)["sounds","beacon","kitchen","kitOn"]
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
 var b=BABYLON.MeshBuilder.CreateBox("r90bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r90cy",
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
    if(m.metadata!=="r90moving")
     m.freezeWorldMatrix();}
  }catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){return m.isEnabled()}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
function herbBundle(parent,x,z,olive,canvas,amber,seed){
 var n=stageNode(parent,"r90bundle");
 n.position.set(x,0,z);
 bx(n,0,1.55,0,.07,1.5,.07,canvas);
 cy(n,0,.62,0,.52,1.05,olive,10,.2);
 cy(n,0,.98,0,.4,.34,amber,10,.3);
 bx(n,0,.18,0,.62,.14,.62,canvas,seed*.14);
 return n;}
function bundlesFor(meds){var n=Number(meds)||0;
 return n>=36?12:n>=30?11:n>=25?10:n>=21?9:
  n>=17?8:n>=14?7:n>=11?6:n>=8?5:n>=6?4:
  n>=4?3:n>=2?2:n>0?1:0;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r90yard",scene);
 var wood=mat("r90y_wood","#7a5c3a"),
  darkWood=mat("r90y_dwood","#54402a"),
  steel=mat("r90y_steel","#6a7370"),
  iron=mat("r90y_iron","#2e3436"),
  olive=mat("r90y_olive","#596348"),
  sage=mat("r90y_sage","#8da77c"),
  cream=mat("r90y_cream","#ddd6c2"),
  amber=mat("r90y_amber","#d58b45"),
  slate=mat("r90y_slate","#3d5a63"),
  rust=mat("r90y_rust","#9a4a32"),
  canvas=mat("r90y_canvas","#8a7f63"),
  glassM=mat("r90y_glass","#789eae");
 S.glowMat=mat("r90y_glow","#a8c48a","#000000");
 bx(g,0,.07,0,17,.14,12,mat("r90y_gravel","#565a54"));
 bx(g,0,.16,0,13,.08,1.1,slate);
 bx(g,0,.16,0,1.1,.08,9,slate);
 /* open barn: posts, roof, hanging rail, sorting table */
 [[-6.4,-4.4],[6.4,-4.4],[-6.4,4.4],[6.4,4.4],
  [0,-4.4],[0,4.4]].forEach(function(p){
  bx(g,p[0],2.1,p[1],.24,4.2,.24,darkWood);});
 var roofL=bx(g,-3.3,4.85,0,7.4,.16,10.4,rust);
 roofL.rotation.z=.24;
 var roofR=bx(g,3.3,4.85,0,7.4,.16,10.4,rust);
 roofR.rotation.z=-.24;
 bx(g,0,5.75,0,.5,.3,10.4,iron);
 bx(g,0,3.6,-4.4,13,.14,.14,wood);
 bx(g,0,3.6,4.4,13,.14,.14,wood);
 bx(g,-4.6,.55,-3.4,4.6,.18,1.5,wood);
 [-6.4,-4.6,-2.8].forEach(function(x){
  bx(g,x,.27,-3.4,.16,.54,1.2,darkWood);});
 for(var ji=0;ji<6;ji++){
  cy(g,-6.2+ji*.72,.92,-3.4,.34,.55,
   ji%2?glassM:sage,10);
  bx(g,-6.2+ji*.72,1.24,-3.4,.38,.09,.38,iron);}
 bx(g,4.8,.6,-3.6,3.4,.9,1.6,olive);
 bx(g,4.8,1.1,-3.6,3.1,.12,1.35,canvas);
 S.bundles=[];
 for(var bi=0;bi<12;bi++){
  var col=bi%6,row=Math.floor(bi/6);
  S.bundles.push(herbBundle(g,-5.4+col*2.15,
   .2+row*2.6,sage,canvas,amber,bi));}
 /* ch2: drying racks, mortar bench, crate wall */
 var st2=stageNode(g,"r90yard_ch2");
 [-7.3,7.3].forEach(function(x){
  bx(st2,x,1.5,-1,.14,3,6.4,darkWood);
  for(var ri=0;ri<4;ri++){
   bx(st2,x,2.55-ri*.62,-1,.1,.1,6,wood);
   for(var hi=0;hi<5;hi++)
    cy(st2,x,2.2-ri*.62,-3.3+hi*1.15,.36,.6,
     hi%2?sage:olive,8,.16);}});
 bx(st2,0,.55,-5.15,5.4,.18,1.1,wood);
 [-2.2,0,2.2].forEach(function(x){
  bx(st2,x,.27,-5.15,.16,.54,.9,darkWood);
  cy(st2,x,.82,-5.15,.62,.36,slate,12,.44);
  segment(st2,[x,.95,-5.15],[x+.4,1.3,-4.9],.05,steel);});
 for(var ci=0;ci<5;ci++)
  bx(st2,-5.6+ci*1.5,.5,5.15,1.25,.9,1,
   ci%2?canvas:cream,ci*.12);
 S.yardStages[2]=st2;
 /* ch3: lit sign, lanterns, tincture shelf */
 var st3=stageNode(g,"r90yard_ch3");
 bx(st3,-7.6,2.5,.4,.16,5,.16,darkWood);
 S.signMat=mat("r90y_sign","#cfe0c8","#000000");
 bx(st3,-7.6,4.55,.4,.1,1.05,3.2,S.signMat);
 bx(st3,-7.52,4.55,.4,.04,.55,2.2,iron);
 bx(st3,-7.6,5.16,.4,.2,.12,3.4,iron);
 [[-7.6,-4.8],[7.6,4.8]].forEach(function(p){
  cy(st3,p[0],1.8,p[1],.15,3.6,iron,10);
  bx(st3,p[0],3.75,p[1],.36,.48,.36,S.signMat);
  bx(st3,p[0],4.06,p[1],.5,.12,.5,iron);});
 bx(st3,7.45,1.35,2.2,.14,2.7,3.4,slate);
 S.gaugeMat=mat("r90y_gauge","#a8c48a","#000000");
 for(var sj=0;sj<3;sj++){
  bx(st3,7.53,.75+sj*.75,2.2,.05,.1,3,wood);
  for(var bj=0;bj<5;bj++)
   cy(st3,7.56,1.02+sj*.75,1.05+bj*.58,.3,.44,
    bj%2?S.gaugeMat:glassM,8);}
 segment(st3,[-7.6,4.9,.4],[7.6,4.1,4.8],.03,iron);
 for(var li=0;li<7;li++)
  bx(st3,-5.2+li*2.05,4.72-li*.11,1.05+li*.56,
   .18,.24,.18,S.signMat);
 S.yardStages[3]=st3;
 /* ch4: copper still, press, barrel row */
 var st4=stageNode(g,"r90yard_ch4");
 cy(st4,5.6,.8,-.6,1.9,1.6,rust,16);
 cy(st4,5.6,1.95,-.6,1.5,.8,amber,16,.6);
 segment(st4,[5.6,2.35,-.6],[3.9,2.9,-.6],.09,steel);
 segment(st4,[3.9,2.9,-.6],[3.9,1.5,-.6],.07,steel);
 cy(st4,3.9,.75,-.6,1,1.5,slate,12);
 bx(st4,5.6,.32,-.6,2.2,.24,2.2,iron);
 bx(st4,5.6,.62,.62,.7,.4,.08,S.glowMat);
 bx(st4,-5.8,1.1,3.2,.24,2.2,.24,darkWood);
 bx(st4,-3.4,1.1,3.2,.24,2.2,.24,darkWood);
 bx(st4,-4.6,2.25,3.2,2.9,.22,.5,wood);
 cy(st4,-4.6,1.35,3.2,.5,1.4,steel,12);
 bx(st4,-4.6,.5,3.2,1.5,.7,1.1,olive);
 for(var ki=0;ki<4;ki++)
  cy(st4,-1.5+ki*1.35,.75,5.1,.95,1.5,
   ki%2?wood:olive,12);
 S.yardStages[4]=st4;
 /* ch5: beacon post, banner line, remedy bench */
 var st5=stageNode(g,"r90yard_ch5");
 bx(st5,7.6,3.1,-5.1,.14,6.2,.14,darkWood);
 S.beaconMat=mat("r90y_beacon","#a8c48a","#000000");
 bx(st5,7.6,6.55,-5.1,.55,.7,.55,S.beaconMat);
 bx(st5,7.6,7,-5.1,.72,.14,.72,iron);
 segment(st5,[-7.6,5,.4],[7.6,6.2,-5.1],.03,iron);
 for(var fj=0;fj<7;fj++)
  bx(st5,-5+fj*2.05,5.25+fj*.16,-.1-fj*.72,
   .5,.66,.035,fj%2?sage:canvas,fj*.35);
 bx(st5,-.6,.55,-5.35,6.2,.18,1.15,wood);
 [-3.4,-.6,2.2].forEach(function(x){
  bx(st5,x,.28,-5.35,.16,.56,.95,darkWood);});
 for(var mj=0;mj<8;mj++){
  cy(st5,-3.2+mj*.76,.86,-5.35,.34,.46,
   mj%2?glassM:S.glowMat,8);
  bx(st5,-3.2+mj*.76,1.13,-5.35,.38,.08,.38,iron);}
 S.yardStages[5]=st5;
 g.position.set(-116,0,16);g.rotation.y=.6;
 finish(g,true);S.yard=g;refreshYard();}
function refreshYard(forceMeds,forceChapter){
 if(!S.yard)return {parts:0,bundles:0};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 var meds=forceMeds!=null?forceMeds:resNow("meds");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);});
 var bundles=bundlesFor(meds);
 S.bundles.forEach(function(b,i){
  b.setEnabled(i<bundles)});
 S.yardChapter=chapter;S.bundlesOn=bundles;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,bundles:bundles,
  chapter:chapter};}
function buildScreen(){
 if(S.screen||!window.scene)return;
 var g=new BABYLON.TransformNode("r90screen",scene);
 var concrete=mat("r90s_conc","#8b8d84"),
  darkConc=mat("r90s_dconc","#5c6058"),
  steel=mat("r90s_steel","#6a7370"),
  iron=mat("r90s_iron","#2e3436"),
  slate=mat("r90s_slate","#3d5a63"),
  olive=mat("r90s_olive","#596348"),
  amber=mat("r90s_amber","#d58b45"),
  rust=mat("r90s_rust","#9a4a32"),
  cream=mat("r90s_cream","#ddd6c2"),
  rock=mat("r90s_rock","#4c4f4a"),
  canvas=mat("r90s_canvas","#8a7f63");
 for(var ri=0;ri<12;ri++){
  var a=ri/12*Math.PI*2;
  bx(g,Math.cos(a)*36,.55,Math.sin(a)*26,
   4.6,1.6,3.1,rock,a,ri%3*.05);}
 bx(g,0,.25,0,68,.5,48,darkConc);
 bx(g,0,.55,-6,56,.12,30,slate);
 /* screen tower: legs, braces, face, torn corner */
 [-13,-4.5,4.5,13].forEach(function(x){
  bx(g,x,7,-18,.6,14,.6,steel);
  segment(g,[x,.4,-14.5],[x,13.4,-18],.14,iron);});
 bx(g,0,15.5,-18,34,13,.5,iron);
 S.screenMat=mat("r90s_face","#e8e2d0","#000000");
 bx(g,0,15.5,-17.68,32.4,11.6,.14,S.screenMat);
 bx(g,-9,18.6,-17.55,7,3.4,.06,canvas,.06);
 bx(g,11.5,12.2,-17.55,4.6,2.6,.06,rust,-.05);
 bx(g,0,22.4,-18,35,.7,.9,rust);
 for(var si=0;si<9;si++)
  bx(g,-14.4+si*3.6,22.95,-18,.5,.45,.5,
   si%2?amber:cream);
 S.lampMat=mat("r90s_lamp","#e8a08a","#000000");
 bx(g,0,23.6,-18,.7,.7,.7,S.lampMat);
 segment(g,[-13,13.8,-18],[13,13.8,-18],.12,steel);
 segment(g,[-13,1,-18],[13,13.8,-18],.1,iron);
 segment(g,[13,1,-18],[-13,13.8,-18],.1,iron);
 /* speaker posts in rows, car silhouettes */
 for(var row=0;row<3;row++){
  for(var col=0;col<6;col++){
   var px=-20+col*8,pz=-6+row*9;
   cy(g,px,.85,pz,.14,1.7,iron,8);
   bx(g,px,1.85,pz,.42,.55,.3,steel);
   if((row+col)%2===0){
    bx(g,px+2.6,.62,pz+2.2,4.4,.95,1.9,
     (row+col)%4?olive:slate,(col%3-1)*.06);
    bx(g,px+2.4,1.32,pz+2.2,2.3,.62,1.7,iron,
     (col%3-1)*.06);
    [[-1.5,-.85],[1.5,-.85],[-1.5,.85],[1.5,.85]]
     .forEach(function(w){
      var wheel=cy(g,px+2.6+w[0],.36,pz+2.2+w[1],
       .72,.24,iron,12);
      wheel.rotation.x=Math.PI/2;});}}}
 /* projector booth, ticket hut, fence line */
 bx(g,0,2.1,20,7,4.2,5,olive);
 var proof=bx(g,0,4.45,20,7.6,.24,5.6,rust);
 proof.rotation.x=.05;
 bx(g,0,3.1,17.42,1.3,1.1,.12,amber);
 bx(g,-2.2,1.4,17.42,1.4,1.8,.12,iron);
 bx(g,2.2,2.6,17.42,1.1,1.1,.12,cream);
 bx(g,24,1.7,14,4.6,3.4,3.6,slate);
 bx(g,24,3.6,14,5.2,.22,4.2,rust);
 bx(g,24,2.3,12.14,2.4,1,.12,amber);
 bx(g,24,1.05,12.14,1.5,1.7,.12,iron);
 for(var ki=0;ki<5;ki++)
  cy(g,-26+ki*2,.75,16,.95,1.5,ki%2?slate:steel,12);
 for(var fi=0;fi<18;fi++){
  var fa=fi/18*Math.PI*2;
  bx(g,Math.cos(fa)*32.5,1,Math.sin(fa)*23.5,
   .14,2,.14,darkConc);}
 g.position.set(282,0,-44);g.rotation.y=-.5;
 finish(g,true);S.screen=g;
 S.screenParts=g.getChildMeshes().length;}
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r90kit",scene);
 g.parent=truck;
 var steel=mat("r90t_steel","#454e4a"),
  iron=mat("r90t_iron","#2e3436"),
  olive=mat("r90t_olive","#596348"),
  amber=mat("r90t_amber","#d58b45"),
  cream=mat("r90t_cream","#ddd6c2"),
  slate=mat("r90t_slate","#3d5a63"),
  rust=mat("r90t_rust","#9a4a32"),
  canvas=mat("r90t_canvas","#8a7f63"),
  wood=mat("r90t_wood","#7a5c3a");
 /* ch3: brush guard, hood rack, fender flares */
 var st3=stageNode(g,"r90kit_ch3");
 [-.78,-.39,0,.39,.78].forEach(function(x){
  segment(st3,[x,.45,2.86],[x,1.42,2.78],.05,steel);});
 [.55,.98,1.38].forEach(function(y){
  bx(st3,0,y,2.86-(y-.55)*.09,1.85,.09,.09,iron);});
 [-1,1].forEach(function(side){
  segment(st3,[side*.92,.5,2.84],[side*1.02,.72,2.1],
   .05,steel);
  bx(st3,side*.62,1.62,2.82,.42,.3,.1,amber);
  bx(st3,side*1.04,.98,1.55,.16,.34,1.7,rust);
  bx(st3,side*1.04,.98,-1.7,.16,.34,1.7,rust);});
 bx(st3,0,1.78,1.55,1.6,.07,1.15,iron);
 [-.8,.8].forEach(function(x){
  bx(st3,x,1.92,1.55,.06,.3,1.15,steel);});
 [-1.05,2.05].forEach(function(z){
  bx(st3,0,1.92,z+.05,1.6,.3,.06,steel);});
 bx(st3,-.4,1.98,1.55,.66,.3,.8,olive,.07);
 bx(st3,.42,1.95,1.5,.58,.24,.7,canvas,-.05);
 S.kitStages[3]=st3;
 /* ch7: expedition cage, swing carrier, camp lights */
 var st7=stageNode(g,"r90kit_ch7");
 [-.9,.9].forEach(function(x){
  [-2.6,-.7,.9].forEach(function(z){
   segment(st7,[x,1.1,z],[x,2.95,z],.05,steel);});
  bx(st7,x,2.98,-.85,.07,.07,3.7,iron);});
 [-2.6,-.7,.9].forEach(function(z){
  bx(st7,0,2.98,z,1.87,.07,.07,iron);});
 for(var ci=0;ci<5;ci++)
  bx(st7,-.72+ci*.36,3.04,-.85,.09,.05,3.6,slate);
 bx(st7,-.45,3.22,-1.7,.78,.32,.95,olive,.06);
 bx(st7,.48,3.2,-.2,.7,.28,.85,canvas,-.04);
 bx(st7,0,3.18,.72,1.2,.24,.34,wood);
 segment(st7,[.95,.5,-2.95],[.95,1.9,-3.15],.055,iron);
 bx(st7,.35,1.25,-3.18,1.25,1.15,.14,steel);
 var spare=cy(st7,.35,1.3,-3.34,1.05,.3,iron,16);
 spare.rotation.x=Math.PI/2;
 cy(st7,.35,1.3,-3.52,.42,.08,amber,12)
  .rotation.x=Math.PI/2;
 bx(st7,-.68,.95,-3.05,.6,.85,.34,slate);
 bx(st7,-.68,1.44,-3.05,.64,.1,.38,rust);
 S.kitLampMat=mat("r90t_lamp","#f2d49a","#000000");
 [-.6,0,.6].forEach(function(x,i){
  bx(st7,x,2.78,1.02,.34,.26,.1,
   i===1?S.kitLampMat:amber);});
 [-1,1].forEach(function(side){
  bx(st7,side*1.02,2.2,-2.6,.08,.5,.3,cream);});
 S.kitStages[7]=st7;
 finish(g,false);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,guard:false,cage:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[3])S.kitStages[3].setEnabled(chapter>=3);
 if(S.kitStages[7])S.kitStages[7].setEnabled(chapter>=7);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  guard:chapter>=3,cage:chapter>=7,
  chapter:chapter};}
function kitchenReadout(type,dist){
 if(type!=="kitchen")return null;
 dist=Math.max(0,Number(dist)||0);
 var band=dist<=10?"close":dist<=20?"good":"far";
 var text=band==="close"?
  "kitchen · "+Math.round(dist)+
   "m from the core, hot food where the crew gathers":
  band==="good"?
  "kitchen · "+Math.round(dist)+
   "m from the core, smoke clear of the core, short carry":
  "kitchen · "+Math.round(dist)+
   "m from the core, every meal is a trip outside";
 return {band:band,dist:Math.round(dist),text:text};}
function kitchenEl(){
 var el=document.getElementById("r90kitchen");
 if(!el){el=document.createElement("div");
  el.id="r90kitchen";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "top:min(712px,calc(100vh - 94px));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(213,139,69,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);}
 return el;}
function kitchenTick(){
 var el=kitchenEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.kitchen&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var dist=Math.hypot((ghost.x||0)-4,(ghost.z||0)+3);
 var r=kitchenReadout(ghost.type,dist);
 if(!r){el.style.opacity="0";return}
 var colour=r.band==="close"?"#8da77c":
  r.band==="good"?"#d4b96a":"#bc5146";
 var html="<b style='color:"+colour+"'>Kitchen</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastKitchenHTML){
  el.innerHTML=html;S.lastKitchenHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x+116,PL.z-16);
  var cy2=dy>180;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.screen){var dt=Math.hypot(PL.x-282,PL.z+44);
  var ct=dt>450;if(ct!==S.screenCulled){
   S.screenCulled=ct;
   S.screen.setEnabled(!ct);}}}
function yardTick(now){
 var dark=isDark()&&!extrasOff();
 if(S.glowMat)S.glowMat.emissiveColor=
  dark?new BABYLON.Color3(.34,.48,.24):
  new BABYLON.Color3(.12,.18,.08);
 if(S.signMat)S.signMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.55,.66,.48):
  new BABYLON.Color3(0,0,0);
 if(S.gaugeMat)S.gaugeMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.4,.58,.28):
  new BABYLON.Color3(0,0,0);
 if(S.beaconMat)S.beaconMat.emissiveColor=
  dark&&S.beacon&&S.yardChapter>=5&&
  Math.floor(now/2000)%2===0?
  new BABYLON.Color3(.5,.7,.38):
  new BABYLON.Color3(0,0,0);
 if(S.screenMat)S.screenMat.emissiveColor=
  dark&&S.beacon?
  new BABYLON.Color3(.42,.44,.4):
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
 var d=Math.hypot(PL.x+116,PL.z-16);
 if(d<18&&now-S.lastSoundAt>30000){
  S.lastSoundAt=now;
  playSample("paper1",clamp(.26-d*.012,.05,.26));}
 var dt=Math.hypot(PL.x-282,PL.z+44);
 if(dt<95&&now-S.lastScreenAt>34000){
  S.lastScreenAt=now;
  playSample("wind",clamp(.22-dt*.0018,.05,.22));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)kitchenTick();}
 catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF89&&
      DF89.state().ready))return;
 S.ready=true;
 buildYard();buildScreen();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.screen)buildScreen();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF90B={refreshYard:refreshYard,
 bundlesFor:bundlesFor,refreshKit:refreshKit,
 kitchenReadout:kitchenReadout,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","kitchen","kitOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();},
 state:function(){return {ready:S.ready,
  yard:!!S.yard,yardParts:S.yardParts,
  yardChapter:S.yardChapter,bundlesOn:S.bundlesOn,
  yardCulled:S.yardCulled,screen:!!S.screen,
  screenParts:S.screenParts,
  screenCulled:S.screenCulled,
  kit:!!S.kit,kitParts:S.kitParts,
  kitChapter:S.kitChapter,errors:S.errors};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 90 wiring: panel section, R90 save trailer, proof. */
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
function aState(){try{return window.DF90A?DF90A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF90B?DF90B.state():{}}
 catch(e){return {}}}
var EXPECTED=["~R40~","~R42~","~R45~","~R48~","~R50~",
 "~R51~","~R52~","~R53~","~R54~","~R55~","~R56~",
 "~R57~","~R58~","~R59~","~R60~","~R61~","~R62~",
 "~R63~","~R64~","~R65~","~R66~","~R67~","~R68~",
 "~R69~","~R70~","~R71~","~R72~","~R73~","~R74~",
 "~R75~","~R76~","~R77~","~R78~","~R79~","~R80~",
 "~R81~","~R82~","~R83~","~R84~","~R85~","~R86~",
 "~R87~","~R88~","~R89~","~R90~"];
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
 var finalOk=false,tail=code.split("~R90~");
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
 return "<div id='"+idPrefix+"90' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>SECOND MORNING · HERB BARN "+
  "· DRIVE-IN SCREEN · ROUND 90</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Second-morning plate "+
  (a.morning?"ON":"OFF")+
  " · shown "+(a.morningShown||0)+" second mornings"+
  (a.lastMorningText?" · "+esc(a.lastMorningText):"")+
  (a.morningVisible?", showing now":"")+"<br>"+
  "Kill-milestone checkpoint "+
  (a.killSave?"ON":"OFF")+" · "+
  (a.killSaves||0)+" saved, every 25 kills"+
  (a.killPending?", one pending":"")+"<br>"+
  "Laptop fullscreen guard "+(a.fullGuard?"ON":"OFF")+
  " · "+(a.fullSettles||0)+" fullscreen settles"+
  (a.lastFullText?"<br>"+esc(a.lastFullText):"")+
  "<br>Herb barn chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.bundlesOn||0)+
  "/12 herb bundles hung (stored meds)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Drive-in screen east horizon · "+
  (b.screenParts||0)+" parts, screen tower, speaker "+
  "rows, projector booth, mast light "+
  (a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, brush guard at chapter 3, expedition cage "+
  "at 7, now chapter "+Math.max(1,b.kitChapter||1)+"<br>"+
  "Kitchen whisper "+(a.kitchen?"ON":"OFF")+
  " while placing a kitchen<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r90='morning'>Morning plate "+
  (a.morning?"off":"on")+"</button>"+
  "<button data-r90='killSave'>Kill checkpoint "+
  (a.killSave?"off":"on")+"</button>"+
  "<button data-r90='fullGuard'>Fullscreen guard "+
  (a.fullGuard?"off":"on")+"</button>"+
  "<button data-r90='fullcheck'>Check fullscreen guard</button>"+
  "<button data-r90='sounds'>Barn sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r90='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r90='kitchen'>Kitchen whisper "+
  (a.kitchen?"off":"on")+"</button>"+
  "<button data-r90='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r90='copyreport'>Copy round 90 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r90]").forEach(
  function(btn){var act=btn.getAttribute("data-r90");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="fullcheck"){
     if(window.DF90A)DF90A.fullCheck(true);
     refreshSections();return;}
    if(act==="copyreport"){
     if(window.DF90A)DF90A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF90A)DF90A.setPrefs(next);
    if(window.DF90B)DF90B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"90"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"90");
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
  killSave:!!a.killSave,fullGuard:!!a.fullGuard,
  sounds:!!a.sounds,beacon:!!a.beacon,
  kitchen:!!a.kitchen,kitOn:!!a.kitOn,
  killSaves:a.killSaves||0,
  morningShown:a.morningShown||0,
  fullSettles:a.fullSettles||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF90A)DF90A.setPrefs(data);
 if(window.DF90B)DF90B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF89&&DF89.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R90~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R90~");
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
     "the Round 90 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF89&&
      DF89.state().ready&&window.DF90A&&window.DF90B&&
      DF90B.state().ready))return;
 S.ready=true;
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF90A)DF90A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest90/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("second-morning-plate",function(){
  var thin=DF90A.morningDecision(2,"day",20,2,90,14,
   true,false);
  var held=DF90A.morningDecision(2,"day",60,6,90,14,
   true,false);
  var hurt=DF90A.morningDecision(2,"day",60,6,30,14,
   true,false);
  var late=DF90A.morningDecision(2,"day",140,2,90,14,
   true,false);
  var day1=DF90A.morningDecision(1,"day",20,2,90,0,
   true,false);
  var night=DF90A.morningDecision(2,"night",20,2,90,14,
   true,false);
  return thin.show&&held.show&&hurt.show&&
   hurt.title.indexOf("Core hurt")>=0&&
   !late.show&&!day1.show&&!night.show?
   "Day 2 morning only, line and core read in the "+
   "title, then it leaves":false;});
 step("kill-milestone-checkpoint",function(){
  var none=DF90A.killDecision(24,0,true,false,false);
  var due=DF90A.killDecision(26,0,true,false,false);
  var busy=DF90A.killDecision(51,25,true,false,true);
  var susp=DF90A.killDecision(51,25,true,true,false);
  var same=DF90A.killDecision(49,25,true,false,false);
  return !none.save&&due.save&&due.milestone===25&&
   !busy.save&&busy.postpone&&!susp.save&&
   susp.postpone&&!same.save?
   "every 25 kills saves, busy and suspended "+
   "postpone instead of dropping it":false;});
 step("laptop-fullscreen-guard",function(){
  var same=DF90A.fullDecision(true,true,true);
  var enter=DF90A.fullDecision(true,false,true);
  var leave=DF90A.fullDecision(false,true,true);
  var menu=DF90A.fullDecision(false,true,false);
  return !same.settle&&enter.settle&&enter.entered&&
   leave.settle&&!leave.entered&&!menu.settle?
   leave.text+" · menu toggles stay quiet, in-run "+
   "settles autosave":false;});
 step("herb-barn",function(){
  var f1=DF90B.refreshYard(0,1);
  var f3=DF90B.refreshYard(14,3);
  var f5=DF90B.refreshYard(36,5);
  DF90B.refreshYard();
  var b=DF90B.state();
  return b.yard&&f5.parts>=110&&
   f1.bundles===0&&f3.bundles===7&&f5.bundles===12&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   f5.parts+" parts at full hang, herb bundles track "+
   "stored meds 0/7/12, chapters 2-5 add stages":false;});
 step("drive-in-screen",function(){
  var b=DF90B.state();
  return b.screen&&b.screenParts>=100?
   b.screenParts+" parts east horizon, screen tower, "+
   "speaker rows, projector booth, mast light":
   false;});
 step("truck-kit",function(){
  var t1=DF90B.refreshKit(1);
  var t3=DF90B.refreshKit(3);
  var t7=DF90B.refreshKit(7);
  DF90B.refreshKit();
  var b=DF90B.state();
  return b.kit&&b.kitParts>=40&&
   !t1.guard&&t3.guard&&!t3.cage&&t7.cage&&
   t7.parts>t3.parts&&t3.parts>t1.parts?
   b.kitParts+" parts on the truck; brush guard at "+
   "chapter 3, expedition cage at 7":false;});
 step("kitchen-whisper",function(){
  var close=DF90B.kitchenReadout("kitchen",6);
  var good=DF90B.kitchenReadout("kitchen",15);
  var far=DF90B.kitchenReadout("kitchen",28);
  var wall=DF90B.kitchenReadout("wall",15);
  return close.band==="close"&&good.band==="good"&&
   far.band==="far"&&wall===null?
   close.text+" | "+far.text+
   "; silent for other builds":false;});
 step("export-chain-r90",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R90 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r90proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 90 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 90\n"+JSON.stringify(DF90.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF90={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,morning:a.morning,
   morningVisible:a.morningVisible,
   morningShown:a.morningShown,
   killSaves:a.killSaves,
   fullSettles:a.fullSettles,
   lastFullText:a.lastFullText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,bundlesOn:b.bundlesOn,
   yardCulled:b.yardCulled,screen:b.screen,
   screenParts:b.screenParts,
   screenCulled:b.screenCulled,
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
/* Round 91: third-morning plate, dawn-survived
   checkpoint autosave, laptop screen wake lock. DF91A. */
(function(){
"use strict";
var S={ready:false,errors:0,morning:true,
 dawnSave:true,wake:true,sounds:true,
 beacon:true,bed:true,kitOn:true,
 dawnSaves:0,morningShown:0,wakeHolds:0,
 morningSince:0,wasMorning:false,morningVisible:false,
 morningCounted:false,lastDawnDay:-1,
 pendingAt:0,wakeHeld:false,wakePending:false,
 lastWakeText:"",lastMorningText:""};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r91")||"null");
 if(p){["morning","dawnSave","wake","sounds",
  "beacon","bed","kitOn"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["dawnSaves","morningShown","wakeHolds"].forEach(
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
 "deadfrequency.r91",JSON.stringify({
  morning:S.morning,dawnSave:S.dawnSave,
  wake:S.wake,sounds:S.sounds,
  beacon:S.beacon,bed:S.bed,
  kitOn:S.kitOn,dawnSaves:S.dawnSaves,
  morningShown:S.morningShown,
  wakeHolds:S.wakeHolds}))}catch(e){}}
function refreshSections(){try{if(window.DF91&&
 DF91.refreshSections)DF91.refreshSections()}catch(e){}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 return r?Math.max(0,Number(r[k])||0):0;}
/* ===== third morning: stores decide how far you push ===== */
function morningDecision(day,phase,elapsed,food,water,
 built,playing,busy){
 if(!playing)return {show:false,reason:"not in a run"};
 if(day!==3)return {show:false,reason:"third morning only"};
 if(phase!=="day")
  return {show:false,reason:"morning only"};
 if(busy)return {show:false,reason:"sheet or modal open"};
 if(elapsed>100)
  return {show:false,reason:"morning window closed"};
 food=Math.max(0,Number(food)||0);
 water=Math.max(0,Number(water)||0);
 built=Math.max(0,Number(built)||0);
 var thin=food<8||water<8;
 var title=thin?
  "Stores thin · loot food and water first":
  built<6?"Yard still light · build before you roam":
  "Stores sound · push one district farther";
 var text=thin?
  "Two nights ate more than you thought. Fill the "+
   "shelves close to home today; distance can wait.":
  built<6?
  "The line held twice on luck and timber. Spend "+
   "today on depth: second wall, covered gate, spare parts.":
  "Eat, drink, take the truck if she runs, and be "+
   "back with daylight to spare. Night 3 tests depth.";
 return {show:true,title:title,text:text};}
function morningEl(){
 var el=document.getElementById("r91morning");
 if(!el){el=document.createElement("div");
  el.id="r91morning";el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:14px;"+
   "bottom:252px;z-index:6;pointer-events:none;"+
   "opacity:0;transition:opacity .35s;"+
   "max-width:min(304px,74vw);"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(141,167,124,.5);"+
   "border-left:3px solid #8da77c;border-radius:2px;"+
   "padding:9px 13px;color:#e2dfd3;"+
   "font:500 13.5px 'IBM Plex Sans',sans-serif;"+
   "line-height:1.45";
  document.body.appendChild(el);}
 return el;}
function morningTick(){
 var el=morningEl();
 var playing=!!(window.G&&G.playing&&!G.menuOrbit);
 var inMorning=playing&&G.day===3&&G.phase==="day";
 if(inMorning&&!S.wasMorning){
  S.morningSince=Date.now();S.morningCounted=false;}
 S.wasMorning=inMorning;
 if(!playing){el.style.opacity="0";
  S.morningVisible=false;return;}
 var elapsed=S.morningSince?
  (Date.now()-S.morningSince)/1000:999;
 var d=morningDecision(G.day,G.phase,elapsed,
  resNow("food"),resNow("water"),G.builtCount||0,true,
  !!(G.sheetOpen||G.modalOpen));
 if(!S.morning||!d.show){el.style.opacity="0";
  S.morningVisible=false;return;}
 var html="<b style='color:#8da77c;"+
  "letter-spacing:.14em;text-transform:uppercase;"+
  "font-family:'Barlow Condensed',sans-serif;"+
  "font-size:13px'>Third morning · "+
  esc(d.title)+"</b><br>"+esc(d.text);
 if(el.innerHTML!==html)el.innerHTML=html;
 if(!S.morningCounted){
  S.morningCounted=true;S.morningShown++;
  S.lastMorningText=d.title;storePrefs();
  playSample("wind",.12);}
 el.style.opacity=".94";S.morningVisible=true;}
/* ===== dawn survived: every night you outlive is kept ===== */
function dawnDecision(day,phase,lastDawnDay,playing,
 suspended,busy){
 day=Math.max(0,Number(day)||0);
 lastDawnDay=Math.max(0,Number(lastDawnDay)||0);
 if(!playing)return {save:false,reason:"not in a run",
  day:day};
 if(day<2||phase!=="day"||day<=lastDawnDay)
  return {save:false,reason:"no new dawn",day:day};
 if(suspended)return {save:false,postpone:true,
  reason:"dawn checkpoint postponed, autosave suspended",
  day:day};
 if(busy)return {save:false,postpone:true,
  reason:"dawn checkpoint postponed, sheet or modal open",
  day:day};
 return {save:true,reason:"survived to Day "+day,day:day};}
function dawnTick(){
 if(!(window.G&&G.playing))return;
 var day=Math.max(0,Number(G.day)||0);
 if(S.lastDawnDay<0){
  S.lastDawnDay=G.phase==="day"?day:Math.max(0,day-1);
  return;}
 var busy=!!(G.sheetOpen||G.modalOpen);
 var suspended=false;
 try{suspended=!!(window.DF42&&
  DF42.state().suspended)}catch(e){}
 var now=Date.now();
 var d=dawnDecision(day,G.phase,S.lastDawnDay,true,
  suspended,busy);
 if(!S.dawnSave){S.pendingAt=0;
  if(d.save)S.lastDawnDay=day;return;}
 if(d.save&&!S.pendingAt)S.pendingAt=now+2000;
 if(S.pendingAt&&now>=S.pendingAt){
  var d2=dawnDecision(day,G.phase,S.lastDawnDay,true,
   suspended,busy);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("dawn-survived")!==false)}catch(e){}
   if(ok){S.dawnSaves++;S.lastDawnDay=d2.day;
    S.pendingAt=0;playSample("clink1",.16);
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+3000;
  else S.pendingAt=0;}}
/* ===== laptop wake lock: screen stays lit through the night ===== */
function wakeSupported(){
 return !!(navigator.wakeLock&&navigator.wakeLock.request);}
function wakeDecision(playing,hidden,supported,held,enabled){
 if(!enabled)return {action:held?"release":"none",
  text:"wake lock off in settings"};
 if(!supported)return {action:"none",
  text:"this browser has no screen wake lock"};
 if(!playing||hidden)return {action:held?"release":"none",
  text:hidden?"tab hidden, screen may sleep":
   "in the menu, screen may sleep"};
 if(held)return {action:"none",
  text:"screen held awake for the run"};
 return {action:"request",
  text:"asking the laptop to keep the screen lit"};}
var wakeSentinel=null;
function wakeCheck(force){
 var d=wakeDecision(!!(window.G&&G.playing),
  !!document.hidden,wakeSupported(),S.wakeHeld,S.wake);
 var out={supported:wakeSupported(),held:S.wakeHeld,
  action:d.action,text:S.lastWakeText||d.text};
 if(force&&window.toast)toast(
  "<b>Screen wake lock.</b><br>"+esc(out.text)+
  (out.held?" Held now.":""),5600);
 return out;}
function wakeTick(){
 var d=wakeDecision(!!(window.G&&G.playing&&!G.menuOrbit),
  !!document.hidden,wakeSupported(),S.wakeHeld,S.wake);
 if(d.action==="request"&&!S.wakePending){
  S.wakePending=true;
  try{navigator.wakeLock.request("screen")
   .then(function(sentinel){
    wakeSentinel=sentinel;S.wakeHeld=true;
    S.wakePending=false;S.wakeHolds++;
    S.lastWakeText="screen held awake for the run";
    storePrefs();refreshSections();
    sentinel.addEventListener("release",function(){
     S.wakeHeld=false;wakeSentinel=null;});})
   .catch(function(){S.wakePending=false;
    S.lastWakeText="wake lock refused; check laptop "+
     "power settings if the screen dims mid-night";});}
  catch(e){S.wakePending=false;}}
 else if(d.action==="release"&&wakeSentinel){
  try{var pr=wakeSentinel.release();
   if(pr&&pr.catch)pr.catch(function(){});}catch(e){}
  wakeSentinel=null;S.wakeHeld=false;
  S.lastWakeText=d.text;}}
try{document.addEventListener("visibilitychange",
  function(){if(!document.hidden)wakeTick();});}
catch(e){}
function copyReport(){
 var a=window.DF91A?DF91A.state():{};
 var b=window.DF91B?DF91B.state():{};
 var text="Dead Frequency round 91 report\n"+
  "Third-morning plate "+
  (a.morning?"on":"off")+", shown "+
  (a.morningShown||0)+" third mornings"+
  (a.lastMorningText?" ("+a.lastMorningText+")":"")+
  "\nDawn-survived checkpoints saved: "+
  (a.dawnSaves||0)+" (once per survived night)\n"+
  "Laptop screen wake lock "+
  (a.wake?"on":"off")+", "+(a.wakeHolds||0)+
  " holds"+(a.lastWakeText?
  " ("+a.lastWakeText+")":"")+
  "\nSmokehouse chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.racksOn||0)+
  "/12 smoking racks loaded (stored food)\n"+
  "Gondola station parts: "+(b.landParts||0)+"\n"+
  "Truck kit parts: "+(b.kitParts||0)+
  ", work lights at chapter 2, recovery kit at 6\n"+
  "Bed whisper while placing a bed\n"+
  "Local, unpushed. No push.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 91 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}
function tick(){morningTick();dawnTick();wakeTick();}
window.DF91A={morningDecision:morningDecision,
 dawnDecision:dawnDecision,
 wakeDecision:wakeDecision,wakeCheck:wakeCheck,
 copyReport:copyReport,tick:tick,
 setPrefs:function(p){if(!p)return;
  ["morning","dawnSave","wake","sounds",
   "beacon","bed","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["dawnSaves","morningShown","wakeHolds"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(!S.morning){var el=document.getElementById(
   "r91morning");if(el)el.style.opacity="0";}
  storePrefs();},
 state:function(){return {morning:S.morning,
  dawnSave:S.dawnSave,wake:S.wake,
  sounds:S.sounds,beacon:S.beacon,
  bed:S.bed,kitOn:S.kitOn,
  morningVisible:S.morningVisible,
  morningShown:S.morningShown,
  lastMorningText:S.lastMorningText||null,
  dawnSaves:S.dawnSaves,
  dawnPending:!!S.pendingAt,
  wakeHeld:S.wakeHeld,wakeHolds:S.wakeHolds,
  lastWakeText:S.lastWakeText||null,
  errors:S.errors};}};
})();
;
/* Round 91 continued: smokehouse yard, gondola station,
   truck work-light/recovery kit, bed whisper. DF91B. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 bed:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,racks:[],racksOn:-1,
 signMat:null,gaugeMat:null,beaconMat:null,glowMat:null,
 yardCulled:false,land:null,landParts:0,
 landCulled:false,lampMat:null,cabinMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 kitLampMat:null,lastBedHTML:"",lastSoundAt:0,
 lastLandAt:0,frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r91")||"null");
 if(p)["sounds","beacon","bed","kitOn"]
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
 var b=BABYLON.MeshBuilder.CreateBox("r91bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r91cy",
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
    if(m.metadata!=="r91moving")
     m.freezeWorldMatrix();}
  }catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){return m.isEnabled()}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
function smokeRack(parent,x,z,wood,meat,canvas,seed){
 var n=stageNode(parent,"r91rack");
 n.position.set(x,0,z);
 bx(n,-.7,1.05,0,.09,2.1,.09,wood);
 bx(n,.7,1.05,0,.09,2.1,.09,wood);
 bx(n,0,2.05,0,1.6,.09,.09,wood);
 bx(n,0,1.35,0,1.6,.07,.07,wood);
 for(var i=0;i<3;i++){
  bx(n,-.45+i*.45,1.68,0,.34,.62,.2,meat,seed*.1+i*.06);
  bx(n,-.45+i*.45,2.02,0,.06,.12,.06,canvas);}
 bx(n,0,.16,0,1.5,.32,.8,canvas,seed*.08);
 return n;}
function racksFor(food){var n=Number(food)||0;
 return n>=40?12:n>=34?11:n>=28?10:n>=23?9:
  n>=19?8:n>=15?7:n>=12?6:n>=9?5:n>=6?4:
  n>=4?3:n>=2?2:n>0?1:0;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r91yard",scene);
 var wood=mat("r91y_wood","#7a5c3a"),
  darkWood=mat("r91y_dwood","#54402a"),
  steel=mat("r91y_steel","#6a7370"),
  iron=mat("r91y_iron","#2e3436"),
  olive=mat("r91y_olive","#596348"),
  sage=mat("r91y_sage","#8da77c"),
  cream=mat("r91y_cream","#ddd6c2"),
  amber=mat("r91y_amber","#d58b45"),
  slate=mat("r91y_slate","#3d5a63"),
  rust=mat("r91y_rust","#9a4a32"),
  meat=mat("r91y_meat","#8a4a3a"),
  canvas=mat("r91y_canvas","#8a7f63"),
  brick=mat("r91y_brick","#7a4a3c");
 S.glowMat=mat("r91y_glow","#e8a05a","#000000");
 bx(g,0,.07,0,17,.14,12,mat("r91y_gravel","#565a54"));
 bx(g,0,.16,0,13,.08,1.1,slate);
 bx(g,0,.16,0,1.1,.08,9,slate);
 /* smokehouse: brick box, pitched cap, stack, door */
 bx(g,-4.6,1.9,-3.2,5.2,3.8,4.2,brick);
 var capL=bx(g,-6.05,4.35,-3.2,3.1,.16,4.8,iron);
 capL.rotation.z=.38;
 var capR=bx(g,-3.15,4.35,-3.2,3.1,.16,4.8,iron);
 capR.rotation.z=-.38;
 cy(g,-4.6,5.6,-3.2,.7,2,steel,12);
 cy(g,-4.6,6.65,-3.2,.95,.22,iron,12);
 bx(g,-4.6,1.35,-1.05,1.5,2.5,.14,darkWood);
 bx(g,-4.6,2.75,-1.02,1.7,.3,.1,amber);
 bx(g,-2.55,2.6,-3.2,.12,1.1,1.4,S.glowMat);
 bx(g,-6.65,2.6,-3.2,.12,1.1,1.4,slate);
 /* firebox mouth with ember glow, woodpile */
 bx(g,-1.7,.55,-1.6,1.5,1.1,1.3,brick);
 bx(g,-1.7,.5,-.9,.9,.62,.1,S.glowMat);
 for(var wi=0;wi<6;wi++)
  cy(g,1.6+(wi%3)*.42,.32+Math.floor(wi/3)*.4,-4.6,
   .36,1.7,wood,9).rotation.z=Math.PI/2;
 bx(g,4.9,.55,-3.8,3.6,.18,1.5,wood);
 [-3.4,-4.9,-6.4].forEach(function(x){
  bx(g,-x,.27,-3.8,.16,.54,1.2,darkWood);});
 for(var ji=0;ji<5;ji++){
  cy(g,3.6+ji*.68,.92,-3.8,.36,.56,
   ji%2?cream:sage,10);
  bx(g,3.6+ji*.68,1.25,-3.8,.4,.09,.4,iron);}
 S.racks=[];
 for(var bi=0;bi<12;bi++){
  var col=bi%6,row=Math.floor(bi/6);
  S.racks.push(smokeRack(g,-5.6+col*2.25,
   .9+row*2.7,darkWood,meat,canvas,bi));}
 /* ch2: salt barrels, brining troughs, crate wall */
 var st2=stageNode(g,"r91yard_ch2");
 for(var ki=0;ki<4;ki++){
  cy(st2,-7.2,.75,-1.5+ki*1.5,.95,1.5,
   ki%2?wood:cream,12);
  cy(st2,-7.2,1.54,-1.5+ki*1.5,1,.1,iron,12);}
 [-.6,2.6].forEach(function(x){
  bx(st2,x,.5,5.15,2.8,.85,1.1,slate);
  bx(st2,x,.96,5.15,2.5,.1,.85,mat("r91y_brine","#789eae"));});
 for(var ci=0;ci<5;ci++)
  bx(st2,3.4+ci*1.05,.5,5.15,.92,.9,.92,
   ci%2?canvas:olive,ci*.13);
 bx(st2,7.3,1.5,-.5,.14,3,6.4,darkWood);
 for(var ri=0;ri<4;ri++){
  bx(st2,7.3,2.55-ri*.62,-.5,.1,.1,6,wood);
  for(var hi=0;hi<5;hi++)
   bx(st2,7.3,2.2-ri*.62,-2.8+hi*1.15,.3,.55,.42,
    hi%2?meat:amber,hi*.09);}
 S.yardStages[2]=st2;
 /* ch3: lit sign, lanterns, spice shelf */
 var st3=stageNode(g,"r91yard_ch3");
 bx(st3,-7.6,2.5,3.6,.16,5,.16,darkWood);
 S.signMat=mat("r91y_sign","#f2d49a","#000000");
 bx(st3,-7.6,4.55,3.6,.1,1.05,3.2,S.signMat);
 bx(st3,-7.52,4.55,3.6,.04,.55,2.2,iron);
 bx(st3,-7.6,5.16,3.6,.2,.12,3.4,iron);
 [[-7.6,-4.8],[7.6,4.8]].forEach(function(p){
  cy(st3,p[0],1.8,p[1],.15,3.6,iron,10);
  bx(st3,p[0],3.75,p[1],.36,.48,.36,S.signMat);
  bx(st3,p[0],4.06,p[1],.5,.12,.5,iron);});
 bx(st3,7.45,1.35,2.6,.14,2.7,3.2,slate);
 S.gaugeMat=mat("r91y_gauge","#e8a05a","#000000");
 for(var sj=0;sj<3;sj++){
  bx(st3,7.53,.75+sj*.75,2.6,.05,.1,2.8,wood);
  for(var bj=0;bj<5;bj++)
   cy(st3,7.56,1.02+sj*.75,1.5+bj*.56,.3,.44,
    bj%2?S.gaugeMat:cream,8);}
 segment(st3,[-7.6,4.9,3.6],[7.6,4.1,4.8],.03,iron);
 for(var li=0;li<7;li++)
  bx(st3,-5.2+li*2.05,4.72-li*.11,3.8+li*.15,
   .18,.24,.18,S.signMat);
 S.yardStages[3]=st3;
 /* ch4: second stack, cold store, hand cart */
 var st4=stageNode(g,"r91yard_ch4");
 cy(st4,-6.4,5.2,-4.4,.55,2.6,rust,12);
 cy(st4,-6.4,6.55,-4.4,.8,.2,iron,12);
 bx(st4,5.4,1.5,1.8,3.4,3,2.8,slate);
 var coldRoof=bx(st4,5.4,3.2,1.8,3.8,.18,3.2,steel);
 coldRoof.rotation.z=.07;
 bx(st4,5.4,1.25,.35,1.3,2.3,.12,iron);
 bx(st4,5.4,2.65,.33,1.5,.28,.1,amber);
 bx(st4,-.4,.62,4.6,2.2,.16,1.2,wood);
 [-1.15,.35].forEach(function(x){
  var wheel=cy(st4,x,.42,4.6,.84,.16,iron,14);
  wheel.rotation.x=Math.PI/2;});
 segment(st4,[.7,.7,4.3],[1.9,1.25,4.3],.05,steel);
 segment(st4,[.7,.7,4.9],[1.9,1.25,4.9],.05,steel);
 bx(st4,-.7,1.05,4.6,.95,.7,.9,canvas,.08);
 bx(st4,.25,1,4.6,.8,.6,.8,olive,-.06);
 for(var fi=0;fi<4;fi++)
  cy(st4,-3.4+fi*1.2,.7,-5.15,.85,1.4,
   fi%2?rust:wood,12);
 S.yardStages[4]=st4;
 /* ch5: beacon post, banner line, tasting bench */
 var st5=stageNode(g,"r91yard_ch5");
 bx(st5,7.6,3.1,-5.1,.14,6.2,.14,darkWood);
 S.beaconMat=mat("r91y_beacon","#f2d49a","#000000");
 bx(st5,7.6,6.55,-5.1,.55,.7,.55,S.beaconMat);
 bx(st5,7.6,7,-5.1,.72,.14,.72,iron);
 segment(st5,[-7.6,5,3.6],[7.6,6.2,-5.1],.03,iron);
 for(var fj=0;fj<7;fj++)
  bx(st5,-5+fj*2.05,5.25+fj*.16,2.4-fj*1.15,
   .5,.66,.035,fj%2?rust:canvas,fj*.35);
 bx(st5,.4,.55,-5.35,6.2,.18,1.15,wood);
 [-2.4,.4,3.2].forEach(function(x){
  bx(st5,x,.28,-5.35,.16,.56,.95,darkWood);});
 for(var mj=0;mj<8;mj++){
  bx(st5,-2.2+mj*.76,.86,-5.35,.5,.3,.6,
   mj%2?meat:amber,mj*.07);
  cy(st5,-2.2+mj*.76,1.12,-5.35,.26,.24,cream,8);}
 S.yardStages[5]=st5;
 g.position.set(-64,0,104);g.rotation.y=.35;
 finish(g,true);S.yard=g;refreshYard();}
function refreshYard(forceFood,forceChapter){
 if(!S.yard)return {parts:0,racks:0};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 var food=forceFood!=null?forceFood:resNow("food");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);});
 var racks=racksFor(food);
 S.racks.forEach(function(b,i){
  b.setEnabled(i<racks)});
 S.yardChapter=chapter;S.racksOn=racks;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,racks:racks,
  chapter:chapter};}
function buildLand(){
 if(S.land||!window.scene)return;
 var g=new BABYLON.TransformNode("r91land",scene);
 var concrete=mat("r91l_conc","#8b8d84"),
  darkConc=mat("r91l_dconc","#5c6058"),
  steel=mat("r91l_steel","#6a7370"),
  iron=mat("r91l_iron","#2e3436"),
  slate=mat("r91l_slate","#3d5a63"),
  olive=mat("r91l_olive","#596348"),
  amber=mat("r91l_amber","#d58b45"),
  rust=mat("r91l_rust","#9a4a32"),
  cream=mat("r91l_cream","#ddd6c2"),
  rock=mat("r91l_rock","#4c4f4a"),
  canvas=mat("r91l_canvas","#8a7f63"),
  glassM=mat("r91l_glass","#789eae");
 for(var ri=0;ri<12;ri++){
  var a=ri/12*Math.PI*2;
  bx(g,Math.cos(a)*38,.55,Math.sin(a)*28,
   4.8,1.7,3.2,rock,a,ri%3*.05);}
 bx(g,0,.25,0,72,.5,52,darkConc);
 bx(g,0,.55,0,58,.12,34,slate);
 /* station house: hall, roof, bullwheel, platform */
 bx(g,0,3.2,14,18,6.4,10,olive);
 var roofL=bx(g,-4.9,7.6,14,10.6,.2,11.4,rust);
 roofL.rotation.z=.3;
 var roofR=bx(g,4.9,7.6,14,10.6,.2,11.4,rust);
 roofR.rotation.z=-.3;
 bx(g,0,9.15,14,.6,.35,11.4,iron);
 bx(g,0,3.4,8.95,12,4.6,.16,glassM);
 [-6,-3,0,3,6].forEach(function(x){
  bx(g,x,3.4,8.85,.22,4.6,.1,iron);});
 bx(g,-7.5,1.6,8.95,2,3.2,.14,darkConc);
 bx(g,7.5,1.6,8.95,2,3.2,.14,darkConc);
 var wheel=cy(g,0,5.2,6.4,7.5,.5,steel,24);
 wheel.rotation.x=Math.PI/2;
 var hub=cy(g,0,5.2,6.05,1.4,.7,amber,16);
 hub.rotation.x=Math.PI/2;
 for(var si=0;si<8;si++){
  var sa=si/8*Math.PI*2;
  segment(g,[0,5.2,6.1],
   [Math.cos(sa)*3.4,5.2+Math.sin(sa)*3.4,6.1],.09,iron);}
 bx(g,0,.8,2,26,1.6,9,concrete);
 bx(g,0,1.68,2,26,.16,9,amber);
 [-11,-5.5,5.5,11].forEach(function(x){
  cy(g,x,3.4,-1.6,.16,3.6,iron,10);
  bx(g,x,5.35,-1.6,.5,.6,.5,cream);
  bx(g,x,5.72,-1.6,.66,.12,.66,iron);});
 /* cable line: three towers, sagging spans, cabins */
 var towers=[[-4,-14],[2,-34],[-2,-54]];
 towers.forEach(function(t,ti){
  var h=15+ti*2.5;
  [[-1.6,-1.6],[1.6,-1.6],[-1.6,1.6],[1.6,1.6]]
   .forEach(function(o){
    segment(g,[t[0]+o[0],0,t[1]+o[1]],
     [t[0]+o[0]*.35,h,t[1]+o[1]*.35],.16,steel);});
  [0.3,0.55,0.8].forEach(function(f){
   var w=1.6*(1-f*.65);
   bx(g,t[0],h*f,t[1]-w,w*2,.12,.12,iron);
   bx(g,t[0],h*f,t[1]+w,w*2,.12,.12,iron);
   bx(g,t[0]-w,h*f,t[1],.12,.12,w*2,iron);
   bx(g,t[0]+w,h*f,t[1],.12,.12,w*2,iron);});
  bx(g,t[0],h+.5,t[1],6.4,.35,.5,iron);
  [-2.8,2.8].forEach(function(x){
   var sheave=cy(g,t[0]+x,h+.15,t[1],.9,.22,amber,14);
   sheave.rotation.z=Math.PI/2;});
  bx(g,t[0],.5,t[1],5,1,5,concrete);});
 var cablePts=[[0,8.6,6],[-4,15.6,-14],[2,18.1,-34],
  [-2,20.6,-54],[-2,23,-78]];
 [-2.8,2.8].forEach(function(off){
  for(var ci=0;ci<cablePts.length-1;ci++){
   var a2=cablePts[ci],b2=cablePts[ci+1];
   var mid=[(a2[0]+b2[0])/2+off,
    (a2[1]+b2[1])/2-1.1,(a2[2]+b2[2])/2];
   segment(g,[a2[0]+off,a2[1],a2[2]],mid,.045,iron);
   segment(g,mid,[b2[0]+off,b2[1],b2[2]],.045,iron);}});
 S.cabinMat=mat("r91l_cabin","#a85a3a","#000000");
 [[-6.8,11.2,-24],[4.8,15.4,-44],[-4.8,17.9,-66],
  [4.8,10.4,-4]].forEach(function(c,i){
  segment(g,[c[0],c[1]+2.6,c[2]],[c[0],c[1]+1.1,c[2]],
   .09,steel);
  bx(g,c[0],c[1],c[2],2.5,2.2,2.5,
   i%2?slate:S.cabinMat);
  bx(g,c[0],c[1]+.35,c[2]-1.28,2.1,1,.08,glassM);
  bx(g,c[0],c[1]+.35,c[2]+1.28,2.1,1,.08,glassM);
  bx(g,c[0],c[1]+1.22,c[2],2.8,.16,2.8,iron);
  bx(g,c[0],c[1]-1.22,c[2],2.3,.24,2.3,darkConc);});
 /* ticket hut, crates, fence, beacon mast */
 bx(g,16,1.9,10,5,3.8,4,slate);
 bx(g,16,4.05,10,5.6,.22,4.6,rust);
 bx(g,16,2.6,7.95,2.6,1.1,.12,amber);
 bx(g,16,1.1,7.95,1.5,1.9,.12,iron);
 bx(g,-16,1.7,10,4.4,3.4,3.6,canvas);
 bx(g,-16,3.6,10,5,.22,4.2,darkConc);
 for(var ki=0;ki<6;ki++)
  bx(g,-22+ki*2.1,.55,2,1.7,1.1,1.7,
   ki%2?olive:canvas,ki*.11);
 for(var bi=0;bi<5;bi++)
  cy(g,20+bi*2,.75,2,.95,1.5,bi%2?steel:rust,12);
 for(var fi=0;fi<18;fi++){
  var fa=fi/18*Math.PI*2;
  bx(g,Math.cos(fa)*34,1,Math.sin(fa)*24.5,
   .14,2,.14,darkConc);}
 bx(g,12,4.5,18,.16,9,.16,steel);
 S.lampMat=mat("r91l_lamp","#e8a08a","#000000");
 bx(g,12,9.35,18,.7,.7,.7,S.lampMat);
 bx(g,12,9.85,18,.9,.14,.9,iron);
 segment(g,[12,8.8,18],[0,9.15,14],.03,iron);
 for(var li=0;li<5;li++)
  bx(g,9.6-li*2.2,8.95+li*.05,17.2-li*.75,
   .2,.26,.2,cream);
 g.position.set(96,0,196);g.rotation.y=-.4;
 finish(g,true);S.land=g;
 S.landParts=g.getChildMeshes().length;}
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r91kit",scene);
 g.parent=truck;
 var steel=mat("r91t_steel","#454e4a"),
  iron=mat("r91t_iron","#2e3436"),
  olive=mat("r91t_olive","#596348"),
  amber=mat("r91t_amber","#d58b45"),
  cream=mat("r91t_cream","#ddd6c2"),
  slate=mat("r91t_slate","#3d5a63"),
  rust=mat("r91t_rust","#9a4a32"),
  canvas=mat("r91t_canvas","#8a7f63"),
  wood=mat("r91t_wood","#7a5c3a");
 /* ch2: cab work lights, side toolboxes, step rails */
 var st2=stageNode(g,"r91kit_ch2");
 S.kitLampMat=mat("r91t_lamp","#f2d49a","#000000");
 bx(st2,0,2.62,.95,1.7,.09,.12,iron);
 [-.68,-.23,.23,.68].forEach(function(x,i){
  bx(st2,x,2.5,1.06,.34,.26,.12,
   i%2?amber:S.kitLampMat);
  segment(st2,[x,2.62,.95],[x,2.42,.82],.035,steel);});
 [-1,1].forEach(function(side){
  bx(st2,side*1.06,.78,-.2,.3,.62,1.9,olive);
  bx(st2,side*1.22,.95,-.2,.04,.1,1.7,iron);
  bx(st2,side*1.22,.62,-.75,.04,.16,.3,amber);
  bx(st2,side*1.22,.62,.35,.04,.16,.3,amber);
  bx(st2,side*1.12,.34,.75,.34,.07,1.3,steel);
  segment(st2,[side*.95,.55,1.35],
   [side*1.12,.36,1.35],.04,iron);
  segment(st2,[side*.95,.55,.15],
   [side*1.12,.36,.15],.04,iron);
  bx(st2,side*1.04,1.32,-1.85,.14,.5,.9,canvas);});
 bx(st2,-.45,1.28,-2.35,.8,.42,.7,wood,.06);
 bx(st2,.48,1.24,-2.3,.72,.36,.64,slate,-.05);
 S.kitStages[2]=st2;
 /* ch6: rear winch, recovery boards, jerry rack, water tank */
 var st6=stageNode(g,"r91kit_ch6");
 bx(st6,0,.62,-3.05,1.5,.5,.34,iron);
 var drum=cy(st6,0,.68,-3.28,.42,.8,steel,14);
 drum.rotation.z=Math.PI/2;
 [-.46,.46].forEach(function(x){
  var flange=cy(st6,x,.68,-3.28,.58,.08,amber,14);
  flange.rotation.z=Math.PI/2;});
 segment(st6,[0,.68,-3.3],[0,.42,-3.75],.035,steel);
 bx(st6,0,.38,-3.82,.22,.3,.1,rust);
 [-1,1].forEach(function(side){
  bx(st6,side*1.08,1.05,-1.15,.1,1.15,1.9,amber);
  for(var ri=0;ri<5;ri++)
   bx(st6,side*1.14,.62+ri*.22,-1.15,.04,.09,1.7,iron);
  segment(st6,[side*1.02,1.68,-1.95],
   [side*1.08,1.62,-1.15],.04,steel);});
 [-.62,-.21,.21,.62].forEach(function(x,i){
  bx(st6,x,1.32,-2.72,.36,.62,.24,
   i%2?olive:rust);
  bx(st6,x,1.68,-2.72,.2,.1,.14,iron);});
 var tank=cy(st6,0,1.62,-1.55,.78,1.7,slate,16);
 tank.rotation.z=Math.PI/2;
 [-.55,.55].forEach(function(x){
  var band=cy(st6,x,1.62,-1.55,.84,.1,iron,16);
  band.rotation.z=Math.PI/2;});
 segment(st6,[.8,1.5,-1.55],[1.05,.8,-1.9],.045,steel);
 bx(st6,1.06,.68,-1.95,.16,.3,.16,amber);
 bx(st6,-.7,2.15,-.4,.9,.3,1.1,canvas,.05);
 bx(st6,.55,2.1,-.35,.8,.24,1,olive,-.04);
 [-.6,0,.6].forEach(function(x,i){
  bx(st6,x,2.02,-2.95,.34,.26,.1,
   i===1?S.kitLampMat:amber);});
 S.kitStages[6]=st6;
 finish(g,false);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,lights:false,recovery:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[2])S.kitStages[2].setEnabled(chapter>=2);
 if(S.kitStages[6])S.kitStages[6].setEnabled(chapter>=6);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  lights:chapter>=2,recovery:chapter>=6,
  chapter:chapter};}
function bedReadout(type,dist){
 if(type!=="bed")return null;
 dist=Math.max(0,Number(dist)||0);
 var band=dist<=10?"close":dist<=20?"good":"far";
 var text=band==="close"?
  "bed · "+Math.round(dist)+
   "m from the core, sleep inside the noise of home":
  band==="good"?
  "bed · "+Math.round(dist)+
   "m from the core, quiet enough, still under the wall":
  "bed · "+Math.round(dist)+
   "m from the core, a long dark walk to your own bed";
 return {band:band,dist:Math.round(dist),text:text};}
function bedEl(){
 var el=document.getElementById("r91bed");
 if(!el){el=document.createElement("div");
  el.id="r91bed";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "top:min(712px,calc(100vh - 94px));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(161,136,153,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);}
 return el;}
function bedTick(){
 var el=bedEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.bed&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var dist=Math.hypot((ghost.x||0)-4,(ghost.z||0)+3);
 var r=bedReadout(ghost.type,dist);
 if(!r){el.style.opacity="0";return}
 var colour=r.band==="close"?"#8da77c":
  r.band==="good"?"#d4b96a":"#bc5146";
 var html="<b style='color:"+colour+"'>Bed</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastBedHTML){
  el.innerHTML=html;S.lastBedHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x+64,PL.z-104);
  var cy2=dy>180;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.land){var dt=Math.hypot(PL.x-96,PL.z-196);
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
 if(S.cabinMat)S.cabinMat.emissiveColor=
  dark&&S.beacon?
  new BABYLON.Color3(.3,.16,.1):
  new BABYLON.Color3(0,0,0);
 if(S.lampMat)S.lampMat.emissiveColor=
  dark&&S.beacon&&Math.floor(now/2600)%2===0?
  new BABYLON.Color3(.9,.35,.25):
  new BABYLON.Color3(0,0,0);
 if(S.kitLampMat)S.kitLampMat.emissiveColor=
  dark&&S.beacon&&S.kitChapter>=2?
  new BABYLON.Color3(.85,.62,.3):
  new BABYLON.Color3(0,0,0);}
function soundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)return;
 var now=Date.now();
 var d=Math.hypot(PL.x+64,PL.z-104);
 if(d<18&&now-S.lastSoundAt>30000){
  S.lastSoundAt=now;
  playSample("fire",clamp(.3-d*.014,.05,.3));}
 var dt=Math.hypot(PL.x-96,PL.z-196);
 if(dt<95&&now-S.lastLandAt>34000){
  S.lastLandAt=now;
  playSample("creak",clamp(.2-dt*.0016,.05,.2));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)bedTick();}
 catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF90&&
      DF90.state().ready))return;
 S.ready=true;
 buildYard();buildLand();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.land)buildLand();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF91B={refreshYard:refreshYard,
 racksFor:racksFor,refreshKit:refreshKit,
 bedReadout:bedReadout,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","bed","kitOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();},
 state:function(){return {ready:S.ready,
  yard:!!S.yard,yardParts:S.yardParts,
  yardChapter:S.yardChapter,racksOn:S.racksOn,
  yardCulled:S.yardCulled,land:!!S.land,
  landParts:S.landParts,
  landCulled:S.landCulled,
  kit:!!S.kit,kitParts:S.kitParts,
  kitChapter:S.kitChapter,errors:S.errors};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
