/* Dead Frequency round layers chunk 7/15 (extracted R109, deferred; order preserved). */
/* Round 67: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start/HUD: the daylight budget. One slim plate that
     only appears when light is actually running out (last
     90s of day, last 60s of dusk, last 45s of night), plus
     a single teaching appearance in the first minute of a
     Day 1 session. It names the seconds left, the distance
     home, and whether home is still walkable. Then gone.
   - Save: dusk checkpoint. The day-to-dusk transition
     fires one milestone autosave per day and verifies the
     full save chain right after, silently on success,
     loudly only if the chain fails. Counters in panel.
   - Laptop: battery and pixel budget. Real battery level
     and charging state (where the browser exposes it)
     drive a plain verdict, and one button caps effective
     pixel ratio at 1.5x on high-DPR laptop panels, with
     one-click restore. Nothing retunes itself.
   - Upgrades visible: a keeper's outfitter south-west of
     the base grows a coat rack, boot bench, pack shelf,
     canopy and banner by chapter; ration tins track food
     stock and component bins track components. Spending
     or stocking shows on the shelves.
   - World: a derelict airfield on the east horizon,
     control tower, runway edge lights, hangar and a
     wrecked airliner; its beacon blinks after dusk.
   - Vehicle: an expedition load bed on the truck itself.
     Crates stack with carried wood and scrap, beside a
     barrel, canvas roll and spare tyres, so a loaded
     truck reads loaded.
   - Building: a clearance warning while placing, shown
     only when the ghost crowds an existing structure
     inside 1.2m, where repair access gets blocked.
   - Atmosphere: recorded metal clinks near the outfitter
     only. No synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,errors:0,
 budget:true,sounds:true,lamp:true,
 clearance:true,loadOn:true,
 budgetShown:0,duskCheckpoints:0,duskFails:0,
 lastDuskDay:0,prevPhase:"",playingSince:0,
 wasPlaying:false,pixelCapApplied:0,prevScale:null,
 battery:null,lastBudgetHTML:"",saveWrapped:false};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r67")||"null");
 if(p){
  ["budget","sounds","lamp","clearance","loadOn"]
   .forEach(function(k){if(p[k]===false)S[k]=false});
  ["budgetShown","duskCheckpoints","duskFails",
   "lastDuskDay","pixelCapApplied"].forEach(
   function(k){
    if(typeof p[k]==="number")S[k]=p[k]});
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r67",
  JSON.stringify({budget:S.budget,sounds:S.sounds,
   lamp:S.lamp,clearance:S.clearance,loadOn:S.loadOn,
   budgetShown:S.budgetShown,
   duskCheckpoints:S.duskCheckpoints,
   duskFails:S.duskFails,lastDuskDay:S.lastDuskDay,
   pixelCapApplied:S.pixelCapApplied}))}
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
function copyText(text){
 function fallback(){
  try{
   var ta=document.createElement("textarea");
   ta.value=text;
   ta.style.cssText="position:fixed;opacity:0";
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

/* ===== daylight budget: only when light runs out ===== */
function fmtClock(sec){
 sec=Math.max(0,Math.round(sec));
 var m=Math.floor(sec/60),s=sec%60;
 return m+":"+(s<10?"0":"")+s;
}
function budgetReadout(s){
 s=s||{};
 var phase=["day","dusk","night"].indexOf(s.phase)>=0?
  s.phase:"day";
 var left=Math.max(0,Number(s.phaseT)||0);
 var day=Math.max(1,Math.round(Number(s.day)||1));
 var dist=Math.max(0,Number(s.distCore)||0);
 var teach=!!s.teach;
 var limit=phase==="day"?90:phase==="dusk"?60:45;
 var show=left<=limit||(teach&&phase==="day");
 if(!show)
  return {show:false,phase:phase,secondsLeft:left,
   text:""};
 var label=phase==="day"?"of light left":
  phase==="dusk"?"to full dark":"to dawn";
 var urgency=phase==="night"?"calm":
  left<=30?"critical":left<=60?"warn":"note";
 var advice;
 if(phase==="night")advice="hold until first light";
 else if(dist<=14)advice="you are home, spend stock";
 else if(dist>left*4.2)
  advice=Math.round(dist)+"m home, too far to walk, run or drive";
 else advice=Math.round(dist)+"m home, head back now";
 if(teach&&left>limit)
  advice="loot close, be home before this runs out";
 return {show:true,phase:phase,secondsLeft:left,
  urgency:urgency,distCore:Math.round(dist),
  text:fmtClock(left)+" "+label+" · "+advice};
}
function liveBudget(){
 var teach=!!(window.G&&Number(G.day)===1&&
  S.playingSince&&Date.now()-S.playingSince<60000);
 return budgetReadout({
  phase:window.G?G.phase:"day",
  phaseT:window.G?G.phaseT:0,
  day:window.G?G.day:1,
  distCore:window.PL?Math.hypot(PL.x-4,PL.z+3):0,
  teach:teach});
}
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r67budget{position:fixed;left:50%;top:128px;"+
 "transform:translateX(-50%);z-index:6;"+
 "pointer-events:none;opacity:0;"+
 "transition:opacity .5s;white-space:nowrap;"+
 "background:rgba(20,22,20,.84);"+
 "border:1px solid rgba(212,185,106,.45);"+
 "border-radius:2px;padding:7px 16px;color:#e2dfd3;"+
 "font:600 13px 'Barlow Condensed',sans-serif;"+
 "letter-spacing:.13em;text-transform:uppercase}"+
 "#r67budget b{color:#d4b96a}"+
 "#r67budget.warn{border-color:rgba(232,120,50,.6)}"+
 "#r67budget.warn b{color:#e87832}"+
 "#r67budget.critical{border-color:rgba(188,81,70,.7)}"+
 "#r67budget.critical b{color:#bc5146}"+
 "@media (max-width:760px){#r67budget{top:116px;"+
 "white-space:normal;text-align:center;max-width:92vw}}";
 document.head.appendChild(st);
}
function budgetEl(){
 var el=document.getElementById("r67budget");
 if(!el){
  el=document.createElement("div");
  el.id="r67budget";
  el.setAttribute("role","status");
  el.setAttribute("aria-live","polite");
  document.body.appendChild(el);
 }
 return el;
}
var budgetWasShown=false;
function budgetTick(){
 var playing=!!(window.G&&G.playing);
 if(playing&&!S.wasPlaying)S.playingSince=Date.now();
 if(!playing)S.playingSince=0;
 S.wasPlaying=playing;
 var el=budgetEl();
 var r=liveBudget();
 var on=S.budget&&playing&&r.show&&
  !G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";budgetWasShown=false;
  return}
 if(!budgetWasShown){S.budgetShown++;storePrefs();
  budgetWasShown=true}
 el.className=r.urgency==="calm"?"":r.urgency;
 var parts=r.text.split(" · ");
 var html="<b>"+esc(parts[0])+"</b> &middot; "+
  esc(parts.slice(1).join(" · "));
 if(html!==S.lastBudgetHTML){
  el.innerHTML=html;S.lastBudgetHTML=html;
 }
 el.style.opacity=".94";
}

/* ===== dusk checkpoint: autosave + chain verify ===== */
function duskVerdict(s){
 s=s||{};
 var day=Math.max(1,Math.round(Number(s.day)||1));
 var lastDay=Math.round(Number(s.lastDuskDay)||0);
 var due=!!(s.playing&&s.phase==="dusk"&&
  day!==lastDay);
 return {due:due,day:day,
  text:due?"dusk checkpoint due for day "+day:
   s.phase!=="dusk"?"waiting for dusk":
   "day "+day+" checkpoint already taken"};
}
function runDuskCheckpoint(manual){
 var day=window.G?Math.max(1,Number(G.day)||1):1;
 var saved=false,chainOk=null,chainText="";
 try{saved=!!(window.DF42&&
  DF42.autosave(manual?"manual-checkpoint":
   "dusk-checkpoint"))}catch(e){}
 try{
  if(window.DF&&DF.exportSave){
   var audit=(window.DF67&&DF67.auditSaveChain)?
    DF67.auditSaveChain(DF.exportSave()):
    (window.DF66?DF66.auditSaveChain(DF.exportSave()):
     null);
   if(audit){chainOk=!!audit.ok;chainText=audit.text}
  }
 }catch(e){chainOk=false;chainText="audit threw"}
 if(saved&&chainOk!==false){
  S.duskCheckpoints++;
  if(!manual)S.lastDuskDay=day;
  if(manual)toast("<b>Checkpoint saved.</b> "+
   "Save chain verified.",4600);
 }else{
  S.duskFails++;
  toast("<b>Dusk checkpoint problem.</b> "+
   (saved?"Autosaved, but the save chain failed: "+
    esc(chainText)+". Export a copy from the panel.":
    "Autosave did not complete. Save manually "+
    "from the panel."),7200);
 }
 storePrefs();
 refreshSections();
 return {saved:saved,chainOk:chainOk,
  chainText:chainText,day:day};
}
function duskTick(){
 var playing=!!(window.G&&G.playing);
 var phase=window.G?G.phase:"";
 var v=duskVerdict({playing:playing,phase:phase,
  day:window.G?G.day:1,lastDuskDay:S.lastDuskDay});
 if(v.due&&S.prevPhase==="day")
  runDuskCheckpoint(false);
 else if(v.due&&S.prevPhase==="")
  S.lastDuskDay=v.day,storePrefs();
 S.prevPhase=playing?phase:"";
}

/* ===== laptop: battery verdict + pixel-ratio cap ===== */
function batteryVerdict(s){
 s=s||{};
 if(s.level==null||!isFinite(Number(s.level)))
  return {known:false,
   text:"battery not exposed by this browser"};
 var pct=Math.round(clamp(Number(s.level),0,1)*100);
 if(s.charging)
  return {known:true,pct:pct,charging:true,
   text:"on mains, battery "+pct+"%, full quality fine"};
 if(pct<=25)
  return {known:true,pct:pct,charging:false,
   text:"battery "+pct+"% and draining, "+
    "pixel cap or balanced preset advised"};
 if(pct<=50)
  return {known:true,pct:pct,charging:false,
   text:"battery "+pct+"%, pixel cap stretches the session"};
 return {known:true,pct:pct,charging:false,
  text:"battery "+pct+"%, headroom is fine"};
}
function watchBattery(){
 try{
  if(!navigator.getBattery)return;
  navigator.getBattery().then(function(b){
   function upd(){
    S.battery={level:b.level,charging:!!b.charging};
   }
   upd();
   b.addEventListener("levelchange",upd);
   b.addEventListener("chargingchange",upd);
  }).catch(function(){});
 }catch(e){}
}
function pixelCapTarget(dpr,current){
 var ratio=clamp(Number(dpr)||1,1,4);
 var cur=clamp(Number(current)||1,.5,3.6);
 var cap=clamp(ratio/1.5,1,2.2);
 return Math.round(Math.max(cur,cap)*100)/100;
}
function engineNow(){
 try{return window.scene?scene.getEngine():null}
 catch(e){return null}
}
function applyPixelCap(){
 var eng=engineNow();
 var dpr=window.devicePixelRatio||1;
 if(eng&&eng.getHardwareScalingLevel){
  var cur=eng.getHardwareScalingLevel();
  var hadPrev=S.prevScale!=null;
  if(!hadPrev)S.prevScale=cur;
  var target=pixelCapTarget(dpr,cur);
  if(target<=cur+.001){
   if(!hadPrev)S.prevScale=null;
   toast("<b>Pixel cap already satisfied.</b> "+
    "Current render scale "+cur.toFixed(2)+
    " is already at or under the 1.5x cap for a "+
    dpr.toFixed(2)+"x panel.",5600);
  }else{
   eng.setHardwareScalingLevel(target);
   S.pixelCapApplied++;storePrefs();
   toast("<b>Pixel cap applied.</b> Effective ratio "+
    "capped near 1.5x (panel "+dpr.toFixed(2)+
    "x, render scale "+target.toFixed(2)+").",5600);
  }
 }else{
  toast("<b>Pixel cap unavailable</b> on this engine.",
   4200);
 }
 playSample("ui-click1",.3);
 refreshSections();
}
function restoreScale(){
 var eng=engineNow();
 if(eng&&S.prevScale!=null){
  eng.setHardwareScalingLevel(S.prevScale);
  toast("<b>Render scale restored</b> to "+
   S.prevScale.toFixed(2)+".",4200);
  S.prevScale=null;
 }else toast("<b>No pixel cap to restore.</b>",3800);
 playSample("ui-click1",.3);
 refreshSections();
}
function batteryText(){
 return batteryVerdict(S.battery||{}).text;
}
function copyReport(){
 var b=liveBudget();
 var text="Dead Frequency round 67 report\n"+
  "Daylight budget: "+
  (b.show?b.text:"not showing, light is ample")+
  "; shown "+S.budgetShown+" time(s)\n"+
  "Dusk checkpoints: "+S.duskCheckpoints+
  " taken, "+S.duskFails+" failed, last day "+
  S.lastDuskDay+"\n"+
  "Laptop battery: "+batteryText()+
  "; pixel cap applied "+S.pixelCapApplied+
  " time(s), panel ratio "+
  (window.devicePixelRatio||1).toFixed(2)+"x\n"+
  "Quality "+(window.G?G.quality:"?");
 return copyText(text).then(function(ok){
  if(ok){
   toast("<b>Round 67 report copied.</b>",3800);
   playSample("ui-click1",.3);
  }
  return ok;
 });
}
function refreshSections(){
 try{if(window.DF67&&DF67.refreshSections)
  DF67.refreshSections()}catch(e){}
}
watchBattery();
window.DF67A={budgetReadout:budgetReadout,
 liveBudget:liveBudget,fmtClock:fmtClock,
 duskVerdict:duskVerdict,
 runDuskCheckpoint:runDuskCheckpoint,
 batteryVerdict:batteryVerdict,batteryText:batteryText,
 pixelCapTarget:pixelCapTarget,
 applyPixelCap:applyPixelCap,restoreScale:restoreScale,
 copyReport:copyReport,css:css,
 tick:function(){budgetTick();duskTick()},
 setPrefs:function(p){
  if(!p)return;
  ["budget","sounds","lamp","clearance","loadOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["budgetShown","duskCheckpoints","duskFails",
   "lastDuskDay","pixelCapApplied"].forEach(
   function(k){
    if(typeof p[k]==="number"&&isFinite(p[k]))
     S[k]=clamp(Math.round(p[k]),0,1e6)});
  storePrefs();
 },
 state:function(){
  var b=liveBudget();
  return {budget:S.budget,sounds:S.sounds,lamp:S.lamp,
   clearance:S.clearance,loadOn:S.loadOn,
   budgetText:b.show?b.text:"light ample",
   budgetShown:S.budgetShown,
   duskCheckpoints:S.duskCheckpoints,
   duskFails:S.duskFails,lastDuskDay:S.lastDuskDay,
   battery:batteryText(),
   pixelCapApplied:S.pixelCapApplied,
   prevScale:S.prevScale,errors:S.errors};
 }};
})();
;
/* Round 67 continued: outfitter, airfield, load bed,
   clearance. Own helpers, publishes DF67B; final block
   wires panel, save trailer and proof. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,lamp:true,
 clearance:true,loadOn:true,
 outfitter:null,outfitterParts:0,outfitterStages:{},
 outfitterChapter:-1,tins:[],tinsOn:-1,
 bins:[],binsOn:-1,packs:[],packsOn:-1,
 outfitterLampMat:null,
 airfield:null,airfieldParts:0,airfieldLampMat:null,
 beaconMat:null,
 load:null,loadParts:0,loadCrates:[],cratesOn:-1,
 lastClearHTML:"",lastSoundAt:0,frame:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r67")||"null");
 if(p)["sounds","lamp","clearance","loadOn"].forEach(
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
 var b=BABYLON.MeshBuilder.CreateBox("r67bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r67cy",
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

/* ===== keeper's outfitter: grows by chapter, stock visible ===== */
function tinsFor(food){
 return clamp(Math.floor(Number(food)||0),0,10);
}
function binsFor(comp){
 return clamp(Math.floor(Number(comp)||0),0,8);
}
function packsFor(chapter){
 return clamp(Math.round(Number(chapter)||1),1,5);
}
function buildOutfitter(){
 if(S.outfitter||!window.scene)return;
 var g=new BABYLON.TransformNode("r67outfitter",scene);
 var wood=mat("r67o_wood","#7a5c3a"),
  darkWood=mat("r67o_dwood","#54402a"),
  steel=mat("r67o_steel","#454e4a"),
  iron=mat("r67o_iron","#2e3436"),
  olive=mat("r67o_olive","#596348"),
  cream=mat("r67o_cream","#ddd6c2"),
  red=mat("r67o_red","#94452e"),
  amber=mat("r67o_amber","#d58b45"),
  canvasM=mat("r67o_canvas","#8a8464"),
  leather=mat("r67o_leather","#6b4a30");
 bx(g,0,.07,0,10.6,.14,8.4,
  mat("r67o_gravel","#6e6a5e"));
 /* chapter 1: counter, ration shelf, first pack */
 bx(g,-2.6,.55,2.4,4.4,.16,1.3,wood);
 [[-4.6,1.9],[-.6,1.9],[-4.6,2.9],[-.6,2.9]]
  .forEach(function(p){
   bx(g,p[0],.27,p[1],.16,.54,.16,darkWood)});
 bx(g,-3.6,.82,2.4,1.0,.4,.8,leather);
 bx(g,-1.7,.76,2.4,.8,.28,.62,cream);
 segment(g,[-2.2,.95,2.1],[-1.6,.85,2.7],.05,iron);
 /* ration shelf: ten tins track food */
 [[-4.6,-3.2],[.4,-3.2]].forEach(function(p){
  bx(g,p[0],1.0,p[1],.16,2.0,.16,steel)});
 [.45,1.15,1.85].forEach(function(y){
  bx(g,-2.1,y,-3.2,5.4,.12,.95,darkWood)});
 S.tins=[];
 for(var ti=0;ti<10;ti++){
  var tin=stageNode(g,"r67tin");
  tin.position.set(-4.2+(ti%5)*1.05,
   ti<5?.51:1.21,-3.2);
  cy(tin,0,.26,0,.44,.52,ti%3===0?amber:steel,12);
  cy(tin,0,.55,0,.46,.07,iron,12);
  bx(tin,0,.26,.24,.3,.3,.04,ti%2?red:cream);
  S.tins.push(tin);
 }
 /* component bins: eight bins track components */
 S.bins=[];
 for(var bi=0;bi<8;bi++){
  var bin=stageNode(g,"r67bin");
  bin.position.set(2.2+(bi%4)*1.15,0,
   bi<4?-3.1:-1.7);
  bx(bin,0,.34,0,1.0,.68,.95,bi%2?olive:steel);
  bx(bin,0,.72,0,.86,.1,.8,iron);
  bx(bin,-.22,.82,-.18,.3,.12,.3,amber);
  bx(bin,.2,.82,.16,.26,.12,.26,cream);
  S.bins.push(bin);
 }
 /* five expedition packs, count tracks chapter */
 S.packs=[];
 for(var pi=0;pi<5;pi++){
  var pack=stageNode(g,"r67pack");
  pack.position.set(4.35,0,-.4+pi*1.05);
  bx(pack,0,.62,0,.78,1.24,.5,
   pi%2?canvasM:olive);
  bx(pack,0,1.32,0,.6,.22,.42,leather);
  bx(pack,0,.62,.29,.5,.7,.08,pi%2?red:amber);
  segment(pack,[-.28,1.15,.27],[-.28,.25,.27],
   .06,darkWood);
  segment(pack,[.28,1.15,.27],[.28,.25,.27],
   .06,darkWood);
  cy(pack,.48,.85,0,.2,.62,steel,10);
  S.packs.push(pack);
 }
 cy(g,-4.5,.55,.6,1.0,1.1,steel,12);
 bx(g,.8,.5,3.4,1.25,1.0,1.25,wood,.3);
 /* chapter 2: coat rack and boot bench */
 var st2=stageNode(g,"r67outfitter_ch2");
 bx(st2,-4.7,1.05,-.6,.16,2.1,.16,darkWood);
 bx(st2,-3.1,1.05,-.6,.16,2.1,.16,darkWood);
 segment(st2,[-4.7,2.0,-.6],[-3.1,2.0,-.6],.07,steel);
 for(var ci=0;ci<3;ci++){
  var cx=-4.35+ci*.9;
  segment(st2,[cx,2.0,-.6],[cx,1.82,-.6],.04,iron);
  bx(st2,cx,1.25,-.6,.62,1.1,.22,
   ci%2?olive:red);
  bx(st2,cx,.72,-.6,.66,.12,.26,darkWood);
 }
 bx(st2,-3.9,.42,.7,2.6,.14,.8,wood);
 [[-5.0,.45],[-2.8,.45],[-5.0,.95],[-2.8,.95]]
  .forEach(function(p){
   bx(st2,p[0],.2,p[1],.14,.4,.14,darkWood)});
 for(var bo=0;bo<3;bo++){
  var bxX=-4.7+bo*.85;
  bx(st2,bxX,.62,.7,.34,.28,.62,leather);
  bx(st2,bxX,.52,.98,.34,.1,.3,iron);
 }
 S.outfitterStages[2]=st2;
 /* chapter 3: pack shelf, lantern post, map board */
 var st3=stageNode(g,"r67outfitter_ch3");
 [[1.6,1.2],[4.9,1.2]].forEach(function(p){
  bx(st3,p[0],.95,p[1],.15,1.9,.15,steel)});
 [.5,1.25,1.85].forEach(function(y){
  bx(st3,3.25,y,1.2,3.6,.11,.85,darkWood)});
 [[2.3,.82],[3.3,.82],[4.3,.82],[2.8,1.57],
  [3.9,1.57]].forEach(function(p,i){
   bx(st3,p[0],p[1],1.2,.72,.55,.55,
    i%2?canvasM:cream,i*.2)});
 bx(st3,-.4,1.35,-.9,2.2,1.7,.1,darkWood);
 bx(st3,-.4,1.35,-.83,1.9,1.4,.05,cream);
 segment(st3,[-1.1,.85,-.79],[.2,1.7,-.79],.045,red);
 segment(st3,[.2,1.7,-.79],[.45,1.05,-.79],.045,olive);
 cy(st3,5.0,1.5,3.4,.16,3.0,iron,10);
 segment(st3,[5.0,2.95,3.4],[4.3,2.95,3.4],.07,iron);
 S.outfitterLampMat=mat("r67o_lamp","#f2d49a","#000000");
 bx(st3,4.2,2.68,3.4,.34,.46,.34,S.outfitterLampMat);
 bx(st3,4.2,2.98,3.4,.42,.08,.42,iron);
 S.outfitterStages[3]=st3;
 /* chapter 4: canopy over the counter, supply crates */
 var st4=stageNode(g,"r67outfitter_ch4");
 [[-4.9,1.2],[.2,1.2],[-4.9,3.8],[.2,3.8]]
  .forEach(function(p){
   bx(st4,p[0],1.65,p[1],.17,3.3,.17,darkWood)});
 var canopy=bx(st4,-2.35,3.42,2.5,5.6,.1,3.2,olive);
 canopy.rotation.z=.08;
 var canopy2=bx(st4,-2.35,3.34,2.5,5.75,.06,3.35,iron);
 canopy2.rotation.z=.08;
 [[1.4,3.2],[2.6,3.2],[2.0,2.0]].forEach(
  function(p,i){
   bx(st4,p[0],.55,p[1],1.05,1.1,1.05,
    i%2?wood:cream,i*.4)});
 segment(st4,[-4.9,3.2,3.8],[-5.3,.4,4.2],.04,iron);
 segment(st4,[.2,3.2,1.2],[.6,.4,.8],.04,iron);
 S.outfitterStages[4]=st4;
 /* chapter 5: banner and pennant string */
 var st5=stageNode(g,"r67outfitter_ch5");
 bx(st5,-4.8,2.1,-3.9,.16,4.2,.16,darkWood);
 bx(st5,4.8,2.1,-3.9,.16,4.2,.16,darkWood);
 bx(st5,0,3.8,-3.9,6.6,.95,.07,cream);
 bx(st5,0,3.8,-3.83,1.5,.6,.05,red);
 bx(st5,-2.6,3.8,-3.83,1.4,.95,.04,olive);
 bx(st5,2.6,3.8,-3.83,1.4,.95,.04,olive);
 for(var pe=0;pe<7;pe++){
  var px=-3.6+pe*1.2;
  var flag=bx(st5,px,3.05-Math.sin(pe/6*Math.PI)*.3,
   -3.9,.5,.62,.04,pe%2?amber:red);
  flag.rotation.z=(pe%2?.12:-.12);
 }
 segment(st5,[-4.8,3.35,-3.9],[0,2.95,-3.9],.035,iron);
 segment(st5,[0,2.95,-3.9],[4.8,3.35,-3.9],.035,iron);
 S.outfitterStages[5]=st5;
 g.position.set(-27,0,19);
 g.rotation.y=.35;
 finish(g);
 S.outfitter=g;
 refreshOutfitter();
}
function refreshOutfitter(forceFood,forceComp,forceChapter){
 if(!S.outfitter)
  return {parts:0,tins:0,bins:0,packs:0};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 var food=forceFood!=null?forceFood:resNow("food");
 var comp=forceComp!=null?forceComp:resNow("comp");
 [2,3,4,5].forEach(function(n){
  if(S.outfitterStages[n])
   S.outfitterStages[n].setEnabled(chapter>=n);
 });
 var tins=tinsFor(food),bins=binsFor(comp),
  packs=packsFor(chapter);
 S.tins.forEach(function(t,i){t.setEnabled(i<tins)});
 S.bins.forEach(function(b,i){b.setEnabled(i<bins)});
 S.packs.forEach(function(p,i){
  p.setEnabled(i<packs)});
 S.outfitterChapter=chapter;S.tinsOn=tins;
 S.binsOn=bins;S.packsOn=packs;
 S.outfitterParts=countVisible(S.outfitter);
 return {parts:S.outfitterParts,tins:tins,bins:bins,
  packs:packs,chapter:chapter};
}
function outfitterTick(now){
 if(S.outfitterLampMat)
  S.outfitterLampMat.emissiveColor=
   (isDark()&&!extrasOff()&&S.outfitterChapter>=3)?
   new BABYLON.Color3(.95,.66,.3):
   new BABYLON.Color3(0,0,0);
 if(S.airfieldLampMat)
  S.airfieldLampMat.emissiveColor=
   (S.lamp&&isDark()&&!extrasOff())?
   new BABYLON.Color3(.9,.6,.26):
   new BABYLON.Color3(0,0,0);
 if(S.beaconMat){
  var on=S.lamp&&isDark()&&!extrasOff()&&
   (reducedMotion()||Math.sin(now/700)>0);
  S.beaconMat.emissiveColor=on?
   new BABYLON.Color3(.85,.25,.15):
   new BABYLON.Color3(0,0,0);
 }
}
function outfitterSoundTick(){
 if(!S.sounds||!window.G||!G.playing||!window.PL)
  return;
 if(G.phase==="night")return;
 if(Date.now()-S.lastSoundAt<80000)return;
 if(Math.random()>.015)return;
 if(Math.hypot(PL.x+27,PL.z-19)>=14)return;
 S.lastSoundAt=Date.now();
 playSample("clink"+(1+Math.floor(Math.random()*3)),
  .12);
}

