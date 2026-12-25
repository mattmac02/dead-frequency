/* Round 119 drastic playability cut. Matt: essentially
   unplayable, whatever drastic measure needed; spawn/nearby
   experience preserved, far detail sacrificed first, costly
   features gated behind quality. Default is now the
   Performance preset (game.js aN: CSS-res render, 512px
   near shadow at 1/3 rate, post off, rain capped).
   This layer:
   1. Merged-source compaction. df114 merge disabled ~7.5k
      source meshes but left them in scene.meshes, so every
      frame's active-mesh evaluation and every budgeted
      sweep (cull/freeze/dedupe/shadow/GC) iterated dead
      meshes. One in-place pass removes them from
      scene.meshes/rootNodes/shadow list. Hierarchy is
      untouched (group dispose, classify counts and
      occlusion lists still see them); only the flat
      per-frame lists shrink. scene.removeMesh per mesh
      would be indexOf+splice quadratic, hence batch.
   2. Merged-cell distance budget. Cell-merged meshes are
      scene-root, so district parking never disabled them:
      far merged cells drew whenever in frustum. Toggle by
      predicted-focus distance with hysteresis, radius
      adapts to the active-mesh budget (Performance 1500,
      Balanced 2200): over budget tightens, under relaxes.
      Owner-merged (parented structures/containers) and
      occluder-merged near the player are never touched
      inside 92m, so spawn/base look is unchanged.
   3. Material light cap without the quadratic dirty scan:
      setting maxSimultaneousLights per material rescans
      every mesh (the 9.1s rounds-02:742 task). Block the
      dirty mechanism, set all caps, then one pass marking
      submesh defines light-dirty. Performance cap 3.
   4. Far model packs (street/poi) stream idle-only:
      after START presents and frames are healthy, or a
      long menu wait. Core pack still preloads in menu. */
