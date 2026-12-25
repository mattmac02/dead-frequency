/* Round 113 streaming + first-frame watchdog (late layer).
   Distance parking by edge distance (centre minus half span),
   chunked classify/park/dedupe/shadow-caster ticks that never
   scan the whole scene in one task, and a presented-frame
   watchdog: if START produces audio but no visible spawn
   frame (the greenish-black screen), recover by resizing the
   canvas, reframing the camera, snapping the day palette,
   clearing dark overlays, dropping shadows/render scale and
   forcing a render. Context loss gets the same treatment. */
(function(){
"use strict";
var S={ready:false,parked:0,roots:0,scanned:0,deduped:0,
 dedupePasses:0,errors:0,lastActive:0,lastMeshes:0,
 recoveries:0,contextLost:0,shadowCasters:0,presented:0};
/* R117 hysteresis + prefetch ring: unpark ahead of the
   predicted position (velocity lookahead) at 52m edge,
   park only behind actual position at 68m, so entering a
   district is enable-only and roots do not flap. */
/* R119: smaller active radius on Performance; fog and
   the top-down view extent hide the cut, predicted-focus
   unpark still runs ahead of travel. */
function parkEdges(){
 var q=(window.G&&G.quality)||"low";
 var mul=window.__df120RadiusMul||1;
 return q==="low"?{park:44*mul,unpark:34*mul}:
  q==="med"?{park:60*mul,unpark:46*mul}:{park:76,unpark:58};
}
var cache=new WeakMap();
var EXCLUDE=/char|hero|door|gate|ground|ring|blob|cshadow|rain|sky|sun|moon|truck|vehicle|npc|zombie|core|player|ghost|stick|hud|casing|tracer|bullet|projectile|particle|muzzle|flash|loot|pickup|beacon|flag/i;
function focus(){
 if(window.PL)return PL;
 return {x:0,z:0};
}
function predictedFocus(){
 var pl=window.PL;
 if(!pl||!isFinite(pl.x))return{x:0,z:7};
 if(window.G&&G.playing&&isFinite(pl.vx)&&isFinite(pl.vz)){
  var sp=Math.hypot(pl.vx,pl.vz);
  if(sp>1.5){
   var look=Math.min(44,sp*5.5)/sp;
   return{x:pl.x+pl.vx*look,z:pl.z+pl.vz*look};
  }
 }
 return{x:pl.x,z:pl.z};
}
function classify(root){
 var meshes=root.getChildMeshes?root.getChildMeshes():[];
 if(root.getClassName&&root.getClassName()==="Mesh")
  meshes=[root].concat(meshes);
 var info={meshes:meshes.length,never:false,parked:false,
  cx:0,cz:0,span:0,leaf:false};
 if(EXCLUDE.test(root.name||""))info.never=true;
 else if(meshes.length<8){
  if(root.getClassName&&root.getClassName()==="Mesh"&&
     !root.billboardMode&&
     !(root.metadata&&root.metadata.gateDoor)){
   try{
    var bb=root.getBoundingInfo().boundingBox;
    info.cx=bb.centerWorld.x;info.cz=bb.centerWorld.z;
    info.span=Math.max(
     bb.maximumWorld.x-bb.minimumWorld.x,
     bb.maximumWorld.z-bb.minimumWorld.z);
    info.leaf=true;
   }catch(e){info.never=true;}
  }else info.never=true;
 }
 else{
  try{
   var bb2=root.getHierarchyBoundingVectors(true);
   info.cx=(bb2.min.x+bb2.max.x)/2;
   info.cz=(bb2.min.z+bb2.max.z)/2;
   info.span=Math.max(bb2.max.x-bb2.min.x,
    bb2.max.z-bb2.min.z);
   if(info.span>110)info.never=true;
   if(meshes.some(function(m){
     return m.metadata&&m.metadata.gateDoor;}))
    info.never=true;
  }catch(e){info.never=true;}
 }
 cache.set(root,info);
 S.scanned++;
 return info;
}
var PARK_DYN=/char|hero|door|gate|turret|flood|generator|truck|vehicle|npc|zombie|loot|pickup|core|player|ghost|ring|blob/i;
function setParked(root,info,park){
 try{
  root.setEnabled(!park);
  info.meshesList=info.meshesList||root.getChildMeshes();
  /* R117: unpark no longer unfreezes. Parked roots are
     static districts; unfreezing thousands of matrices on
     entry was a far-travel spike and per-frame cost after.
     Entry is now enable-only; bounds stay build-time. */
  info.meshesList.forEach(function(m){
   try{
    if(PARK_DYN.test(m.name||""))return;
    m.freezeWorldMatrix();
    m.doNotSyncBoundingInfo=true;
   }catch(e){}
  });
 }catch(e){S.errors++;}
 info.parked=park;
}
var streamCursor=0;
/* R117 zone-entry buffer (Matt: buffer when entering the
   next zone so it loads again instead of registering
   everything all at once). Roots crossing into the
   prefetch ring are queued nearest-first and registered
   (enable + freeze restore) staggered over ticks under a
   spike budget: at most 8 roots / 700 child meshes / ~2.5ms
   per tick in play. Dwell hysteresis: a root must stay in
   the ring 600ms before registering (unless already close)
   and stay outside 2s before parking, on top of the
   52m/68m edge gap, so boundary back-and-forth cannot
   thrash registration. Buffer depth is exposed for the
   loading chip, which shows only while work remains. */
var bufferQueue=[];
function streamTick(){
 S.streamTicks=(S.streamTicks||0)+1;
 if(!window.scene||!window.G||!G.ready)return;
 var BM=window.DF109M;
 if(BM&&BM.startClickAt&&!BM.presentedAt)return;
 var f=focus(),pf=predictedFocus(),list=scene.rootNodes;
 var edges=parkEdges();
 var menu=!(window.G&&G.playing);
 if(!list.length)return;
 var t0=performance.now(),now=t0;
 var n=list.length;
 var slice=menu?1400:500,budgetMs=menu?8:1.5;
 var candidates=[];
 for(var k=0;k<Math.min(n,slice);k++){
  if(k>0&&(k&63)===0&&performance.now()-t0>budgetMs)
   break;
  var root=list[(streamCursor+k)%n];
  try{
   var info=cache.get(root);
   if(!info)info=classify(root);
   if(info.never)continue;
   var d=Math.hypot(f.x-info.cx,f.z-info.cz)-info.span/2;
   var pd=Math.hypot(pf.x-info.cx,pf.z-info.cz)-
    info.span/2;
   if(info.parked){
    if(pd<edges.unpark){
     if(!info.nearSince)info.nearSince=now;
     if(menu||pd<38||now-info.nearSince>=600)
      candidates.push({root:root,info:info,pd:pd,
       park:false});
    }else info.nearSince=0;
   }else{
    info.nearSince=0;
    if(d>edges.park){
     if(!info.farSince)info.farSince=now;
     if(menu||d>92||now-info.farSince>=2000)
      candidates.push({root:root,info:info,pd:pd,
       park:true});
    }else info.farSince=0;
   }
  }catch(e){
   S.streamErr=(S.streamErr||0)+1;
   try{cache.set(root,{meshes:0,never:true,parked:false,
    cx:0,cz:0,span:0,leaf:false});}catch(_){}
  }
 }
 streamCursor=(streamCursor+Math.min(n,slice))%n;
 /* Merge into the persistent buffer queue, nearest first,
    no duplicates; stale entries (already in target state)
    drop out when reached. */
 candidates.sort(function(a,b){return a.pd-b.pd;});
 candidates.forEach(function(c){
  if(!c.info.queued){
   c.info.queued=true;
   bufferQueue.push(c);
  }
 });
 if(candidates.length)bufferQueue.sort(function(a,b){return a.pd-b.pd;}); /* R120: was sorting ~1.7k entries every tick */
 var healthy=!BM||BM.frameEMA<20;
 /* R120: parking (disable far roots) is cheap and is
    what shrinks the active set, so it drains fast;
    unparking (enable+freeze restore) stays staggered.
    R119 capped both at 24 roots/tick and 1,759 roots
    sat pending in play while far roots stayed enabled. */
 var capRoots=menu?512:(healthy?64:24);
 var capMeshes=menu?60000:(healthy?4000:1500);
 var regStart=performance.now(),regBudget=menu?9:(healthy?4:2);
 var doneRoots=0,doneMeshes=0;
 while(bufferQueue.length&&doneRoots<capRoots){
  if(doneRoots>0&&performance.now()-regStart>regBudget)
   break;
  var c=bufferQueue[0];
  var childCount=c.info.meshes||0;
  if(doneRoots>0&&doneMeshes+childCount>capMeshes)break;
  bufferQueue.shift();
  c.info.queued=false;
  if(c.info.parked===c.park)continue;
  setParked(c.root,c.info,c.park);
  c.info.nearSince=0;c.info.farSince=0;
  doneRoots++;doneMeshes+=childCount;
  S.buffered=(S.buffered||0)+1;
 }
 S.bufferPending=bufferQueue.length;
 if(streamCursor<slice){
  var parked=0,roots=0;
  for(var i2=0;i2<list.length;i2++){
   var inf=cache.get(list[i2]);
   if(inf&&!inf.never){roots++;if(inf.parked)parked++;}
  }
  S.parked=parked;S.roots=roots;
 }
}
/* Material dedupe, incremental: 2,500 meshes per tick. */
var ANIM=/sign|gauge|beacon|lamp|glow|light|fire|flame|water|glass|pulse|blink|warn|alert|core|hp|health|emissive/i;
var canonical=new Map(),dedupeCursor=0,dedupeRestUntil=0;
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
 var M=window.DF109M;
 if(M&&M.startClickAt&&!M.presentedAt)return;
 if(M&&M.startClickAt&&!M.presentedAt)return; /* R114: dedupe is budgeted; the old queue gate meant it never ran */
 if(performance.now()<dedupeRestUntil)return;
 var meshes=scene.meshes,changed=0;
 var end=Math.min(meshes.length,dedupeCursor+2500);
 for(var i=dedupeCursor;i<end;i++){
  var m=meshes[i],key=matKey(m.material);
  if(!key)continue;
  var canon=canonical.get(key);
  if(!canon){canonical.set(key,m.material);continue;}
  if(canon!==m.material){m.material=canon;changed++;}
 }
 S.deduped+=changed;
 dedupeCursor=end;
 if(dedupeCursor>=meshes.length){
  dedupeCursor=0;S.dedupePasses++;
  dedupeRestUntil=performance.now()+20000;
 }
}
/* Shadow casters near the player only; the shadow camera
   covers roughly 65m, so far casters are pure cost. */
var shadowCursor=0;
function shadowTick(){
 try{
  var BM=window.DF109M;
  if(BM&&BM.startClickAt&&!BM.presentedAt)return;
  if(!window.scene||!window.DF||!DF.shadowGen)return;
  var ae=DF.shadowGen();if(!ae)return;
  var f=focus(),meshes=scene.meshes;
  var rl=ae.getShadowMap().renderList||[];
  S.shadowCasters=rl.length;
  /* R117: Set lookup (indexOf over hundreds of casters per
     candidate was quadratic) and a wider hysteresis ring
     keyed to predicted position, so casters are ready
     before arrival and do not flap at the boundary. */
  var rlSet=new Set(rl),pf=predictedFocus();
  var end=Math.min(meshes.length,shadowCursor+1500);
  for(var i=shadowCursor;i<end;i++){
   var m=meshes[i];
   if(!m.metadata||!m.metadata.shadow)continue;
   var c=m.getBoundingInfo().boundingBox.centerWorld;
   var d=Math.hypot(c.x-pf.x,c.z-pf.z);
   var has=rlSet.has(m);
   var q119=(window.G&&G.quality)||"low";
   var addR=q119==="low"?44:52,dropR=q119==="low"?56:66;
   if(d<addR&&!has){ae.addShadowCaster(m);rlSet.add(m);}
   else if(d>dropR&&has){ae.removeShadowCaster(m);
    rlSet.delete(m);}
  }
  shadowCursor=end>=meshes.length?0:end;
 }catch(e){S.errors++;}
}
/* ---- first presented frame watchdog ---- */
function recover(reason){
 S.recoveries++;
 if(window.DF109M)DF109M.recoveries=S.recoveries;
 try{
  var menu=document.getElementById("menu");
  var hud=document.getElementById("hud");
  if(window.G&&G.playing){
   if(menu)menu.classList.add("hidden");
   if(hud)hud.classList.remove("hidden");
  }
  ["damage","bloodvig"].forEach(function(id){
   var el=document.getElementById(id);
   if(el){el.style.opacity="0";
    el.classList.remove("on");}
  });
  if(window.engine){
   engine.resize();
   if(S.recoveries>=2)
    engine.setHardwareScalingLevel(Math.max(
     engine.getHardwareScalingLevel(),1.25));
  }
  if(window.DF){
   if(DF.frameCamera)DF.frameCamera();
   if(DF.snapPalette)DF.snapPalette();
   if(S.recoveries>=2&&DF.shadowGen){
    var ae=DF.shadowGen();
    if(ae)try{ae.getShadowMap().refreshRate=4;}catch(e){}
   }
  }
  if(window.scene)scene.render();
 }catch(e){S.errors++;}
}
var watchdogArmedAt=0;
function watchdogTick(){
 var M=window.DF109M;
 if(!M||!M.startClickAt||M.presentedAt)return;
 if(!(window.G&&G.playing))return;
 var age=performance.now()-M.startClickAt;
 if(age>4000&&watchdogArmedAt!==M.startClickAt){
  watchdogArmedAt=M.startClickAt;
  recover("no presented frame in 4s");
 }
}
function bindContextWatch(){
 var canvas=document.getElementById("game");
 if(!canvas||canvas._df113ctx)return;
 canvas._df113ctx=true;
 canvas.addEventListener("webglcontextlost",function(e){
  e.preventDefault();S.contextLost++;
  var box=document.getElementById("df110start");
  var label=document.getElementById("df110startLabel");
  var det=document.getElementById("df110startDetail");
  if(box)box.classList.add("on","df113-top");
  if(label)label.textContent="Graphics context lost, recovering";
  if(det)det.textContent=
   "The GPU reset. Restoring the city view · BUILD R120";
 },{passive:false});
 canvas.addEventListener("webglcontextrestored",function(){
  setTimeout(function(){recover("context restored");},60);
 });
}
/* Perf readout in the menu card and at the foot of sheets. */
function fmtMs(v){return v?(v/1000).toFixed(1)+"s":"-";}
function readoutText(){
 var M=window.DF109M||{};
 var menu=M.menuReadyAt?M.menuReadyAt-M.t0:0;
 var start=(M.startClickAt&&M.presentedAt)?
  M.presentedAt-M.startClickAt:0;
 var fps=window.engine?Math.round(engine.getFps()):0;
 if(!isFinite(fps))fps="-";
 return "LOAD menu "+fmtMs(menu)+
  " · start→play "+(start?Math.round(start)+"ms":"-")+
  " · meshes "+S.lastMeshes+" (active "+S.lastActive+")"+
  " · parked "+S.parked+"/"+S.roots+
  " · zoneBuffer "+(S.bufferPending||0)+"/"+(S.buffered||0)+
  " · scanned "+S.scanned+" · presented "+S.presented+
  " · streamTicks "+(S.streamTicks||0)+
  " · rootsN "+(window.scene&&scene.rootNodes?scene.rootNodes.length:-1)+
  " · ready "+(window.G&&G.ready?1:0)+
  " · streamErr "+(S.streamErr||0)+
  " · renders "+(window.__dfRenderCount||0)+
  "/" +(window.__dfRenderMs||0)+"ms"+
  " · queue "+(M.queueDepth?M.queueDepth():0)+
  " · longest "+Math.round(M.longestTask||0)+"ms"+
  (M.topCallbacks&&M.topCallbacks[0]?
   " (heavy "+M.topCallbacks[0].delay+"ms:"+
   M.topCallbacks[0].ms+"ms)":"")+
  " · fps "+fps+
  (window.DF114?(function(o){return " · draws~"+o.drawsEst+
   " · merged "+o.mergedSources+"/"+o.mergedGroups+
   " · culled "+o.culled+" · cand "+o.candidates+
   " · opt "+o.phase+" · err "+o.errors+
   " · mats "+o.materials+" · lights "+o.lightsNow+
   "/off"+o.lightsOff+
   " · rej e"+o.rej.excl+" d"+o.rej.dyn+" a"+o.rej.alpha+
   " n"+o.rej.anim+" s"+o.rej.span+
   " · mergeLeft "+o.groupsLeft+
   " · mergeMs "+(o.mergeCompleteMs==null?"-":o.mergeCompleteMs)+
   " · scale "+o.scaling;})(DF114.state()):"")+
  (window.DF115?(function(o){return " · tris "+o.tris+
   " · frame p50 "+o.frameP50+" p95 "+o.frameP95+
   " p99 "+o.frameP99+" max "+o.frameMax+
   " spikes>50 "+o.spikes50+"/"+o.spikes33+
   " · cull115 c"+o.culledChar+" d"+o.culledDyn+
   " a"+o.culledAlpha+" · shared "+o.shared+
   " · lightsOn "+o.lightsOn+" · casters "+o.casters;}
   )(DF115.state()):"")+
  (window.DF116?(function(o){return " · matsRef "+
   o.matsRef+"/"+o.matsTotal+" · matGC "+o.disposed+
   " · frozen116 "+o.frozen+" · js/s int "+o.jsInterval+
   " raf "+o.jsRaf+" · farThr "+o.farThrottled+
   " · distKnown "+o.distKnown+
   " · topOwner "+o.topOwner+" · stageMax "+o.stageMax+
   " · gcPass "+o.gcPasses+" · err116 "+o.errors+
   " · ticks116 "+o.ticks+" · prewarm "+o.prewarmed;}
   )(DF116.state()):"")+
  (window.DF117?(function(o){return " · preload "+o.pct+
   "%"+(o.complete?" done "+Math.round(o.preloadMs/100)/10+
   "s":" "+o.stage)+" · models "+o.models+"/23"+
   " · soundFetch "+o.audioFetched+"/35"+
   " · fastTimers "+o.fastTimers+"/"+o.fastPeak+
   " · queueStart "+o.queueAtStart+
   " · maxDist "+o.maxDist+"m";})(DF117.state()):"")+
  (window.DF118?(function(o){return " · r118 aniso"+o.aniso+
   "/cap"+o.anisoCapped+" lightsOn"+o.lightsOn+
   " animSkip"+o.animSkip+" err118 "+o.errors;}
   )(DF118.state()):"")+
  (window.DF119?(function(o){return " · r119 compact"+
   o.compacted+" mergedOff "+o.mergedOff+"/"+o.mergedKnown+
   " radius "+o.radius+" budget "+o.budget+
   " lightCap "+o.lightCap+" ext "+(o.extKicked||"-")+
   " err119 "+o.errors;})(DF119.state()):"")+
  (window.DF120?(function(o){return " · r120 frame upd "+
   o.frameUpdate+" render "+o.frameRender+
   " obs "+o.obsMsPerSec+"ms/s/"+o.obsCount+
   " cb/s int "+o.cbInterval+" raf "+o.cbRaf+
   " jsms/s int "+o.jsInterval+" raf "+o.jsRaf+
   " queue "+o.queue+" rafQ "+o.rafQueue+
   " timers "+o.timers+" active "+o.active+
   " (char "+o.actChar+" merged "+o.actMerged+
   " other "+o.actOther+")"+
   " draws~"+o.draws+" tris "+o.tris+
   " meshes "+o.meshes+" nodes "+o.nodes+
   " mats "+o.mats+" tex "+o.textures+
   " lightsOn "+o.lightsOn+"/"+o.lights+
   " particles "+o.particles+
   " tighten "+o.tighten+" top "+o.topOwner+
   " err120 "+o.errors;})(DF120.state()):"");
}
var readoutLast=0;
function readoutTick(){
 try{
  /* R116: readout string/state work only when visible
     (menu/sheet) or once a second in play. */
  var menuEl=document.getElementById("menu");
  var sheetEl=document.getElementById("sheetWrap");
  var visible=(menuEl&&!menuEl.classList.contains("hidden"))||
   (sheetEl&&!sheetEl.classList.contains("hidden"));
  if(!visible&&performance.now()-readoutLast<1000)return;
  readoutLast=performance.now();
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
 bindContextWatch();
 var raw=(window.DF109M&&DF109M.rawSetInterval)||setInterval;
 var hook=raw(function(){
  if(window.scene&&scene.onAfterRenderObservable){
   clearInterval(hook);
   scene.onAfterRenderObservable.add(function(){
    S.presented++;
    try{S.lastActive=scene.getActiveMeshes().length;}
    catch(e){}
    S.lastMeshes=scene.meshes.length;
   });
  }
 },300);
 raw(streamTick,400);
 raw(dedupeTick,2000);
 raw(shadowTick,2500);
 raw(watchdogTick,1000);
 raw(readoutTick,250);
 readoutTick();
}
window.DF109={
 state:function(){
  var M=window.DF109M||{};
  return {ready:S.ready,build:"R120",
   menuMs:M.menuReadyAt?Math.round(M.menuReadyAt-M.t0):null,
   startToPlayMs:(M.startClickAt&&M.presentedAt)?
    Math.round(M.presentedAt-M.startClickAt):null,
   presented:!!M.presentedAt,presentedFrames:S.presented,
   longTasks:M.longTasks,longestTaskMs:Math.round(M.longestTask||0),
   intervalsRun:M.intervalsRun,
   intervalsDeferred:M.intervalsDeferred,
   queueDepth:M.queueDepth?M.queueDepth():null,
   queuePeak:M.queuePeak,heavyCallbacks:M.heavyCallbacks,
   topCallbacks:M.topCallbacks,frameEMA:Math.round(M.frameEMA||0),
   rafRun:M.rafRun,rafDeferred:M.rafDeferred,
   loadersLoaded:!!M.loadersLoaded,
   meshes:S.lastMeshes,activeMeshes:S.lastActive,
   parkedRoots:S.parked,streamRoots:S.roots,
   bufferPending:S.bufferPending||0,buffered:S.buffered||0,
   scanned:S.scanned,presentedFrames2:S.presented,
   dedupedMeshes:S.deduped,dedupePasses:S.dedupePasses,
   shadowCasters:S.shadowCasters,
   recoveries:S.recoveries,contextLost:S.contextLost,
   topOwners:M.topOwners?M.topOwners():[],
   jsPerSec:M.jsPerSec?M.jsPerSec():null,
   farThrottled:M.farThrottled||0,
   distKnown:M.distKnown||0,heavyRun:M.heavyRun||0,
   stages:window.__dfStages||[],
   errors:S.errors};
 },
 streamTick:streamTick,dedupeTick:dedupeTick,recover:recover,
 bufferPending:function(){return S.bufferPending||0;}
};
window.DF113=window.DF109;
init();
})();