/* ===== derelict airfield: east horizon ===== */
function buildAirfield(){
 if(S.airfield||!window.scene)return;
 var g=new BABYLON.TransformNode("r67airfield",scene);
 var stone=mat("r67a_stone","#6b6e66"),
  pale=mat("r67a_pale","#9a9c90"),
  darkStone=mat("r67a_dstone","#4c4f4a"),
  tarmac=mat("r67a_tarmac","#3c3f3d"),
  wood=mat("r67a_wood","#7a5c3a"),
  steel=mat("r67a_steel","#454e4a"),
  dark=mat("r67a_dark","#23282a"),
  rust=mat("r67a_rust","#7a4a34"),
  red=mat("r67a_red","#94452e"),
  cream=mat("r67a_cream","#ddd6c2"),
  olive=mat("r67a_olive","#596348"),
  white=mat("r67a_white","#c9c9c2");
 [[0,0,92,3.0],[26,16,40,2.2],[-26,14,42,2.4],
  [18,-19,34,2.0],[-19,-20,36,2.2]].forEach(
  function(r,i){
   var m=bx(g,r[0],r[3]/2-.7,r[1],r[2],r[3],
    r[2]*.7,stone,i*.3);
   m.rotation.z=(i%3-1)*.03;
  });
 bx(g,0,.12,4,84,.24,30,tarmac);
 /* runway centreline dashes and edge lights */
 for(var da=0;da<9;da++)
  bx(g,-36+da*9,.27,4,4.5,.05,.7,cream);
 S.airfieldLampMat=mat("r67a_lamp","#f2d49a","#000000");
 for(var el=0;el<10;el++){
  bx(g,-40.5+el*9,.5,-9.5,.42,.55,.42,
   S.airfieldLampMat);
  bx(g,-40.5+el*9,.5,17.5,.42,.55,.42,
   S.airfieldLampMat);
 }
 bx(g,-44,.9,4,1.2,1.8,20,rust);
 bx(g,44,.9,4,1.2,1.8,20,rust);
 /* control tower */
 bx(g,-30,7,-22,7,14,7,pale);
 bx(g,-30,14.6,-22,8.4,1.2,8.4,darkStone);
 bx(g,-30,16.6,-22,9.2,2.8,9.2,dark);
 bx(g,-30,18.4,-22,10,0.7,10,rust);
 for(var tw=0;tw<4;tw++){
  bx(g,-33.4+tw*2.3,16.7,-17.32,1.7,1.9,.16,cream);
  bx(g,-30,3.5+tw*3.2,-18.42,1.6,2.0,.16,dark);
 }
 S.beaconMat=mat("r67a_beacon","#c94a38","#000000");
 cy(g,-30,19.6,-22,.28,1.8,steel,8);
 bx(g,-30,20.7,-22,.62,.62,.62,S.beaconMat);
 segment(g,[-30,18.7,-22],[-24,12,-22],.06,dark);
 /* hangar with arched roof slabs */
 bx(g,-6,4.5,-24,26,9,14,olive);
 for(var hs=0;hs<5;hs++){
  var slab=bx(g,-6,9.6+Math.sin(hs/4*Math.PI)*1.6,
   -30.5+hs*3.25,27,.35,3.6,rust);
  slab.rotation.x=(hs-2)*.22;
 }
 bx(g,-6,4.2,-16.9,18,8.4,.3,dark);
 for(var hd=0;hd<5;hd++)
  bx(g,-13.2+hd*3.6,4.2,-16.7,.28,8.4,.18,steel);
 bx(g,-6,9.0,-16.8,10,1.1,.2,cream);
 /* wrecked airliner across the apron */
 var plane=stageNode(g,"r67plane");
 plane.position.set(18,0,6);
 plane.rotation.y=-.42;
 var fus=cy(plane,0,3.4,0,4.6,34,white,18);
 fus.rotation.z=Math.PI/2;
 var nose=cy(plane,19.5,3.4,0,4.4,5,white,18,.7);
 nose.rotation.z=Math.PI/2;
 bx(plane,16.8,4.6,1.9,3.4,1.1,.18,dark);
 bx(plane,16.8,4.6,-1.9,3.4,1.1,.18,dark);
 for(var pw=0;pw<10;pw++){
  bx(plane,-13+pw*2.9,4.1,2.32,1.4,1.0,.14,dark);
  bx(plane,-13+pw*2.9,4.1,-2.32,1.4,1.0,.14,dark);
 }
 bx(plane,0,3.0,2.34,30,.8,.1,red);
 bx(plane,0,3.0,-2.34,30,.8,.1,red);
 var wing=bx(plane,-1,2.6,8.5,7,.35,13,pale);
 wing.rotation.x=.06;
 var wing2=bx(plane,-1,2.2,-7.5,7,.35,10,pale);
 wing2.rotation.x=-.3;
 var eng1=cy(plane,1.5,1.7,7.5,1.9,3.6,steel,14);
 eng1.rotation.z=Math.PI/2;
 var eng2=cy(plane,1.5,1.4,-6.5,1.9,3.6,rust,14);
 eng2.rotation.z=Math.PI/2;
 bx(plane,-17.5,6.8,0,4.5,6.5,.4,red);
 bx(plane,-17.5,8.6,0,3.2,1.4,.44,cream);
 bx(plane,-16.5,4.4,3.6,3.6,.3,6.4,pale);
 bx(plane,-16.5,4.4,-3.6,3.6,.3,6.4,pale);
 [[10,2.2],[-8,2.6],[-8,-2.6]].forEach(function(p){
  cy(plane,p[0],1.0,p[1],.3,2.0,steel,8);
  var wheel=cy(plane,p[0],.55,p[1],1.1,.5,dark,14);
  wheel.rotation.x=Math.PI/2;
 });
 var torn=bx(plane,6,1.1,13,6,.3,4.5,rust,.7);
 torn.rotation.z=.18;
 /* crates, fuel drums, windsock, fence */
 [[-18,-12],[-15.8,-12],[30,-14]].forEach(
  function(p,i){
   bx(g,p[0],.9,p[1],1.8,1.8,1.8,i%2?wood:pale,
    i*.45)});
 for(var dr=0;dr<4;dr++)
  cy(g,34+dr*1.5,.75,-12,.95,1.5,dr%2?red:olive,12);
 cy(g,38,4.2,14,.22,8.4,steel,8);
 var sock=cy(g,40.2,8.0,14,1.1,4.2,red,10,.35);
 sock.rotation.z=Math.PI/2-.18;
 bx(g,38,6.4,14,2.6,1.2,.18,cream);
 for(var fp=0;fp<12;fp++)
  bx(g,-38.5+fp*7,.85,-13.5,.18,1.7,.18,wood);
 segment(g,[-38.5,1.42,-13.5],[38.5,1.42,-13.5],
  .08,wood);
 g.position.set(148,0,-72);
 g.rotation.y=-.5;
 finish(g);
 S.airfield=g;
 S.airfieldParts=g.getChildMeshes().length;
}

/* ===== truck load bed: crates track carried stock ===== */
function cratesFor(stock){
 var n=Number(stock)||0;
 return n>=70?4:n>=45?3:n>=25?2:n>=10?1:0;
}
function buildLoad(){
 if(S.load||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r67load",scene);
 g.parent=truck;
 var wood=mat("r67l_wood","#7a5c3a"),
  darkWood=mat("r67l_dwood","#54402a"),
  steel=mat("r67l_steel","#454e4a"),
  iron=mat("r67l_iron","#2e3436"),
  olive=mat("r67l_olive","#596348"),
  cream=mat("r67l_cream","#ddd6c2"),
  canvasM=mat("r67l_canvas","#8a8464"),
  red=mat("r67l_red","#94452e");
 /* bed rails */
 [-.92,.92].forEach(function(x){
  segment(g,[x,1.32,-2.5],[x,1.32,-.4],.07,steel);
  [-2.4,-1.45,-.5].forEach(function(z){
   bx(g,x,1.12,z,.09,.45,.09,iron)});
 });
 segment(g,[-.92,1.32,-2.5],[.92,1.32,-2.5],.07,steel);
 /* four crates, count tracks wood plus scrap */
 S.loadCrates=[];
 var spots=[[-.45,-2.05],[.45,-2.05],
  [-.45,-1.15],[.45,-1.15]];
 for(var i=0;i<4;i++){
  var crate=stageNode(g,"r67crate");
  crate.position.set(spots[i][0],0,spots[i][1]);
  bx(crate,0,1.18,0,.82,.62,.82,i%2?wood:olive);
  bx(crate,0,1.52,0,.88,.08,.88,darkWood);
  bx(crate,0,1.18,.43,.6,.4,.04,cream);
  segment(crate,[-.4,1.5,-.4],[.4,1.5,.4],.045,iron);
  segment(crate,[.4,1.5,-.4],[-.4,1.5,.4],.045,iron);
  S.loadCrates.push(crate);
 }
 /* barrel, canvas roll, spare tyres stay */
 cy(g,-.55,1.25,-.35,.62,.78,red,14);
 cy(g,-.55,1.68,-.35,.64,.08,iron,14);
 var roll=cy(g,.42,1.12,-.32,.42,1.15,canvasM,12);
 roll.rotation.x=Math.PI/2;
 segment(g,[.42,1.36,-.72],[.42,1.36,.08],.04,darkWood);
 [-.62,.62].forEach(function(x){
  var tyre=cy(g,x,1.05,-2.62,.78,.34,iron,16);
  tyre.rotation.x=Math.PI/2;
  var hub=cy(g,x,1.05,-2.82,.34,.1,steel,12);
  hub.rotation.x=Math.PI/2;
 });
 finish(g);
 S.load=g;
 S.loadParts=g.getChildMeshes().length;
 refreshLoad();
}
function refreshLoad(forceStock){
 if(!S.load)return {parts:0,crates:0};
 var stock=forceStock!=null?forceStock:
  resNow("wood")+resNow("scrap");
 var crates=cratesFor(stock);
 S.loadCrates.forEach(function(c,i){
  c.setEnabled(i<crates)});
 S.cratesOn=crates;
 S.load.setEnabled(S.loadOn);
 return {parts:S.loadParts,crates:crates,
  stock:Math.round(stock)};
}

/* ===== clearance warning while placing ===== */
function clearanceReadout(placing,structures){
 if(!placing)return null;
 var x=Number(placing.x)||0,z=Number(placing.z)||0;
 var nearest=null;
 (structures||[]).forEach(function(st){
  if(!st||st.dead)return;
  var d=Math.hypot(x-st.x,z-st.z);
  if(!nearest||d<nearest.dist)
   nearest={dist:d,type:String(st.type||"structure")};
 });
 var warn=!!(nearest&&nearest.dist<1.2);
 return {warn:warn,
  nearestType:nearest?nearest.type:null,
  nearestDist:nearest?
   Math.round(nearest.dist*10)/10:null,
  text:warn?"Crowded: "+nearest.type+" only "+
   (Math.round(nearest.dist*10)/10)+
   "m away, repair access blocked":
   nearest?"Clear of the nearest "+nearest.type+
    " by "+(Math.round(nearest.dist*10)/10)+"m":
   "No structures nearby"};
}
function clearanceEl(){
 var el=document.getElementById("r67clear");
 if(!el){
  el=document.createElement("div");
  el.id="r67clear";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "bottom:calc(284px + max(env(safe-area-inset-bottom,0px),"+
   "var(--bottom-padding,0px)));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(232,120,50,.55);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);
 }
 return el;
}
function clearanceTick(){
 var el=clearanceEl();
 var placing=null,structures=[];
 try{placing=typeof ad!=="undefined"?ad:null}catch(e){}
 try{structures=typeof structs!=="undefined"?structs:[]}
 catch(e){}
 var on=S.clearance&&placing&&window.G&&G.playing&&
  !G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var r=clearanceReadout(placing,structures);
 if(!r||!r.warn){el.style.opacity="0";return}
 var html="<b style='color:#e87832'>Crowded</b> "+
  "&middot; "+esc(r.nearestType)+" "+
  r.nearestDist+"m &middot; repair access blocked";
 if(html!==S.lastClearHTML){
  el.innerHTML=html;S.lastClearHTML=html;
 }
 el.style.opacity=".94";
}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{
  outfitterTick(now||performance.now());
  if(S.frame%3===0)clearanceTick();
 }catch(e){S.errors++}
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF66&&
      DF66.state().ready))
  return;
 S.ready=true;
 buildOutfitter();buildAirfield();buildLoad();
 requestAnimationFrame(animate);
 setInterval(function(){
  try{
   if(!S.outfitter)buildOutfitter();
   if(!S.airfield)buildAirfield();
   if(!S.load)buildLoad();
   refreshOutfitter();refreshLoad();
   outfitterSoundTick();
  }catch(e){S.errors++}
 },700);
}
window.DF67B={
 refreshOutfitter:refreshOutfitter,
 tinsFor:tinsFor,binsFor:binsFor,packsFor:packsFor,
 refreshLoad:refreshLoad,cratesFor:cratesFor,
 clearanceReadout:clearanceReadout,
 setPrefs:function(p){
  if(!p)return;
  ["sounds","lamp","clearance","loadOn"].forEach(
   function(k){if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshLoad();
 },
 state:function(){
  return {ready:S.ready,
   outfitter:!!S.outfitter,
   outfitterParts:S.outfitterParts,
   outfitterChapter:S.outfitterChapter,
   tinsOn:S.tinsOn,binsOn:S.binsOn,
   packsOn:S.packsOn,
   airfield:!!S.airfield,
   airfieldParts:S.airfieldParts,
   load:!!S.load,loadParts:S.loadParts,
   cratesOn:S.cratesOn,errors:S.errors};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 67 wiring: panel section, R67 save trailer, proof. */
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
 try{return window.DF67A?DF67A.state():{}}catch(e){
  return {}}
}
function bState(){
 try{return window.DF67B?DF67B.state():{}}catch(e){
  return {}}
}

/* ===== save chain audit including R67 ===== */
var EXPECTED=["~R40~","~R42~","~R45~","~R48~",
 "~R50~","~R51~","~R52~","~R53~","~R54~","~R55~",
 "~R56~","~R57~","~R58~","~R59~","~R60~","~R61~",
 "~R62~","~R63~","~R64~","~R65~","~R66~","~R67~"];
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
 var tail=code.split("~R67~");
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
 return "<div id='"+idPrefix+"67' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>DAYLIGHT BUDGET · OUTFITTER "+
  "· AIRFIELD · ROUND 67</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Daylight budget "+(a.budget?"ON":"OFF")+" · "+
  esc(a.budgetText||"light ample")+"<br>"+
  "Dusk checkpoint · "+(a.duskCheckpoints||0)+
  " taken, "+(a.duskFails||0)+" failed"+
  (a.lastDuskDay?", last day "+a.lastDuskDay:"")+"<br>"+
  "Laptop battery · "+esc(a.battery||"unknown")+
  "; pixel cap applied "+(a.pixelCapApplied||0)+
  " time(s)<br>"+
  "Keeper's outfitter chapter "+
  Math.max(1,b.outfitterChapter||1)+"/7 · "+
  Math.max(0,b.packsOn||0)+"/5 packs, "+
  Math.max(0,b.tinsOn||0)+"/10 tins (food), "+
  Math.max(0,b.binsOn||0)+"/8 bins (components)<br>"+
  "Derelict airfield east horizon · "+
  (b.airfieldParts||0)+" parts, beacon "+
  (a.lamp?"on":"off")+"<br>"+
  "Truck load bed · "+(b.loadParts||0)+
  " parts, "+Math.max(0,b.cratesOn||0)+
  "/4 crates from carried stock<br>"+
  "Clearance warning "+(a.clearance?"ON":"OFF")+
  " while placing inside 1.2m of a structure<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r67='budget'>Budget "+
  (a.budget?"off":"on")+"</button>"+
  "<button data-r67='checkpoint'>Checkpoint now</button>"+
  "<button data-r67='pixelcap'>Cap pixel ratio</button>"+
  "<button data-r67='restore'>Restore render scale</button>"+
  "<button data-r67='sounds'>Outfitter sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r67='lamp'>Airfield beacon "+
  (a.lamp?"off":"on")+"</button>"+
  "<button data-r67='clearance'>Clearance warning "+
  (a.clearance?"off":"on")+"</button>"+
  "<button data-r67='loadOn'>Truck load bed "+
  (a.loadOn?"off":"on")+"</button>"+
  "<button data-r67='copyreport'>Copy round 67 report</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r67]").forEach(
  function(btn){
   var act=btn.getAttribute("data-r67");
   btn.onclick=function(){
    playSample("ui-click1",.35);
    var a=aState();
    if(act==="checkpoint"){
     if(window.DF67A)DF67A.runDuskCheckpoint(true);
     return;
    }
    if(act==="pixelcap"){
     if(window.DF67A)DF67A.applyPixelCap();
     return;
    }
    if(act==="restore"){
     if(window.DF67A)DF67A.restoreScale();
     return;
    }
    if(act==="copyreport"){
     if(window.DF67A)DF67A.copyReport();
     return;
    }
    var next={};
    next[act]=!a[act];
    if(window.DF67A)DF67A.setPrefs(next);
    if(window.DF67B)DF67B.setPrefs(next);
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"67"))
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
   var old=c.querySelector("#"+pair[1]+"67");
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

/* ===== R67 save trailer ===== */
function trailerData(){
 var a=aState();
 return {v:1,budget:!!a.budget,sounds:!!a.sounds,
  lamp:!!a.lamp,clearance:!!a.clearance,
  loadOn:!!a.loadOn,
  budgetShown:a.budgetShown||0,
  duskCheckpoints:a.duskCheckpoints||0,
  duskFails:a.duskFails||0,
  lastDuskDay:a.lastDuskDay||0,
  pixelCapApplied:a.pixelCapApplied||0};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF67A)DF67A.setPrefs(data);
 if(window.DF67B)DF67B.setPrefs(data);
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF66&&DF66.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R67~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R67~");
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
     "Round 67 trailer was corrupt and was skipped.",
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
 if(!(window.scene&&window.G&&G.ready&&window.DF66&&
      DF66.state().ready&&window.DF67A&&window.DF67B&&
      DF67B.state().ready))
  return;
 S.ready=true;
 if(window.DF67A)DF67A.css();
 watchPanels();
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF67A)DF67A.tick();
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest67/.test(location.search+location.hash))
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
 step("daylight-budget",function(){
  var ample=DF67A.budgetReadout({phase:"day",
   phaseT:240,day:2,distCore:60,teach:false});
  var late=DF67A.budgetReadout({phase:"day",
   phaseT:75,day:2,distCore:120,teach:false});
  var dusk=DF67A.budgetReadout({phase:"dusk",
   phaseT:25,day:2,distCore:8,teach:false});
  var teach=DF67A.budgetReadout({phase:"day",
   phaseT:280,day:1,distCore:5,teach:true});
  var dawn=DF67A.budgetReadout({phase:"night",
   phaseT:40,day:2,distCore:5,teach:false});
  return !ample.show&&late.show&&
   late.urgency==="note"&&dusk.show&&
   dusk.urgency==="critical"&&teach.show&&
   dawn.show&&dawn.urgency==="calm"?
   late.text+" | "+dusk.text+" | "+teach.text:false;
 });
 step("outfitter-growth",function(){
  var f1=DF67B.refreshOutfitter(0,0,1);
  var f3=DF67B.refreshOutfitter(5,4,3);
  var f6=DF67B.refreshOutfitter(20,30,6);
  DF67B.refreshOutfitter();
  return f1.packs===1&&f1.tins===0&&f1.bins===0&&
   f3.packs===3&&f3.tins===5&&f3.bins===4&&
   f6.packs===5&&f6.tins===10&&f6.bins===8&&
   f6.parts>f3.parts&&f3.parts>f1.parts?
   "packs 1, 3, 5 by chapter; tins 0, 5, 10 "+
   "with food; bins 0, 4, 8 with components; parts "+
   f1.parts+" to "+f3.parts+" to "+f6.parts:false;
 });
 step("airfield",function(){
  var b=DF67B.state();
  return b.airfield&&b.airfieldParts>=90?
   b.airfieldParts+" parts east horizon, tower, "+
   "runway lights, hangar, wrecked airliner, beacon":
   false;
 });
 step("dusk-checkpoint",function(){
  var due=DF67A.duskVerdict({playing:true,
   phase:"dusk",day:3,lastDuskDay:2});
  var taken=DF67A.duskVerdict({playing:true,
   phase:"dusk",day:3,lastDuskDay:3});
  var day=DF67A.duskVerdict({playing:true,
   phase:"day",day:3,lastDuskDay:2});
  var menu=DF67A.duskVerdict({playing:false,
   phase:"dusk",day:3,lastDuskDay:2});
  return due.due&&!taken.due&&!day.due&&!menu.due?
   "due once at dusk, not twice, not by day, "+
   "not from the menu":false;
 });
 step("battery-pixel",function(){
  var low=DF67A.batteryVerdict({level:.18,
   charging:false});
  var mains=DF67A.batteryVerdict({level:.4,
   charging:true});
  var unknown=DF67A.batteryVerdict({});
  return low.known&&low.pct===18&&mains.charging&&
   !unknown.known&&
   DF67A.pixelCapTarget(2,1)===1.33&&
   DF67A.pixelCapTarget(1,1)===1&&
   DF67A.pixelCapTarget(2,1.6)===1.6?
   low.text+"; 2x panel caps at scale 1.33, "+
   "1x panel untouched, coarser scale kept; live: "+
   DF67A.batteryText():false;
 });
 step("truck-load",function(){
  var empty=DF67B.refreshLoad(0);
  var mid=DF67B.refreshLoad(30);
  var full=DF67B.refreshLoad(90);
  DF67B.refreshLoad();
  var b=DF67B.state();
  return b.load&&b.loadParts>=30&&
   empty.crates===0&&mid.crates===2&&
   full.crates===4?
   b.loadParts+" parts on the truck; crates "+
   "0, 2, 4 at stock 0, 30, 90":false;
 });
 step("clearance-warning",function(){
  var crowded=DF67B.clearanceReadout({x:10,z:-3},
   [{type:"wall",x:10.8,z:-3,dead:false},
    {type:"turret",x:30,z:20,dead:false}]);
  var clear=DF67B.clearanceReadout({x:10,z:-3},
   [{type:"wall",x:14,z:-3,dead:false}]);
  return crowded.warn&&
   crowded.nearestType==="wall"&&
   crowded.nearestDist===0.8&&!clear.warn?
   crowded.text:false;
 });
 step("export-chain-r67",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R67 chain, "+code.length+
   " chars, audit pass, import ok":false;
 });
 var el=document.createElement("pre");el.id="r67proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 67 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 67\n"+
  JSON.stringify(DF67.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF67={
 auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){
  var a=aState(),b=bState();
  return {ready:S.ready,
   budget:a.budget,budgetText:a.budgetText,
   budgetShown:a.budgetShown,
   duskCheckpoints:a.duskCheckpoints,
   duskFails:a.duskFails,lastDuskDay:a.lastDuskDay,
   battery:a.battery,
   pixelCapApplied:a.pixelCapApplied,
   outfitter:b.outfitter,
   outfitterParts:b.outfitterParts,
   outfitterChapter:b.outfitterChapter,
   tinsOn:b.tinsOn,binsOn:b.binsOn,
   packsOn:b.packsOn,
   airfield:b.airfield,airfieldParts:b.airfieldParts,
   load:b.load,loadParts:b.loadParts,
   cratesOn:b.cratesOn,
   saveWrapped:S.saveWrapped,
   errors:S.errors+(a.errors||0)+(b.errors||0),
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 68: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start/HUD: the vitals whisper. One slim plate that
     stays silent while the keeper is fine and speaks only
     when a vital crosses a line (bleeding, low health,
     hunger, thirst, infection), naming the worst problem
     and its remedy. One teaching appearance in the first
     minute of Day 1 so a new keeper learns it exists.
   - Save: autosave write timing. Every DF42 autosave is
     timed; slow writes (over 250ms, the kind that hitch a
     laptop) are counted, the worst is remembered, and a
     throttled warning suggests exporting a copy. The save
     itself is untouched, only measured.
   - Laptop: on-demand frame audit. One button samples two
     seconds of real frame times and reports average fps,
     p95 frame, worst hitch and dropped frames, with a
     plain verdict and the balanced preset one click away
     when p95 is over budget. Nothing retunes itself.
   - Upgrades visible: a keeper's wash yard west of the
     base grows wringer, lamp post, canopy and banner by
     chapter; tubs fill with water stock, soap crates
     track meds, garments on the lines track chapter.
   - World: a derelict fairground on the west horizon,
     still wheel with gondolas, ticket booth and a
     merry-go-round; its string lights blink after dusk.
   - Vehicle: an expedition roof tent on the truck rack.
     The rack is always there, the tent pitches itself at
     chapter 3, awning and ladder arrive at chapter 5.
   - Building: an affordability whisper while placing,
     naming the structure, its cost, and exactly what is
     short, only while the ghost is up.
   - Atmosphere: recorded waves near the wash yard only.
     No synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,errors:0,
 vitals:true,sounds:true,lamp:true,afford:true,
 tentOn:true,
 vitalsShown:0,savesTimed:0,slowSaves:0,
 worstSaveMs:0,lastSaveMs:null,lastSlowToast:0,
 auditsRun:0,lastAudit:null,
 playingSince:0,wasPlaying:false,
 lastVitalsHTML:"",saveWrapped:false};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r68")||"null");
 if(p){
  ["vitals","sounds","lamp","afford","tentOn"]
   .forEach(function(k){if(p[k]===false)S[k]=false});
  ["vitalsShown","savesTimed","slowSaves",
   "worstSaveMs","auditsRun"].forEach(function(k){
    if(typeof p[k]==="number")S[k]=p[k]});
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r68",
  JSON.stringify({vitals:S.vitals,sounds:S.sounds,
   lamp:S.lamp,afford:S.afford,tentOn:S.tentOn,
   vitalsShown:S.vitalsShown,
   savesTimed:S.savesTimed,slowSaves:S.slowSaves,
   worstSaveMs:S.worstSaveMs,
   auditsRun:S.auditsRun}))}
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

/* ===== vitals whisper: silent until a vital crosses ===== */
function vitalsReadout(s){
 s=s||{};
 var hp=Number(s.hp),maxhp=Math.max(1,Number(s.maxhp)||100);
 var hunger=Number(s.hunger),thirst=Number(s.thirst);
 var infection=Number(s.infection)||0;
 var bleeding=Number(s.bleeding)||0;
 var issues=[];
 if(bleeding>0)issues.push({sev:3,key:"bleeding",
  text:"bleeding · bandage now"});
 if(isFinite(hp)&&hp<=25)issues.push({sev:3,key:"hp",
  text:"health "+Math.round(hp)+" · heal or fall back"});
 else if(isFinite(hp)&&hp<=45)
  issues.push({sev:2,key:"hp",
   text:"health "+Math.round(hp)+" · heal soon"});
 if(infection>=50)issues.push({sev:3,key:"infection",
  text:"infection "+Math.round(infection)+
   " · antibiotics now"});
 else if(infection>=25)
  issues.push({sev:2,key:"infection",
   text:"infection "+Math.round(infection)+
    " · find antibiotics"});
 if(isFinite(thirst)&&thirst<=15)
  issues.push({sev:3,key:"thirst",
   text:"thirst "+Math.round(thirst)+" · drink now"});
 else if(isFinite(thirst)&&thirst<=30)
  issues.push({sev:2,key:"thirst",
   text:"thirst "+Math.round(thirst)+" · drink soon"});
 if(isFinite(hunger)&&hunger<=15)
  issues.push({sev:3,key:"hunger",
   text:"hunger "+Math.round(hunger)+" · eat now"});
 else if(isFinite(hunger)&&hunger<=30)
  issues.push({sev:2,key:"hunger",
   text:"hunger "+Math.round(hunger)+" · eat soon"});
 issues.sort(function(a,b){return b.sev-a.sev});
 if(!issues.length){
  if(s.teach)return {show:true,urgency:"calm",
   issues:0,text:"vitals quiet · this plate only "+
    "speaks when something is wrong"};
  return {show:false,urgency:"calm",issues:0,text:""};
 }
 var worst=issues[0];
 var extra=issues.length>1?
  " · +"+(issues.length-1)+" more":"";
 return {show:true,issues:issues.length,
  urgency:worst.sev>=3?"critical":"warn",
  key:worst.key,text:worst.text+extra};
}
function liveVitals(){
 var teach=!!(window.G&&Number(G.day)===1&&
  S.playingSince&&Date.now()-S.playingSince<45000);
 var pl=window.PL||{};
 return vitalsReadout({hp:pl.hp,maxhp:pl.maxhp,
  hunger:pl.hunger,thirst:pl.thirst,
  infection:pl.infection,bleeding:pl.bleeding,
  teach:teach});
}
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r68vitals{position:fixed;left:50%;top:172px;"+
 "transform:translateX(-50%);z-index:6;"+
 "pointer-events:none;opacity:0;"+
 "transition:opacity .5s;white-space:nowrap;"+
 "background:rgba(20,22,20,.84);"+
 "border:1px solid rgba(167,188,174,.4);"+
 "border-radius:2px;padding:7px 16px;color:#e2dfd3;"+
 "font:600 13px 'Barlow Condensed',sans-serif;"+
 "letter-spacing:.13em;text-transform:uppercase}"+
 "#r68vitals b{color:#a7bcae}"+
 "#r68vitals.warn{border-color:rgba(232,120,50,.6)}"+
 "#r68vitals.warn b{color:#e87832}"+
 "#r68vitals.critical{border-color:rgba(188,81,70,.75)}"+
 "#r68vitals.critical b{color:#bc5146}"+
 "@media (max-width:760px){#r68vitals{top:160px;"+
 "white-space:normal;text-align:center;max-width:92vw}}";
 document.head.appendChild(st);
}
function vitalsEl(){
 var el=document.getElementById("r68vitals");
 if(!el){
  el=document.createElement("div");
  el.id="r68vitals";
  el.setAttribute("role","status");
  el.setAttribute("aria-live","polite");
  document.body.appendChild(el);
 }
 return el;
}
var vitalsWasShown=false;
function vitalsTick(){
 var playing=!!(window.G&&G.playing);
 if(playing&&!S.wasPlaying)S.playingSince=Date.now();
 if(!playing)S.playingSince=0;
 S.wasPlaying=playing;
 var el=vitalsEl();
 var r=liveVitals();
 var on=S.vitals&&playing&&r.show&&
  !G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";vitalsWasShown=false;
  return}
 if(!vitalsWasShown){S.vitalsShown++;storePrefs();
  vitalsWasShown=true}
 el.className=r.urgency==="calm"?"":r.urgency;
 var parts=r.text.split(" · ");
 var html="<b>"+esc(parts[0])+"</b> &middot; "+
  esc(parts.slice(1).join(" · "));
 if(html!==S.lastVitalsHTML){
  el.innerHTML=html;S.lastVitalsHTML=html;
 }
 el.style.opacity=".94";
}

