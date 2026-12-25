/* Dead Frequency round layers chunk 15/15 (extracted R109, deferred; order preserved). */
/* Round 105: seventeenth-morning plate, day-seventeen
   checkpoint autosave, laptop audio-device guard.
   DF105A. */
(function(){
"use strict";
var S={ready:false,errors:0,morning:true,
 seventeenDay:true,devGuard:true,sounds:true,
 beacon:true,shock:true,kitOn:true,
 seventeenSaves:0,morningShown:0,devSaves:0,
 morningSince:0,wasMorning:false,morningVisible:false,
 morningCounted:false,seventeenDone:false,pendingAt:0,
 devPendingAt:0,lastDevAt:0,lastDevText:"",
 devEvent:false,devBound:false,lastMorningText:""};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r105")||"null");
 if(p){["morning","seventeenDay","devGuard","sounds",
  "beacon","shock","kitOn"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["seventeenSaves","morningShown","devSaves"].forEach(
   function(k){if(typeof p[k]==="number")S[k]=p[k]});
  if(S.seventeenSaves>0)S.seventeenDone=true;}}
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
 "deadfrequency.r105",JSON.stringify({
  morning:S.morning,seventeenDay:S.seventeenDay,
  devGuard:S.devGuard,sounds:S.sounds,
  beacon:S.beacon,shock:S.shock,
  kitOn:S.kitOn,seventeenSaves:S.seventeenSaves,
  morningShown:S.morningShown,
  devSaves:S.devSaves}))}catch(e){}}
function refreshSections(){try{if(window.DF105&&
 DF105.refreshSections)DF105.refreshSections()}catch(e){}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 return r?Math.max(0,Number(r[k])||0):0;}
/* ===== seventeenth morning: food, water, meds ===== */
function morningDecision(day,phase,elapsed,food,
 water,meds,playing,busy){
 if(!playing)return {show:false,reason:"not in a run"};
 if(day!==17)return {show:false,reason:"seventeenth morning only"};
 if(phase!=="day")
  return {show:false,reason:"morning only"};
 if(busy)return {show:false,reason:"sheet or modal open"};
 if(elapsed>100)
  return {show:false,reason:"morning window closed"};
 food=Math.max(0,Number(food)||0);
 water=Math.max(0,Number(water)||0);
 meds=Math.max(0,Number(meds)||0);
 var title,text;
 if(food<10){
  title="Food low · the icehouse is bare";
  text="Stores will not see the week out. Hunt, "+
   "fish and sweep the cannery and smokehouse "+
   "today, and get what you find on ice before dusk.";}
 else if(water<10){
  title="Water low · every barrel counts";
  text="The collectors are behind the drinking. "+
   "Run the pump house, fill every barrel you own, "+
   "and do not spend water on anything else today.";}
 else if(meds<5){
  title="Meds thin · one bad night from trouble";
  text="The medbay shelf is nearly empty. Sweep "+
   "the clinic and the herb barn, brew what you "+
   "can, and keep the wounded off the wall tonight.";}
 else{
  title="Seventeen days standing · cold stores hold";
  text="Food, water and meds all hold. Check the "+
   "ice, walk the weak lane, and let night "+
   "seventeen break on a fed and watered base.";}
 return {show:true,title:title,text:text};}
function morningEl(){
 var el=document.getElementById("r105morning");
 if(!el){el=document.createElement("div");
  el.id="r105morning";el.setAttribute("aria-hidden","true");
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
 var inMorning=playing&&G.day===17&&G.phase==="day";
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
  "font-size:13px'>Seventeenth morning · "+
  esc(d.title)+"</b><br>"+esc(d.text);
 if(el.innerHTML!==html)el.innerHTML=html;
 if(!S.morningCounted){
  S.morningCounted=true;S.morningShown++;
  S.lastMorningText=d.title;storePrefs();
  playSample("static",.06);}
 el.style.opacity=".94";S.morningVisible=true;}
/* ===== day-seventeen checkpoint ===== */
function seventeenDecision(day,phase,already,playing,
 suspended,busy){
 day=Math.max(0,Number(day)||0);
 if(!playing)return {save:false,reason:"not in a run"};
 if(day!==17)
  return {save:false,reason:"seventeenth morning only"};
 if(phase!=="day")
  return {save:false,reason:"checkpoint at first light"};
 if(already)return {save:false,
  reason:"day-seventeen checkpoint already saved"};
 if(suspended)return {save:false,postpone:true,
  reason:"checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"checkpoint postponed, sheet or modal open"};
 return {save:true,reason:"seventeen days standing, "+
  "checkpoint at first light"};}
function suspendedNow(){
 try{return !!(window.DF42&&
  DF42.state().suspended)}catch(e){return false}}
function seventeenTick(){
 if(!(window.G&&G.playing))return;
 if(G.day<17)S.seventeenDone=false;
 var busy=!!(G.sheetOpen||G.modalOpen);
 var suspended=suspendedNow();
 var now=Date.now();
 var d=seventeenDecision(G.day,G.phase,S.seventeenDone,
  true,suspended,busy);
 if(!S.seventeenDay){S.pendingAt=0;return;}
 if(d.save&&!S.pendingAt)S.pendingAt=now+2500;
 if(S.pendingAt&&now>=S.pendingAt){
  var d2=seventeenDecision(G.day,G.phase,S.seventeenDone,
   true,suspended,busy);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("day-seventeen")!==false)}catch(e){ }
   if(ok){S.seventeenSaves++;S.seventeenDone=true;
    S.pendingAt=0;playSample("static",.12);
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+3000;
  else S.pendingAt=0;}}
/* ===== laptop audio-device guard: headphones pulled,
   a dock or USB headset swapped mid-run. The audio
   graph can stall or reroute and players often alt-tab
   to fix it, so checkpoint once on the device change,
   at most once every ten minutes. Browsers without
   mediaDevices simply never trigger it. */
function deviceDecision(eventSeen,playing,suspended,
 busy,enabled,sinceLastSec){
 if(!enabled)return {save:false,reason:"guard off"};
 if(!playing)return {save:false,reason:"not in a run"};
 if(!eventSeen)return {save:false,
  reason:"no audio device change"};
 if(sinceLastSec<600)return {save:false,
  reason:"device checkpoint saved recently"};
 if(suspended)return {save:false,postpone:true,
  reason:"device checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"device checkpoint postponed, sheet or modal open"};
 return {save:true,
  reason:"audio device changed, checkpoint saved"};}
function bindDevice(){
 if(S.devBound)return;S.devBound=true;
 try{if(navigator.mediaDevices&&
   navigator.mediaDevices.addEventListener)
  navigator.mediaDevices.addEventListener(
   "devicechange",function(){S.devEvent=true;});}
 catch(e){}}
function devTick(){
 bindDevice();
 var now=Date.now();
 if(S.devEvent&&!S.devPendingAt){
  S.devEvent=false;
  var d=deviceDecision(true,
   !!(window.G&&G.playing),suspendedNow(),
   !!(window.G&&(G.sheetOpen||G.modalOpen)),
   S.devGuard,(now-S.lastDevAt)/1000);
  if(d.save||d.postpone)S.devPendingAt=now+800;
  return;}
 if(!S.devPendingAt||now<S.devPendingAt)return;
 var busy=!!(window.G&&(G.sheetOpen||G.modalOpen));
 var d2=deviceDecision(true,
  !!(window.G&&G.playing),suspendedNow(),busy,
  S.devGuard,(now-S.lastDevAt)/1000);
 if(d2.save){var ok=false;
  try{ok=!!(window.DF42&&
   DF42.autosave("audio-device")!==false)}catch(e){ }
  if(ok){S.devSaves++;S.devPendingAt=0;
   S.lastDevAt=now;
   S.lastDevText="audio device changed mid-run";
   playSample("static",.12);
   storePrefs();refreshSections();
   if(window.toast)toast(
    "<b>Audio device changed.</b><br>"+
    "Checkpoint saved in case sound reroutes "+
    "or the tab stalls.",5600);}
  else S.devPendingAt=now+8000;}
 else if(d2.postpone)S.devPendingAt=now+3000;
 else S.devPendingAt=0;}
function copyReport(){
 var a=window.DF105A?DF105A.state():{};
 var b=window.DF105B?DF105B.state():{};
 var text="Dead Frequency round 105 report\n"+
  "Seventeenth-morning plate "+
  (a.morning?"on":"off")+", shown "+
  (a.morningShown||0)+" seventeenth mornings"+
  (a.lastMorningText?" ("+a.lastMorningText+")":"")+
  "\nDay-seventeen checkpoints saved: "+
  (a.seventeenSaves||0)+" (once, first light of day 17)"+
  "\nLaptop audio-device guard "+
  (a.devGuard?"on":"off")+", "+(a.devSaves||0)+
  " device checkpoints"+
  (a.lastDevText?" ("+a.lastDevText+")":"")+
  "\nChapter icehouse chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.blocksOn||0)+
  "/12 ice blocks stacked (food)"+
  "\nHydro dam parts: "+(b.landParts||0)+
  "\nTruck kit parts: "+(b.kitParts||0)+
  ", snow plow at chapter 6, "+
  "salt spreader and chains at 7"+
  "\nShock turret whisper while placing one"+
  "\nDeploy bundle prepared for GitHub Pages.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 105 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}
function tick(){morningTick();seventeenTick();devTick();}
window.DF105A={morningDecision:morningDecision,
 seventeenDecision:seventeenDecision,
 deviceDecision:deviceDecision,
 copyReport:copyReport,tick:tick,
 setPrefs:function(p){if(!p)return;
  ["morning","seventeenDay","devGuard","sounds",
   "beacon","shock","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["seventeenSaves","morningShown","devSaves"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(S.seventeenSaves>0)S.seventeenDone=true;
  if(!S.morning){var el=document.getElementById(
   "r105morning");if(el)el.style.opacity="0";}
  storePrefs();},
 state:function(){return {morning:S.morning,
  seventeenDay:S.seventeenDay,devGuard:S.devGuard,
  sounds:S.sounds,beacon:S.beacon,
  shock:S.shock,kitOn:S.kitOn,
  morningVisible:S.morningVisible,
  morningShown:S.morningShown,
  lastMorningText:S.lastMorningText||null,
  seventeenSaves:S.seventeenSaves,
  seventeenPending:!!S.pendingAt,
  devSaves:S.devSaves,
  devPending:!!S.devPendingAt,
  lastDevText:S.lastDevText||null,
  errors:S.errors};}};
})();
;
/* Round 105 continued: chapter icehouse, hydro dam,
   truck plow kit, shock turret whisper. DF105B. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 shock:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,blocks:[],blocksOn:-1,
 signMat:null,beaconMat:null,glowMat:null,iceMat:null,
 yardCulled:false,land:null,landParts:0,
 landCulled:false,lampMat:null,winMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 kitLampMat:null,lastShockHTML:"",lastSoundAt:0,
 lastLandAt:0,frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r105")||"null");
 if(p)["sounds","beacon","shock","kitOn"]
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
 var b=BABYLON.MeshBuilder.CreateBox("r105bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r105cy",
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
    if(m.metadata!=="r105moving")
     m.freezeWorldMatrix();}
  }catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){return m.isEnabled()}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
function iceBlock(parent,x,z,ice,snow,seed){
 var n=stageNode(parent,"r105block");
 n.position.set(x,0,z);n.rotation.y=seed*.13;
 bx(n,0,.12,0,2.1,.24,1.5,snow);
 bx(n,0,.78,0,1.9,1.1,1.3,ice);
 bx(n,0,1.42,0,1.98,.18,1.38,snow);
 bx(n,-.5,.78,.67,.5,.7,.05,snow,.2);
 bx(n,.55,1.05,.67,.42,.34,.05,ice,-.3);
 return n;}
function sledge(parent,x,z,ry,wood,iron,ice){
 var n=stageNode(parent,"r105sledge");
 n.position.set(x,0,z);n.rotation.y=ry||0;
 [-.62,.62].forEach(function(o){
  bx(n,o,.14,0,.1,.12,3.4,iron);
  var tip=bx(n,o,.34,1.82,.1,.12,.8,iron);
  tip.rotation.x=-.6;});
 for(var sl=0;sl<6;sl++)
  bx(n,0,.34,-1.45+sl*.58,1.55,.1,.42,wood);
 bx(n,0,.85,-.2,1.5,.85,1.15,ice);
 bx(n,0,1.36,-.2,1.58,.16,1.22,wood);
 segment(n,[-.5,.4,1.6],[-.2,.95,2.7],.04,iron);
 segment(n,[.5,.4,1.6],[.2,.95,2.7],.04,iron);
 return n;}
function blocksFor(food){var n=Number(food)||0;
 return n>=46?12:n>=41?11:n>=36?10:n>=31?9:
  n>=27?8:n>=23?7:n>=19?6:n>=15?5:
  n>=11?4:n>=8?3:n>=5?2:n>=2?1:0;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r105yard",scene);
 var wood=mat("r105y_wood","#7a5c3a"),
  darkWood=mat("r105y_dwood","#4c3a28"),
  steel=mat("r105y_steel","#6a7370"),
  iron=mat("r105y_iron","#2e3436"),
  olive=mat("r105y_olive","#596348"),
  sage=mat("r105y_sage","#8da77c"),
  cream=mat("r105y_cream","#e3dcc4"),
  canvas=mat("r105y_canvas","#8a7f63"),
  gravel=mat("r105y_gravel","#5d5a52"),
  brick=mat("r105y_brick","#6e4a3a"),
  snow=mat("r105y_snow","#cfd8d2"),
  slate=mat("r105y_slate","#3d5a63");
 S.iceMat=mat("r105y_ice","#9fc4c8","#000000");
 S.glowMat=mat("r105y_glow","#e8a05a","#000000");
 bx(g,0,.07,0,22,.14,16,gravel);
 bx(g,0,.16,2.8,17,.06,7.5,snow);
 /* icehouse: thick walls, steep slate roof, low door */
 bx(g,0,2.6,-6.2,14,5.2,.4,brick);
 [-7,7].forEach(function(x){
  bx(g,x,2.6,-3.4,.4,5.2,6,wood);});
 bx(g,-4.6,2.6,-.6,4.8,5.2,.35,wood);
 bx(g,4.6,2.6,-.6,4.8,5.2,.35,wood);
 bx(g,0,4.35,-.6,4.4,1.7,.35,darkWood);
 bx(g,0,1.35,-.55,2.2,2.7,.18,iron);
 bx(g,.75,1.35,-.42,.12,.5,.1,steel);
 for(var rp=0;rp<8;rp++){
  var roof=bx(g,-6.1+rp*1.75,6.05,-3.4,1.9,.16,7.6,
   rp%2?slate:iron);
  roof.rotation.z=rp<4?.34:-.34;
  roof.position.y=5.55+Math.min(rp,7-rp)*.42;}
 bx(g,0,7.35,-3.4,1.2,.35,7.8,darkWood);
 for(var vt=0;vt<5;vt++)
  bx(g,-4.8+vt*2.4,3.9,-.38,.7,.9,.1,slate);
 bx(g,-5.2,3.1,-.38,1.5,1.2,.1,S.glowMat);
 bx(g,5.2,3.1,-.38,1.5,1.2,.1,S.iceMat);
 /* sawdust piles and shovels by the door */
 for(var sd=0;sd<6;sd++)
  cy(g,-8.6+(sd%3)*1.7,.5,1.2+Math.floor(sd/3)*1.7,
   1.6,1,sd%2?canvas:cream,10,.35);
 segment(g,[2.1,.1,.4],[2.75,1.5,.1],.05,wood);
 bx(g,2.05,.18,.45,.42,.36,.06,steel,.4);
 /* twelve ice blocks in two rows track food stores */
 S.blocks=[];
 for(var v=0;v<12;v++){
  var vx=-8.4+(v%6)*3.35,vz=v<6?3.4:6.2;
  S.blocks.push(iceBlock(g,vx,vz,S.iceMat,snow,v));}
 sledge(g,8.9,4.6,-.5,wood,iron,S.iceMat);
 for(var br=0;br<6;br++){
  cy(g,-9.4+(br%3)*1.35,.62,-3.4+Math.floor(br/3)*1.55,
   1.05,1.24,br%2?wood:olive,12);
  cy(g,-9.4+(br%3)*1.35,1.28,-3.4+Math.floor(br/3)*1.55,
   1.12,.1,iron,12);}
 for(var fp=0;fp<13;fp++)
  bx(g,-10.4+fp*1.74,.55,8.2,.13,1.1,.13,
   fp%2?olive:wood);
 bx(g,0,1.02,8.2,21,.09,.09,wood);
 /* ch2: ice saw bench, block tongs, second sledge */
 var st2=stageNode(g,"r105yard_ch2");
 bx(st2,-6.2,.55,-1.8,3.2,.18,1.3,wood);
 [-1.35,1.35].forEach(function(o){
  bx(st2,-6.2+o,.28,-1.8,.16,.56,1.1,darkWood);});
 bx(st2,-6.7,1.05,-1.8,1.7,.8,1.05,S.iceMat);
 var blade=cy(st2,-5.35,1.25,-1.8,1.15,.07,steel,20);
 blade.rotation.z=Math.PI/2;
 bx(st2,-5.35,1.95,-1.8,.18,.7,.5,iron);
 segment(st2,[-5.35,2.25,-1.8],[-4.55,2.6,-1.8],.05,steel);
 cy(st2,-4.5,2.64,-1.8,.15,.15,wood,8);
 for(var tg=0;tg<4;tg++){
  segment(st2,[3.4+tg*.8,1.7,-.2],[3.15+tg*.8,.55,.35],
   .035,iron);
  segment(st2,[3.4+tg*.8,1.7,-.2],[3.65+tg*.8,.55,.35],
   .035,iron);}
 bx(st2,4.6,1.85,-.2,3.4,.1,.1,wood);
 sledge(st2,-8.8,6.4,.9,wood,iron,S.iceMat);
 for(var pk=0;pk<7;pk++)
  bx(st2,-2.6+pk*.85,.42,.9,.62,.72,.62,
   pk%2?canvas:olive,pk*.2);
 S.yardStages[2]=st2;
 /* ch3: lit sign, lanterns, meltwater channel, hoist */
 var st3=stageNode(g,"r105yard_ch3");
 S.signMat=mat("r105y_sign","#c8b98a","#000000");
 bx(st3,0,5.05,-.3,7.4,.85,.14,darkWood);
 for(var lt=0;lt<9;lt++)
  bx(st3,-3+lt*.75,5.05,-.2,.46,.5,.05,S.signMat);
 [-3.1,3.1].forEach(function(x){
  bx(st3,x,3.2,-.1,.14,1.7,.14,iron);
  bx(st3,x,4.2,-.1,.4,.52,.4,S.glowMat);
  bx(st3,x,4.55,-.1,.54,.12,.54,iron);});
 bx(st3,0,.12,1.55,13,.1,.85,
  mat("r105y_water","#24383e"));
 for(var ch=0;ch<9;ch++)
  bx(st3,-5.6+ch*1.4,.22,1.55,.9,.08,.5,S.iceMat,ch*.15);
 bx(st3,8.4,2.7,1.4,.16,5.4,.16,steel);
 segment(st3,[8.4,5.2,1.4],[6.6,4.4,2.6],.07,steel);
 segment(st3,[6.85,4.5,2.45],[6.85,2.7,2.45],.03,iron);
 bx(st3,6.85,2.25,2.45,1.35,.75,1,S.iceMat);
 segment(st3,[8.4,4.8,1.4],[9.7,.4,.4],.03,iron);
 cy(st3,-8.9,.8,-.6,1.35,1.6,iron,14);
 cy(st3,-8.9,1.66,-.6,1.42,.12,snow,14);
 S.yardStages[3]=st3;
 /* ch4: cold-store hut, insulated crates, rack */
 var st4=stageNode(g,"r105yard_ch4");
 bx(st4,9.4,1.5,-4.6,3.2,3,3.6,olive);
 var st4roof=bx(st4,9.4,3.2,-4.6,3.6,.35,4,iron);
 st4roof.rotation.z=-.1;
 bx(st4,9.4,1.3,-2.75,1.2,2.4,.12,darkWood);
 bx(st4,8.3,2.2,-2.75,.8,.9,.1,S.glowMat);
 for(var cr=0;cr<8;cr++)
  bx(st4,-9.6+(cr%4)*1.55,.55+Math.floor(cr/4)*1.05,
   -6.4,1.35,.95,1.15,cr%2?canvas:cream,cr*.12);
 bx(st4,-3.4,.5,8.9,5.6,.14,1.1,wood);
 for(var hk=0;hk<8;hk++){
  segment(st4,[-5.8+hk*.7,1.9,8.9],[-5.8+hk*.7,1.15,8.9],
   .03,iron);
  bx(st4,-5.8+hk*.7,.85,8.9,.4,.55,.5,
   hk%2?cream:sage);}
 bx(st4,-3.4,2.05,8.9,5.8,.1,.1,darkWood);
 [-6.1,-.7].forEach(function(x){
  bx(st4,x,1.05,8.9,.14,2.1,.14,darkWood);});
 iceBlock(st4,5.8,8.8,S.iceMat,snow,7);
 S.yardStages[4]=st4;
 /* ch5: beacon mast, banner line, frost beds */
 var st5=stageNode(g,"r105yard_ch5");
 S.beaconMat=mat("r105y_beacon","#f2d49a","#000000");
 bx(st5,-10.2,3.4,-6.4,.16,6.8,.16,steel);
 bx(st5,-10.2,7.05,-6.4,.55,.55,.55,S.beaconMat);
 bx(st5,-10.2,7.42,-6.4,.72,.12,.72,iron);
 segment(st5,[-10.2,6.4,-6.4],[6.8,5.7,-.4],.018,iron);
 var banners=[canvas,olive,cream,sage,snow,slate];
 for(var bn=0;bn<9;bn++){
  var t=bn/8;
  bx(st5,-9.5+t*15.6,6.05-t*.62,-6.1+t*5.4,
   .55,.78,.04,banners[bn%banners.length],.42);}
 bx(st5,7.4,.3,7.6,5.2,.6,2.4,darkWood);
 for(var gd=0;gd<12;gd++){
  cy(st5,5.5+(gd%6)*.78,.85,7.05+Math.floor(gd/6)*1.1,
   .34,.75,gd%2?sage:snow,7,.1);
  cy(st5,5.5+(gd%6)*.78,.55,7.05+Math.floor(gd/6)*1.1,
   .44,.24,darkWood,8);}
 cy(st5,-1.6,1.1,9.2,.85,1.1,cream,12);
 S.yardStages[5]=st5;
 g.position.set(-136,0,172);g.rotation.y=-.46;
 finish(g,true);S.yard=g;refreshYard();}
function refreshYard(forceFood,forceChapter){
 if(!S.yard)return {parts:0,blocks:0};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 var food=forceFood!=null?forceFood:resNow("food");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);});
 var blocks=blocksFor(food);
 S.blocks.forEach(function(s,i){
  s.setEnabled(i<blocks)});
 S.yardChapter=chapter;S.blocksOn=blocks;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,blocks:blocks,
  chapter:chapter};}
function pine(parent,x,y,z,scale,trunk,leaf){
 var n=stageNode(parent,"r105pine");
 n.position.set(x,y,z);n.scaling.setAll(scale);
 cy(n,0,1.6,0,.42,3.2,trunk,8);
 cy(n,0,4.2,0,2.6,3.4,leaf,9,.5);
 cy(n,0,6.1,0,1.8,2.8,leaf,9,.28);
 cy(n,0,7.7,0,1.1,2.2,leaf,9,.1);
 return n;}