(function(){
"use strict";
var S={ready:false,errors:0,compacted:0,compactPasses:0,
 mergedKnown:0,mergedOff:0,radius:84,budget:1500,
 activeSeen:0,lightCap:0,lightCapApplied:0,
 extKicked:"",ticks:0};
function playing(){return !!(window.G&&G.playing);}
function blackout(){
 var M=window.DF109M;
 return playing()&&M&&M.startClickAt&&!M.presentedAt;
}
function quality(){return (window.G&&G.quality)||"low";}
function focus(){
 var pl=window.PL;
 if(!pl||!isFinite(pl.x))return{x:0,z:7,px:0,pz:7};
 var px=pl.x,pz=pl.z;
 if(playing()&&isFinite(pl.vx)&&isFinite(pl.vz)){
  var sp=Math.hypot(pl.vx,pl.vz);
  if(sp>1.5){
   var look=Math.min(40,sp*5)/sp;
   px+=pl.vx*look;pz+=pl.vz*look;
  }
 }
 return{x:pl.x,z:pl.z,px:px,pz:pz};
}
/* ---- 1. merged-source compaction ---- */
var lastMergedSources=-1;
function compact(){
 if(!window.scene||!window.DF114)return;
 var src=DF114.state().mergedSources;
 if(src===lastMergedSources)return;
 lastMergedSources=src;
 var meshes=scene.meshes,w=0,removed=0;
 for(var r=0;r<meshes.length;r++){
  var m=meshes[r];
  if(m&&m.metadata&&m.metadata.df114merged&&
     !m.isEnabled()){
   removed++;
   try{
    if(!m.parent&&m._removeFromSceneRootNodes)
     m._removeFromSceneRootNodes();
   }catch(e){}
   continue;
  }
  meshes[w++]=m;
 }
 if(removed){
  meshes.length=w;
  S.compacted+=removed;S.compactPasses++;
  try{
   if(window.DF&&DF.shadowGen){
    var ae=DF.shadowGen();
    if(ae){
     var rl=ae.getShadowMap().renderList;
     if(rl){
      var w2=0;
      for(var i=0;i<rl.length;i++){
       var c=rl[i];
       if(c&&c.metadata&&c.metadata.df114merged)
        continue;
       rl[w2++]=c;
      }
      rl.length=w2;
     }
    }
   }
  }catch(e){S.errors++;}
 }
}
/* ---- 2. merged-cell distance budget ---- */
var mergedList=[],mergedCursor=0,mergedScanAt=0;
function collectMerged(){
 mergedList=[];
 var meshes=scene.meshes;
 for(var i=0;i<meshes.length;i++){
  var m=meshes[i];
  if(!m||m.name!=="df114m"||m.parent)continue;
  var cx=0,cz=0;
  try{
   var bb=m.getBoundingInfo().boundingBox;
   cx=bb.centerWorld.x;cz=bb.centerWorld.z;
  }catch(e){continue;}
  mergedList.push({m:m,cx:cx,cz:cz,on:m.isEnabled()});
 }
 S.mergedKnown=mergedList.length;
 mergedCursor=0;
}
function mergedTick(){
 if(!window.scene)return;
 var now=performance.now();
 if(now-mergedScanAt>15000||!mergedList.length){
  mergedScanAt=now;collectMerged();
 }
 var q=quality();
 S.budget=q==="low"?450:q==="med"?1400:3200;
 var base=(q==="low"?54:q==="med"?84:112)*(window.__df120RadiusMul||1);
 /* Adaptive radius: sampled active count over budget
    tightens the ring, well under relaxes toward base. */
 try{S.activeSeen=scene.getActiveMeshes().length;}
 catch(e){}
 if(playing()&&S.activeSeen>S.budget)
  S.radius=Math.max(q==="low"?38:56,S.radius-6);
 else if(S.radius<base)S.radius=Math.min(base,S.radius+3);
 else if(S.radius>base)S.radius=base;
 var f=focus(),onR=S.radius,offR=S.radius+16;
 var n=mergedList.length,seen=0,off=0;
 while(seen<n&&seen<260){
  var e=mergedList[mergedCursor%n];
  mergedCursor++;seen++;
  if(e.m.isDisposed&&e.m.isDisposed())continue;
  var pd=Math.hypot(e.cx-f.px,e.cz-f.pz);
  var ad=Math.hypot(e.cx-f.x,e.cz-f.z);
  if(!e.on&&pd<onR){e.m.setEnabled(true);e.on=true;}
  else if(e.on&&ad>offR&&pd>offR){
   e.m.setEnabled(false);e.on=false;
  }
 }
 for(var i=0;i<n;i++)if(!mergedList[i].on)off++;
 S.mergedOff=off;
}
/* ---- 3. material light cap, one dirty pass ---- */
var capForQuality={low:3,med:4,high:4},capAppliedFor="",
 capMatsSeen=0;
function lightCapTick(){
 if(!window.scene||!window.G)return;
 var q=quality(),cap=capForQuality[q]||4;
 try{
  if(window.engine&&/swift|software|llvmpipe/i.test(
   engine.getGlInfo().renderer))cap=2;
 }catch(e){}
 S.lightCap=cap;
 if(capAppliedFor===q+":"+cap&&
    scene.materials.length-capMatsSeen<80)return;
 capAppliedFor=q+":"+cap;
 capMatsSeen=scene.materials.length;
 try{
  /* Apply early (before first render compiles materials)
     and scope the dirty pass to changed materials only:
     marking every define light-dirty would recompile the
     whole city on the first in-play frame. Core materials
     are minted capped in game.js M(); this catches layer
     and glTF materials and quality switches. */
  var mats=scene.materials,changed=new Set();
  scene.blockMaterialDirtyMechanism=true;
  for(var i=0;i<mats.length;i++){
   var m=mats[i];
   if(m&&"maxSimultaneousLights" in m&&
      m.maxSimultaneousLights!==cap){
    m.maxSimultaneousLights=cap;changed.add(m);
   }
  }
  scene.blockMaterialDirtyMechanism=false;
  if(changed.size){
   var meshes=scene.meshes;
   for(var j=0;j<meshes.length;j++){
    if(!changed.has(meshes[j].material))continue;
    var sm=meshes[j].subMeshes;
    if(!sm)continue;
    for(var k=0;k<sm.length;k++){
     var dw=sm[k]._drawWrappers;
     if(!dw)continue;
     for(var d=0;d<dw.length;d++){
      var def=dw[d]&&dw[d].defines;
      if(def&&def.markAsLightDirty)
       def.markAsLightDirty(false);
     }
    }
   }
   S.lightCapApplied+=changed.size;
  }
 }catch(e){
  try{scene.blockMaterialDirtyMechanism=false;}catch(_){}
  S.errors++;
 }
}
/* ---- 4. far model packs idle-only ---- */
var extStage=0,extKickedAt=0;
function extTick(){
 /* R120 Safe Performance: far model packs never load;
    core pack only. Balanced/Quality stream as before. */
 if(quality()==="low")return;
 if(extStage>=2||!window.DF||!DF.extLoadPack)return;
 var M=window.DF109M;
 var menuWait=M&&performance.now()-M.t0>45000;
 var playIdle=playing()&&M&&M.presentedAt&&
  performance.now()-M.presentedAt>8000&&M.frameEMA<22;
 if(!menuWait&&!playIdle)return;
 /* Sequential: next pack only after the previous one
    finished and a quiet gap, never both at once. */
 if(extStage===1){
  var prev=DF.ext&&DF.ext.packs&&DF.ext.packs.street;
  if(prev&&!prev.done)return;
  if(performance.now()-extKickedAt<20000)return;
 }
 var pack=extStage===0?"street":"poi";
 extStage++;extKickedAt=performance.now();
 S.extKicked=pack;
 try{
  var p=DF.extLoadPack(pack);
  if(p&&p.then)p.then(function(){},function(){});
 }catch(e){S.errors++;}
}
function tick(){
 S.ticks++;
 try{
  if(!window.scene||!window.G||blackout())return;
  var M=window.DF109M;
  var healthy=!playing()||!M||M.frameEMA<24;
  if(healthy)compact();
  mergedTick();
  lightCapTick();
  extTick();
 }catch(e){S.errors++;}
}
function init(){
 if(S.ready)return;
 S.ready=true;
 var raw=(window.DF109M&&DF109M.rawSetInterval)||setInterval;
 raw(tick,700);
}
window.DF119={
 state:function(){
  return{ready:S.ready,build:"R120",
   compacted:S.compacted,compactPasses:S.compactPasses,
   mergedKnown:S.mergedKnown,mergedOff:S.mergedOff,
   radius:S.radius,budget:S.budget,
   activeSeen:S.activeSeen,lightCap:S.lightCap,
   lightCapApplied:S.lightCapApplied,
   extKicked:S.extKicked,ticks:S.ticks,errors:S.errors};
 },
 tick:tick
};
init();
})();