/* ===== save: autosave write timing ===== */
function saveLatencyReadout(s){
 s=s||{};
 var count=Math.max(0,Math.round(Number(s.count)||0));
 var slow=Math.max(0,Math.round(Number(s.slow)||0));
 var worst=Math.max(0,Math.round(Number(s.worst)||0));
 var last=s.last==null?null:Math.round(Number(s.last));
 if(!count)return {count:0,slow:0,worst:0,last:last,
  verdict:"no autosave timed yet this session",
  text:"autosave timing · waiting for first write"};
 var verdict=slow===0?
  "writes are fast, no hitch risk":
  slow>=3?"writes are hitching, export a copy and "+
   "check disk space":
  "occasional slow write, watch it";
 return {count:count,slow:slow,worst:worst,last:last,
  verdict:verdict,
  text:"autosave writes "+count+" timed, "+slow+
   " slow, worst "+worst+"ms"+
   (last==null?"":", last "+last+"ms")};
}
function wrapAutosave(){
 if(S.saveWrapped)return true;
 if(!(window.DF42&&typeof DF42.autosave==="function"))
  return false;
 if(DF42.autosave._r68timed){S.saveWrapped=true;
  return true}
 var orig=DF42.autosave;
 function timed(reason){
  var t0=performance.now();
  var ok=orig(reason);
  var ms=Math.round(performance.now()-t0);
  S.savesTimed++;S.lastSaveMs=ms;
  if(ms>S.worstSaveMs)S.worstSaveMs=ms;
  if(ms>250){
   S.slowSaves++;
   if(Date.now()-S.lastSlowToast>60000){
    S.lastSlowToast=Date.now();
    toast("<b>Slow autosave.</b> That write took "+
     ms+"ms. Export a save copy from the panel "+
     "if it keeps happening.",6200);
   }
  }
  storePrefs();
  return ok;
 }
 timed._r68timed=true;
 DF42.autosave=timed;
 S.saveWrapped=true;
 return true;
}

/* ===== laptop: on-demand frame audit ===== */
function frameStats(deltas){
 var d=(deltas||[]).filter(function(x){
  return isFinite(x)&&x>0&&x<1000});
 if(d.length<10)return {ok:false,samples:d.length,
  verdict:"not enough frames sampled",
  text:"frame audit · too few frames"};
 var sorted=d.slice().sort(function(a,b){return a-b});
 var sum=d.reduce(function(a,b){return a+b},0);
 var avg=sum/d.length;
 var p95=sorted[Math.min(sorted.length-1,
  Math.floor(sorted.length*.95))];
 var worst=sorted[sorted.length-1];
 var dropped=d.filter(function(x){return x>25}).length;
 var fps=Math.round(1000/avg);
 var verdict=p95<=17?"smooth, full quality is fine":
  p95<=22?"playable, minor hitches":
  p95<=33?"strained, balanced preset advised":
  "over budget, balanced preset strongly advised";
 return {ok:true,samples:d.length,avgFps:fps,
  avgMs:Math.round(avg*10)/10,
  p95Ms:Math.round(p95*10)/10,
  worstMs:Math.round(worst),
  dropped:dropped,verdict:verdict,
  text:"frame audit · "+fps+" fps avg, p95 "+
   (Math.round(p95*10)/10)+"ms, worst "+
   Math.round(worst)+"ms, "+dropped+
   " dropped of "+d.length+" · "+verdict};
}
var auditRunning=false;
function runFrameAudit(){
 if(auditRunning)return;
 if(document.hidden){
  toast("<b>Frame audit needs a visible tab.</b>",4200);
  return;
 }
 auditRunning=true;
 var deltas=[],last=performance.now(),start=last;
 function step(now){
  deltas.push(now-last);last=now;
  if(now-start<2000&&!document.hidden){
   requestAnimationFrame(step);return;
  }
  auditRunning=false;
  var stats=frameStats(deltas.slice(1));
  S.lastAudit=stats;S.auditsRun++;storePrefs();
  toast("<b>Frame audit.</b> "+esc(stats.text)+".",
   7200);
  playSample("ui-click1",.3);
  refreshSections();
 }
 requestAnimationFrame(step);
 toast("<b>Frame audit running.</b> Keep playing "+
  "for two seconds.",3200);
}
function applyBalanced(){
 if(window.DF53&&DF53.laptopBalanced)
  DF53.laptopBalanced();
 else toast("<b>Balanced preset unavailable.</b>",4200);
 playSample("ui-click1",.3);
 refreshSections();
}
function copyReport(){
 var v=liveVitals();
 var lat=saveLatencyReadout({count:S.savesTimed,
  slow:S.slowSaves,worst:S.worstSaveMs,
  last:S.lastSaveMs});
 var text="Dead Frequency round 68 report\n"+
  "Vitals whisper: "+
  (v.show?v.text:"quiet")+"; shown "+
  S.vitalsShown+" time(s)\n"+
  "Save timing: "+lat.text+"; "+lat.verdict+"\n"+
  "Laptop frame audit: "+
  (S.lastAudit?S.lastAudit.text:
   "not run yet")+"; audits run "+S.auditsRun+"\n"+
  "Quality "+(window.G?G.quality:"?");
 return copyText(text).then(function(ok){
  if(ok){
   toast("<b>Round 68 report copied.</b>",3800);
   playSample("ui-click1",.3);
  }
  return ok;
 });
}
function refreshSections(){
 try{if(window.DF68&&DF68.refreshSections)
  DF68.refreshSections()}catch(e){}
}
window.DF68A={vitalsReadout:vitalsReadout,
 liveVitals:liveVitals,
 saveLatencyReadout:saveLatencyReadout,
 wrapAutosave:wrapAutosave,
 frameStats:frameStats,runFrameAudit:runFrameAudit,
 applyBalanced:applyBalanced,copyReport:copyReport,
 css:css,
 tick:function(){vitalsTick();wrapAutosave()},
 setPrefs:function(p){
  if(!p)return;
  ["vitals","sounds","lamp","afford","tentOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["vitalsShown","savesTimed","slowSaves",
   "worstSaveMs","auditsRun"].forEach(function(k){
    if(typeof p[k]==="number"&&isFinite(p[k]))
     S[k]=clamp(Math.round(p[k]),0,1e6)});
  storePrefs();
 },
 state:function(){
  var v=liveVitals();
  var lat=saveLatencyReadout({count:S.savesTimed,
   slow:S.slowSaves,worst:S.worstSaveMs,
   last:S.lastSaveMs});
  return {vitals:S.vitals,sounds:S.sounds,lamp:S.lamp,
   afford:S.afford,tentOn:S.tentOn,
   vitalsText:v.show?v.text:"quiet",
   vitalsShown:S.vitalsShown,
   savesTimed:S.savesTimed,slowSaves:S.slowSaves,
   worstSaveMs:S.worstSaveMs,lastSaveMs:S.lastSaveMs,
   saveLatencyText:lat.text,
   auditsRun:S.auditsRun,
   lastAuditText:S.lastAudit?S.lastAudit.text:null,
   saveWrapped:S.saveWrapped,errors:S.errors};
 }};
})();
;
/* Round 68 continued: wash yard, fairground, roof tent,
   affordability. Own helpers, publishes DF68B; final block
   wires panel, save trailer and proof. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,lamp:true,
 afford:true,tentOn:true,
 wash:null,washParts:0,washStages:{},washChapter:-1,
 tubs:[],tubsOn:-1,soap:[],soapOn:-1,
 garments:[],garmentsOn:-1,washLampMat:null,
 fair:null,fairParts:0,fairLampMat:null,wheel:null,
 tent:null,tentParts:0,tentStages:{},tentChapter:-1,
 lastAffordHTML:"",lastSoundAt:0,frame:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r68")||"null");
 if(p)["sounds","lamp","afford","tentOn"].forEach(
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
 var b=BABYLON.MeshBuilder.CreateBox("r68bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r68cy",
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

/* ===== keeper's wash yard: grows by chapter, stock visible ===== */
function tubsFor(water){
 var n=Number(water)||0;
 return n>=18?3:n>=9?2:n>=3?1:0;
}
function soapFor(meds){
 return clamp(Math.floor((Number(meds)||0)/2),0,4);
}
function garmentsFor(chapter){
 return clamp(1+Math.round(Number(chapter)||1),2,8);
}
function buildWash(){
 if(S.wash||!window.scene)return;
 var g=new BABYLON.TransformNode("r68wash",scene);
 var wood=mat("r68w_wood","#7a5c3a"),
  darkWood=mat("r68w_dwood","#54402a"),
  steel=mat("r68w_steel","#454e4a"),
  iron=mat("r68w_iron","#2e3436"),
  olive=mat("r68w_olive","#596348"),
  cream=mat("r68w_cream","#ddd6c2"),
  red=mat("r68w_red","#94452e"),
  amber=mat("r68w_amber","#d58b45"),
  canvasM=mat("r68w_canvas","#8a8464"),
  waterM=mat("r68w_water","#3d5a5e",null,.85),
  slate=mat("r68w_slate","#5a625f");
 bx(g,0,.07,0,11,.14,8.6,
  mat("r68w_gravel","#6e6a5e"));
 /* chapter 1: wash table, first line, tubs */
 bx(g,-2.8,.82,2.6,3.6,.14,1.2,wood);
 [[-4.4,2.15],[-1.2,2.15],[-4.4,3.05],[-1.2,3.05]]
  .forEach(function(p){
   bx(g,p[0],.4,p[1],.15,.8,.15,darkWood)});
 bx(g,-3.6,.98,2.6,1.1,.18,.8,cream);
 bx(g,-2.2,.95,2.6,.7,.12,.6,red);
 cy(g,-.9,1.02,2.6,.42,.26,steel,12);
 /* three tubs, filled count tracks water stock */
 S.tubs=[];
 for(var ti=0;ti<3;ti++){
  var tub=stageNode(g,"r68tub");
  tub.position.set(1.6+ti*1.7,0,2.7);
  cy(tub,0,.42,0,1.35,.84,ti%2?steel:slate,16,1.5);
  cy(tub,0,.86,0,1.42,.07,iron,16);
  var fill=stageNode(tub,"r68tubfill");
  cy(fill,0,.78,0,1.3,.06,waterM,16);
  bx(fill,-.3,.84,.2,.5,.05,.4,cream,.4);
  S.tubs.push(fill);
 }
 /* clotheslines: posts, lines, garments by chapter */
 [[-4.8,-2.6],[4.8,-2.6],[-4.8,-.6],[4.8,-.6]]
  .forEach(function(p){
   bx(g,p[0],1.35,p[1],.15,2.7,.15,darkWood);
   segment(g,[p[0]-.55,2.45,p[1]],[p[0]+.55,2.45,p[1]],
    .06,wood);
  });
 segment(g,[-4.8,2.62,-2.6],[4.8,2.62,-2.6],.03,iron);
 segment(g,[-4.8,2.62,-.6],[4.8,2.62,-.6],.03,iron);
 S.garments=[];
 var clothM=[cream,red,olive,amber,canvasM,cream,
  red,olive];
 for(var gi=0;gi<8;gi++){
  var gar=stageNode(g,"r68garment");
  var row=gi<4?0:1;
  gar.position.set(-3.6+(gi%4)*2.4,2.62,
   row?-0.6:-2.6);
  bx(gar,0,-.52,0,.95,1.0,.05,clothM[gi]);
  bx(gar,0,-.06,0,1.0,.09,.07,darkWood);
  bx(gar,-.32,-.02,0,.07,.16,.09,amber);
  bx(gar,.32,-.02,0,.07,.16,.09,amber);
  S.garments.push(gar);
 }
 /* soap crates: count tracks meds */
 S.soap=[];
 for(var si=0;si<4;si++){
  var crate=stageNode(g,"r68soap");
  crate.position.set(-4.3+si*1.25,0,3.6);
  bx(crate,0,.34,0,1.05,.68,.85,si%2?wood:cream);
  bx(crate,0,.72,0,1.1,.09,.9,darkWood);
  bx(crate,0,.36,.45,.6,.34,.04,si%2?red:olive);
  S.soap.push(crate);
 }
 cy(g,4.6,.55,3.5,.95,1.1,steel,12);
 /* chapter 2: wringer frame and mangle bench */
 var st2=stageNode(g,"r68wash_ch2");
 bx(st2,.4,.75,1.2,.16,1.5,.16,iron);
 bx(st2,1.5,.75,1.2,.16,1.5,.16,iron);
 var roll1=cy(st2,.95,1.32,1.2,.34,1.1,wood,12);
 roll1.rotation.z=Math.PI/2;
 var roll2=cy(st2,.95,1.02,1.2,.34,1.1,darkWood,12);
 roll2.rotation.z=Math.PI/2;
 segment(st2,[1.5,1.32,1.2],[2.15,1.7,1.2],.06,iron);
 cy(st2,2.2,1.74,1.2,.16,.3,red,10);
 bx(st2,-.6,.45,1.2,1.6,.12,.9,wood);
 S.washStages[2]=st2;
 /* chapter 3: lamp post, drying rack, boiler */
 var st3=stageNode(g,"r68wash_ch3");
 cy(st3,5.0,1.6,-3.4,.16,3.2,iron,10);
 segment(st3,[5.0,3.1,-3.4],[4.25,3.1,-3.4],.07,iron);
 S.washLampMat=mat("r68w_lamp","#f2d49a","#000000");
 bx(st3,4.15,2.82,-3.4,.34,.46,.34,S.washLampMat);
 bx(st3,4.15,3.12,-3.4,.42,.08,.42,iron);
 [[-3.4,.9],[-1.6,.9]].forEach(function(p){
  bx(st3,p[0],.8,p[1],.13,1.6,.13,steel)});
 [.55,1.05,1.55].forEach(function(y){
  segment(st3,[-3.4,y,.9],[-1.6,y,.9],.045,steel)});
 bx(st3,-2.5,1.18,.9,1.2,.85,.05,cream);
 bx(st3,-2.5,.68,.9,1.0,.6,.05,olive);
 cy(st3,3.4,.8,.4,1.15,1.6,iron,14);
 cy(st3,3.4,1.95,.4,.3,.75,steel,10);
 bx(st3,3.4,.45,1.02,.55,.6,.06,amber);
 S.washStages[3]=st3;
 /* chapter 4: canopy over the table, linen shelves */
 var st4=stageNode(g,"r68wash_ch4");
 [[-4.9,1.7],[.1,1.7],[-4.9,4.0],[.1,4.0]]
  .forEach(function(p){
   bx(st4,p[0],1.7,p[1],.17,3.4,.17,darkWood)});
 var canopy=bx(st4,-2.4,3.52,2.85,5.8,.1,3.1,canvasM);
 canopy.rotation.z=.07;
 var canopy2=bx(st4,-2.4,3.44,2.85,5.95,.06,3.25,olive);
 canopy2.rotation.z=.07;
 [[3.9,-3.3],[5.0,-3.3]].forEach(function(p){
  bx(st4,p[0],.95,p[1],.15,1.9,.15,steel)});
 [.5,1.2,1.85].forEach(function(y){
  bx(st4,4.45,y,-3.3,1.5,.11,.8,darkWood)});
 [[4.15,.78],[4.75,.78],[4.45,1.48]].forEach(
  function(p,i){
   bx(st4,p[0],p[1],-3.3,.62,.44,.6,
    i%2?cream:canvasM,i*.25)});
 S.washStages[4]=st4;
 /* chapter 5: banner and pennant string */
 var st5=stageNode(g,"r68wash_ch5");
 bx(st5,-5.0,2.1,4.2,.16,4.2,.16,darkWood);
 bx(st5,5.0,2.1,4.2,.16,4.2,.16,darkWood);
 bx(st5,0,3.85,4.2,6.8,.95,.07,cream);
 bx(st5,0,3.85,4.28,1.5,.6,.05,red);
 bx(st5,-2.7,3.85,4.28,1.4,.95,.04,olive);
 bx(st5,2.7,3.85,4.28,1.4,.95,.04,olive);
 for(var pe=0;pe<7;pe++){
  var px=-3.6+pe*1.2;
  var flag=bx(st5,px,3.08-Math.sin(pe/6*Math.PI)*.3,
   4.2,.5,.62,.04,pe%2?amber:cream);
  flag.rotation.z=(pe%2?.12:-.12);
 }
 segment(st5,[-5.0,3.4,4.2],[0,3.0,4.2],.035,iron);
 segment(st5,[0,3.0,4.2],[5.0,3.4,4.2],.035,iron);
 S.washStages[5]=st5;
 g.position.set(-22,0,-8);
 g.rotation.y=.5;
 finish(g);
 S.wash=g;
 refreshWash();
}
function refreshWash(forceWater,forceMeds,forceChapter){
 if(!S.wash)
  return {parts:0,tubs:0,soap:0,garments:0};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 var water=forceWater!=null?forceWater:resNow("water");
 var meds=forceMeds!=null?forceMeds:resNow("meds");
 [2,3,4,5].forEach(function(n){
  if(S.washStages[n])
   S.washStages[n].setEnabled(chapter>=n);
 });
 var tubs=tubsFor(water),soap=soapFor(meds),
  garments=garmentsFor(chapter);
 S.tubs.forEach(function(t,i){t.setEnabled(i<tubs)});
 S.soap.forEach(function(c,i){c.setEnabled(i<soap)});
 S.garments.forEach(function(gr,i){
  gr.setEnabled(i<garments)});
 S.washChapter=chapter;S.tubsOn=tubs;
 S.soapOn=soap;S.garmentsOn=garments;
 S.washParts=countVisible(S.wash);
 return {parts:S.washParts,tubs:tubs,soap:soap,
  garments:garments,chapter:chapter};
}
function washTick(now){
 if(S.washLampMat)
  S.washLampMat.emissiveColor=
   (isDark()&&!extrasOff()&&S.washChapter>=3)?
   new BABYLON.Color3(.95,.66,.3):
   new BABYLON.Color3(0,0,0);
 if(S.fairLampMat){
  var blink=isDark()&&!extrasOff()&&S.lamp&&
   (Math.floor(now/900)%2===0);
  S.fairLampMat.emissiveColor=blink?
   new BABYLON.Color3(.9,.55,.22):
   new BABYLON.Color3(0,0,0);
 }
 if(S.wheel&&!reducedMotion()&&!extrasOff())
  S.wheel.rotation.z=Math.sin(now*.00005)*.035;
 if(!reducedMotion()&&!extrasOff())
  S.garments.forEach(function(gr,i){
   if(gr.isEnabled())
    gr.rotation.x=Math.sin(now*.0011+i*1.3)*.06;
  });
}
function washSoundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)
  return;
 var d=Math.hypot(PL.x+22,PL.z+8);
 var now=Date.now();
 if(d<15&&now-S.lastSoundAt>11000){
  S.lastSoundAt=now;
  playSample("waves",clamp(.34-d*.014,.06,.34));
 }
}

/* ===== derelict fairground: west horizon landmark ===== */
function buildFair(){
 if(S.fair||!window.scene)return;
 var g=new BABYLON.TransformNode("r68fair",scene);
 var wood=mat("r68f_wood","#6e5136"),
  darkWood=mat("r68f_dwood","#4c3826"),
  steel=mat("r68f_steel","#454e4a"),
  iron=mat("r68f_iron","#2e3436"),
  olive=mat("r68f_olive","#596348"),
  cream=mat("r68f_cream","#cfc7ae"),
  red=mat("r68f_red","#7e3d2c"),
  amber=mat("r68f_amber","#c07f3e"),
  canvasM=mat("r68f_canvas","#7d775c");
 bx(g,0,.08,0,64,.16,40,
  mat("r68f_dirt","#5f5a4e"));
 /* the wheel: rim segments, spokes, gondolas */
 var wheel=stageNode(g,"r68wheel");
 wheel.position.set(-10,17,-4);
 var R=14.5,seg=18;
 for(var i=0;i<seg;i++){
  var a1=i/seg*Math.PI*2,a2=(i+1)/seg*Math.PI*2;
  segment(wheel,[Math.cos(a1)*R,Math.sin(a1)*R,0],
   [Math.cos(a2)*R,Math.sin(a2)*R,0],.34,
   i%3===0?red:steel);
  segment(wheel,[Math.cos(a1)*(R-2.2),
   Math.sin(a1)*(R-2.2),0],
   [Math.cos(a2)*(R-2.2),Math.sin(a2)*(R-2.2),0],
   .2,iron);
 }
 for(var sp=0;sp<9;sp++){
  var sa=sp/9*Math.PI*2;
  segment(wheel,[0,0,0],
   [Math.cos(sa)*R,Math.sin(sa)*R,0],.22,steel);
 }
 var hub=cy(wheel,0,0,0,2.4,1.2,iron,14);
 hub.rotation.x=Math.PI/2;
 bx(wheel,0,0,.75,1.5,1.5,.3,amber);
 for(var gd=0;gd<9;gd++){
  var ga=gd/9*Math.PI*2+0.17;
  var gx=Math.cos(ga)*R,gy=Math.sin(ga)*R;
  var gond=stageNode(wheel,"r68gondola");
  gond.position.set(gx,gy,0);
  segment(gond,[0,0,0],[0,-1.5,0],.12,iron);
  bx(gond,0,-2.25,0,2.1,1.5,1.7,
   gd%3===0?red:gd%3===1?amber:olive);
  bx(gond,0,-1.42,0,2.3,.18,1.9,darkWood);
  bx(gond,0,-2.25,.88,1.6,.9,.06,cream);
 }
 S.wheel=wheel;
 /* support legs and axle housing */
 segment(g,[-17,.4,-4],[-10,17,-4],.55,steel);
 segment(g,[-3,.4,-4],[-10,17,-4],.55,steel);
 segment(g,[-17,.4,-1],[-10,17,-4],.35,iron);
 segment(g,[-3,.4,-1],[-10,17,-4],.35,iron);
 bx(g,-17,.5,-4,2.4,1.0,2.4,iron);
 bx(g,-3,.5,-4,2.4,1.0,2.4,iron);
 /* ticket booth */
 bx(g,8,1.5,6,3.6,3.0,3.0,cream);
 bx(g,8,3.35,6,4.3,.5,3.7,red);
 bx(g,8,3.85,6,3.2,.55,2.6,red);
 bx(g,8,1.8,7.55,2.2,1.1,.1,iron);
 bx(g,8,.95,7.7,2.6,.14,.5,wood);
 bx(g,8,2.85,7.55,3.0,.6,.08,amber);
 /* merry-go-round silhouette */
 cy(g,18,.35,-8,11,.7,darkWood,18);
 cy(g,18,3.4,-8,.7,6.2,iron,10);
 cy(g,18,7.3,-8,12.5,2.6,red,18,.8);
 cy(g,18,8.9,-8,.5,1.4,amber,8);
 for(var mp=0;mp<8;mp++){
  var ma=mp/8*Math.PI*2;
  var mx=18+Math.cos(ma)*4.6,mz=-8+Math.sin(ma)*4.6;
  cy(g,mx,3.2,mz,.14,5.6,steel,8);
  bx(g,mx,1.7,mz,1.5,.85,.55,
   mp%2?cream:olive,-ma);
  bx(g,mx+Math.cos(ma)*.8,2.25,mz-Math.sin(ma)*.8,
   .5,.6,.4,darkWood,-ma);
 }
 /* fence, sign, crates, string lights */
 for(var fp=0;fp<14;fp++)
  bx(g,-30+fp*4.6,.85,14,.18,1.7,.18,wood);
 segment(g,[-30,1.42,14],[30,1.42,14],.08,wood);
 bx(g,-24,3.4,13.6,.3,6.8,.3,darkWood);
 bx(g,-15,3.4,13.6,.3,6.8,.3,darkWood);
 bx(g,-19.5,5.9,13.6,9.5,1.9,.18,cream);
 bx(g,-19.5,5.9,13.72,6.5,1.1,.06,red);
 [[2,12],[4.2,11.4],[24,8]].forEach(function(p,i){
  bx(g,p[0],.9,p[1],1.8,1.8,1.8,i%2?wood:canvasM,
   i*.4)});
 S.fairLampMat=mat("r68f_lamp","#f2d49a","#000000");
 [[-24,13.6],[-15,13.6],[8,6]].forEach(function(p){
  bx(g,p[0],p[1]===6?4.45:7.15,p[1],.42,.42,.42,
   S.fairLampMat)});
 for(var bl=0;bl<9;bl++){
  var bxX=-28+bl*3.4;
  bx(g,bxX,2.15-Math.sin(bl/8*Math.PI)*.45,14,
   .26,.26,.26,S.fairLampMat);
 }
 segment(g,[-28,2.3,14],[-14,1.75,14],.035,iron);
 segment(g,[-14,1.75,14],[0,2.3,14],.035,iron);
 g.position.set(-128,0,52);
 g.rotation.y=.7;
 finish(g);
 S.fair=g;
 S.fairParts=g.getChildMeshes().length;
}