function buildLand(){
 if(S.land||!window.scene)return;
 var g=new BABYLON.TransformNode("r105land",scene);
 var stone=mat("r105l_stone","#8b8578"),
  darkStone=mat("r105l_dstone","#4c4a44"),
  steel=mat("r105l_steel","#6a7370"),
  iron=mat("r105l_iron","#2e3436"),
  slate=mat("r105l_slate","#3d5a63"),
  olive=mat("r105l_olive","#596348"),
  leaf=mat("r105l_leaf","#44543e"),
  trunk=mat("r105l_trunk","#4c3a28"),
  rust=mat("r105l_rust","#9a4a32"),
  cream=mat("r105l_cream","#ddd6c2"),
  canvas=mat("r105l_canvas","#8a7f63"),
  water=mat("r105l_water","#24383e"),
  foam=mat("r105l_foam","#9db3ad"),
  asphalt=mat("r105l_asphalt","#35373a"),
  wood=mat("r105l_wood","#7a5c3a");
 S.winMat=mat("r105l_win","#e8a05a","#000000");
 S.lampMat=mat("r105l_lamp","#f2d49a","#000000");
 /* hydro dam: reservoir behind, river below */
 bx(g,0,.3,-34,150,.6,52,water);
 bx(g,0,.68,-34,144,.18,44,mat("r105l_water2","#2c444a"));
 bx(g,0,.3,34,150,.6,52,water);
 for(var wv=0;wv<24;wv++){
  bx(g,-66+wv*5.7,.82,-34+(wv%5-2)*7,
   4.8+(wv%3)*1.7,.13,.55,foam,(wv%4)*.12);
  bx(g,-66+wv*5.7,.82,38+(wv%4-1.5)*8,
   4.2+(wv%3)*1.5,.13,.5,foam,(wv%3)*.14);}
 /* curved gravity wall in stepped segments */
 for(var sg=0;sg<13;sg++){
  var sx=-54+sg*9, bow=Math.cos((sg-6)/6*Math.PI/2)*7;
  var seg=bx(g,sx,11,bow,9.4,22,7,sg%2?stone:darkStone);
  seg.rotation.y=(sg-6)*-.045;
  var crest=bx(g,sx,22.5,bow,9.4,1,8.6,asphalt);
  crest.rotation.y=(sg-6)*-.045;
  bx(g,sx,17.5,bow+3.65,8.6,.5,.35,darkStone);
  bx(g,sx,12.5,bow+3.65,8.6,.5,.35,darkStone);
  bx(g,sx,7.5,bow+3.65,8.6,.5,.35,darkStone);}
 /* buttresses down the downstream face */
 for(var bt=0;bt<9;bt++){
  var bxX=-48+bt*12;
  var but=bx(g,bxX,8,7.5,3.2,16,8,stone);
  but.rotation.x=.18;
  bx(g,bxX,1.2,11.5,4.4,2.4,5,darkStone);}
 /* spillway gates with hoist towers and chutes */
 for(var gt=0;gt<7;gt++){
  var gx=-36+gt*12;
  bx(g,gx,19.2,3.9,8.6,4.6,.5,rust);
  for(var rb=0;rb<5;rb++)
   bx(g,gx-3.2+rb*1.6,19.2,4.22,.28,4.4,.14,iron);
  [-4.6,4.6].forEach(function(o){
   bx(g,gx+o,24.6,2.5,.7,4.4,.7,steel);});
  bx(g,gx,26.9,2.5,10.4,.6,1.4,iron);
  segment(g,[gx-2.6,26.6,2.5],[gx-2.6,21.6,3.9],.05,iron);
  segment(g,[gx+2.6,26.6,2.5],[gx+2.6,21.6,3.9],.05,iron);
  var chute=bx(g,gx,9,9.5,7.6,17,.5,slate);
  chute.rotation.x=.42;
  bx(g,gx,1.1,16.5,8.4,.5,7,foam);
  bx(g,gx,1.5,15,6.4,.4,3.4,water);}
 /* crest road lamps and railings */
 for(var lp=0;lp<12;lp++){
  var lx=-52+lp*9.5;
  bx(g,lx,25.4,-2.6,.16,5,.16,iron);
  bx(g,lx,28.15,-2.6,.5,.62,.5,S.lampMat);
  bx(g,lx,28.6,-2.6,.64,.14,.64,iron);
  bx(g,lx,23.6,4.1,.11,1.3,.11,steel);}
 bx(g,0,24.25,4.1,118,.09,.09,steel);
 bx(g,0,23.75,4.1,118,.06,.06,steel);
 for(var ds=0;ds<14;ds++)
  bx(g,-55+ds*8.5,23.06,.6,2.4,.07,.36,cream);
 /* powerhouse at the toe, lit windows, penstocks */
 bx(g,0,4.5,20,64,9,12,cream);
 var phRoof=bx(g,0,9.6,20,66,.8,13.4,slate);
 phRoof.rotation.z=.03;
 for(var wn=0;wn<12;wn++){
  bx(g,-28+wn*5.1,6.2,26.08,3.1,3.4,.14,
   wn%2?S.winMat:slate);
  bx(g,-28+wn*5.1,2.4,26.08,2.2,2.4,.14,darkStone);}
 for(var ps=0;ps<6;ps++){
  var px=-27.5+ps*11;
  segment(g,[px,20,4],[px,9.5,17],1.5,steel);
  cy(g,px,20.6,3.4,2.1,1.4,rust,14);
  bx(g,px,10.3,17.5,2.6,1.2,2.6,iron);}
 [-36,36].forEach(function(x){
  bx(g,x,13,8,7,26,9,stone);
  bx(g,x,27,8,8,1.2,10,darkStone);
  bx(g,x,23.5,12.6,3.4,4,.16,S.winMat);
  bx(g,x,29.2,8,.15,3.4,.15,steel);
  bx(g,x,31.2,8,.55,.55,.55,S.lampMat);});
 /* abutments, shore rocks, pines, crates */
 [-1,1].forEach(function(side){
  bx(g,side*66,9,0,22,18,34,mat("r105l_bank","#565a4c"));
  bx(g,side*66,18.6,0,22,1.2,36,olive);
  for(var rk=0;rk<8;rk++){
   var rock=bx(g,side*(56+(rk%2)*2.4),1.4+(rk%3)*.6,
    26+rk*4.6,4,2.4+(rk%3),3.6,
    rk%2?stone:darkStone,rk*.4);
   rock.rotation.z=(rk%3-1)*.13;}});
 for(var pi=0;pi<14;pi++)
  pine(g,-72+(pi%7)*5+(pi>6?112:0),18.8,
   pi%2?13:-13,.85+(pi%4)*.17,trunk,leaf);
 for(var ci=0;ci<8;ci++)
  bx(g,-44+(ci%4)*2.3,1.1+Math.floor(ci/4)*1.25,
   30+(ci%2)*2.4,1.9,1.15,1.7,ci%2?canvas:wood,ci*.15);
 for(var bl=0;bl<7;bl++){
  cy(g,38+bl*1.6,1.05,30+(bl%2)*2.2,
   1.05,1.25,bl%2?olive:rust,12);
  cy(g,38+bl*1.6,1.72,30+(bl%2)*2.2,
   1.12,.1,iron,12);}
 g.position.set(-478,0,148);g.rotation.y=.58;
 finish(g,true);S.land=g;
 S.landParts=g.getChildMeshes().length;}

function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r105kit",scene);
 g.parent=truck;
 var steel=mat("r105t_steel","#454e4a"),
  iron=mat("r105t_iron","#2e3436"),
  olive=mat("r105t_olive","#596348"),
  amber=mat("r105t_amber","#c8b98a"),
  cream=mat("r105t_cream","#ddd6c2"),
  slate=mat("r105t_slate","#3d5a63"),
  rust=mat("r105t_rust","#9a4a32"),
  canvas=mat("r105t_canvas","#8a7f63"),
  snow=mat("r105t_snow","#cfd8d2"),
  wood=mat("r105t_wood","#7a5c3a");
 /* ch6: snow plow blade on the nose, hydraulic arms,
    marker poles, work lamps */
 var st6=stageNode(g,"r105kit_ch6");
 S.kitLampMat=mat("r105t_lamp","#f2d49a","#000000");
 for(var pb=0;pb<7;pb++){
  var px=-1.62+pb*.54;
  var blade=bx(st6,px,.72,3.18,.56,1.25,.12,
   pb%2?rust:amber);
  blade.rotation.x=-.22;blade.rotation.y=(pb-3)*.09;
  bx(st6,px,.16,3.32,.56,.18,.2,iron);
  bx(st6,px,1.32,3.05,.56,.14,.16,steel);}
 [-.95,.95].forEach(function(x){
  segment(st6,[x,.55,2.45],[x*.8,.7,3.05],.11,steel);
  segment(st6,[x,1.05,2.4],[x*.8,1.15,3.0],.07,iron);
  cy(st6,x*.8,.92,2.78,.2,.62,amber,10);
  bx(st6,x*1.72,1.85,3.15,.05,1.7,.05,amber);
  bx(st6,x*1.72,2.72,3.15,.16,.16,.16,rust);
  bx(st6,x,1.72,2.62,.36,.24,.08,S.kitLampMat);
  segment(st6,[x,1.55,2.55],[x,1.3,2.4],.04,steel);});
 bx(st6,0,.95,2.72,.7,.55,.5,iron);
 var ram=cy(st6,0,1.05,2.95,.24,.6,steel,12);
 ram.rotation.x=Math.PI/2;
 for(var ws=0;ws<5;ws++)
  bx(st6,-.5+ws*.25,1.38,3.14,.16,.3,.05,
   ws%2?amber:iron);
 bx(st6,0,.42,3.42,3.5,.16,.3,snow);
 S.kitStages[6]=st6;
 /* ch7: salt spreader on the tailgate, spinner disc,
    salt load, shovels, tyre chains, beacon bar */
 var st7=stageNode(g,"r105kit_ch7");
 bx(st7,0,1.55,-2.95,1.7,1.15,.85,olive);
 bx(st7,0,2.2,-2.95,1.86,.16,1,iron);
 cy(st7,0,2.42,-2.95,1.25,.34,snow,14,.8);
 [-.62,.62].forEach(function(x){
  segment(st7,[x,1.15,-2.6],[x,1.5,-2.95],.06,steel);
  bx(st7,x,1.55,-3.42,.3,.5,.06,amber);});
 var spinner=cy(st7,0,.72,-3.35,.95,.12,steel,16);
 for(var vn=0;vn<8;vn++){
  var va=vn/8*Math.PI*2;
  bx(st7,Math.cos(va)*.34,.84,-3.35+Math.sin(va)*.34,
   .3,.12,.09,rust,-va);}
 segment(st7,[0,1.0,-3.1],[0,.8,-3.35],.09,iron);
 bx(st7,0,.3,-3.7,2.6,.14,1.1,snow);
 [-1.18,1.18].forEach(function(x){
  segment(st7,[x,.35,-2.2],[x,1.75,-2.05],.045,wood);
  bx(st7,x,.28,-2.24,.4,.5,.06,steel,.15);
  bx(st7,x,1.85,-2.03,.3,.1,.08,iron);});
 [[-.95,1.6],[.95,1.6],[-.95,-1.6],[.95,-1.6]]
 .forEach(function(w){
  for(var lk=0;lk<10;lk++){
   var la=lk/10*Math.PI*2;
   bx(st7,w[0]+(w[0]<0?-.2:.2),
    .46+Math.sin(la)*.5,w[1]+Math.cos(la)*.5,
    .07,.16,.16,steel,la);}});
 bx(st7,0,2.22,.45,1.5,.16,.34,iron);
 [-.5,0,.5].forEach(function(x){
  bx(st7,x,2.42,.45,.34,.26,.3,S.kitLampMat);});
 bx(st7,-1.28,.95,-.4,.3,.85,1.2,slate);
 bx(st7,-1.28,1.44,-.4,.34,.1,1.26,iron);
 bx(st7,1.28,.95,-.4,.3,.85,1.2,canvas);
 bx(st7,1.46,1.05,-.4,.05,.2,.55,amber);
 segment(st7,[-1.05,2.0,-1.9],[1.05,2.0,-1.9],.018,iron);
 for(var fj=0;fj<7;fj++)
  bx(st7,-.96+fj*.32,1.8,-1.9,.23,.38,.03,
   fj%2?slate:amber,fj*.3);
 S.kitStages[7]=st7;
 finish(g,false);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,plow:false,spreader:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[6])S.kitStages[6].setEnabled(chapter>=6);
 if(S.kitStages[7])S.kitStages[7].setEnabled(chapter>=7);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  plow:chapter>=6,spreader:chapter>=7,
  chapter:chapter};}
function shockReadout(type,dist){
 if(type!=="turret_shock")return null;
 dist=Math.max(0,Number(dist)||0);
 var band=dist<=5?"close":dist<=14?"good":"far";
 var text=band==="close"?
  "shock turret · "+Math.round(dist)+
   "m from the core, arcs jump to your own gate crew":
  band==="good"?
  "shock turret · "+Math.round(dist)+
   "m from the core, choke point stunned, packs stall":
  "shock turret · "+Math.round(dist)+
   "m from the core, far out, cells drain unsupported";
 return {band:band,dist:Math.round(dist),text:text};}
function shockEl(){
 var el=document.getElementById("r105shock");
 if(!el){el=document.createElement("div");
  el.id="r105shock";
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
function shockTick(){
 var el=shockEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.shock&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var dist=Math.hypot((ghost.x||0)-4,(ghost.z||0)+3);
 var r=shockReadout(ghost.type,dist);
 if(!r){el.style.opacity="0";return}
 var colour=r.band==="close"?"#bc5146":
  r.band==="good"?"#d4b96a":"#8da77c";
 var html="<b style='color:"+colour+"'>Shock turret</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastShockHTML){
  el.innerHTML=html;S.lastShockHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x+136,PL.z-172);
  var cy2=dy>230;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.land){var dt=Math.hypot(PL.x+478,PL.z-148);
  var ct=dt>660;if(ct!==S.landCulled){
   S.landCulled=ct;
   S.land.setEnabled(!ct);}}}
function yardTick(now){
 var dark=isDark()&&!extrasOff();
 if(S.glowMat)S.glowMat.emissiveColor=
  dark?new BABYLON.Color3(.62,.32,.1):
  new BABYLON.Color3(.24,.12,.04);
 if(S.iceMat)S.iceMat.emissiveColor=
  dark?new BABYLON.Color3(.1,.18,.2):
  new BABYLON.Color3(.03,.06,.07);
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
 var d=Math.hypot(PL.x+136,PL.z-172);
 if(d<18&&now-S.lastSoundAt>30000){
  S.lastSoundAt=now;
  playSample("glass1",clamp(.16-d*.006,.04,.16));}
 var dt=Math.hypot(PL.x+478,PL.z-148);
 if(dt<170&&now-S.lastLandAt>34000){
  S.lastLandAt=now;
  playSample("waves",clamp(.18-dt*.001,.04,.18));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)shockTick();}
 catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF104&&
      DF104.state().ready))return;
 S.ready=true;
 buildYard();buildLand();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.land)buildLand();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF105B={refreshYard:refreshYard,
 blocksFor:blocksFor,refreshKit:refreshKit,
 shockReadout:shockReadout,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","shock","kitOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();},
 state:function(){return {ready:S.ready,
  yard:!!S.yard,yardParts:S.yardParts,
  yardChapter:S.yardChapter,blocksOn:S.blocksOn,
  yardCulled:S.yardCulled,land:!!S.land,
  landParts:S.landParts,landCulled:S.landCulled,
  kit:!!S.kit,kitParts:S.kitParts,
  kitChapter:S.kitChapter,errors:S.errors};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 105 wiring: panel section, R105 save trailer,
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
function aState(){try{return window.DF105A?DF105A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF105B?DF105B.state():{}}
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
 "~R99~","~R100~","~R101~","~R102~","~R103~","~R104~",
 "~R105~"];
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
 var finalOk=false,tail=code.split("~R105~");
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
 return "<div id='"+idPrefix+"105' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>SEVENTEENTH MORNING · ICEHOUSE "+
  "· HYDRO DAM · ROUND 105</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Seventeenth-morning plate "+
  (a.morning?"ON":"OFF")+
  " · shown "+(a.morningShown||0)+" seventeenth mornings"+
  (a.lastMorningText?" · "+esc(a.lastMorningText):"")+
  (a.morningVisible?", showing now":"")+"<br>"+
  "Day-seventeen checkpoint "+
  (a.seventeenDay?"ON":"OFF")+" · "+
  (a.seventeenSaves||0)+" saved, first light of day 17"+
  (a.seventeenPending?", one pending":"")+"<br>"+
  "Laptop audio-device guard "+
  (a.devGuard?"ON":"OFF")+
  " · "+(a.devSaves||0)+" device checkpoints"+
  (a.lastDevText?"<br>"+esc(a.lastDevText):"")+
  "<br>Chapter icehouse chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.blocksOn||0)+
  "/12 ice blocks stacked (food)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Hydro dam far horizon · "+
  (b.landParts||0)+" parts, spillway gates, penstocks, "+
  "powerhouse, beacon "+(a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, snow plow at chapter 6, "+
  "salt spreader and chains at 7, now chapter "+
  Math.max(1,b.kitChapter||1)+"<br>"+
  "Shock turret whisper "+
  (a.shock?"ON":"OFF")+
  " while placing a shock turret<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r105='morning'>Morning plate "+
  (a.morning?"off":"on")+"</button>"+
  "<button data-r105='seventeenDay'>Day-seventeen checkpoint "+
  (a.seventeenDay?"off":"on")+"</button>"+
  "<button data-r105='devGuard'>Audio-device guard "+
  (a.devGuard?"off":"on")+"</button>"+
  "<button data-r105='sounds'>Icehouse sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r105='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r105='shock'>Shock whisper "+
  (a.shock?"off":"on")+"</button>"+
  "<button data-r105='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r105='copyreport'>Copy round 105 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r105]").forEach(
  function(btn){var act=btn.getAttribute("data-r105");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="copyreport"){
     if(window.DF105A)DF105A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF105A)DF105A.setPrefs(next);
    if(window.DF105B)DF105B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"105"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"105");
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
  seventeenDay:!!a.seventeenDay,
  devGuard:!!a.devGuard,
  sounds:!!a.sounds,beacon:!!a.beacon,
  shock:!!a.shock,kitOn:!!a.kitOn,
  seventeenSaves:a.seventeenSaves||0,
  morningShown:a.morningShown||0,
  devSaves:a.devSaves||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF105A)DF105A.setPrefs(data);
 if(window.DF105B)DF105B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF104&&DF104.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R105~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R105~");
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
     "the Round 105 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF104&&
      DF104.state().ready&&window.DF105A&&window.DF105B&&
      DF105B.state().ready))return;
 S.ready=true;
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF105A)DF105A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest105/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("seventeenth-morning-plate",function(){
  var food=DF105A.morningDecision(17,"day",20,2,40,20,
   true,false);
  var water=DF105A.morningDecision(17,"day",20,40,2,20,
   true,false);
  var meds=DF105A.morningDecision(17,"day",20,40,40,1,
   true,false);
  var full=DF105A.morningDecision(17,"day",20,40,40,20,
   true,false);
  var late=DF105A.morningDecision(17,"day",140,40,40,20,
   true,false);
  var day16=DF105A.morningDecision(16,"day",20,40,40,20,
   true,false);
  var night=DF105A.morningDecision(17,"night",20,40,40,20,
   true,false);
  return food.show&&water.show&&meds.show&&
   full.show&&
   food.title.indexOf("Food")>=0&&
   water.title.indexOf("Water")>=0&&
   meds.title.indexOf("Meds")>=0&&
   !late.show&&!day16.show&&!night.show?
   "Day 17 morning only, food, water and meds "+
   "read in the title, then it leaves":false;});
 step("day-seventeen-checkpoint",function(){
  var dawn=DF105A.seventeenDecision(17,"day",false,true,
   false,false);
  var again=DF105A.seventeenDecision(17,"day",true,true,
   false,false);
  var before=DF105A.seventeenDecision(16,"day",false,true,
   false,false);
  var night=DF105A.seventeenDecision(17,"night",false,true,
   false,false);
  var busy=DF105A.seventeenDecision(17,"day",false,true,
   false,true);
  var susp=DF105A.seventeenDecision(17,"day",false,true,
   true,false);
  return dawn.save&&!again.save&&!before.save&&
   !night.save&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone?
   "once at first light of day 17, "+
   "busy and suspended postpone":false;});
 step("laptop-audio-device-guard",function(){
  var none=DF105A.deviceDecision(false,true,false,
   false,true,9999);
  var swapped=DF105A.deviceDecision(true,true,false,
   false,true,9999);
  var busy=DF105A.deviceDecision(true,true,false,
   true,true,9999);
  var susp=DF105A.deviceDecision(true,true,true,
   false,true,9999);
  var recent=DF105A.deviceDecision(true,true,false,
   false,true,60);
  var off=DF105A.deviceDecision(true,true,false,
   false,false,9999);
  var menu=DF105A.deviceDecision(true,false,false,
   false,true,9999);
  return !none.save&&swapped.save&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone&&
   !recent.save&&!off.save&&!menu.save?
   "checkpoints on a headphone or dock swap, "+
   "busy and suspended postpone":false;});
 step("chapter-icehouse",function(){
  var f1=DF105B.refreshYard(0,1);
  var f3=DF105B.refreshYard(19,3);
  var f5=DF105B.refreshYard(50,5);
  DF105B.refreshYard();
  var b=DF105B.state();
  return b.yard&&f5.parts>=170&&
   f1.blocks===0&&f3.blocks===6&&f5.blocks===12&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   f5.parts+" parts at full stores, ice blocks "+
   "track food 0/6/12, chapters 2-5 add stages":
   false;});
 step("hydro-dam",function(){
  var b=DF105B.state();
  return b.land&&b.landParts>=240?
   b.landParts+" parts far horizon, spillway gates, "+
   "penstocks, powerhouse and crest lamps":false;});
 step("truck-kit",function(){
  var t1=DF105B.refreshKit(1);
  var t6=DF105B.refreshKit(6);
  var t7=DF105B.refreshKit(7);
  DF105B.refreshKit();
  var b=DF105B.state();
  return b.kit&&b.kitParts>=50&&
   !t1.plow&&t6.plow&&!t6.spreader&&t7.spreader&&
   t7.parts>t6.parts&&t6.parts>t1.parts?
   b.kitParts+" parts on the truck; snow plow "+
   "at chapter 6, salt spreader and chains at 7":
   false;});
 step("shock-whisper",function(){
  var close=DF105B.shockReadout("turret_shock",3);
  var good=DF105B.shockReadout("turret_shock",10);
  var far=DF105B.shockReadout("turret_shock",22);
  var wall=DF105B.shockReadout("wall",10);
  return close.band==="close"&&good.band==="good"&&
   far.band==="far"&&wall===null?
   close.text+" | "+far.text+
   "; silent for other builds":false;});
 step("export-chain-r105",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R105 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r105proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 105 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 105\n"+JSON.stringify(DF105.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF105={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,morning:a.morning,
   morningVisible:a.morningVisible,
   morningShown:a.morningShown,
   seventeenSaves:a.seventeenSaves,
   devSaves:a.devSaves,
   lastDevText:a.lastDevText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,blocksOn:b.blocksOn,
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
/* Round 106: eighteenth-morning plate, day-eighteen
   checkpoint autosave, laptop gamepad guard.
   DF106A. */
(function(){
"use strict";
var S={ready:false,errors:0,morning:true,
 eighteenDay:true,devGuard:true,sounds:true,
 beacon:true,shock:true,kitOn:true,
 eighteenSaves:0,morningShown:0,devSaves:0,
 morningSince:0,wasMorning:false,morningVisible:false,
 morningCounted:false,eighteenDone:false,pendingAt:0,
 devPendingAt:0,lastDevAt:0,lastDevText:"",
 devEvent:false,devBound:false,lastMorningText:""};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r106")||"null");
 if(p){["morning","eighteenDay","devGuard","sounds",
  "beacon","shock","kitOn"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["eighteenSaves","morningShown","devSaves"].forEach(
   function(k){if(typeof p[k]==="number")S[k]=p[k]});
  if(S.eighteenSaves>0)S.eighteenDone=true;}}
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
 "deadfrequency.r106",JSON.stringify({
  morning:S.morning,eighteenDay:S.eighteenDay,
  devGuard:S.devGuard,sounds:S.sounds,
  beacon:S.beacon,shock:S.shock,
  kitOn:S.kitOn,eighteenSaves:S.eighteenSaves,
  morningShown:S.morningShown,
  devSaves:S.devSaves}))}catch(e){}}
function refreshSections(){try{if(window.DF106&&
 DF106.refreshSections)DF106.refreshSections()}catch(e){}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 return r?Math.max(0,Number(r[k])||0):0;}
