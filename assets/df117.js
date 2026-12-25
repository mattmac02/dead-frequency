/* Round 117 preload-first perf. Matt on R116: better, but
   leaving far from base lag-spikes and slows; he prefers a
   longer start-menu preload over in-game lag. Diagnosis:
   far work was deliberately deferred into play in R113-R116
   (street/poi glTF packs loaded on leaving base / nearing a
   POI, distance-ordered layer builds ran far-last, merge /
   shader prewarm / root classify+park all trailed behind),
   so entering a far district paid build+parse+merge+
   compile+unfreeze at once. R117 moves that work to the
   menu: scheduler drains heavy builds fast at the menu,
   extBoot preloads every model pack, merge/prewarm/classify
   run brisk, recorded sound bytes fetch ahead (decode on
   first menu interaction, AudioContext needs a gesture).
   START still enables when core+near are ready; the plate
   shows honest preload percent/counts/elapsed, and starting
   early leaves the remainder under the strict in-play spike
   budget. This layer owns the preload accounting: weighted
   components from real counters only (fast boot timers,
   mesh-count stability, models, merge groups, shader
   prewarm, sound fetched/decoded), never a faked advance. */
(function(){
"use strict";
var S={ready:false,errors:0,pct:0,stage:"Loading city",
 complete:false,completeAt:0,readyAt:0,preloadMs:0,
 audioFetched:0,audioFailed:0,fastPeak:0,fastNow:0,
 meshes:0,lastMeshes:0,stableSince:0,stableSecs:0,
 queueAtStart:null,maxDist:0,startedEarly:false,
 components:{}};
var AUDIO=["rain-heavy","rain-light","rain-roof","wind",
 "waves","fire","thunder","pistol1","pistol2","pistol3",
 "rifle1","rifle2","shotgun1","shotgun2","groan1","groan2",
 "groan3","groan4","groan5","step-stone01","step-gravel",
 "step-wood01","step-mud02","step-leaves01","ui-click1",
 "ui-click3","ui-switch7","ui-switch13","ui-mouseclick1",
 "clipload1","clipload2","singlebullet1","clink1",
 "clink2","clink3"];
function playing(){return !!(window.G&&G.playing);}
/* Fetch recorded-sound bytes during the menu so decode
   (first gesture) never waits on the network mid-game.
   Six at a time (R118), low priority where supported. */
function fetchAudio(){
 var qi=0,active=0;
 function next(){
  while(active<6&&qi<AUDIO.length) /* R118 wider sound fetch */{
   active++;
   (function(n){
    var opts={};
    try{opts={priority:"low"};}catch(e){}
    fetch("assets/audio/"+n+".ogg",opts)
     .then(function(r){
      if(!r.ok)throw new Error(r.status);
      return r.arrayBuffer();
     })
     .then(function(){S.audioFetched++;})
     .catch(function(){S.audioFailed++;})
     .then(function(){active--;next();});
   })(AUDIO[qi++]);
  }
 }
 next();
}
function clamp01(v){return v<0?0:v>1?1:v;}
function compute(){
 var M=window.DF109M||{};
 var now=performance.now();
 if(window.G&&G.ready&&!S.readyAt)S.readyAt=now;
 /* District builds: fast (boot-poll) timers decline as
    layers finish and clear themselves; mesh count going
    stable means yards/landmarks/models stopped landing. */
 var ts=M.timerStats?M.timerStats():{fast:0,total:0};
 S.fastNow=ts.fast;
 if(S.readyAt&&ts.fast>S.fastPeak)S.fastPeak=ts.fast;
 var meshes=window.scene?scene.meshes.length:0;
 S.meshes=meshes;
 if(Math.abs(meshes-S.lastMeshes)>25){
  S.lastMeshes=meshes;S.stableSince=now;
 }
 S.stableSecs=S.stableSince?
  Math.round((now-S.stableSince)/1000):0;
 /* Fast timers are mostly recurring systems, not boot
    builds, so district progress keys on real landing
    signals: mesh count stable (yards/landmarks/models
    stopped arriving) plus roots classified for parking. */
 var stablePart=S.readyAt?
  clamp01((now-(S.stableSince||now))/4000):0;
 var classifyPart=0;
 try{
  if(window.DF109&&window.scene&&scene.rootNodes.length)
   classifyPart=clamp01(DF109.state().scanned/
    scene.rootNodes.length);
 }catch(e){}
 S.classifyPart=classifyPart;
 var districts=S.readyAt?
  clamp01(stablePart*.6+classifyPart*.4):0;
 /* Models: every pack, not just core. */
 var ext=window.DF&&DF.ext;
 var modelsDone=ext?ext.loaded.length+ext.failed.length:0;
 var models=clamp01(modelsDone/23);
 /* Merge: groups left vs sources already merged. */
 var o114=window.DF114?DF114.state():null;
 var merge=0,groupsLeft=0,mergedSources=0;
 if(o114){
  groupsLeft=o114.groupsLeft;
  mergedSources=o114.mergedSources;
  if(o114.phase==="rest"&&!groupsLeft&&o114.passes>=2)
   merge=1;
  else if(mergedSources+groupsLeft>0)
   merge=Math.min(.92,mergedSources/
    (mergedSources+groupsLeft*10+400));
 }
 /* Shaders: distinct materials prewarmed vs seen. */
 var o116=window.DF116?DF116.state():null;
 var shaders=0,prewarmed=0;
 if(o116){
  prewarmed=o116.prewarmed;
  if(o116.prewarmDone)shaders=1;
  else if(o116.prewarmSeen>0)
   shaders=Math.min(.95,prewarmed/o116.prewarmSeen);
 }
 /* Sound: fetched bytes, or decoded if further along. */
 var decoded=0;
 try{
  if(window.DF23){
   var a=DF23.state();decoded=a.loaded+a.failed;
  }
 }catch(e){}
 var sound=clamp01(Math.max(S.audioFetched+S.audioFailed,
  decoded)/AUDIO.length);
 S.components={districts:+districts.toFixed(2),
  models:+models.toFixed(2),merge:+merge.toFixed(2),
  shaders:+shaders.toFixed(2),sound:+sound.toFixed(2)};
 var pct=Math.round(100*(districts*.35+models*.25+
  merge*.20+shaders*.10+sound*.10));
 if(pct>S.pct||!S.complete)S.pct=Math.max(S.pct,pct);
 if(S.readyAt&&models>=1&&merge>=1&&stablePart>=1&&
    sound>=1&&shaders>=.9&&!S.complete){
  S.complete=true;S.completeAt=now;S.pct=100;
  S.preloadMs=Math.round(now-(M.t0||now));
 }
 if(!S.readyAt)S.stage="Loading city";
 else if(S.complete)S.stage="Preload complete";
 else if(districts<.98)S.stage="Building far districts";
 else if(models<1)S.stage="Loading district models";
 else if(merge<1)S.stage="Merging district geometry";
 else if(shaders<.9)S.stage="Prewarming shaders";
 else if(sound<1)S.stage="Fetching recorded sound";
 else S.stage="Finishing preload";
 /* Route accounting for the far-travel measurement. */
 if(M.startClickAt&&S.queueAtStart===null){
  S.queueAtStart=M.queueDepth?M.queueDepth():0;
  S.startedEarly=!S.complete;
 }
 if(playing()&&window.PL){
  var d=Math.hypot(PL.x,PL.z-7);
  if(d>S.maxDist)S.maxDist=Math.round(d);
 }
 if(window.DF117)DF117.completeFlag=S.complete;
 S.modelsDone=modelsDone;S.groupsLeft=groupsLeft;
 S.mergedSources=mergedSources;S.prewarmed=prewarmed;
 S.decoded=decoded;
}
function tick(){
 try{
  compute();
  /* Kick every model pack at the menu (extBoot does the
     same; pack promises are idempotent). Starting early
     does not cancel this: packs keep loading under the
     in-play pacing in extLoadPack. */
  if(window.G&&G.ready&&!playing()&&window.DF&&
     DF.extLoadAll&&!S.extKicked){
   S.extKicked=true;
   DF.extLoadAll();
  }
 }catch(e){S.errors++;}
}
function init(){
 if(S.ready)return;
 S.ready=true;
 fetchAudio();
 var raw=(window.DF109M&&DF109M.rawSetInterval)||setInterval;
 raw(tick,400);
 tick();
}
window.DF117={
 state:function(){
  var M=window.DF109M||{};
  return{ready:S.ready,build:"R118",pct:S.pct,
   stage:S.stage,complete:S.complete,
   preloadMs:S.complete?S.preloadMs:null,
   elapsedMs:Math.round(performance.now()-(M.t0||0)),
   components:S.components,
   models:S.modelsDone||0,modelsTotal:23,
   mergedSources:S.mergedSources||0,
   groupsLeft:S.groupsLeft||0,
   prewarmed:S.prewarmed||0,
   audioFetched:S.audioFetched,audioFailed:S.audioFailed,
   audioDecoded:S.decoded||0,audioTotal:AUDIO.length,
   fastTimers:S.fastNow,fastPeak:S.fastPeak,
   classify:+(S.classifyPart||0).toFixed(2),
   meshes:S.meshes,stableSecs:S.stableSecs,
   queue:M.queueDepth?M.queueDepth():0,
   queueAtStart:S.queueAtStart,
   startedEarly:S.startedEarly,maxDist:S.maxDist,
   errors:S.errors};
 },
 tick:tick
};
init();
})();
