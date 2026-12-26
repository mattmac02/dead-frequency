/* Dead Frequency scheduler (extracted R121).
   Loaded only for Balanced/Quality. Safe Performance
   bare core does not load or run this file at all. */
/* Round 113 emergency start performance (early, inline).
   R114 root cause, measured in the audit probe: menu ready at
   9.5s with 113 background tasks still queued and 16,643 meshes;
   clicking START blocked the main thread past the probe's 30s
   timeout. The 125 round-layer boot polls build yards/landmarks
   synchronously, one unbounded callback per frame, on top of a
   full-scene render, ~153 layer requestAnimationFrame loops,
   glTF model parsing and audio decode. On a laptop that reads
   as Page Unresponsive, then a greenish-black clear-colour
   screen with game audio while no playable frame presents.
   R114 restructure:
   - Interval scheduler: light callbacks budgeted per frame,
     predicted-heavy builds (boot polls / historically slow)
     at most one per adaptive cooldown, frame-health gated,
     never head-of-line blocking light work.
   - START blackout: no interval or layer-RAF work between
     START and the first presented frames, so the plate paints
     and the spawn frame wins the main thread.
   - RAF budget: layer RAF loops share a per-frame budget;
     Babylon's render loop is priority and always runs.
   - Presented-frame tracking: playable means the scene
     actually rendered after START, not just RAF ticks. */
