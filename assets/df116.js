/* Round 116 heavy optimization, iteration 3 of the
   recursive perf series. R115 baseline (menu, fresh audit):
   active 573, queue 126, longest task 5,970ms, materials
   823, merged 2,954/495, menu 9.0s (software WebGL).
   Scheduler distance-ordering/throttling, RAF metadata
   caching, load-stage timing/chunking and the governor
   grain floor live in index.html and game.js. This layer:
   1. Orphan material GC. R114/R115 sharing repointed
      meshes at canonical materials but never disposed the
      orphans, so scene.materials stayed ~823. Two-pass
      dispose: a layer material (rNNN_ name, opaque, no
      textures, non-animated name) must be unreferenced by
      every mesh in two passes 10s+ apart before disposal,
      so a stored material a layer reassigns later is not
      pulled from under it. No material freeze: frozen
      StandardMaterials risk stale light uniforms across
      day/night palette changes (documented since R115).
   2. Static freeze sweep for layer-built meshes that
      arrived after the initWorld freeze pass: freeze world
      matrices so per-frame matrix updates skip them.
      Characters/dynamic/animated ancestors excluded.
   3. Reporting: referenced vs total materials, disposed,
      frozen, scheduler JS ms/s (interval vs RAF), far
      throttles, distance-tagged layers, top JS owner,
      slowest load stage. */