/* ===== eighteenth morning: ammo, scrap, fuel ===== */
function morningDecision(day,phase,elapsed,ammo,
 scrap,fuel,playing,busy){
 if(!playing)return {show:false,reason:"not in a run"};
 if(day!==18)return {show:false,reason:"eighteenth morning only"};
 if(phase!=="day")
  return {show:false,reason:"morning only"};
 if(busy)return {show:false,reason:"sheet or modal open"};
 if(elapsed>100)
  return {show:false,reason:"morning window closed"};
 ammo=Math.max(0,Number(ammo)||0);
 scrap=Math.max(0,Number(scrap)||0);
 fuel=Math.max(0,Number(fuel)||0);
 var title,text;
 if(ammo<12){
  title="Ammo low · magazines run light";
  text="Night eighteen will chew through what is "+
   "left. Sweep the ordnance depot and police "+
   "station today, and press every round you can.";}
 else if(scrap<10){
  title="Scrap low · repairs will stall";
  text="The workshop bins are nearly bare. Strip "+
   "the brickyard and sawmill, haul every sheet "+
   "and hinge home, and patch the weak lane first.";}
 else if(fuel<6){
  title="Fuel thin · the generator coughs";
  text="One dark night without the floodlights is "+
   "one too many. Run the distillery and charcoal "+
   "yard, and keep a full can by the generator.";}
 else{
  title="Eighteen days standing · stores hold";
  text="Ammo, scrap and fuel all hold. Walk the "+
   "weak lane, top off the turrets, and let night "+
   "eighteen break on a stocked and lit base.";}
 return {show:true,title:title,text:text};}
function morningEl(){
 var el=document.getElementById("r106morning");
 if(!el){el=document.createElement("div");
  el.id="r106morning";el.setAttribute("aria-hidden","true");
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
 var inMorning=playing&&G.day===18&&G.phase==="day";
 if(inMorning&&!S.wasMorning){
  S.morningSince=Date.now();S.morningCounted=false;}
 S.wasMorning=inMorning;
 if(!playing){el.style.opacity="0";
  S.morningVisible=false;return;}
 var elapsed=S.morningSince?
  (Date.now()-S.morningSince)/1000:999;
 var d=morningDecision(G.day,G.phase,elapsed,
  resNow("ammo"),resNow("scrap"),resNow("fuel"),
  true,!!(G.sheetOpen||G.modalOpen));
 if(!S.morning||!d.show){el.style.opacity="0";
  S.morningVisible=false;return;}
 var html="<b style='color:#cfe0bd;"+
  "letter-spacing:.14em;text-transform:uppercase;"+
  "font-family:'Barlow Condensed',sans-serif;"+
  "font-size:13px'>Eighteenth morning · "+
  esc(d.title)+"</b><br>"+esc(d.text);
 if(el.innerHTML!==html)el.innerHTML=html;
 if(!S.morningCounted){
  S.morningCounted=true;S.morningShown++;
  S.lastMorningText=d.title;storePrefs();
  playSample("static",.06);}
 el.style.opacity=".94";S.morningVisible=true;}
/* ===== day-eighteen checkpoint ===== */
function eighteenDecision(day,phase,already,playing,
 suspended,busy){
 day=Math.max(0,Number(day)||0);
 if(!playing)return {save:false,reason:"not in a run"};
 if(day!==18)
  return {save:false,reason:"eighteenth morning only"};
 if(phase!=="day")
  return {save:false,reason:"checkpoint at first light"};
 if(already)return {save:false,
  reason:"day-eighteen checkpoint already saved"};
 if(suspended)return {save:false,postpone:true,
  reason:"checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"checkpoint postponed, sheet or modal open"};
 return {save:true,reason:"eighteen days standing, "+
  "checkpoint at first light"};}
function suspendedNow(){
 try{return !!(window.DF42&&
  DF42.state().suspended)}catch(e){return false}}
function eighteenTick(){
 if(!(window.G&&G.playing))return;
 if(G.day<18)S.eighteenDone=false;
 var busy=!!(G.sheetOpen||G.modalOpen);
 var suspended=suspendedNow();
 var now=Date.now();
 var d=eighteenDecision(G.day,G.phase,S.eighteenDone,
  true,suspended,busy);
 if(!S.eighteenDay){S.pendingAt=0;return;}
 if(d.save&&!S.pendingAt)S.pendingAt=now+2500;
 if(S.pendingAt&&now>=S.pendingAt){
  var d2=eighteenDecision(G.day,G.phase,S.eighteenDone,
   true,suspended,busy);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("day-eighteen")!==false)}catch(e){ }
   if(ok){S.eighteenSaves++;S.eighteenDone=true;
    S.pendingAt=0;playSample("static",.12);
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+3000;
  else S.pendingAt=0;}}
/* ===== laptop gamepad guard: a controller pulled
   or its battery dies mid-run and the player reaches
   for the cable, so checkpoint once on disconnect,
   at most once every ten minutes. */
function padDecision(eventSeen,playing,suspended,
 busy,enabled,sinceLastSec){
 if(!enabled)return {save:false,reason:"guard off"};
 if(!playing)return {save:false,reason:"not in a run"};
 if(!eventSeen)return {save:false,
  reason:"no gamepad disconnect"};
 if(sinceLastSec<600)return {save:false,
  reason:"gamepad checkpoint saved recently"};
 if(suspended)return {save:false,postpone:true,
  reason:"gamepad checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"gamepad checkpoint postponed, sheet or modal open"};
 return {save:true,
  reason:"gamepad disconnected, checkpoint saved"};}
function bindDevice(){
 if(S.devBound)return;S.devBound=true;
 try{window.addEventListener(
   "gamepaddisconnected",function(){S.devEvent=true;});}
 catch(e){}}
function devTick(){
 bindDevice();
 var now=Date.now();
 if(S.devEvent&&!S.devPendingAt){
  S.devEvent=false;
  var d=padDecision(true,
   !!(window.G&&G.playing),suspendedNow(),
   !!(window.G&&(G.sheetOpen||G.modalOpen)),
   S.devGuard,(now-S.lastDevAt)/1000);
  if(d.save||d.postpone)S.devPendingAt=now+800;
  return;}
 if(!S.devPendingAt||now<S.devPendingAt)return;
 var busy=!!(window.G&&(G.sheetOpen||G.modalOpen));
 var d2=padDecision(true,
  !!(window.G&&G.playing),suspendedNow(),busy,
  S.devGuard,(now-S.lastDevAt)/1000);
 if(d2.save){var ok=false;
  try{ok=!!(window.DF42&&
   DF42.autosave("gamepad")!==false)}catch(e){ }
  if(ok){S.devSaves++;S.devPendingAt=0;
   S.lastDevAt=now;
   S.lastDevText="gamepad disconnected mid-run";
   playSample("static",.12);
   storePrefs();refreshSections();
   if(window.toast)toast(
    "<b>Gamepad disconnected.</b><br>"+
    "Checkpoint saved while you sort the cable "+
    "or fall back to keyboard.",5600);}
  else S.devPendingAt=now+8000;}
 else if(d2.postpone)S.devPendingAt=now+3000;
 else S.devPendingAt=0;}
function copyReport(){
 var a=window.DF106A?DF106A.state():{};
 var b=window.DF106B?DF106B.state():{};
 var text="Dead Frequency round 106 report\n"+
  "Eighteenth-morning plate "+
  (a.morning?"on":"off")+", shown "+
  (a.morningShown||0)+" eighteenth mornings"+
  (a.lastMorningText?" ("+a.lastMorningText+")":"")+
  "\nDay-eighteen checkpoints saved: "+
  (a.eighteenSaves||0)+" (once, first light of day 18)"+
  "\nLaptop gamepad guard "+
  (a.devGuard?"on":"off")+", "+(a.devSaves||0)+
  " gamepad checkpoints"+
  (a.lastDevText?" ("+a.lastDevText+")":"")+
  "\nChapter cooperage chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.barrelsOn||0)+
  "/12 barrels stacked (water)"+
  "\nTidal barrage parts: "+(b.landParts||0)+
  "\nTruck kit parts: "+(b.kitParts||0)+
  ", ram blade at chapter 6, "+
  "ash spreader and tow chains at 7"+
  "\nGenerator whisper while placing one"+
  "\nDeploy bundle prepared for GitHub Pages.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 106 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}
function tick(){morningTick();eighteenTick();devTick();}
window.DF106A={morningDecision:morningDecision,
 eighteenDecision:eighteenDecision,
 padDecision:padDecision,
 copyReport:copyReport,tick:tick,
 setPrefs:function(p){if(!p)return;
  ["morning","eighteenDay","devGuard","sounds",
   "beacon","shock","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["eighteenSaves","morningShown","devSaves"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(S.eighteenSaves>0)S.eighteenDone=true;
  if(!S.morning){var el=document.getElementById(
   "r106morning");if(el)el.style.opacity="0";}
  storePrefs();},
 state:function(){return {morning:S.morning,
  eighteenDay:S.eighteenDay,devGuard:S.devGuard,
  sounds:S.sounds,beacon:S.beacon,
  shock:S.shock,kitOn:S.kitOn,
  morningVisible:S.morningVisible,
  morningShown:S.morningShown,
  lastMorningText:S.lastMorningText||null,
  eighteenSaves:S.eighteenSaves,
  eighteenPending:!!S.pendingAt,
  devSaves:S.devSaves,
  devPending:!!S.devPendingAt,
  lastDevText:S.lastDevText||null,
  errors:S.errors};}};
})();
;
/* Round 106 continued: chapter cooperage, tidal barrage,
   truck ram kit, generator whisper. DF106B. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 shock:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,blocks:[],barrelsOn:-1,
 signMat:null,beaconMat:null,glowMat:null,iceMat:null,
 yardCulled:false,land:null,landParts:0,
 landCulled:false,lampMat:null,winMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 kitLampMat:null,lastGenHTML:"",lastSoundAt:0,
 lastLandAt:0,frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r106")||"null");
 if(p)["sounds","beacon","shock","kitOn"]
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
 var b=BABYLON.MeshBuilder.CreateBox("r106bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r106cy",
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
    if(m.metadata!=="r106moving")
     m.freezeWorldMatrix();}
  }catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){return m.isEnabled()}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
function iceBlock(parent,x,z,ice,snow,seed){
 var n=stageNode(parent,"r106block");
 n.position.set(x,0,z);n.rotation.y=seed*.13;
 bx(n,0,.12,0,2.1,.24,1.5,snow);
 bx(n,0,.78,0,1.9,1.1,1.3,ice);
 bx(n,0,1.42,0,1.98,.18,1.38,snow);
 bx(n,-.5,.78,.67,.5,.7,.05,snow,.2);
 bx(n,.55,1.05,.67,.42,.34,.05,ice,-.3);
 return n;}
function sledge(parent,x,z,ry,wood,iron,ice){
 var n=stageNode(parent,"r106sledge");
 n.position.set(x,0,z);n.rotation.y=ry||0;
 [-.62,.62].forEach(function(o){
  bx(n,o,.14,0,.1,.12,3.4,iron);
  var tip=bx(n,o,.34,1.82,.1,.12,.8,iron);
  tip.rotation.x=-.6;});
 for(var sl=0;sl<6;sl++)
  bx(n,0,.34,-1.45+sl*.58,1.55,.1,.42,wood);
 bx(n,0,.85,-.2,1.5,.85,1.15,ice);
 bx(n,0,1.36,-.2,1.58,.16,1.22,wood);
 segment(n,[-.5,.4,1.6],[-.2,.95,2.7],.04,iron);
 segment(n,[.5,.4,1.6],[.2,.95,2.7],.04,iron);
 return n;}
function barrelsFor(food){var n=Number(food)||0;
 return n>=46?12:n>=41?11:n>=36?10:n>=31?9:
  n>=27?8:n>=23?7:n>=19?6:n>=15?5:
  n>=11?4:n>=8?3:n>=5?2:n>=2?1:0;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r106yard",scene);
 var wood=mat("r106y_wood","#7a5c3a"),
  darkWood=mat("r106y_dwood","#4c3a28"),
  steel=mat("r106y_steel","#6a7370"),
  iron=mat("r106y_iron","#2e3436"),
  olive=mat("r106y_olive","#596348"),
  sage=mat("r106y_sage","#8da77c"),
  cream=mat("r106y_cream","#e3dcc4"),
  canvas=mat("r106y_canvas","#8a7f63"),
  gravel=mat("r106y_gravel","#5d5a52"),
  brick=mat("r106y_brick","#6e4a3a"),
  snow=mat("r106y_stave","#a8895c"),
  slate=mat("r106y_slate","#3d5a63");
 S.iceMat=mat("r106y_water","#3d6a72","#000000");
 S.glowMat=mat("r106y_glow","#e8a05a","#000000");
 bx(g,0,.07,0,22,.14,16,gravel);
 bx(g,0,.16,2.8,17,.06,7.5,snow);
 /* cooperage: thick walls, steep slate roof, low door */
 bx(g,0,2.6,-6.2,14,5.2,.4,brick);
 [-7,7].forEach(function(x){
  bx(g,x,2.6,-3.4,.4,5.2,6,wood);});
 bx(g,-4.6,2.6,-.6,4.8,5.2,.35,wood);
 bx(g,4.6,2.6,-.6,4.8,5.2,.35,wood);
 bx(g,0,4.35,-.6,4.4,1.7,.35,darkWood);
 bx(g,0,1.35,-.55,2.2,2.7,.18,iron);
 bx(g,.75,1.35,-.42,.12,.5,.1,steel);
 for(var rp=0;rp<8;rp++){
  var roof=bx(g,-6.1+rp*1.75,6.05,-3.4,1.9,.16,7.6,
   rp%2?slate:iron);
  roof.rotation.z=rp<4?.34:-.34;
  roof.position.y=5.55+Math.min(rp,7-rp)*.42;}
 bx(g,0,7.35,-3.4,1.2,.35,7.8,darkWood);
 for(var vt=0;vt<5;vt++)
  bx(g,-4.8+vt*2.4,3.9,-.38,.7,.9,.1,slate);
 bx(g,-5.2,3.1,-.38,1.5,1.2,.1,S.glowMat);
 bx(g,5.2,3.1,-.38,1.5,1.2,.1,S.iceMat);
 /* sawdust piles and shovels by the door */
 for(var sd=0;sd<6;sd++)
  cy(g,-8.6+(sd%3)*1.7,.5,1.2+Math.floor(sd/3)*1.7,
   1.6,1,sd%2?canvas:cream,10,.35);
 segment(g,[2.1,.1,.4],[2.75,1.5,.1],.05,wood);
 bx(g,2.05,.18,.45,.42,.36,.06,steel,.4);
 /* twelve barrels in two rows track food stores */
 S.blocks=[];
 for(var v=0;v<12;v++){
  var vx=-8.4+(v%6)*3.35,vz=v<6?3.4:6.2;
  S.blocks.push(iceBlock(g,vx,vz,S.iceMat,snow,v));}
 sledge(g,8.9,4.6,-.5,wood,iron,S.iceMat);
 for(var br=0;br<6;br++){
  cy(g,-9.4+(br%3)*1.35,.62,-3.4+Math.floor(br/3)*1.55,
   1.05,1.24,br%2?wood:olive,12);
  cy(g,-9.4+(br%3)*1.35,1.28,-3.4+Math.floor(br/3)*1.55,
   1.12,.1,iron,12);}
 for(var fp=0;fp<13;fp++)
  bx(g,-10.4+fp*1.74,.55,8.2,.13,1.1,.13,
   fp%2?olive:wood);
 bx(g,0,1.02,8.2,21,.09,.09,wood);
 /* ch2: ice saw bench, block tongs, second sledge */
 var st2=stageNode(g,"r106yard_ch2");
 bx(st2,-6.2,.55,-1.8,3.2,.18,1.3,wood);
 [-1.35,1.35].forEach(function(o){
  bx(st2,-6.2+o,.28,-1.8,.16,.56,1.1,darkWood);});
 bx(st2,-6.7,1.05,-1.8,1.7,.8,1.05,S.iceMat);
 var blade=cy(st2,-5.35,1.25,-1.8,1.15,.07,steel,20);
 blade.rotation.z=Math.PI/2;
 bx(st2,-5.35,1.95,-1.8,.18,.7,.5,iron);
 segment(st2,[-5.35,2.25,-1.8],[-4.55,2.6,-1.8],.05,steel);
 cy(st2,-4.5,2.64,-1.8,.15,.15,wood,8);
 for(var tg=0;tg<4;tg++){
  segment(st2,[3.4+tg*.8,1.7,-.2],[3.15+tg*.8,.55,.35],
   .035,iron);
  segment(st2,[3.4+tg*.8,1.7,-.2],[3.65+tg*.8,.55,.35],
   .035,iron);}
 bx(st2,4.6,1.85,-.2,3.4,.1,.1,wood);
 sledge(st2,-8.8,6.4,.9,wood,iron,S.iceMat);
 for(var pk=0;pk<7;pk++)
  bx(st2,-2.6+pk*.85,.42,.9,.62,.72,.62,
   pk%2?canvas:olive,pk*.2);
 S.yardStages[2]=st2;
 /* ch3: lit sign, lanterns, meltwater channel, hoist */
 var st3=stageNode(g,"r106yard_ch3");
 S.signMat=mat("r106y_sign","#c8b98a","#000000");
 bx(st3,0,5.05,-.3,7.4,.85,.14,darkWood);
 for(var lt=0;lt<9;lt++)
  bx(st3,-3+lt*.75,5.05,-.2,.46,.5,.05,S.signMat);
 [-3.1,3.1].forEach(function(x){
  bx(st3,x,3.2,-.1,.14,1.7,.14,iron);
  bx(st3,x,4.2,-.1,.4,.52,.4,S.glowMat);
  bx(st3,x,4.55,-.1,.54,.12,.54,iron);});
 bx(st3,0,.12,1.55,13,.1,.85,
  mat("r106y_water","#24383e"));
 for(var ch=0;ch<9;ch++)
  bx(st3,-5.6+ch*1.4,.22,1.55,.9,.08,.5,S.iceMat,ch*.15);
 bx(st3,8.4,2.7,1.4,.16,5.4,.16,steel);
 segment(st3,[8.4,5.2,1.4],[6.6,4.4,2.6],.07,steel);
 segment(st3,[6.85,4.5,2.45],[6.85,2.7,2.45],.03,iron);
 bx(st3,6.85,2.25,2.45,1.35,.75,1,S.iceMat);
 segment(st3,[8.4,4.8,1.4],[9.7,.4,.4],.03,iron);
 cy(st3,-8.9,.8,-.6,1.35,1.6,iron,14);
 cy(st3,-8.9,1.66,-.6,1.42,.12,snow,14);
 S.yardStages[3]=st3;
 /* ch4: cold-store hut, insulated crates, rack */
 var st4=stageNode(g,"r106yard_ch4");
 bx(st4,9.4,1.5,-4.6,3.2,3,3.6,olive);
 var st4roof=bx(st4,9.4,3.2,-4.6,3.6,.35,4,iron);
 st4roof.rotation.z=-.1;
 bx(st4,9.4,1.3,-2.75,1.2,2.4,.12,darkWood);
 bx(st4,8.3,2.2,-2.75,.8,.9,.1,S.glowMat);
 for(var cr=0;cr<8;cr++)
  bx(st4,-9.6+(cr%4)*1.55,.55+Math.floor(cr/4)*1.05,
   -6.4,1.35,.95,1.15,cr%2?canvas:cream,cr*.12);
 bx(st4,-3.4,.5,8.9,5.6,.14,1.1,wood);
 for(var hk=0;hk<8;hk++){
  segment(st4,[-5.8+hk*.7,1.9,8.9],[-5.8+hk*.7,1.15,8.9],
   .03,iron);
  bx(st4,-5.8+hk*.7,.85,8.9,.4,.55,.5,
   hk%2?cream:sage);}
 bx(st4,-3.4,2.05,8.9,5.8,.1,.1,darkWood);
 [-6.1,-.7].forEach(function(x){
  bx(st4,x,1.05,8.9,.14,2.1,.14,darkWood);});
 iceBlock(st4,5.8,8.8,S.iceMat,snow,7);
 S.yardStages[4]=st4;
 /* ch5: beacon mast, banner line, frost beds */
 var st5=stageNode(g,"r106yard_ch5");
 S.beaconMat=mat("r106y_beacon","#f2d49a","#000000");
 bx(st5,-10.2,3.4,-6.4,.16,6.8,.16,steel);
 bx(st5,-10.2,7.05,-6.4,.55,.55,.55,S.beaconMat);
 bx(st5,-10.2,7.42,-6.4,.72,.12,.72,iron);
 segment(st5,[-10.2,6.4,-6.4],[6.8,5.7,-.4],.018,iron);
 var banners=[canvas,olive,cream,sage,snow,slate];
 for(var bn=0;bn<9;bn++){
  var t=bn/8;
  bx(st5,-9.5+t*15.6,6.05-t*.62,-6.1+t*5.4,
   .55,.78,.04,banners[bn%banners.length],.42);}
 bx(st5,7.4,.3,7.6,5.2,.6,2.4,darkWood);
 for(var gd=0;gd<12;gd++){
  cy(st5,5.5+(gd%6)*.78,.85,7.05+Math.floor(gd/6)*1.1,
   .34,.75,gd%2?sage:snow,7,.1);
  cy(st5,5.5+(gd%6)*.78,.55,7.05+Math.floor(gd/6)*1.1,
   .44,.24,darkWood,8);}
 cy(st5,-1.6,1.1,9.2,.85,1.1,cream,12);
 S.yardStages[5]=st5;
 g.position.set(224,0,128);g.rotation.y=.38;
 finish(g,true);S.yard=g;refreshYard();}
function refreshYard(forceWater,forceChapter){
 if(!S.yard)return {parts:0,barrels:0};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 var food=forceWater!=null?forceWater:resNow("water");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);});
 var blocks=barrelsFor(food);
 S.blocks.forEach(function(s,i){
  s.setEnabled(i<blocks)});
 S.yardChapter=chapter;S.barrelsOn=blocks;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,barrels:blocks,
  chapter:chapter};}
function pine(parent,x,y,z,scale,trunk,leaf){
 var n=stageNode(parent,"r106pine");
 n.position.set(x,y,z);n.scaling.setAll(scale);
 cy(n,0,1.6,0,.42,3.2,trunk,8);
 cy(n,0,4.2,0,2.6,3.4,leaf,9,.5);
 cy(n,0,6.1,0,1.8,2.8,leaf,9,.28);
 cy(n,0,7.7,0,1.1,2.2,leaf,9,.1);
 return n;}