/* ===== truck roof tent: pitches by chapter ===== */
function buildTent(){
 if(S.tent||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r68tent",scene);
 g.parent=truck;
 var steel=mat("r68t_steel","#454e4a"),
  iron=mat("r68t_iron","#2e3436"),
  olive=mat("r68t_olive","#596348"),
  cream=mat("r68t_cream","#ddd6c2"),
  canvasM=mat("r68t_canvas","#8a8464"),
  red=mat("r68t_red","#94452e"),
  amber=mat("r68t_amber","#d58b45"),
  darkWood=mat("r68t_dwood","#54402a");
 /* rack over the bed, always fitted */
 [[-.92,-2.4],[.92,-2.4],[-.92,-.5],[.92,-.5]]
  .forEach(function(p){
   bx(g,p[0],1.78,p[1],.1,.95,.1,iron)});
 segment(g,[-.92,2.22,-2.4],[.92,2.22,-2.4],.08,steel);
 segment(g,[-.92,2.22,-.5],[.92,2.22,-.5],.08,steel);
 segment(g,[-.92,2.22,-2.4],[-.92,2.22,-.5],.08,steel);
 segment(g,[.92,2.22,-2.4],[.92,2.22,-.5],.08,steel);
 bx(g,0,2.28,-1.45,1.95,.09,2.05,darkWood);
 /* chapter 3: the tent itself */
 var st3=stageNode(g,"r68tent_ch3");
 bx(st3,0,2.78,-1.45,1.8,.92,1.9,olive);
 bx(st3,0,3.32,-1.45,1.9,.16,2.0,canvasM);
 bx(st3,0,3.46,-1.45,1.2,.14,1.3,olive);
 bx(st3,0,2.82,-.47,1.1,.72,.06,cream);
 bx(st3,-.93,2.82,-1.45,.06,.6,1.0,cream);
 bx(st3,.93,2.82,-1.45,.06,.6,1.0,cream);
 segment(st3,[-.9,3.2,-.5],[.9,3.2,-.5],.05,iron);
 segment(st3,[-.55,2.35,-.45],[-.55,3.15,-.45],
  .045,amber);
 segment(st3,[.55,2.35,-.45],[.55,3.15,-.45],
  .045,amber);
 S.tentStages[3]=st3;
 /* chapter 5: awning, ladder, pennant */
 var st5=stageNode(g,"r68tent_ch5");
 var awn=bx(st5,1.65,2.95,-1.45,1.5,.07,1.9,red);
 awn.rotation.z=-.18;
 segment(st5,[2.35,2.82,-2.3],[2.35,.1,-2.3],
  .055,iron);
 segment(st5,[2.35,2.82,-.6],[2.35,.1,-.6],
  .055,iron);
 segment(st5,[-1.15,2.3,-2.45],[-1.15,.15,-2.45],
  .06,steel);
 segment(st5,[-.72,2.3,-2.45],[-.72,.15,-2.45],
  .06,steel);
 [.55,1.05,1.55,2.05].forEach(function(y){
  segment(st5,[-1.15,y,-2.45],[-.72,y,-2.45],
   .05,steel)});
 bx(st5,-.95,3.62,-2.35,.05,.5,.05,iron);
 var flag=bx(st5,-.72,3.78,-2.35,.44,.3,.04,amber);
 flag.rotation.z=.1;
 S.tentStages[5]=st5;
 finish(g);
 S.tent=g;
 S.tentParts=g.getChildMeshes().length;
 refreshTent();
}
function refreshTent(forceChapter){
 if(!S.tent)return {parts:0,tent:false,awning:false};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 if(S.tentStages[3])
  S.tentStages[3].setEnabled(chapter>=3);
 if(S.tentStages[5])
  S.tentStages[5].setEnabled(chapter>=5);
 S.tent.setEnabled(S.tentOn);
 S.tentChapter=chapter;
 return {parts:countVisible(S.tent),
  tent:chapter>=3,awning:chapter>=5,chapter:chapter};
}

/* ===== affordability whisper while placing ===== */
function affordReadout(type,defs,res){
 if(!type)return null;
 var def=null;
 (defs||[]).forEach(function(d){
  if(d&&(d.id===type||d.type===type))def=d});
 if(!def)return {known:false,affordable:false,
  text:"placing "+type};
 var cost=def.cost||{},short=[],parts=[];
 Object.keys(cost).forEach(function(k){
  var need=Number(cost[k])||0;
  var have=Math.max(0,Number((res||{})[k])||0);
  parts.push(need+" "+k);
  if(have<need)short.push((need-have)+" "+k);
 });
 var name=def.name||type;
 return {known:true,name:name,
  affordable:!short.length,short:short,
  text:short.length?
   name+" · short "+short.join(", ")+" of "+
    parts.join(" + "):
   name+" · "+parts.join(" + ")+" · affordable"};
}
function affordEl(){
 var el=document.getElementById("r68afford");
 if(!el){
  el=document.createElement("div");
  el.id="r68afford";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "bottom:calc(322px + max(env(safe-area-inset-bottom,0px),"+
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
function affordTick(){
 var el=affordEl();
 var placing=null,defs=[],res=null;
 try{placing=typeof ad!=="undefined"?ad:null}catch(e){}
 try{defs=typeof BUILD!=="undefined"?BUILD:[]}catch(e){}
 try{res=window.G&&G.res?G.res:
  (typeof RS!=="undefined"?RS:null)}catch(e){}
 var on=S.afford&&placing&&placing.type&&
  window.G&&G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var r=affordReadout(placing.type,defs,res);
 if(!r){el.style.opacity="0";return}
 el.style.borderColor=r.affordable?
  "rgba(167,188,174,.45)":"rgba(188,81,70,.65)";
 var html="<b style='color:"+
  (r.affordable?"#a7bcae":"#bc5146")+"'>"+
  esc(r.text.split(" · ")[0])+"</b> &middot; "+
  esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastAffordHTML){
  el.innerHTML=html;S.lastAffordHTML=html;
 }
 el.style.opacity=".94";
}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{
  washTick(now||performance.now());
  if(S.frame%3===0)affordTick();
 }catch(e){S.errors++}
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF67&&
      DF67.state().ready))
  return;
 S.ready=true;
 buildWash();buildFair();buildTent();
 requestAnimationFrame(animate);
 setInterval(function(){
  try{
   if(!S.wash)buildWash();
   if(!S.fair)buildFair();
   if(!S.tent)buildTent();
   refreshWash();refreshTent();
   washSoundTick();
  }catch(e){S.errors++}
 },700);
}
window.DF68B={
 refreshWash:refreshWash,
 tubsFor:tubsFor,soapFor:soapFor,
 garmentsFor:garmentsFor,
 refreshTent:refreshTent,
 affordReadout:affordReadout,
 setPrefs:function(p){
  if(!p)return;
  ["sounds","lamp","afford","tentOn"].forEach(
   function(k){
    if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshTent();
 },
 state:function(){
  return {ready:S.ready,
   wash:!!S.wash,washParts:S.washParts,
   washChapter:S.washChapter,
   tubsOn:S.tubsOn,soapOn:S.soapOn,
   garmentsOn:S.garmentsOn,
   fair:!!S.fair,fairParts:S.fairParts,
   tent:!!S.tent,tentParts:S.tentParts,
   tentChapter:S.tentChapter,errors:S.errors};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 68 wiring: panel section, R68 save trailer, proof. */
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
 try{return window.DF68A?DF68A.state():{}}catch(e){
  return {}}
}
function bState(){
 try{return window.DF68B?DF68B.state():{}}catch(e){
  return {}}
}

/* ===== save chain audit including R68 ===== */
var EXPECTED=["~R40~","~R42~","~R45~","~R48~",
 "~R50~","~R51~","~R52~","~R53~","~R54~","~R55~",
 "~R56~","~R57~","~R58~","~R59~","~R60~","~R61~",
 "~R62~","~R63~","~R64~","~R65~","~R66~","~R67~",
 "~R68~"];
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
 var tail=code.split("~R68~");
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
 return "<div id='"+idPrefix+"68' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>VITALS WHISPER · WASH YARD "+
  "· FAIRGROUND · ROUND 68</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Vitals whisper "+(a.vitals?"ON":"OFF")+" · "+
  esc(a.vitalsText||"quiet")+"<br>"+
  "Save timing · "+esc(a.saveLatencyText||
   "waiting")+"<br>"+
  "Laptop frame audit · "+
  esc(a.lastAuditText||"not run yet")+
  " ("+(a.auditsRun||0)+" run)<br>"+
  "Keeper's wash yard chapter "+
  Math.max(1,b.washChapter||1)+"/7 · "+
  Math.max(0,b.garmentsOn||0)+"/8 garments, "+
  Math.max(0,b.tubsOn||0)+"/3 tubs filled (water), "+
  Math.max(0,b.soapOn||0)+"/4 soap crates (meds)<br>"+
  "Derelict fairground west horizon · "+
  (b.fairParts||0)+" parts, string lights "+
  (a.lamp?"on":"off")+"<br>"+
  "Truck roof tent · "+(b.tentParts||0)+
  " parts, tent at chapter 3, awning at 5, now "+
  "chapter "+Math.max(1,b.tentChapter||1)+"<br>"+
  "Affordability whisper "+(a.afford?"ON":"OFF")+
  " while placing<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r68='vitals'>Vitals "+
  (a.vitals?"off":"on")+"</button>"+
  "<button data-r68='audit'>Run frame audit</button>"+
  "<button data-r68='balanced'>Balanced preset</button>"+
  "<button data-r68='sounds'>Wash yard sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r68='lamp'>Fairground lights "+
  (a.lamp?"off":"on")+"</button>"+
  "<button data-r68='afford'>Affordability "+
  (a.afford?"off":"on")+"</button>"+
  "<button data-r68='tentOn'>Roof tent "+
  (a.tentOn?"off":"on")+"</button>"+
  "<button data-r68='copyreport'>Copy round 68 report</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r68]").forEach(
  function(btn){
   var act=btn.getAttribute("data-r68");
   btn.onclick=function(){
    playSample("ui-click1",.35);
    var a=aState();
    if(act==="audit"){
     if(window.DF68A)DF68A.runFrameAudit();
     return;
    }
    if(act==="balanced"){
     if(window.DF68A)DF68A.applyBalanced();
     return;
    }
    if(act==="copyreport"){
     if(window.DF68A)DF68A.copyReport();
     return;
    }
    var next={};
    next[act]=!a[act];
    if(window.DF68A)DF68A.setPrefs(next);
    if(window.DF68B)DF68B.setPrefs(next);
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"68"))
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
   var old=c.querySelector("#"+pair[1]+"68");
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

/* ===== R68 save trailer ===== */
function trailerData(){
 var a=aState();
 return {v:1,vitals:!!a.vitals,sounds:!!a.sounds,
  lamp:!!a.lamp,afford:!!a.afford,
  tentOn:!!a.tentOn,
  vitalsShown:a.vitalsShown||0,
  savesTimed:a.savesTimed||0,
  slowSaves:a.slowSaves||0,
  worstSaveMs:a.worstSaveMs||0,
  auditsRun:a.auditsRun||0};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF68A)DF68A.setPrefs(data);
 if(window.DF68B)DF68B.setPrefs(data);
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF67&&DF67.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R68~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R68~");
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
     "Round 68 trailer was corrupt and was skipped.",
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
 if(!(window.scene&&window.G&&G.ready&&window.DF67&&
      DF67.state().ready&&window.DF68A&&window.DF68B&&
      DF68B.state().ready))
  return;
 S.ready=true;
 if(window.DF68A)DF68A.css();
 watchPanels();
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF68A)DF68A.tick();
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest68/.test(location.search+location.hash))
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
 step("vitals-whisper",function(){
  var fine=DF68A.vitalsReadout({hp:100,maxhp:100,
   hunger:88,thirst:84,infection:0,bleeding:0,
   teach:false});
  var teach=DF68A.vitalsReadout({hp:100,maxhp:100,
   hunger:88,thirst:84,teach:true});
  var bleed=DF68A.vitalsReadout({hp:60,maxhp:100,
   hunger:20,thirst:80,bleeding:1});
  var hungry=DF68A.vitalsReadout({hp:90,maxhp:100,
   hunger:22,thirst:80});
  return !fine.show&&teach.show&&
   teach.urgency==="calm"&&bleed.show&&
   bleed.urgency==="critical"&&bleed.key==="bleeding"&&
   bleed.issues===2&&hungry.urgency==="warn"?
   bleed.text+" | "+hungry.text+" | "+teach.text:false;
 });
 step("wash-yard-growth",function(){
  var f1=DF68B.refreshWash(0,0,1);
  var f3=DF68B.refreshWash(10,4,3);
  var f6=DF68B.refreshWash(30,20,6);
  DF68B.refreshWash();
  return f1.garments===2&&f1.tubs===0&&f1.soap===0&&
   f3.garments===4&&f3.tubs===2&&f3.soap===2&&
   f6.garments===7&&f6.tubs===3&&f6.soap===4&&
   f6.parts>f3.parts&&f3.parts>f1.parts?
   "garments 2, 4, 7 by chapter; tubs 0, 2, 3 "+
   "with water; soap 0, 2, 4 with meds; parts "+
   f1.parts+" to "+f3.parts+" to "+f6.parts:false;
 });
 step("fairground",function(){
  var b=DF68B.state();
  return b.fair&&b.fairParts>=120?
   b.fairParts+" parts west horizon, wheel, "+
   "gondolas, booth, merry-go-round, string lights":
   false;
 });
 step("save-timing",function(){
  var none=DF68A.saveLatencyReadout({});
  var fast=DF68A.saveLatencyReadout({count:12,slow:0,
   worst:40,last:18});
  var slow=DF68A.saveLatencyReadout({count:12,slow:4,
   worst:410,last:90});
  return none.count===0&&fast.slow===0&&
   slow.slow===4&&slow.worst===410&&
   DF68A.wrapAutosave()?
   fast.text+"; "+slow.verdict:false;
 });
 step("frame-audit-stats",function(){
  var deltas=[];
  for(var i=0;i<100;i++)deltas.push(16);
  deltas.push(80);
  var st=DF68A.frameStats(deltas);
  var few=DF68A.frameStats([16,16,16]);
  var bad=[];
  for(var j=0;j<60;j++)bad.push(40);
  var strained=DF68A.frameStats(bad);
  return st.ok&&st.dropped===1&&st.worstMs===80&&
   st.p95Ms===16&&!few.ok&&strained.ok&&
   strained.p95Ms===40?
   st.text+" | "+strained.verdict:false;
 });
 step("roof-tent",function(){
  var t1=DF68B.refreshTent(1);
  var t3=DF68B.refreshTent(3);
  var t5=DF68B.refreshTent(5);
  DF68B.refreshTent();
  var b=DF68B.state();
  return b.tent&&b.tentParts>=30&&
   !t1.tent&&t3.tent&&!t3.awning&&t5.awning&&
   t5.parts>t3.parts&&t3.parts>t1.parts?
   b.tentParts+" parts on the truck; rack, then "+
   "tent at chapter 3, awning and ladder at 5":false;
 });
 step("affordability-whisper",function(){
  var defs=[{id:"wall",name:"Scrap Wall",
   cost:{scrap:7,wood:4}}];
  var rich=DF68B.affordReadout("wall",defs,
   {scrap:20,wood:9});
  var poor=DF68B.affordReadout("wall",defs,
   {scrap:4,wood:9});
  var none=DF68B.affordReadout(null,defs,{});
  return rich.affordable&&!poor.affordable&&
   poor.short.length===1&&
   poor.short[0]==="3 scrap"&&none===null?
   rich.text+" | "+poor.text:false;
 });
 step("export-chain-r68",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R68 chain, "+code.length+
   " chars, audit pass, import ok":false;
 });
 var el=document.createElement("pre");el.id="r68proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 68 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 68\n"+
  JSON.stringify(DF68.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF68={
 auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){
  var a=aState(),b=bState();
  return {ready:S.ready,
   vitals:a.vitals,vitalsText:a.vitalsText,
   vitalsShown:a.vitalsShown,
   savesTimed:a.savesTimed,slowSaves:a.slowSaves,
   worstSaveMs:a.worstSaveMs,
   saveLatencyText:a.saveLatencyText,
   auditsRun:a.auditsRun,
   lastAuditText:a.lastAuditText,
   wash:b.wash,washParts:b.washParts,
   washChapter:b.washChapter,
   tubsOn:b.tubsOn,soapOn:b.soapOn,
   garmentsOn:b.garmentsOn,
   fair:b.fair,fairParts:b.fairParts,
   tent:b.tent,tentParts:b.tentParts,
   tentChapter:b.tentChapter,
   saveWrapped:S.saveWrapped,
   errors:S.errors+(a.errors||0)+(b.errors||0),
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 69: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start/HUD: the phase hush plate. One slim plate that
     speaks for seven seconds when the phase turns (first
     light, dusk, night, Blood Moon) with a single line of
     intent, then goes silent. Nothing permanent is added
     to the HUD; a new keeper learns the rhythm of the day
     from the plate itself.
   - Save: the hide-save guard. When the tab is hidden or
     the page is left, a throttled autosave fires so a
     closed laptop lid or a stray tab switch never costs
     progress. On return, one quiet toast says the run was
     saved while away. The save itself is the normal DF42
     autosave, only triggered earlier.
   - Laptop: laptop fit check. One button reads the real
     viewport, pixel ratio, cores and memory the browser
     reports, works out the true megapixels being pushed,
     and gives a plain verdict with the balanced preset
     one click away when the panel is heavy. Nothing
     retunes itself.
   - Upgrades visible: a keeper's weather station east of
     the base grows anemometer, wind vane, signal flags
     and lamp by chapter; its rain-gauge tubes fill with
     water stock.
   - World: a derelict observatory on the south-east
     horizon, stepped dome, slit and telescope, annex and
     fence; its beacon blinks after dusk.
   - Vehicle: a winch and recovery kit on the truck. The
     bumper plate is always there, the winch drum and
     cable arrive at chapter 2, recovery boards and a
     shovel at chapter 4.
   - Building: a salvage whisper while placing, naming
     exactly what demolishing would return (the real 50
     percent refund, floored) and the structure's hp,
     only while the ghost is up.
   - Atmosphere: recorded wind near the weather station
     only. No synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,errors:0,
 phasePlate:true,hideGuard:true,sounds:true,
 lamp:true,salvage:true,winchOn:true,
 phaseShown:0,hideSaves:0,awayToasts:0,
 fitChecks:0,lastFit:null,
 lastPhase:"",showUntil:0,wasPlaying:false,
 lastHideSaveAt:0,savedWhileAway:false,
 guardInstalled:false,lastPhaseHTML:""};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r69")||"null");
 if(p){
  ["phasePlate","hideGuard","sounds","lamp",
   "salvage","winchOn"].forEach(function(k){
    if(p[k]===false)S[k]=false});
  ["phaseShown","hideSaves","awayToasts",
   "fitChecks"].forEach(function(k){
    if(typeof p[k]==="number")S[k]=p[k]});
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r69",
  JSON.stringify({phasePlate:S.phasePlate,
   hideGuard:S.hideGuard,sounds:S.sounds,
   lamp:S.lamp,salvage:S.salvage,winchOn:S.winchOn,
   phaseShown:S.phaseShown,hideSaves:S.hideSaves,
   awayToasts:S.awayToasts,fitChecks:S.fitChecks}))}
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

/* ===== phase hush plate: speaks on the turn, then silent ===== */
function phaseReadout(phase,day,bloodMoon){
 var d=Math.max(1,Math.round(Number(day)||1));
 if(phase==="day"){
  if(d===1)return {show:true,urgency:"calm",
   text:"Day 1 · first light · loot close, learn "+
    "the ground, be home by dusk"};
  return {show:true,urgency:"calm",
   text:"Day "+d+" · loot by light, spend it "+
    "before dusk"};
 }
 if(phase==="dusk")return {show:true,urgency:"warn",
  text:"Dusk · head home, check the walls, "+
   "top up ammo"};
 if(phase==="night"){
  if(bloodMoon)return {show:true,urgency:"critical",
   text:"Blood Moon · hold the core, spend "+
    "everything you have"};
  return {show:true,urgency:"warn",
   text:"Night "+d+" · hold the core until dawn"};
 }
 return {show:false,urgency:"calm",text:""};
}
function livePhase(){
 if(!window.G)return phaseReadout("",1,false);
 return phaseReadout(G.phase,G.day,!!G.bloodMoon);
}
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r69phase{position:fixed;left:50%;top:212px;"+
 "transform:translateX(-50%);z-index:6;"+
 "pointer-events:none;opacity:0;"+
 "transition:opacity .6s;white-space:nowrap;"+
 "background:rgba(20,22,20,.84);"+
 "border:1px solid rgba(167,188,174,.4);"+
 "border-radius:2px;padding:7px 16px;color:#e2dfd3;"+
 "font:600 13px 'Barlow Condensed',sans-serif;"+
 "letter-spacing:.13em;text-transform:uppercase}"+
 "#r69phase b{color:#a7bcae}"+
 "#r69phase.warn{border-color:rgba(232,120,50,.6)}"+
 "#r69phase.warn b{color:#e87832}"+
 "#r69phase.critical{border-color:rgba(188,81,70,.75)}"+
 "#r69phase.critical b{color:#bc5146}"+
 "@media (max-width:760px){#r69phase{top:198px;"+
 "white-space:normal;text-align:center;max-width:92vw}}";
 document.head.appendChild(st);
}
function phaseEl(){
 var el=document.getElementById("r69phase");
 if(!el){
  el=document.createElement("div");
  el.id="r69phase";
  el.setAttribute("role","status");
  el.setAttribute("aria-live","polite");
  document.body.appendChild(el);
 }
 return el;
}
function phaseTick(){
 var playing=!!(window.G&&G.playing);
 var phase=window.G?String(G.phase||""):"";
 var key=phase+"|"+(window.G?G.day:"")+"|"+
  (window.G&&G.bloodMoon?"blood":"");
 if(playing&&(!S.wasPlaying||key!==S.lastPhase)){
  S.showUntil=Date.now()+7000;
  if(S.phasePlate){S.phaseShown++;storePrefs()}
 }
 S.lastPhase=key;S.wasPlaying=playing;
 var el=phaseEl();
 var r=livePhase();
 var on=S.phasePlate&&playing&&r.show&&
  Date.now()<S.showUntil&&
  !G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 el.className=r.urgency==="calm"?"":r.urgency;
 var parts=r.text.split(" · ");
 var html="<b>"+esc(parts[0])+"</b> &middot; "+
  esc(parts.slice(1).join(" · "));
 if(html!==S.lastPhaseHTML){
  el.innerHTML=html;S.lastPhaseHTML=html;
 }
 el.style.opacity=".94";
}

/* ===== save: hide-save guard ===== */
function shouldHideSave(now,lastAt,playing,enabled){
 if(!enabled||!playing)return false;
 return now-(Number(lastAt)||0)>=15000;
}
function freshnessReadout(ageMs,hideSaves){
 var n=Math.max(0,Math.round(Number(hideSaves)||0));
 if(ageMs==null||!isFinite(ageMs))
  return {text:"hide-save guard · armed, no "+
   "away-save yet",verdict:"armed"};
 var age=Math.max(0,Math.round(Number(ageMs)/1000));
 var when=age<5?"just now":age<90?age+"s ago":
  Math.round(age/60)+"m ago";
 return {text:"last away-save "+when+", "+
  n+" total",verdict:"saved "+when};
}
function guardSave(reason){
 var now=Date.now();
 var playing=!!(window.G&&G.playing);
 if(!shouldHideSave(now,S.lastHideSaveAt,playing,
     S.hideGuard))
  return false;
 if(!(window.DF42&&typeof DF42.autosave==="function"))
  return false;
 var ok=false;
 try{ok=DF42.autosave("r69-"+reason)!==false}
 catch(e){S.errors++}
 if(ok){
  S.lastHideSaveAt=now;S.hideSaves++;
  S.savedWhileAway=true;storePrefs();
 }
 return ok;
}
function awayReturn(){
 if(!S.savedWhileAway)return;
 S.savedWhileAway=false;
 var fresh=freshnessReadout(
  Date.now()-S.lastHideSaveAt,S.hideSaves);
 S.awayToasts++;storePrefs();
 toast("<b>Saved while you were away.</b> "+
  esc(fresh.text)+". Your run is safe.",5200);
}
function installGuard(){
 if(S.guardInstalled)return true;
 S.guardInstalled=true;
 document.addEventListener("visibilitychange",
  function(){
   if(document.hidden)guardSave("hide");
   else awayReturn();
  });
 window.addEventListener("pagehide",function(){
  guardSave("pagehide")});
 window.addEventListener("focus",function(){
  if(!document.hidden)awayReturn()});
 return true;
}

/* ===== laptop: fit check ===== */
function laptopReadout(s){
 s=s||{};
 var w=Math.max(0,Number(s.w)||0),
  h=Math.max(0,Number(s.h)||0),
  dpr=clamp(Number(s.dpr)||1,.5,4);
 var mp=w*h*dpr*dpr/1e6;
 var cores=Math.max(0,Math.round(Number(s.cores)||0));
 var mem=Number(s.mem)||0;
 var verdict=mp<=2.2?
  "light panel, full quality has headroom":
  mp<=4.2?
  "heavy panel, balanced preset advised on "+
   "integrated graphics":
  "very heavy panel, pixel cap or balanced "+
   "preset strongly advised";
 var bits=[Math.round(mp*10)/10+" megapixels"];
 if(cores)bits.push(cores+" cores");
 if(mem)bits.push(mem+"GB reported");
 if(s.quality)bits.push("quality "+s.quality);
 return {megapixels:Math.round(mp*10)/10,
  verdict:verdict,
  heavy:mp>2.2,
  text:"laptop fit · "+bits.join(", ")+" · "+verdict};
}
function checkLaptop(){
 var r=laptopReadout({
  w:window.innerWidth,h:window.innerHeight,
  dpr:window.devicePixelRatio||1,
  cores:navigator.hardwareConcurrency||0,
  mem:navigator.deviceMemory||0,
  quality:window.G?G.quality:""});
 S.lastFit=r;S.fitChecks++;storePrefs();
 toast("<b>Laptop fit.</b> "+esc(r.text)+".",7200);
 playSample("ui-click1",.3);
 refreshSections();
 return r;
}
function applyBalanced(){
 if(window.DF53&&DF53.laptopBalanced)
  DF53.laptopBalanced();
 else toast("<b>Balanced preset unavailable.</b>",4200);
 playSample("ui-click1",.3);
 refreshSections();
}
function copyReport(){
 var ph=livePhase();
 var fresh=freshnessReadout(
  S.lastHideSaveAt?Date.now()-S.lastHideSaveAt:null,
  S.hideSaves);
 var text="Dead Frequency round 69 report\n"+
  "Phase plate: "+(ph.show?ph.text:"quiet")+
  "; shown "+S.phaseShown+" time(s)\n"+
  "Hide-save guard: "+fresh.text+
  "; away toasts "+S.awayToasts+"\n"+
  "Laptop fit: "+
  (S.lastFit?S.lastFit.text:"not checked yet")+
  "; checks "+S.fitChecks+"\n"+
  "Quality "+(window.G?G.quality:"?");
 return copyText(text).then(function(ok){
  if(ok){
   toast("<b>Round 69 report copied.</b>",3800);
   playSample("ui-click1",.3);
  }
  return ok;
 });
}
function refreshSections(){
 try{if(window.DF69&&DF69.refreshSections)
  DF69.refreshSections()}catch(e){}
}
window.DF69A={phaseReadout:phaseReadout,
 livePhase:livePhase,
 shouldHideSave:shouldHideSave,
 freshnessReadout:freshnessReadout,
 guardSave:guardSave,installGuard:installGuard,
 laptopReadout:laptopReadout,checkLaptop:checkLaptop,
 applyBalanced:applyBalanced,copyReport:copyReport,
 css:css,
 tick:function(){phaseTick();installGuard()},
 setPrefs:function(p){
  if(!p)return;
  ["phasePlate","hideGuard","sounds","lamp",
   "salvage","winchOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["phaseShown","hideSaves","awayToasts",
   "fitChecks"].forEach(function(k){
    if(typeof p[k]==="number"&&isFinite(p[k]))
     S[k]=clamp(Math.round(p[k]),0,1e6)});
  storePrefs();
 },
 state:function(){
  var ph=livePhase();
  var fresh=freshnessReadout(
   S.lastHideSaveAt?Date.now()-S.lastHideSaveAt:null,
   S.hideSaves);
  return {phasePlate:S.phasePlate,
   hideGuard:S.hideGuard,sounds:S.sounds,
   lamp:S.lamp,salvage:S.salvage,winchOn:S.winchOn,
   phaseText:ph.show?ph.text:"quiet",
   phaseShown:S.phaseShown,
   hideSaves:S.hideSaves,awayToasts:S.awayToasts,
   freshnessText:fresh.text,
   guardInstalled:S.guardInstalled,
   fitChecks:S.fitChecks,
   lastFitText:S.lastFit?S.lastFit.text:null,
   errors:S.errors};
 }};
})();
;
/* Round 69 continued: weather station, observatory,
   truck winch, salvage whisper. Own helpers, publishes
   DF69B; final block wires panel, save trailer, proof. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,lamp:true,
 salvage:true,winchOn:true,
 weather:null,weatherParts:0,weatherStages:{},
 weatherChapter:-1,tubes:[],tubesOn:-1,
 cups:null,vane:null,flags:[],weatherLampMat:null,
 obs:null,obsParts:0,obsLampMat:null,
 winch:null,winchParts:0,winchStages:{},
 winchChapter:-1,
 lastSalvageHTML:"",lastSoundAt:0,frame:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r69")||"null");
 if(p)["sounds","lamp","salvage","winchOn"].forEach(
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
 var b=BABYLON.MeshBuilder.CreateBox("r69bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r69cy",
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

/* ===== weather station: grows by chapter, water visible ===== */
function tubesFor(water){
 var n=Number(water)||0;
 return n>=28?4:n>=18?3:n>=10?2:n>=4?1:0;
}
function buildWeather(){
 if(S.weather||!window.scene)return;
 var g=new BABYLON.TransformNode("r69weather",scene);
 var wood=mat("r69w_wood","#7a5c3a"),
  darkWood=mat("r69w_dwood","#54402a"),
  steel=mat("r69w_steel","#454e4a"),
  iron=mat("r69w_iron","#2e3436"),
  olive=mat("r69w_olive","#596348"),
  cream=mat("r69w_cream","#ddd6c2"),
  red=mat("r69w_red","#94452e"),
  amber=mat("r69w_amber","#d58b45"),
  canvasM=mat("r69w_canvas","#8a8464"),
  waterM=mat("r69w_water","#3d5a5e",null,.85),
  slate=mat("r69w_slate","#5a625f");
 bx(g,0,.07,0,10,.14,8,
  mat("r69w_gravel","#6e6a5e"));
 /* chapter 1: mast, louvered shelter, gauge bench */
 cy(g,0,3.1,-1.6,.18,6.2,steel,10);
 segment(g,[-1.6,.1,-3.2],[0,2.2,-1.6],.06,iron);
 segment(g,[1.6,.1,-3.2],[0,2.2,-1.6],.06,iron);
 segment(g,[0,.1,.4],[0,2.2,-1.6],.06,iron);
 bx(g,0,.45,-1.6,1.1,.9,1.1,slate);
 bx(g,-2.9,1.35,1.4,1.7,1.5,1.15,cream);
 for(var lv=0;lv<5;lv++)
  bx(g,-2.9,.85+lv*.26,2.0,1.5,.09,.06,darkWood);
 var roof=bx(g,-2.9,2.28,1.4,2.0,.12,1.5,red);
 roof.rotation.z=.06;
 [[-3.6,.95],[-2.2,.95],[-3.6,1.85],[-2.2,1.85]]
  .forEach(function(p){
   bx(g,p[0],.3,p[1],.14,.6,.14,darkWood)});
 bx(g,2.2,.78,1.7,3.4,.13,1.0,wood);
 [[.7,1.35],[3.7,1.35],[.7,2.05],[3.7,2.05]]
  .forEach(function(p){
   bx(g,p[0],.38,p[1],.14,.76,.14,darkWood)});
 bx(g,1.2,.98,1.7,.8,.28,.6,canvasM,.3);
 bx(g,3.3,.95,1.7,.6,.22,.5,red,-.2);
 /* rain-gauge tubes: filled count tracks water */
 S.tubes=[];
 for(var ti=0;ti<4;ti++){
  var tube=stageNode(g,"r69tube");
  tube.position.set(1.15+ti*.72,0,2.85);
  cy(tube,0,.62,0,.46,1.24,steel,12,.58);
  cy(tube,0,1.28,0,.62,.09,iron,12);
  var fill=stageNode(tube,"r69tubefill");
  cy(fill,0,.92,0,.4,.62,waterM,12);
  bx(fill,0,1.24,0,.42,.05,.42,cream);
  S.tubes.push(fill);
 }
 cy(g,4.3,.55,-.6,.9,1.1,olive,12);
 bx(g,-4.2,.5,-1.2,1.1,1.0,.9,wood,.35);
 /* chapter 2: anemometer cups on the mast */
 var st2=stageNode(g,"r69weather_ch2");
 S.cups=stageNode(st2,"r69cups");
 S.cups.position.set(0,6.35,-1.6);
 for(var ci=0;ci<3;ci++){
  var ca=ci/3*Math.PI*2;
  var ax=Math.cos(ca)*.85,az=Math.sin(ca)*.85;
  segment(S.cups,[0,0,0],[ax,0,az],.05,steel);
  bx(S.cups,ax,0,az,.42,.34,.42,
   ci%2?amber:cream,ca);
  bx(S.cups,ax*.72,.14,az*.72,.3,.08,.3,iron,ca);
 }
 cy(S.cups,0,0,0,.3,.3,iron,10);
 bx(st2,0,5.55,-1.6,.7,.5,.24,slate);
 bx(st2,0,5.55,-1.45,.5,.34,.05,cream);
 S.weatherStages[2]=st2;
 /* chapter 3: wind vane and direction cross */
 var st3=stageNode(g,"r69weather_ch3");
 S.vane=stageNode(st3,"r69vane");
 S.vane.position.set(0,5.0,-1.6);
 segment(S.vane,[-1.15,0,0],[1.15,0,0],.06,steel);
 var arrow=cy(S.vane,1.35,0,0,.34,.7,amber,8,.02);
 arrow.rotation.z=-Math.PI/2;
 bx(S.vane,-1.25,0,0,.55,.62,.05,red);
 bx(S.vane,-1.25,0,0,.4,.4,.07,cream);
 segment(st3,[-.8,4.55,-1.6],[.8,4.55,-1.6],.045,iron);
 segment(st3,[0,4.55,-2.4],[0,4.55,-.8],.045,iron);
 [[.85,-1.6],[-.85,-1.6],[0,-.75],[0,-2.45]]
  .forEach(function(p){
   bx(st3,p[0],4.55,p[1],.2,.2,.2,cream)});
 S.weatherStages[3]=st3;
 /* chapter 4: signal flag string between two posts */
 var st4=stageNode(g,"r69weather_ch4");
 bx(st4,-4.6,1.9,3.4,.16,3.8,.16,darkWood);
 bx(st4,4.6,1.9,3.4,.16,3.8,.16,darkWood);
 segment(st4,[-4.6,3.7,3.4],[0,3.15,3.4],.035,iron);
 segment(st4,[0,3.15,3.4],[4.6,3.7,3.4],.035,iron);
 S.flags=[];
 var flagM=[red,amber,cream,olive,canvasM,red];
 for(var fi=0;fi<6;fi++){
  var fx=-3.75+fi*1.5;
  var fy=3.42-Math.sin(fi/5*Math.PI)*.42;
  var flag=stageNode(st4,"r69flag");
  flag.position.set(fx,fy,3.4);
  bx(flag,0,-.34,0,.72,.66,.045,flagM[fi]);
  bx(flag,0,-.06,0,.78,.08,.06,darkWood);
  S.flags.push(flag);
 }
 bx(st4,0,.55,3.4,2.2,1.1,.8,olive);
 bx(st4,0,1.16,3.4,2.3,.12,.9,darkWood);
 S.weatherStages[4]=st4;
 /* chapter 5: lamp, banner, chart board */
 var st5=stageNode(g,"r69weather_ch5");
 cy(st5,-4.4,1.7,-3.0,.15,3.4,iron,10);
 segment(st5,[-4.4,3.3,-3.0],[-3.7,3.3,-3.0],.06,iron);
 S.weatherLampMat=mat("r69w_lamp","#f2d49a","#000000");
 bx(st5,-3.62,3.02,-3.0,.34,.46,.34,S.weatherLampMat);
 bx(st5,-3.62,3.32,-3.0,.42,.08,.42,iron);
 bx(st5,3.9,2.5,-2.6,.16,5.0,.16,darkWood);
 bx(st5,3.9,4.55,-2.6,1.9,.8,.06,cream);
 bx(st5,3.9,4.55,-2.52,.8,.5,.04,red);
 bx(st5,-1.8,1.25,-3.3,2.0,1.5,.1,darkWood);
 bx(st5,-1.8,1.3,-3.23,1.7,1.2,.04,cream);
 bx(st5,-2.2,1.55,-3.2,.7,.1,.03,red);
 bx(st5,-1.7,1.2,-3.2,.9,.1,.03,olive);
 bx(st5,-1.9,.9,-3.2,.6,.1,.03,amber);
 S.weatherStages[5]=st5;
 g.position.set(30,0,18);
 g.rotation.y=-.4;
 finish(g);
 S.weather=g;
 refreshWeather();
}
function refreshWeather(forceWater,forceChapter){
 if(!S.weather)return {parts:0,tubes:0};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 var water=forceWater!=null?forceWater:resNow("water");
 [2,3,4,5].forEach(function(n){
  if(S.weatherStages[n])
   S.weatherStages[n].setEnabled(chapter>=n);
 });
 var tubes=tubesFor(water);
 S.tubes.forEach(function(t,i){t.setEnabled(i<tubes)});
 S.weatherChapter=chapter;S.tubesOn=tubes;
 S.weatherParts=countVisible(S.weather);
 return {parts:S.weatherParts,tubes:tubes,
  chapter:chapter};
}
function weatherTick(now){
 if(S.weatherLampMat)
  S.weatherLampMat.emissiveColor=
   (isDark()&&!extrasOff()&&S.weatherChapter>=5)?
   new BABYLON.Color3(.95,.66,.3):
   new BABYLON.Color3(0,0,0);
 if(S.obsLampMat){
  var blink=isDark()&&!extrasOff()&&S.lamp&&
   (Math.floor(now/1400)%2===0);
  S.obsLampMat.emissiveColor=blink?
   new BABYLON.Color3(.9,.5,.2):
   new BABYLON.Color3(0,0,0);
 }
 if(reducedMotion()||extrasOff())return;
 if(S.cups&&S.weatherChapter>=2)
  S.cups.rotation.y=now*.0022;
 if(S.vane&&S.weatherChapter>=3)
  S.vane.rotation.y=.6+Math.sin(now*.00035)*.5;
 if(S.weatherChapter>=4)
  S.flags.forEach(function(f,i){
   f.rotation.x=Math.sin(now*.0016+i*1.1)*.14;
  });
}
function weatherSoundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)
  return;
 var d=Math.hypot(PL.x-30,PL.z-18);
 var now=Date.now();
 if(d<16&&now-S.lastSoundAt>12000){
  S.lastSoundAt=now;
  playSample("wind",clamp(.36-d*.016,.06,.36));
 }
}