(function(){
"use strict";
var S={ready:false,disposed:0,frozen:0,errors:0,
 matsRef:0,matsTotal:0,gcPasses:0,tickMs:0};
var ANIM=/sign|gauge|beacon|lamp|glow|light|fire|flame|water|glass|pulse|blink|warn|alert|core|hp|health|emissive|sky|sun|moon|rain|ghost|ring|blob|hud|char|hero/i;
var DYN=/char|hero|door|gate|ring|blob|cshadow|rain|sky|sun|moon|truck|vehicle|npc|zombie|core|player|ghost|stick|hud|casing|tracer|bullet|projectile|particle|muzzle|flash|loot|pickup|beacon|flag|sign|gauge|lamp|glow|fire|flame|water|glass|pulse|blink|warn|alert|turret|flood|generator|spike|wire|mine|thead|toolbelt|looseStrap/i;
function playing(){return !!(window.G&&G.playing);}
function blackout(){
 var M=window.DF109M;
 return playing()&&M&&M.startClickAt&&!M.presentedAt;
}
function ancestorDyn(m){
 var n=m;
 while(n){
  if(n.name&&DYN.test(n.name))return true;
  n=n.parent;
 }
 return false;
}
/* ---- orphan material GC, chunked referenced scan ---- */
var gcCursor=0,gcRef=null,gcSeen=new Map(),gcRestUntil=0;
function gcChunk(budgetMs){
 if(performance.now()<gcRestUntil)return;
 var meshes=scene.meshes,t0=performance.now();
 if(!gcRef){gcRef=new Set();gcCursor=0;}
 var end=Math.min(meshes.length,gcCursor+4000);
 for(var i=gcCursor;i<end;i++){
  if((i&255)===0&&i>gcCursor&&
     performance.now()-t0>budgetMs){
   gcCursor=i;return;
  }
  var mat=meshes[i]&&meshes[i].material;
  if(!mat)continue;
  if(mat.subMaterials){
   mat.subMaterials.forEach(function(sm){
    if(sm)gcRef.add(sm);});
  }else gcRef.add(mat);
 }
 gcCursor=end;
 if(gcCursor<meshes.length)return;
 /* Full referenced set collected: evaluate candidates. */
 var now=performance.now(),mats=scene.materials.slice();
 S.matsRef=gcRef.size;S.matsTotal=mats.length;
 S.gcPasses++;
 mats.forEach(function(mat){
  if(gcRef.has(mat)){gcSeen.delete(mat);return;}
  if(!/^r\d+[a-z]?_/.test(mat.name||""))return;
  if(ANIM.test(mat.name))return;
  if(mat.alpha<0.999||mat.diffuseTexture||
     mat.bumpTexture||mat.emissiveTexture)return;
  var first=gcSeen.get(mat);
  if(!first){gcSeen.set(mat,now);return;}
  if(now-first<10000)return;
  gcSeen.delete(mat);
  try{mat.dispose();S.disposed++;}catch(e){S.errors++;}
 });
 gcRef=null;gcCursor=0;
 gcRestUntil=now+(playing()?60000:15000);
}
/* ---- static freeze sweep ---- */
var freezeCursor=0;
function freezeChunk(budgetMs){
 var meshes=scene.meshes,t0=performance.now(),n=meshes.length;
 if(!n)return;
 var seen=0;
 while(seen<n){
  if(seen>0&&(seen&63)===0&&
     performance.now()-t0>budgetMs)break;
  var m=meshes[freezeCursor%n];freezeCursor++;seen++;
  if(freezeCursor>=n*2){freezeCursor=0;
   S.freezeSweeps=(S.freezeSweeps||0)+1;}
  if(!m||m.billboardMode||m.skeleton)continue;
  if(m.metadata&&(m.metadata.gateDoor||
     m.metadata.df114group))continue;
  try{
   if(m.isWorldMatrixFrozen)continue;
  }catch(e){continue;}
  if(ancestorDyn(m))continue;
  try{
   /* Freeze matrix only: doNotSyncBoundingInfo before
      bounding info exists can strand culling bounds at
      the origin. */
   m.freezeWorldMatrix();
   S.frozen++;
  }catch(e){S.errors++;}
 }
}
/* Shader/material prewarm at the menu: compile distinct
   materials chunked before START so first sight in play
   does not pay shader compile as a spike. One async
   compile per tick, menu only. */
var prewarmCursor=0,prewarmSeen=new Set(),
 prewarmPending=0,prewarmDone=false,prewarmMeshes=0;
function prewarmChunk(){
 /* R117: up to 4 concurrent async compiles at the menu
    (was 1 per 500ms tick, so most materials still compiled
    on first sight far from base). In play only as idle
    remainder: one at a time, healthy frames, after the
    presented frame has settled. */
 var M=window.DF109M;
 /* R119: software renderer shader compiles take seconds
    each; prewarm there saturates the menu and proves
    nothing about a laptop. Real GPUs keep prewarm. */
 try{
  if(window.engine&&/swift|software|llvmpipe/i.test(
   engine.getGlInfo().renderer))return;
 }catch(e){}
 var cap;
 if(!playing())cap=(M&&M.frameEMA>50)?1:4;
 else if(M&&M.presentedAt&&
   performance.now()-M.presentedAt>5000&&M.frameEMA<20)
  cap=1;
 else return;
 if(prewarmDone&&scene.meshes.length-prewarmMeshes<300)
  return;
 if(prewarmDone){prewarmDone=false;prewarmCursor=0;}
 var meshes=scene.meshes,scanned=0;
 while(prewarmPending<cap&&scanned<1500&&
       prewarmCursor<meshes.length){
  scanned++;
  var m=meshes[prewarmCursor++],mat=m&&m.material;
  if(!mat||mat.subMaterials||prewarmSeen.has(mat))
   continue;
  prewarmSeen.add(mat);
  if(!mat.forceCompilationAsync)continue;
  prewarmPending++;
  (function(mat,m){
   try{
    var pr=mat.forceCompilationAsync(m);
    if(pr&&pr.then)pr.then(function(){
     prewarmPending--;S.prewarmed=(S.prewarmed||0)+1;
    },function(){prewarmPending--;});
    else{prewarmPending--;
     S.prewarmed=(S.prewarmed||0)+1;}
   }catch(e){prewarmPending--;S.errors++;}
  })(mat,m);
 }
 if(prewarmCursor>=meshes.length&&prewarmPending===0){
  prewarmDone=true;prewarmMeshes=meshes.length;
 }
}
function tick(){
 S.ticks=(S.ticks||0)+1;
 try{
  if(!window.scene||!window.G||!G.ready||blackout())return;
  var t0=performance.now();
  if(S.freezeSweeps<3)freezeChunk(playing()?0.4:6);
  if(!playing()||!window.DF109M||DF109M.frameEMA<20)
   gcChunk(playing()?0.5:6);
  prewarmChunk();
  S.tickMs=+(performance.now()-t0).toFixed(2);
 }catch(e){S.errors++;}
}
function init(){
 if(S.ready)return;
 S.ready=true;
 var raw=(window.DF109M&&DF109M.rawSetInterval)||setInterval;
 raw(tick,350);
}
window.DF116={
 state:function(){
  var M=window.DF109M||{};
  var js=M.jsPerSec?M.jsPerSec():{interval:0,raf:0};
  var owners=M.topOwners?M.topOwners():[];
  var stages=window.__dfStages||[],stageMax="-";
  stages.forEach(function(st){
   if(stageMax==="-"||st.ms>stageMax.ms)stageMax=st;
  });
  return {ready:S.ready,build:"R119",
   matsRef:S.matsRef,
   matsTotal:window.scene?scene.materials.length:S.matsTotal,
   disposed:S.disposed,gcPasses:S.gcPasses,
   frozen:S.frozen,tickMs:S.tickMs,ticks:S.ticks||0,
   prewarmed:S.prewarmed||0,prewarmSeen:prewarmSeen.size,
   prewarmDone:prewarmDone,
   jsInterval:js.interval,jsRaf:js.raf,
   farThrottled:M.farThrottled||0,
   distKnown:M.distKnown||0,
   topOwner:owners.length?
    owners[0].owner+":"+owners[0].ms+"ms":"-",
   topOwners:owners,
   stageMax:stageMax==="-"?"-":
    stageMax.stage+":"+stageMax.ms+"ms",
   stages:stages,errors:S.errors};
 },
 tick:tick
};
init();
})();