function buildLand(){
 if(S.land||!window.scene)return;
 var g=new BABYLON.TransformNode("r106land",scene);
 var stone=mat("r106l_stone","#8b8578"),
  darkStone=mat("r106l_dstone","#4c4a44"),
  steel=mat("r106l_steel","#6a7370"),
  iron=mat("r106l_iron","#2e3436"),
  slate=mat("r106l_slate","#3d5a63"),
  olive=mat("r106l_olive","#596348"),
  leaf=mat("r106l_leaf","#44543e"),
  trunk=mat("r106l_trunk","#4c3a28"),
  rust=mat("r106l_rust","#9a4a32"),
  cream=mat("r106l_cream","#ddd6c2"),
  canvas=mat("r106l_canvas","#8a7f63"),
  water=mat("r106l_water","#24383e"),
  foam=mat("r106l_foam","#9db3ad"),
  asphalt=mat("r106l_asphalt","#35373a"),
  wood=mat("r106l_wood","#7a5c3a");
 S.winMat=mat("r106l_win","#e8a05a","#000000");
 S.lampMat=mat("r106l_lamp","#f2d49a","#000000");
 /* tidal barrage: reservoir behind, river below */
 bx(g,0,.3,-34,150,.6,52,water);
 bx(g,0,.68,-34,144,.18,44,mat("r106l_water2","#2c444a"));
 bx(g,0,.3,34,150,.6,52,water);
 for(var wv=0;wv<24;wv++){
  bx(g,-66+wv*5.7,.82,-34+(wv%5-2)*7,
   4.8+(wv%3)*1.7,.13,.55,foam,(wv%4)*.12);
  bx(g,-66+wv*5.7,.82,38+(wv%4-1.5)*8,
   4.2+(wv%3)*1.5,.13,.5,foam,(wv%3)*.14);}
 /* curved gravity wall in stepped segments */
 for(var sg=0;sg<13;sg++){
  var sx=-54+sg*9, bow=Math.cos((sg-6)/6*Math.PI/2)*7;
  var seg=bx(g,sx,11,bow,9.4,22,7,sg%2?stone:darkStone);
  seg.rotation.y=(sg-6)*-.045;
  var crest=bx(g,sx,22.5,bow,9.4,1,8.6,asphalt);
  crest.rotation.y=(sg-6)*-.045;
  bx(g,sx,17.5,bow+3.65,8.6,.5,.35,darkStone);
  bx(g,sx,12.5,bow+3.65,8.6,.5,.35,darkStone);
  bx(g,sx,7.5,bow+3.65,8.6,.5,.35,darkStone);}
 /* buttresses down the downstream face */
 for(var bt=0;bt<9;bt++){
  var bxX=-48+bt*12;
  var but=bx(g,bxX,8,7.5,3.2,16,8,stone);
  but.rotation.x=.18;
  bx(g,bxX,1.2,11.5,4.4,2.4,5,darkStone);}
 /* spillway gates with hoist towers and chutes */
 for(var gt=0;gt<7;gt++){
  var gx=-36+gt*12;
  bx(g,gx,19.2,3.9,8.6,4.6,.5,rust);
  for(var rb=0;rb<5;rb++)
   bx(g,gx-3.2+rb*1.6,19.2,4.22,.28,4.4,.14,iron);
  [-4.6,4.6].forEach(function(o){
   bx(g,gx+o,24.6,2.5,.7,4.4,.7,steel);});
  bx(g,gx,26.9,2.5,10.4,.6,1.4,iron);
  segment(g,[gx-2.6,26.6,2.5],[gx-2.6,21.6,3.9],.05,iron);
  segment(g,[gx+2.6,26.6,2.5],[gx+2.6,21.6,3.9],.05,iron);
  var chute=bx(g,gx,9,9.5,7.6,17,.5,slate);
  chute.rotation.x=.42;
  bx(g,gx,1.1,16.5,8.4,.5,7,foam);
  bx(g,gx,1.5,15,6.4,.4,3.4,water);}
 /* crest road lamps and railings */
 for(var lp=0;lp<12;lp++){
  var lx=-52+lp*9.5;
  bx(g,lx,25.4,-2.6,.16,5,.16,iron);
  bx(g,lx,28.15,-2.6,.5,.62,.5,S.lampMat);
  bx(g,lx,28.6,-2.6,.64,.14,.64,iron);
  bx(g,lx,23.6,4.1,.11,1.3,.11,steel);}
 bx(g,0,24.25,4.1,118,.09,.09,steel);
 bx(g,0,23.75,4.1,118,.06,.06,steel);
 for(var ds=0;ds<14;ds++)
  bx(g,-55+ds*8.5,23.06,.6,2.4,.07,.36,cream);
 /* powerhouse at the toe, lit windows, penstocks */
 bx(g,0,4.5,20,64,9,12,cream);
 var phRoof=bx(g,0,9.6,20,66,.8,13.4,slate);
 phRoof.rotation.z=.03;
 for(var wn=0;wn<12;wn++){
  bx(g,-28+wn*5.1,6.2,26.08,3.1,3.4,.14,
   wn%2?S.winMat:slate);
  bx(g,-28+wn*5.1,2.4,26.08,2.2,2.4,.14,darkStone);}
 for(var ps=0;ps<6;ps++){
  var px=-27.5+ps*11;
  segment(g,[px,20,4],[px,9.5,17],1.5,steel);
  cy(g,px,20.6,3.4,2.1,1.4,rust,14);
  bx(g,px,10.3,17.5,2.6,1.2,2.6,iron);}
 [-36,36].forEach(function(x){
  bx(g,x,13,8,7,26,9,stone);
  bx(g,x,27,8,8,1.2,10,darkStone);
  bx(g,x,23.5,12.6,3.4,4,.16,S.winMat);
  bx(g,x,29.2,8,.15,3.4,.15,steel);
  bx(g,x,31.2,8,.55,.55,.55,S.lampMat);});
 /* abutments, shore rocks, pines, crates */
 [-1,1].forEach(function(side){
  bx(g,side*66,9,0,22,18,34,mat("r106l_bank","#565a4c"));
  bx(g,side*66,18.6,0,22,1.2,36,olive);
  for(var rk=0;rk<8;rk++){
   var rock=bx(g,side*(56+(rk%2)*2.4),1.4+(rk%3)*.6,
    26+rk*4.6,4,2.4+(rk%3),3.6,
    rk%2?stone:darkStone,rk*.4);
   rock.rotation.z=(rk%3-1)*.13;}});
 for(var pi=0;pi<14;pi++)
  pine(g,-72+(pi%7)*5+(pi>6?112:0),18.8,
   pi%2?13:-13,.85+(pi%4)*.17,trunk,leaf);
 for(var ci=0;ci<8;ci++)
  bx(g,-44+(ci%4)*2.3,1.1+Math.floor(ci/4)*1.25,
   30+(ci%2)*2.4,1.9,1.15,1.7,ci%2?canvas:wood,ci*.15);
 for(var bl=0;bl<7;bl++){
  cy(g,38+bl*1.6,1.05,30+(bl%2)*2.2,
   1.05,1.25,bl%2?olive:rust,12);
  cy(g,38+bl*1.6,1.72,30+(bl%2)*2.2,
   1.12,.1,iron,12);}
 g.position.set(512,0,-72);g.rotation.y=-.62;
 finish(g,true);S.land=g;
 S.landParts=g.getChildMeshes().length;}

function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r106kit",scene);
 g.parent=truck;
 var steel=mat("r106t_steel","#454e4a"),
  iron=mat("r106t_iron","#2e3436"),
  olive=mat("r106t_olive","#596348"),
  amber=mat("r106t_amber","#c8b98a"),
  cream=mat("r106t_cream","#ddd6c2"),
  slate=mat("r106t_slate","#3d5a63"),
  rust=mat("r106t_rust","#9a4a32"),
  canvas=mat("r106t_canvas","#8a7f63"),
  snow=mat("r106t_ash","#8b8d88"),
  wood=mat("r106t_wood","#7a5c3a");
 /* ch6: ram blade blade on the nose, hydraulic arms,
    marker poles, work lamps */
 var st6=stageNode(g,"r106kit_ch6");
 S.kitLampMat=mat("r106t_lamp","#f2d49a","#000000");
 for(var pb=0;pb<7;pb++){
  var px=-1.62+pb*.54;
  var blade=bx(st6,px,.72,3.18,.56,1.25,.12,
   pb%2?rust:amber);
  blade.rotation.x=-.22;blade.rotation.y=(pb-3)*.09;
  bx(st6,px,.16,3.32,.56,.18,.2,iron);
  bx(st6,px,1.32,3.05,.56,.14,.16,steel);}
 [-.95,.95].forEach(function(x){
  segment(st6,[x,.55,2.45],[x*.8,.7,3.05],.11,steel);
  segment(st6,[x,1.05,2.4],[x*.8,1.15,3.0],.07,iron);
  cy(st6,x*.8,.92,2.78,.2,.62,amber,10);
  bx(st6,x*1.72,1.85,3.15,.05,1.7,.05,amber);
  bx(st6,x*1.72,2.72,3.15,.16,.16,.16,rust);
  bx(st6,x,1.72,2.62,.36,.24,.08,S.kitLampMat);
  segment(st6,[x,1.55,2.55],[x,1.3,2.4],.04,steel);});
 bx(st6,0,.95,2.72,.7,.55,.5,iron);
 var ram=cy(st6,0,1.05,2.95,.24,.6,steel,12);
 ram.rotation.x=Math.PI/2;
 for(var ws=0;ws<5;ws++)
  bx(st6,-.5+ws*.25,1.38,3.14,.16,.3,.05,
   ws%2?amber:iron);
 bx(st6,0,.42,3.42,3.5,.16,.3,snow);
 S.kitStages[6]=st6;
 /* ch7: salt spreader on the tailgate, spinner disc,
    salt load, shovels, tyre chains, beacon bar */
 var st7=stageNode(g,"r106kit_ch7");
 bx(st7,0,1.55,-2.95,1.7,1.15,.85,olive);
 bx(st7,0,2.2,-2.95,1.86,.16,1,iron);
 cy(st7,0,2.42,-2.95,1.25,.34,snow,14,.8);
 [-.62,.62].forEach(function(x){
  segment(st7,[x,1.15,-2.6],[x,1.5,-2.95],.06,steel);
  bx(st7,x,1.55,-3.42,.3,.5,.06,amber);});
 var spinner=cy(st7,0,.72,-3.35,.95,.12,steel,16);
 for(var vn=0;vn<8;vn++){
  var va=vn/8*Math.PI*2;
  bx(st7,Math.cos(va)*.34,.84,-3.35+Math.sin(va)*.34,
   .3,.12,.09,rust,-va);}
 segment(st7,[0,1.0,-3.1],[0,.8,-3.35],.09,iron);
 bx(st7,0,.3,-3.7,2.6,.14,1.1,snow);
 [-1.18,1.18].forEach(function(x){
  segment(st7,[x,.35,-2.2],[x,1.75,-2.05],.045,wood);
  bx(st7,x,.28,-2.24,.4,.5,.06,steel,.15);
  bx(st7,x,1.85,-2.03,.3,.1,.08,iron);});
 [[-.95,1.6],[.95,1.6],[-.95,-1.6],[.95,-1.6]]
 .forEach(function(w){
  for(var lk=0;lk<10;lk++){
   var la=lk/10*Math.PI*2;
   bx(st7,w[0]+(w[0]<0?-.2:.2),
    .46+Math.sin(la)*.5,w[1]+Math.cos(la)*.5,
    .07,.16,.16,steel,la);}});
 bx(st7,0,2.22,.45,1.5,.16,.34,iron);
 [-.5,0,.5].forEach(function(x){
  bx(st7,x,2.42,.45,.34,.26,.3,S.kitLampMat);});
 bx(st7,-1.28,.95,-.4,.3,.85,1.2,slate);
 bx(st7,-1.28,1.44,-.4,.34,.1,1.26,iron);
 bx(st7,1.28,.95,-.4,.3,.85,1.2,canvas);
 bx(st7,1.46,1.05,-.4,.05,.2,.55,amber);
 segment(st7,[-1.05,2.0,-1.9],[1.05,2.0,-1.9],.018,iron);
 for(var fj=0;fj<7;fj++)
  bx(st7,-.96+fj*.32,1.8,-1.9,.23,.38,.03,
   fj%2?slate:amber,fj*.3);
 S.kitStages[7]=st7;
 finish(g,false);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,plow:false,spreader:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[6])S.kitStages[6].setEnabled(chapter>=6);
 if(S.kitStages[7])S.kitStages[7].setEnabled(chapter>=7);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  plow:chapter>=6,spreader:chapter>=7,
  chapter:chapter};}
function genReadout(type,dist){
 if(type!=="generator")return null;
 dist=Math.max(0,Number(dist)||0);
 var band=dist<=5?"close":dist<=14?"good":"far";
 var text=band==="close"?
  "generator · "+Math.round(dist)+
   "m from the core, cable runs short and hot, loads trip":
  band==="good"?
  "generator · "+Math.round(dist)+
   "m from the core, floodlights and turrets share the feed":
  "generator · "+Math.round(dist)+
   "m from the core, far out, voltage sags at the wall";
 return {band:band,dist:Math.round(dist),text:text};}
function genEl(){
 var el=document.getElementById("r106gen");
 if(!el){el=document.createElement("div");
  el.id="r106gen";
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
function genTick(){
 var el=genEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.shock&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var dist=Math.hypot((ghost.x||0)-4,(ghost.z||0)+3);
 var r=genReadout(ghost.type,dist);
 if(!r){el.style.opacity="0";return}
 var colour=r.band==="close"?"#bc5146":
  r.band==="good"?"#d4b96a":"#8da77c";
 var html="<b style='color:"+colour+"'>Generator</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastGenHTML){
  el.innerHTML=html;S.lastGenHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x-224,PL.z-128);
  var cy2=dy>230;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.land){var dt=Math.hypot(PL.x-512,PL.z+72);
  var ct=dt>660;if(ct!==S.landCulled){
   S.landCulled=ct;
   S.land.setEnabled(!ct);}}}
function yardTick(now){
 var dark=isDark()&&!extrasOff();
 if(S.glowMat)S.glowMat.emissiveColor=
  dark?new BABYLON.Color3(.62,.32,.1):
  new BABYLON.Color3(.24,.12,.04);
 if(S.iceMat)S.iceMat.emissiveColor=
  dark?new BABYLON.Color3(.1,.18,.2):
  new BABYLON.Color3(.03,.06,.07);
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
 var d=Math.hypot(PL.x-224,PL.z-128);
 if(d<18&&now-S.lastSoundAt>30000){
  S.lastSoundAt=now;
  playSample("hitwood",clamp(.16-d*.006,.04,.16));}
 var dt=Math.hypot(PL.x-512,PL.z+72);
 if(dt<170&&now-S.lastLandAt>34000){
  S.lastLandAt=now;
  playSample("waves",clamp(.18-dt*.001,.04,.18));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)genTick();}
 catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF105&&
      DF105.state().ready))return;
 S.ready=true;
 buildYard();buildLand();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.land)buildLand();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF106B={refreshYard:refreshYard,
 barrelsFor:barrelsFor,refreshKit:refreshKit,
 genReadout:genReadout,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","shock","kitOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();},
 state:function(){return {ready:S.ready,
  yard:!!S.yard,yardParts:S.yardParts,
  yardChapter:S.yardChapter,barrelsOn:S.barrelsOn,
  yardCulled:S.yardCulled,land:!!S.land,
  landParts:S.landParts,landCulled:S.landCulled,
  kit:!!S.kit,kitParts:S.kitParts,
  kitChapter:S.kitChapter,errors:S.errors};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 106 wiring: panel section, R106 save trailer,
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
function aState(){try{return window.DF106A?DF106A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF106B?DF106B.state():{}}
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
 "~R99~","~R100~","~R101~","~R102~","~R103~","~R104~",
 "~R105~","~R106~"];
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
 var finalOk=false,tail=code.split("~R106~");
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
 return "<div id='"+idPrefix+"106' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>EIGHTEENTH MORNING · COOPERAGE "+
  "· TIDAL BARRAGE · ROUND 106</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Eighteenth-morning plate "+
  (a.morning?"ON":"OFF")+
  " · shown "+(a.morningShown||0)+" eighteenth mornings"+
  (a.lastMorningText?" · "+esc(a.lastMorningText):"")+
  (a.morningVisible?", showing now":"")+"<br>"+
  "Day-eighteen checkpoint "+
  (a.eighteenDay?"ON":"OFF")+" · "+
  (a.eighteenSaves||0)+" saved, first light of day 18"+
  (a.eighteenPending?", one pending":"")+"<br>"+
  "Laptop gamepad guard "+
  (a.devGuard?"ON":"OFF")+
  " · "+(a.devSaves||0)+" gamepad checkpoints"+
  (a.lastDevText?"<br>"+esc(a.lastDevText):"")+
  "<br>Chapter cooperage chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.barrelsOn||0)+
  "/12 barrels stacked (water)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Tidal barrage far horizon · "+
  (b.landParts||0)+" parts, sluice gates, turbine ducts, "+
  "turbine hall, beacon "+(a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, ram blade at chapter 6, "+
  "ash spreader and tow chains at 7, now chapter "+
  Math.max(1,b.kitChapter||1)+"<br>"+
  "Generator whisper "+
  (a.shock?"ON":"OFF")+
  " while placing a generator<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r106='morning'>Morning plate "+
  (a.morning?"off":"on")+"</button>"+
  "<button data-r106='eighteenDay'>Day-eighteen checkpoint "+
  (a.eighteenDay?"off":"on")+"</button>"+
  "<button data-r106='devGuard'>Gamepad guard "+
  (a.devGuard?"off":"on")+"</button>"+
  "<button data-r106='sounds'>Cooperage sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r106='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r106='shock'>Generator whisper "+
  (a.shock?"off":"on")+"</button>"+
  "<button data-r106='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r106='copyreport'>Copy round 106 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r106]").forEach(
  function(btn){var act=btn.getAttribute("data-r106");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="copyreport"){
     if(window.DF106A)DF106A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF106A)DF106A.setPrefs(next);
    if(window.DF106B)DF106B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"106"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"106");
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
  eighteenDay:!!a.eighteenDay,
  devGuard:!!a.devGuard,
  sounds:!!a.sounds,beacon:!!a.beacon,
  shock:!!a.shock,kitOn:!!a.kitOn,
  eighteenSaves:a.eighteenSaves||0,
  morningShown:a.morningShown||0,
  devSaves:a.devSaves||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF106A)DF106A.setPrefs(data);
 if(window.DF106B)DF106B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF105&&DF105.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R106~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R106~");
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
     "the Round 106 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF105&&
      DF105.state().ready&&window.DF106A&&window.DF106B&&
      DF106B.state().ready))return;
 S.ready=true;
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF106A)DF106A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest106/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("eighteenth-morning-plate",function(){
  var food=DF106A.morningDecision(18,"day",20,2,40,20,
   true,false);
  var water=DF106A.morningDecision(18,"day",20,40,2,20,
   true,false);
  var meds=DF106A.morningDecision(18,"day",20,40,40,1,
   true,false);
  var full=DF106A.morningDecision(18,"day",20,40,40,20,
   true,false);
  var late=DF106A.morningDecision(18,"day",140,40,40,20,
   true,false);
  var day17=DF106A.morningDecision(17,"day",20,40,40,20,
   true,false);
  var night=DF106A.morningDecision(18,"night",20,40,40,20,
   true,false);
  return food.show&&water.show&&meds.show&&
   full.show&&
   food.title.indexOf("Ammo")>=0&&
   water.title.indexOf("Scrap")>=0&&
   meds.title.indexOf("Fuel")>=0&&
   !late.show&&!day17.show&&!night.show?
   "Day 17 morning only, food, water and meds "+
   "read in the title, then it leaves":false;});
 step("day-eighteen-checkpoint",function(){
  var dawn=DF106A.eighteenDecision(18,"day",false,true,
   false,false);
  var again=DF106A.eighteenDecision(18,"day",true,true,
   false,false);
  var before=DF106A.eighteenDecision(17,"day",false,true,
   false,false);
  var night=DF106A.eighteenDecision(18,"night",false,true,
   false,false);
  var busy=DF106A.eighteenDecision(18,"day",false,true,
   false,true);
  var susp=DF106A.eighteenDecision(18,"day",false,true,
   true,false);
  return dawn.save&&!again.save&&!before.save&&
   !night.save&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone?
   "once at first light of day 18, "+
   "busy and suspended postpone":false;});
 step("laptop-gamepad-guard",function(){
  var none=DF106A.padDecision(false,true,false,
   false,true,9999);
  var swapped=DF106A.padDecision(true,true,false,
   false,true,9999);
  var busy=DF106A.padDecision(true,true,false,
   true,true,9999);
  var susp=DF106A.padDecision(true,true,true,
   false,true,9999);
  var recent=DF106A.padDecision(true,true,false,
   false,true,60);
  var off=DF106A.padDecision(true,true,false,
   false,false,9999);
  var menu=DF106A.padDecision(true,false,false,
   false,true,9999);
  return !none.save&&swapped.save&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone&&
   !recent.save&&!off.save&&!menu.save?
   "checkpoints on a controller disconnect, "+
   "busy and suspended postpone":false;});
 step("chapter-cooperage",function(){
  var f1=DF106B.refreshYard(0,1);
  var f3=DF106B.refreshYard(19,3);
  var f5=DF106B.refreshYard(50,5);
  DF106B.refreshYard();
  var b=DF106B.state();
  return b.yard&&f5.parts>=170&&
   f1.barrels===0&&f3.barrels===6&&f5.barrels===12&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   f5.parts+" parts at full stores, barrels "+
   "track food 0/6/12, chapters 2-5 add stages":
   false;});
 step("tidal-barrage",function(){
  var b=DF106B.state();
  return b.land&&b.landParts>=240?
   b.landParts+" parts far horizon, spillway gates, "+
   "penstocks, turbine hall and crest lamps":false;});
 step("truck-kit",function(){
  var t1=DF106B.refreshKit(1);
  var t6=DF106B.refreshKit(6);
  var t7=DF106B.refreshKit(7);
  DF106B.refreshKit();
  var b=DF106B.state();
  return b.kit&&b.kitParts>=50&&
   !t1.plow&&t6.plow&&!t6.spreader&&t7.spreader&&
   t7.parts>t6.parts&&t6.parts>t1.parts?
   b.kitParts+" parts on the truck; ram blade "+
   "at chapter 6, ash spreader and tow chains at 7":
   false;});
 step("generator-whisper",function(){
  var close=DF106B.genReadout("generator",3);
  var good=DF106B.genReadout("generator",10);
  var far=DF106B.genReadout("generator",22);
  var wall=DF106B.genReadout("wall",10);
  return close.band==="close"&&good.band==="good"&&
   far.band==="far"&&wall===null?
   close.text+" | "+far.text+
   "; silent for other builds":false;});
 step("export-chain-r106",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R106 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r106proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 106 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 106\n"+JSON.stringify(DF106.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF106={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,morning:a.morning,
   morningVisible:a.morningVisible,
   morningShown:a.morningShown,
   eighteenSaves:a.eighteenSaves,
   devSaves:a.devSaves,
   lastDevText:a.lastDevText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,barrelsOn:b.barrelsOn,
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
/* Round 107: nineteenth-morning plate, day-nineteen
   checkpoint autosave, laptop pointer-lock guard,
   clean-HUD focus fade. DF107A. */
(function(){
"use strict";
var S={ready:false,errors:0,morning:true,
 nineteenDay:true,devGuard:true,sounds:true,
 beacon:true,shock:true,kitOn:true,focus:true,
 nineteenSaves:0,morningShown:0,devSaves:0,
 morningSince:0,wasMorning:false,morningVisible:false,
 morningCounted:false,nineteenDone:false,pendingAt:0,
 devPendingAt:0,lastDevAt:0,lastDevText:"",
 devEvent:false,devBound:false,lastMorningText:""};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r107")||"null");
 if(p){["morning","nineteenDay","devGuard","sounds",
  "beacon","shock","kitOn","focus"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["nineteenSaves","morningShown","devSaves"].forEach(
   function(k){if(typeof p[k]==="number")S[k]=p[k]});
  if(S.nineteenSaves>0)S.nineteenDone=true;}}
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
 "deadfrequency.r107",JSON.stringify({
  morning:S.morning,nineteenDay:S.nineteenDay,
  devGuard:S.devGuard,sounds:S.sounds,
  beacon:S.beacon,shock:S.shock,
  kitOn:S.kitOn,focus:S.focus,nineteenSaves:S.nineteenSaves,
  morningShown:S.morningShown,
  devSaves:S.devSaves}))}catch(e){}}
function refreshSections(){try{if(window.DF107&&
 DF107.refreshSections)DF107.refreshSections()}catch(e){}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 return r?Math.max(0,Number(r[k])||0):0;}
/* ===== nineteenth morning: food, water, meds ===== */
function morningDecision(day,phase,elapsed,food,
 water,meds,playing,busy){
 if(!playing)return {show:false,reason:"not in a run"};
 if(day!==19)return {show:false,reason:"nineteenth morning only"};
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
  title="Food low · shelves run bare";
  text="Night nineteen is long on an empty stomach. "+
   "Sweep the cannery and smokehouse today, and "+
   "cook everything that will keep.";}
 else if(water<8){
  title="Water low · barrels run dry";
  text="The rain barrels are nearly dry. Run the pump "+
   "house and boathouse, haul every full can home, "+
   "and keep a reserve by the core.";}
 else if(meds<4){
  title="Meds thin · the cabinet is bare";
  text="One bad bite without dressings ends the run. "+
   "Sweep the herb barn and apiary, and keep the "+
   "medbay stocked before dusk.";}
 else{
  title="Nineteen days standing · stores hold";
  text="Food, water and meds all hold. Walk the weak "+
   "lane, top off the turrets, and let night "+
   "nineteen break on a stocked and lit base.";}
 return {show:true,title:title,text:text};}