/* ===== derelict observatory: south-east horizon ===== */
function buildObs(){
 if(S.obs||!window.scene)return;
 var g=new BABYLON.TransformNode("r69obs",scene);
 var wood=mat("r69o_wood","#6e5136"),
  darkWood=mat("r69o_dwood","#4c3826"),
  steel=mat("r69o_steel","#454e4a"),
  iron=mat("r69o_iron","#2e3436"),
  olive=mat("r69o_olive","#596348"),
  cream=mat("r69o_cream","#cfc7ae"),
  red=mat("r69o_red","#7e3d2c"),
  amber=mat("r69o_amber","#c07f3e"),
  canvasM=mat("r69o_canvas","#7d775c"),
  slate=mat("r69o_slate","#5a625f"),
  dark=mat("r69o_dark","#1d2122");
 bx(g,0,.08,0,58,.16,44,
  mat("r69o_dirt","#5f5a4e"));
 bx(g,0,.12,16,4.5,.1,18,slate);
 /* round tower with slit windows */
 cy(g,-6,5.5,-4,17,11,cream,18);
 cy(g,-6,11.25,-4,18,.7,slate,18);
 cy(g,-6,.6,-4,18.4,1.2,slate,18);
 for(var wi=0;wi<8;wi++){
  var wa=wi/8*Math.PI*2+.2;
  bx(g,-6+Math.cos(wa)*8.55,7.6,-4+Math.sin(wa)*8.55,
   .7,1.5,.12,wi%3?dark:amber,-wa+Math.PI/2);
  bx(g,-6+Math.cos(wa)*8.55,3.4,-4+Math.sin(wa)*8.55,
   .6,1.1,.12,dark,-wa+Math.PI/2);
 }
 bx(g,-6,1.7,4.62,2.0,3.4,.18,darkWood);
 bx(g,-6,3.65,4.62,2.5,.5,.2,red);
 /* stepped dome, no spheres: stacked rings + ribs */
 cy(g,-6,12.6,-4,16.4,2.0,steel,18,14.6);
 cy(g,-6,14.4,-4,14.4,1.8,slate,18,11.6);
 cy(g,-6,16.0,-4,11.4,1.6,steel,18,8.2);
 cy(g,-6,17.4,-4,8.0,1.4,slate,18,4.6);
 cy(g,-6,18.5,-4,4.4,.9,iron,14,2.6);
 for(var ri=0;ri<12;ri++){
  var ra=ri/12*Math.PI*2;
  segment(g,[-6+Math.cos(ra)*8.1,11.7,
   -4+Math.sin(ra)*8.1],
   [-6+Math.cos(ra)*2.4,18.7,-4+Math.sin(ra)*2.4],
   .22,iron);
 }
 /* open slit and the telescope leaning out of it */
 var slit=bx(g,-1.2,15.2,-4,1.9,7.6,2.6,dark);
 slit.rotation.z=-.42;
 var tube=cy(g,1.8,16.4,-4,1.7,11,cream,14,1.25);
 tube.rotation.z=1.05;
 var tubeBand=cy(g,4.6,18.6,-4,1.95,1.1,red,14);
 tubeBand.rotation.z=1.05;
 var tubeEye=cy(g,-1.6,13.6,-4,.8,2.2,iron,10);
 tubeEye.rotation.z=1.05;
 bx(g,-2.6,11.9,-4,2.4,1.4,2.2,iron);
 segment(g,[-2.6,11.4,-5.4],[-4.4,8.6,-6.6],.3,steel);
 segment(g,[-2.6,11.4,-2.6],[-4.4,8.6,-1.4],.3,steel);
 S.obsLampMat=mat("r69o_lamp","#f2d49a","#000000");
 bx(g,-6,19.35,-4,.55,.55,.55,S.obsLampMat);
 cy(g,-6,18.95,-4,.16,.5,iron,8);
 /* annex: chart house, roof, porch, crates */
 bx(g,13,2.2,2,13,4.4,8,cream);
 var annexRoof=bx(g,13,4.95,2,14.2,.5,9.2,red);
 annexRoof.rotation.z=.05;
 bx(g,13,5.65,2,10,.9,6.4,red);
 [[8.5,6.05],[11,6.05],[15,6.05],[17.5,6.05]]
  .forEach(function(p,i){
   bx(g,p[0],2.6,p[1],1.3,1.6,.12,i%2?amber:dark)});
 bx(g,13,1.6,6.05,1.7,3.2,.14,darkWood);
 bx(g,13,3.55,7.3,5.5,.16,2.6,canvasM);
 [[10.6,8.4],[15.4,8.4]].forEach(function(p){
   bx(g,p[0],1.7,p[1],.18,3.4,.18,darkWood)});
 [[7,10],[9.2,9.4],[19,8.6]].forEach(function(p,i){
  bx(g,p[0],.9,p[1],1.8,1.8,1.8,i%2?wood:canvasM,
   i*.4)});
 cy(g,20.5,.7,-2,1.3,1.4,olive,12);
 cy(g,18.8,.7,-3.4,1.3,1.4,steel,12);
 /* fence line, sign, fallen dish fragment */
 for(var fp=0;fp<15;fp++)
  bx(g,-27+fp*3.9,.85,19,.18,1.7,.18,wood);
 segment(g,[-27,1.42,19],[27,1.42,19],.08,wood);
 bx(g,-18,3.2,18.6,.3,6.4,.3,darkWood);
 bx(g,-10,3.2,18.6,.3,6.4,.3,darkWood);
 bx(g,-14,5.5,18.6,8.6,1.8,.18,cream);
 bx(g,-14,5.5,18.72,5.6,1.0,.06,olive);
 var dish=cy(g,22,1.1,13,5.5,1.1,slate,14,3.4);
 dish.rotation.z=.5;dish.rotation.x=.3;
 segment(g,[20,.2,11],[22,1.0,13],.22,iron);
 segment(g,[24,.2,15],[22,1.0,13],.22,iron);
 [[-20,8],[-22,4],[4,14]].forEach(function(p,i){
  bx(g,p[0],.7,p[1],2.4,1.4,1.6,i%2?slate:wood,i*.5)});
 g.position.set(118,0,132);
 g.rotation.y=.6;
 finish(g);
 S.obs=g;
 S.obsParts=g.getChildMeshes().length;
}