(function(){
"use strict";
var M={t0:performance.now(),menuReadyAt:0,startClickAt:0,
 playableAt:0,presentedAt:0,presentedFrames:0,
 longTasks:0,longTaskMs:0,longestTask:0,intervalsRun:0,
 intervalsDeferred:0,queuePeak:0,heavyCallbacks:0,
 loadersLoaded:false,frameEMA:16.7,rafRun:0,rafDeferred:0,
 topCallbacks:[],recoveries:0,blackoutSkips:0,
 ownerMs:{},farThrottled:0,heavyRun:0,distKnown:0,
 jsWin:{t:performance.now(),interval:0,raf:0,
  intervalRuns:0,rafRuns:0},expensiveSlices:0,
 jsPrev:{interval:0,raf:0,span:1}};
window.DF109M=M;window.DF113M=M;
try{new PerformanceObserver(function(l){
 l.getEntries().forEach(function(e){M.longTasks++;
  M.longTaskMs+=e.duration;
  if(e.duration>M.longestTask)M.longestTask=e.duration;});
}).observe({entryTypes:["longtask"]});}catch(e){}
var realSetInterval=window.setInterval,
 realClearInterval=window.clearInterval,
 realRAF=window.requestAnimationFrame.bind(window),
 realCancelRAF=window.cancelAnimationFrame.bind(window);
M.rawSetInterval=realSetInterval;M.rawRAF=realRAF;
M.rawCancelRAF=realCancelRAF;
var timers=new Map(),queue=[],nextId=1;
/* R116: owner tagging. Registration stack names the layer
   (file:line) so topCallbacks and per-owner JS totals point
   at the owning round, and a build's mesh centroid tags its
   file bucket with a world position. Sibling timers/RAF
   loops from the same layer inherit that position, which
   is what distance-ordering and far throttling key on. */
var distBuckets=new Map();
function ownerOf(){
 try{
  var st=new Error().stack||"";
  var m=st.match(/(rounds-\d+|game|df\d+)\.js[^:\n]*:(\d+)/);
  if(m)return{owner:m[1]+":"+m[2],
   bucket:m[1]+":"+(+m[2]>>10)};
 }catch(e){}
 return{owner:"index",bucket:"index"};
}
function focusPos(){
 var pl=window.PL;
 if(!pl||!isFinite(pl.x))return{x:0,z:7};
 /* R117 prefetch ring: order/throttle by where the player
    is heading (velocity lookahead, capped), so far builds
    and unparks land ahead of travel, not on district entry.
    Vehicle travel shows up as PL velocity while driving. */
 if(playing()&&isFinite(pl.vx)&&isFinite(pl.vz)){
  var sp=Math.hypot(pl.vx,pl.vz);
  if(sp>1.5){
   var look=Math.min(48,sp*6)/sp;
   return{x:pl.x+pl.vx*look,z:pl.z+pl.vz*look};
  }
 }
 return{x:pl.x,z:pl.z};
}
function distOf(o){
 var c=null;
 if(o&&o.cx!=null)c=o;
 else if(o&&o.bucket)c=distBuckets.get(o.bucket);
 if(!c||c.cx==null)return null;
 var f=focusPos();
 var gx=Math.round(f.x/16),gz=Math.round(f.z/16);
 if(o._dc&&o._dc.gx===gx&&o._dc.gz===gz&&o._dc.c===c)
  return o._dc.d;
 var d=Math.hypot(c.cx-f.x,c.cz-f.z);
 o._dc={gx:gx,gz:gz,c:c,d:d};
 return d;
}
function ownerAdd(owner,dur){
 var o=M.ownerMs[owner]||
  (M.ownerMs[owner]={ms:0,runs:0,max:0});
 o.ms+=dur;o.runs++;if(dur>o.max)o.max=dur;
}
/* R120: owners ranked by windowed ms/s (last ~5s), not
   cumulative since load. Cumulative hid the current hot
   owner behind menu builds and made every readout a
   history lesson instead of a frame diagnosis. */
M.ownerPrev=null;M.ownerPrevAt=0;M.ownerWin={};
function ownerRotate(now){
 if(!M.ownerPrev){M.ownerPrev={};M.ownerPrevAt=now;
  Object.keys(M.ownerMs).forEach(function(k){
   M.ownerPrev[k]=M.ownerMs[k].ms;});return;}
 if(now-M.ownerPrevAt<5000)return;
 var span=(now-M.ownerPrevAt)/1000,win={};
 Object.keys(M.ownerMs).forEach(function(k){
  var d=M.ownerMs[k].ms-(M.ownerPrev[k]||0);
  if(d>0)win[k]=Math.round(d/span);
  M.ownerPrev[k]=M.ownerMs[k].ms;});
 M.ownerWin=win;M.ownerPrevAt=now;
}
M.topOwners=function(){
 return Object.keys(M.ownerMs).map(function(k){
  var o=M.ownerMs[k];
  return{owner:k,ms:Math.round(o.ms),
   msPerSec:M.ownerWin[k]||0,runs:o.runs,
   max:Math.round(o.max)};})
  .sort(function(a,b){
   return b.msPerSec-a.msPerSec||b.ms-a.ms;})
  .slice(0,8);
};
M.jsPerSec=function(){
 var w=M.jsPrev;
 return{interval:Math.round(w.interval*1000/w.span),
  raf:Math.round(w.raf*1000/w.span),
  intervalRuns:Math.round((w.intervalRuns||0)*1000/w.span),
  rafRuns:Math.round((w.rafRuns||0)*1000/w.span)};
};
function jsRotate(now){
 if(now-M.jsWin.t>=1000){
  M.jsPrev={interval:M.jsWin.interval,raf:M.jsWin.raf,
   intervalRuns:M.jsWin.intervalRuns,
   rafRuns:M.jsWin.rafRuns,span:now-M.jsWin.t};
  M.jsWin={t:now,interval:0,raf:0,
   intervalRuns:0,rafRuns:0};
 }
}
window.setInterval=function(cb,delay){
 if(typeof cb!=="function")
  return realSetInterval.apply(window,arguments);
 var d=Math.max(16,delay||0);
 var own=ownerOf();
 var t={id:nextId++,cb:cb,delay:d,
  args:[].slice.call(arguments,2),
  next:performance.now()+d,queued:false,queuedAt:0,
  runs:0,maxMs:0,lastMs:0,owner:own.owner,
  bucket:own.bucket,cx:null,cz:null,built:false,
  lastRunAt:0};
 timers.set(t.id,t);
 return t.id;
};
window.clearInterval=function(id){
 if(timers.delete(id))return;
 return realClearInterval(id);
};
M.queueDepth=function(){return queue.length;};
M.rafQueueDepth=function(){return rafQueue.length;};
M.timerStats=function(){
 var fast=0,queuedFast=0,built=0;
 timers.forEach(function(t){
  if(t.delay<=320)fast++;
  if(t.built)built++;
 });
 queue.forEach(function(t){if(t.delay<=320)queuedFast++;});
 return{total:timers.size,fast:fast,
  queuedFast:queuedFast,built:built};
};
M.timerCount=function(){return timers.size;};
/* ---- RAF budget ---- */
var rafQueue=[],rafNextId=1;
/* R116: cache RAF metadata per callback. R116 captured a
   fresh Error stack on every re-registration, ~150 layer
   loops per frame; that stack walk was pure frame JS. */
var rafMeta=new WeakMap();
window.requestAnimationFrame=function(cb){
 if(typeof cb!=="function")return realRAF(cb);
 var meta=rafMeta.get(cb);
 if(!meta){
  meta={prio:false,owner:"index",bucket:"index",
   lastRun:0};
  try{
   var st=new Error().stack||"";
   if(/babylon|runRenderLoop/i.test(st))meta.prio=true;
   else{
    var own=ownerOf();
    meta.owner=own.owner;meta.bucket=own.bucket;
   }
  }catch(e){}
  rafMeta.set(cb,meta);
 }
 var e={id:rafNextId++,cb:cb,cancelled:false,
  prio:meta.prio,meta:meta,queuedAt:performance.now()};
 rafQueue.push(e);
 return e.id;
};
window.cancelAnimationFrame=function(id){
 for(var i=0;i<rafQueue.length;i++)
  if(rafQueue[i].id===id){rafQueue[i].cancelled=true;return;}
 try{realCancelRAF(id);}catch(e){}
};
function playing(){return !!(window.G&&G.playing);}
function blackout(now){
 return playing()&&M.startClickAt&&!M.presentedAt&&
  now-M.startClickAt<8000;
}
function grace(now){
 return playing()&&M.presentedAt&&now-M.presentedAt<2000;
}
M.notePresented=function(){
 if(!playing()||!M.startClickAt||M.presentedAt)return;
 if(++M.presentedFrames>=2){
  M.presentedAt=performance.now();
  if(!M.playableAt)M.playableAt=M.presentedAt;
 }
};
var lastHeavyAt=0,lastExpensiveAt=0,lastTick=0,lastFrameAt=0,framesAfterPlay=0;
/* R120 forensic root cause, measured R119 in play:
   124 timers permanently queued, fastTimers 2/126.
   Every recurring 200/250ms layer tick was classified
   "predicted heavy" (delay<=320) and the heavy lane ran
   ONE per 500-600ms cooldown in play, shared by ~124
   timers: each system ran about once a minute, then did
   catch-up scans. Layer RAF was the mirror image: the
   1ms budget included Babylon's render, so ~147 loops
   deferred, then the waited>2500ms escape ran them ALL
   in one frame. Queueing did not remove work; it
   starved systems and batched them into spikes.
   R120: time-sliced round-robin. Due callbacks run
   near-first inside a measured ms budget; a callback
   that actually proves expensive (>14ms) ends the
   slice, so builds isolate themselves without starving
   cheap recurring ticks. No burst escape, ever. */
function schedQuality(){
 return (window.G&&G.quality)||"low";}
function sliceBudget(){
 /* Per-slice budget: interval + RAF slices together
    stay inside ~5ms/frame on Safe, ~8ms Balanced,
    ~12ms Quality, menu ~8-16ms. R120 first cut gave
    each slice the full budget and saturated the
    thread in the software probe. */
 if(!playing())return schedQuality()==="low"?1.2:8; /* menu Safe: leave thread for merge/cull/park raw layers */
 var q=schedQuality();
 return q==="low"?1.6:q==="med"?2.5:4;
}
M.sliceBudget=sliceBudget;
function farGap(t){
 /* Recurring far-layer ticks (700ms refresh/cull/sound)
    do not need full cadence 85m+ from the player. Boot
    polls are exempt: builds must land, dependency order
    already sequences them near-to-far by round. */
 if(!playing()||t.delay<=320)return 0;
 var d=distOf(t);
 if(d==null)return 0;
 return d>95?4000:d>70?2800:d>50?1800:0;
}
function runTimer(t,now){
 t.queued=false;
 if(!timers.has(t.id))return 0;
 t.next=performance.now()+t.delay;
 t.lastRunAt=performance.now();
 var meshesBefore=(window.scene&&scene.meshes)?
  scene.meshes.length:0;
 var s=performance.now();
 try{t.cb.apply(window,t.args);}
 catch(e){console.error(e);}
 var dur=performance.now()-s;
 t.runs++;t.lastMs=dur;
 if(dur>t.maxMs)t.maxMs=dur;
 M.jsWin.interval+=dur;
 ownerAdd(t.owner,dur);
 /* Tag position from meshes this callback built: sample
    new meshes, sum parent-chain positions (cheap, no
    world-matrix forcing). */
 try{
  if(meshesBefore&&window.scene&&scene.meshes){
   var grew=scene.meshes.length-meshesBefore;
   if(grew>=8){
    var step=Math.max(1,Math.floor(grew/24)),
     sx=0,sz=0,n=0;
    for(var i=meshesBefore;i<scene.meshes.length;i+=step){
     var node=scene.meshes[i],x=0,z=0,depth=0;
     while(node&&depth++<7){
      if(node.position){x+=node.position.x;
       z+=node.position.z;}
      node=node.parent;
     }
     sx+=x;sz+=z;n++;
    }
    if(n){
     t.cx=sx/n;t.cz=sz/n;t.built=true;
     distBuckets.set(t.bucket,{cx:t.cx,cz:t.cz});
     M.distKnown=distBuckets.size;
    }
   }
  }
 }catch(e){}
 if(dur>20){
  M.heavyCallbacks++;lastHeavyAt=performance.now();
  var dd=distOf(t);
  M.topCallbacks.push({delay:t.delay,ms:Math.round(dur),
   runs:t.runs,at:Math.round(s-M.t0),owner:t.owner,
   dist:dd==null?null:Math.round(dd)});
  M.topCallbacks.sort(function(a,b){return b.ms-a.ms;});
  if(M.topCallbacks.length>12)M.topCallbacks.length=12;
 }
 M.intervalsRun++;
 return dur;
}
function tick(){
 var now=performance.now();
 lastTick=now;
 jsRotate(now);ownerRotate(now);
 timers.forEach(function(t){
  if(t.queued||now<t.next)return;
  if(playing()&&t.delay>=30000&&M.frameEMA>25&&
     now-t.next<20000)return;
  var gap=farGap(t);
  if(gap&&t.lastRunAt&&now-t.lastRunAt<gap){
   t.next=t.lastRunAt+gap;M.farThrottled++;return;
  }
  t.queued=true;t.queuedAt=now;queue.push(t);});
 if(queue.length>M.queuePeak)M.queuePeak=queue.length;
 if(!M.menuReadyAt){
  var b=document.getElementById("startBtn");
  if(b&&!b.disabled)M.menuReadyAt=now;
 }
 if(playing()&&M.startClickAt&&!M.playableAt){
  if(now-M.startClickAt>12000&&++framesAfterPlay>=3)
   M.playableAt=now;
 }
 if(blackout(now)){M.blackoutSkips++;return;}
 if(!queue.length)return;
 /* Near-first, starved entries boosted, then FIFO. */
 for(var qi=0;qi<queue.length;qi++){
  var qd=distOf(queue[qi]);
  qd=qd==null?55:qd;
  if(now-queue[qi].queuedAt>1500&&qd>20)qd=20;
  queue[qi]._d=qd;
 }
 queue.sort(function(a,b){
  return a._d-b._d||a.queuedAt-b.queuedAt;
 });
 var budget=grace(now)?1:sliceBudget();
 var start=performance.now(),ran=0,held=[];
 while(queue.length&&ran<48){
  if(ran>0&&performance.now()-start>budget)break;
  var t=queue[0];
  /* R120: drop stale entries (timer cleared while
     queued/held). Gates held them forever: timers 7,
     queue 124 in play. */
  if(!timers.has(t.id)){queue.shift();continue;}
  var d=distOf(t);
  /* Far builds never run into already-long frames;
     they wait for health or approach. Near/unknown
     work always progresses. */
  if(playing()&&M.frameEMA>30&&d!=null&&d>55&&
     now-t.queuedAt<20000){
   held.push(queue.shift());continue;
  }
  /* Expensive-build pacing: after a callback proves
     expensive, unknown boot polls wait out a cooldown
     so menu builds cannot saturate the thread and
     block START (R120 first probe: START click timed
     out at 30s in software). Cheap recurring ticks
     (built, or long delay) keep flowing. */
  var unknown=t.delay<=320&&!t.built;
  /* Safe menu preloads core only: known-far district
     builds wait for START/approach instead of building
     the whole city (and compiling its shaders) behind
     the menu card. */
  if(!playing()&&schedQuality()==="low"&&unknown&&
     d!=null&&d>55&&now-t.queuedAt<120000){
   held.push(queue.shift());continue;
  }
  var cool=playing()?120:
   (schedQuality()==="low"?900:120);
  if(unknown&&now-lastExpensiveAt<cool&&
     now-t.queuedAt<30000){
   held.push(queue.shift());continue;
  }
  queue.shift();
  var dur=runTimer(t,now);ran++;
  M.jsWin.intervalRuns++;
  if(dur>14){M.expensiveSlices++;lastHeavyAt=now;lastExpensiveAt=performance.now();break;}
 }
 if(held.length)queue=held.concat(queue);
 if(queue.length)M.intervalsDeferred+=queue.length;
}
function pump(ts){
 realRAF(pump);
 var now=performance.now();
 if(lastFrameAt){
  var d=now-lastFrameAt;
  if(d>0&&d<1000)M.frameEMA=M.frameEMA*.92+d*.08;
 }
 lastFrameAt=now;
 /* RAF queue: priority (Babylon render) always runs
    and is NOT charged to the layer budget (R119 charged
    it, starving every loop). Layer loops share a
    measured slice; expensive loops end the slice;
    deferred loops keep priority next frame. No
    waited-time burst escape. */
 if(rafQueue.length){
  var batch=rafQueue;rafQueue=[];
  var deferred=[],budget=blackout(now)?0:
   (grace(now)?1:sliceBudget());
  var start=0,ranNormal=0,expensive=false;
  for(var j=0;j<batch.length;j++){
   var bd=distOf(batch[j].meta);
   bd=bd==null?55:bd;
   if(now-batch[j].queuedAt>1000&&bd>20)bd=20;
   batch[j]._d=bd;
  }
  batch.sort(function(a,b){
   if(a.prio!==b.prio)return a.prio?-1:1;
   return a._d-b._d||a.queuedAt-b.queuedAt;
  });
  for(var i=0;i<batch.length;i++){
   var e=batch[i];
   if(e.cancelled)continue;
   if(e.prio){
    try{e.cb(ts);}catch(err){console.error(err);}
    M.rafRun++;continue;
   }
   var waited=now-e.queuedAt;
   if(expensive){deferred.push(e);continue;}
   if(budget===0&&waited<2500){deferred.push(e);continue;}
   if(playing()&&waited<2000&&e.meta.lastRun&&
      now-e.meta.lastRun<400){
    var ed=distOf(e.meta);
    if(ed!=null&&ed>85){
     deferred.push(e);M.farThrottled++;continue;
    }
   }
   if(!start)start=performance.now();
   if(ranNormal>0&&performance.now()-start>budget){
    deferred.push(e);continue;
   }
   var rs=performance.now();
   try{e.cb(ts);}catch(err){console.error(err);}
   var rdur=performance.now()-rs;
   M.jsWin.raf+=rdur;M.jsWin.rafRuns++;
   ownerAdd(e.meta.owner,rdur);
   e.meta.lastRun=performance.now();
   M.rafRun++;ranNormal++;
   if(rdur>14){expensive=true;M.expensiveSlices++;}
  }
  if(deferred.length){
   M.rafDeferred+=deferred.length;
   rafQueue=deferred.concat(rafQueue);
  }
 }
 tick();
}
realRAF(pump);
/* Watchdog: rAF stalls in hidden/throttled tabs (and software
   WebGL audits); intervals must still make progress. */
realSetInterval(function(){
 if(performance.now()-lastTick>500)tick();
},100);
try{
 var btn0=document.getElementById("startBtn");
 if(btn0)new MutationObserver(function(){
  if(!M.menuReadyAt&&!btn0.disabled)
   M.menuReadyAt=performance.now();
 }).observe(btn0,{attributes:true,childList:true});
}catch(e){}
document.addEventListener("click",function(e){
 var id=e.target&&e.target.id;
 if(id==="startBtn"||id==="r42continue"){
  var menu=document.getElementById("menu");
  if(menu&&!menu.classList.contains("hidden")){
   M.startClickAt=performance.now();
   M.playableAt=0;M.presentedAt=0;M.presentedFrames=0;
   framesAfterPlay=0;
  }
 }
},true);
var loadersPromise=null;
M.loadLoaders=function(){
 if(window.BABYLON&&BABYLON.SceneLoader&&
    BABYLON.SceneLoader.LoadAssetContainerAsync){
  M.loadersLoaded=true;return Promise.resolve(true);}
 if(loadersPromise)return loadersPromise;
 loadersPromise=new Promise(function(resolve){
  var s=document.createElement("script");
  s.src="assets/babylon-loaders.js?v=r121";
  s.onload=function(){M.loadersLoaded=true;resolve(true);};
  s.onerror=function(){resolve(false);};
  document.head.appendChild(s);
 });
 return loadersPromise;
};
})();
