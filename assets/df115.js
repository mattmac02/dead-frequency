/* Round 115 heavy optimization, iteration 2 of the recursive
   perf series. R114 baseline (menu): active 2,276-2,423 of
   8,642 meshes, merged 2,095 sources, materials 883, queue
   121, longest task 9,919ms. Ranked targets from PERF-R114:
   1. Active set still ~2.4k: R114 excluded characters (1,463),
      dyn names (563) and alpha (326) from the culling flip,
      so every zombie/NPC part and dynamic prop still drew
      every frame. This layer flips alwaysSelectAsActiveMesh
      off for those too (frustum culling only, no merging, no
      enable toggling, so animation/damage/loot logic is
      untouched), keeping screen-space/fast meshes exempt.
      Sweep repeats with a cursor so streaming builds that
      arrive during play get culled within seconds, not at
      the next merge pass. game.js also stops minting
      always-active meshes at the source (performancePriority
      BackwardCompatible; R114 root cause).
   2. Frame measurement for the baseline table: RAF delta
      ring buffer with p50/p95, active triangles, draws,
      materials, enabled lights, shadow casters, sampled
      on one central budgeted tick (250ms, ~2ms slices).
   3. Canonical material sharing for leftover static meshes
      R114 could not merge (opaque, non-animated names only;
      character/dyn/alpha materials are never shared, so
      damage flashes and occlusion fades stay per-owner). */