/* ===== truck winch and recovery kit ===== */
function buildWinch(){
 if(S.winch||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r69winch",scene);
 g.parent=truck;
 var steel=mat("r69t_steel","#454e4a"),
  iron=mat("r69t_iron","#2e3436"),
  olive=mat("r69t_olive","#596348"),
  cream=mat("r69t_cream","#ddd6c2"),
  red=mat("r69t_red","#94452e"),
  amber=mat("r69t_amber","#d58b45"),
  darkWood=mat("r69t_dwood","#54402a");
 /* bumper plate and fairlead, always fitted */
 bx(g,0,.52,2.66,1.5,.42,.14,iron);
 bx(g,0,.52,2.75,.72,.2,.08,steel);
 bx(g,-.62,.52,2.74,.16,.3,.08,amber);
 bx(g,.62,.52,2.74,.16,.3,.08,amber);
 /* chapter 2: winch drum, motor, cable and hook */
 var st2=stageNode(g,"r69winch_ch2");
 bx(st2,-.48,.86,2.58,.42,.5,.4,iron);
 bx(st2,.48,.86,2.58,.42,.5,.4,iron);
 var drum=cy(st2,0,.86,2.58,.44,.62,steel,14);
 drum.rotation.z=Math.PI/2;
 for(var wi2=0;wi2<5;wi2++){
  var wrap=cy(st2,-.22+wi2*.11,.86,2.58,.5,.07,
   darkWood,14);
  wrap.rotation.z=Math.PI/2;
 }
 bx(st2,-.78,.86,2.58,.2,.36,.36,red);
 segment(st2,[0,.72,2.72],[.3,.34,2.95],.045,iron);
 bx(st2,.34,.26,3.0,.14,.26,.08,amber);
 bx(st2,.34,.44,2.98,.2,.08,.08,steel);
 S.winchStages[2]=st2;
 /* chapter 4: recovery boards and shovel on the flank */
 var st4=stageNode(g,"r69winch_ch4");
 [-1,1].forEach(function(side){
  var board=bx(st4,side*1.08,.78,-1.15,.09,.62,2.1,
   side<0?red:olive);
  for(var sl=0;sl<6;sl++)
   bx(st4,side*1.14,.78,-2.0+sl*.34,.05,.5,.14,
    darkWood);
  bx(st4,side*1.1,1.14,-1.15,.07,.1,2.16,iron);
 });
 segment(st4,[1.12,1.25,.55],[1.12,.35,1.15],.055,
  darkWood);
 bx(st4,1.12,.28,1.28,.3,.42,.06,steel);
 bx(st4,-1.1,1.3,.75,.08,.34,.5,cream);
 segment(st4,[-1.1,1.12,.75],[-1.1,.55,.75],.05,iron);
 S.winchStages[4]=st4;
 finish(g);
 S.winch=g;
 S.winchParts=g.getChildMeshes().length;
 refreshWinch();
}
function refreshWinch(forceChapter){
 if(!S.winch)return {parts:0,winch:false,boards:false};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 if(S.winchStages[2])
  S.winchStages[2].setEnabled(chapter>=2);
 if(S.winchStages[4])
  S.winchStages[4].setEnabled(chapter>=4);
 S.winch.setEnabled(S.winchOn);
 S.winchChapter=chapter;
 return {parts:countVisible(S.winch),
  winch:chapter>=2,boards:chapter>=4,
  chapter:chapter};
}

/* ===== salvage whisper while placing ===== */
function salvageReadout(type,defs){
 if(!type)return null;
 var def=null;
 (defs||[]).forEach(function(d){
  if(d&&(d.id===type||d.type===type))def=d});
 if(!def)return {known:false,
  text:"placing "+type};
 var cost=def.cost||{},parts=[];
 Object.keys(cost).forEach(function(k){
  var back=Math.floor((Number(cost[k])||0)*.5);
  if(back>0)parts.push(back+" "+k);
 });
 var name=def.name||type;
 var hp=Math.round(Number(def.hp)||0);
 return {known:true,name:name,refund:parts,
  text:name+" · demolish returns "+
   (parts.length?parts.join(" + "):"nothing")+
   (hp?" · "+hp+" hp":"")};
}
function salvageEl(){
 var el=document.getElementById("r69salvage");
 if(!el){
  el=document.createElement("div");
  el.id="r69salvage";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "bottom:calc(356px + max(env(safe-area-inset-bottom,0px),"+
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
function salvageTick(){
 var el=salvageEl();
 var placing=null,defs=[];
 try{placing=typeof ad!=="undefined"?ad:null}catch(e){}
 try{defs=typeof BUILD!=="undefined"?BUILD:[]}catch(e){}
 var on=S.salvage&&placing&&placing.type&&
  window.G&&G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var r=salvageReadout(placing.type,defs);
 if(!r){el.style.opacity="0";return}
 var html="<b style='color:#a7bcae'>"+
  esc(r.text.split(" · ")[0])+"</b> &middot; "+
  esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastSalvageHTML){
  el.innerHTML=html;S.lastSalvageHTML=html;
 }
 el.style.opacity=".94";
}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{
  weatherTick(now||performance.now());
  if(S.frame%3===0)salvageTick();
 }catch(e){S.errors++}
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF68&&
      DF68.state().ready))
  return;
 S.ready=true;
 buildWeather();buildObs();buildWinch();
 requestAnimationFrame(animate);
 setInterval(function(){
  try{
   if(!S.weather)buildWeather();
   if(!S.obs)buildObs();
   if(!S.winch)buildWinch();
   refreshWeather();refreshWinch();
   weatherSoundTick();
  }catch(e){S.errors++}
 },700);
}
window.DF69B={
 refreshWeather:refreshWeather,tubesFor:tubesFor,
 refreshWinch:refreshWinch,
 salvageReadout:salvageReadout,
 setPrefs:function(p){
  if(!p)return;
  ["sounds","lamp","salvage","winchOn"].forEach(
   function(k){
    if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshWinch();
 },
 state:function(){
  return {ready:S.ready,
   weather:!!S.weather,weatherParts:S.weatherParts,
   weatherChapter:S.weatherChapter,tubesOn:S.tubesOn,
   obs:!!S.obs,obsParts:S.obsParts,
   winch:!!S.winch,winchParts:S.winchParts,
   winchChapter:S.winchChapter,errors:S.errors};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 69 wiring: panel section, R69 save trailer, proof. */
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
 try{return window.DF69A?DF69A.state():{}}catch(e){
  return {}}
}
function bState(){
 try{return window.DF69B?DF69B.state():{}}catch(e){
  return {}}
}

/* ===== save chain audit including R69 ===== */
var EXPECTED=["~R40~","~R42~","~R45~","~R48~",
 "~R50~","~R51~","~R52~","~R53~","~R54~","~R55~",
 "~R56~","~R57~","~R58~","~R59~","~R60~","~R61~",
 "~R62~","~R63~","~R64~","~R65~","~R66~","~R67~",
 "~R68~","~R69~"];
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
 var tail=code.split("~R69~");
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
 return "<div id='"+idPrefix+"69' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>PHASE PLATE · WEATHER STATION "+
  "· OBSERVATORY · ROUND 69</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Phase hush plate "+(a.phasePlate?"ON":"OFF")+
  " · "+esc(a.phaseText||"quiet")+"<br>"+
  "Hide-save guard "+(a.hideGuard?"ON":"OFF")+
  " · "+esc(a.freshnessText||"armed")+"<br>"+
  "Laptop fit · "+
  esc(a.lastFitText||"not checked yet")+
  " ("+(a.fitChecks||0)+" checks)<br>"+
  "Keeper's weather station chapter "+
  Math.max(1,b.weatherChapter||1)+"/7 · "+
  Math.max(0,b.tubesOn||0)+
  "/4 rain-gauge tubes filled (water)<br>"+
  "Derelict observatory south-east horizon · "+
  (b.obsParts||0)+" parts, beacon "+
  (a.lamp?"on":"off")+"<br>"+
  "Truck winch kit · "+(b.winchParts||0)+
  " parts, winch at chapter 2, recovery boards "+
  "at 4, now chapter "+
  Math.max(1,b.winchChapter||1)+"<br>"+
  "Salvage whisper "+(a.salvage?"ON":"OFF")+
  " while placing<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r69='phasePlate'>Phase plate "+
  (a.phasePlate?"off":"on")+"</button>"+
  "<button data-r69='hideGuard'>Hide-save "+
  (a.hideGuard?"off":"on")+"</button>"+
  "<button data-r69='fit'>Check laptop fit</button>"+
  "<button data-r69='balanced'>Balanced preset</button>"+
  "<button data-r69='sounds'>Station wind "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r69='lamp'>Observatory beacon "+
  (a.lamp?"off":"on")+"</button>"+
  "<button data-r69='salvage'>Salvage "+
  (a.salvage?"off":"on")+"</button>"+
  "<button data-r69='winchOn'>Winch kit "+
  (a.winchOn?"off":"on")+"</button>"+
  "<button data-r69='copyreport'>Copy round 69 report</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r69]").forEach(
  function(btn){
   var act=btn.getAttribute("data-r69");
   btn.onclick=function(){
    playSample("ui-click1",.35);
    var a=aState();
    if(act==="fit"){
     if(window.DF69A)DF69A.checkLaptop();
     return;
    }
    if(act==="balanced"){
     if(window.DF69A)DF69A.applyBalanced();
     return;
    }
    if(act==="copyreport"){
     if(window.DF69A)DF69A.copyReport();
     return;
    }
    var next={};
    next[act]=!a[act];
    if(window.DF69A)DF69A.setPrefs(next);
    if(window.DF69B)DF69B.setPrefs(next);
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"69"))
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
   var old=c.querySelector("#"+pair[1]+"69");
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

/* ===== R69 save trailer ===== */
function trailerData(){
 var a=aState();
 return {v:1,phasePlate:!!a.phasePlate,
  hideGuard:!!a.hideGuard,sounds:!!a.sounds,
  lamp:!!a.lamp,salvage:!!a.salvage,
  winchOn:!!a.winchOn,
  phaseShown:a.phaseShown||0,
  hideSaves:a.hideSaves||0,
  awayToasts:a.awayToasts||0,
  fitChecks:a.fitChecks||0};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF69A)DF69A.setPrefs(data);
 if(window.DF69B)DF69B.setPrefs(data);
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF68&&DF68.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R69~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R69~");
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
     "Round 69 trailer was corrupt and was skipped.",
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
 if(!(window.scene&&window.G&&G.ready&&window.DF68&&
      DF68.state().ready&&window.DF69A&&window.DF69B&&
      DF69B.state().ready))
  return;
 S.ready=true;
 if(window.DF69A){DF69A.css();DF69A.installGuard()}
 watchPanels();
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF69A)DF69A.tick();
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest69/.test(location.search+location.hash))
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
 step("phase-hush-plate",function(){
  var d1=DF69A.phaseReadout("day",1,false);
  var d4=DF69A.phaseReadout("day",4,false);
  var dusk=DF69A.phaseReadout("dusk",4,false);
  var night=DF69A.phaseReadout("night",4,false);
  var blood=DF69A.phaseReadout("night",7,true);
  var none=DF69A.phaseReadout("",1,false);
  return d1.show&&d1.urgency==="calm"&&
   d4.text.indexOf("Day 4")===0&&
   dusk.urgency==="warn"&&night.urgency==="warn"&&
   blood.urgency==="critical"&&!none.show?
   d1.text+" | "+dusk.text+" | "+blood.text:false;
 });
 step("weather-station-growth",function(){
  var f1=DF69B.refreshWeather(0,1);
  var f3=DF69B.refreshWeather(12,3);
  var f6=DF69B.refreshWeather(40,6);
  DF69B.refreshWeather();
  return f1.tubes===0&&f3.tubes===2&&f6.tubes===4&&
   f6.parts>f3.parts&&f3.parts>f1.parts?
   "tubes 0, 2, 4 with water; cups, vane, flags, "+
   "lamp by chapter; parts "+f1.parts+" to "+
   f3.parts+" to "+f6.parts:false;
 });
 step("observatory",function(){
  var b=DF69B.state();
  return b.obs&&b.obsParts>=90?
   b.obsParts+" parts south-east horizon, stepped "+
   "dome, slit, telescope, annex, beacon":false;
 });
 step("hide-save-guard",function(){
  var now=1000000;
  var armed=DF69A.freshnessReadout(null,0);
  var fresh=DF69A.freshnessReadout(30000,3);
  return DF69A.shouldHideSave(now,0,true,true)&&
   !DF69A.shouldHideSave(now,now-5000,true,true)&&
   DF69A.shouldHideSave(now,now-20000,true,true)&&
   !DF69A.shouldHideSave(now,0,false,true)&&
   !DF69A.shouldHideSave(now,0,true,false)&&
   DF69A.installGuard()?
   armed.text+"; "+fresh.text+
   "; throttled at 15s, playing only":false;
 });
 step("laptop-fit",function(){
  var light=DF69A.laptopReadout({w:1280,h:800,dpr:1,
   cores:8,mem:8,quality:"med"});
  var heavy=DF69A.laptopReadout({w:1920,h:1200,dpr:2,
   cores:10,mem:16,quality:"high"});
  var bare=DF69A.laptopReadout({w:1440,h:900,dpr:1});
  return !light.heavy&&heavy.heavy&&
   heavy.megapixels>9&&bare.megapixels>1.2?
   light.text+" | "+heavy.text:false;
 });
 step("truck-winch",function(){
  var t1=DF69B.refreshWinch(1);
  var t2=DF69B.refreshWinch(2);
  var t4=DF69B.refreshWinch(4);
  DF69B.refreshWinch();
  var b=DF69B.state();
  return b.winch&&b.winchParts>=30&&
   !t1.winch&&t2.winch&&!t2.boards&&t4.boards&&
   t4.parts>t2.parts&&t2.parts>t1.parts?
   b.winchParts+" parts on the truck; bumper plate, "+
   "then winch at chapter 2, boards at 4":false;
 });
 step("salvage-whisper",function(){
  var defs=[{id:"wall",name:"Scrap Wall",hp:480,
   cost:{scrap:7,wood:4}},
   {id:"mine",name:"Land Mine",hp:40,
    cost:{comp:3,metal:4}}];
  var wall=DF69B.salvageReadout("wall",defs);
  var mine=DF69B.salvageReadout("mine",defs);
  var none=DF69B.salvageReadout(null,defs);
  return wall.refund.length===2&&
   wall.refund[0]==="3 scrap"&&
   wall.refund[1]==="2 wood"&&
   mine.refund[0]==="1 comp"&&none===null?
   wall.text+" | "+mine.text:false;
 });
 step("export-chain-r69",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R69 chain, "+code.length+
   " chars, audit pass, import ok":false;
 });
 var el=document.createElement("pre");el.id="r69proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 69 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 69\n"+
  JSON.stringify(DF69.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF69={
 auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){
  var a=aState(),b=bState();
  return {ready:S.ready,
   phasePlate:a.phasePlate,phaseText:a.phaseText,
   phaseShown:a.phaseShown,
   hideGuard:a.hideGuard,hideSaves:a.hideSaves,
   freshnessText:a.freshnessText,
   guardInstalled:a.guardInstalled,
   fitChecks:a.fitChecks,lastFitText:a.lastFitText,
   weather:b.weather,weatherParts:b.weatherParts,
   weatherChapter:b.weatherChapter,tubesOn:b.tubesOn,
   obs:b.obs,obsParts:b.obsParts,
   winch:b.winch,winchParts:b.winchParts,
   winchChapter:b.winchChapter,
   saveWrapped:S.saveWrapped,
   errors:S.errors+(a.errors||0)+(b.errors||0),
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 70: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start/HUD: the homeward whisper. Only at dusk or night
     and only when the keeper is far from the radio core, one
     slim plate gives distance and compass bearing home, then
     vanishes as they close in. A new keeper caught out after
     dark always knows which way home is; the HUD stays clean
     the rest of the time.
   - Save: autosave read-back verify. One button reads the
     stored autosave record back off disk, re-checks its
     checksum and trailer chain, and reports its age and day
     in plain words. Nothing is written.
   - Laptop: refresh-rate probe. Samples real animation
     frames, reports the panel's true Hz and p95 frame time
     with a plain frame-budget verdict. Nothing retunes.
   - Upgrades visible: a keeper's sawmill east of the base
     grows saw, plank racks, roof and lamp by chapter; its
     log stacks fill and empty with wood stock.
   - World: a derelict power station on the north-west
     horizon, stepped cooling tower, turbine hall, twin
     chimneys and pylons; its beacon blinks after dusk.
   - Vehicle: spare wheel and roof rack on the truck. The
     spare arrives at chapter 3, rack rails, jerry cans and
     a crate at chapter 5.
   - Building: a snap whisper while placing, naming the
     grid position, rotation and whether the spot is legal
     (with the first blocking reason), only while the ghost
     is up.
   - Atmosphere: recorded timber creaks near the sawmill
     only. No synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,errors:0,
 home:true,verify:true,sounds:true,
 beacon:true,snap:true,rackOn:true,
 homeShows:0,verifyChecks:0,probes:0,
 lastVerify:null,lastProbe:null,probing:false,
 wasHome:false,lastHomeHTML:""};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r70")||"null");
 if(p){
  ["home","verify","sounds","beacon","snap","rackOn"]
   .forEach(function(k){
    if(p[k]===false)S[k]=false});
  ["homeShows","verifyChecks","probes"].forEach(
   function(k){
    if(typeof p[k]==="number")S[k]=p[k]});
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r70",
  JSON.stringify({home:S.home,verify:S.verify,
   sounds:S.sounds,beacon:S.beacon,snap:S.snap,
   rackOn:S.rackOn,homeShows:S.homeShows,
   verifyChecks:S.verifyChecks,probes:S.probes}))}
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

/* ===== homeward whisper: dusk/night, far from core ===== */
var CORE={x:4,z:-3};
function bearingName(deg){
 var names=["N","NE","E","SE","S","SW","W","NW"];
 var d=((Number(deg)||0)%360+360)%360;
 return names[Math.round(d/45)%8];
}
function homeReadout(dist,bearingDeg,phase,bloodMoon){
 var d=Math.max(0,Number(dist)||0);
 var dark=phase==="dusk"||phase==="night";
 if(!dark||d<30)return {show:false,text:""};
 var dir=bearingName(bearingDeg);
 var urgency=bloodMoon?"critical":
  phase==="night"?"warn":"calm";
 return {show:true,urgency:urgency,dir:dir,
  dist:Math.round(d),
  text:"Home · "+Math.round(d)+"m "+dir+
   (bloodMoon?" · Blood Moon, run":
    phase==="night"?" · hold the core":" · before dark")};
}
function liveHome(){
 if(!(window.G&&window.PL))
  return homeReadout(0,0,"",false);
 var dx=CORE.x-PL.x,dz=CORE.z-PL.z;
 var dist=Math.hypot(dx,dz);
 var deg=(Math.atan2(dx,-dz)*180/Math.PI+360)%360;
 return homeReadout(dist,deg,G.phase,!!G.bloodMoon);
}
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r70home{position:fixed;left:50%;top:252px;"+
 "transform:translateX(-50%);z-index:6;"+
 "pointer-events:none;opacity:0;"+
 "transition:opacity .5s;white-space:nowrap;"+
 "background:rgba(20,22,20,.84);"+
 "border:1px solid rgba(167,188,174,.4);"+
 "border-radius:2px;padding:7px 16px;color:#e2dfd3;"+
 "font:600 13px 'Barlow Condensed',sans-serif;"+
 "letter-spacing:.13em;text-transform:uppercase}"+
 "#r70home b{color:#a7bcae}"+
 "#r70home.warn{border-color:rgba(232,120,50,.6)}"+
 "#r70home.warn b{color:#e87832}"+
 "#r70home.critical{border-color:rgba(188,81,70,.75)}"+
 "#r70home.critical b{color:#bc5146}"+
 "@media (max-width:760px){#r70home{top:238px;"+
 "white-space:normal;text-align:center;max-width:92vw}}";
 document.head.appendChild(st);
}
function homeEl(){
 var el=document.getElementById("r70home");
 if(!el){
  el=document.createElement("div");
  el.id="r70home";
  el.setAttribute("role","status");
  el.setAttribute("aria-live","polite");
  document.body.appendChild(el);
 }
 return el;
}
function homeTick(){
 var playing=!!(window.G&&G.playing);
 var r=liveHome();
 var on=S.home&&playing&&r.show&&
  !G.sheetOpen&&!G.modalOpen;
 if(on&&!S.wasHome){S.homeShows++;storePrefs()}
 S.wasHome=!!on;
 var el=homeEl();
 if(!on){el.style.opacity="0";return}
 el.className=r.urgency==="calm"?"":r.urgency;
 var parts=r.text.split(" · ");
 var html="<b>"+esc(parts[0])+" "+esc(parts[1])+
  "</b> &middot; "+esc(parts.slice(2).join(" · "));
 if(html!==S.lastHomeHTML){
  el.innerHTML=html;S.lastHomeHTML=html;
 }
 el.style.opacity=".94";
}

/* ===== save: autosave read-back verify ===== */
function verifyRecord(raw,now){
 if(!raw)return {ok:false,verdict:"no autosave stored yet",
  text:"autosave verify · nothing stored yet"};
 var rec=null;
 try{rec=JSON.parse(raw)}catch(e){}
 if(!rec||typeof rec.code!=="string")
  return {ok:false,verdict:"unreadable record",
   text:"autosave verify · stored record is unreadable"};
 var sumOk=checksum(rec.code+"|"+rec.savedAt+"|"+
  rec.day)===rec.sum;
 var markers=(rec.code.match(/~R\d+~/g)||[]).length;
 var ageS=rec.savedAt?
  Math.max(0,Math.round(((now||Date.now())-
   rec.savedAt)/1000)):null;
 var age=ageS==null?"unknown age":
  ageS<90?ageS+"s old":
  ageS<5400?Math.round(ageS/60)+"m old":
  Math.round(ageS/3600)+"h old";
 var ok=sumOk&&rec.code.length>=200;
 return {ok:ok,sumOk:sumOk,markers:markers,
  day:rec.day||1,phase:rec.phase||"day",
  chapter:rec.chapter||1,ageText:age,
  length:rec.code.length,
  verdict:ok?"checksum valid":"checksum mismatch",
  text:"autosave verify · day "+(rec.day||1)+" "+
   (rec.phase||"day")+", chapter "+(rec.chapter||1)+
   ", "+age+", "+markers+" trailers, "+
   (sumOk?"checksum valid":"CHECKSUM MISMATCH")};
}
function verifySave(){
 var raw=null;
 try{raw=localStorage.getItem(
  "deadfrequency.save.auto")}catch(e){}
 var r=verifyRecord(raw,Date.now());
 S.lastVerify=r;S.verifyChecks++;storePrefs();
 toast("<b>Autosave verify.</b> "+esc(r.text)+".",7200);
 playSample("ui-click1",.3);
 refreshSections();
 return r;
}

/* ===== laptop: refresh-rate probe ===== */
function hzReadout(deltas){
 var clean=(deltas||[]).filter(function(d){
  return isFinite(d)&&d>2&&d<200}).sort(
  function(a,b){return a-b});
 if(clean.length<10)
  return {ok:false,hz:0,p95:0,
   text:"refresh probe · not enough frames sampled"};
 var med=clean[Math.floor(clean.length/2)];
 var p95=clean[Math.min(clean.length-1,
  Math.floor(clean.length*.95))];
 var hz=Math.round(1000/med);
 var verdict=hz>=110?
  "high-refresh panel, frame budget "+
   (Math.round(10000/hz)/10)+"ms, cap fps to save battery":
  hz>=50?"standard panel, 16.7ms frame budget":
  "slow panel or heavy load, balanced preset advised";
 return {ok:true,hz:hz,median:Math.round(med*10)/10,
  p95:Math.round(p95*10)/10,frames:clean.length,
  verdict:verdict,
  text:"refresh probe · "+hz+"Hz, median "+
   (Math.round(med*10)/10)+"ms, p95 "+
   (Math.round(p95*10)/10)+"ms · "+verdict};
}
function probeRefresh(){
 if(S.probing)return Promise.resolve(S.lastProbe);
 S.probing=true;
 var deltas=[],last=performance.now();
 return new Promise(function(resolve){
  function frame(now){
   deltas.push(now-last);last=now;
   if(deltas.length<90){
    requestAnimationFrame(frame);return;
   }
   S.probing=false;
   var r=hzReadout(deltas.slice(5));
   S.lastProbe=r;S.probes++;storePrefs();
   toast("<b>Refresh probe.</b> "+esc(r.text)+".",7600);
   playSample("ui-click1",.3);
   refreshSections();
   resolve(r);
  }
  requestAnimationFrame(frame);
 });
}
function copyReport(){
 var home=liveHome();
 var text="Dead Frequency round 70 report\n"+
  "Homeward whisper: "+
  (home.show?home.text:"quiet")+
  "; shown "+S.homeShows+" time(s)\n"+
  "Autosave verify: "+
  (S.lastVerify?S.lastVerify.text:"not checked yet")+
  "; checks "+S.verifyChecks+"\n"+
  "Refresh probe: "+
  (S.lastProbe?S.lastProbe.text:"not probed yet")+
  "; probes "+S.probes+"\n"+
  "Quality "+(window.G?G.quality:"?");
 return copyText(text).then(function(ok){
  if(ok){
   toast("<b>Round 70 report copied.</b>",3800);
   playSample("ui-click1",.3);
  }
  return ok;
 });
}
function refreshSections(){
 try{if(window.DF70&&DF70.refreshSections)
  DF70.refreshSections()}catch(e){}
}
window.DF70A={homeReadout:homeReadout,liveHome:liveHome,
 bearingName:bearingName,
 verifyRecord:verifyRecord,verifySave:verifySave,
 hzReadout:hzReadout,probeRefresh:probeRefresh,
 copyReport:copyReport,css:css,
 tick:function(){homeTick()},
 setPrefs:function(p){
  if(!p)return;
  ["home","verify","sounds","beacon","snap","rackOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["homeShows","verifyChecks","probes"].forEach(
   function(k){
    if(typeof p[k]==="number"&&isFinite(p[k]))
     S[k]=clamp(Math.round(p[k]),0,1e6)});
  storePrefs();
 },
 state:function(){
  var home=liveHome();
  return {home:S.home,verify:S.verify,
   sounds:S.sounds,beacon:S.beacon,snap:S.snap,
   rackOn:S.rackOn,
   homeText:home.show?home.text:"quiet",
   homeShows:S.homeShows,
   verifyChecks:S.verifyChecks,
   lastVerifyText:S.lastVerify?S.lastVerify.text:null,
   probes:S.probes,
   lastProbeText:S.lastProbe?S.lastProbe.text:null,
   errors:S.errors};
 }};
})();
;
/* Round 70 continued: sawmill, power station, truck rack,
   snap whisper. Own helpers, publishes DF70B; final block
   wires panel, save trailer, proof. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 snap:true,rackOn:true,
 mill:null,millParts:0,millStages:{},
 millChapter:-1,stacks:[],stacksOn:-1,
 sawDisc:null,millLampMat:null,
 plant:null,plantParts:0,plantLampMat:null,
 rack:null,rackParts:0,rackStages:{},
 rackChapter:-1,
 lastSnapHTML:"",lastSoundAt:0,frame:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r70")||"null");
 if(p)["sounds","beacon","snap","rackOn"].forEach(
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
 var b=BABYLON.MeshBuilder.CreateBox("r70bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r70cy",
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

/* ===== sawmill: grows by chapter, log stacks track wood ===== */
function stacksFor(wood){
 var n=Number(wood)||0;
 return n>=40?5:n>=28?4:n>=18?3:n>=10?2:n>=4?1:0;
}
function logStack(g,x,z,ry,woodM,barkM,endM){
 var st=stageNode(g,"r70stack");
 st.position.set(x,0,z);st.rotation.y=ry;
 [[-.55,.32],[0,.32],[.55,.32],[-.28,.82],[.28,.82],
  [0,1.3]].forEach(function(p,i){
  var log=cy(st,p[0],p[1],0,.58,3.4,
   i%2?barkM:woodM,10);
  log.rotation.x=Math.PI/2;
  var cap=cy(st,p[0],p[1],1.72,.5,.06,endM,10);
  cap.rotation.x=Math.PI/2;
  var cap2=cy(st,p[0],p[1],-1.72,.5,.06,endM,10);
  cap2.rotation.x=Math.PI/2;
 });
 bx(st,-1.05,.55,1.2,.14,1.1,.14,barkM);
 bx(st,1.05,.55,1.2,.14,1.1,.14,barkM);
 bx(st,-1.05,.55,-1.2,.14,1.1,.14,barkM);
 bx(st,1.05,.55,-1.2,.14,1.1,.14,barkM);
 return st;
}
function buildMill(){
 if(S.mill||!window.scene)return;
 var g=new BABYLON.TransformNode("r70mill",scene);
 var wood=mat("r70m_wood","#7a5c3a"),
  darkWood=mat("r70m_dwood","#54402a"),
  bark=mat("r70m_bark","#4a3a28"),
  endM=mat("r70m_end","#c9b088"),
  steel=mat("r70m_steel","#454e4a"),
  iron=mat("r70m_iron","#2e3436"),
  olive=mat("r70m_olive","#596348"),
  cream=mat("r70m_cream","#ddd6c2"),
  red=mat("r70m_red","#94452e"),
  amber=mat("r70m_amber","#d58b45"),
  canvasM=mat("r70m_canvas","#8a8464"),
  slate=mat("r70m_slate","#5a625f");
 bx(g,0,.07,0,13,.14,10,
  mat("r70m_sawdust","#9a8a68"));
 /* chapter 1: saw bench, trestles, tool crate */
 bx(g,-1.5,.92,0,4.6,.16,1.1,wood);
 [[-3.5,-.4],[.5,-.4],[-3.5,.4],[.5,.4]]
  .forEach(function(p){
   bx(g,p[0],.44,p[1],.16,.88,.16,darkWood)});
 var benchLog=cy(g,-1.5,1.28,0,.56,3.6,bark,10);
 benchLog.rotation.z=Math.PI/2;
 bx(g,-1.5,1.62,0,3.4,.1,.5,endM);
 bx(g,2.6,.5,2.6,1.4,1.0,1.1,olive,.3);
 bx(g,2.6,1.06,2.6,1.5,.12,1.2,darkWood,.3);
 segment(g,[1.8,.1,-2.6],[2.6,1.5,-2.6],.07,darkWood);
 segment(g,[3.4,.1,-2.6],[2.6,1.5,-2.6],.07,darkWood);
 bx(g,2.6,1.56,-2.6,1.6,.12,.5,wood);
 cy(g,-4.4,.55,2.8,.95,1.1,red,12);
 bx(g,-4.4,1.16,2.8,.7,.12,.7,iron);
 /* log stacks: filled count tracks wood stock */
 S.stacks=[];
 [[-4.2,-3.2,.15],[-.6,-3.4,-.1],[3.2,-3.2,.2],
  [5.2,.6,Math.PI/2],[-5.4,.8,Math.PI/2]]
  .forEach(function(p){
   S.stacks.push(logStack(g,p[0],p[1],p[2],
    wood,bark,endM));
  });
 /* chapter 2: circular saw, frame and belt housing */
 var st2=stageNode(g,"r70mill_ch2");
 bx(st2,-1.5,.5,1.35,1.5,1.0,.9,iron);
 S.sawDisc=stageNode(st2,"r70sawdisc");
 S.sawDisc.position.set(-1.5,1.45,.95);
 var disc=cy(S.sawDisc,0,0,0,1.5,.07,steel,20);
 disc.rotation.x=Math.PI/2;
 for(var ti=0;ti<12;ti++){
  var ta=ti/12*Math.PI*2;
  bx(S.sawDisc,Math.cos(ta)*.78,Math.sin(ta)*.78,0,
   .16,.16,.08,steel,0,ta);
 }
 cy(S.sawDisc,0,0,0,.3,.14,red,10).rotation.x=
  Math.PI/2;
 bx(st2,-1.5,2.35,.95,1.9,.12,.5,red);
 segment(st2,[-2.3,1.0,1.35],[-2.3,2.3,.95],.07,iron);
 segment(st2,[-.7,1.0,1.35],[-.7,2.3,.95],.07,iron);
 bx(st2,.4,.42,1.5,1.1,.84,.8,olive);
 bx(st2,.4,.92,1.5,.8,.16,.6,amber);
 S.millStages[2]=st2;
 /* chapter 3: plank racks with stacked boards */
 var st3=stageNode(g,"r70mill_ch3");
 [-1,1].forEach(function(side){
  var rx=side*4.6;
  bx(st3,rx,1.15,3.6,.16,2.3,.16,darkWood);
  bx(st3,rx,1.15,5.0,.16,2.3,.16,darkWood);
  for(var lv=0;lv<4;lv++){
   bx(st3,rx,.45+lv*.55,4.3,1.5,.09,1.9,
    lv%2?wood:endM);
   bx(st3,rx,.55+lv*.55,4.3,1.3,.08,1.7,wood);
  }
 });
 bx(st3,0,.35,4.4,3.2,.7,1.0,canvasM,.12);
 S.millStages[3]=st3;
 /* chapter 4: lean-to roof over the bench */
 var st4=stageNode(g,"r70mill_ch4");
 [[-4.2,-1.8],[1.2,-1.8],[-4.2,2.0],[1.2,2.0]]
  .forEach(function(p){
   bx(st4,p[0],1.7,p[1],.18,3.4,.18,darkWood)});
 var roof=bx(st4,-1.5,3.62,.1,6.4,.14,4.8,red);
 roof.rotation.z=.07;
 for(var rb=0;rb<5;rb++)
  bx(st4,-4.1+rb*1.3,3.74-rb*.09,.1,.14,.1,4.8,iron);
 bx(st4,1.6,2.2,-1.8,.5,2.2,.5,slate);
 bx(st4,1.6,3.42,-1.8,.66,.24,.66,iron);
 S.millStages[4]=st4;
 /* chapter 5: lamp, banner, tally board */
 var st5=stageNode(g,"r70mill_ch5");
 cy(st5,4.8,1.7,-1.6,.15,3.4,iron,10);
 segment(st5,[4.8,3.3,-1.6],[4.1,3.3,-1.6],.06,iron);
 S.millLampMat=mat("r70m_lamp","#f2d49a","#000000");
 bx(st5,4.02,3.02,-1.6,.34,.46,.34,S.millLampMat);
 bx(st5,4.02,3.32,-1.6,.42,.08,.42,iron);
 bx(st5,-5.6,2.5,-2.4,.16,5.0,.16,darkWood);
 bx(st5,-5.6,4.55,-2.4,1.9,.8,.06,cream);
 bx(st5,-5.6,4.55,-2.32,.8,.5,.04,olive);
 bx(st5,3.4,1.25,4.9,2.0,1.5,.1,darkWood);
 bx(st5,3.4,1.3,4.97,1.7,1.2,.04,cream);
 bx(st5,3.0,1.55,5.0,.7,.1,.03,red);
 bx(st5,3.5,1.2,5.0,.9,.1,.03,olive);
 bx(st5,3.3,.9,5.0,.6,.1,.03,amber);
 S.millStages[5]=st5;
 g.position.set(36,0,4);
 g.rotation.y=-.35;
 finish(g);
 S.mill=g;
 refreshMill();
}
function refreshMill(forceWood,forceChapter){
 if(!S.mill)return {parts:0,stacks:0};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 var wood=forceWood!=null?forceWood:resNow("wood");
 [2,3,4,5].forEach(function(n){
  if(S.millStages[n])
   S.millStages[n].setEnabled(chapter>=n);
 });
 var stacks=stacksFor(wood);
 S.stacks.forEach(function(t,i){
  t.setEnabled(i<stacks)});
 S.millChapter=chapter;S.stacksOn=stacks;
 S.millParts=countVisible(S.mill);
 return {parts:S.millParts,stacks:stacks,
  chapter:chapter};
}
function millTick(now){
 if(S.millLampMat)
  S.millLampMat.emissiveColor=
   (isDark()&&!extrasOff()&&S.millChapter>=5)?
   new BABYLON.Color3(.95,.66,.3):
   new BABYLON.Color3(0,0,0);
 if(S.plantLampMat){
  var blink=isDark()&&!extrasOff()&&S.beacon&&
   (Math.floor(now/1600)%2===0);
  S.plantLampMat.emissiveColor=blink?
   new BABYLON.Color3(.9,.35,.25):
   new BABYLON.Color3(0,0,0);
 }
 if(reducedMotion()||extrasOff())return;
 if(S.sawDisc&&S.millChapter>=2&&isDark()===false)
  S.sawDisc.rotation.z=now*.004;
}
function millSoundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)
  return;
 var d=Math.hypot(PL.x-36,PL.z-4);
 var now=Date.now();
 if(d<16&&now-S.lastSoundAt>13000){
  S.lastSoundAt=now;
  playSample("creak",clamp(.34-d*.015,.06,.34));
 }
}