function morningEl(){
 var el=document.getElementById("r107morning");
 if(!el){el=document.createElement("div");
  el.id="r107morning";el.setAttribute("aria-hidden","true");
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
 var inMorning=playing&&G.day===19&&G.phase==="day";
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
  "font-size:13px'>Nineteenth morning · "+
  esc(d.title)+"</b><br>"+esc(d.text);
 if(el.innerHTML!==html)el.innerHTML=html;
 if(!S.morningCounted){
  S.morningCounted=true;S.morningShown++;
  S.lastMorningText=d.title;storePrefs();
  playSample("static",.06);}
 el.style.opacity=".94";S.morningVisible=true;}
/* ===== day-nineteen checkpoint ===== */
function nineteenDecision(day,phase,already,playing,
 suspended,busy){
 day=Math.max(0,Number(day)||0);
 if(!playing)return {save:false,reason:"not in a run"};
 if(day!==19)
  return {save:false,reason:"nineteenth morning only"};
 if(phase!=="day")
  return {save:false,reason:"checkpoint at first light"};
 if(already)return {save:false,
  reason:"day-nineteen checkpoint already saved"};
 if(suspended)return {save:false,postpone:true,
  reason:"checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"checkpoint postponed, sheet or modal open"};
 return {save:true,reason:"nineteen days standing, "+
  "checkpoint at first light"};}
function suspendedNow(){
 try{return !!(window.DF42&&
  DF42.state().suspended)}catch(e){return false}}
function nineteenTick(){
 if(!(window.G&&G.playing))return;
 if(G.day<19)S.nineteenDone=false;
 var busy=!!(G.sheetOpen||G.modalOpen);
 var suspended=suspendedNow();
 var now=Date.now();
 var d=nineteenDecision(G.day,G.phase,S.nineteenDone,
  true,suspended,busy);
 if(!S.nineteenDay){S.pendingAt=0;return;}
 if(d.save&&!S.pendingAt)S.pendingAt=now+2500;
 if(S.pendingAt&&now>=S.pendingAt){
  var d2=nineteenDecision(G.day,G.phase,S.nineteenDone,
   true,suspended,busy);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("day-nineteen")!==false)}catch(e){ }
   if(ok){S.nineteenSaves++;S.nineteenDone=true;
    S.pendingAt=0;playSample("static",.12);
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+3000;
  else S.pendingAt=0;}}
/* ===== laptop pointer-lock guard: the cursor escapes mid-run (alt-tab, system
   dialog, a stray Esc) and aim is gone, so
   checkpoint once on pointer-lock loss,
   at most once every ten minutes. */
function lockDecision(eventSeen,playing,suspended,
 busy,enabled,sinceLastSec){
 if(!enabled)return {save:false,reason:"guard off"};
 if(!playing)return {save:false,reason:"not in a run"};
 if(!eventSeen)return {save:false,
  reason:"pointer lock held"};
 if(sinceLastSec<600)return {save:false,
  reason:"pointer-lock checkpoint saved recently"};
 if(suspended)return {save:false,postpone:true,
  reason:"pointer-lock checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"pointer-lock checkpoint postponed, sheet or modal open"};
 return {save:true,
  reason:"pointer lock lost, checkpoint saved"};}
function bindDevice(){
 if(S.devBound)return;S.devBound=true;
 try{window.addEventListener(
   "pointerlockchange",function(){
   if(!document.pointerLockElement)S.devEvent=true;});}
 catch(e){}}
function devTick(){
 bindDevice();
 var now=Date.now();
 if(S.devEvent&&!S.devPendingAt){
  S.devEvent=false;
  var d=lockDecision(true,
   !!(window.G&&G.playing),suspendedNow(),
   !!(window.G&&(G.sheetOpen||G.modalOpen)),
   S.devGuard,(now-S.lastDevAt)/1000);
  if(d.save||d.postpone)S.devPendingAt=now+800;
  return;}
 if(!S.devPendingAt||now<S.devPendingAt)return;
 var busy=!!(window.G&&(G.sheetOpen||G.modalOpen));
 var d2=lockDecision(true,
  !!(window.G&&G.playing),suspendedNow(),busy,
  S.devGuard,(now-S.lastDevAt)/1000);
 if(d2.save){var ok=false;
  try{ok=!!(window.DF42&&
   DF42.autosave("pointer-lock")!==false)}catch(e){ }
  if(ok){S.devSaves++;S.devPendingAt=0;
   S.lastDevAt=now;
   S.lastDevText="pointer lock lost mid-run";
   playSample("static",.12);
   storePrefs();refreshSections();
   if(window.toast)toast(
    "<b>Pointer lock lost.</b><br>"+
    "Checkpoint saved. Click the game to take "+
    "the cursor back when you are ready.",5600);}
  else S.devPendingAt=now+8000;}
 else if(d2.postpone)S.devPendingAt=now+3000;
 else S.devPendingAt=0;}
function copyReport(){
 var a=window.DF107A?DF107A.state():{};
 var b=window.DF107B?DF107B.state():{};
 var text="Dead Frequency round 107 report\n"+
  "Nineteenth-morning plate "+
  (a.morning?"on":"off")+", shown "+
  (a.morningShown||0)+" nineteenth mornings"+
  (a.lastMorningText?" ("+a.lastMorningText+")":"")+
  "\nDay-nineteen checkpoints saved: "+
  (a.nineteenSaves||0)+" (once, first light of day 19)"+
  "\nLaptop pointer-lock guard "+
  (a.devGuard?"on":"off")+", "+(a.devSaves||0)+
  " pointer-lock checkpoints"+
  (a.lastDevText?" ("+a.lastDevText+")":"")+
  "\nChapter kiln yard chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.barrelsOn||0)+
  "/12 brick stacks (scrap)"+
  "\nClock tower parts: "+(b.landParts||0)+
  "\nTruck kit parts: "+(b.kitParts||0)+
  ", armoured shutters at chapter 6, "+
  "roof hatch and periscope at 7"+
  "\nSandbag whisper while placing one"+
  "\nClean-HUD focus fade "+(a.focus?"on":"off")+
  " (secondary plates dim after 20s hands-off)"+
  "\nDeploy bundle prepared for GitHub Pages.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 107 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}

/* ===== clean HUD: secondary plates fade when the
   player is settled and hands-off, any input wakes
   them. Core vitals and phase stay full strength. */
function focusDecision(idleSec,playing,busy,enabled){
 if(!enabled)return {dim:false,reason:"focus fade off"};
 if(!playing)return {dim:false,reason:"not in a run"};
 if(busy)return {dim:false,reason:"sheet or modal open"};
 if(idleSec<20)return {dim:false,reason:"recent input"};
 return {dim:true,reason:"settled, plates fade"};}
function bindFocus(){
 if(S.focusBound)return;S.focusBound=true;
 S.lastInputAt=Date.now();
 ["keydown","mousedown","mousemove","wheel","touchstart"]
 .forEach(function(ev){
  try{window.addEventListener(ev,function(){
   S.lastInputAt=Date.now();},{passive:true});}
  catch(e){}});}
function focusTick(){
 bindFocus();
 var playing=!!(window.G&&G.playing&&!G.menuOrbit);
 var busy=!!(window.G&&(G.sheetOpen||G.modalOpen));
 var idle=(Date.now()-(S.lastInputAt||Date.now()))/1000;
 var d=focusDecision(idle,playing,busy,S.focus);
 if(d.dim===S.focusDim)return;
 S.focusDim=d.dim;
 document.querySelectorAll(
  "[id$='morning'],[id$='bag'],[id$='guide'],"+
  "[id$='whisper'],[id$='plate'],[id$='brief']")
 .forEach(function(el){
  el.style.transition="opacity .6s";
  el.style.filter=d.dim?"opacity(.32)":"";});}
function tick(){morningTick();nineteenTick();devTick();focusTick();}
window.DF107A={morningDecision:morningDecision,
 nineteenDecision:nineteenDecision,
 lockDecision:lockDecision,
 focusDecision:focusDecision,
 copyReport:copyReport,tick:tick,
 setPrefs:function(p){if(!p)return;
  ["morning","nineteenDay","devGuard","sounds",
   "beacon","shock","kitOn","focus"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["nineteenSaves","morningShown","devSaves"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(S.nineteenSaves>0)S.nineteenDone=true;
  if(!S.morning){var el=document.getElementById(
   "r107morning");if(el)el.style.opacity="0";}
  storePrefs();},
 state:function(){return {morning:S.morning,
  nineteenDay:S.nineteenDay,devGuard:S.devGuard,
  sounds:S.sounds,beacon:S.beacon,
  shock:S.shock,kitOn:S.kitOn,focus:S.focus,
  focusDim:!!S.focusDim,
  morningVisible:S.morningVisible,
  morningShown:S.morningShown,
  lastMorningText:S.lastMorningText||null,
  nineteenSaves:S.nineteenSaves,
  nineteenPending:!!S.pendingAt,
  devSaves:S.devSaves,
  devPending:!!S.devPendingAt,
  lastDevText:S.lastDevText||null,
  errors:S.errors};}};
})();
;
/* Round 107 continued: chapter kiln yard, clock tower,
   truck shutter kit, sandbag whisper. DF107B. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 shock:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,blocks:[],barrelsOn:-1,
 signMat:null,beaconMat:null,glowMat:null,iceMat:null,
 yardCulled:false,land:null,landParts:0,
 landCulled:false,lampMat:null,winMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 kitLampMat:null,lastBagHTML:"",lastSoundAt:0,
 lastLandAt:0,frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r107")||"null");
 if(p)["sounds","beacon","shock","kitOn"]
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
 var b=BABYLON.MeshBuilder.CreateBox("r107bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r107cy",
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
    if(m.metadata!=="r107moving")
     m.freezeWorldMatrix();}
  }catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){return m.isEnabled()}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
function iceBlock(parent,x,z,ice,snow,seed){
 var n=stageNode(parent,"r107block");
 n.position.set(x,0,z);n.rotation.y=seed*.13;
 bx(n,0,.12,0,2.1,.24,1.5,snow);
 bx(n,0,.78,0,1.9,1.1,1.3,ice);
 bx(n,0,1.42,0,1.98,.18,1.38,snow);
 bx(n,-.5,.78,.67,.5,.7,.05,snow,.2);
 bx(n,.55,1.05,.67,.42,.34,.05,ice,-.3);
 return n;}
function sledge(parent,x,z,ry,wood,iron,ice){
 var n=stageNode(parent,"r107sledge");
 n.position.set(x,0,z);n.rotation.y=ry||0;
 [-.62,.62].forEach(function(o){
  bx(n,o,.14,0,.1,.12,3.4,iron);
  var tip=bx(n,o,.34,1.82,.1,.12,.8,iron);
  tip.rotation.x=-.6;});
 for(var sl=0;sl<6;sl++)
  bx(n,0,.34,-1.45+sl*.58,1.55,.1,.42,wood);
 bx(n,0,.85,-.2,1.5,.85,1.15,ice);
 bx(n,0,1.36,-.2,1.58,.16,1.22,wood);
 segment(n,[-.5,.4,1.6],[-.2,.95,2.7],.04,iron);
 segment(n,[.5,.4,1.6],[.2,.95,2.7],.04,iron);
 return n;}
function barrelsFor(food){var n=Number(food)||0;
 return n>=46?12:n>=41?11:n>=36?10:n>=31?9:
  n>=27?8:n>=23?7:n>=19?6:n>=15?5:
  n>=11?4:n>=8?3:n>=5?2:n>=2?1:0;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r107yard",scene);
 var wood=mat("r107y_wood","#7a5c3a"),
  darkWood=mat("r107y_dwood","#4c3a28"),
  steel=mat("r107y_steel","#6a7370"),
  iron=mat("r107y_iron","#2e3436"),
  olive=mat("r107y_olive","#596348"),
  sage=mat("r107y_sage","#8da77c"),
  cream=mat("r107y_cream","#e3dcc4"),
  canvas=mat("r107y_canvas","#8a7f63"),
  gravel=mat("r107y_gravel","#5d5a52"),
  brick=mat("r107y_brick","#6e4a3a"),
  snow=mat("r107y_stave","#a8895c"),
  slate=mat("r107y_slate","#3d5a63");
 S.iceMat=mat("r107y_water","#3d6a72","#000000");
 S.glowMat=mat("r107y_glow","#e8a05a","#000000");
 bx(g,0,.07,0,22,.14,16,gravel);
 bx(g,0,.16,2.8,17,.06,7.5,snow);
 /* kiln yard: thick walls, steep slate roof, low door */
 bx(g,0,2.6,-6.2,14,5.2,.4,brick);
 [-7,7].forEach(function(x){
  bx(g,x,2.6,-3.4,.4,5.2,6,wood);});
 bx(g,-4.6,2.6,-.6,4.8,5.2,.35,wood);
 bx(g,4.6,2.6,-.6,4.8,5.2,.35,wood);
 bx(g,0,4.35,-.6,4.4,1.7,.35,darkWood);
 bx(g,0,1.35,-.55,2.2,2.7,.18,iron);
 bx(g,.75,1.35,-.42,.12,.5,.1,steel);
 for(var rp=0;rp<8;rp++){
  var roof=bx(g,-6.1+rp*1.75,6.05,-3.4,1.9,.16,7.6,
   rp%2?slate:iron);
  roof.rotation.z=rp<4?.34:-.34;
  roof.position.y=5.55+Math.min(rp,7-rp)*.42;}
 bx(g,0,7.35,-3.4,1.2,.35,7.8,darkWood);
 for(var vt=0;vt<5;vt++)
  bx(g,-4.8+vt*2.4,3.9,-.38,.7,.9,.1,slate);
 bx(g,-5.2,3.1,-.38,1.5,1.2,.1,S.glowMat);
 bx(g,5.2,3.1,-.38,1.5,1.2,.1,S.iceMat);
 /* sawdust piles and shovels by the door */
 for(var sd=0;sd<6;sd++)
  cy(g,-8.6+(sd%3)*1.7,.5,1.2+Math.floor(sd/3)*1.7,
   1.6,1,sd%2?canvas:cream,10,.35);
 segment(g,[2.1,.1,.4],[2.75,1.5,.1],.05,wood);
 bx(g,2.05,.18,.45,.42,.36,.06,steel,.4);
 /* twelve barrels in two rows track food stores */
 S.blocks=[];
 for(var v=0;v<12;v++){
  var vx=-8.4+(v%6)*3.35,vz=v<6?3.4:6.2;
  S.blocks.push(iceBlock(g,vx,vz,S.iceMat,snow,v));}
 sledge(g,8.9,4.6,-.5,wood,iron,S.iceMat);
 for(var br=0;br<6;br++){
  cy(g,-9.4+(br%3)*1.35,.62,-3.4+Math.floor(br/3)*1.55,
   1.05,1.24,br%2?wood:olive,12);
  cy(g,-9.4+(br%3)*1.35,1.28,-3.4+Math.floor(br/3)*1.55,
   1.12,.1,iron,12);}
 for(var fp=0;fp<13;fp++)
  bx(g,-10.4+fp*1.74,.55,8.2,.13,1.1,.13,
   fp%2?olive:wood);
 bx(g,0,1.02,8.2,21,.09,.09,wood);
 /* ch2: ice saw bench, block tongs, second sledge */
 var st2=stageNode(g,"r107yard_ch2");
 bx(st2,-6.2,.55,-1.8,3.2,.18,1.3,wood);
 [-1.35,1.35].forEach(function(o){
  bx(st2,-6.2+o,.28,-1.8,.16,.56,1.1,darkWood);});
 bx(st2,-6.7,1.05,-1.8,1.7,.8,1.05,S.iceMat);
 var blade=cy(st2,-5.35,1.25,-1.8,1.15,.07,steel,20);
 blade.rotation.z=Math.PI/2;
 bx(st2,-5.35,1.95,-1.8,.18,.7,.5,iron);
 segment(st2,[-5.35,2.25,-1.8],[-4.55,2.6,-1.8],.05,steel);
 cy(st2,-4.5,2.64,-1.8,.15,.15,wood,8);
 for(var tg=0;tg<4;tg++){
  segment(st2,[3.4+tg*.8,1.7,-.2],[3.15+tg*.8,.55,.35],
   .035,iron);
  segment(st2,[3.4+tg*.8,1.7,-.2],[3.65+tg*.8,.55,.35],
   .035,iron);}
 bx(st2,4.6,1.85,-.2,3.4,.1,.1,wood);
 sledge(st2,-8.8,6.4,.9,wood,iron,S.iceMat);
 for(var pk=0;pk<7;pk++)
  bx(st2,-2.6+pk*.85,.42,.9,.62,.72,.62,
   pk%2?canvas:olive,pk*.2);
 S.yardStages[2]=st2;
 /* ch3: lit sign, lanterns, meltwater channel, hoist */
 var st3=stageNode(g,"r107yard_ch3");
 S.signMat=mat("r107y_sign","#c8b98a","#000000");
 bx(st3,0,5.05,-.3,7.4,.85,.14,darkWood);
 for(var lt=0;lt<9;lt++)
  bx(st3,-3+lt*.75,5.05,-.2,.46,.5,.05,S.signMat);
 [-3.1,3.1].forEach(function(x){
  bx(st3,x,3.2,-.1,.14,1.7,.14,iron);
  bx(st3,x,4.2,-.1,.4,.52,.4,S.glowMat);
  bx(st3,x,4.55,-.1,.54,.12,.54,iron);});
 bx(st3,0,.12,1.55,13,.1,.85,
  mat("r107y_water","#24383e"));
 for(var ch=0;ch<9;ch++)
  bx(st3,-5.6+ch*1.4,.22,1.55,.9,.08,.5,S.iceMat,ch*.15);
 bx(st3,8.4,2.7,1.4,.16,5.4,.16,steel);
 segment(st3,[8.4,5.2,1.4],[6.6,4.4,2.6],.07,steel);
 segment(st3,[6.85,4.5,2.45],[6.85,2.7,2.45],.03,iron);
 bx(st3,6.85,2.25,2.45,1.35,.75,1,S.iceMat);
 segment(st3,[8.4,4.8,1.4],[9.7,.4,.4],.03,iron);
 cy(st3,-8.9,.8,-.6,1.35,1.6,iron,14);
 cy(st3,-8.9,1.66,-.6,1.42,.12,snow,14);
 S.yardStages[3]=st3;
 /* ch4: cold-store hut, insulated crates, rack */
 var st4=stageNode(g,"r107yard_ch4");
 bx(st4,9.4,1.5,-4.6,3.2,3,3.6,olive);
 var st4roof=bx(st4,9.4,3.2,-4.6,3.6,.35,4,iron);
 st4roof.rotation.z=-.1;
 bx(st4,9.4,1.3,-2.75,1.2,2.4,.12,darkWood);
 bx(st4,8.3,2.2,-2.75,.8,.9,.1,S.glowMat);
 for(var cr=0;cr<8;cr++)
  bx(st4,-9.6+(cr%4)*1.55,.55+Math.floor(cr/4)*1.05,
   -6.4,1.35,.95,1.15,cr%2?canvas:cream,cr*.12);
 bx(st4,-3.4,.5,8.9,5.6,.14,1.1,wood);
 for(var hk=0;hk<8;hk++){
  segment(st4,[-5.8+hk*.7,1.9,8.9],[-5.8+hk*.7,1.15,8.9],
   .03,iron);
  bx(st4,-5.8+hk*.7,.85,8.9,.4,.55,.5,
   hk%2?cream:sage);}
 bx(st4,-3.4,2.05,8.9,5.8,.1,.1,darkWood);
 [-6.1,-.7].forEach(function(x){
  bx(st4,x,1.05,8.9,.14,2.1,.14,darkWood);});
 iceBlock(st4,5.8,8.8,S.iceMat,snow,7);
 S.yardStages[4]=st4;
 /* ch5: beacon mast, banner line, frost beds */
 var st5=stageNode(g,"r107yard_ch5");
 S.beaconMat=mat("r107y_beacon","#f2d49a","#000000");
 bx(st5,-10.2,3.4,-6.4,.16,6.8,.16,steel);
 bx(st5,-10.2,7.05,-6.4,.55,.55,.55,S.beaconMat);
 bx(st5,-10.2,7.42,-6.4,.72,.12,.72,iron);
 segment(st5,[-10.2,6.4,-6.4],[6.8,5.7,-.4],.018,iron);
 var banners=[canvas,olive,cream,sage,snow,slate];
 for(var bn=0;bn<9;bn++){
  var t=bn/8;
  bx(st5,-9.5+t*15.6,6.05-t*.62,-6.1+t*5.4,
   .55,.78,.04,banners[bn%banners.length],.42);}
 bx(st5,7.4,.3,7.6,5.2,.6,2.4,darkWood);
 for(var gd=0;gd<12;gd++){
  cy(st5,5.5+(gd%6)*.78,.85,7.05+Math.floor(gd/6)*1.1,
   .34,.75,gd%2?sage:snow,7,.1);
  cy(st5,5.5+(gd%6)*.78,.55,7.05+Math.floor(gd/6)*1.1,
   .44,.24,darkWood,8);}
 cy(st5,-1.6,1.1,9.2,.85,1.1,cream,12);
 S.yardStages[5]=st5;
 g.position.set(-238,0,142);g.rotation.y=-.44;
 finish(g,true);S.yard=g;refreshYard();}
function refreshYard(forceWater,forceChapter){
 if(!S.yard)return {parts:0,barrels:0};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 var food=forceWater!=null?forceWater:resNow("scrap");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);});
 var blocks=barrelsFor(food);
 S.blocks.forEach(function(s,i){
  s.setEnabled(i<blocks)});
 S.yardChapter=chapter;S.barrelsOn=blocks;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,barrels:blocks,
  chapter:chapter};}
function pine(parent,x,y,z,scale,trunk,leaf){
 var n=stageNode(parent,"r107pine");
 n.position.set(x,y,z);n.scaling.setAll(scale);
 cy(n,0,1.6,0,.42,3.2,trunk,8);
 cy(n,0,4.2,0,2.6,3.4,leaf,9,.5);
 cy(n,0,6.1,0,1.8,2.8,leaf,9,.28);
 cy(n,0,7.7,0,1.1,2.2,leaf,9,.1);
 return n;}
