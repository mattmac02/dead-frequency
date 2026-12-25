/* Round 109 performance layer (late): distance streaming for the
   streamed district roots, material dedupe, and the perf readout.
   Round layers cull their yards at 130-280m, which never triggers
   in a 176m world, so ~10k meshes stayed enabled at spawn. Here
   static roots beyond 82m are parked (disabled + world matrices
   frozen) and restored inside 70m, well outside the camera's
   view and fog, so play looks identical while the scene graph
   the renderer walks each frame shrinks to the nearby district. */
(function(){
"use strict";
var S={ready:false,parked:0,roots:0,scanned:0,deduped:0,
 dedupePasses:0,errors:0,lastActive:0,lastMeshes:0};
var PARK_R=82,UNPARK_R=70;
var cache=new WeakMap();
var EXCLUDE=/char|hero|door|gate|ground|ring|blob|cshadow|rain|sky|sun|moon|truck|vehicle|npc|zombie|core|player|ghost|stick|hud|casing|tracer|bullet|projectile|particle|muzzle|flash|loot|pickup|beacon|flag/i;
function focus(){
 if(window.PL)return PL;
 return {x:0,z:0};
}
function classify(root){
 var meshes=root.getChildMeshes?root.getChildMeshes():[];
 if(root.getClassName&&root.getClassName()==="Mesh")
  meshes=[root].concat(meshes);
 var info={meshes:meshes.length,never:false,parked:false,
  cx:0,cz:0,span:0,leaf:false};
 if(EXCLUDE.test(root.name||""))info.never=true;
 else if(meshes.length<8){
  /* Leaf roots: the core city is thousands of single meshes.
     Park far static leaves too, using their bounding centre. */
  if(root.getClassName&&root.getClassName()==="Mesh"&&
     !root.billboardMode&&
     !(root.metadata&&root.metadata.gateDoor)){
   try{
    var c=root.getBoundingInfo().boundingBox.centerWorld;
    info.cx=c.x;info.cz=c.z;info.leaf=true;
    info.span=1;
   }catch(e){info.never=true;}
  }else info.never=true;
 }
 else{
  try{
   var bb=root.getHierarchyBoundingVectors(true);
   info.cx=(bb.min.x+bb.max.x)/2;
   info.cz=(bb.min.z+bb.max.z)/2;
   info.span=Math.max(bb.max.x-bb.min.x,bb.max.z-bb.min.z);
   if(info.span>70)info.never=true;
   if(meshes.some(function(m){
     return m.metadata&&m.metadata.gateDoor;}))
    info.never=true;
  }catch(e){info.never=true;}
 }
 cache.set(root,info);
 S.scanned++;
 return info;
}
function setParked(root,info,park){
 try{
  root.setEnabled(!park);
  info.meshesList=info.meshesList||root.getChildMeshes();
  info.meshesList.forEach(function(m){
   try{
    if(park){m.freezeWorldMatrix();
     m.doNotSyncBoundingInfo=true;}
    else{m.unfreezeWorldMatrix();
     m.doNotSyncBoundingInfo=false;}
   }catch(e){}
  });
 }catch(e){S.errors++;}
 info.parked=park;
}
function streamTick(){
 if(!window.scene||!window.G||!G.ready)return;
 var f=focus(),budgetNew=400,parked=0,roots=0;
 var list=scene.rootNodes.slice();
 for(var i=0;i<list.length;i++){
  var root=list[i];
  var info=cache.get(root);
  if(!info){
   if(budgetNew<=0)continue;
   info=classify(root);
   budgetNew-=info.leaf?1:8;
  }
  if(info.never)continue;
  roots++;
  var d=Math.hypot(f.x-info.cx,f.z-info.cz);
  if(!info.parked&&d>PARK_R)setParked(root,info,true);
  else if(info.parked&&d<UNPARK_R)setParked(root,info,false);
  if(info.parked)parked++;
 }
 S.parked=parked;S.roots=roots;
}
/* Material dedupe: round layers create a fresh StandardMaterial
   per colour per yard (2,487 creations, no cache). Meshes sharing
   identical diffuse/emissive/specular share one canonical
   material instead, cutting state switches. Animated materials
   (signs, gauges, beacons, lamps...) and textured/transparent
   materials are excluded; duplicates are left undisposed because
   round closures may still reference them. */
var ANIM=/sign|gauge|beacon|lamp|glow|light|fire|flame|water|glass|pulse|blink|warn|alert|core|hp|health|emissive/i;
var canonical=new Map();
function matKey(m){
 if(!m||m.alpha!==1||m.diffuseTexture||m.bumpTexture||
    m.emissiveTexture||ANIM.test(m.name||""))return null;
 var d=m.diffuseColor,e=m.emissiveColor,s=m.specularColor;
 if(!d||!e||!s)return null;
 return [d.r,d.g,d.b,e.r,e.g,e.b,s.r,s.g,s.b]
  .map(function(v){return v.toFixed(3);}).join(",");
}
function dedupeTick(){
 if(!window.scene||!window.G||!G.ready)return;
 if(window.DF109M&&DF109M.queueDepth()>24)return;
 var changed=0,meshes=scene.meshes;
 for(var i=0;i<meshes.length;i++){
  var m=meshes[i],key=matKey(m.material);
  if(!key)continue;
  var canon=canonical.get(key);
  if(!canon){canonical.set(key,m.material);continue;}
  if(canon!==m.material){m.material=canon;changed++;}
 }
 S.deduped+=changed;S.dedupePasses++;
}
/* Perf readout in the menu card and at the foot of open sheets. */
function fmtMs(v){return v?(v/1000).toFixed(1)+"s":"-";}
function readoutText(){
 var M=window.DF109M||{};
 var menu=M.menuReadyAt?M.menuReadyAt-M.t0:0;
 var start=(M.startClickAt&&M.playableAt)?
  M.playableAt-M.startClickAt:0;
 var fps=window.engine?Math.round(engine.getFps()):0;
 if(!isFinite(fps))fps="-";
 return "LOAD menu "+fmtMs(menu)+
  " · start→play "+(start?Math.round(start)+"ms":"-")+
  " · meshes "+S.lastMeshes+" (active "+S.lastActive+")"+
  " · parked districts "+S.parked+"/"+S.roots+
  " · stream queue "+(M.queueDepth?M.queueDepth():0)+
  " · fps "+fps;
}
function readoutTick(){
 try{
  if(window.scene)S.lastMeshes=scene.meshes.length;
  var el=document.getElementById("df109perf");
  if(!el){
   var btn=document.getElementById("startBtn");
   if(!btn||!btn.parentNode)return;
   el=document.createElement("div");
   el.id="df109perf";
   el.style.cssText="margin-top:8px;font:500 11.5px "+
    "'IBM Plex Mono',monospace;letter-spacing:.04em;"+
    "color:var(--m,#9a9e94);text-align:center;line-height:1.5";
   btn.parentNode.insertBefore(el,btn.nextSibling);
  }
  var txt=readoutText();
  if(el.textContent!==txt)el.textContent=txt;
  var sheet=document.getElementById("sheetBody");
  var wrap=document.getElementById("sheetWrap");
  if(sheet&&wrap&&!wrap.classList.contains("hidden")){
   var s2=document.getElementById("df109perfSheet");
   if(!s2){
    s2=document.createElement("div");
    s2.id="df109perfSheet";
    s2.style.cssText="margin:10px 0;font:500 11.5px "+
     "'IBM Plex Mono',monospace;color:var(--m,#9a9e94)";
    sheet.appendChild(s2);
   }
   if(s2.textContent!==txt)s2.textContent=txt;
  }
 }catch(e){S.errors++;}
}
function init(){
 if(S.ready)return;
 S.ready=true;
 var hook=((window.DF109M&&DF109M.rawSetInterval)||setInterval)(function(){
  if(window.scene&&scene.onAfterRenderObservable){
   clearInterval(hook);
   scene.onAfterRenderObservable.add(function(){
    S.lastActive=scene.getActiveMeshes().length;
    S.lastMeshes=scene.meshes.length;
   });
  }
 },300);
 /* DF109 ticks are cheap and time-sensitive; bypass the
    streamed-build queue so parking/readout stay current. */
 var raw=(window.DF109M&&DF109M.rawSetInterval)||setInterval;
 raw(streamTick,500);
 raw(dedupeTick,15000);
 raw(readoutTick,250);
 readoutTick();
}
window.DF109={
 state:function(){
  var M=window.DF109M||{};
  return {ready:S.ready,
   menuMs:M.menuReadyAt?Math.round(M.menuReadyAt-M.t0):null,
   startToPlayMs:(M.startClickAt&&M.playableAt)?
    Math.round(M.playableAt-M.startClickAt):null,
   longTasks:M.longTasks,longestTaskMs:Math.round(M.longestTask||0),
   intervalsRun:M.intervalsRun,
   intervalsDeferred:M.intervalsDeferred,
   queueDepth:M.queueDepth?M.queueDepth():null,
   queuePeak:M.queuePeak,heavyCallbacks:M.heavyCallbacks,
   loadersLoaded:!!M.loadersLoaded,
   meshes:S.lastMeshes,activeMeshes:S.lastActive,
   parkedRoots:S.parked,streamRoots:S.roots,
   dedupedMeshes:S.deduped,dedupePasses:S.dedupePasses,
   errors:S.errors};
 },
 streamTick:streamTick,dedupeTick:dedupeTick
};
init();
})();