/* ===== derelict power station: north-west horizon ===== */
function buildPlant(){
 if(S.plant||!window.scene)return;
 var g=new BABYLON.TransformNode("r70plant",scene);
 var wood=mat("r70p_wood","#6e5136"),
  darkWood=mat("r70p_dwood","#4c3826"),
  steel=mat("r70p_steel","#454e4a"),
  iron=mat("r70p_iron","#2e3436"),
  olive=mat("r70p_olive","#596348"),
  cream=mat("r70p_cream","#b9b2a0"),
  red=mat("r70p_red","#7e3d2c"),
  amber=mat("r70p_amber","#c07f3e"),
  canvasM=mat("r70p_canvas","#7d775c"),
  slate=mat("r70p_slate","#5a625f"),
  dark=mat("r70p_dark","#1d2122");
 bx(g,0,.08,0,74,.16,52,
  mat("r70p_ash","#5c5850"));
 bx(g,0,.12,20,5,.1,16,slate);
 /* cooling tower: stepped rings, no spheres */
 cy(g,-16,3,-8,30,6,cream,20,26);
 cy(g,-16,8.5,-8,25.6,5,slate,20,22.4);
 cy(g,-16,13.5,-8,22,5,cream,20,20.4);
 cy(g,-16,18.5,-8,20.2,5,slate,20,20.8);
 cy(g,-16,23,-8,21,4,cream,20,23.6);
 cy(g,-16,25.4,-8,23.8,.9,iron,20);
 cy(g,-16,24.6,-8,21.5,.5,dark,20);
 for(var ri=0;ri<16;ri++){
  var ra=ri/16*Math.PI*2;
  segment(g,[-16+Math.cos(ra)*14.6,1,
   -8+Math.sin(ra)*14.6],
   [-16+Math.cos(ra)*10.2,21,-8+Math.sin(ra)*10.2],
   .3,slate);
 }
 bx(g,-16,2.2,7.2,3.2,4.4,.24,darkWood);
 bx(g,-16,4.9,7.2,4.0,.6,.26,red);
 /* turbine hall with sawtooth roof */
 bx(g,14,4.5,-6,30,9,18,cream);
 for(var sr=0;sr<4;sr++){
  var tooth=bx(g,3.5+sr*7,10.2,-6,6.4,.5,18.6,
   sr%2?slate:steel);
  tooth.rotation.z=.18;
  bx(g,6.4+sr*7,9.6,-6,.3,2.6,17,amber);
 }
 for(var wi=0;wi<7;wi++){
  bx(g,2+wi*4,5.6,3.06,2.2,3.2,.14,
   wi%3?dark:amber);
  bx(g,2+wi*4,1.8,3.06,1.8,2.2,.14,dark);
 }
 bx(g,14,2.4,3.1,3.4,4.8,.18,darkWood);
 bx(g,14,5.3,3.1,4.4,.7,.2,red);
 /* twin chimneys with bands */
 [[26,-16,34],[31,-13,27]].forEach(function(c){
  cy(g,c[0],c[2]/2,c[1],4.6,c[2],red,14,3.2);
  cy(g,c[0],c[2]-.6,c[1],3.6,1.2,cream,14);
  cy(g,c[0],c[2]*.62,c[1],4.1,1.4,cream,14);
  cy(g,c[0],1.2,c[1],5.6,2.4,slate,14);
 });
 S.plantLampMat=mat("r70p_lamp","#f2b49a","#000000");
 bx(g,26,34.6,-16,.7,.7,.7,S.plantLampMat);
 /* transformer yard: tanks, bushings, bus bars */
 for(var ti2=0;ti2<4;ti2++){
  var tx=-2+ti2*7;
  bx(g,tx,1.6,12,4.6,3.2,3.4,olive);
  for(var bi=0;bi<3;bi++){
   cy(g,tx-1.4+bi*1.4,3.9,12,.4,1.5,cream,8,.18);
   bx(g,tx-1.4+bi*1.4,4.75,12,.55,.16,.55,iron);
  }
  bx(g,tx,3.3,12,4.8,.2,3.6,iron);
 }
 segment(g,[-3.4,4.8,12],[20,4.8,12],.09,steel);
 segment(g,[-3.4,4.8,13.2],[20,4.8,13.2],.09,steel);
 /* pylons marching away */
 [[-32,14,17],[-46,22,15]].forEach(function(py){
  segment(g,[py[0]-3,0,py[1]],[py[0],py[2],py[1]],
   .32,iron);
  segment(g,[py[0]+3,0,py[1]],[py[0],py[2],py[1]],
   .32,iron);
  segment(g,[py[0]-4.6,py[2]-1.6,py[1]],
   [py[0]+4.6,py[2]-1.6,py[1]],.24,iron);
  segment(g,[py[0]-3.4,py[2]-4.2,py[1]],
   [py[0]+3.4,py[2]-4.2,py[1]],.2,iron);
  bx(g,py[0]-4.6,py[2]-2.6,py[1],.5,1.6,.5,cream);
  bx(g,py[0]+4.6,py[2]-2.6,py[1],.5,1.6,.5,cream);
 });
 segment(g,[-36.6,15.4,14],[-50.6,13.4,22],.06,iron);
 segment(g,[-27.4,15.4,14],[-41.4,13.4,22],.06,iron);
 /* fence, sign, rubble */
 for(var fp=0;fp<17;fp++)
  bx(g,-34+fp*4.2,.85,24,.18,1.7,.18,wood);
 segment(g,[-34,1.42,24],[33,1.42,24],.08,wood);
 bx(g,-24,3.2,23.6,.3,6.4,.3,darkWood);
 bx(g,-15,3.2,23.6,.3,6.4,.3,darkWood);
 bx(g,-19.5,5.5,23.6,9.6,1.8,.18,cream);
 bx(g,-19.5,5.5,23.72,6.2,1.0,.06,red);
 [[-28,6],[30,8],[8,20]].forEach(function(p,i){
  bx(g,p[0],.8,p[1],2.8,1.6,1.9,i%2?slate:canvasM,
   i*.5)});
 cy(g,24,.7,16,1.3,1.4,olive,12);
 cy(g,22.2,.7,14.6,1.3,1.4,red,12);
 g.position.set(-72,0,-146);
 g.rotation.y=.45;
 finish(g);
 S.plant=g;
 S.plantParts=g.getChildMeshes().length;
}

/* ===== truck spare wheel and roof rack ===== */
function buildRack(){
 if(S.rack||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r70rack",scene);
 g.parent=truck;
 var steel=mat("r70t_steel","#454e4a"),
  iron=mat("r70t_iron","#2e3436"),
  olive=mat("r70t_olive","#596348"),
  cream=mat("r70t_cream","#ddd6c2"),
  red=mat("r70t_red","#94452e"),
  amber=mat("r70t_amber","#d58b45"),
  rubber=mat("r70t_rubber","#232526"),
  canvasM=mat("r70t_canvas","#8a8464");
 /* chapter 3: spare wheel on the tailgate */
 var st3=stageNode(g,"r70rack_ch3");
 bx(st3,0,.95,-2.62,.5,.5,.16,iron);
 var spare=cy(st3,0,1.05,-2.82,1.06,.34,rubber,18);
 spare.rotation.x=Math.PI/2;
 var hub=cy(st3,0,1.05,-3.0,.52,.1,steel,14);
 hub.rotation.x=Math.PI/2;
 cy(st3,0,1.05,-3.06,.18,.08,amber,10)
  .rotation.x=Math.PI/2;
 for(var li=0;li<6;li++){
  var la=li/6*Math.PI*2;
  bx(st3,Math.cos(la)*.19,1.05+Math.sin(la)*.19,-3.06,
   .09,.09,.07,iron);
 }
 for(var td=0;td<10;td++){
  var ta2=td/10*Math.PI*2;
  bx(st3,Math.cos(ta2)*.55,1.05+Math.sin(ta2)*.55,
   -2.82,.2,.16,.36,rubber,0,ta2);
 }
 segment(st3,[-.55,1.5,-2.9],[.55,.62,-2.9],.07,
  canvasM);
 S.rackStages[3]=st3;
 /* chapter 5: roof rack, jerry cans, crate */
 var st5=stageNode(g,"r70rack_ch5");
 [[-.82,.55],[.82,.55],[-.82,1.75],[.82,1.75]]
  .forEach(function(p){
   bx(st5,p[0],2.02,p[1],.1,.34,.1,iron)});
 [-.82,.82].forEach(function(x){
  segment(st5,[x,2.22,.42],[x,2.22,1.88],.07,iron);
  segment(st5,[x,2.02,.42],[x,2.02,1.88],.05,steel);
 });
 for(var sl=0;sl<5;sl++)
  bx(st5,0,2.08,.55+sl*.3,1.7,.06,.16,steel);
 bx(st5,-.42,2.42,1.15,.62,.56,.9,red);
 bx(st5,-.42,2.76,1.15,.4,.12,.5,iron);
 bx(st5,.42,2.42,1.15,.62,.56,.9,olive);
 bx(st5,.42,2.76,1.15,.4,.12,.5,iron);
 bx(st5,0,2.4,.62,1.3,.5,.42,canvasM);
 bx(st5,0,2.68,.62,1.36,.08,.48,amber);
 segment(st5,[-.85,2.5,1.62],[.85,2.5,.68],.045,
  canvasM);
 segment(st5,[.85,2.5,1.62],[-.85,2.5,.68],.045,
  canvasM);
 S.rackStages[5]=st5;
 finish(g);
 S.rack=g;
 S.rackParts=g.getChildMeshes().length;
 refreshRack();
}
function refreshRack(forceChapter){
 if(!S.rack)return {parts:0,spare:false,rack:false};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 if(S.rackStages[3])
  S.rackStages[3].setEnabled(chapter>=3);
 if(S.rackStages[5])
  S.rackStages[5].setEnabled(chapter>=5);
 S.rack.setEnabled(S.rackOn);
 S.rackChapter=chapter;
 return {parts:countVisible(S.rack),
  spare:chapter>=3,rack:chapter>=5,
  chapter:chapter};
}

/* ===== snap whisper while placing ===== */
function snapReadout(x,z,ry,ok,reason){
 if(x==null||z==null)return null;
 var deg=Math.round(((Number(ry)||0)*180/Math.PI%360
  +360)%360);
 return {ok:!!ok,deg:deg,
  text:"grid "+Math.round(x)+", "+Math.round(z)+
   " · facing "+deg+"° · "+
   (ok?"legal spot":(reason||"blocked"))};
}
function snapEl(){
 var el=document.getElementById("r70snap");
 if(!el){
  el=document.createElement("div");
  el.id="r70snap";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "bottom:calc(392px + max(env(safe-area-inset-bottom,0px),"+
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
function snapTick(){
 var el=snapEl();
 var placing=null,ghost=null;
 try{placing=typeof ad!=="undefined"?ad:null}
 catch(e){}
 ghost=placing;
 var on=S.snap&&ghost&&ghost.type&&
  window.G&&G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var ok=true,reason="";
 if(Math.hypot(ghost.x-4,ghost.z+3)>36){
  ok=false;reason="too far from core (36m)";
 }else{
  try{
   var defs=typeof BUILD!=="undefined"?BUILD:[];
   var def=null;
   defs.forEach(function(d){
    if(d&&(d.id===ghost.type||d.type===ghost.type))
     def=d});
   if(def&&def.cost){
    Object.keys(def.cost).forEach(function(k){
     if(resNow(k)<def.cost[k]){
      ok=false;reason="cannot afford "+k;
     }});
   }
  }catch(e){}
 }
 var r=snapReadout(ghost.x,ghost.z,ghost.ry,ok,reason);
 if(!r){el.style.opacity="0";return}
 var html="<b style='color:"+
  (r.ok?"#a7bcae":"#bc5146")+"'>"+
  esc(r.text.split(" · ")[0])+"</b> &middot; "+
  esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastSnapHTML){
  el.innerHTML=html;S.lastSnapHTML=html;
 }
 el.style.opacity=".94";
}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{
  millTick(now||performance.now());
  if(S.frame%3===0)snapTick();
 }catch(e){S.errors++}
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF69&&
      DF69.state().ready))
  return;
 S.ready=true;
 buildMill();buildPlant();buildRack();
 requestAnimationFrame(animate);
 setInterval(function(){
  try{
   if(!S.mill)buildMill();
   if(!S.plant)buildPlant();
   if(!S.rack)buildRack();
   refreshMill();refreshRack();
   millSoundTick();
  }catch(e){S.errors++}
 },700);
}
window.DF70B={
 refreshMill:refreshMill,stacksFor:stacksFor,
 refreshRack:refreshRack,
 snapReadout:snapReadout,
 setPrefs:function(p){
  if(!p)return;
  ["sounds","beacon","snap","rackOn"].forEach(
   function(k){
    if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshRack();
 },
 state:function(){
  return {ready:S.ready,
   mill:!!S.mill,millParts:S.millParts,
   millChapter:S.millChapter,stacksOn:S.stacksOn,
   plant:!!S.plant,plantParts:S.plantParts,
   rack:!!S.rack,rackParts:S.rackParts,
   rackChapter:S.rackChapter,errors:S.errors};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 70 wiring: panel section, R70 save trailer, proof. */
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
 try{return window.DF70A?DF70A.state():{}}catch(e){
  return {}}
}
function bState(){
 try{return window.DF70B?DF70B.state():{}}catch(e){
  return {}}
}

/* ===== save chain audit including R70 ===== */
var EXPECTED=["~R40~","~R42~","~R45~","~R48~",
 "~R50~","~R51~","~R52~","~R53~","~R54~","~R55~",
 "~R56~","~R57~","~R58~","~R59~","~R60~","~R61~",
 "~R62~","~R63~","~R64~","~R65~","~R66~","~R67~",
 "~R68~","~R69~","~R70~"];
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
 var tail=code.split("~R70~");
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
 return "<div id='"+idPrefix+"70' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>HOMEWARD WHISPER · SAWMILL "+
  "· POWER STATION · ROUND 70</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Homeward whisper "+(a.home?"ON":"OFF")+
  " · "+esc(a.homeText||"quiet")+"<br>"+
  "Autosave read-back verify · "+
  esc(a.lastVerifyText||"not checked yet")+
  " ("+(a.verifyChecks||0)+" checks)<br>"+
  "Refresh probe · "+
  esc(a.lastProbeText||"not probed yet")+
  " ("+(a.probes||0)+" probes)<br>"+
  "Keeper's sawmill chapter "+
  Math.max(1,b.millChapter||1)+"/7 · "+
  Math.max(0,b.stacksOn||0)+
  "/5 log stacks filled (wood)<br>"+
  "Derelict power station north-west horizon · "+
  (b.plantParts||0)+" parts, beacon "+
  (a.beacon?"on":"off")+"<br>"+
  "Truck spare and rack · "+(b.rackParts||0)+
  " parts, spare at chapter 3, roof rack "+
  "at 5, now chapter "+
  Math.max(1,b.rackChapter||1)+"<br>"+
  "Snap whisper "+(a.snap?"ON":"OFF")+
  " while placing<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r70='home'>Homeward "+
  (a.home?"off":"on")+"</button>"+
  "<button data-r70='verifySave'>Verify autosave</button>"+
  "<button data-r70='probe'>Probe refresh rate</button>"+
  "<button data-r70='sounds'>Sawmill creaks "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r70='beacon'>Plant beacon "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r70='snap'>Snap "+
  (a.snap?"off":"on")+"</button>"+
  "<button data-r70='rackOn'>Spare and rack "+
  (a.rackOn?"off":"on")+"</button>"+
  "<button data-r70='copyreport'>Copy round 70 report</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r70]").forEach(
  function(btn){
   var act=btn.getAttribute("data-r70");
   btn.onclick=function(){
    playSample("ui-click1",.35);
    var a=aState();
    if(act==="verifySave"){
     if(window.DF70A)DF70A.verifySave();
     return;
    }
    if(act==="probe"){
     if(window.DF70A)DF70A.probeRefresh();
     return;
    }
    if(act==="copyreport"){
     if(window.DF70A)DF70A.copyReport();
     return;
    }
    var next={};
    next[act]=!a[act];
    if(window.DF70A)DF70A.setPrefs(next);
    if(window.DF70B)DF70B.setPrefs(next);
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"70"))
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
   var old=c.querySelector("#"+pair[1]+"70");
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

/* ===== R70 save trailer ===== */
function trailerData(){
 var a=aState();
 return {v:1,home:!!a.home,verify:!!a.verify,
  sounds:!!a.sounds,beacon:!!a.beacon,
  snap:!!a.snap,rackOn:!!a.rackOn,
  homeShows:a.homeShows||0,
  verifyChecks:a.verifyChecks||0,
  probes:a.probes||0};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF70A)DF70A.setPrefs(data);
 if(window.DF70B)DF70B.setPrefs(data);
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF69&&DF69.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R70~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R70~");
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
     "Round 70 trailer was corrupt and was skipped.",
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
 if(!(window.scene&&window.G&&G.ready&&window.DF69&&
      DF69.state().ready&&window.DF70A&&window.DF70B&&
      DF70B.state().ready))
  return;
 S.ready=true;
 if(window.DF70A)DF70A.css();
 watchPanels();
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF70A)DF70A.tick();
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest70/.test(location.search+location.hash))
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
 step("homeward-whisper",function(){
  var day=DF70A.homeReadout(120,45,"day",false);
  var near=DF70A.homeReadout(12,45,"night",false);
  var dusk=DF70A.homeReadout(84,45,"dusk",false);
  var blood=DF70A.homeReadout(84,270,"night",true);
  return !day.show&&!near.show&&dusk.show&&
   dusk.dir==="NE"&&dusk.urgency==="calm"&&
   blood.dir==="W"&&blood.urgency==="critical"?
   dusk.text+" | "+blood.text+
   "; quiet by day and near home":false;
 });
 step("sawmill-growth",function(){
  var f1=DF70B.refreshMill(0,1);
  var f3=DF70B.refreshMill(20,3);
  var f6=DF70B.refreshMill(50,6);
  DF70B.refreshMill();
  return f1.stacks===0&&f3.stacks===3&&f6.stacks===5&&
   f6.parts>f3.parts&&f3.parts>f1.parts?
   "stacks 0, 3, 5 with wood; saw, racks, roof, "+
   "lamp by chapter; parts "+f1.parts+" to "+
   f3.parts+" to "+f6.parts:false;
 });
 step("power-station",function(){
  var b=DF70B.state();
  return b.plant&&b.plantParts>=110?
   b.plantParts+" parts north-west horizon, stepped "+
   "cooling tower, turbine hall, chimneys, pylons":
   false;
 });
 step("autosave-verify",function(){
  var code="x".repeat(240)+"~R40~a~R70~b";
  var rec={v:2,savedAt:1000000,day:3,phase:"dusk",
   chapter:2,kills:9,code:code};
  rec.sum=checksum(rec.code+"|"+rec.savedAt+"|"+rec.day);
  var good=DF70A.verifyRecord(
   JSON.stringify(rec),1000000+120000);
  rec.sum="bogus";
  var bad=DF70A.verifyRecord(
   JSON.stringify(rec),1000000+120000);
  var none=DF70A.verifyRecord(null,0);
  return good.ok&&good.markers===2&&!bad.ok&&
   !none.ok?
   good.text+"; tampered and empty records refused":
   false;
 });
 step("refresh-probe",function(){
  var d60=[],d120=[],i;
  for(i=0;i<60;i++){d60.push(16.7);d120.push(8.3)}
  d60.push(33.4);
  var a=DF70A.hzReadout(d60);
  var b=DF70A.hzReadout(d120);
  var c=DF70A.hzReadout([16,17]);
  return a.ok&&a.hz>=58&&a.hz<=62&&b.hz>=115&&
   b.hz<=125&&!c.ok?
   a.text+" | "+b.text:false;
 });
 step("truck-rack",function(){
  var t1=DF70B.refreshRack(1);
  var t3=DF70B.refreshRack(3);
  var t5=DF70B.refreshRack(5);
  DF70B.refreshRack();
  var b=DF70B.state();
  return b.rack&&b.rackParts>=40&&
   !t1.spare&&t3.spare&&!t3.rack&&t5.rack&&
   t5.parts>t3.parts&&t3.parts>t1.parts?
   b.rackParts+" parts on the truck; spare at "+
   "chapter 3, roof rack and cans at 5":false;
 });
 step("snap-whisper",function(){
  var okR=DF70B.snapReadout(10.4,-6.6,Math.PI/2,
   true,"");
  var far=DF70B.snapReadout(50,0,0,false,
   "too far from core (36m)");
  var none=DF70B.snapReadout(null,null,0,true,"");
  return okR.ok&&okR.deg===90&&!far.ok&&
   far.text.indexOf("too far")>=0&&none===null?
   okR.text+" | "+far.text:false;
 });
 step("export-chain-r70",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R70 chain, "+code.length+
   " chars, audit pass, import ok":false;
 });
 var el=document.createElement("pre");el.id="r70proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 70 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 70\n"+
  JSON.stringify(DF70.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF70={
 auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){
  var a=aState(),b=bState();
  return {ready:S.ready,
   home:a.home,homeText:a.homeText,
   homeShows:a.homeShows,
   verifyChecks:a.verifyChecks,
   lastVerifyText:a.lastVerifyText,
   probes:a.probes,lastProbeText:a.lastProbeText,
   mill:b.mill,millParts:b.millParts,
   millChapter:b.millChapter,stacksOn:b.stacksOn,
   plant:b.plant,plantParts:b.plantParts,
   rack:b.rack,rackParts:b.rackParts,
   rackChapter:b.rackChapter,
   saveWrapped:S.saveWrapped,
   errors:S.errors+(a.errors||0)+(b.errors||0),
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 71: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start/HUD: the pack whisper. Only in scavenging light
     (day or dusk) and only when a vital supply runs low,
     one slim plate names the scarcest supply and the next
     move. A new keeper learns what to hunt first; the HUD
     stays clean while the pack is healthy and after dark.
   - Save: pinned backup. One button pins the current run
     code into a separate slot that autosave never touches;
     restoring takes a deliberate second press. Checksummed
     both ways, corrupt pins refused in plain words.
   - Laptop: texture budget probe. Counts live scene
     textures, estimates GPU memory with mipmaps, names the
     largest texture and gives a plain laptop verdict.
     Nothing retunes.
   - Upgrades visible: a keeper's cannery west of the base
     grows steam kettle, can racks, roof and lamp by
     chapter; its can shelves fill and empty with food.
   - World: a derelict granary on the south-east horizon,
     twin silos, elevator headhouse, conveyor gallery and
     annex; its beacon blinks after dusk.
   - Vehicle: mudflaps, tow hitch and rear step at chapter
     2; aux fuel tank and skid plate at chapter 4.
   - Building: a material whisper while placing, naming
     each cost against stock on hand, only while the ghost
     is up.
   - Atmosphere: recorded tin clinks near the cannery
     only. No synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,errors:0,
 pack:true,pin:true,sounds:true,
 beacon:true,material:true,kitOn:true,
 packShows:0,pins:0,restores:0,texChecks:0,
 lastPin:null,lastTex:null,restoreArmUntil:0,
 wasPack:false,lastPackHTML:""};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r71")||"null");
 if(p){
  ["pack","pin","sounds","beacon","material","kitOn"]
   .forEach(function(k){
    if(p[k]===false)S[k]=false});
  ["packShows","pins","restores","texChecks"].forEach(
   function(k){
    if(typeof p[k]==="number")S[k]=p[k]});
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r71",
  JSON.stringify({pack:S.pack,pin:S.pin,
   sounds:S.sounds,beacon:S.beacon,
   material:S.material,kitOn:S.kitOn,
   packShows:S.packShows,pins:S.pins,
   restores:S.restores,texChecks:S.texChecks}))}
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
function resNow(k){
 var r=window.G&&G.res?G.res:null;
 if(!r){try{r=typeof RS!=="undefined"?RS:null}
  catch(e){}}
 return r?Math.max(0,Number(r[k])||0):0;
}

/* ===== pack whisper: low vital supply, scavenging light ===== */
var PACK_LINES=[
 {key:"ammo",label:"Ammo",floor:12,
  move:"check the depot shelves"},
 {key:"meds",label:"Meds",floor:2,
  move:"search bathrooms and clinics"},
 {key:"food",label:"Food",floor:6,
  move:"raid kitchens before dusk"},
 {key:"water",label:"Water",floor:6,
  move:"fill up at a pump or cistern"}];
function packReadout(stock,phase){
 if(phase!=="day"&&phase!=="dusk")
  return {show:false,text:""};
 var worst=null;
 PACK_LINES.forEach(function(line){
  var have=Math.max(0,Number(stock&&stock[line.key])||0);
  if(have>=line.floor)return;
  var ratio=have/line.floor;
  if(!worst||ratio<worst.ratio)
   worst={key:line.key,label:line.label,have:have,
    floor:line.floor,ratio:ratio,move:line.move};
 });
 if(!worst)return {show:false,text:""};
 var urgency=worst.ratio<.35?"critical":"warn";
 return {show:true,urgency:urgency,key:worst.key,
  have:worst.have,floor:worst.floor,
  text:"Pack · "+worst.label+" "+worst.have+
   " left · "+worst.move};
}
function livePack(){
 if(!window.G)return packReadout(null,"");
 return packReadout({ammo:resNow("ammo"),
  meds:resNow("meds"),food:resNow("food"),
  water:resNow("water")},G.phase);
}
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r71pack{position:fixed;left:50%;top:326px;"+
 "transform:translateX(-50%);z-index:6;"+
 "pointer-events:none;opacity:0;"+
 "transition:opacity .5s;white-space:nowrap;"+
 "background:rgba(20,22,20,.84);"+
 "border:1px solid rgba(232,120,50,.55);"+
 "border-radius:2px;padding:7px 16px;color:#e2dfd3;"+
 "font:600 13px 'Barlow Condensed',sans-serif;"+
 "letter-spacing:.13em;text-transform:uppercase}"+
 "#r71pack b{color:#e87832}"+
 "#r71pack.critical{border-color:rgba(188,81,70,.8)}"+
 "#r71pack.critical b{color:#bc5146}"+
 "@media (max-width:760px){#r71pack{top:312px;"+
 "white-space:normal;text-align:center;max-width:92vw}}";
 document.head.appendChild(st);
}
function packEl(){
 var el=document.getElementById("r71pack");
 if(!el){
  el=document.createElement("div");
  el.id="r71pack";
  el.setAttribute("role","status");
  el.setAttribute("aria-live","polite");
  document.body.appendChild(el);
 }
 return el;
}
function packTick(){
 var playing=!!(window.G&&G.playing);
 var r=livePack();
 var on=S.pack&&playing&&r.show&&
  !G.sheetOpen&&!G.modalOpen;
 if(on&&!S.wasPack){S.packShows++;storePrefs()}
 S.wasPack=!!on;
 var el=packEl();
 if(!on){el.style.opacity="0";return}
 el.className=r.urgency==="critical"?"critical":"";
 var parts=r.text.split(" · ");
 var html="<b>"+esc(parts[0])+" "+esc(parts[1])+
  "</b> &middot; "+esc(parts.slice(2).join(" · "));
 if(html!==S.lastPackHTML){
  el.innerHTML=html;S.lastPackHTML=html;
 }
 el.style.opacity=".94";
}

/* ===== save: pinned backup autosave never touches ===== */
var PIN_KEY="deadfrequency.save.pin71";
function pinRecord(code,day,phase,chapter,now){
 var rec={v:1,code:String(code||""),
  savedAt:now||Date.now(),day:day||1,
  phase:phase||"day",chapter:chapter||1};
 rec.sum=checksum(rec.code+"|"+rec.savedAt+"|"+rec.day);
 return rec;
}
function verifyPin(raw,now){
 if(!raw)return {ok:false,verdict:"no pin stored yet",
  text:"pinned backup · nothing pinned yet"};
 var rec=null;
 try{rec=JSON.parse(raw)}catch(e){}
 if(!rec||typeof rec.code!=="string")
  return {ok:false,verdict:"unreadable pin",
   text:"pinned backup · stored pin is unreadable"};
 var sumOk=checksum(rec.code+"|"+rec.savedAt+"|"+
  rec.day)===rec.sum;
 var markers=(rec.code.match(/~R\d+~/g)||[]).length;
 var ageS=rec.savedAt?
  Math.max(0,Math.round(((now||Date.now())-
   rec.savedAt)/1000)):null;
 var age=ageS==null?"unknown age":
  ageS<90?ageS+"s old":
  ageS<5400?Math.round(ageS/60)+"m old":
  ageS<172800?Math.round(ageS/3600)+"h old":
  Math.round(ageS/86400)+"d old";
 var ok=sumOk&&rec.code.length>=200;
 return {ok:ok,sumOk:sumOk,markers:markers,
  day:rec.day||1,phase:rec.phase||"day",
  chapter:rec.chapter||1,ageText:age,
  length:rec.code.length,code:rec.code,
  verdict:ok?"checksum valid":"checksum mismatch",
  text:"pinned backup · day "+(rec.day||1)+" "+
   (rec.phase||"day")+", chapter "+(rec.chapter||1)+
   ", "+age+", "+markers+" trailers, "+
   (sumOk?"checksum valid":"CHECKSUM MISMATCH")};
}
function pinStatus(){
 var raw=null;
 try{raw=localStorage.getItem(PIN_KEY)}catch(e){}
 var r=verifyPin(raw,Date.now());
 S.lastPin=r;
 return r;
}
function pinBackup(){
 if(!S.pin||!(window.DF&&DF.exportSave))return null;
 var code=DF.exportSave();
 var rec=pinRecord(code,window.G?G.day:1,
  window.G?G.phase:"day",
  window.G&&G.quests?G.quests.chapter:1,
  Date.now());
 try{localStorage.setItem(PIN_KEY,JSON.stringify(rec))}
 catch(e){
  toast("<b>Pin failed.</b> Storage refused the "+
   "pinned backup.",5600);
  return null;
 }
 S.pins++;storePrefs();
 var r=pinStatus();
 toast("<b>Run pinned.</b> "+esc(r.text)+
  ". Autosave will not touch it.",7200);
 playSample("ui-click1",.3);
 refreshSections();
 return r;
}
function restorePinned(){
 var r=pinStatus();
 if(!r.ok){
  toast("<b>Nothing to restore.</b> "+
   esc(r.text)+".",5600);
  return false;
 }
 var now=Date.now();
 if(now>S.restoreArmUntil){
  S.restoreArmUntil=now+8000;
  toast("<b>Restore pinned run?</b> "+esc(r.text)+
   ". Press restore again within 8 seconds; "+
   "the current run is replaced.",8000);
  playSample("ui-switch7",.3);
  return false;
 }
 S.restoreArmUntil=0;
 var ok=window.DF&&DF.importSave(r.code)!==false;
 if(ok){
  S.restores++;storePrefs();
  toast("<b>Pinned run restored.</b> Day "+r.day+
   " "+esc(r.phase)+", chapter "+r.chapter+".",7200);
  playSample("ui-click1",.35);
  refreshSections();
 }
 return ok;
}

/* ===== laptop: texture budget probe ===== */
function textureReadout(sizes){
 var clean=(sizes||[]).filter(function(s){
  return s&&isFinite(s.w)&&isFinite(s.h)&&
   s.w>0&&s.h>0});
 if(!clean.length)
  return {ok:false,count:0,mb:0,
   text:"texture budget · no textures sampled"};
 var bytes=0,largest=0,lw=0,lh=0;
 clean.forEach(function(s){
  var b=s.w*s.h*4*1.33;
  bytes+=b;
  if(b>largest){largest=b;lw=s.w;lh=s.h}
 });
 var mb=Math.round(bytes/1048576*10)/10;
 var verdict=mb<128?
  "light for any laptop GPU":
  mb<256?"comfortable on integrated graphics":
  mb<512?"heavy; balanced preset advised":
  "very heavy; lower quality advised";
 return {ok:true,count:clean.length,mb:mb,
  largestW:lw,largestH:lh,verdict:verdict,
  text:"texture budget · "+clean.length+
   " textures, about "+mb+" MB with mipmaps, "+
   "largest "+lw+"x"+lh+" · "+verdict};
}
function probeTextures(){
 var sizes=[];
 try{
  if(window.scene&&scene.textures)
   scene.textures.forEach(function(t){
    try{
     var s=t.getSize&&t.getSize();
     if(s)sizes.push({w:s.width,h:s.height});
    }catch(e){}
   });
 }catch(e){}
 var r=textureReadout(sizes);
 S.lastTex=r;S.texChecks++;storePrefs();
 toast("<b>Texture budget.</b> "+esc(r.text)+".",7600);
 playSample("ui-click1",.3);
 refreshSections();
 return r;
}
function copyReport(){
 var pack=livePack();
 var pin=pinStatus();
 var text="Dead Frequency round 71 report\n"+
  "Pack whisper: "+
  (pack.show?pack.text:"quiet")+
  "; shown "+S.packShows+" time(s)\n"+
  "Pinned backup: "+pin.text+
  "; pins "+S.pins+", restores "+S.restores+"\n"+
  "Texture budget: "+
  (S.lastTex?S.lastTex.text:"not probed yet")+
  "; checks "+S.texChecks+"\n"+
  "Quality "+(window.G?G.quality:"?");
 return copyText(text).then(function(ok){
  if(ok){
   toast("<b>Round 71 report copied.</b>",3800);
   playSample("ui-click1",.3);
  }
  return ok;
 });
}
function refreshSections(){
 try{if(window.DF71&&DF71.refreshSections)
  DF71.refreshSections()}catch(e){}
}
window.DF71A={packReadout:packReadout,livePack:livePack,
 pinRecord:pinRecord,verifyPin:verifyPin,
 pinStatus:pinStatus,pinBackup:pinBackup,
 restorePinned:restorePinned,
 textureReadout:textureReadout,
 probeTextures:probeTextures,
 copyReport:copyReport,css:css,
 tick:function(){packTick()},
 setPrefs:function(p){
  if(!p)return;
  ["pack","pin","sounds","beacon","material","kitOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["packShows","pins","restores","texChecks"].forEach(
   function(k){
    if(typeof p[k]==="number"&&isFinite(p[k]))
     S[k]=clamp(Math.round(p[k]),0,1e6)});
  storePrefs();
 },
 state:function(){
  var pack=livePack();
  var pin=null;
  try{pin=pinStatus()}catch(e){}
  return {pack:S.pack,pin:S.pin,
   sounds:S.sounds,beacon:S.beacon,
   material:S.material,kitOn:S.kitOn,
   packText:pack.show?pack.text:"quiet",
   packShows:S.packShows,
   pins:S.pins,restores:S.restores,
   pinText:pin?pin.text:null,
   texChecks:S.texChecks,
   lastTexText:S.lastTex?S.lastTex.text:null,
   errors:S.errors};
 }};
})();
;
/* Round 71 continued: cannery, granary, truck kit,
   material whisper. Own helpers, publishes DF71B; final
   block wires panel, save trailer and proof. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 material:true,kitOn:true,
 cannery:null,canneryParts:0,canneryStages:{},
 canneryChapter:-1,racks:[],racksOn:-1,
 kettleLid:null,canneryLampMat:null,
 granary:null,granaryParts:0,granaryLampMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 lastMatHTML:"",lastSoundAt:0,frame:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r71")||"null");
 if(p)["sounds","beacon","material","kitOn"].forEach(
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
 var b=BABYLON.MeshBuilder.CreateBox("r71bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r71cy",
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

/* ===== cannery: grows by chapter, racks track food ===== */
function racksFor(food){
 var n=Number(food)||0;
 return n>=30?4:n>=20?3:n>=12?2:n>=5?1:0;
}
function canRack(g,x,z,ry,steelM,tinM,redM,oliveM){
 var st=stageNode(g,"r71rack");
 st.position.set(x,0,z);st.rotation.y=ry;
 [[-.85,-.3],[.85,-.3],[-.85,.3],[.85,.3]]
  .forEach(function(p){
   bx(st,p[0],1.05,p[1],.1,2.1,.1,steelM)});
 for(var lv=0;lv<4;lv++){
  var y=.32+lv*.52;
  bx(st,0,y,0,1.9,.07,.78,steelM);
  for(var ci=0;ci<6;ci++){
   var can=cy(st,-.72+ci*.29,y+.17,-.16,.22,.27,
    ci%3===0?redM:ci%3===1?tinM:oliveM,10);
   cy(st,-.72+ci*.29,y+.32,-.16,.18,.04,tinM,10);
   cy(st,-.72+ci*.29,y+.17,.18,.22,.27,
    ci%2?tinM:redM,10);
  }
 }
 bx(st,0,2.18,0,1.95,.09,.84,steelM);
 return st;
}
function buildCannery(){
 if(S.cannery||!window.scene)return;
 var g=new BABYLON.TransformNode("r71cannery",scene);
 var wood=mat("r71c_wood","#7a5c3a"),
  darkWood=mat("r71c_dwood","#54402a"),
  steel=mat("r71c_steel","#454e4a"),
  iron=mat("r71c_iron","#2e3436"),
  tin=mat("r71c_tin","#b9bcb4"),
  olive=mat("r71c_olive","#596348"),
  cream=mat("r71c_cream","#ddd6c2"),
  red=mat("r71c_red","#94452e"),
  amber=mat("r71c_amber","#d58b45"),
  canvasM=mat("r71c_canvas","#8a8464"),
  slate=mat("r71c_slate","#5a625f"),
  copper=mat("r71c_copper","#9a6a44");
 bx(g,0,.07,0,13,.14,10,
  mat("r71c_gravel","#6e6a5e"));
 /* chapter 1: packing tables, crates, water butt */
 [-2.6,1.2].forEach(function(tx){
  bx(g,tx,.92,-1.4,3.2,.14,1.2,wood);
  [[-1.4,-.45],[1.4,-.45],[-1.4,.45],[1.4,.45]]
   .forEach(function(p){
    bx(g,tx+p[0],.44,-1.4+p[1],.15,.88,.15,darkWood)});
  for(var ci=0;ci<5;ci++)
   cy(g,tx-1.1+ci*.55,1.13,-1.55,.24,.3,
    ci%2?tin:red,10);
  bx(g,tx+.9,1.08,-1.05,.8,.18,.55,cream,.2);
 });
 [[-4.6,2.4,.2],[-3.2,2.7,-.15],[4.4,2.2,.4]]
  .forEach(function(p){
   bx(g,p[0],.5,p[1],1.3,1.0,1.05,olive,p[2]);
   bx(g,p[0],1.06,p[1],1.4,.12,1.15,darkWood,p[2]);
  });
 cy(g,4.8,.75,-2.6,1.15,1.5,slate,14);
 cy(g,4.8,1.54,-2.6,1.0,.08,steel,14);
 segment(g,[4.8,1.5,-2.6],[3.6,2.1,-2.6],.07,steel);
 /* can racks: filled count tracks food stock */
 S.racks=[];
 [[-4.8,-3.4,0],[-1.6,-3.4,0],[1.6,-3.4,0],
  [4.8,-3.4,0]].forEach(function(p){
   S.racks.push(canRack(g,p[0],p[1],p[2],
    steel,tin,red,olive));
  });
 /* chapter 2: steam kettle, firebox, flue */
 var st2=stageNode(g,"r71cannery_ch2");
 bx(st2,-.7,.45,2.2,2.2,.9,1.7,iron);
 bx(st2,-.7,.5,3.08,1.2,.55,.1,amber);
 cy(st2,-.7,1.55,2.2,1.7,1.3,copper,16,1.45);
 S.kettleLid=stageNode(st2,"r71kettlelid");
 S.kettleLid.position.set(-.7,2.28,2.2);
 cy(S.kettleLid,0,0,0,1.5,.16,tin,16,1.1);
 bx(S.kettleLid,0,.16,0,.5,.1,.14,iron);
 cy(st2,.55,2.5,1.7,.3,2.6,steel,10);
 cy(st2,.55,3.86,1.7,.44,.18,iron,10);
 segment(st2,[-.1,2.0,2.0],[.55,2.6,1.7],.09,steel);
 bx(st2,1.6,.5,2.6,1.1,1.0,.9,olive);
 bx(st2,1.6,1.06,2.6,.9,.12,.7,amber);
 S.canneryStages[2]=st2;
 /* chapter 3: labelling bench, jar shelves, scale */
 var st3=stageNode(g,"r71cannery_ch3");
 bx(st3,3.6,.92,.4,2.6,.14,1.1,wood);
 [[-1.1,-.4],[1.1,-.4],[-1.1,.4],[1.1,.4]]
  .forEach(function(p){
   bx(st3,3.6+p[0],.44,.4+p[1],.15,.88,.15,darkWood)});
 for(var ji=0;ji<6;ji++){
  cy(st3,2.7+ji*.36,1.16,.2,.24,.34,cream,10);
  cy(st3,2.7+ji*.36,1.37,.2,.2,.07,red,10);
 }
 cy(st3,4.5,1.25,.75,.09,.55,iron,8);
 bx(st3,4.5,1.56,.75,1.0,.07,.3,steel);
 cy(st3,4.1,1.42,.75,.34,.08,tin,12);
 cy(st3,4.9,1.42,.75,.34,.08,tin,12);
 bx(st3,-4.4,1.1,.6,.14,2.2,.14,darkWood);
 bx(st3,-4.4,1.1,2.0,.14,2.2,.14,darkWood);
 for(var sh=0;sh<3;sh++){
  bx(st3,-4.4,.55+sh*.65,1.3,.7,.08,1.7,wood);
  for(var ki=0;ki<4;ki++)
   cy(st3,-4.4,.78+sh*.65,.75+ki*.38,.24,.36,
    ki%2?olive:amber,10);
 }
 S.canneryStages[3]=st3;
 /* chapter 4: lean-to roof and awning */
 var st4=stageNode(g,"r71cannery_ch4");
 [[-5.2,-2.2],[5.2,-2.2],[-5.2,3.4],[5.2,3.4]]
  .forEach(function(p){
   bx(st4,p[0],1.9,p[1],.18,3.8,.18,darkWood)});
 var roof=bx(st4,0,4.02,.6,11.6,.14,6.8,slate);
 roof.rotation.z=.05;
 for(var rb=0;rb<7;rb++)
  bx(st4,-5.1+rb*1.7,4.14-rb*.085,.6,.14,.1,6.8,iron);
 var awn=bx(st4,0,3.1,4.6,8.4,.09,2.2,canvasM);
 awn.rotation.x=.32;
 segment(st4,[-4.0,.1,5.4],[-4.0,2.75,5.3],.07,darkWood);
 segment(st4,[4.0,.1,5.4],[4.0,2.75,5.3],.07,darkWood);
 S.canneryStages[4]=st4;
 /* chapter 5: lamp, banner, tally board */
 var st5=stageNode(g,"r71cannery_ch5");
 cy(st5,5.8,1.7,3.8,.15,3.4,iron,10);
 segment(st5,[5.8,3.3,3.8],[5.1,3.3,3.8],.06,iron);
 S.canneryLampMat=mat("r71c_lamp","#f2d49a","#000000");
 bx(st5,5.02,3.02,3.8,.34,.46,.34,S.canneryLampMat);
 bx(st5,5.02,3.32,3.8,.42,.08,.42,iron);
 bx(st5,-5.9,2.5,3.6,.16,5.0,.16,darkWood);
 bx(st5,-5.9,4.55,3.6,2.0,.85,.06,cream);
 bx(st5,-5.9,4.55,3.68,.85,.52,.04,red);
 bx(st5,-5.9,4.55,3.72,.4,.28,.03,cream);
 bx(st5,2.2,1.25,4.9,2.0,1.5,.1,darkWood);
 bx(st5,2.2,1.3,4.97,1.7,1.2,.04,cream);
 bx(st5,1.85,1.55,5.0,.7,.1,.03,red);
 bx(st5,2.3,1.2,5.0,.9,.1,.03,olive);
 bx(st5,2.1,.9,5.0,.6,.1,.03,amber);
 S.canneryStages[5]=st5;
 g.position.set(-30,0,17);
 g.rotation.y=.5;
 finish(g);
 S.cannery=g;
 refreshCannery();
}
function refreshCannery(forceFood,forceChapter){
 if(!S.cannery)return {parts:0,racks:0};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 var food=forceFood!=null?forceFood:resNow("food");
 [2,3,4,5].forEach(function(n){
  if(S.canneryStages[n])
   S.canneryStages[n].setEnabled(chapter>=n);
 });
 var racks=racksFor(food);
 S.racks.forEach(function(t,i){
  t.setEnabled(i<racks)});
 S.canneryChapter=chapter;S.racksOn=racks;
 S.canneryParts=countVisible(S.cannery);
 return {parts:S.canneryParts,racks:racks,
  chapter:chapter};
}
function canneryTick(now){
 if(S.canneryLampMat)
  S.canneryLampMat.emissiveColor=
   (isDark()&&!extrasOff()&&S.canneryChapter>=5)?
   new BABYLON.Color3(.95,.66,.3):
   new BABYLON.Color3(0,0,0);
 if(S.granaryLampMat){
  var blink=isDark()&&!extrasOff()&&S.beacon&&
   (Math.floor(now/1700)%2===0);
  S.granaryLampMat.emissiveColor=blink?
   new BABYLON.Color3(.9,.35,.25):
   new BABYLON.Color3(0,0,0);
 }
 if(reducedMotion()||extrasOff())return;
 if(S.kettleLid&&S.canneryChapter>=2&&!isDark())
  S.kettleLid.position.y=
   2.28+Math.max(0,Math.sin(now*.006))*.045;
}
function cannerySoundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)
  return;
 var d=Math.hypot(PL.x+30,PL.z-17);
 var now=Date.now();
 if(d<16&&now-S.lastSoundAt>12000){
  S.lastSoundAt=now;
  playSample("clink2",clamp(.34-d*.015,.06,.34));
 }
}