function buildLand(){
 if(S.land||!window.scene)return;
 var g=new BABYLON.TransformNode("r107land",scene);
 var stone=mat("r107l_stone","#8b8578"),
  darkStone=mat("r107l_dstone","#4c4a44"),
  steel=mat("r107l_steel","#6a7370"),
  iron=mat("r107l_iron","#2e3436"),
  slate=mat("r107l_slate","#3d5a63"),
  olive=mat("r107l_olive","#596348"),
  leaf=mat("r107l_leaf","#44543e"),
  trunk=mat("r107l_trunk","#4c3a28"),
  rust=mat("r107l_rust","#9a4a32"),
  cream=mat("r107l_cream","#ddd6c2"),
  canvas=mat("r107l_canvas","#8a7f63"),
  water=mat("r107l_water","#24383e"),
  foam=mat("r107l_foam","#9db3ad"),
  asphalt=mat("r107l_asphalt","#35373a"),
  wood=mat("r107l_wood","#7a5c3a");
 S.winMat=mat("r107l_win","#e8a05a","#000000");
 S.lampMat=mat("r107l_lamp","#f2d49a","#000000");
 /* clock tower: reservoir behind, river below */
 bx(g,0,.3,-34,150,.6,52,water);
 bx(g,0,.68,-34,144,.18,44,mat("r107l_water2","#2c444a"));
 bx(g,0,.3,34,150,.6,52,water);
 for(var wv=0;wv<24;wv++){
  bx(g,-66+wv*5.7,.82,-34+(wv%5-2)*7,
   4.8+(wv%3)*1.7,.13,.55,foam,(wv%4)*.12);
  bx(g,-66+wv*5.7,.82,38+(wv%4-1.5)*8,
   4.2+(wv%3)*1.5,.13,.5,foam,(wv%3)*.14);}
 /* curved gravity wall in stepped segments */
 for(var sg=0;sg<13;sg++){
  var sx=-54+sg*9, bow=Math.cos((sg-6)/6*Math.PI/2)*7;
  var seg=bx(g,sx,11,bow,9.4,22,7,sg%2?stone:darkStone);
  seg.rotation.y=(sg-6)*-.045;
  var crest=bx(g,sx,22.5,bow,9.4,1,8.6,asphalt);
  crest.rotation.y=(sg-6)*-.045;
  bx(g,sx,17.5,bow+3.65,8.6,.5,.35,darkStone);
  bx(g,sx,12.5,bow+3.65,8.6,.5,.35,darkStone);
  bx(g,sx,7.5,bow+3.65,8.6,.5,.35,darkStone);}
 /* buttresses down the downstream face */
 for(var bt=0;bt<9;bt++){
  var bxX=-48+bt*12;
  var but=bx(g,bxX,8,7.5,3.2,16,8,stone);
  but.rotation.x=.18;
  bx(g,bxX,1.2,11.5,4.4,2.4,5,darkStone);}
 /* spillway gates with hoist towers and chutes */
 for(var gt=0;gt<7;gt++){
  var gx=-36+gt*12;
  bx(g,gx,19.2,3.9,8.6,4.6,.5,rust);
  for(var rb=0;rb<5;rb++)
   bx(g,gx-3.2+rb*1.6,19.2,4.22,.28,4.4,.14,iron);
  [-4.6,4.6].forEach(function(o){
   bx(g,gx+o,24.6,2.5,.7,4.4,.7,steel);});
  bx(g,gx,26.9,2.5,10.4,.6,1.4,iron);
  segment(g,[gx-2.6,26.6,2.5],[gx-2.6,21.6,3.9],.05,iron);
  segment(g,[gx+2.6,26.6,2.5],[gx+2.6,21.6,3.9],.05,iron);
  var chute=bx(g,gx,9,9.5,7.6,17,.5,slate);
  chute.rotation.x=.42;
  bx(g,gx,1.1,16.5,8.4,.5,7,foam);
  bx(g,gx,1.5,15,6.4,.4,3.4,water);}
 /* crest road lamps and railings */
 for(var lp=0;lp<12;lp++){
  var lx=-52+lp*9.5;
  bx(g,lx,25.4,-2.6,.16,5,.16,iron);
  bx(g,lx,28.15,-2.6,.5,.62,.5,S.lampMat);
  bx(g,lx,28.6,-2.6,.64,.14,.64,iron);
  bx(g,lx,23.6,4.1,.11,1.3,.11,steel);}
 bx(g,0,24.25,4.1,118,.09,.09,steel);
 bx(g,0,23.75,4.1,118,.06,.06,steel);
 for(var ds=0;ds<14;ds++)
  bx(g,-55+ds*8.5,23.06,.6,2.4,.07,.36,cream);
 /* powerhouse at the toe, lit windows, penstocks */
 bx(g,0,4.5,20,64,9,12,cream);
 var phRoof=bx(g,0,9.6,20,66,.8,13.4,slate);
 phRoof.rotation.z=.03;
 for(var wn=0;wn<12;wn++){
  bx(g,-28+wn*5.1,6.2,26.08,3.1,3.4,.14,
   wn%2?S.winMat:slate);
  bx(g,-28+wn*5.1,2.4,26.08,2.2,2.4,.14,darkStone);}
 for(var ps=0;ps<6;ps++){
  var px=-27.5+ps*11;
  segment(g,[px,20,4],[px,9.5,17],1.5,steel);
  cy(g,px,20.6,3.4,2.1,1.4,rust,14);
  bx(g,px,10.3,17.5,2.6,1.2,2.6,iron);}
 [-36,36].forEach(function(x){
  bx(g,x,13,8,7,26,9,stone);
  bx(g,x,27,8,8,1.2,10,darkStone);
  bx(g,x,23.5,12.6,3.4,4,.16,S.winMat);
  bx(g,x,29.2,8,.15,3.4,.15,steel);
  bx(g,x,31.2,8,.55,.55,.55,S.lampMat);});
 /* abutments, shore rocks, pines, crates */
 [-1,1].forEach(function(side){
  bx(g,side*66,9,0,22,18,34,mat("r107l_bank","#565a4c"));
  bx(g,side*66,18.6,0,22,1.2,36,olive);
  for(var rk=0;rk<8;rk++){
   var rock=bx(g,side*(56+(rk%2)*2.4),1.4+(rk%3)*.6,
    26+rk*4.6,4,2.4+(rk%3),3.6,
    rk%2?stone:darkStone,rk*.4);
   rock.rotation.z=(rk%3-1)*.13;}});
 for(var pi=0;pi<14;pi++)
  pine(g,-72+(pi%7)*5+(pi>6?112:0),18.8,
   pi%2?13:-13,.85+(pi%4)*.17,trunk,leaf);
 for(var ci=0;ci<8;ci++)
  bx(g,-44+(ci%4)*2.3,1.1+Math.floor(ci/4)*1.25,
   30+(ci%2)*2.4,1.9,1.15,1.7,ci%2?canvas:wood,ci*.15);
 for(var bl=0;bl<7;bl++){
  cy(g,38+bl*1.6,1.05,30+(bl%2)*2.2,
   1.05,1.25,bl%2?olive:rust,12);
  cy(g,38+bl*1.6,1.72,30+(bl%2)*2.2,
   1.12,.1,iron,12);}
 g.position.set(-486,0,196);g.rotation.y=.58;
 finish(g,true);S.land=g;
 S.landParts=g.getChildMeshes().length;}

function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r107kit",scene);
 g.parent=truck;
 var steel=mat("r107t_steel","#454e4a"),
  iron=mat("r107t_iron","#2e3436"),
  olive=mat("r107t_olive","#596348"),
  amber=mat("r107t_amber","#c8b98a"),
  cream=mat("r107t_cream","#ddd6c2"),
  slate=mat("r107t_slate","#3d5a63"),
  rust=mat("r107t_rust","#9a4a32"),
  canvas=mat("r107t_canvas","#8a7f63"),
  snow=mat("r107t_ash","#8b8d88"),
  wood=mat("r107t_wood","#7a5c3a");
 /* ch6: armoured shutters blade on the nose, hydraulic arms,
    marker poles, work lamps */
 var st6=stageNode(g,"r107kit_ch6");
 S.kitLampMat=mat("r107t_lamp","#f2d49a","#000000");
 for(var pb=0;pb<7;pb++){
  var px=-1.62+pb*.54;
  var blade=bx(st6,px,.72,3.18,.56,1.25,.12,
   pb%2?rust:amber);
  blade.rotation.x=-.22;blade.rotation.y=(pb-3)*.09;
  bx(st6,px,.16,3.32,.56,.18,.2,iron);
  bx(st6,px,1.32,3.05,.56,.14,.16,steel);}
 [-.95,.95].forEach(function(x){
  segment(st6,[x,.55,2.45],[x*.8,.7,3.05],.11,steel);
  segment(st6,[x,1.05,2.4],[x*.8,1.15,3.0],.07,iron);
  cy(st6,x*.8,.92,2.78,.2,.62,amber,10);
  bx(st6,x*1.72,1.85,3.15,.05,1.7,.05,amber);
  bx(st6,x*1.72,2.72,3.15,.16,.16,.16,rust);
  bx(st6,x,1.72,2.62,.36,.24,.08,S.kitLampMat);
  segment(st6,[x,1.55,2.55],[x,1.3,2.4],.04,steel);});
 bx(st6,0,.95,2.72,.7,.55,.5,iron);
 var ram=cy(st6,0,1.05,2.95,.24,.6,steel,12);
 ram.rotation.x=Math.PI/2;
 for(var ws=0;ws<5;ws++)
  bx(st6,-.5+ws*.25,1.38,3.14,.16,.3,.05,
   ws%2?amber:iron);
 bx(st6,0,.42,3.42,3.5,.16,.3,snow);
 S.kitStages[6]=st6;
 /* ch7: salt spreader on the tailgate, spinner disc,
    salt load, shovels, tyre chains, beacon bar */
 var st7=stageNode(g,"r107kit_ch7");
 bx(st7,0,1.55,-2.95,1.7,1.15,.85,olive);
 bx(st7,0,2.2,-2.95,1.86,.16,1,iron);
 cy(st7,0,2.42,-2.95,1.25,.34,snow,14,.8);
 [-.62,.62].forEach(function(x){
  segment(st7,[x,1.15,-2.6],[x,1.5,-2.95],.06,steel);
  bx(st7,x,1.55,-3.42,.3,.5,.06,amber);});
 var spinner=cy(st7,0,.72,-3.35,.95,.12,steel,16);
 for(var vn=0;vn<8;vn++){
  var va=vn/8*Math.PI*2;
  bx(st7,Math.cos(va)*.34,.84,-3.35+Math.sin(va)*.34,
   .3,.12,.09,rust,-va);}
 segment(st7,[0,1.0,-3.1],[0,.8,-3.35],.09,iron);
 bx(st7,0,.3,-3.7,2.6,.14,1.1,snow);
 [-1.18,1.18].forEach(function(x){
  segment(st7,[x,.35,-2.2],[x,1.75,-2.05],.045,wood);
  bx(st7,x,.28,-2.24,.4,.5,.06,steel,.15);
  bx(st7,x,1.85,-2.03,.3,.1,.08,iron);});
 [[-.95,1.6],[.95,1.6],[-.95,-1.6],[.95,-1.6]]
 .forEach(function(w){
  for(var lk=0;lk<10;lk++){
   var la=lk/10*Math.PI*2;
   bx(st7,w[0]+(w[0]<0?-.2:.2),
    .46+Math.sin(la)*.5,w[1]+Math.cos(la)*.5,
    .07,.16,.16,steel,la);}});
 bx(st7,0,2.22,.45,1.5,.16,.34,iron);
 [-.5,0,.5].forEach(function(x){
  bx(st7,x,2.42,.45,.34,.26,.3,S.kitLampMat);});
 bx(st7,-1.28,.95,-.4,.3,.85,1.2,slate);
 bx(st7,-1.28,1.44,-.4,.34,.1,1.26,iron);
 bx(st7,1.28,.95,-.4,.3,.85,1.2,canvas);
 bx(st7,1.46,1.05,-.4,.05,.2,.55,amber);
 segment(st7,[-1.05,2.0,-1.9],[1.05,2.0,-1.9],.018,iron);
 for(var fj=0;fj<7;fj++)
  bx(st7,-.96+fj*.32,1.8,-1.9,.23,.38,.03,
   fj%2?slate:amber,fj*.3);
 S.kitStages[7]=st7;
 finish(g,false);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,plow:false,spreader:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[6])S.kitStages[6].setEnabled(chapter>=6);
 if(S.kitStages[7])S.kitStages[7].setEnabled(chapter>=7);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  plow:chapter>=6,spreader:chapter>=7,
  chapter:chapter};}
function bagReadout(type,dist){
 if(type!=="sandbag")return null;
 dist=Math.max(0,Number(dist)||0);
 var band=dist<=5?"close":dist<=14?"good":"far";
 var text=band==="close"?
  "sandbag · "+Math.round(dist)+
   "m from the core, stacked tight, the lane holds":
  band==="good"?
  "sandbag · "+Math.round(dist)+
   "m from the core, good depth, zombies climb slow here":
  "sandbag · "+Math.round(dist)+
   "m from the core, far out, a thin line they will flank";
 return {band:band,dist:Math.round(dist),text:text};}
function bagEl(){
 var el=document.getElementById("r107bag");
 if(!el){el=document.createElement("div");
  el.id="r107bag";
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
function bagTick(){
 var el=bagEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.shock&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var dist=Math.hypot((ghost.x||0)-4,(ghost.z||0)+3);
 var r=bagReadout(ghost.type,dist);
 if(!r){el.style.opacity="0";return}
 var colour=r.band==="close"?"#bc5146":
  r.band==="good"?"#d4b96a":"#8da77c";
 var html="<b style='color:"+colour+"'>Sandbags</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastBagHTML){
  el.innerHTML=html;S.lastBagHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x+238,PL.z-142);
  var cy2=dy>230;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.land){var dt=Math.hypot(PL.x+486,PL.z-196);
  var ct=dt>660;if(ct!==S.landCulled){
   S.landCulled=ct;
   S.land.setEnabled(!ct);}}}