(function(){
"use strict";
var S={ready:false,culledChar:0,culledDyn:0,culledAlpha:0,
 culledOther:0,pickOff:0,shared:0,errors:0,sweeps:0,
 tris:0,active:0,draws:0,mats:0,lightsOn:0,casters:0,
 frameP50:0,frameP95:0,frameMax:0,fps:0,tickMs:0};
/* Never cull: sky/rain/screen-space, fast projectiles whose
   bounds lag, placement ghost, HUD helpers, ground. */
var KEEP=/^(ground|sky|sun|moon|rain|ghost|stick|hud)$|tracer|casing|bullet|projectile|particle|muzzle|flash|df110|df113/i;
var CHAR=/char|hero|zombie|npc|thead|toolbelt|looseStrap/i;
var DYN=/door|gate|ring|blob|cshadow|truck|vehicle|core|player|loot|pickup|beacon|flag|sign|gauge|lamp|glow|fire|flame|water|glass|pulse|blink|warn|alert|turret|flood|generator|spike|wire|mine/i;
function playing(){return !!(window.G&&G.playing);}
function blackout(){
 var M=window.DF109M;
 return playing()&&M&&M.startClickAt&&!M.presentedAt;
}
function ancestorName(m,re){
 var n=m;
 while(n){if(n.name&&re.test(n.name))return true;n=n.parent;}
 return false;
}
/* ---- culling sweep, cursor + budget ---- */
var cursor=0;
function cullChunk(budgetMs){
 var meshes=scene.meshes,t0=performance.now(),n=meshes.length;
 if(!n)return;
 var seen=0;
 while(seen<n){
  if(seen>0&&(seen&63)===0&&performance.now()-t0>budgetMs)break;
  var m=meshes[cursor%n];cursor++;seen++;
  if(cursor>=n*2){cursor=0;S.sweeps++;}
  if(!m||m.isDisposed&&m.isDisposed())continue;
  if(m.name!=="ground"&&m.isPickable){m.isPickable=false;S.pickOff++;}
  if(!m.alwaysSelectAsActiveMesh)continue;
  if(m.name&&KEEP.test(m.name))continue;
  if(ancestorName(m,KEEP))continue;
  /* R116 revert: characters and movers stay always-active
     exactly as R114. R115 culled them and cleared
     doNotSyncBoundingInfo, so Babylon frustum-tested and
     bounds-synced ~1.5k animated parts every frame; that
     JS cost beat the draw saving on a laptop (active
     count is not fps). Static/dyn/alpha flips keep
     build-time bounds: refresh once, then doNotSync so
     per-frame evaluation is a sphere test only. */
  if(m.name==="hero"||ancestorName(m,/^hero$/))continue;
  if(ancestorName(m,CHAR))continue;
  if(ancestorName(m,/door|gate|ring|blob|cshadow|truck|vehicle|player|core|turret/i))continue;
  m.alwaysSelectAsActiveMesh=false;
  try{m.refreshBoundingInfo();
   m.doNotSyncBoundingInfo=true;}catch(e){}
  if(ancestorName(m,CHAR))S.culledChar++;
  else if(m.material&&m.material.alpha<0.999)S.culledAlpha++;
  else if(ancestorName(m,DYN))S.culledDyn++;
  else S.culledOther++;
 }
}
/* ---- canonical sharing for leftover statics ---- */
var ANIM=/sign|gauge|beacon|lamp|glow|light|fire|flame|water|glass|pulse|blink|warn|alert|core|hp|health|emissive/i;
var canon=new Map(),shareCursor=0,shareRestUntil=0;
function matSig(mat){
 function col(c){return c?c.r.toFixed(3)+","+c.g.toFixed(3)+
  ","+c.b.toFixed(3):"-";}
 function tex(t){return t?t.uniqueId+":"+
  (t.uScale||1).toFixed(2)+","+(t.vScale||1).toFixed(2):"0";}
 return [col(mat.diffuseColor),col(mat.emissiveColor),
  col(mat.specularColor),(mat.specularPower||0).toFixed(1),
  tex(mat.diffuseTexture),tex(mat.bumpTexture),
  mat.disableLighting?1:0,mat.backFaceCulling?1:0].join("|");
}
function shareChunk(budgetMs){
 if(performance.now()<shareRestUntil)return;
 var meshes=scene.meshes,t0=performance.now();
 var end=Math.min(meshes.length,shareCursor+3000);
 for(var i=shareCursor;i<end;i++){
  if((i&63)===0&&performance.now()-t0>budgetMs){
   shareCursor=i;return;
  }
  var m=meshes[i],mat=m&&m.material;
  if(!mat||mat.subMaterials||mat.alpha<0.999)continue;
  if(mat.name&&ANIM.test(mat.name))continue;
  if(m.name&&KEEP.test(m.name))continue;
  if(ancestorName(m,CHAR)||ancestorName(m,DYN))continue;
  var key=matSig(mat),hit=canon.get(key);
  if(!hit){canon.set(key,mat);continue;}
  if(hit!==mat){m.material=hit;S.shared++;}
 }
 shareCursor=end;
 if(shareCursor>=meshes.length){
  shareCursor=0;
  shareRestUntil=performance.now()+30000;
 }
}
/* ---- frame stats ring buffer ---- */
var deltas=new Float32Array(600),dHead=0,dCount=0,lastTs=0;
function frameLoop(ts){
 var raw=(window.DF109M&&DF109M.rawRAF)||requestAnimationFrame;
 raw(frameLoop);
 if(lastTs){
  var d=ts-lastTs;
  if(d>0&&d<2000){
   deltas[dHead]=d;dHead=(dHead+1)%600;
   if(dCount<600)dCount++;
  }
 }
 lastTs=ts;
}
function frameStats(){
 if(dCount<10)return;
 var arr=Array.prototype.slice.call(deltas,0,dCount)
  .sort(function(a,b){return a-b;});
 S.frameP50=+arr[Math.floor(arr.length*.5)].toFixed(1);
 S.frameP95=+arr[Math.floor(arr.length*.95)].toFixed(1);
 S.frameP99=+arr[Math.min(arr.length-1,
  Math.floor(arr.length*.99))].toFixed(1);
 S.frameMax=+arr[arr.length-1].toFixed(1);
 S.spikes50=arr.filter(function(v){return v>50;}).length;
 S.spikes33=arr.filter(function(v){return v>33;}).length;
 var sum=0;arr.forEach(function(v){sum+=v;});
 S.fps=Math.round(1000/(sum/arr.length));
}
function sampleScene(){
 try{
  var act=scene.getActiveMeshes();
  S.active=act.length;
  var idx=0,data=act.data||act;
  for(var i=0;i<act.length;i++){
   var m=data[i];
   if(m&&m.getTotalIndices)idx+=m.getTotalIndices();
  }
  S.tris=Math.round(idx/3);
  S.mats=scene.materials.length;
  S.lightsOn=scene.lights.filter(function(l){
   return l.isEnabled();}).length;
  S.casters=0;
  if(window.DF&&DF.shadowGen){
   var ae=DF.shadowGen();
   if(ae)S.casters=ae.getShadowMap().renderList.length;
  }
  S.draws=S.active+S.casters;
 }catch(e){S.errors++;}
}
/* ---- one central budgeted tick ---- */
var tickN=0;
function tick(){
 try{
  if(!window.scene||!window.G||!G.ready||blackout())return;
  var t0=performance.now();
  var M=window.DF109M;
  tickN++;
  cullChunk(playing()?0.7:10);
  if(tickN%4===0&&(!playing()||!M||M.frameEMA<18))shareChunk(playing()?0.5:10);
  if(tickN%6===0){sampleScene();frameStats();}
  S.tickMs=+(performance.now()-t0).toFixed(2);
 }catch(e){S.errors++;}
}
function init(){
 if(S.ready)return;
 S.ready=true;
 var raw=(window.DF109M&&DF109M.rawSetInterval)||setInterval;
 raw(tick,250);
 var rawRAF=(window.DF109M&&DF109M.rawRAF)||requestAnimationFrame;
 rawRAF(frameLoop);
}
window.DF115={
 state:function(){
  return {ready:S.ready,build:"R119",
   culledChar:S.culledChar,culledDyn:S.culledDyn,
   culledAlpha:S.culledAlpha,culledOther:S.culledOther,
   pickOff:S.pickOff,shared:S.shared,sweeps:S.sweeps,
   tris:S.tris,active:S.active,draws:S.draws,mats:S.mats,
   lightsOn:S.lightsOn,casters:S.casters,
   frameP50:S.frameP50,frameP95:S.frameP95,
   frameP99:S.frameP99||0,spikes50:S.spikes50||0,
   spikes33:S.spikes33||0,
   frameMax:S.frameMax,fps:S.fps,tickMs:S.tickMs,
   errors:S.errors};
 },
 resetFrames:function(){dHead=0;dCount=0;lastTs=0;},
 tick:tick
};
init();
})();