/* ===== derelict granary: south-east horizon ===== */
function buildGranary(){
 if(S.granary||!window.scene)return;
 var g=new BABYLON.TransformNode("r71granary",scene);
 var wood=mat("r71g_wood","#6e5136"),
  darkWood=mat("r71g_dwood","#4c3826"),
  steel=mat("r71g_steel","#454e4a"),
  iron=mat("r71g_iron","#2e3436"),
  olive=mat("r71g_olive","#596348"),
  cream=mat("r71g_cream","#b9b2a0"),
  red=mat("r71g_red","#7e3d2c"),
  amber=mat("r71g_amber","#c07f3e"),
  canvasM=mat("r71g_canvas","#7d775c"),
  slate=mat("r71g_slate","#5a625f"),
  dark=mat("r71g_dark","#1d2122");
 bx(g,0,.08,0,76,.16,54,
  mat("r71g_dust","#7d7460"));
 bx(g,-6,.12,22,5,.1,18,slate);
 /* twin silos with ribs, caps and ladders */
 [[-18,-6,30],[-4,-8,34]].forEach(function(si){
  cy(g,si[0],si[2]/2,si[1],11,si[2],cream,18);
  cy(g,si[0],si[2]+1.1,si[1],11.4,2.2,slate,18,3.2);
  cy(g,si[0],si[2]+2.45,si[1],2.6,.7,iron,12);
  for(var band=0;band<5;band++)
   cy(g,si[0],3.4+band*(si[2]-6)/4,si[1],
    11.25,.5,band%2?slate:steel,18);
  for(var rib=0;rib<10;rib++){
   var ra=rib/10*Math.PI*2;
   segment(g,[si[0]+Math.cos(ra)*5.6,.4,
    si[1]+Math.sin(ra)*5.6],
    [si[0]+Math.cos(ra)*5.6,si[2]-.6,
     si[1]+Math.sin(ra)*5.6],.22,slate);
  }
  bx(g,si[0],2.1,si[1]+5.62,2.6,4.2,.2,darkWood);
  bx(g,si[0],4.6,si[1]+5.62,3.2,.55,.22,red);
 });
 /* elevator headhouse: tall tower, broken top */
 bx(g,10,17,-8,10,34,11,cream);
 bx(g,10,35.6,-8,11,3.2,12,slate);
 bx(g,7.6,38.2,-9.5,4.6,2.4,5,red);
 bx(g,12.8,37.6,-6.4,3.6,1.4,4.2,iron);
 for(var wy=0;wy<7;wy++)
  for(var wx=0;wx<3;wx++)
   bx(g,7+wx*3,5+wy*4.4,-2.44,1.7,2.5,.14,
    (wx+wy)%3?dark:amber);
 bx(g,10,2.6,-2.4,3.6,5.2,.18,darkWood);
 bx(g,10,5.8,-2.4,4.6,.7,.2,red);
 S.granaryLampMat=mat("r71g_lamp","#f2b49a","#000000");
 bx(g,10,40.1,-8,.7,.7,.7,S.granaryLampMat);
 cy(g,10,39.4,-8,.18,1.2,iron,8);
 /* conveyor gallery to the annex */
 segment(g,[12,26,-3],[30,9,8],1.5,steel);
 segment(g,[12,24.6,-3],[30,7.6,8],.3,iron);
 [[18,20.2,.7],[24,14.6,4.4]].forEach(function(p){
  segment(g,[p[0]-2.2,0,p[2]],[p[0],p[1],p[2]],
   .3,iron);
  segment(g,[p[0]+2.2,0,p[2]],[p[0],p[1],p[2]],
   .3,iron);
  segment(g,[p[0]-2.2,0,p[2]],[p[0]+2.2,p[1]*.55,p[2]],
   .16,steel);
 });
 /* annex shed with gable roof and loading dock */
 bx(g,32,3.6,10,20,7.2,14,olive);
 var roofL=bx(g,27.6,8.6,10,11.4,.4,15,red);
 roofL.rotation.z=.42;
 var roofR=bx(g,36.4,8.6,10,11.4,.4,15,slate);
 roofR.rotation.z=-.42;
 bx(g,32,9.9,10,.5,.5,15.2,iron);
 for(var ai=0;ai<5;ai++){
  bx(g,25+ai*3.6,4.6,17.06,2.1,2.6,.14,
   ai%2?dark:amber);
  bx(g,25+ai*3.6,1.7,17.06,1.8,2.0,.14,dark);
 }
 bx(g,32,1.0,19.4,16,2.0,3.4,wood);
 for(var dp=0;dp<6;dp++)
  bx(g,25.4+dp*2.7,.5,20.9,.24,1.0,.24,darkWood);
 [[27,19.6],[31,19.8],[35,19.5]].forEach(
  function(p,i){
   bx(g,p[0],2.55,p[1],1.5,1.1,1.1,
    i%2?canvasM:wood,i*.4)});
 /* fence, sign, rubble, barrels */
 for(var fp=0;fp<18;fp++)
  bx(g,-34+fp*4.2,.85,25,.18,1.7,.18,wood);
 segment(g,[-34,1.42,25],[37,1.42,25],.08,wood);
 bx(g,-24,3.2,24.6,.3,6.4,.3,darkWood);
 bx(g,-15,3.2,24.6,.3,6.4,.3,darkWood);
 bx(g,-19.5,5.5,24.6,9.6,1.8,.18,cream);
 bx(g,-19.5,5.5,24.72,6.2,1.0,.06,olive);
 [[-28,10],[20,20],[2,16]].forEach(function(p,i){
  bx(g,p[0],.8,p[1],2.8,1.6,1.9,i%2?slate:canvasM,
   i*.5)});
 cy(g,-10,.7,14,1.3,1.4,red,12);
 cy(g,-8.2,.7,12.6,1.3,1.4,olive,12);
 g.position.set(142,0,84);
 g.rotation.y=-.55;
 finish(g);
 S.granary=g;
 S.granaryParts=g.getChildMeshes().length;
}

/* ===== truck mudflaps, hitch, aux tank, skid plate ===== */
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r71kit",scene);
 g.parent=truck;
 var steel=mat("r71t_steel","#454e4a"),
  iron=mat("r71t_iron","#2e3436"),
  olive=mat("r71t_olive","#596348"),
  cream=mat("r71t_cream","#ddd6c2"),
  red=mat("r71t_red","#94452e"),
  amber=mat("r71t_amber","#d58b45"),
  rubber=mat("r71t_rubber","#232526"),
  canvasM=mat("r71t_canvas","#8a8464");
 /* chapter 2: mudflaps, tow hitch, rear step */
 var st2=stageNode(g,"r71kit_ch2");
 [-.88,.88].forEach(function(x){
  bx(st2,x,.38,-2.05,.52,.72,.07,rubber);
  bx(st2,x,.72,-2.05,.56,.12,.09,iron);
  bx(st2,x,.3,-2.1,.4,.16,.03,cream);
  bx(st2,x,.38,1.02,.52,.72,.07,rubber);
  bx(st2,x,.72,1.02,.56,.12,.09,iron);
 });
 bx(st2,0,.46,-2.78,.22,.2,.5,iron);
 bx(st2,0,.52,-3.06,.34,.16,.22,steel);
 cy(st2,0,.66,-3.06,.16,.16,amber,10);
 segment(st2,[-.5,.62,-2.6],[-.08,.48,-2.95],.06,steel);
 segment(st2,[.5,.62,-2.6],[.08,.48,-2.95],.06,steel);
 bx(st2,0,.26,-2.72,1.5,.09,.4,steel);
 for(var gr=0;gr<6;gr++)
  bx(st2,-.62+gr*.25,.32,-2.72,.12,.04,.34,iron);
 segment(st2,[-.65,.3,-2.6],[-.65,.62,-2.45],.05,iron);
 segment(st2,[.65,.3,-2.6],[.65,.62,-2.45],.05,iron);
 S.kitStages[2]=st2;
 /* chapter 4: aux fuel tank, skid plate, filler */
 var st4=stageNode(g,"r71kit_ch4");
 var tank=cy(st4,0,.34,-.55,.62,1.7,olive,14);
 tank.rotation.x=Math.PI/2;
 [-1.15,.05].forEach(function(z){
  var strap=cy(st4,0,.34,z,.68,.14,iron,14);
  strap.rotation.x=Math.PI/2;
 });
 cy(st4,.34,.62,-1.25,.18,.22,amber,10);
 segment(st4,[.2,.55,-1.2],[.62,.95,-1.9],.06,rubber);
 var skid=bx(st4,0,.3,1.95,1.5,.09,1.15,steel);
 skid.rotation.x=-.38;
 for(var sb=0;sb<4;sb++)
  bx(st4,-.55+sb*.37,.42,1.72,.16,.07,.5,iron);
 bx(st4,0,.58,1.62,1.56,.14,.2,red);
 segment(st4,[-.7,.55,1.6],[-.7,.3,2.3],.06,iron);
 segment(st4,[.7,.55,1.6],[.7,.3,2.3],.06,iron);
 bx(st4,-.95,.62,-.55,.14,.5,1.5,canvasM);
 bx(st4,.95,.62,-.55,.14,.5,1.5,canvasM);
 S.kitStages[4]=st4;
 finish(g);
 S.kit=g;
 S.kitParts=g.getChildMeshes().length;
 refreshKit();
}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,flaps:false,tank:false};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 if(S.kitStages[2])
  S.kitStages[2].setEnabled(chapter>=2);
 if(S.kitStages[4])
  S.kitStages[4].setEnabled(chapter>=4);
 S.kit.setEnabled(S.kitOn);
 S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  flaps:chapter>=2,tank:chapter>=4,
  chapter:chapter};
}

/* ===== material whisper while placing ===== */
function materialReadout(cost,stock){
 if(!cost||!Object.keys(cost).length)return null;
 var parts=[],missing=[],ok=true;
 Object.keys(cost).forEach(function(k){
  var need=Math.max(0,Number(cost[k])||0);
  var have=Math.max(0,Number(stock&&stock[k])||0);
  parts.push(k+" "+need+" of "+have);
  if(have<need){ok=false;missing.push(k)}
 });
 return {ok:ok,missing:missing,
  text:"materials · "+parts.join(" · ")+
   (ok?" · ready":" · short on "+missing.join(", "))};
}
function matEl(){
 var el=document.getElementById("r71mat");
 if(!el){
  el=document.createElement("div");
  el.id="r71mat";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "bottom:calc(428px + max(env(safe-area-inset-bottom,0px),"+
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
function matTick(){
 var el=matEl();
 var ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}
 catch(e){}
 var on=S.material&&ghost&&ghost.type&&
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
 var r=materialReadout(def.cost,stock);
 if(!r){el.style.opacity="0";return}
 var html="<b style='color:"+
  (r.ok?"#a7bcae":"#bc5146")+"'>Materials</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1)
   .join(" · "));
 if(html!==S.lastMatHTML){
  el.innerHTML=html;S.lastMatHTML=html;
 }
 el.style.opacity=".94";
}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{
  canneryTick(now||performance.now());
  if(S.frame%3===0)matTick();
 }catch(e){S.errors++}
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF70&&
      DF70.state().ready))
  return;
 S.ready=true;
 buildCannery();buildGranary();buildKit();
 requestAnimationFrame(animate);
 setInterval(function(){
  try{
   if(!S.cannery)buildCannery();
   if(!S.granary)buildGranary();
   if(!S.kit)buildKit();
   refreshCannery();refreshKit();
   cannerySoundTick();
  }catch(e){S.errors++}
 },700);
}
window.DF71B={
 refreshCannery:refreshCannery,racksFor:racksFor,
 refreshKit:refreshKit,
 materialReadout:materialReadout,
 setPrefs:function(p){
  if(!p)return;
  ["sounds","beacon","material","kitOn"].forEach(
   function(k){
    if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();
 },
 state:function(){
  return {ready:S.ready,
   cannery:!!S.cannery,canneryParts:S.canneryParts,
   canneryChapter:S.canneryChapter,racksOn:S.racksOn,
   granary:!!S.granary,granaryParts:S.granaryParts,
   kit:!!S.kit,kitParts:S.kitParts,
   kitChapter:S.kitChapter,errors:S.errors};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