function yardTick(now){
 var dark=isDark()&&!extrasOff();
 if(S.glowMat)S.glowMat.emissiveColor=
  dark?new BABYLON.Color3(.62,.32,.1):
  new BABYLON.Color3(.24,.12,.04);
 if(S.iceMat)S.iceMat.emissiveColor=
  dark?new BABYLON.Color3(.1,.18,.2):
  new BABYLON.Color3(.03,.06,.07);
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
 var d=Math.hypot(PL.x+238,PL.z-142);
 if(d<18&&now-S.lastSoundAt>30000){
  S.lastSoundAt=now;
  playSample("hitwood",clamp(.16-d*.006,.04,.16));}
 var dt=Math.hypot(PL.x+486,PL.z-196);
 if(dt<170&&now-S.lastLandAt>34000){
  S.lastLandAt=now;
  playSample("waves",clamp(.18-dt*.001,.04,.18));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)bagTick();}
 catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF106&&
      DF106.state().ready))return;
 S.ready=true;
 buildYard();buildLand();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.land)buildLand();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF107B={refreshYard:refreshYard,
 barrelsFor:barrelsFor,refreshKit:refreshKit,
 bagReadout:bagReadout,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","shock","kitOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();},
 state:function(){return {ready:S.ready,
  yard:!!S.yard,yardParts:S.yardParts,
  yardChapter:S.yardChapter,barrelsOn:S.barrelsOn,
  yardCulled:S.yardCulled,land:!!S.land,
  landParts:S.landParts,landCulled:S.landCulled,
  kit:!!S.kit,kitParts:S.kitParts,
  kitChapter:S.kitChapter,errors:S.errors};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 107 wiring: panel section, R107 save trailer,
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
function aState(){try{return window.DF107A?DF107A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF107B?DF107B.state():{}}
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
 "~R99~","~R100~","~R101~","~R102~","~R103~","~R104~",
 "~R106~","~R107~"];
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
 var finalOk=false,tail=code.split("~R107~");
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
 return "<div id='"+idPrefix+"107' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>NINETEENTH MORNING · KILN YARD "+
  "· CLOCK TOWER · ROUND 107</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Nineteenth-morning plate "+
  (a.morning?"ON":"OFF")+
  " · shown "+(a.morningShown||0)+" nineteenth mornings"+
  (a.lastMorningText?" · "+esc(a.lastMorningText):"")+
  (a.morningVisible?", showing now":"")+"<br>"+
  "Day-nineteen checkpoint "+
  (a.nineteenDay?"ON":"OFF")+" · "+
  (a.nineteenSaves||0)+" saved, first light of day 19"+
  (a.nineteenPending?", one pending":"")+"<br>"+
  "Laptop pointer-lock guard "+
  (a.devGuard?"ON":"OFF")+
  " · "+(a.devSaves||0)+" pointer-lock checkpoints"+
  (a.lastDevText?"<br>"+esc(a.lastDevText):"")+
  "<br>Chapter kiln yard chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.barrelsOn||0)+
  "/12 brick stacks (scrap)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Clock tower far horizon · "+
  (b.landParts||0)+" parts, sluice gates, turbine ducts, "+
  "turbine hall, beacon "+(a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, armoured shutters at chapter 6, "+
  "roof hatch and periscope at 7, now chapter "+
  Math.max(1,b.kitChapter||1)+"<br>"+
  "Sandbag whisper "+
  (a.shock?"ON":"OFF")+
  " while placing sandbags<br>"+
  "Clean-HUD focus fade "+(a.focus?"ON":"OFF")+
  " · secondary plates dim after 20s hands-off<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r107='morning'>Morning plate "+
  (a.morning?"off":"on")+"</button>"+
  "<button data-r107='nineteenDay'>Day-nineteen checkpoint "+
  (a.nineteenDay?"off":"on")+"</button>"+
  "<button data-r107='devGuard'>Pointer-lock guard "+
  (a.devGuard?"off":"on")+"</button>"+
  "<button data-r107='sounds'>Kiln yard sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r107='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r107='shock'>Sandbag whisper "+
  (a.shock?"off":"on")+"</button>"+
  "<button data-r107='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r107='focus'>Focus fade "+
  (a.focus?"off":"on")+"</button>"+
  "<button data-r107='copyreport'>Copy round 107 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r107]").forEach(
  function(btn){var act=btn.getAttribute("data-r107");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="copyreport"){
     if(window.DF107A)DF107A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF107A)DF107A.setPrefs(next);
    if(window.DF107B)DF107B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"107"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"107");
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
  nineteenDay:!!a.nineteenDay,
  devGuard:!!a.devGuard,
  sounds:!!a.sounds,beacon:!!a.beacon,
  shock:!!a.shock,kitOn:!!a.kitOn,focus:a.focus!==false,
  nineteenSaves:a.nineteenSaves||0,
  morningShown:a.morningShown||0,
  devSaves:a.devSaves||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF107A)DF107A.setPrefs(data);
 if(window.DF107B)DF107B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF106&&DF106.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R107~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R107~");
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
     "the Round 107 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF106&&
      DF106.state().ready&&window.DF107A&&window.DF107B&&
      DF107B.state().ready))return;
 S.ready=true;
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF107A)DF107A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest107/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("nineteenth-morning-plate",function(){
  var food=DF107A.morningDecision(19,"day",20,2,40,20,
   true,false);
  var water=DF107A.morningDecision(19,"day",20,40,2,20,
   true,false);
  var meds=DF107A.morningDecision(19,"day",20,40,40,1,
   true,false);
  var full=DF107A.morningDecision(19,"day",20,40,40,20,
   true,false);
  var late=DF107A.morningDecision(19,"day",140,40,40,20,
   true,false);
  var day17=DF107A.morningDecision(18,"day",20,40,40,20,
   true,false);
  var night=DF107A.morningDecision(18,"night",20,40,40,20,
   true,false);
  return food.show&&water.show&&meds.show&&
   full.show&&
   food.title.indexOf("Ammo")>=0&&
   water.title.indexOf("Scrap")>=0&&
   meds.title.indexOf("Fuel")>=0&&
   !late.show&&!day17.show&&!night.show?
   "Day 17 morning only, food, water and meds "+
   "read in the title, then it leaves":false;});
 step("day-nineteen-checkpoint",function(){
  var dawn=DF107A.nineteenDecision(19,"day",false,true,
   false,false);
  var again=DF107A.nineteenDecision(19,"day",true,true,
   false,false);
  var before=DF107A.nineteenDecision(18,"day",false,true,
   false,false);
  var night=DF107A.nineteenDecision(18,"night",false,true,
   false,false);
  var busy=DF107A.nineteenDecision(19,"day",false,true,
   false,true);
  var susp=DF107A.nineteenDecision(19,"day",false,true,
   true,false);
  return dawn.save&&!again.save&&!before.save&&
   !night.save&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone?
   "once at first light of day 19, "+
   "busy and suspended postpone":false;});
 step("laptop-pointer-lock-guard",function(){
  var none=DF107A.lockDecision(false,true,false,
   false,true,9999);
  var swapped=DF107A.lockDecision(true,true,false,
   false,true,9999);
  var busy=DF107A.lockDecision(true,true,false,
   true,true,9999);
  var susp=DF107A.lockDecision(true,true,true,
   false,true,9999);
  var recent=DF107A.lockDecision(true,true,false,
   false,true,60);
  var off=DF107A.lockDecision(true,true,false,
   false,false,9999);
  var menu=DF107A.lockDecision(true,false,false,
   false,true,9999);
  return !none.save&&swapped.save&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone&&
   !recent.save&&!off.save&&!menu.save?
   "checkpoints when pointer lock drops, "+
   "busy and suspended postpone":false;});
 step("clean-hud-focus-fade",function(){
  var idle=DF107A.focusDecision(30,true,false,true);
  var busy=DF107A.focusDecision(30,true,true,true);
  var fresh=DF107A.focusDecision(3,true,false,true);
  var off=DF107A.focusDecision(30,true,false,false);
  var menu=DF107A.focusDecision(30,false,false,true);
  return idle.dim&&!busy.dim&&!fresh.dim&&!off.dim&&
   !menu.dim?"plates dim after 20s hands-off, wake "+
   "on input, never over sheets or menus":false;});
 step("chapter-kiln-yard",function(){
  var f1=DF107B.refreshYard(0,1);
  var f3=DF107B.refreshYard(19,3);
  var f5=DF107B.refreshYard(50,5);
  DF107B.refreshYard();
  var b=DF107B.state();
  return b.yard&&f5.parts>=170&&
   f1.barrels===0&&f3.barrels===6&&f5.barrels===12&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   f5.parts+" parts at full stores, barrels "+
   "track scrap 0/6/12, chapters 2-5 add stages":
   false;});
 step("tidal-barrage",function(){
  var b=DF107B.state();
  return b.land&&b.landParts>=240?
   b.landParts+" parts far horizon, spillway gates, "+
   "penstocks, turbine hall and crest lamps":false;});
 step("truck-kit",function(){
  var t1=DF107B.refreshKit(1);
  var t6=DF107B.refreshKit(6);
  var t7=DF107B.refreshKit(7);
  DF107B.refreshKit();
  var b=DF107B.state();
  return b.kit&&b.kitParts>=50&&
   !t1.plow&&t6.plow&&!t6.spreader&&t7.spreader&&
   t7.parts>t6.parts&&t6.parts>t1.parts?
   b.kitParts+" parts on the truck; armoured shutters "+
   "at chapter 6, roof hatch and periscope at 7":
   false;});
 step("generator-whisper",function(){
  var close=DF107B.bagReadout("sandbag",3);
  var good=DF107B.bagReadout("sandbag",10);
  var far=DF107B.bagReadout("sandbag",22);
  var wall=DF107B.bagReadout("wall",10);
  return close.band==="close"&&good.band==="good"&&
   far.band==="far"&&wall===null?
   close.text+" | "+far.text+
   "; silent for other builds":false;});
 step("export-chain-r107",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R107 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r107proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 107 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 107\n"+JSON.stringify(DF107.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF107={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,morning:a.morning,
   morningVisible:a.morningVisible,
   morningShown:a.morningShown,
   nineteenSaves:a.nineteenSaves,
   devSaves:a.devSaves,
   lastDevText:a.lastDevText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,barrelsOn:b.barrelsOn,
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
/* Round 108: twentieth-morning plate, day-twenty
   checkpoint autosave, laptop window-resize guard,
   compact HUD fit for small laptop windows. DF108A. */
(function(){
"use strict";
var S={ready:false,errors:0,morning:true,
 twentyDay:true,devGuard:true,sounds:true,
 beacon:true,shock:true,kitOn:true,fit:true,
 twentySaves:0,morningShown:0,devSaves:0,
 morningSince:0,wasMorning:false,morningVisible:false,
 morningCounted:false,twentyDone:false,pendingAt:0,
 devPendingAt:0,lastDevAt:0,lastDevText:"",
 devEvent:false,devBound:false,lastMorningText:"",
 fitCompact:false,lastW:0,lastH:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r108")||"null");
 if(p){["morning","twentyDay","devGuard","sounds",
  "beacon","shock","kitOn","fit"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["twentySaves","morningShown","devSaves"].forEach(
   function(k){if(typeof p[k]==="number")S[k]=p[k]});
  if(S.twentySaves>0)S.twentyDone=true;}}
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
 "deadfrequency.r108",JSON.stringify({
  morning:S.morning,twentyDay:S.twentyDay,
  devGuard:S.devGuard,sounds:S.sounds,
  beacon:S.beacon,shock:S.shock,
  kitOn:S.kitOn,fit:S.fit,twentySaves:S.twentySaves,
  morningShown:S.morningShown,
  devSaves:S.devSaves}))}catch(e){}}
function refreshSections(){try{if(window.DF108&&
 DF108.refreshSections)DF108.refreshSections()}catch(e){}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 return r?Math.max(0,Number(r[k])||0):0;}
/* ===== twentieth morning: ammo, metal, fuel ===== */
function morningDecision(day,phase,elapsed,ammo,
 metal,fuel,playing,busy){
 if(!playing)return {show:false,reason:"not in a run"};
 if(day!==20)return {show:false,reason:"twentieth morning only"};
 if(phase!=="day")
  return {show:false,reason:"morning only"};
 if(busy)return {show:false,reason:"sheet or modal open"};
 if(elapsed>100)
  return {show:false,reason:"morning window closed"};
 ammo=Math.max(0,Number(ammo)||0);
 metal=Math.max(0,Number(metal)||0);
 fuel=Math.max(0,Number(fuel)||0);
 var title,text;
 if(ammo<24){
  title="Ammo low · magazines run light";
  text="Night twenty will not wait for a reload. "+
   "Sweep the ordnance depot and police stores "+
   "today, and let the turrets carry the lane.";}
 else if(metal<6){
  title="Metal low · repairs will stall";
  text="One breached gate without plate ends the "+
   "run. Run the foundry and scrap yards, haul "+
   "every ingot home, and patch before dusk.";}
 else if(fuel<4){
  title="Fuel low · the generator coughs";
  text="Floodlights and flame turrets drink what "+
   "is left. Siphon the charging yard and garages, "+
   "and keep a reserve can by the core.";}
 else{
  title="Twenty days standing · stores hold";
  text="Ammo, metal and fuel all hold. Walk the "+
   "weak lane, top off the turrets, and let night "+
   "twenty break on a stocked and lit base.";}
 return {show:true,title:title,text:text};}
function morningEl(){
 var el=document.getElementById("r108morning");
 if(!el){el=document.createElement("div");
  el.id="r108morning";el.setAttribute("aria-hidden","true");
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
 var inMorning=playing&&G.day===20&&G.phase==="day";
 if(inMorning&&!S.wasMorning){
  S.morningSince=Date.now();S.morningCounted=false;}
 S.wasMorning=inMorning;
 if(!playing){el.style.opacity="0";
  S.morningVisible=false;return;}
 var elapsed=S.morningSince?
  (Date.now()-S.morningSince)/1000:999;
 var d=morningDecision(G.day,G.phase,elapsed,
  resNow("ammo"),resNow("metal"),resNow("fuel"),
  true,!!(G.sheetOpen||G.modalOpen));
 if(!S.morning||!d.show){el.style.opacity="0";
  S.morningVisible=false;return;}
 var html="<b style='color:#cfe0bd;"+
  "letter-spacing:.14em;text-transform:uppercase;"+
  "font-family:'Barlow Condensed',sans-serif;"+
  "font-size:13px'>Twentieth morning · "+
  esc(d.title)+"</b><br>"+esc(d.text);
 if(el.innerHTML!==html)el.innerHTML=html;
 if(!S.morningCounted){
  S.morningCounted=true;S.morningShown++;
  S.lastMorningText=d.title;storePrefs();
  playSample("static",.06);}
 el.style.opacity=".94";S.morningVisible=true;}
/* ===== day-twenty checkpoint ===== */
function twentyDecision(day,phase,already,playing,
 suspended,busy){
 day=Math.max(0,Number(day)||0);
 if(!playing)return {save:false,reason:"not in a run"};
 if(day!==20)
  return {save:false,reason:"twentieth morning only"};
 if(phase!=="day")
  return {save:false,reason:"checkpoint at first light"};
 if(already)return {save:false,
  reason:"day-twenty checkpoint already saved"};
 if(suspended)return {save:false,postpone:true,
  reason:"checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"checkpoint postponed, sheet or modal open"};
 return {save:true,reason:"twenty days standing, "+
  "checkpoint at first light"};}
function suspendedNow(){
 try{return !!(window.DF42&&
  DF42.state().suspended)}catch(e){return false}}
function twentyTick(){
 if(!(window.G&&G.playing))return;
 if(G.day<20)S.twentyDone=false;
 var busy=!!(G.sheetOpen||G.modalOpen);
 var suspended=suspendedNow();
 var now=Date.now();
 var d=twentyDecision(G.day,G.phase,S.twentyDone,
  true,suspended,busy);
 if(!S.twentyDay){S.pendingAt=0;return;}
 if(d.save&&!S.pendingAt)S.pendingAt=now+2500;
 if(S.pendingAt&&now>=S.pendingAt){
  var d2=twentyDecision(G.day,G.phase,S.twentyDone,
   true,suspended,busy);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("day-twenty")!==false)}catch(e){ }
   if(ok){S.twentySaves++;S.twentyDone=true;
    S.pendingAt=0;playSample("static",.12);
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+3000;
  else S.pendingAt=0;}}
/* ===== laptop window-resize guard: dragging the game
   between the laptop screen and an external monitor,
   or snapping it half-width, reflows the canvas and
   can drop pointer lock, so checkpoint once on a big
   resize, at most once every ten minutes. Small
   drags of a window edge do not count. */
function resizeDecision(eventSeen,playing,suspended,
 busy,enabled,sinceLastSec){
 if(!enabled)return {save:false,reason:"guard off"};
 if(!playing)return {save:false,reason:"not in a run"};
 if(!eventSeen)return {save:false,
  reason:"window size steady"};
 if(sinceLastSec<600)return {save:false,
  reason:"resize checkpoint saved recently"};
 if(suspended)return {save:false,postpone:true,
  reason:"resize checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"resize checkpoint postponed, sheet or modal open"};
 return {save:true,
  reason:"window resized, checkpoint saved"};}
function bigResize(w,h,lastW,lastH){
 if(!lastW||!lastH)return false;
 return Math.abs(w-lastW)>140||Math.abs(h-lastH)>140;}
function bindDevice(){
 if(S.devBound)return;S.devBound=true;
 S.lastW=window.innerWidth;S.lastH=window.innerHeight;
 try{window.addEventListener("resize",function(){
   var w=window.innerWidth,h=window.innerHeight;
   if(bigResize(w,h,S.lastW,S.lastH))S.devEvent=true;
   S.lastW=w;S.lastH=h;});}
 catch(e){}}
function devTick(){
 bindDevice();
 var now=Date.now();
 if(S.devEvent&&!S.devPendingAt){
  S.devEvent=false;
  var d=resizeDecision(true,
   !!(window.G&&G.playing),suspendedNow(),
   !!(window.G&&(G.sheetOpen||G.modalOpen)),
   S.devGuard,(now-S.lastDevAt)/1000);
  if(d.save||d.postpone)S.devPendingAt=now+800;
  return;}
 if(!S.devPendingAt||now<S.devPendingAt)return;
 var busy=!!(window.G&&(G.sheetOpen||G.modalOpen));
 var d2=resizeDecision(true,
  !!(window.G&&G.playing),suspendedNow(),busy,
  S.devGuard,(now-S.lastDevAt)/1000);
 if(d2.save){var ok=false;
  try{ok=!!(window.DF42&&
   DF42.autosave("window-resize")!==false)}catch(e){ }
  if(ok){S.devSaves++;S.devPendingAt=0;
   S.lastDevAt=now;
   S.lastDevText="window resized mid-run";
   playSample("static",.12);
   storePrefs();refreshSections();
   if(window.toast)toast(
    "<b>Window resized.</b><br>"+
    "Checkpoint saved. Click the game to take "+
    "the cursor back when you are ready.",5600);}
  else S.devPendingAt=now+8000;}
 else if(d2.postpone)S.devPendingAt=now+3000;
 else S.devPendingAt=0;}
function copyReport(){
 var a=window.DF108A?DF108A.state():{};
 var b=window.DF108B?DF108B.state():{};
 var text="Dead Frequency round 108 report\n"+
  "Twentieth-morning plate "+
  (a.morning?"on":"off")+", shown "+
  (a.morningShown||0)+" twentieth mornings"+
  (a.lastMorningText?" ("+a.lastMorningText+")":"")+
  "\nDay-twenty checkpoints saved: "+
  (a.twentySaves||0)+" (once, first light of day 20)"+
  "\nLaptop window-resize guard "+
  (a.devGuard?"on":"off")+", "+(a.devSaves||0)+
  " resize checkpoints"+
  (a.lastDevText?" ("+a.lastDevText+")":"")+
  "\nChapter cartwright yard chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.stacksOn||0)+
  "/12 wheel stacks (wood)"+
  "\nSuspension bridge parts: "+(b.landParts||0)+
  "\nTruck kit parts: "+(b.kitParts||0)+
  ", door armour and window bars at chapter 6, "+
  "roof spare and jerry rack at 7"+
  "\nWall whisper while placing one"+
  "\nCompact HUD fit "+(a.fit?"on":"off")+
  " (secondary plates shrink in small windows)"+
  "\nDeploy bundle prepared for GitHub Pages.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 108 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}

/* ===== compact HUD fit: on a small laptop window the
   secondary plates shrink and wrap instead of
   covering the lane. Core vitals stay full size. */
function fitDecision(width,height,playing,enabled){
 if(!enabled)return {compact:false,reason:"fit off"};
 if(!playing)return {compact:false,reason:"not in a run"};
 if(width>=1150&&height>=680)
  return {compact:false,reason:"window roomy"};
 return {compact:true,reason:"small window, plates shrink"};}
function fitStyle(){
 if(document.getElementById("r108fit"))return;
 var st=document.createElement("style");
 st.id="r108fit";
 st.textContent=
  "body.df108-compact [id$='morning'],"+
  "body.df108-compact [id$='guide'],"+
  "body.df108-compact [id$='whisper'],"+
  "body.df108-compact [id$='plate'],"+
  "body.df108-compact [id$='brief']{"+
  "max-width:min(238px,60vw)!important;"+
  "font-size:12px!important;line-height:1.38!important;"+
  "padding:7px 10px!important}"+
  "body.df108-compact [id$='bag']{"+
  "white-space:normal!important;text-align:center;"+
  "max-width:min(320px,86vw)!important;"+
  "font-size:11.5px!important;padding:5px 10px!important}";
 document.head.appendChild(st);}
function fitTick(){
 fitStyle();
 var playing=!!(window.G&&G.playing&&!G.menuOrbit);
 var d=fitDecision(window.innerWidth,
  window.innerHeight,playing,S.fit);
 if(d.compact===S.fitCompact)return;
 S.fitCompact=d.compact;
 document.body.classList.toggle("df108-compact",
  d.compact);}
function tick(){morningTick();twentyTick();devTick();fitTick();}
window.DF108A={morningDecision:morningDecision,
 twentyDecision:twentyDecision,
 resizeDecision:resizeDecision,bigResize:bigResize,
 fitDecision:fitDecision,
 copyReport:copyReport,tick:tick,
 setPrefs:function(p){if(!p)return;
  ["morning","twentyDay","devGuard","sounds",
   "beacon","shock","kitOn","fit"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["twentySaves","morningShown","devSaves"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(S.twentySaves>0)S.twentyDone=true;
  if(!S.morning){var el=document.getElementById(
   "r108morning");if(el)el.style.opacity="0";}
  if(!S.fit){S.fitCompact=false;
   document.body.classList.remove("df108-compact");}
  storePrefs();},
 state:function(){return {morning:S.morning,
  twentyDay:S.twentyDay,devGuard:S.devGuard,
  sounds:S.sounds,beacon:S.beacon,
  shock:S.shock,kitOn:S.kitOn,fit:S.fit,
  fitCompact:!!S.fitCompact,
  morningVisible:S.morningVisible,
  morningShown:S.morningShown,
  lastMorningText:S.lastMorningText||null,
  twentySaves:S.twentySaves,
  twentyPending:!!S.pendingAt,
  devSaves:S.devSaves,
  devPending:!!S.devPendingAt,
  lastDevText:S.lastDevText||null,
  errors:S.errors};}};
})();
;
/* Round 108 continued: chapter cartwright yard,
   suspension bridge, truck armour kit, wall whisper.
   DF108B. Yard culled past 240m, bridge past 720m,
   static matrices frozen, extras yield skips frames. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 shock:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,stacks:[],stacksOn:-1,
 signMat:null,beaconMat:null,glowMat:null,tyreMat:null,
 yardCulled:false,land:null,landParts:0,
 landCulled:false,lampMat:null,winMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 kitLampMat:null,lastBagHTML:"",lastSoundAt:0,
 lastLandAt:0,frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r108")||"null");
 if(p)["sounds","beacon","shock","kitOn"]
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
 var b=BABYLON.MeshBuilder.CreateBox("r108bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r108cy",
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
    if(m.metadata!=="r108moving")
     m.freezeWorldMatrix();}
  }catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){var n=m;
  while(n&&n!==g){
   try{if(n.isEnabled&&!n.isEnabled(false))
    return false;}catch(e){}
   n=n.parent;}
  return true;}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
/* a spoked cart wheel lying flat in a stack */
function wheelStack(parent,x,z,wood,darkWood,iron,seed){
 var n=stageNode(parent,"r108stack");
 n.position.set(x,0,z);n.rotation.y=seed*.17;
 for(var i=0;i<3;i++){
  cy(n,0,.16+i*.3,0,1.55,.2,i%2?darkWood:wood,16);
  cy(n,0,.16+i*.3,0,.42,.26,iron,10);}
 for(var sp=0;sp<4;sp++){
  var spoke=bx(n,0,.82,0,1.34,.07,.14,wood);
  spoke.rotation.y=sp*Math.PI/4+seed*.1;}
 return n;}
/* a spoked wheel standing upright, axle along x */
function uprightWheel(parent,x,y,z,r,wood,iron){
 var n=stageNode(parent,"r108wheel");
 n.position.set(x,y,z);
 var rim=cy(n,0,0,0,r*2,.14,wood,18);
 rim.rotation.z=Math.PI/2;
 var hub=cy(n,0,0,0,r*.42,.3,iron,10);
 hub.rotation.z=Math.PI/2;
 for(var sp=0;sp<4;sp++){
  var spoke=bx(n,0,0,0,.09,r*1.8,.11,wood);
  spoke.rotation.x=sp*Math.PI/4;}
 return n;}
function cart(parent,x,z,ry,wood,darkWood,iron,canvas){
 var n=stageNode(parent,"r108cart");
 n.position.set(x,0,z);n.rotation.y=ry||0;
 bx(n,0,1.05,0,1.9,.16,3.1,wood);
 [-.92,.92].forEach(function(o){
  bx(n,o,1.45,0,.1,.7,3.1,darkWood);});
 bx(n,0,1.45,1.52,1.9,.7,.1,darkWood);
 bx(n,0,1.3,-.3,1.5,.5,1.7,canvas);
 uprightWheel(n,-1.05,.82,-.7,.82,wood,iron);
 uprightWheel(n,1.05,.82,-.7,.82,wood,iron);
 var axle=cy(n,0,.82,-.7,.16,2.2,iron,8);
 axle.rotation.z=Math.PI/2;
 segment(n,[-.6,.95,1.5],[-.45,.35,3.1],.06,wood);
 segment(n,[.6,.95,1.5],[.45,.35,3.1],.06,wood);
 return n;}
function stacksFor(wood){var n=Number(wood)||0;
 return n>=46?12:n>=41?11:n>=36?10:n>=31?9:
  n>=27?8:n>=23?7:n>=19?6:n>=15?5:
  n>=11?4:n>=8?3:n>=5?2:n>=2?1:0;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r108yard",scene);
 var wood=mat("r108y_wood","#7a5c3a"),
  darkWood=mat("r108y_dwood","#4c3a28"),
  steel=mat("r108y_steel","#6a7370"),
  iron=mat("r108y_iron","#2e3436"),
  olive=mat("r108y_olive","#596348"),
  sage=mat("r108y_sage","#8da77c"),
  cream=mat("r108y_cream","#e3dcc4"),
  canvas=mat("r108y_canvas","#8a7f63"),
  gravel=mat("r108y_gravel","#5d5a52"),
  brick=mat("r108y_brick","#6e4a3a"),
  pale=mat("r108y_pale","#a8895c"),
  slate=mat("r108y_slate","#3d5a63");
 S.tyreMat=mat("r108y_tyre","#23262a","#000000");
 S.glowMat=mat("r108y_glow","#e8a05a","#000000");
 bx(g,0,.07,0,24,.14,17,gravel);
 bx(g,0,.16,3,18,.06,8,pale);
 /* cartwright workshop: brick back, timber front,
    wide double doors for carts, steep slate roof */
 bx(g,0,2.6,-6.6,15,5.2,.4,brick);
 [-7.5,7.5].forEach(function(x){
  bx(g,x,2.6,-3.6,.4,5.2,6.4,wood);});
 bx(g,-5.4,2.6,-.6,4.2,5.2,.35,wood);
 bx(g,5.4,2.6,-.6,4.2,5.2,.35,wood);
 bx(g,0,4.6,-.6,6.6,1.2,.35,darkWood);
 [-1.65,1.65].forEach(function(x){
  bx(g,x,2,-.55,3.2,4,.16,darkWood);
  bx(g,x,3.4,-.44,3.2,.22,.06,iron);
  bx(g,x,1,-.44,3.2,.22,.06,iron);
  bx(g,x+(x<0?1.35:-1.35),2,-.42,.1,.6,.08,steel);});
 for(var rp=0;rp<8;rp++){
  var roof=bx(g,-6.6+rp*1.9,6.05,-3.6,2.05,.16,7.8,
   rp%2?slate:iron);
  roof.rotation.z=rp<4?.32:-.32;
  roof.position.y=5.6+Math.min(rp,7-rp)*.4;}
 bx(g,0,7.35,-3.6,1.2,.35,8,darkWood);
 bx(g,-5.4,3.4,-.38,1.6,1.3,.1,S.glowMat);
 bx(g,5.4,3.4,-.38,1.6,1.3,.1,S.tyreMat);
 for(var vt=0;vt<4;vt++)
  bx(g,-6.3+vt*4.2,4.55,-.38,.8,.7,.1,slate);
 /* sawdust piles, plank piles, sawhorses by the door */
 for(var sd=0;sd<6;sd++)
  cy(g,-9.6+(sd%3)*1.7,.5,.8+Math.floor(sd/3)*1.7,
   1.6,1,sd%2?canvas:cream,10,.35);
 for(var pl=0;pl<7;pl++)
  bx(g,9.3,.18+pl*.17,1.2,3.4,.14,.62,
   pl%2?wood:pale,pl*.04);
 [-4.4,4.4].forEach(function(x){
  bx(g,x,.78,1.4,2.4,.14,.5,wood);
  [-.95,.95].forEach(function(o){
   var leg=bx(g,x+o,.38,1.4,.12,.8,.44,darkWood);
   leg.rotation.z=o>0?.18:-.18;});
  bx(g,x,1.02,1.4,2.1,.16,.4,pale);});
 /* twelve wheel stacks in two rows track wood stores */
 S.stacks=[];
 for(var v=0;v<12;v++){
  var vx=-8.6+(v%6)*3.45,vz=v<6?4.2:7;
  S.stacks.push(wheelStack(g,vx,vz,wood,darkWood,iron,v));}
 cart(g,9.6,5.6,-.55,wood,darkWood,iron,canvas);
 for(var br=0;br<6;br++){
  cy(g,-9.9+(br%3)*1.35,.62,-3.6+Math.floor(br/3)*1.55,
   1.05,1.24,br%2?wood:olive,12);
  cy(g,-9.9+(br%3)*1.35,1.28,-3.6+Math.floor(br/3)*1.55,
   1.12,.1,iron,12);}
 for(var fp=0;fp<15;fp++)
  bx(g,-11.2+fp*1.6,.55,9,.13,1.1,.13,
   fp%2?olive:wood);
 bx(g,0,1.02,9,23,.09,.09,wood);
 /* ch2: wheelwright bench, spoke lathe, iron tyre
    rings, second cart */
 var st2=stageNode(g,"r108yard_ch2");
 bx(st2,-6.4,.85,-2,3.4,.18,1.4,wood);
 [-1.45,1.45].forEach(function(o){
  bx(st2,-6.4+o,.42,-2,.16,.84,1.2,darkWood);});
 var benchWheel=uprightWheel(st2,-7.1,1.75,-2,.72,
  pale,iron);
 benchWheel.rotation.y=.5;
 for(var tg=0;tg<5;tg++)
  bx(st2,-5.6+tg*.42,1.02,-2.3,.3,.1,.5,
   tg%2?steel:iron,tg*.3);
 bx(st2,4.8,.7,-2.2,3.6,.2,.7,darkWood);
 [-1.6,1.6].forEach(function(o){
  bx(st2,4.8+o,.35,-2.2,.16,.7,.6,darkWood);});
 var spindle=cy(st2,4.8,1.05,-2.2,.22,2.6,pale,10);
 spindle.rotation.z=Math.PI/2;
 bx(st2,6.7,1.05,-2.2,.5,.6,.6,iron);
 for(var rg=0;rg<4;rg++){
  var ring=cy(st2,8.6,.14+rg*.24,-2.4,1.7,.16,iron,18);
  ring.rotation.y=rg*.2;}
 cart(st2,-9.4,6.8,.85,wood,darkWood,iron,olive);
 for(var pk=0;pk<7;pk++)
  bx(st2,-2.8+pk*.85,.42,.6,.62,.72,.62,
   pk%2?canvas:olive,pk*.2);
 S.yardStages[2]=st2;
 /* ch3: lit sign, lanterns, gantry hoist with a
    hanging wheel, stove */
 var st3=stageNode(g,"r108yard_ch3");
 S.signMat=mat("r108y_sign","#c8b98a","#000000");
 bx(st3,0,5.25,-.3,8,.85,.14,darkWood);
 for(var lt=0;lt<10;lt++)
  bx(st3,-3.4+lt*.75,5.25,-.2,.46,.5,.05,S.signMat);
 [-3.6,3.6].forEach(function(x){
  bx(st3,x,3.4,-.1,.14,1.7,.14,iron);
  bx(st3,x,4.4,-.1,.4,.52,.4,S.glowMat);
  bx(st3,x,4.75,-.1,.54,.12,.54,iron);});
 [-1.9,1.9].forEach(function(o){
  bx(st3,8.8+o,2.6,3.2,.16,5.2,.16,steel);});
 bx(st3,8.8,5.3,3.2,4.4,.18,.18,steel);
 segment(st3,[8.8,5.2,3.2],[8.8,3.6,3.2],.035,iron);
 uprightWheel(st3,8.8,2.75,3.2,.8,pale,iron);
 segment(st3,[10.5,5,3.2],[11.4,.4,2.2],.03,iron);
 cy(st3,-9.4,.8,-.8,1.35,1.6,iron,14);
 cy(st3,-9.4,1.66,-.8,1.42,.12,pale,14);
 bx(st3,-9.4,2.5,-.8,.34,1.7,.34,steel);
 S.yardStages[3]=st3;
 /* ch4: timber store hut, plank rack, crate stacks,
    painted wheel row */
 var st4=stageNode(g,"r108yard_ch4");
 bx(st4,10,1.5,-4.8,3.4,3,3.8,olive);
 var st4roof=bx(st4,10,3.2,-4.8,3.8,.35,4.2,iron);
 st4roof.rotation.z=-.1;
 bx(st4,10,1.3,-2.85,1.3,2.4,.12,darkWood);
 bx(st4,8.8,2.2,-2.85,.85,.9,.1,S.glowMat);
 for(var cr=0;cr<8;cr++)
  bx(st4,-10.2+(cr%4)*1.55,.55+Math.floor(cr/4)*1.05,
   -6.6,1.35,.95,1.15,cr%2?canvas:cream,cr*.12);
 [-6.4,-.6].forEach(function(x){
  bx(st4,x,1.05,9.7,.14,2.1,.14,darkWood);});
 bx(st4,-3.5,2.05,9.7,6.2,.1,.1,darkWood);
 for(var hk=0;hk<8;hk++){
  var plank=bx(st4,-6+hk*.72,1,9.7,.5,1.9,.09,
   hk%2?pale:wood);
  plank.rotation.x=.1;}
 uprightWheel(st4,4.6,.85,9.4,.85,sage,iron);
 uprightWheel(st4,6.6,.85,9.4,.85,cream,iron);
 uprightWheel(st4,8.6,.85,9.4,.85,olive,iron);
 S.yardStages[4]=st4;
 /* ch5: beacon mast, banner line, display wheels,
    herb beds by the fence */
 var st5=stageNode(g,"r108yard_ch5");
 S.beaconMat=mat("r108y_beacon","#f2d49a","#000000");
 bx(st5,-10.8,3.4,-6.6,.16,6.8,.16,steel);
 bx(st5,-10.8,7.05,-6.6,.55,.55,.55,S.beaconMat);
 bx(st5,-10.8,7.42,-6.6,.72,.12,.72,iron);
 segment(st5,[-10.8,6.4,-6.6],[7,5.8,-.4],.018,iron);
 var banners=[canvas,olive,cream,sage,pale,slate];
 for(var bn=0;bn<9;bn++){
  var t=bn/8;
  bx(st5,-10.1+t*16.4,6.1-t*.55,-6.3+t*5.6,
   .55,.78,.04,banners[bn%banners.length],.42);}
 bx(st5,7.6,.3,8.2,5.4,.6,2.2,darkWood);
 for(var gd=0;gd<12;gd++){
  cy(st5,5.7+(gd%6)*.78,.85,7.7+Math.floor(gd/6)*1.05,
   .34,.75,gd%2?sage:pale,7,.1);
  cy(st5,5.7+(gd%6)*.78,.55,7.7+Math.floor(gd/6)*1.05,
   .44,.24,darkWood,8);}
 cy(st5,-1.8,1.1,9.9,.85,1.1,cream,12);
 S.yardStages[5]=st5;
 g.position.set(-286,0,36);g.rotation.y=.38;
 finish(g,true);S.yard=g;refreshYard();}
function refreshYard(forceWood,forceChapter){
 if(!S.yard)return {parts:0,stacks:0};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 var wood=forceWood!=null?forceWood:resNow("wood");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);});
 var stacks=stacksFor(wood);
 S.stacks.forEach(function(s,i){
  s.setEnabled(i<stacks)});
 S.yardChapter=chapter;S.stacksOn=stacks;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,stacks:stacks,
  chapter:chapter};}
