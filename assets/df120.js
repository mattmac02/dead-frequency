/* Round 120 fundamental playability. Matt, good MacBook
   Pro, R119 still virtually unplayable. Forensic frame
   audit (R119, in play, software probe counts):
   - 1 engine, 1 scene, 1 Babylon render loop, but ~147
     self-re-registering layer RAF loops, 243 setInterval
     registrations (125 at 250ms), 17 onBeforeRender
     observers, 2 onAfterRender observers.
   - Scheduler starvation/burst: recurring 200/250ms
     ticks classified heavy, one per 500-600ms shared by
     ~124 queued timers (queue 124, fastTimers 2/126 in
     play); RAF budget charged Babylon's render, loops
     deferred then burst all at once after 2.5s.
   - Zone buffer 1,759 roots pending, parked only
     120/2,086: far roots stayed enabled for tens of
     seconds. Active 773, draws ~839, tris 147k,
     meshes 6,089, materials 825, lights 8 (5 on),
     merged 2,384 sources/388 groups, radius 84m.
   - Core update ran up to 3 substeps per frame, so low
     fps tripled AI/collision work (death spiral).
   Fixes live where they belong: scheduler time-slicing
   (index.html), Safe Performance defaults + observer
   throttle/stagger + substep cap (game.js), parking
   drain (df109), light/merged budgets (df114/df119).
   This layer is the instrument panel and the hard
   active-budget enforcement: census every second
   (meshes/nodes/materials/textures/lights/particles/
   active/draws/tris), frame breakdown (core update vs
   scene.render incl. observers vs scheduler interval/
   RAF ms/s vs observer ms/s), callback rates, queue
   depths, windowed top owner. If Safe Performance
   active meshes stay over budget, the park/merged
   radius multiplier tightens in steps; it relaxes
   when there is headroom. No new per-frame work: one
   raw 1s tick, sampling only. */
(function(){
"use strict";
var S={ready:false,errors:0,ticks:0,active:0,draws:0,
 tris:0,meshes:0,nodes:0,mats:0,textures:0,lights:0,
 lightsOn:0,particles:0,tighten:0,overStreak:0,actChar:0,actMerged:0,actOther:0,
 underStreak:0,programs:0};
function playing(){return !!(window.G&&G.playing);}
function quality(){return (window.G&&G.quality)||"low";}
function census(){
 if(!window.scene)return;
 S.meshes=scene.meshes.length;
 S.nodes=(scene.transformNodes?scene.transformNodes.length:0)+
  (scene.rootNodes?scene.rootNodes.length:0);
 S.mats=scene.materials.length;
 S.textures=scene.textures?scene.textures.length:0;
 S.lights=scene.lights.length;
 S.lightsOn=0;
 for(var i=0;i<scene.lights.length;i++)
  if(scene.lights[i].isEnabled())S.lightsOn++;
 S.particles=scene.particleSystems?
  scene.particleSystems.length:0;
 try{
  var act=scene.getActiveMeshes();
  S.active=act.length;
  var idx=0,data=act.data||act;
  for(var j=0;j<act.length;j++){
   var m=data[j];
   if(m&&m.getTotalIndices)idx+=m.getTotalIndices();
  }
  S.tris=Math.round(idx/3);
  /* Active breakdown: where the draw budget goes. */
  S.actChar=0;S.actMerged=0;S.actOther=0;
  for(var k=0;k<act.length;k++){
   var am=data[k];if(!am)continue;
   if(am.name==="df114m"){S.actMerged++;continue;}
   var n=am,isChar=false,depth=0;
   while(n&&depth++<6){
    if(n.name&&/char|hero|zombie|npc/i.test(n.name)){
     isChar=true;break;}
    n=n.parent;
   }
   if(isChar)S.actChar++;else S.actOther++;
  }
 }catch(e){}
 var casters=0;
 try{
  if(window.DF&&DF.shadowGen){
   var ae=DF.shadowGen();
   if(ae)casters=ae.getShadowMap().renderList.length;
  }
 }catch(e){}
 S.draws=S.active+casters;
 try{
  var eff=window.engine&&engine._compiledEffects;
  S.programs=eff?Object.keys(eff).length:0;
 }catch(e){S.programs=0;}
}
function enforce(){
 /* Hard active budget on Safe Performance only.
    Balanced/Quality keep their radii; the governor
    still protects them. Tighten park+merged radius
    via the multiplier df109/df119 read; relax slowly
    so the ring does not flap. */
 if(!playing()||quality()!=="low"){
  if(S.tighten){S.tighten=0;window.__df120RadiusMul=1;}
  return;
 }
 if(S.active>550){
  S.overStreak++;S.underStreak=0;
  if(S.overStreak>=3&&S.tighten<2){
   S.tighten++;S.overStreak=0;
   window.__df120RadiusMul=S.tighten===1?0.8:0.65;
  }
 }else if(S.active<340){
  S.underStreak++;S.overStreak=0;
  if(S.underStreak>=10&&S.tighten>0){
   S.tighten--;S.underStreak=0;
   window.__df120RadiusMul=
    S.tighten===0?1:S.tighten===1?0.8:0.65;
  }
 }else{S.overStreak=0;S.underStreak=0;}
}
function tick(){
 S.ticks++;
 try{
  if(!window.scene||!window.G)return;
  census();enforce();
 }catch(e){S.errors++;}
}
function init(){
 if(S.ready)return;
 S.ready=true;
 window.__df120RadiusMul=1;
 var raw=(window.DF109M&&DF109M.rawSetInterval)||
  setInterval;
 raw(tick,1000);
 tick();
}
window.DF120={
 state:function(){
  var M=window.DF109M||{};
  var js=M.jsPerSec?M.jsPerSec():
   {interval:0,raf:0,intervalRuns:0,rafRuns:0};
  var owners=M.topOwners?M.topOwners():[];
  var fr=window.__dfFrame||{update:0,render:0};
  var obs=window.__dfObs||{count:0,msPerSec:0,skipped:0};
  return{ready:S.ready,build:"R120",
   frameUpdate:+fr.update.toFixed(1),
   frameRender:+fr.render.toFixed(1),
   frameEMA:Math.round(M.frameEMA||0),
   obsCount:obs.count,obsMsPerSec:obs.msPerSec,
   obsSkipped:obs.skipped,
   cbInterval:js.intervalRuns||0,cbRaf:js.rafRuns||0,
   jsInterval:js.interval,jsRaf:js.raf,
   queue:M.queueDepth?M.queueDepth():0,
   rafQueue:M.rafQueueDepth?M.rafQueueDepth():0,
   timers:M.timerCount?M.timerCount():0,
   expensiveSlices:M.expensiveSlices||0,
   active:S.active,actChar:S.actChar,actMerged:S.actMerged,actOther:S.actOther,draws:S.draws,tris:S.tris,
   meshes:S.meshes,nodes:S.nodes,mats:S.mats,
   textures:S.textures,lights:S.lights,
   lightsOn:S.lightsOn,particles:S.particles,
   programs:S.programs,tighten:S.tighten,
   radiusMul:window.__df120RadiusMul||1,
   topOwner:owners.length?
    owners[0].owner+":"+owners[0].msPerSec+"ms/s":"-",
   topOwners:owners,ticks:S.ticks,errors:S.errors};
 },
 tick:tick
};
init();
})();
