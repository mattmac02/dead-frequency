/* Round 114 heavy optimization, iteration 1 of the recursive
   perf series. Baseline R113 (audit probe, menu): 11,422 meshes,
   8,692 active, queue 119, longest task 8,367ms. Root causes:
   1. Babylon ScenePerformancePriority.Intermediate sets
      alwaysSelectAsActiveMesh=true on every mesh created, so
      frustum culling never ran: ~8.7k active meshes/draw calls
      every frame regardless of where the camera looked.
   2. Thousands of tiny static prop meshes (one draw each).
   3. Governor degraded render scale to 3.6x (grain) before
      touching shadows/rain, and Medium rendered at CSS res on
      retina (half native), so the game looked grainy even
      before degrading. Governor/dt fixes live in game.js;
      scheduler budgets in index.html.
   This layer: restores frustum culling, merges static geometry
   by material + 18m cell (near cells first, budgeted), caps
   far dynamic lights, and reports counts for the baseline
   table. Excluded from merging/freezing: occluders (material
   fade), player structures, loot containers, characters,
   doors/gates, vehicles, turrets, animated/emissive/sign/
   water/fire meshes, transparent/billboard/instanced meshes. */
(function(){
"use strict";
var S={ready:false,culled:0,frozen:0,mergedGroups:0,
 mergedSources:0,mergeFailed:0,lightsOff:0,lightsTotal:0,
 errors:0,passes:0,phase:"idle",activeNow:0,activePeak:0,
 drawsEst:0,scaling:0,scanTotal:0,candidates:0,restUntil:0,
 lastMeshCount:0,firstCompleteAt:0,scanStartAt:0};
var CELL=22,MIN_GROUP=4,MAX_SPAN=34;
var DYN=/char|hero|door|gate|ground|ring|blob|cshadow|rain|sky|sun|moon|truck|vehicle|npc|zombie|core|player|ghost|stick|hud|casing|tracer|bullet|projectile|particle|muzzle|flash|loot|pickup|beacon|flag|sign|gauge|lamp|glow|fire|flame|water|glass|pulse|blink|warn|alert|turret|flood|generator|spike|wire|mine|df114m/i;
var ALPHA_DYN=/ring|blob|cshadow|glow|sign|glass|water|beacon|flag|lamp|fire|flame|pulse|blink|warn|alert|gauge|hud|ghost/i;
var ANIM_MAT=/sign|gauge|beacon|lamp|glow|light|fire|flame|water|glass|pulse|blink|warn|alert|core|hp|health|emissive/i;
function focus(){return window.PL||{x:0,z:0};}
function playing(){return !!(window.G&&G.playing);}
function blackout(){
 var M=window.DF109M;
 return playing()&&M&&M.startClickAt&&!M.presentedAt;
}
/* ---- exclusion sets, rebuilt each scan pass ---- */
var excluded=new Set();
var owners=new Map();
function addRoot(root){
 if(!root)return;
 try{
  if(root.getChildMeshes)
   root.getChildMeshes().forEach(function(m){excluded.add(m);});
  if(root.getClassName&&root.getClassName()==="Mesh")
   excluded.add(root);
 }catch(e){}
}
function ownRoot(root,owner){
 if(!root)return;
 try{
  var list=root.getChildMeshes?root.getChildMeshes():[];
  if(root.getClassName&&root.getClassName()==="Mesh")
   list=[root].concat(list);
  list.forEach(function(m){
   if(!owners.has(m))owners.set(m,owner);});
 }catch(e){}
}
/* Structures, containers and occluders merge per-owner so
   damage/removal (group dispose), loot state and occlusion
   fading keep working on the merged mesh. Characters stay
   fully excluded. */
function rebuildExcluded(){
 excluded=new Set();owners=new Map();
 try{
  (window.DF&&DF.occ||[]).forEach(function(o,idx){
   var owner={key:"oc"+idx,kind:"occ",occ:o};
   if(Array.isArray(o.src))o.src.forEach(function(r){
    ownRoot(r,owner);});
   else if(o.src&&o.src._front){
    o.src._front.forEach(function(r){ownRoot(r,owner);});
    (o.src._roofX||[]).forEach(function(r){
     ownRoot(r,owner);});
   }else ownRoot(o.src,owner);
  });
  (window.DF&&DF.structures||[]).forEach(function(st){
   if(st.type==="turret"||st.type==="flood"){
    addRoot(st.group);return;
   }
   ownRoot(st.group,{key:"st"+st.id,kind:"struct",
    group:st.group});
  });
  (window.DF&&DF.containers||[]).forEach(function(c){
   ownRoot(c.group,{key:"ct"+c.id,kind:"container",
    group:c.group});
   if(c.ring)excluded.add(c.ring);
  });
  (window.DF&&DF.zombies||[]).forEach(function(z){
   if(z.char)addRoot(z.char.group);});
  (window.DF&&DF.npcs||[]).forEach(function(n){
   if(n.char)addRoot(n.char.group);});
 }catch(e){S.errors++;}
}
var dynCache=new WeakMap();
function dynAncestor(m){
 var hit=dynCache.get(m);
 if(hit!==undefined)return hit;
 var n=m,result=false;
 while(n){
  if(n.name&&DYN.test(n.name)){result=true;break;}
  n=n.parent;
 }
 dynCache.set(m,result);
 return result;
}
function attrSig(m){
 var B=window.BABYLON;if(!B||!m.isVerticesDataPresent)return 0;
 var s=0;
 try{
  if(m.isVerticesDataPresent(B.VertexBuffer.UVKind))s|=1;
  if(m.isVerticesDataPresent(B.VertexBuffer.ColorKind))s|=2;
  if(m.isVerticesDataPresent(B.VertexBuffer.UV2Kind))s|=4;
  if(m.isVerticesDataPresent(B.VertexBuffer.TangentKind))s|=8;
 }catch(e){}
 return s;
}
/* Layers mint a fresh StandardMaterial per prop, so grouping
   by material identity never reaches MIN_GROUP. Group by
   material signature and share the first (canonical) material. */
var sigCache=new WeakMap();
function matSig(mat){
 var hit=sigCache.get(mat);
 if(hit)return hit;
 function col(c){return c?c.r.toFixed(3)+","+c.g.toFixed(3)+
  ","+c.b.toFixed(3):"-";}
 function tex(t){return t?t.uniqueId+":"+
  (t.uScale||1).toFixed(2)+","+(t.vScale||1).toFixed(2)+
  ","+(t.uOffset||0).toFixed(2)+","+(t.vOffset||0).toFixed(2)
  :"0";}
 hit=[col(mat.diffuseColor),col(mat.emissiveColor),
  col(mat.specularColor),col(mat.ambientColor),
  (mat.specularPower||0).toFixed(1),
  tex(mat.diffuseTexture),tex(mat.bumpTexture),
  tex(mat.emissiveTexture),
  (mat.alpha||1).toFixed(3),
  mat.disableLighting?1:0,mat.backFaceCulling?1:0,
  mat.useAlphaFromDiffuseTexture?1:0].join("|");
 sigCache.set(mat,hit);
 return hit;
}
var rej={excl:0,dyn:0,alpha:0,anim:0,span:0,other:0};
function candidate(m){
 if(!m||!m.material)return null;
 if(excluded.has(m)){rej.excl++;return null;}
 if(m.metadata&&(m.metadata.df114merged||
    m.metadata.df114group||m.metadata.gateDoor))return null;
 var mat=m.material;
 if(mat.subMaterials){rej.alpha++;return null;}
 if(mat.alpha<0.999&&
    (ALPHA_DYN.test(m.name||"")||
     (mat.name&&ALPHA_DYN.test(mat.name)))){
  rej.alpha++;return null;
 }
 if(mat.transparencyMode>0){rej.alpha++;return null;}
 if(mat.name&&ANIM_MAT.test(mat.name)){rej.anim++;return null;}
 if(m.billboardMode||m.isAnInstance||m.skeleton||
    m.morphTargetManager)return null;
 if(m.thinInstanceCount>0)return null;
 if(!m.geometry||m.getTotalVertices()<3)return null;
 if(m.visibility<0.999)return null;
 if(m.animations&&m.animations.length)return null;
 var owner=owners.get(m)||null;
 if(owner){
  if(m.name&&DYN.test(m.name)){rej.dyn++;return null;}
  var ud=owner.group&&owner.group.userData;
  if(ud&&ud.statusMat&&mat===ud.statusMat){
   rej.dyn++;return null;
  }
 }else if(dynAncestor(m)){rej.dyn++;return null;}
 var bb;
 try{bb=m.getBoundingInfo().boundingBox;}catch(e){return null;}
 var spanX=bb.maximumWorld.x-bb.minimumWorld.x;
 var spanZ=bb.maximumWorld.z-bb.minimumWorld.z;
 if(Math.max(spanX,spanZ)>MAX_SPAN){rej.span++;return null;}
 return {cx:bb.centerWorld.x,cz:bb.centerWorld.z,
  owner:owner};
}
/* ---- scan + merge state machine, budgeted per tick ---- */
var scanCursor=0,groups=null,groupList=null,groupCursor=0;
function beginScan(){
 rebuildExcluded();
 groups=new Map();scanCursor=0;S.candidates=0;
 rej={excl:0,dyn:0,alpha:0,anim:0,span:0,other:0};
 S.phase="scan";S.passes++;if(!S.scanStartAt)S.scanStartAt=performance.now();
 S.lastMeshCount=window.scene?scene.meshes.length:0;
}
function scanChunk(budgetMs){
 var meshes=scene.meshes,t0=performance.now();
 var end=Math.min(meshes.length,scanCursor+6000);
 for(var i=scanCursor;i<end;i++){
  if((i&63)===0&&performance.now()-t0>budgetMs){
   scanCursor=i;return false;
  }
  var m=meshes[i];
  /* Restore frustum culling on everything static-looking,
     merged or not. Dynamic ancestors keep always-active. */
  if(m.alwaysSelectAsActiveMesh&&!dynAncestor(m)&&
     !excluded.has(m)){
   /* Cheap flag flip only: bounding info was computed at
      build/freeze time. Recomputing matrices here starved
      the sweep behind the render it was trying to fix. */
   m.alwaysSelectAsActiveMesh=false;
   S.culled++;
  }
  var c=candidate(m);
  if(!c)continue;
  S.candidates++;
  var key=(c.owner?c.owner.key:
   Math.floor(c.cx/CELL)+","+Math.floor(c.cz/CELL))+
   "|"+matSig(m.material)+"|"+
   m.sideOrientation+"|"+(m.alphaIndex||0)+"|"+
   (m.renderingGroupId||0)+"|"+attrSig(m);
  var g=groups.get(key);
  if(!g){g={meshes:[],cx:c.cx,cz:c.cz,
   owner:c.owner};groups.set(key,g);}
  g.meshes.push(m);
 }
 scanCursor=end;
 if(scanCursor<meshes.length)return false;
 var f=focus();
 groupList=[];
 groups.forEach(function(g){
  /* Share canonical material even when not merging: fewer
     materials, fewer shader/state switches per frame. */
  var canon=g.meshes[0].material;
  g.meshes.forEach(function(m){
   if(m.material!==canon){m.material=canon;S.frozen++;}
  });
  if(g.meshes.length>=(g.owner?3:MIN_GROUP)){
   /* Split oversized groups so one merge never blocks a
      frame for long (POI fronts can hold hundreds). */
   for(var k=0;k<g.meshes.length;k+=120)
    groupList.push({meshes:g.meshes.slice(k,k+120),
     cx:g.cx,cz:g.cz,owner:g.owner});
  }
 });
 groupList.sort(function(a,b){
  var da=(a.cx-f.x)*(a.cx-f.x)+(a.cz-f.z)*(a.cz-f.z);
  var db=(b.cx-f.x)*(b.cx-f.x)+(b.cz-f.z)*(b.cz-f.z);
  return da-db;
 });
 groupCursor=0;S.phase="merge";
 return true;
}
function mergeGroup(g){
 var B=window.BABYLON;
 var src=g.meshes.filter(function(m){
  return m&&!m.isDisposed()&&
   !(m.metadata&&m.metadata.df114merged);
 });
 if(src.length<(g.owner?3:MIN_GROUP))return;
 var anyCaster=false,anyEnabled=false,anyReceive=false;
 src.forEach(function(m){
  if(m.metadata&&m.metadata.shadow)anyCaster=true;
  if(m.isEnabled())anyEnabled=true;
  if(m.receiveShadows)anyReceive=true;
 });
 var merged=null;
 try{
  merged=B.Mesh.MergeMeshes(src,false,true);
 }catch(e){S.errors++;}
 if(!merged){S.mergeFailed++;return;}
 merged.name="df114m";
 merged.isPickable=false;
 merged.alwaysSelectAsActiveMesh=false;
 merged.receiveShadows=anyReceive;
 merged.metadata={shadow:anyCaster,df114group:true};
 if(!anyEnabled)merged.setEnabled(false);
 if(g.owner&&g.owner.group){
  try{merged.setParent(g.owner.group);}catch(e){}
 }else if(g.owner&&g.owner.kind==="occ"){
  try{
   var o=g.owner.occ;
   if(!o._df114list){
    var list=[];
    if(Array.isArray(o.src))list=o.src.slice();
    else if(o.src&&o.src._front)
     list=o.src._front.concat(o.src._roofX||[]);
    else if(o.src&&o.src.getChildMeshes)
     list=o.src.getChildMeshes();
    o._df114list=list;
   }
   o._df114list=o._df114list.filter(function(m){
    return src.indexOf(m)<0;});
   o._df114list.push(merged);
   o.src=o._df114list.slice();
   o.mats=null;o._applied=undefined;
  }catch(e){S.errors++;}
 }
 try{
  merged.computeWorldMatrix(true);
  merged.refreshBoundingInfo();
  merged.freezeWorldMatrix();
  merged.doNotSyncBoundingInfo=true;
 }catch(e){}
 src.forEach(function(m){
  try{
   m.metadata=m.metadata||{};
   m.metadata.df114merged=true;
   m.alwaysSelectAsActiveMesh=false;
   m.setEnabled(false);
  }catch(e){}
 });
 if(anyCaster&&window.DF&&DF.shadowGen){
  var ae=DF.shadowGen();
  if(ae&&anyEnabled)
   try{ae.addShadowCaster(merged);}catch(e){}
 }
 S.mergedGroups++;
 S.mergedSources+=src.length;
}
function mergeChunk(budgetMs){
 var t0=performance.now(),done=0;
 while(groupCursor<groupList.length){
  if(done>0&&performance.now()-t0>budgetMs)break;
  mergeGroup(groupList[groupCursor++]);
  done++;
  if(done>=(playing()?8:96))break; /* R117: menu merge finishes in preload, play merge tiny */
 }
 if(groupCursor>=groupList.length){
  if(!S.firstCompleteAt)S.firstCompleteAt=performance.now();
  S.phase="rest";
  S.restUntil=performance.now()+(playing()?45000:4000); /* R117 rescan soon at menu for late model meshes */
  groups=null;groupList=null;
 }
}
/* ---- far dynamic lights off ---- */
function lightTick(){
 if(!window.scene)return;
 var f=focus(),off=0;
 S.lightsTotal=scene.lights.length;
 /* R119 hard dynamic-light budget: nearest N point lights
    only (Performance 3, Balanced 5, Quality 8) inside a
    quality radius; the rest stay off, so shader light
    count and uniform binding stay bounded at spawn and
    in far districts alike. */
 var q=(window.G&&G.quality)||"low";
 var cap=q==="low"?1:q==="med"?4:8; /* R120: hemi+sun base, 1 nearest point, flash */
 var radius=q==="low"?26:q==="med"?34:44;
 var cands=[];
 scene.lights.forEach(function(l){
  var n=l.name||"";
  if(/hemi|sun|flash|icon/i.test(n))return;
  if(!l.getAbsolutePosition)return;
  var p;
  try{p=l.getAbsolutePosition();}catch(e){return;}
  cands.push({l:l,d:Math.hypot(p.x-f.x,p.z-f.z)});
 });
 cands.sort(function(a,b){return a.d-b.d;});
 cands.forEach(function(c,i){
  var want=i<cap&&c.d<radius;
  if(want&&!c.l.isEnabled())c.l.setEnabled(true);
  else if(!want&&c.l.isEnabled())c.l.setEnabled(false);
  if(!c.l.isEnabled())off++;
 });
 S.lightsOff=off;
}
var tickN=0,fastSlices=0;
function fastLane(){
 /* At the menu, run optimizer slices back-to-back with
    yields so merging finishes during loading instead of
    competing with gameplay. Pauses periodically so the
    plate, buttons and streaming keep the thread. */
 if(playing()||S.phase==="idle"||S.phase==="rest"){
  fastSlices=0;return;
 }
 var M=window.DF109M;
 if(M&&M.frameEMA>60){
  fastSlices=0;
  setTimeout(fastLane,400);
  return;
 }
 if(++fastSlices>80){
  fastSlices=0;
  setTimeout(fastLane,150);
  return;
 }
 tick();
 setTimeout(fastLane,0);
}
function tick(){
 try{
  if(!window.scene||!window.G||blackout())return;
  tickN++;
  if(!G.ready){lightTick();return;}
  lightTick(); /* R120: lights list is tiny; cap every tick so new layer lights cannot sit on */
  var M=window.DF109M;
  var queue=M?M.queueDepth():0;
  /* R116: merge scan/merge in play is frame JS; only when
     queue shallow and frames healthy. Menu does the bulk. */
  if(playing()&&(queue>8||(M&&M.frameEMA>20)))return; /* R117 strict in-play remainder */
  var budget=playing()?1.2:24; /* R120: cull/merge scan is highest-value menu work */
  if(S.phase==="idle")beginScan();
  else if(S.phase==="scan")scanChunk(budget);
  else if(S.phase==="merge")mergeChunk(budget);
  else if(S.phase==="rest"){
   var grew=scene.meshes.length-S.lastMeshCount>600;
   if(performance.now()>S.restUntil&&
      (grew||S.passes<6))beginScan();
  }
 }catch(e){S.errors++;}
}
function init(){
 if(S.ready)return;
 S.ready=true;
 var raw=(window.DF109M&&DF109M.rawSetInterval)||setInterval;
 raw(tick,100);
 raw(function(){
  if(window.G&&G.ready&&!playing()&&
     (S.phase==="scan"||S.phase==="merge")&&!fastSlices)
   fastLane();
 },300); /* R115: fast-lane check sooner */
 var hook=raw(function(){
  if(window.scene&&scene.onAfterRenderObservable){
   clearInterval(hook);
   scene.onAfterRenderObservable.add(function(){
    try{
     S.activeNow=scene.getActiveMeshes().length;
     if(S.activeNow>S.activePeak)S.activePeak=S.activeNow;
     var casters=0;
     if(window.DF&&DF.shadowGen){
      var ae=DF.shadowGen();
      if(ae)casters=ae.getShadowMap().renderList.length;
     }
     S.drawsEst=S.activeNow+casters;
     if(window.engine)
      S.scaling=+engine.getHardwareScalingLevel().toFixed(2);
    }catch(e){}
   });
  }
 },300);
}
window.DF114={
 state:function(){
  return {ready:S.ready,build:"R120",phase:S.phase,
   passes:S.passes,culled:S.culled,frozen:S.frozen,
   candidates:S.candidates,mergedGroups:S.mergedGroups,
   mergedSources:S.mergedSources,mergeFailed:S.mergeFailed,
   lightsTotal:S.lightsTotal,lightsOff:S.lightsOff,
   rej:rej,materials:window.scene?scene.materials.length:0,
   lightsNow:window.scene?scene.lights.length:0,
   groupsLeft:groupList?groupList.length-groupCursor:0,
   mergeCompleteMs:S.firstCompleteAt&&S.scanStartAt?Math.round(S.firstCompleteAt-S.scanStartAt):null,
   activeNow:S.activeNow,activePeak:S.activePeak,
   drawsEst:S.drawsEst,scaling:S.scaling,errors:S.errors};
 },
 tick:tick
};
init();
})();