function pine(parent,x,y,z,scale,trunk,leaf){
 var n=stageNode(parent,"r108pine");
 n.position.set(x,y,z);n.scaling.setAll(scale);
 cy(n,0,1.6,0,.42,3.2,trunk,8);
 cy(n,0,4.2,0,2.6,3.4,leaf,9,.5);
 cy(n,0,6.1,0,1.8,2.8,leaf,9,.28);
 cy(n,0,7.7,0,1.1,2.2,leaf,9,.1);
 return n;}
/* main cable height at deck position x */
function cableY(x){
 var ax=Math.abs(x);
 if(ax<=48)return 30+32*Math.pow(ax/48,2);
 return Math.max(4,62-(ax-48)*1.45);}
function buildLand(){
 if(S.land||!window.scene)return;
 var g=new BABYLON.TransformNode("r108land",scene);
 var stone=mat("r108l_stone","#8b8578"),
  darkStone=mat("r108l_dstone","#4c4a44"),
  steel=mat("r108l_steel","#6a7370"),
  iron=mat("r108l_iron","#2e3436"),
  slate=mat("r108l_slate","#3d5a63"),
  olive=mat("r108l_olive","#596348"),
  leaf=mat("r108l_leaf","#44543e"),
  trunk=mat("r108l_trunk","#4c3a28"),
  rust=mat("r108l_rust","#9a4a32"),
  cream=mat("r108l_cream","#ddd6c2"),
  canvas=mat("r108l_canvas","#8a7f63"),
  water=mat("r108l_water","#24383e"),
  foam=mat("r108l_foam","#9db3ad"),
  asphalt=mat("r108l_asphalt","#35373a"),
  wood=mat("r108l_wood","#7a5c3a");
 S.winMat=mat("r108l_win","#e8a05a","#000000");
 S.lampMat=mat("r108l_lamp","#f2d49a","#000000");
 /* suspension bridge: river below, deck high above */
 bx(g,0,.3,0,120,.6,190,water);
 bx(g,0,.68,0,104,.18,178,
  mat("r108l_water2","#2c444a"));
 for(var wv=0;wv<24;wv++){
  bx(g,-44+(wv%6)*17,.85,-78+Math.floor(wv/6)*48+
   (wv%3)*6,7+(wv%3)*2.4,.13,.6,foam,(wv%4)*.14);}
 /* approach banks and roads */
 [-1,1].forEach(function(side){
  bx(g,side*104,9,0,52,18,64,
   mat("r108l_bank","#565a4c"));
  bx(g,side*104,18.6,0,52,1.2,66,olive);
  bx(g,side*100,25.4,0,56,1,15,asphalt);
  for(var rk=0;rk<8;rk++){
   var rock=bx(g,side*(74+(rk%2)*3),1.6+(rk%3)*.7,
    -30+rk*8.4,4.4,2.6+(rk%3),3.8,
    rk%2?stone:darkStone,rk*.4);
   rock.rotation.z=(rk%3-1)*.13;}
  /* anchorage block where the cables land */
  bx(g,side*90,7,0,12,14,24,stone);
  bx(g,side*90,14.6,0,13,1.2,25,darkStone);
  bx(g,side*88,16.4,-8,3,3,3,rust);
  bx(g,side*88,16.4,8,3,3,3,rust);});
 /* deck in planked segments with edge girders */
 for(var dk=0;dk<22;dk++){
  var dx=-84+dk*8;
  bx(g,dx,25.4,0,8.2,.9,14.6,dk%2?asphalt:slate);
  bx(g,dx,24.6,-7.4,8.2,1.1,.5,rust);
  bx(g,dx,24.6,7.4,8.2,1.1,.5,rust);}
 for(var ds=0;ds<22;ds++)
  bx(g,-84+ds*8,25.92,0,3,.07,.4,cream);
 /* rails and lamp posts along both edges */
 [-7,7].forEach(function(z){
  bx(g,0,27.5,z,176,.1,.1,steel);
  bx(g,0,26.9,z,176,.07,.07,steel);
  for(var rp2=0;rp2<23;rp2++)
   bx(g,-88+rp2*8,26.7,z,.12,1.7,.12,iron);});
 for(var lp=0;lp<12;lp++){
  var lx=-80+lp*14.6,lz=lp%2?6.4:-6.4;
  bx(g,lx,28.4,lz,.16,5.2,.16,iron);
  bx(g,lx,31.3,lz,.52,.64,.52,S.lampMat);
  bx(g,lx,31.78,lz,.66,.14,.66,iron);}
 /* towers: paired legs, cross beams, saddle caps */
 [-48,48].forEach(function(tx){
  [-8,8].forEach(function(tz){
   bx(g,tx,31,tz,3.4,62,3.4,stone);
   bx(g,tx,63,tz,4.2,2,4.2,darkStone);
   bx(g,tx,2.5,tz,5.4,5,5.4,darkStone);
   bx(g,tx,44,tz+(tz<0?-1.85:1.85),2,5,.16,S.winMat);});
  [18,34,50].forEach(function(by){
   bx(g,tx,by,0,2.6,2.6,19.4,stone);});
  bx(g,tx,60.5,0,2.8,2.2,19.4,darkStone);
  bx(g,tx,66,0,.16,4.4,.16,steel);
  bx(g,tx,68.5,0,.6,.6,.6,S.lampMat);});
 /* main cables and hangers, both sides */
 [-8,8].forEach(function(cz){
  var prev=null;
  for(var cx=-88;cx<=88;cx+=8){
   var pt=[cx,cableY(cx),cz];
   if(prev)segment(g,prev,pt,.34,iron);
   prev=pt;
   if(Math.abs(cx)<86&&Math.abs(cx)!==48)
    segment(g,[cx,cableY(cx),cz],[cx,25.9,cz],
     .07,steel);}});
 /* toll house and keeper cottage on the east bank */
 bx(g,102,29.5,16,12,7,9,cream);
 var thRoof=bx(g,102,33.6,16,13,.8,10,slate);
 thRoof.rotation.z=.04;
 for(var wn=0;wn<4;wn++)
  bx(g,97.5+wn*3,30.2,20.58,1.9,2.6,.14,
   wn%2?S.winMat:slate);
 bx(g,102,28.4,20.58,2,3.6,.14,darkStone);
 bx(g,-104,28.8,-18,10,6,8,wood);
 var ctRoof=bx(g,-104,32.4,-18,11,.7,9,rust);
 ctRoof.rotation.z=-.05;
 for(var wn2=0;wn2<3;wn2++)
  bx(g,-107+wn2*3,29.4,-13.92,1.7,2.2,.14,S.winMat);
 for(var pi=0;pi<14;pi++)
  pine(g,(pi>6?96:-96)+(pi%7)*4-12,19,
   pi%2?24:-24,.9+(pi%4)*.18,trunk,leaf);
 for(var ci=0;ci<8;ci++)
  bx(g,88+(ci%4)*2.3,19.8+Math.floor(ci/4)*1.25,
   22+(ci%2)*2.4,1.9,1.15,1.7,ci%2?canvas:wood,ci*.15);
 for(var bl=0;bl<7;bl++){
  cy(g,-88+bl*1.6,19.8,20+(bl%2)*2.2,
   1.05,1.25,bl%2?olive:rust,12);
  cy(g,-88+bl*1.6,20.47,20+(bl%2)*2.2,
   1.12,.1,iron,12);}
 g.position.set(548,0,96);g.rotation.y=-.5;
 finish(g,true);S.land=g;
 S.landParts=g.getChildMeshes().length;}

function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r108kit",scene);
 g.parent=truck;
 var steel=mat("r108t_steel","#454e4a"),
  iron=mat("r108t_iron","#2e3436"),
  olive=mat("r108t_olive","#596348"),
  amber=mat("r108t_amber","#c8b98a"),
  cream=mat("r108t_cream","#ddd6c2"),
  slate=mat("r108t_slate","#3d5a63"),
  rust=mat("r108t_rust","#9a4a32"),
  canvas=mat("r108t_canvas","#8a7f63"),
  tyre=mat("r108t_tyre","#23262a"),
  wood=mat("r108t_wood","#7a5c3a");
 /* ch6: door armour plates, window bars, side steps,
    mirror guards on both cab sides */
 var st6=stageNode(g,"r108kit_ch6");
 S.kitLampMat=mat("r108t_lamp","#f2d49a","#000000");
 [-1,1].forEach(function(side){
  var x=side*1.3;
  bx(st6,x,1.02,1.2,.09,1.15,1.75,olive);
  bx(st6,x+side*.03,1.02,1.2,.05,.5,1.75,rust);
  [[.55,.5],[.55,1.9],[1.5,.5],[1.5,1.9]].forEach(
   function(rv){
    bx(st6,x+side*.06,rv[0],rv[1],.07,.13,.13,iron);});
  for(var wb=0;wb<5;wb++)
   bx(st6,x+side*.04,1.98,.62+wb*.29,.06,.78,.07,steel);
  bx(st6,x+side*.04,2.34,1.2,.06,.08,1.45,steel);
  bx(st6,x+side*.04,1.62,1.2,.06,.08,1.45,steel);
  bx(st6,side*1.42,.38,1.2,.34,.09,1.5,iron);
  segment(st6,[side*1.28,.62,.6],[side*1.5,.4,.6],
   .045,steel);
  segment(st6,[side*1.28,.62,1.8],[side*1.5,.4,1.8],
   .045,steel);
  bx(st6,side*1.52,2.05,2.05,.07,.62,.34,iron);
  bx(st6,side*1.56,2.05,2.05,.04,.5,.24,slate);
  segment(st6,[side*1.24,2.2,1.95],[side*1.5,2.3,2.05],
   .04,steel);
  bx(st6,x,1.32,.28,.08,.3,.3,S.kitLampMat);});
 bx(st6,0,.62,2.62,2.3,.5,.14,iron);
 for(var ws=0;ws<5;ws++)
  bx(st6,-.8+ws*.4,.62,2.71,.24,.34,.05,
   ws%2?amber:rust);
 S.kitStages[6]=st6;
 /* ch7: roof spare wheel lying flat with straps,
    jerry can rack on the tailgate, tool chest */
 var st7=stageNode(g,"r108kit_ch7");
 bx(st7,0,2.38,-.85,1.9,.12,1.9,iron);
 [-.85,.85].forEach(function(o){
  bx(st7,o,2.28,-.85,.1,.2,1.9,steel);
  bx(st7,0,2.28,-.85+o,1.9,.2,.1,steel);});
 cy(st7,0,2.66,-.85,1.55,.44,tyre,20);
 cy(st7,0,2.9,-.85,.62,.14,cream,14);
 cy(st7,0,2.99,-.85,.24,.1,iron,10);
 for(var sp=0;sp<4;sp++){
  var spoke=bx(st7,0,2.9,-.85,1.3,.06,.13,steel);
  spoke.rotation.y=sp*Math.PI/4;}
 bx(st7,0,2.92,-.85,1.7,.07,.24,canvas);
 bx(st7,0,2.92,-.85,.24,.07,1.7,canvas);
 bx(st7,0,1.5,-3.02,1.9,.12,.5,iron);
 bx(st7,0,2.18,-3.02,1.9,.1,.5,iron);
 [-.92,.92].forEach(function(o){
  bx(st7,o,1.84,-3.02,.1,.8,.5,steel);});
 for(var jc=0;jc<3;jc++){
  var jx=-.58+jc*.58;
  bx(st7,jx,1.86,-3.02,.46,.62,.34,
   jc===1?rust:olive);
  bx(st7,jx,2.24,-3.02,.3,.09,.12,iron);
  cy(st7,jx+.14,2.2,-3.16,.11,.12,amber,8);}
 segment(st7,[-.8,1.5,-2.85],[-.8,1.05,-2.6],.05,steel);
 segment(st7,[.8,1.5,-2.85],[.8,1.05,-2.6],.05,steel);
 bx(st7,-1.3,.95,-1.9,.3,.85,1.1,slate);
 bx(st7,-1.3,1.44,-1.9,.34,.1,1.16,iron);
 bx(st7,1.3,.95,-1.9,.3,.85,1.1,canvas);
 bx(st7,1.48,1.05,-1.9,.05,.2,.5,amber);
 segment(st7,[-1.05,2.05,-2.35],[1.05,2.05,-2.35],
  .018,iron);
 for(var fj=0;fj<7;fj++)
  bx(st7,-.96+fj*.32,1.85,-2.35,.23,.38,.03,
   fj%2?slate:amber,fj*.3);
 S.kitStages[7]=st7;
 finish(g,false);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,armour:false,spare:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[6])S.kitStages[6].setEnabled(chapter>=6);
 if(S.kitStages[7])S.kitStages[7].setEnabled(chapter>=7);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  armour:chapter>=6,spare:chapter>=7,
  chapter:chapter};}
function wallReadout(type,dist){
 if(type!=="wall")return null;
 dist=Math.max(0,Number(dist)||0);
 var band=dist<=6?"close":dist<=16?"good":"far";
 var text=band==="close"?
  "wall · "+Math.round(dist)+
   "m from the core, too tight, they will be at the core before it falls":
  band==="good"?
  "wall · "+Math.round(dist)+
   "m from the core, good depth, room for turrets behind it":
  "wall · "+Math.round(dist)+
   "m from the core, far out, a long perimeter to repair";
 return {band:band,dist:Math.round(dist),text:text};}
function bagEl(){
 var el=document.getElementById("r108bag");
 if(!el){el=document.createElement("div");
  el.id="r108bag";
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
function bagTick(){
 var el=bagEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.shock&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var dist=Math.hypot((ghost.x||0)-4,(ghost.z||0)+3);
 var r=wallReadout(ghost.type,dist);
 if(!r){el.style.opacity="0";return}
 var colour=r.band==="close"?"#bc5146":
  r.band==="good"?"#8da77c":"#d4b96a";
 var html="<b style='color:"+colour+"'>Wall</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastBagHTML){
  el.innerHTML=html;S.lastBagHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x+286,PL.z-36);
  var cy2=dy>240;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.land){var dt=Math.hypot(PL.x-548,PL.z-96);
  var ct=dt>720;if(ct!==S.landCulled){
   S.landCulled=ct;
   S.land.setEnabled(!ct);}}}
function yardTick(now){
 var dark=isDark()&&!extrasOff();
 if(S.glowMat)S.glowMat.emissiveColor=
  dark?new BABYLON.Color3(.62,.32,.1):
  new BABYLON.Color3(.24,.12,.04);
 if(S.tyreMat)S.tyreMat.emissiveColor=
  dark?new BABYLON.Color3(.05,.06,.07):
  new BABYLON.Color3(.01,.01,.02);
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
 var d=Math.hypot(PL.x+286,PL.z-36);
 if(d<18&&now-S.lastSoundAt>30000){
  S.lastSoundAt=now;
  playSample("hitwood",clamp(.16-d*.006,.04,.16));}
 var dt=Math.hypot(PL.x-548,PL.z-96);
 if(dt<190&&now-S.lastLandAt>34000){
  S.lastLandAt=now;
  playSample("wind",clamp(.18-dt*.0006,.04,.18));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)bagTick();}
 catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF107&&
      DF107.state().ready))return;
 S.ready=true;
 buildYard();buildLand();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.land)buildLand();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF108B={refreshYard:refreshYard,
 stacksFor:stacksFor,refreshKit:refreshKit,
 wallReadout:wallReadout,cableY:cableY,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","shock","kitOn"]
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
/* Round 108 wiring: panel section, R108 save trailer,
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
function aState(){try{return window.DF108A?DF108A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF108B?DF108B.state():{}}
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
 "~R99~","~R100~","~R101~","~R102~","~R103~","~R104~",
 "~R106~","~R107~","~R108~"];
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
 var finalOk=false,tail=code.split("~R108~");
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
 return "<div id='"+idPrefix+"108' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>TWENTIETH MORNING · CARTWRIGHT YARD "+
  "· SUSPENSION BRIDGE · ROUND 108</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Twentieth-morning plate "+
  (a.morning?"ON":"OFF")+
  " · shown "+(a.morningShown||0)+" twentieth mornings"+
  (a.lastMorningText?" · "+esc(a.lastMorningText):"")+
  (a.morningVisible?", showing now":"")+"<br>"+
  "Day-twenty checkpoint "+
  (a.twentyDay?"ON":"OFF")+" · "+
  (a.twentySaves||0)+" saved, first light of day 20"+
  (a.twentyPending?", one pending":"")+"<br>"+
  "Laptop window-resize guard "+
  (a.devGuard?"ON":"OFF")+
  " · "+(a.devSaves||0)+" resize checkpoints"+
  (a.lastDevText?"<br>"+esc(a.lastDevText):"")+
  "<br>Chapter cartwright yard chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.stacksOn||0)+
  "/12 wheel stacks (wood)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Suspension bridge far horizon · "+
  (b.landParts||0)+" parts, twin towers, main cables, "+
  "hangers, deck lamps, beacon "+(a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, door armour and window bars at chapter 6, "+
  "roof spare and jerry rack at 7, now chapter "+
  Math.max(1,b.kitChapter||1)+"<br>"+
  "Wall whisper "+
  (a.shock?"ON":"OFF")+
  " while placing walls<br>"+
  "Compact HUD fit "+(a.fit?"ON":"OFF")+
  " · secondary plates shrink in small windows"+
  (a.fitCompact?", compact now":"")+"<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r108='morning'>Morning plate "+
  (a.morning?"off":"on")+"</button>"+
  "<button data-r108='twentyDay'>Day-twenty checkpoint "+
  (a.twentyDay?"off":"on")+"</button>"+
  "<button data-r108='devGuard'>Resize guard "+
  (a.devGuard?"off":"on")+"</button>"+
  "<button data-r108='sounds'>Cartwright yard sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r108='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r108='shock'>Wall whisper "+
  (a.shock?"off":"on")+"</button>"+
  "<button data-r108='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r108='fit'>Compact HUD fit "+
  (a.fit?"off":"on")+"</button>"+
  "<button data-r108='copyreport'>Copy round 108 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r108]").forEach(
  function(btn){var act=btn.getAttribute("data-r108");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="copyreport"){
     if(window.DF108A)DF108A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF108A)DF108A.setPrefs(next);
    if(window.DF108B)DF108B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"108"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"108");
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
  twentyDay:!!a.twentyDay,
  devGuard:!!a.devGuard,
  sounds:!!a.sounds,beacon:!!a.beacon,
  shock:!!a.shock,kitOn:!!a.kitOn,fit:a.fit!==false,
  twentySaves:a.twentySaves||0,
  morningShown:a.morningShown||0,
  devSaves:a.devSaves||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF108A)DF108A.setPrefs(data);
 if(window.DF108B)DF108B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF107&&DF107.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R108~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R108~");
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
     "the Round 108 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF107&&
      DF107.state().ready&&window.DF108A&&window.DF108B&&
      DF108B.state().ready))return;
 S.ready=true;
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF108A)DF108A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest108/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("twentieth-morning-plate",function(){
  var ammo=DF108A.morningDecision(20,"day",20,2,40,20,
   true,false);
  var metal=DF108A.morningDecision(20,"day",20,60,2,20,
   true,false);
  var fuel=DF108A.morningDecision(20,"day",20,60,40,1,
   true,false);
  var full=DF108A.morningDecision(20,"day",20,60,40,20,
   true,false);
  var late=DF108A.morningDecision(20,"day",140,60,40,20,
   true,false);
  var day19=DF108A.morningDecision(19,"day",20,60,40,20,
   true,false);
  var night=DF108A.morningDecision(20,"night",20,60,40,20,
   true,false);
  return ammo.show&&metal.show&&fuel.show&&
   full.show&&
   ammo.title.indexOf("Ammo")>=0&&
   metal.title.indexOf("Metal")>=0&&
   fuel.title.indexOf("Fuel")>=0&&
   !late.show&&!day19.show&&!night.show?
   "Day 20 morning only, ammo, metal and fuel "+
   "read in the title, then it leaves":false;});
 step("day-twenty-checkpoint",function(){
  var dawn=DF108A.twentyDecision(20,"day",false,true,
   false,false);
  var again=DF108A.twentyDecision(20,"day",true,true,
   false,false);
  var before=DF108A.twentyDecision(19,"day",false,true,
   false,false);
  var night=DF108A.twentyDecision(20,"night",false,true,
   false,false);
  var busy=DF108A.twentyDecision(20,"day",false,true,
   false,true);
  var susp=DF108A.twentyDecision(20,"day",false,true,
   true,false);
  return dawn.save&&!again.save&&!before.save&&
   !night.save&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone?
   "once at first light of day 20, "+
   "busy and suspended postpone":false;});
 step("laptop-window-resize-guard",function(){
  var none=DF108A.resizeDecision(false,true,false,
   false,true,9999);
  var moved=DF108A.resizeDecision(true,true,false,
   false,true,9999);
  var busy=DF108A.resizeDecision(true,true,false,
   true,true,9999);
  var susp=DF108A.resizeDecision(true,true,true,
   false,true,9999);
  var recent=DF108A.resizeDecision(true,true,false,
   false,true,60);
  var off=DF108A.resizeDecision(true,true,false,
   false,false,9999);
  var menu=DF108A.resizeDecision(true,false,false,
   false,true,9999);
  var big=DF108A.bigResize(1280,800,1920,1080);
  var small=DF108A.bigResize(1900,1060,1920,1080);
  return !none.save&&moved.save&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone&&
   !recent.save&&!off.save&&!menu.save&&
   big&&!small?
   "checkpoints on a big resize only, "+
   "busy and suspended postpone":false;});
 step("compact-hud-fit",function(){
  var small=DF108A.fitDecision(1024,640,true,true);
  var short=DF108A.fitDecision(1440,620,true,true);
  var roomy=DF108A.fitDecision(1440,900,true,true);
  var off=DF108A.fitDecision(1024,640,true,false);
  var menu=DF108A.fitDecision(1024,640,false,true);
  return small.compact&&short.compact&&
   !roomy.compact&&!off.compact&&!menu.compact?
   "plates shrink under 1150x680, full size "+
   "in roomy windows, never in menus":false;});
 step("chapter-cartwright-yard",function(){
  var f1=DF108B.refreshYard(0,1);
  var f3=DF108B.refreshYard(19,3);
  var f5=DF108B.refreshYard(50,5);
  DF108B.refreshYard();
  var b=DF108B.state();
  return b.yard&&f5.parts>=200&&
   f1.stacks===0&&f3.stacks===6&&f5.stacks===12&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   f5.parts+" parts at full stores, wheel stacks "+
   "track wood 0/6/12, chapters 2-5 add stages":
   false;});
 step("suspension-bridge",function(){
  var b=DF108B.state();
  var mid=DF108B.cableY(0),tower=DF108B.cableY(48),
   anchor=DF108B.cableY(88);
  return b.land&&b.landParts>=300&&
   tower>mid&&mid>25&&anchor<10?
   b.landParts+" parts far horizon, cables sag "+
   "from tower "+tower+" to midspan "+mid+
   ", hangers, deck lamps":false;});
 step("truck-kit",function(){
  var t1=DF108B.refreshKit(1);
  var t6=DF108B.refreshKit(6);
  var t7=DF108B.refreshKit(7);
  DF108B.refreshKit();
  var b=DF108B.state();
  return b.kit&&b.kitParts>=55&&
   !t1.armour&&t6.armour&&!t6.spare&&t7.spare&&
   t7.parts>t6.parts&&t6.parts>t1.parts?
   b.kitParts+" parts on the truck; door armour "+
   "and window bars at chapter 6, roof spare and "+
   "jerry rack at 7":false;});
 step("wall-whisper",function(){
  var close=DF108B.wallReadout("wall",3);
  var good=DF108B.wallReadout("wall",11);
  var far=DF108B.wallReadout("wall",24);
  var bag=DF108B.wallReadout("sandbag",11);
  return close.band==="close"&&good.band==="good"&&
   far.band==="far"&&bag===null?
   close.text+" | "+far.text+
   "; silent for other builds":false;});
 step("export-chain-r108",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R108 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r108proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 108 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 108\n"+JSON.stringify(DF108.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF108={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,morning:a.morning,
   morningVisible:a.morningVisible,
   morningShown:a.morningShown,
   twentySaves:a.twentySaves,
   devSaves:a.devSaves,
   lastDevText:a.lastDevText,
   fitCompact:a.fitCompact,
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
