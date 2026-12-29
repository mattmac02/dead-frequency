/* Dead Frequency R129 capped restored-core runtime.
   R129 is the hero/zombie Blender rig pass: segmented
   character kits (torso, head, upper/fore limbs) clone
   onto the existing animator pivots, with zombie type
   and occupation addons, on top of the R128 batch 2
   (facades, walls/gates, weapons, loot furniture,
   scatter), the R127 batch (props, truck, base) and
   the R126 third-person restored core.
   Safe still boots 3 scripts (Babylon, core, df129); the
   glTF loader and 31 GLBs lazy-load after START releases,
   merge by material, thin-instance repeats, and fall
   back to the R126 originals on any failure. No new
   timer, observer or light. Caps: active/draws <=450,
   intervals <=4, observers <=2, lights on <=3, one
   Babylon render loop. */
(function(){
"use strict";
if(!(window.DF_BOOT&&DF_BOOT.safe))return;
var S={
 build:"R129",optimized:false,optimizing:false,stoodDown:false,
 errors:[],mergedGroups:0,mergedSources:0,playerMerged:0,
 sharedMaterials:0,parkables:0,parked:0,parkRadius:40,
 census:null,frames:[],frameMax:0,spikes33:0,spikes50:0,
 activePeak:0,lastFrameAt:0,wasPlaying:false,lastPhase:"",
 lastAutosave:0,optimizeMs:0,tickMs:0,tickMax:0,
 continueReady:false,autosaves:0,imports:0,
 propsInstalled:false,propsSources:0,propsGroups:0,
 npcEnabled:0,npcTotal:0,feedItems:0,quickSig:"",
 guideSig:"",audioLoaded:0,audioFailed:0,audioBytes:0,
 audioPlays:0,audioFallbacks:0,audioVoices:0,
 truckDraws:0,driving:false,truckSpeed:0,truckFuel:60,
 truckX:6,truckZ:28,truckRy:Math.PI,truckHits:0,
 rainRate:0,flashOn:false,overlays:0,overlayDraws:0,
 practical:"",practicalOn:false,identitySources:0,
 contactSources:0,powerPips:0,cableOn:false,
 ambLoaded:0,ambRainGain:0,ambWindGain:0,
 errandDay:0,errandPoi:"",errandName:"",errandNeed:3,
 errandBase:0,errandDone:false,errandsDone:0,
 signPlanes:0,streetSources:0,heroDraws:0,heroSources:0
};
var interval=null,afterObserver=null,parkList=[],parkSeen=null;
var processedOwners=null,lastRootCount=0,lastCensusAt=0;
var continueBtn=null,lastFocus={x:0,z:0,t:0};
function now(){return performance.now();}
function yieldNow(){return new Promise(function(r){
 setTimeout(r,0);});}
function err(e){
 S.errors.push(String(e&&e.message||e).slice(0,180));
 if(S.errors.length>12)S.errors.shift();
}
function el(id){return document.getElementById(id);}
function dist2(ax,az,bx,bz){
 var dx=ax-bx,dz=az-bz;return dx*dx+dz*dz;
}
function focus(){
 if(window.G&&G.playing&&window.PL)return{x:PL.x,z:PL.z};
 return{x:0,z:0};
}

/* ---------- save: same record format as the layer game --- */
var AUTO_KEY="deadfrequency.save.auto";
var BAK_KEY="deadfrequency.save.auto.bak";
function checksum(code,savedAt,day){
 var s=code+"|"+savedAt+"|"+day,h=5381;
 for(var i=0;i<s.length;i++)
  h=((h<<5)+h+s.charCodeAt(i))>>>0;
 return h.toString(36);
}
function readRecord(key){
 try{
  var raw=localStorage.getItem(key);
  if(!raw)return null;
  var rec=JSON.parse(raw);
  if(!rec||rec.v!==2||typeof rec.code!=="string")return null;
  if(rec.sum!==checksum(rec.code,rec.savedAt,rec.day))
   return null;
  return rec;
 }catch(e){return null;}
}
function baseCode(code){
 /* Strip every round-layer trailer: bare core imports the
    core save only, layers re-derive their own state. */
 var i=code.indexOf("~R");
 return i>=0?code.slice(0,i):code;
}
function writeRecord(key){
 if(!(window.G&&G.playing&&window.DF&&DF.exportSave))
  return false;
 var code=baseCode(DF.exportSave());
 var savedAt=Date.now();
 var rec={v:2,savedAt:savedAt,day:G.day,phase:G.phase,
  chapter:G.chapter,kills:G.kills,code:code,
  truck:{x:S.truckX,z:S.truckZ,ry:S.truckRy,
   fuel:S.truckFuel},
  errand:{day:S.errandDay,poi:S.errandPoi,
   name:S.errandName,base:S.errandBase,
   done:S.errandDone,total:S.errandsDone},
  sum:checksum(code,savedAt,G.day)};
 try{
  localStorage.setItem(key,JSON.stringify(rec));
  return true;
 }catch(e){err(e);return false;}
}
function autosave(reason){
 if(S.stoodDown)return false;
 if(!(window.G&&G.playing))return false;
 var old=null;
 try{old=localStorage.getItem(AUTO_KEY);}catch(e){}
 if(old){try{localStorage.setItem(BAK_KEY,old);}catch(e){}}
 if(writeRecord(AUTO_KEY)){
  S.autosaves++;S.lastAutosave=now();
  refreshContinue();
  return true;
 }
 return false;
}
function slotLabel(){
 var rec=readRecord(AUTO_KEY);
 if(!rec)return"";
 return"Day "+rec.day+" · "+rec.phase+" · "+
  new Date(rec.savedAt).toLocaleTimeString([],{
   hour:"numeric",minute:"2-digit"});
}
function refreshContinue(){
 var rec=readRecord(AUTO_KEY);
 S.continueReady=!!rec;
 if(!continueBtn)return;
 continueBtn.style.display=rec?"block":"none";
 continueBtn.disabled=!S.optimized;
 if(rec)continueBtn.innerHTML=
  "CONTINUE · DAY "+rec.day+" · "+rec.phase.toUpperCase();
}
function installSaveUI(){
 var start=el("startBtn");
 if(start&&!el("r42continue")){
  continueBtn=document.createElement("button");
  continueBtn.id="r42continue";
  continueBtn.className="primary";
  continueBtn.disabled=true;
  continueBtn.style.display="none";
  start.parentNode.insertBefore(continueBtn,
   start.nextSibling);
  continueBtn.onclick=function(){
   var rec=readRecord(AUTO_KEY)||readRecord(BAK_KEY);
   if(!rec||!(window.DF&&DF.importSave))return;
   if(DF.importSave(baseCode(rec.code))){
    S.imports++;restoreTruck(rec);
    resetFrames();
    collectParkables(true);
    parkTick(true);
   }
  };
 }else continueBtn=el("r42continue");
 /* Minimal DF42 surface DF110's START guard reads. */
 if(!window.DF42)window.DF42={
  slotLabel:slotLabel,autosave:autosave,bareCore:true
 };
 refreshContinue();
}
function onKey(e){
 if(S.stoodDown)return;
 driveKeys[e.code]=true;
 if(e.code==="KeyE"&&window.G&&G.playing&&
    !G.modalOpen&&!G.sheetOpen&&truckNear()){
  e.preventDefault();e.stopPropagation();
  toggleTruck();return;
 }
 if(window.G&&G.playing&&!G.modalOpen&&!G.sheetOpen){
  if(e.code==="Digit7")useQuick("food");
  else if(e.code==="Digit8")useQuick("water");
  else if(e.code==="Digit9")useQuick("meds");
 }
 if(e.code==="F5"){
  e.preventDefault();
  if(writeRecord("deadfrequency.save.slot1")){
   S.lastAutosave=now();
   if(window.toast)toast("Quicksaved · F9 loads");
  }
 }else if(e.code==="F9"){
  e.preventDefault();
  var rec=readRecord("deadfrequency.save.slot1")||
   readRecord(AUTO_KEY);
  if(rec&&window.DF&&DF.importSave&&
     DF.importSave(baseCode(rec.code))){
   S.imports++;restoreTruck(rec);
   resetFrames();collectParkables(true);
  }
 }
}
function onVisibility(){
 if(document.hidden)autosave("hide");
}
function onPageHide(){autosave("pagehide");}

/* ---------- census + frame percentiles ------------------- */
function percentile(sorted,p){
 if(!sorted.length)return 0;
 var i=Math.min(sorted.length-1,
  Math.floor(p/100*sorted.length));
 return Math.round(sorted[i]*10)/10;
}
function frameStats(){
 var sorted=S.frames.slice().sort(function(a,b){return a-b;});
 return{
  samples:sorted.length,
  p50:percentile(sorted,50),p95:percentile(sorted,95),
  p99:percentile(sorted,99),
  max:Math.round(S.frameMax*10)/10,
  spikes33:S.spikes33,spikes50:S.spikes50
 };
}
function resetFrames(){
 S.frames.length=0;S.frameMax=0;
 S.spikes33=0;S.spikes50=0;S.activePeak=0;
}
function census(){
 var sc=window.scene;
 if(!sc)return null;
 var active=sc.getActiveMeshes();
 var tris=0,thin=0,draws=0;
 for(var i=0;i<active.length;i++){
  var m=active.data[i];
  if(!m)continue;
  draws++;
  if(m.getTotalIndices)
   tris+=Math.floor(m.getTotalIndices()/3);
  if(m.thinInstanceCount)thin+=m.thinInstanceCount;
 }
 var referenced={};
 sc.meshes.forEach(function(m){
  if(m.material)referenced[m.material.uniqueId]=1;
 });
 var lightsOn=0;
 sc.lights.forEach(function(l){
  if(l.isEnabled())lightsOn++;
 });
 var particles=0;
 sc.particleSystems.forEach(function(ps){
  try{particles+=ps.getActiveCount();}catch(e){}
 });
 var boot=window.DF_BOOT;
 var c={
  build:"R129",quality:boot.quality,
  scriptsLoaded:boot.loaded.slice(),
  scripts:boot.loaded.length+"/"+boot.totalScripts,
  layersLoaded:boot.loaded.filter(function(k){
   return k.indexOf("rounds")===0||k==="scheduler";
  }).length,
  intervals:2,rafLoops:1,renderObservers:1,
  meshes:sc.meshes.length,
  nodes:sc.transformNodes.length,
  roots:sc.rootNodes.length,
  materials:sc.materials.length,
  materialsReferenced:Object.keys(referenced).length,
  textures:sc.textures.length,
  lights:sc.lights.length,lightsOn:lightsOn,
  shadows:sc.lights.some(function(l){
   return !!l.getShadowGenerator&&
    !!l.getShadowGenerator();}),
  active:active.length,activePeak:S.activePeak,
  draws:draws,tris:tris,thinInstances:thin,
  particleSystems:sc.particleSystems.length,
  particles:particles,
  mergedGroups:S.mergedGroups,
  mergedSources:S.mergedSources,
  playerMerged:S.playerMerged,
  sharedMaterials:S.sharedMaterials,
  parkables:S.parkables,parked:S.parked,
  parkRadius:S.parkRadius,
  zombies:window.DF?DF.zombies.length:0,
  structures:window.DF?DF.structures.length:0,
  containers:window.DF?DF.containers.length:0,
  fps:window.engine?Math.round(engine.getFps()):0,
  scaling:window.engine?
   Math.round(engine.getHardwareScalingLevel()*100)/100:0,
  updateMs:window.__dfFrame?
   Math.round(__dfFrame.update*10)/10:0,
  renderMs:window.__dfFrame?
   Math.round(__dfFrame.render*10)/10:0,
  propsSources:S.propsSources,propsGroups:S.propsGroups,
  npcEnabled:S.npcEnabled,npcTotal:S.npcTotal,
  audioLoaded:S.audioLoaded,audioFailed:S.audioFailed,
  audioBytes:S.audioBytes,audioPlays:S.audioPlays,
  audioFallbacks:S.audioFallbacks,
  feedItems:S.feedItems,
  truck:{driving:S.driving,draws:S.truckDraws,
   speed:Math.round(S.truckSpeed*10)/10,
   fuel:Math.round(S.truckFuel),
   x:Math.round(S.truckX),z:Math.round(S.truckZ),
   hits:S.truckHits},
  rainRate:S.rainRate,flashOn:S.flashOn,
  overlays:S.overlays,overlayDraws:S.overlayDraws,
  practical:S.practical,practicalOn:S.practicalOn,
  practicals:practicals?practicals.length:0,
  identitySources:S.identitySources,
  contactSources:S.contactSources,
  signPlanes:S.signPlanes,streetSources:S.streetSources,
  blender:blenderState(),
  heroDraws:S.heroDraws,heroSources:S.heroSources,
  powerPips:S.powerPips,cableOn:S.cableOn,
  power:window.G?G.powerUse+"/"+G.powerCap+
   " fuel "+Math.floor(G.genFuel||0):"",
  ambLoaded:S.ambLoaded,ambRainGain:S.ambRainGain,
  ambWindGain:S.ambWindGain,
  errand:{day:S.errandDay,poi:S.errandPoi,
   name:S.errandName,progress:S.errandPoi?
    errandProgress():0,need:S.errandNeed,
   done:S.errandDone,total:S.errandsDone},
  camera:window.DF_CAM?DF_CAM.state():null,
  caps:{active:450,intervals:4,observers:2,lights:3},
  capOk:active.length<=450&&lightsOn<=3,
  tickMs:Math.round(S.tickMs*100)/100,
  tickMax:Math.round(S.tickMax*10)/10,
  optimizeMs:Math.round(S.optimizeMs),
  frames:frameStats(),
  errors:S.errors.slice()
 };
 S.census=c;
 return c;
}
function readout(){
 var c=S.census||census();
 if(!c)return;
 var slot=el("df126perf");
 if(!slot){
  slot=document.createElement("div");
  slot.id="df126perf";
  slot.style.cssText="font:11px/1.5 monospace;"+
   "opacity:.85;margin-top:4px;text-align:left";
  var host=el("df110perfslot");
  if(host)host.appendChild(slot);
 }
 var text=
  "R129 restored core · scripts "+c.scripts+
  " · layers "+c.layersLoaded+
  " · intervals "+c.intervals+
  " · observers "+c.renderObservers+
  " · meshes "+c.meshes+
  " · active "+c.active+" peak "+c.activePeak+
  " · draws "+c.draws+
  " · tris "+Math.round(c.tris/1000)+"k"+
  " · mats "+c.materialsReferenced+"/"+c.materials+
  " · lights "+c.lightsOn+"/"+c.lights+
  " · parked "+c.parked+"/"+c.parkables+
  " · props "+c.propsSources+
  " · npc "+c.npcEnabled+"/"+c.npcTotal+
  " · sound "+c.audioLoaded+"/19"+
  " · truck "+c.truck.draws+"d fuel "+c.truck.fuel+
  " · rain "+c.rainRate+
  " · flash "+(c.flashOn?"on":"off")+
  " · practical "+(c.practical||"-")+
  " · overlays "+c.overlays+
  " · identity "+c.identitySources+
  " · signs "+c.signPlanes+
  " · street "+c.streetSources+
  " · hero "+c.heroSources+">"+c.heroDraws+
  " · blender "+c.blender.loaded+"/"+c.blender.total+
  (c.blender.failed?" fail"+c.blender.failed:"")+
  " draws"+c.blender.draws+" swaps"+c.blender.swaps+
  " · contact "+c.contactSources+
  " · amb "+c.ambLoaded+"/2"+
  " · cam "+(c.camera?c.camera.mode+" d"+c.camera.dist+(c.camera.build?" build"+c.camera.build:""):"-")+
  " · errand "+(c.errand.poi?
   c.errand.progress+"/"+c.errand.need+
   (c.errand.done?" done":""):"-")+
  " · frame p50 "+c.frames.p50+
  " p95 "+c.frames.p95+" p99 "+c.frames.p99+
  " max "+c.frames.max+"ms"+
  " · update "+c.updateMs+" render "+c.renderMs+"ms";
 slot.textContent=text;
 var body=el("sheetBody"),title=el("sheetTitle");
 if(body&&title&&/settings/i.test(title.textContent)){
  var row=el("df126perfSheet");
  if(!row){
   row=document.createElement("div");
   row.id="df126perfSheet";
   row.style.cssText="font:11px/1.6 monospace;"+
    "padding:8px 0;opacity:.9";
   body.insertBefore(row,body.firstChild);
  }
  row.textContent=text;
 }
}

/* ---------- lights: hemisphere + sun only ---------------- */
function enforceLights(){
 var sc=window.scene;
 if(!sc)return;
 sc.lights.forEach(function(l){
  var keep=l.name==="hemi"||l.name==="sun";
  /* flash is the governed third light: palette pass
     enables it at dusk/night only */
  try{l.setEnabled(keep);}catch(e){}
  if(l.getShadowGenerator&&l.getShadowGenerator()){
   try{l.getShadowGenerator().dispose();}catch(e){}
  }
  l.shadowEnabled=false;
 });
 sc.materials.forEach(function(m){
  if("maxSimultaneousLights" in m)
   m.maxSimultaneousLights=3;
 });
 sc.textures.forEach(function(t){
  t.anisotropicFilteringLevel=1;
 });
}

/* ---------- static merge --------------------------------- */
var sigCache=new WeakMap(),attrCache=new WeakMap();
function materialSignature(m){
 if(!m)return"none";
 var hit=sigCache.get(m);
 if(hit)return hit;
 function tex(t){return t?t.uniqueId:0;}
 function col(c){
  return c?[c.r,c.g,c.b].map(function(v){
   return Math.round(v*255);}).join(","):"";
 }
 var sig=[
  m.getClassName?m.getClassName():"mat",
  col(m.diffuseColor),col(m.emissiveColor),
  col(m.specularColor),col(m.ambientColor),
  tex(m.diffuseTexture),tex(m.emissiveTexture),
  tex(m.opacityTexture),tex(m.bumpTexture),
  m.alpha,m.transparencyMode,m.sideOrientation,
  m.disableLighting?1:0,m.backFaceCulling?1:0,
  m.useAlphaFromDiffuseTexture?1:0,
  m.alphaIndex||0,m.fogEnabled===false?0:1,
  m.specularPower||0,m.roughness||0,
  m.metallic||0
 ].join("|");
 sigCache.set(m,sig);
 return sig;
}
function attrSignature(m){
 var geo=m.geometry;
 if(geo&&attrCache.has(geo))return attrCache.get(geo);
 var sig="";
 try{
  sig=m.getVerticesDataKinds().sort().join(",");
 }catch(e){}
 if(geo)attrCache.set(geo,sig);
 return sig;
}
function descendants(root){
 var out=[];
 if(!root)return out;
 if(root.getChildMeshes)out=out.concat(root.getChildMeshes());
 if(root.getClassName&&
    /Mesh/.test(root.getClassName()))out.push(root);
 return out;
}
function collectOwners(){
 var owners=new Map(),excluded=new Set(),
  occExtraMats=new Set(),statusMats=new Set();
 function own(root,owner){
  descendants(root).forEach(function(m){
   if(!owners.has(m))owners.set(m,owner);
  });
 }
 function exclude(root){
  descendants(root).forEach(function(m){excluded.add(m);});
 }
 var DF=window.DF;
 if(DF&&DF.occ)DF.occ.forEach(function(o,idx){
  var owner={key:"occ"+idx,kind:"occ",occ:o,group:null};
  if(Array.isArray(o.src))o.src.forEach(function(m){
   owners.set(m,owner);});
  else if(o.src&&o.src._front){
   (o.src._front||[]).forEach(function(m){
    owners.set(m,owner);});
   (o.src._roofX||[]).forEach(function(m){
    owners.set(m,owner);});
   if(o.src._roof)excluded.add(o.src._roof);
  }else if(o.src)own(o.src,owner);
  (o.extra||[]).forEach(function(m){occExtraMats.add(m);});
 });
 if(window.pois)window.pois.forEach(function(p){
  if(p._roof)excluded.add(p._roof);
  if(p._roofMat)statusMats.add(p._roofMat);
 });
 if(DF&&DF.structures)DF.structures.forEach(function(st){
  var owner={key:"st"+st.id,kind:"structure",
   group:st.group,structure:st};
  own(st.group,owner);
  var ud=st.group&&st.group.userData;
  if(ud)Object.keys(ud).forEach(function(k){
   var v=ud[k];
   if(!v)return;
   if(v.diffuseColor||v.emissiveColor)statusMats.add(v);
   else if(v.getChildMeshes)exclude(v);
  });
 });
 if(DF&&DF.containers)DF.containers.forEach(function(c,idx){
  own(c.group,{key:"cont"+idx,kind:"container",
   group:c.group,container:c});
  if(c.ring)excluded.add(c.ring);
 });
 if(window.coreMesh){
  own(coreMesh.group,{key:"core",kind:"core",
   group:coreMesh.group});
  if(coreMesh.beacon)excluded.add(coreMesh.beacon);
 }
 if(window._barrels)window._barrels.forEach(function(b){
  if(b.mesh)excluded.add(b.mesh);
 });
 if(window.doors)window.doors.forEach(function(d){
  exclude(d.pivot);
 });
 if(DF){
  DF.zombies.forEach(function(z){exclude(z.char.group);});
  DF.npcs.forEach(function(n){exclude(n.char.group);});
 }
 if(window.hero)exclude(hero.group);
 return{owners:owners,excluded:excluded,
  occExtraMats:occExtraMats,statusMats:statusMats};
}
function isCandidate(m,ctx){
 if(!m||m.isDisposed&&m.isDisposed())return false;
 if(ctx.excluded.has(m))return false;
 if(!m.geometry||!m.material)return false;
 if(m.thinInstanceCount)return false;
 if(m.billboardMode)return false;
 if(m.skeleton||m.morphTargetManager)return false;
 if(m.visibility!==1)return false;
 if(ctx.occExtraMats.has(m.material))return false;
 if(ctx.statusMats.has(m.material))return false;
 if(/ground|ghost|ring|blob|cshadow|glow|streak|tracer|bullet|flash|beacon|sign|label|notice|chart|df126truck|df126overlay|df129_/i
     .test(m.name||""))return false;
 var parent=m.parent;
 while(parent){
  if(parent.name==="char")return false;
  parent=parent.parent;
 }
 try{
  var bb=m.getBoundingInfo().boundingBox;
  var span=Math.max(bb.maximumWorld.x-bb.minimumWorld.x,
   bb.maximumWorld.z-bb.minimumWorld.z);
  if(span>38)return false;
 }catch(e){return false;}
 return true;
}

function mergeGroup(src,owner,opts){
 src=src.filter(function(m){
  try{return !!(m.geometry&&
   m.geometry.getVerticesData(
    BABYLON.VertexBuffer.PositionKind));}
  catch(e){return false;}
 });
 if(src.length<2)return null;
 var merged=null;
 try{
  merged=BABYLON.Mesh.MergeMeshes(src,true,true);
 }catch(e){err(e);return null;}
 if(!merged)return null;
 merged.name="df126m_"+(owner?owner.key:"cell");
 merged.metadata={df126merged:true,
  ownerKey:owner?owner.key:"cell"};
 if(owner&&owner.group){
  try{merged.setParent(owner.group);}catch(e){}
 }
 merged.isPickable=false;
 merged.receiveShadows=false;
 merged.alwaysSelectAsActiveMesh=false;
 merged.doNotSyncBoundingInfo=!(opts&&opts.animated);
 try{
  merged.refreshBoundingInfo();
  if(!(opts&&opts.animated))merged.freezeWorldMatrix();
 }catch(e){}
 S.mergedGroups++;
 S.mergedSources+=src.length;
 /* Keep occlusion source lists pointing at live meshes. */
 var DF=window.DF;
 if(DF&&DF.occ)DF.occ.forEach(function(o){
  var list=Array.isArray(o.src)?o.src:
   o.src&&o.src._front?o.src._front:null;
  if(!list)return;
  var touched=false;
  for(var i=list.length-1;i>=0;i--){
   if(src.indexOf(list[i])>=0){
    list.splice(i,1);touched=true;
   }
  }
  if(touched){
   if(list.indexOf(merged)<0)list.push(merged);
   o.mats=null;o._applied=undefined;
  }
 });
 return merged;
}
async function mergeStatic(progress){
 var sc=window.scene,ctx=collectOwners();
 var canonical=new Map(),groups=new Map();
 var meshes=sc.meshes.slice();
 for(var i=0;i<meshes.length;i++){
  var m=meshes[i];
  if(isCandidate(m,ctx)){
   var sig=materialSignature(m.material);
   var canon=canonical.get(sig);
   if(!canon){canon=m.material;canonical.set(sig,canon);}
   else if(m.material!==canon){
    m.material=canon;S.sharedMaterials++;
   }
   var owner=ctx.owners.get(m);
   var bb=m.getBoundingInfo().boundingBox;
   var cx=Math.floor(bb.centerWorld.x/16),
       cz=Math.floor(bb.centerWorld.z/16);
   var key=(owner?owner.key:"cell"+cx+","+cz)+
    "|"+canon.uniqueId+"|"+attrSignature(m)+
    "|"+(m.alphaIndex||0)+"|"+(m.renderingGroupId||0);
   var g=groups.get(key);
   if(!g){
    g={src:[],owner:owner||null,
     x:bb.centerWorld.x,z:bb.centerWorld.z};
    groups.set(key,g);
   }
   g.src.push(m);
   m.alwaysSelectAsActiveMesh=false;
   m.receiveShadows=false;
  }
  if(i%1800===1799){
   progress(25+Math.round(20*i/meshes.length));
   await yieldNow();
  }
 }
 var list=Array.from(groups.values())
  .filter(function(g){return g.src.length>=2;})
  .sort(function(a,b){
   return dist2(a.x,a.z,0,0)-dist2(b.x,b.z,0,0);
  });
 for(var gi=0;gi<list.length;gi++){
  var g2=list[gi];
  for(var off=0;off<g2.src.length;off+=120){
   mergeGroup(g2.src.slice(off,off+120),g2.owner);
  }
  if(gi%48===47){
   progress(45+Math.round(35*gi/list.length));
   await yieldNow();
  }
 }
 /* Freeze remaining static candidates. */
 sc.meshes.forEach(function(m){
  if(m.metadata&&m.metadata.df126merged)return;
  if(isCandidate(m,ctx)){
   try{m.freezeWorldMatrix();}catch(e){}
   m.doNotSyncBoundingInfo=true;
  }
 });
}
function compactCharacter(ch,label){
 if(!ch||!ch.group||ch._df126compact)return null;
 ch._df126compact=true;
 var sources=ch.group.getChildMeshes().length;
 var byParent=new Map();
 ch.group.getChildMeshes().forEach(function(m){
  if(!m.geometry||!m.material||m.thinInstanceCount)
   return;
  if(/blob|ring|gun|muzzle|eyes|zbar/i.test(m.name||""))
   return;
  if(m===ch.head||m===ch.torso||m===ch.eyes||m===ch.mouth)
   return;
  var parent=m.parent||ch.group;
  var key=(parent.uniqueId||parent.name)+"|"+
   materialSignature(m.material)+"|"+attrSignature(m);
  var g=byParent.get(key);
  if(!g){g={src:[],parent:parent};byParent.set(key,g);}
  g.src.push(m);
 });
 byParent.forEach(function(g){
  if(g.src.length<2)return;
  var before=S.mergedSources;
  var merged=mergeGroup(g.src,
   {key:label||"char",group:g.parent},{animated:true});
  if(merged)S.playerMerged+=S.mergedSources-before;
 });
 var draws=ch.group.getChildMeshes().filter(
  function(m){return m.isEnabled();}).length;
 return{sources:sources,draws:draws};
}
function compactPlayer(){
 if(!window.hero||!hero.group||S.heroSources)return;
 var heroStats=compactCharacter(hero,"player");
 if(heroStats){
  S.heroSources=heroStats.sources;
  S.heroDraws=heroStats.draws;
 }
 /* Zombie/NPC detail must not multiply draws at horde
    scale: compact every staged character the same way,
    and spawnZombie compacts new arrivals via the export. */
 if(window.DF){
  (DF.zombies||[]).forEach(function(z){
   compactCharacter(z.char,"zombie");});
  (DF.npcs||[]).forEach(function(n){
   compactCharacter(n.char,"npc");});
 }
}
function flipCulling(){
 var sc=window.scene;
 if(!sc)return;
 sc.meshes.forEach(function(m){
  if(/ground|ghost|tracer|bullet|flash/i.test(m.name||""))
   return;
  m.alwaysSelectAsActiveMesh=false;
 });
}

/* ---------- distance parking ----------------------------- */
function rootBounds(root){
 try{
  if(root.getHierarchyBoundingVectors){
   var v=root.getHierarchyBoundingVectors(true);
   return{minX:v.min.x,maxX:v.max.x,
    minZ:v.min.z,maxZ:v.max.z};
  }
 }catch(e){}
 try{
  var bb=root.getBoundingInfo().boundingBox;
  return{minX:bb.minimumWorld.x,maxX:bb.maximumWorld.x,
   minZ:bb.minimumWorld.z,maxZ:bb.maximumWorld.z};
 }catch(e){return null;}
}
function parkableRoot(root){
 if(!root||root.name==="char"||root.name==="ground"||
    root.name==="df126truck")
  return false;
 /* Blender templates and loader roots sit disabled at the
    origin; parking must never switch them on (they added
    ~90 active meshes at base after a far trip). */
 if(/^df129tpl_|^__root__/.test(root.name||""))
  return false;
 if(/ghost|tracer|bullet|flash/i.test(root.name||""))
  return false;
 if(window.hero&&root===hero.group)return false;
 if(window.coreMesh&&root===coreMesh.group)return false;
 var meshes=descendants(root);
 if(!meshes.length)return false;
 var hasThin=meshes.some(function(m){
  return !!m.thinInstanceCount;});
 if(hasThin)return false;
 var b=rootBounds(root);
 if(!b)return false;
 var spanX=b.maxX-b.minX,spanZ=b.maxZ-b.minZ;
 if(spanX>76||spanZ>76)return false;
 if(spanX<.01&&spanZ<.01)return false;
 return b;
}
function collectParkables(force){
 var sc=window.scene;
 if(!sc)return;
 if(!parkSeen||force){
  parkList=[];parkSeen=new WeakMap();
 }
 sc.rootNodes.forEach(function(root){
  if(parkSeen.has(root))return;
  var b=parkableRoot(root);
  parkSeen.set(root,b||false);
  if(b)parkList.push({root:root,b:b,
   enabled:!!(root.isEnabled&&root.isEnabled())});
 });
 parkList=parkList.filter(function(p){
  return p.root&&!(p.root.isDisposed&&p.root.isDisposed());
 });
 S.parkables=parkList.length;
 lastRootCount=sc.rootNodes.length;
}
function edgeDist(b,x,z){
 var dx=x<b.minX?b.minX-x:x>b.maxX?x-b.maxX:0;
 var dz=z<b.minZ?b.minZ-z:z>b.maxZ?z-b.maxZ:0;
 return Math.sqrt(dx*dx+dz*dz);
}
function parkTick(force){
 if(S.stoodDown||!parkList.length)return;
 var f=focus(),t=now();
 var vx=0,vz=0;
 /* Teleport: drop hysteresis for one pass so the old and
    new districts are never enabled in the same frame. */
 if(lastFocus.t&&dist2(f.x,f.z,lastFocus.x,lastFocus.z)>
    24*24)force=true;
 if(!force&&lastFocus.t&&t>lastFocus.t){
  var dt=(t-lastFocus.t)/1000;
  vx=(f.x-lastFocus.x)/dt;vz=(f.z-lastFocus.z)/dt;
  var sp=Math.sqrt(vx*vx+vz*vz);
  if(sp>14){vx*=14/sp;vz*=14/sp;}
 }
 lastFocus={x:f.x,z:f.z,t:t};
 var px=f.x+vx*1.6,pz=f.z+vz*1.6;
 var parked=0;
 for(var i=0;i<parkList.length;i++){
  var p=parkList[i];
  var dNow=edgeDist(p.b,f.x,f.z);
  var dPred=edgeDist(p.b,px,pz);
  var want=p.enabled;
  if(dPred<S.parkRadius)want=true;
  else if(dNow>S.parkRadius+10)want=false;
  if(force)want=dPred<S.parkRadius+10;
  if(want!==p.enabled||force){
   try{p.root.setEnabled(want);}catch(e){}
   p.enabled=want;
  }
  if(!p.enabled)parked++;
 }
 S.parked=parked;
 /* Loot rings: near only, looted never. */
 if(window.DF&&DF.containers){
  DF.containers.forEach(function(c){
   if(!c.ring)return;
   var d=Math.sqrt(dist2(c.x,c.z,f.x,f.z));
   var want=!c.looted&&d<S.parkRadius;
   if(c.ring.isEnabled()!==want)
    c.ring.setEnabled(want);
  });
 }
}
/* Merge structures built after the menu optimize, one
   owner per tick so placement never pays a scene scan. */
function mergeNewStructures(){
 if(!window.DF||!DF.structures)return;
 if(!processedOwners)processedOwners=new WeakSet();
 for(var i=0;i<DF.structures.length;i++){
  var st=DF.structures[i];
  if(processedOwners.has(st.group))continue;
  processedOwners.add(st.group);
  if(!S.optimized)continue;
  var ctx=collectOwners();
  var byKey=new Map();
  descendants(st.group).forEach(function(m){
   if(!isCandidate(m,ctx))return;
   var key=materialSignature(m.material)+"|"+
    attrSignature(m);
   if(!byKey.has(key))byKey.set(key,[]);
   byKey.get(key).push(m);
  });
  byKey.forEach(function(src){
   if(src.length>=2)
    mergeGroup(src,{key:"st"+st.id,group:st.group});
  });
  collectParkables(false);
  return;
 }
}


/* ---------- R127 street/sign polish --------------------
   Readable POI sign planes park with their district prop
   group. Every other new street piece is a merged source
   in an existing material group, so near active draws stay
   flat while the street reads at third-person distance.
   No timer, observer, RAF loop or light is added. */
var featureFlags=(function(){
 var out={props:true,audio:true,hud:true,truck:true,
  rain:true,flash:true,overlays:true,practical:true,
  contact:true,identity:true,power:true,ambience:true,
  errand:true};
 try{
  var q=new URLSearchParams(location.search).get("r126");
  if(q!==null){
   out={props:false,audio:false,hud:false,truck:false,
    rain:false,flash:false,overlays:false,
    practical:false,contact:false,identity:false,
    power:false,ambience:false,errand:false};
   q.split(",").forEach(function(k){if(k in out)out[k]=true;});
  }
 }catch(e){}
 return out;
})();
function installProps(){
 if(S.propsInstalled||!featureFlags.props)return;
 if(!(window.scene&&window.ar&&window.bk&&window.cl&&
      window.M&&window.NG&&window.PS&&window.PR))return;
 S.propsInstalled=true;
 var before=S.mergedGroups;
 function box(parent,x,y,z,sx,sy,sz,mat,ry){
  var m=bk(parent,x,y,z,sx,sy,sz,mat,ry||0);
  m.name="df126prop";S.propsSources++;return m;
 }
 function cyl(parent,x,y,z,d,h,mat,seg){
  var m=cl(parent,x,y,z,d,h,mat,seg||10);
  m.name="df126prop";S.propsSources++;return m;
 }
 var wood=M(0,"#6b543a"),dark=M(0,"#2c3134"),
     rust=M(0,"#7a4a34"),olive=M(0,"#596348"),
     steel=M(0,"#7d8489"),red=M(0,"#8a3328",null,"#2a0d08"),
     warm=M(0,"#3a2c1c",null,"#ff9a2d");
 /* R127 contact shadow: one shared alpha material, flat
    quads merged with each prop group, no shadow pass. */
 var contactMat=null;
 if(featureFlags.contact&&window.BABYLON){
  contactMat=new BABYLON.StandardMaterial(
   "df126contact",scene);
  contactMat.diffuseColor=new BABYLON.Color3(.03,.04,.04);
  contactMat.alpha=.36;contactMat.disableLighting=true;
  contactMat.backFaceCulling=false;
 }
 function contact(parent,x,z,sx,sz,ry){
  if(!contactMat)return;
  var m=bk(parent,x,.03,z,sx,.05,sz,contactMat,ry||0);
  m.name="df126contact";S.contactSources++;
 }
 function signPlane(parent,x,y,z,w,h,text,bg,fg){
  if(!(window.plane&&window.cE))return null;
  var tex=cE(text,bg||"#241f18",fg||"#e2dfd3");
  var mat=M(0,null,tex);
  mat.emissiveTexture=tex;
  mat.emissiveColor=new BABYLON.Color3(.42,.42,.42);
  var m=plane(parent,x,y,z,w,h,mat);
  m.name="df126sign";S.signPlanes++;return m;
 }
 function bollard(parent,x,z,trim){
  cyl(parent,x,.42,z,.22,.84,dark,9);
  cyl(parent,x,.68,z,.235,.13,trim,9);
  contact(parent,x,z,.65,.65,0);
 }
 function barrier(parent,x,z,ry,accent,trim){
  var c=Math.cos(ry||0),sn=Math.sin(ry||0);
  [-1.05,1.05].forEach(function(o){
   box(parent,x+o*c,.42,z-o*sn,.12,.84,.12,dark,ry||0);
  });
  for(var i=0;i<4;i++){
   var o=-1.05+i*.7;
   box(parent,x+o*c,.86,z-o*sn,.68,.24,.09,
    i%2?trim:accent,ry||0);
  }
  contact(parent,x,z,2.8,.8,ry||0);
 }
 function cone(parent,x,z,trim){
  cyl(parent,x,.08,z,.48,.12,rust,10);
  cyl(parent,x,.34,z,.34,.42,rust,10);
  cyl(parent,x,.55,z,.24,.2,trim,10);
  cyl(parent,x,.74,z,.15,.22,rust,10);
 }
 window.ar.forEach(function(def,idx){
  var front=def.z+def.d/2+2.4;
  var g=NG("df126poi");PS(g,def.x,0,front);
  var accent=M(0,def.bg||"#384a58"),
      trim=M(0,def.fg||"#e2dfd3",null,"#2a2418");
  var awnW=Math.min(def.w*.55,12);
  box(g,0,3.05,-.7,awnW,.16,2.1,accent);
  cyl(g,-awnW/2+.2,1.5,.15,.11,3,dark,7);
  cyl(g,awnW/2-.2,1.5,.15,.11,3,dark,7);
  var side=idx%2?1:-1;
  box(g,side*def.w*.32,.55,.5,1.25,1.1,1.05,wood,side*.18);
  box(g,side*def.w*.32,1.42,.45,.95,.62,.85,olive,-side*.12);
  cyl(g,-side*def.w*.34,.58,.45,.78,1.16,rust,10);
  /* R127: the old blank trim board becomes a framed,
     readable district sign at eye height. */
  box(g,-side*def.w*.2,1.78,.7,3.65,1.02,.1,dark);
  signPlane(g,-side*def.w*.2,1.78,.77,3.45,.86,
   def.sign||def.name,def.bg,def.fg);
  /* R127 district identity: perpendicular blade sign with
     emissive trim, banner strips on the front corners.
     Merged into the same prop group, parked far. */
  if(featureFlags.identity){
   var bx2=side*(def.w/2-1.2);
   box(g,bx2,3.5,-.4,.14,1.5,2.3,accent);
   box(g,bx2,3.5,.78,.16,1.1,.12,trim);
   box(g,bx2,2.62,-.4,.1,.28,2.3,dark);
   /* Blade-sign stripes + diamond marker read from down
      the street before the front sign text does. */
   [3.88,3.5,3.12].forEach(function(y){
    box(g,bx2,y,-.42,.17,.13,1.72,trim);
   });
   var diamond=box(g,bx2,4.48,-.4,.18,.52,.52,warm);
   diamond.rotation.x=Math.PI/4;
   cyl(g,bx2,2.25,.72,.08,1.5,dark,7);
   [-1,1].forEach(function(cs){
    cyl(g,cs*(def.w/2-.6),2.1,.9,.09,4.2,dark,7);
    box(g,cs*(def.w/2-.6),3.35,.9,.72,1.5,.07,
     cs<0?accent:trim);
    box(g,cs*(def.w/2-.6),2.78,.94,.76,.14,.08,
     cs<0?trim:accent);
   });
   S.identitySources+=14;
  }
  /* R127 street dressing, themed by district. All merged;
     bollards/barrier/cones give the third-person camera
     foreground scale and a reason to steer around props. */
  var streetBefore=S.propsSources;
  bollard(g,-def.w*.42,1.55,trim);
  bollard(g,def.w*.42,1.55,trim);
  barrier(g,-side*def.w*.3,1.85,side*.08,accent,trim);
  cone(g,side*def.w*.18,1.7,trim);
  if(def.id==="grocery"){
   [-.55,0,.55].forEach(function(o){
    box(g,side*def.w*.3+o,.62,1.25,.5,.08,.78,steel);
    box(g,side*def.w*.3+o,.92,1.25,.5,.08,.78,steel);
    cyl(g,side*def.w*.3+o-.18,.18,.95,.16,.16,dark,8);
    cyl(g,side*def.w*.3+o+.18,.18,1.55,.16,.16,dark,8);
   });
   box(g,-side*def.w*.36,1.05,1.15,1.15,.12,.8,wood,-side*.1);
  }else if(def.id==="hospital"){
   box(g,side*def.w*.3,1.55,.72,1.05,1.05,.09,trim);
   box(g,side*def.w*.3,1.55,.79,.24,.78,.06,red);
   box(g,side*def.w*.3,1.55,.8,.78,.24,.06,red);
   box(g,-side*def.w*.34,.55,1.25,2.1,.14,.62,wood);
   box(g,-side*def.w*.34,.28,1.25,.14,.56,.5,dark);
  }else if(def.id==="police"){
   cone(g,-side*def.w*.16,1.45,trim);
   cone(g,-side*def.w*.05,2.05,trim);
   box(g,side*def.w*.34,1.25,.78,1.5,1.7,.09,dark);
   box(g,side*def.w*.34,1.42,.84,1.24,.12,.05,trim);
   box(g,side*def.w*.34,1.05,.84,1.24,.12,.05,trim);
  }else if(def.id==="hardware"){
   for(var li=0;li<4;li++)
    box(g,side*def.w*.3,.28+li*.17,1.2,2.5,.13,.42,
     li%2?wood:olive,side*.06);
   box(g,-side*def.w*.34,.62,1.25,1.7,.12,.55,wood);
   box(g,-side*def.w*.42,.3,1.25,.12,.62,.5,dark);
   box(g,-side*def.w*.26,.3,1.25,.12,.62,.5,dark);
  }else if(def.id==="electronics"||def.id==="tower"){
   cyl(g,side*def.w*.3,.72,1.25,1.35,.18,wood,12)
    .rotation.x=Math.PI/2;
   cyl(g,side*def.w*.3,.72,1.72,1.35,.18,wood,12)
    .rotation.x=Math.PI/2;
   cyl(g,side*def.w*.3,.72,1.48,.72,.72,dark,10)
    .rotation.x=Math.PI/2;
   cyl(g,-side*def.w*.36,2.1,1.1,.07,4.2,steel,7);
   box(g,-side*def.w*.36,3.65,1.1,1.25,.07,.07,steel);
  }else if(def.id==="fuel"){
   cone(g,-side*def.w*.18,1.35,trim);
   cone(g,side*def.w*.08,2.15,trim);
   cyl(g,side*def.w*.34,.58,1.25,.72,1.16,red,10);
   cyl(g,side*def.w*.34+ .82,.58,1.05,.72,1.16,rust,10);
   box(g,-side*def.w*.36,1.65,.78,.95,2.5,.14,accent);
   box(g,-side*def.w*.36,2.35,.87,.72,.42,.06,trim);
   box(g,-side*def.w*.36,1.72,.87,.72,.42,.06,warm);
  }else if(def.id==="apartments"){
   [-1,1].forEach(function(cs){
    box(g,cs*def.w*.3,.42,1.3,1.7,.84,.72,rust);
    box(g,cs*def.w*.3,.96,1.3,1.5,.28,.58,olive);
   });
   box(g,0,.58,1.85,2.2,.14,.62,wood);
   box(g,-.85,.28,1.85,.14,.56,.5,dark);
   box(g,.85,.28,1.85,.14,.56,.5,dark);
  }else if(def.id==="trader"){
   box(g,0,1.02,1.15,4.6,.16,1.15,wood);
   [-2.05,-.7,.7,2.05].forEach(function(o,i){
    box(g,o,2.72,.95,1.28,.1,1.9,i%2?trim:accent);
    cyl(g,o,1.55,1.55,.08,2.3,dark,7);
   });
   box(g,-1.25,1.42,1.12,.95,.62,.8,olive,.12);
   cyl(g,1.35,1.42,1.12,.58,.62,rust,10);
  }else if(def.id==="subway"){
   [-1.6,-.8,0,.8,1.6].forEach(function(o){
    cyl(g,o,.55,1.65,.09,1.1,steel,7);
   });
   box(g,0,1.12,1.65,3.5,.09,.09,steel);
   box(g,side*def.w*.32,1.72,.78,1.25,.72,.09,accent);
   var arrow=box(g,side*def.w*.32,1.72,.86,.62,.18,.06,trim);
   arrow.rotation.z=-.55;
  }
  S.streetSources+=S.propsSources-streetBefore;
  contact(g,side*def.w*.32,.5,2.1,1.9,side*.18);
  contact(g,-side*def.w*.34,.45,1.5,1.5,0);
  contact(g,0,-.2,awnW*.92,2.6,0);
 });
 /* Base identity: string-light poles, bench, crates. The
    bulbs are emissive boxes merged with the rest, no light. */
 var base=NG("df126base");PS(base,0,0,0);
 cyl(base,-7,1.7,12,.12,3.4,dark,7);
 cyl(base,7,1.7,12,.12,3.4,dark,7);
 box(base,0,3.38,12,14.2,.07,.07,dark);
 for(var i=0;i<9;i++){
  var bx=-6.4+i*1.6;
  box(base,bx,3.18-Math.sin(i/8*Math.PI)*.28,12,
   .17,.24,.17,warm);
 }
 box(base,-10.5,.82,8.5,2.7,.14,1.05,wood,.12);
 box(base,-11.6,.4,8.2,.16,.8,.9,dark);
 box(base,-9.4,.4,8.8,.16,.8,.9,dark);
 box(base,10.8,.55,9.5,1.2,1.1,1.05,wood,-.2);
 cyl(base,12.2,.58,8.6,.78,1.16,rust,10);
 contact(base,-10.5,8.5,3.4,1.9,.12);
 contact(base,11.4,9.1,3.2,2.2,0);
 contact(base,-7,12,1.1,1.1,0);
 contact(base,7,12,1.1,1.1,0);
 /* R127 spawn-street foreground: gate bollards, a striped
    barrier and a readable wayfinding post south of the
    radio house, all merged except the sign plane. */
 var baseStreetBefore=S.propsSources;
 bollard(base,-4.6,20.2,warm);
 bollard(base,4.6,20.2,warm);
 barrier(base,-8.6,22.4,.16,olive,warm);
 cone(base,7.8,21.6,warm);
 cyl(base,-6.2,1.45,20.6,.11,2.9,dark,8);
 box(base,-6.2,2.62,20.6,2.35,.78,.1,dark);
 signPlane(base,-6.2,2.62,20.67,2.18,.64,
  "KX-7 RADIO","#2c2418","#ffc572");
 box(base,-6.2,1.92,20.6,1.75,.5,.09,olive);
 signPlane(base,-6.2,1.92,20.66,1.62,.4,
  "CITY LOOT","#222b24","#e2dfd3");
 box(base,9.4,.55,23.2,1.25,1.1,1.05,wood,-.18);
 cyl(base,10.7,.58,22.4,.78,1.16,rust,10);
 contact(base,-8.6,22.4,3.1,1.1,.16);
 contact(base,-6.2,20.6,1,1,0);
 contact(base,9.9,22.8,2.8,2,0);
 S.streetSources+=S.propsSources-baseStreetBefore;
 S.propsGroups=S.mergedGroups-before;
}
function parkNPCs(){
 if(!(window.DF&&DF.npcs))return;
 var f=focus(),enabled=0;
 DF.npcs.forEach(function(n){
  var d=Math.sqrt(dist2(n.x,n.z,f.x,f.z));
  var want=d<S.parkRadius+10;
  if(n.char&&n.char.group&&
     n.char.group.isEnabled()!==want)
   n.char.group.setEnabled(want);
  if(want)enabled++;
 });
 S.npcEnabled=enabled;S.npcTotal=DF.npcs.length;
}
/* --- recorded core sound, lazy and capped --- */
var AUDIO_BANK=[
 ["pistol1","assets/audio/pistol1.ogg"],
 ["pistol2","assets/audio/pistol2.ogg"],
 ["shotgun","assets/audio/shotgun1.ogg"],
 ["rifle","assets/audio/rifle1.ogg"],
 ["groan1","assets/audio/groan1.ogg"],
 ["groan2","assets/audio/groan2.ogg"],
 ["stepStone","assets/audio/step-stone01.ogg"],
 ["stepWood","assets/audio/step-wood01.ogg"],
 ["clink","assets/audio/clink1.ogg"],
 ["hitwood","assets/audio/hitwood.ogg"],
 ["hitmetal","assets/audio/hitmetal.ogg"],
 ["door","assets/audio/door1.ogg"],
 ["eat","assets/audio/eat1.ogg"],
 ["ui","assets/audio/ui-click1.ogg"],
 ["clip","assets/audio/clipload1.ogg"],
 ["paper","assets/audio/paper1.ogg"],
 ["glass","assets/audio/glass1.ogg"],
 ["static","assets/audio/static.ogg"],
 ["break","assets/audio/break1.ogg"]
];
var audioBuffers={},audioNext=0,audioLoading=false,
    audioWrapped=false,audioOrig={},audioStartedAt=0,
    stepFlip=false;
function audioState(){
 return{loaded:S.audioLoaded,failed:S.audioFailed,
  total:AUDIO_BANK.length,bytes:S.audioBytes,
  plays:S.audioPlays,fallbacks:S.audioFallbacks,
  voices:S.audioVoices,wrapped:audioWrapped};
}
function playSample(name,x,z,gain,rate){
 var buf=audioBuffers[name];
 if(!buf||!window.AC||AC.state!=="running"||
    (window.G&&G.muted)||S.audioVoices>=8)return false;
 try{
  var src=AC.createBufferSource();src.buffer=buf;
  src.playbackRate.value=(rate||1)*(0.96+Math.random()*.08);
  var g=AC.createGain(),vol=gain||.8;
  if(typeof x==="number"&&window.PL){
   var d=Math.sqrt(dist2(x,z,PL.x,PL.z));
   vol*=Math.max(.04,Math.min(1,9/(9+d*.85)));
  }
  g.gain.value=vol;
  var out=g;
  if(AC.createStereoPanner&&typeof x==="number"&&window.PL){
   var pan=AC.createStereoPanner();
   pan.pan.value=Math.max(-.75,Math.min(.75,
    (x-PL.x)/26));
   g.connect(pan);out=pan;
  }
  src.connect(g);
  out.connect(window.AU&&AU.sfx?AU.sfx:
   window.masterGain||AC.destination);
  S.audioVoices++;
  src.onended=function(){S.audioVoices--;};
  src.start();S.audioPlays++;return true;
 }catch(e){err(e);return false;}
}
function sampleOr(orig,args,name,x,z,gain,rate){
 if(playSample(name,x,z,gain,rate))return;
 S.audioFallbacks++;
 if(orig)orig.apply(window.SFX,args);
}
function installAudio(){
 if(audioWrapped||!featureFlags.audio||!window.SFX)return;
 audioWrapped=true;
 ["shot","turret","hit","kill","groan","screamer","loot",
  "build","craft","repair","ui","paper","caps","eat",
  "drink","heal","lock","door","gate","step","reload",
  "reloadDone","swap","radio","structHit","structDown"]
 .forEach(function(k){audioOrig[k]=window.SFX[k];});
 window.SFX.shot=function(w,x,z,supp){
  var name=w==="shotgun"?"shotgun":w==="rifle"?"rifle":
   w==="bat"?"hitwood":w==="crossbow"?"clink":
   (Math.random()<.5?"pistol1":"pistol2");
  sampleOr(audioOrig.shot,arguments,name,x,z,supp?.45:.95);
 };
 window.SFX.turret=function(type,x,z){
  sampleOr(audioOrig.turret,arguments,
   type==="turret_sniper"?"rifle":
   type==="turret_sg"?"shotgun":"pistol1",x,z,.55);
 };
 window.SFX.hit=function(x,z,crit){
  sampleOr(audioOrig.hit,arguments,"hitwood",x,z,crit?.9:.65);};
 window.SFX.kill=function(x,z,type){
  sampleOr(audioOrig.kill,arguments,
   type==="brute"||type==="hive"?"groan2":"groan1",x,z,.8,.82);};
 window.SFX.groan=function(x,z,type){
  sampleOr(audioOrig.groan,arguments,
   Math.random()<.5?"groan1":"groan2",x,z,.62);};
 window.SFX.screamer=function(x,z){
  sampleOr(audioOrig.screamer,arguments,"groan2",x,z,.85,1.45);};
 window.SFX.loot=function(kind){
  sampleOr(audioOrig.loot,arguments,
   kind==="crate"?"hitwood":"clink",null,null,.7);};
 window.SFX.build=function(kind){
  sampleOr(audioOrig.build,arguments,"hitwood",null,null,.85);};
 window.SFX.craft=function(id){
  sampleOr(audioOrig.craft,arguments,"clink",null,null,.7);};
 window.SFX.repair=function(){
  sampleOr(audioOrig.repair,arguments,"hitmetal",null,null,.75);};
 window.SFX.ui=function(){
  sampleOr(audioOrig.ui,arguments,"ui",null,null,.55);};
 window.SFX.paper=function(){
  sampleOr(audioOrig.paper,arguments,"paper",null,null,.65);};
 window.SFX.caps=function(){
  sampleOr(audioOrig.caps,arguments,"clink",null,null,.8,1.25);};
 window.SFX.eat=function(){
  sampleOr(audioOrig.eat,arguments,"eat",null,null,.8);};
 window.SFX.drink=function(){
  sampleOr(audioOrig.drink,arguments,"eat",null,null,.65,.82);};
 window.SFX.heal=function(){
  sampleOr(audioOrig.heal,arguments,"paper",null,null,.6,.9);};
 window.SFX.lock=function(){
  sampleOr(audioOrig.lock,arguments,"clink",null,null,.7,.9);};
 window.SFX.door=function(x,z){
  sampleOr(audioOrig.door,arguments,"door",x,z,.75);};
 window.SFX.gate=function(x,z){
  sampleOr(audioOrig.gate,arguments,"door",x,z,.65,.78);};
 window.SFX.step=function(speed){
  stepFlip=!stepFlip;
  sampleOr(audioOrig.step,arguments,
   stepFlip?"stepStone":"stepWood",null,null,
   speed>4.5?.5:.34);};
 window.SFX.reload=function(w){
  sampleOr(audioOrig.reload,arguments,"clip",null,null,.75);};
 window.SFX.reloadDone=function(){
  sampleOr(audioOrig.reloadDone,arguments,"clip",null,null,.7,1.18);};
 window.SFX.swap=function(){
  sampleOr(audioOrig.swap,arguments,"clink",null,null,.5,1.1);};
 window.SFX.radio=function(){
  sampleOr(audioOrig.radio,arguments,"static",null,null,.55);};
 window.SFX.structHit=function(x,z){
  sampleOr(audioOrig.structHit,arguments,"hitmetal",x,z,.7);};
 window.SFX.structDown=function(x,z){
  if(playSample("break",x,z,.9))return;
  sampleOr(audioOrig.structDown,arguments,"hitwood",x,z,.9,.8);};
}
var AMB_BANK=[
 ["ambRain","assets/audio/rain-light.ogg"],
 ["ambWind","assets/audio/wind.ogg"]
];
var ambNext=0,ambNodes={};
function ambienceTick(){
 if(!featureFlags.ambience||!window.AC||
    AC.state!=="running")return;
 /* Gains ride the 250ms tick; loops start once decoded. */
 var playing=!!(window.G&&G.playing),
     phase=playing?G.phase:"day",
     muted=!!(window.G&&G.muted);
 var rainT=!playing||muted?0:
  (phase==="day"?.09:phase==="dusk"?.12:.14)*
  Math.min(1,(S.rainRate||0)/120);
 var windT=!playing||muted?0:
  phase==="day"?.045:.028;
 [["ambRain",rainT],["ambWind",windT]].forEach(
  function(pair){
   var node=ambNodes[pair[0]];
   if(node&&node.gain)
    node.gain.gain.setTargetAtTime(pair[1],
     AC.currentTime,.8);
  });
 S.ambRainGain=Math.round(rainT*1000)/1000;
 S.ambWindGain=Math.round(windT*1000)/1000;
}
function audioTick122(){
 if(!featureFlags.audio||S.stoodDown)return;
 installAudio();
 if(!(window.G&&G.playing&&window.AC))return;
 if(!audioStartedAt)audioStartedAt=now();
 ambienceTick();
 /* Never compete with START: first fetch 2.5s into play,
    then exactly one fetch/decode at a time. Core bank
    first, then the two recorded ambience loops. */
 if(now()-audioStartedAt<2500||audioLoading)return;
 if(audioNext>=AUDIO_BANK.length){
  if(!featureFlags.ambience||
     ambNext>=AMB_BANK.length)return;
  var amb=AMB_BANK[ambNext++];audioLoading=true;
  fetch(amb[1]).then(function(r){
   if(!r.ok)throw new Error(amb[0]+" "+r.status);
   return r.arrayBuffer();
  }).then(function(ab){
   S.audioBytes+=ab.byteLength;
   return AC.decodeAudioData(ab);
  }).then(function(buf){
   var src=AC.createBufferSource();
   src.buffer=buf;src.loop=true;
   var g=AC.createGain();g.gain.value=0;
   src.connect(g);
   g.connect(window.AU&&AU.sfx?AU.sfx:
    window.masterGain||AC.destination);
   src.start();
   ambNodes[amb[0]]={src:src,gain:g};
   S.ambLoaded++;
  }).catch(function(e){
   S.audioFailed++;err(e);
  }).then(function(){audioLoading=false;});
  return;
 }
 var item=AUDIO_BANK[audioNext++];audioLoading=true;
 fetch(item[1]).then(function(r){
  if(!r.ok)throw new Error(item[0]+" "+r.status);
  return r.arrayBuffer();
 }).then(function(ab){
  S.audioBytes+=ab.byteLength;
  return AC.decodeAudioData(ab);
 }).then(function(buf){
  audioBuffers[item[0]]=buf;S.audioLoaded++;
 }).catch(function(e){
  S.audioFailed++;err(e);
 }).then(function(){audioLoading=false;});
}
/* --- HUD feed / quick-use / guide --- */
var toastOrig=null,feedLast={html:"",t:0};
function installFeed(){
 if(!featureFlags.hud||toastOrig||!window.toast)return;
 toastOrig=window.toast;
 window.toast=function(html,ms){
  var feed=el("feed");
  if(!feed){toastOrig(html,ms);return;}
  var t=now();
  if(html===feedLast.html&&t-feedLast.t<1400)return;
  feedLast={html:html,t:t};
  var d=document.createElement("div");
  var plain=String(html).replace(/<[^>]+>/g,"");
  d.className="fitem"+(/destroyed|breach|blood|infection|bleeding|no |locked|missing/i.test(plain)?" bad":
   /level|complete|found|repaired|upgraded/i.test(plain)?" good":
   /warning|horde|approaches|dusk|night/i.test(plain)?" warn":"");
  d.innerHTML=html;feed.appendChild(d);
  while(feed.children.length>3)
   feed.removeChild(feed.firstChild);
  S.feedItems=feed.children.length;
  requestAnimationFrame(function(){d.classList.add("in");});
  setTimeout(function(){
   d.classList.add("out");
   setTimeout(function(){
    if(d.parentNode)d.parentNode.removeChild(d);
    S.feedItems=feed.children.length;
   },220);
  },ms||4200);
 };
}
function useQuick(kind){
 if(!(window.G&&G.playing&&window.RS&&window.PL))return;
 var p=PL;
 if(kind==="food"){
  if(RS.food<1){window.toast("No food. Search FreshMart or a crate.");return;}
  RS.food--;p.hunger=Math.min(100,p.hunger+34);
  p.hp=Math.min(p.maxhp,p.hp+4);
  if(window.SFX)SFX.eat();window.toast("Ate. Hunger "+Math.round(p.hunger));
 }else if(kind==="water"){
  if(RS.water<1){window.toast("No water. Search a grocery or rain collector.");return;}
  RS.water--;p.thirst=Math.min(100,p.thirst+38);
  if(window.SFX)SFX.drink();window.toast("Drank. Thirst "+Math.round(p.thirst));
 }else{
  if(RS.meds<1){window.toast("No meds. Search the hospital or pharmacy.");return;}
  RS.meds--;p.hp=Math.min(p.maxhp,p.hp+38);
  p.bleeding=0;p.infection=Math.max(0,p.infection-18);
  if(window.SFX)SFX.heal();window.toast("Patched up. Health "+Math.round(p.hp));
 }
 S.quickSig="";
 if(window.hud)hud(true);
}
function installQuick(){
 if(!featureFlags.hud)return;
 var bar=el("quickbar");
 if(bar&&!bar.children.length){
  [["food","7","EAT"],["water","8","DRINK"],["meds","9","HEAL"]]
  .forEach(function(q){
   var b=document.createElement("button");
   b.type="button";b.dataset.quick=q[0];
   b.innerHTML="<small>"+q[1]+"</small>"+q[2]+" <em>0</em>";
   b.onclick=function(){useQuick(q[0]);};
   bar.appendChild(b);
  });
 }
 if(bar&&window.RS&&window.PL){
  var sig=RS.food+"/"+RS.water+"/"+RS.meds+"/"+
   Math.round(PL.hunger)+"/"+Math.round(PL.thirst)+"/"+
   Math.round(PL.hp)+"/"+PL.bleeding;
  if(sig!==S.quickSig){
   S.quickSig=sig;
   Array.prototype.forEach.call(bar.children,function(b){
    var k=b.dataset.quick,n=RS[k]||0;
    b.querySelector("em").textContent=n;
    b.disabled=n<1;
    b.classList.toggle("need",
     (k==="food"&&PL.hunger<35)||
     (k==="water"&&PL.thirst<35)||
     (k==="meds"&&(PL.hp<45||PL.bleeding>0)));
   });
  }
 }
}
function installGuide(){
 if(!featureFlags.hud||!(window.G&&G.playing))return;
 var host=el("leftstack");if(!host)return;
 var guide=el("df126guide");
 if(!guide){
  guide=document.createElement("div");
  guide.id="df126guide";guide.className="plate";
  host.appendChild(guide);
 }
 var show=G.phase==="day"&&
  ((G.day===1&&(!G.quests||G.quests.chapter<=1))||
   (featureFlags.errand&&S.errandPoi&&!S.errandDone));
 guide.style.display=show?"block":"none";
 if(!show)return;
 var text=(G.day>1||G.lootCount>=3)&&
   featureFlags.errand&&S.errandPoi&&!S.errandDone?
  "ERRAND · Search "+errandProgress()+"/"+S.errandNeed+
   " containers at "+S.errandName+" · +25 caps":
  G.lootCount<3?
  "DAY 1 · Click to look · WASD move · search "+(3-G.lootCount)+" more crate"+
   (G.lootCount===2?"":"s")+" · E search · RMB aim · click fire":
  G.builtCount<1?
  "DAY 1 · Return to the radio house · B to build before dusk":
  "DAY 1 · Eat, drink, repair · get home before 18:30";
 if(text!==S.guideSig){S.guideSig=text;guide.textContent=text;}
}
function errandDef(){
 if(!window.ar||!S.errandPoi)return null;
 for(var i=0;i<ar.length;i++)
  if(ar[i].id===S.errandPoi)return ar[i];
 return null;
}
function errandLooted(){
 var def=errandDef();
 if(!def||!(window.DF&&DF.containers))return 0;
 var n=0;
 DF.containers.forEach(function(c){
  if(c.looted&&Math.abs(c.x-def.x)<=def.w/2+6&&
     Math.abs(c.z-def.z)<=def.d/2+6)n++;
 });
 return n;
}
function errandProgress(){
 return Math.max(0,Math.min(S.errandNeed,
  errandLooted()-S.errandBase));
}
function errandTick(){
 if(!featureFlags.errand||!(window.G&&G.playing))return;
 if(G.phase!=="day")return;
 if(S.errandDay!==G.day){
  /* One errand per day, rotating through loot districts. */
  var pool=(window.ar||[]).filter(function(d){
   return d.id!=="trader"&&d.id!=="tower";});
  if(!pool.length)return;
  var def=pool[(G.day*3+1)%pool.length];
  S.errandDay=G.day;S.errandPoi=def.id;
  S.errandName=def.name;S.errandDone=false;
  S.errandBase=errandLooted();
  if(G.day>1&&window.toast)toast(
   "<b>Errand:</b> search "+S.errandNeed+
   " containers at "+def.name+" · +25 caps");
 }
 if(!S.errandDone&&S.errandPoi&&
    errandProgress()>=S.errandNeed){
  S.errandDone=true;S.errandsDone++;
  if(window.RS)RS.caps=(RS.caps||0)+25;
  if(window.SFX&&SFX.caps)SFX.caps();
  if(window.toast)toast(
   "<b>Errand complete.</b> +25 caps · "+S.errandName);
  if(window.hud)hud(true);
  autosave("errand");
 }
}
function hudTick122(){
 installFeed();installQuick();errandTick();installGuide();
}

/* ---------- R127 small measured batch --------------------
   Drivable core truck, light rain, flashlight governor,
   capped structure upgrade/damage overlays. None adds a
   timer, observer, RAF loop or light beyond the governed
   third light: drive physics rides the existing
   after-render observer, rain/flash ride a wrapped
   applyPalette, overlays ride the existing 250ms tick. */
var truckGroup=null,truckWheels=[],driveKeys={},
    paletteOrig=null,overlayMap={},lastHitAt=0,rainPS=null,
    truckPrompted=false,fuelWarned=false,
    practicals=null,practicalCur=null,paletteCalls=0,
    cableMesh=null,cableKey="";
function restoreTruck(rec){
 if(rec&&rec.errand){
  S.errandDay=rec.errand.day||0;
  S.errandPoi=rec.errand.poi||"";
  S.errandName=rec.errand.name||"";
  S.errandBase=rec.errand.base||0;
  S.errandDone=!!rec.errand.done;
  S.errandsDone=rec.errand.total||0;
 }
 if(!rec||!rec.truck)return;
 S.truckX=rec.truck.x;S.truckZ=rec.truck.z;
 S.truckRy=rec.truck.ry;S.truckFuel=rec.truck.fuel;
 placeTruck();
}
function placeTruck(){
 if(window.G)G.truck={x:S.truckX,z:S.truckZ,ry:S.truckRy};
 if(!truckGroup)return;
 truckGroup.position.set(S.truckX,0,S.truckZ);
 truckGroup.rotation.y=S.truckRy;
}
function installTruck(){
 if(truckGroup||!featureFlags.truck)return;
 if(!(window.scene&&window.bk&&window.cl&&window.M&&
      window.NG))return;
 var g=NG("df126truck");
 var body=M(0,"#2e5f5a"),dark=M(0,"#22282c"),
     glass=M(0,"#16222c",null,"#1d3038"),
     steel=M(0,"#6d7377"),wood=M(0,"#6b543a"),
     lamp=M(0,"#3a2c1c",null,"#ffb84d"),
     tail=M(0,"#3a1616",null,"#a8231c"),
     tyre=M(0,"#14171a");
 var parts={};
 function add(m,mat){
  m.name="df126truckpart";
  if(!parts[mat.uniqueId])parts[mat.uniqueId]=
   {mat:mat,src:[]};
  parts[mat.uniqueId].src.push(m);return m;
 }
 function box(x,y,z,sx,sy,sz,mat,ry){
  return add(bk(g,x,y,z,sx,sy,sz,mat,ry||0),mat);
 }
 /* bed + body, forward is local +z */
 box(0,.72,-.55,2.05,.78,3.1,body);
 box(0,1.02,-1.62,2.05,.5,.16,body);
 box(-.96,1.02,-.85,.14,.5,1.7,body);
 box(.96,1.02,-.85,.14,.5,1.7,body);
 box(0,.86,-.85,1.8,.12,1.6,dark);
 box(-.45,1.18,-1.25,.78,.52,.78,wood,.15);
 box(.48,1.12,-.62,.62,.4,.62,wood,-.1);
 /* cab + hood */
 box(0,1.32,.72,1.95,1.05,1.55,body);
 box(0,1.62,.78,1.8,.62,1.3,glass);
 box(0,1.98,.72,2.0,.14,1.6,body);
 box(0,.92,1.95,1.95,.62,1.15,body);
 box(0,1.26,2.0,1.7,.1,1.0,body);
 box(0,.78,2.56,1.8,.5,.12,dark);
 box(-.68,.86,2.63,.42,.24,.06,lamp);
 box(.68,.86,2.63,.42,.24,.06,lamp);
 box(-.78,.95,-2.14,.3,.2,.06,tail);
 box(.78,.95,-2.14,.3,.2,.06,tail);
 box(0,.42,2.62,2.1,.28,.18,steel);
 box(0,.42,-2.18,2.1,.28,.18,steel);
 box(-1.12,1.55,1.28,.08,.34,.2,dark);
 box(1.12,1.55,1.28,.08,.34,.2,dark);
 box(0,.34,.2,1.7,.34,4.6,dark);
 var draws=0;
 Object.keys(parts).forEach(function(k){
  var src=parts[k].src,merged=null;
  if(src.length>1){
   try{merged=BABYLON.Mesh.MergeMeshes(src,true,true);}
   catch(e){err(e);}
  }
  if(merged){
   merged.name="df126truckpart";
   merged.setParent(g);merged.isPickable=false;
   draws++;
  }else draws+=src.length;
 });
 /* wheels stay separate so they can spin: 4 draws */
 [[-.95,1.62],[.95,1.62],[-.95,-1.55],[.95,-1.55]]
 .forEach(function(w){
  var wheel=cl(g,w[0],.46,w[1],.92,.34,tyre,14);
  wheel.name="df126truckwheel";
  wheel.rotation.z=Math.PI/2;
  truckWheels.push(wheel);draws+=1;
 });
 /* contact shadow disc, no shadow pass */
 var blob=BABYLON.MeshBuilder.CreateDisc(
  "df126truckblob",{radius:1,tessellation:20},scene);
 blob.rotation.x=Math.PI/2;
 blob.position.y=.045;
 blob.scaling.set(1.55,3.05,1);
 var bm=new BABYLON.StandardMaterial(
  "df126blob",scene);
 bm.diffuseColor=new BABYLON.Color3(.02,.03,.03);
 bm.alpha=.42;bm.disableLighting=true;
 blob.material=bm;blob.isPickable=false;
 blob.setParent(g);draws++;
 truckGroup=g;S.truckDraws=draws;
 placeTruck();
}
function truckNear(){
 if(!truckGroup||!window.PL)return false;
 if(S.driving)return true;
 return dist2(S.truckX,S.truckZ,PL.x,PL.z)<11;
}
function toggleTruck(){
 if(!window.G||!G.playing)return;
 if(S.driving){
  S.driving=false;S.truckSpeed=0;if(window.G)G.driving=false;
  if(window.hero&&hero.group)hero.group.setEnabled(true);
  var sx=S.truckX+Math.cos(S.truckRy)*2.3,
      sz=S.truckZ-Math.sin(S.truckRy)*2.3;
  PL.x=sx;PL.z=sz;PL.vx=0;PL.vz=0;
  if(window.toast)toast("Parked. Fuel "+
   Math.round(S.truckFuel)+"%");
  autosave("truck");
  return;
 }
 if(S.truckFuel<1){
  if(window.RS&&RS.fuel>0){
   RS.fuel--;S.truckFuel=Math.min(100,S.truckFuel+35);
   if(window.toast)toast("Poured in a fuel can. Tank "+
    Math.round(S.truckFuel)+"%");
   if(window.hud)hud(true);
  }else{
   if(window.toast)toast(
    "<b>Tank empty.</b> Bring fuel from PetroStop.");
   return;
  }
 }
 S.driving=true;fuelWarned=false;if(window.G)G.driving=true;
 if(window.hero&&hero.group)hero.group.setEnabled(false);
 PL.x=S.truckX;PL.z=S.truckZ;PL.yaw=S.truckRy;
 if(window.toast)toast(
  "<b>Driving.</b> W/S throttle · A/D steer · mouse looks · E park");
 if(window.SFX&&SFX.door)SFX.door(S.truckX,S.truckZ);
}
function truckCollide(){
 var r=1.7,hit=false;
 function push(x1,x2,z1,z2){
  var cx=Math.max(x1,Math.min(x2,S.truckX)),
      cz=Math.max(z1,Math.min(z2,S.truckZ));
  var dx=S.truckX-cx,dz=S.truckZ-cz,d2=dx*dx+dz*dz;
  if(d2>=r*r)return;
  if(d2<.0001){S.truckX=x2+r;hit=true;return;}
  var d=Math.sqrt(d2);
  S.truckX=cx+dx/d*r;S.truckZ=cz+dz/d*r;hit=true;
 }
 if(window.ar)ar.forEach(function(def){
  if(def.open)return;
  push(def.x-def.w/2,def.x+def.w/2,
       def.z-def.d/2,def.z+def.d/2);
 });
 if(window.DF&&DF.structures)DF.structures.forEach(
  function(st){
   if(st.dead||st.type==="gate"||!st.collider)return;
   var c=st.collider;
   push(c.x1,c.x2,c.z1,c.z2);
  });
 if(window.coreMesh)
  push(coreMesh.x-2.6,coreMesh.x+2.6,
       coreMesh.z-2.6,coreMesh.z+2.6);
 S.truckX=Math.max(-108,Math.min(108,S.truckX));
 S.truckZ=Math.max(-108,Math.min(108,S.truckZ));
 return hit;
}
function driveTick(dtMs){
 if(!truckGroup)return;
 var near=truckNear();
 if(near&&!S.driving&&!truckPrompted&&
    window.G&&G.playing&&!G.modalOpen){
  truckPrompted=true;
  if(window.toast)toast(
   "<b>E · Drive the pickup</b> · fuel "+
   Math.round(S.truckFuel)+"%");
 }
 if(!near)truckPrompted=false;
 /* parked far: park the whole truck like the city */
 if(!S.driving&&window.PL){
  var d=Math.sqrt(dist2(S.truckX,S.truckZ,PL.x,PL.z));
  var want=d<S.parkRadius+14;
  if(truckGroup.isEnabled()!==want)
   truckGroup.setEnabled(want);
 }
 if(!S.driving||!(window.G&&G.playing))return;
 var dt=Math.min(.05,Math.max(0,dtMs/1000));
 if(!dt)return;
 /* core must not also walk/fire the player */
 if(window.keys)["w","a","s","d"," ","shift",
  "arrowup","arrowdown","arrowleft","arrowright"]
  .forEach(function(k){keys[k]=false;});
 window.mouseDown=false;
 var fwd=(driveKeys.KeyW||driveKeys.ArrowUp)?1:0,
     back=(driveKeys.KeyS||driveKeys.ArrowDown)?1:0,
     left=(driveKeys.KeyA||driveKeys.ArrowLeft)?1:0,
     right=(driveKeys.KeyD||driveKeys.ArrowRight)?1:0;
 if(S.truckFuel>0){
  if(fwd)S.truckSpeed+=10*dt;
  if(back)S.truckSpeed-=(S.truckSpeed>0?16:6)*dt;
 }else if(!fuelWarned){
  fuelWarned=true;
  if(window.toast)toast(
   "<b>Out of fuel.</b> E to get out, bring a can.");
 }
 S.truckSpeed-=S.truckSpeed*.38*dt;
 if(driveKeys.Space)S.truckSpeed-=S.truckSpeed*4*dt;
 S.truckSpeed=Math.max(-6,Math.min(16,S.truckSpeed));
 if(Math.abs(S.truckSpeed)<.05&&!fwd&&!back)
  S.truckSpeed=0;
 var steer=(left-right)*
  Math.min(1,Math.abs(S.truckSpeed)/7)*1.55*dt*
  (S.truckSpeed<0?-1:1);
 S.truckRy+=steer;
 S.truckX+=Math.sin(S.truckRy)*S.truckSpeed*dt;
 S.truckZ+=Math.cos(S.truckRy)*S.truckSpeed*dt;
 if(truckCollide()&&Math.abs(S.truckSpeed)>2){
  S.truckHits++;
  if(now()-lastHitAt>700){
   lastHitAt=now();
   if(window.SFX&&SFX.structHit)
    SFX.structHit(S.truckX,S.truckZ);
  }
  S.truckSpeed*=.3;
 }
 if(Math.abs(S.truckSpeed)>5&&window.DF&&DF.zombies)
  DF.zombies.forEach(function(z){
   if(z.dead)return;
   if(dist2(z.x,z.z,S.truckX,S.truckZ)<5.3&&
      DF.damageZombie)
    DF.damageZombie(z,55,
     Math.atan2(z.x-S.truckX,z.z-S.truckZ));
  });
 S.truckFuel=Math.max(0,S.truckFuel-
  dt*.14*(Math.abs(S.truckSpeed)/10+.25));
 placeTruck();
 truckWheels.forEach(function(w){
  w.rotation.x+=S.truckSpeed*dt/.46;
 });
 PL.x=S.truckX;PL.z=S.truckZ;
 PL.vx=0;PL.vz=0;PL.yaw=S.truckRy;PL.dispYaw=S.truckRy;
 if(window.hero&&hero.group&&hero.group.isEnabled())
  hero.group.setEnabled(false);
}
/* rain + flashlight governor on the core palette pass */
function installPalette(){
 if(paletteOrig||typeof window.applyPalette!=="function")
  return;
 paletteOrig=window.applyPalette;
 if(featureFlags.rain&&!rainPS&&window.scene){
  /* Core buildRain is skipped in Safe; own small system,
     capacity 420, one draw, governed emit rate. */
  rainPS=new BABYLON.ParticleSystem(
   "df126rain",420,scene);
  var tex=new BABYLON.DynamicTexture(
   "df126raintex",{width:16,height:64},scene,false);
  var ctx=tex.getContext();
  var grad=ctx.createLinearGradient(0,0,0,64);
  grad.addColorStop(0,"rgba(190,215,235,0)");
  grad.addColorStop(.55,"rgba(190,215,235,.85)");
  grad.addColorStop(1,"rgba(190,215,235,0)");
  ctx.fillStyle=grad;ctx.fillRect(6,0,4,64);
  tex.update();tex.hasAlpha=true;
  rainPS.particleTexture=tex;
  rainPS.emitter=new BABYLON.Vector3(0,24,0);
  rainPS.minEmitBox=new BABYLON.Vector3(-20,0,-20);
  rainPS.maxEmitBox=new BABYLON.Vector3(20,0,20);
  rainPS.color1=new BABYLON.Color4(.68,.78,.92,.55);
  rainPS.color2=new BABYLON.Color4(.68,.78,.92,.2);
  rainPS.colorDead=new BABYLON.Color4(.68,.78,.92,0);
  rainPS.minSize=.07;rainPS.maxSize=.14;
  rainPS.minLifeTime=.8;rainPS.maxLifeTime=1.15;
  rainPS.direction1=new BABYLON.Vector3(-1.4,-25,-.5);
  rainPS.direction2=new BABYLON.Vector3(-.5,-29,.4);
  rainPS.emitRate=0;rainPS.start();
 }
 window.applyPalette=function(dt){
  paletteOrig(dt);
  if(S.stoodDown)return;
  var playing=!!(window.G&&G.playing),
      phase=playing?G.phase:"day",
      active=S.census?S.census.active:0;
  /* R127 practical swap: the third light slot goes to the
     nearest core/shop/camp practical within 24m at dusk/
     night (hysteresis to 28m), else the flashlight. Lights
     on never exceeds 3; choice recomputed every 20 calls. */
  var dark=playing&&phase!=="day";
  if(featureFlags.practical&&window.scene&&window.PL){
   if(!practicals){
    practicals=scene.lights.filter(function(l){
     return /^(coreLight|shopWarm|safeWarm|campLight)$/
      .test(l.name);}).map(function(l){
      return{l:l,x:l.position.x,z:l.position.z,
       base:l.intensity||.8};});
   }
   if(dark&&(++paletteCalls%20===1||!practicalCur)){
    var best=null,bestD=24*24;
    practicals.forEach(function(pr){
     var d=dist2(pr.x,pr.z,PL.x,PL.z);
     if(d<bestD){bestD=d;best=pr;}
    });
    if(!best&&practicalCur&&
       dist2(practicalCur.x,practicalCur.z,PL.x,PL.z)<28*28)
     best=practicalCur;
    practicalCur=best;
   }
   if(!dark)practicalCur=null;
   practicals.forEach(function(pr){
    var want=dark&&pr===practicalCur;
    if(pr.l.isEnabled()!==want)pr.l.setEnabled(want);
    if(want)pr.l.intensity=Math.min(2.2,pr.base*
     (phase==="night"?1.7:1.25));
   });
   S.practicalOn=!!(dark&&practicalCur);
   S.practical=S.practicalOn?practicalCur.l.name:"";
  }
  if(window.hero&&hero.flash){
   var on=dark&&featureFlags.flash&&!S.practicalOn;
   if(hero.flash.isEnabled()!==on)
    hero.flash.setEnabled(on);
   hero.flash.intensity=on?(phase==="night"?2.6:1.7):0;
   S.flashOn=on;
  }
  if(featureFlags.rain&&rainPS){
   var rate=!playing?45:
    phase==="day"?90:phase==="dusk"?120:140;
   if(active>435)rate=0;
   else if(active>415)rate=Math.round(rate/2);
   rainPS.emitRate=rate;S.rainRate=rate;
   if(window.PL&&rainPS.emitter){
    rainPS.emitter.x=PL.x;rainPS.emitter.z=PL.z;
   }
  }
 };
}
/* capped structure upgrade/damage overlays */
function powerState(){
 if(!(window.G&&G.powerCap>0))return"none";
 if(G.genFuel<=0)return"dry";
 return G.powerUse<=G.powerCap?"on":"over";
}
function overlaySig(st){
 var frac=st.maxhp?st.hp/st.maxhp:1;
 var sig=st.level+"|"+(st.dead?"dead":
  frac<.33?"crit":frac<.66?"hurt":"ok");
 if(featureFlags.power&&
    /^(turret_|generator|flood)/.test(st.type))
  sig+="|"+powerState();
 return sig;
}
function buildOverlay(st){
 var g=st.group;
 if(!g||!window.bk||!window.M)return null;
 var wide=(st.type==="wall"||st.type==="gate")?4:
  st.type==="sandbag"?3:1.8;
 var steel=M(0,"#7d8489"),dark=M(0,"#23201c"),
     amber=M(0,"#3a2c1c",null,"#ffb84d"),
     red=M(0,"#3a1616",null,"#c22a1c");
 var parts={};
 function box(x,y,z,sx,sy,sz,mat,ry){
  var m=bk(g,x,y,z,sx,sy,sz,mat,ry||0);
  m.name="df126overlay";
  if(!parts[mat.uniqueId])parts[mat.uniqueId]=[];
  parts[mat.uniqueId].push(m);return m;
 }
 var frac=st.maxhp?st.hp/st.maxhp:1;
 /* R127 contact quad grounds every near structure. */
 if(featureFlags.contact&&window.BABYLON){
  if(!buildOverlay._cm){
   buildOverlay._cm=new BABYLON.StandardMaterial(
    "df126contact2",scene);
   buildOverlay._cm.diffuseColor=
    new BABYLON.Color3(.03,.04,.04);
   buildOverlay._cm.alpha=.36;
   buildOverlay._cm.disableLighting=true;
   buildOverlay._cm.backFaceCulling=false;
  }
  box(0,.03,.1,wide+.7,.05,1.9,buildOverlay._cm);
 }
 /* R127 power pip: green powered, amber dry/over, red none. */
 if(featureFlags.power&&
    /^(turret_|generator|flood)/.test(st.type)){
  var ps=powerState();
  var pip=ps==="on"?M(0,"#1c2a1c",null,"#7fc46a"):
   ps==="none"?red:amber;
  box(wide/2-.2,2.05,.58,.2,.2,.09,pip);
  box(wide/2-.2,1.55,.58,.09,1.1,.07,dark);
  S.powerPips++;
 }
 if(st.level>=2){
  box(0,1.02,.58,wide,.34,.1,steel);
  box(-wide/2+.18,.85,.58,.22,1.7,.12,steel);
  box(wide/2-.18,.85,.58,.22,1.7,.12,steel);
 }
 if(st.level>=3){
  box(0,1.82,.58,wide,.3,.1,steel);
  for(var i=-1;i<=1;i++)
   box(i*wide/3,2.08,.58,.16,.22,.08,amber);
 }
 if(frac<.66&&!st.dead){
  box(-wide*.22,.95,.62,wide*.42,1.15,.07,dark,.12);
 }
 if(frac<.33&&!st.dead){
  box(wide*.26,.8,.64,wide*.36,.9,.07,dark,-.18);
  box(0,2.18,.58,.2,.2,.08,red);
 }
 var meshes=[];
 Object.keys(parts).forEach(function(k){
  var src=parts[k];
  if(src.length>1){
   var merged=null;
   try{merged=BABYLON.Mesh.MergeMeshes(src,true,true);}
   catch(e){err(e);}
   if(merged){
    merged.name="df126overlay";
    merged.setParent(g);merged.isPickable=false;
    meshes.push(merged);return;
   }
  }
  meshes=meshes.concat(src);
 });
 return meshes;
}
function overlayTick(){
 if(!featureFlags.overlays||!(window.DF&&DF.structures))
  return;
 var f=focus();
 var radius=(S.census&&S.census.active>400)?14:20;
 var near=DF.structures.filter(function(st){
  return !st.dead&&
   dist2(st.x,st.z,f.x,f.z)<radius*radius;
 }).sort(function(a,b){
  return dist2(a.x,a.z,f.x,f.z)-
   dist2(b.x,b.z,f.x,f.z);
 }).slice(0,8);
 var keep={};
 near.forEach(function(st){keep[st.id]=st;});
 Object.keys(overlayMap).forEach(function(id){
  if(!keep[id]){
   overlayMap[id].meshes.forEach(function(m){
    try{m.dispose();}catch(e){}
   });
   delete overlayMap[id];
  }
 });
 var count=0,draws=0;
 near.forEach(function(st){
  var sig=overlaySig(st),cur=overlayMap[st.id];
  var want=featureFlags.contact||st.level>=2||
   (st.maxhp&&st.hp/st.maxhp<.66);
  if(cur&&(cur.sig!==sig||cur.group!==st.group)){
   cur.meshes.forEach(function(m){
    try{m.dispose();}catch(e){}
   });
   delete overlayMap[st.id];cur=null;
  }
  if(want&&!cur){
   var meshes=buildOverlay(st)||[];
   overlayMap[st.id]={sig:sig,group:st.group,
    meshes:meshes};
   cur=overlayMap[st.id];
  }
  if(cur&&cur.meshes.length){
   count++;draws+=cur.meshes.length;
  }
 });
 S.overlays=count;S.overlayDraws=draws;
 /* R127 generator cable: one thin ground strip from the
    generator to the radio core, rebuilt only when the
    generator moves/appears. */
 if(featureFlags.power&&window.bk&&window.M){
  var gen=null;
  DF.structures.forEach(function(st){
   if(!gen&&st.type==="generator"&&!st.dead)gen=st;});
  var key=gen?Math.round(gen.x)+","+Math.round(gen.z):"";
  if(key!==cableKey){
   cableKey=key;
   if(cableMesh){try{cableMesh.dispose();}catch(e){}
    cableMesh=null;}
   if(gen){
    var dx=4-gen.x,dz=-3-gen.z,
        len=Math.sqrt(dx*dx+dz*dz);
    if(len>1&&len<60){
     cableMesh=bk(null,(gen.x+4)/2,.06,(gen.z-3)/2,
      .16,.07,len,M(0,"#1d1f22"),Math.atan2(dx,dz));
     cableMesh.name="df126cable";
     cableMesh.isPickable=false;
    }
   }
  }
  S.cableOn=!!cableMesh;
 }
}


/* ---------- R127+R128 Blender batch integration ----------
   Matt approved the R127 previews ("unbelievably good")
   and directed continuing toward majority-Blender where
   it makes sense. R128 batch 2: POI facade kits, scrap
   walls, gates (frame + swinging door), all six hero
   weapons, loot furniture on the container colliders,
   and street scatter (dumpsters, wrecked cars, bus
   stops, barriers). Hero/zombie kits wait for a rig
   pass. The glTF loader and GLBs lazy-load AFTER the
   menu optimize releases START, sequentially with yields,
   so boot and START never wait on them. Each GLB merges by
   material (one draw per material); repeats (crates, sign
   lamps) are thin instances of the merged template.
   Swaps land on the existing colliders, prompts and save
   state; originals hide only after their replacement is
   in place, and any load failure leaves the R126 original
   untouched. No new timer, observer or light: loading
   rides promises, structure swaps ride the 250ms tick,
   turret aim sync rides the after-render observer. */
var BL={started:false,loaded:{},failed:{},templates:{},
 draws:0,swaps:0,placements:0,hidden:[],holders:[],
 turrets:[],thinSources:[],loaderMs:0,loadMs:0,error:"",
 coreDone:false,truckDone:false,off:false,
 containers:0,facades:0,weapon:"",weaponHolders:{},
 charTemplates:{},charSync:[],heroChar:false,
 zombieChars:0,charCap:16};
try{BL.off=new URLSearchParams(location.search)
 .get("blender")==="off";}catch(e){}
var BL_ASSETS=[
 ["blender-r127","radio_core"],["blender-r127","pickup_truck"],
 ["blender-r129","hero_kit"],["blender-r129","zombie_kit"],
 ["blender-r128","wpn_pistol"],["blender-r128","wpn_smg"],
 ["blender-r128","wpn_shotgun"],["blender-r128","wpn_rifle"],
 ["blender-r128","wpn_crossbow"],["blender-r128","wpn_bat"],
 ["blender-r127","crates_barrels"],["blender-r127","sign_lamp"],
 ["blender-r127","sandbags"],["blender-r127","turret"],
 ["blender-r127","generator"],["blender-r127","workbench"],
 ["blender-r128","scrap_wall"],["blender-r128","gate_frame"],
 ["blender-r128","gate_door"],["blender-r128","facade_kit"],
 ["blender-r128","dumpster"],["blender-r128","wrecked_car"],
 ["blender-r128","bus_stop"],["blender-r128","barrier"],
 ["blender-r128","loot_shelf"],["blender-r128","loot_fridge"],
 ["blender-r128","loot_locker"],["blender-r128","loot_medcab"],
 ["blender-r128","loot_safe"],["blender-r128","loot_toolbox"],
 ["blender-r128","loot_crate"]];
var BL_STRUCT={sandbag:{asset:"sandbags",scale:1.25,ry:0},
 generator:{asset:"generator",scale:1.1,ry:-Math.PI/2},
 workbench:{asset:"workbench",scale:1.05,ry:0},
 wall:{asset:"scrap_wall",scale:1,ry:0}};
var BL_CONT={shelf:"loot_shelf",fridge:"loot_fridge",
 locker:"loot_locker",medcab:"loot_medcab",
 safe:"loot_safe",toolbox:"loot_toolbox",
 crate:"loot_crate"};
var BL_WPN={pistol:{asset:"wpn_pistol",scale:1.1},
 smg:{asset:"wpn_smg",scale:.95},
 shotgun:{asset:"wpn_shotgun",scale:.95},
 rifle:{asset:"wpn_rifle",scale:.92},
 crossbow:{asset:"wpn_crossbow",scale:.95},
 bat:{asset:"wpn_bat",scale:1}};
function blenderState(){
 return{loaded:Object.keys(BL.loaded).length,
  total:BL_ASSETS.length,
  failed:Object.keys(BL.failed).length,
  draws:BL.draws,swaps:BL.swaps,
  placements:BL.placements,core:BL.coreDone,
  truck:BL.truckDone,off:BL.off,
  containers:BL.containers,facades:BL.facades,
  weapon:BL.weapon,heroChar:BL.heroChar,
  zombieChars:BL.zombieChars,charCap:BL.charCap,
  loaderMs:Math.round(BL.loaderMs),
  loadMs:Math.round(BL.loadMs),error:BL.error};
}
function blHide(m){
 if(m&&m.isEnabled&&m.isEnabled()){
  m.setEnabled(false);BL.hidden.push(m);}
}
function blCloneInto(asset,parent,scale,ry,x,y,z){
 var tpl=BL.templates[asset];
 if(!tpl||!parent)return null;
 var holder=new BABYLON.TransformNode(
  "df129_"+asset,scene);
 holder.parent=parent;
 holder.position.set(x||0,y||0,z||0);
 holder.rotation.y=ry||0;
 var sc=scale||1;
 holder.scaling.set(sc,sc,sc);
 tpl.forEach(function(src){
  var c=src.clone("df129_"+asset+"_part");
  c.parent=holder;c.setEnabled(true);
  c.isPickable=false;c.receiveShadows=false;
  c.alwaysSelectAsActiveMesh=false;
 });
 BL.holders.push(holder);
 BL.draws+=tpl.length;
 return holder;
}
function blThinPlace(asset,list){
 var tpl=BL.templates[asset];
 if(!tpl)return;
 tpl.forEach(function(src){
  src.setEnabled(true);
  list.forEach(function(p){
   var m=BABYLON.Matrix.Compose(
    new BABYLON.Vector3(p.sx||p.s||1,p.sy||p.s||1,
     p.sz||p.s||1),
    BABYLON.Quaternion.RotationYawPitchRoll(
     p.ry||0,0,0),
    new BABYLON.Vector3(p.x,0,p.z));
   src.thinInstanceAdd(m);
  });
  src.thinInstanceRefreshBoundingInfo();
  src.isPickable=false;
  BL.thinSources.push(src);
  BL.draws+=1;
 });
 BL.placements+=list.length;
}
var blMats=null;
function blSharedMats(){
 if(blMats)return blMats;
 function make(name,emissive){
  var m=new BABYLON.StandardMaterial(name,scene);
  m.diffuseColor=new BABYLON.Color3(1,1,1);
  m.specularColor=new BABYLON.Color3(.12,.12,.12);
  m.specularPower=24;
  if(emissive)m.emissiveColor=
   new BABYLON.Color3(.5,.5,.5);
  m.maxSimultaneousLights=3;
  return m;
 }
 blMats={solid:make("df129solid",false),
  glow:make("df129glow",true)};
 return blMats;
}
function blMergeTemplate(asset,meshes){
 /* Bake loader world transforms and each PBR material's
    flat colour into vertex colours, then merge into at
    most three draws per asset (solid, emissive, glass).
    These GLBs carry no textures, so colour is preserved
    and draws drop from one-per-material to near one. */
 var mats=blSharedMats(),groups={solid:[],glow:[],
  glass:[]};
 meshes.forEach(function(m){
  if(!m.geometry||!m.material)return;
  try{
   m.computeWorldMatrix(true);
   var wm=m.getWorldMatrix().clone();
   m.parent=null;
   m.position.set(0,0,0);
   m.rotation.set(0,0,0);
   if(m.rotationQuaternion)m.rotationQuaternion=null;
   m.scaling.set(1,1,1);
   m.bakeTransformIntoVertices(wm);
   var mat=m.material;
   var col=mat.albedoColor||mat.diffuseColor||
    new BABYLON.Color3(.6,.6,.6);
   var em=mat.emissiveColor;
   var emSum=em?em.r+em.g+em.b:0;
   var isGlass=(mat.alpha!==undefined&&mat.alpha<.98)||
    /glass/i.test(mat.name||"");
   var isGlow=!isGlass&&(emSum>.25||
    /screen|lamp|eye|headlight|beacon/i
     .test(mat.name||""));
   if(isGlow&&emSum>.05)
    col=new BABYLON.Color3(
     Math.min(1,col.r+em.r),Math.min(1,col.g+em.g),
     Math.min(1,col.b+em.b));
   var pos=m.getVerticesData(
    BABYLON.VertexBuffer.PositionKind);
   if(!pos)return;
   var n=pos.length/3,cols=new Float32Array(n*4);
   /* albedoColor is linear; vertex colours render in
      the Standard pipeline, so lift toward sRGB. */
   var lr=Math.pow(col.r,.55),lg=Math.pow(col.g,.55),
       lb=Math.pow(col.b,.55);
   for(var i=0;i<n;i++){
    cols[i*4]=lr;cols[i*4+1]=lg;
    cols[i*4+2]=lb;cols[i*4+3]=1;
   }
   m.setVerticesData(
    BABYLON.VertexBuffer.ColorKind,cols);
   if(!m.getVerticesData(BABYLON.VertexBuffer.UVKind))
    m.setVerticesData(BABYLON.VertexBuffer.UVKind,
     new Float32Array(n*2));
   m.useVertexColors=true;
   m.material=isGlass?mat:isGlow?mats.glow:mats.solid;
   if(isGlass&&mat.maxSimultaneousLights!==undefined)
    mat.maxSimultaneousLights=3;
   groups[isGlass?"glass":isGlow?"glow":"solid"]
    .push(m);
  }catch(e){err(e);}
 });
 var out=[];
 Object.keys(groups).forEach(function(k){
  var src=groups[k];
  if(!src.length)return;
  var merged=null;
  if(src.length>1){
   try{merged=BABYLON.Mesh.MergeMeshes(
    src,true,true);}catch(e){err(e);}
  }
  var list=merged?[merged]:src;
  list.forEach(function(m){
   m.name="df129tpl_"+asset;
   m.isPickable=false;m.receiveShadows=false;
   m.alwaysSelectAsActiveMesh=false;
   m.useVertexColors=true;
   m.setEnabled(false);
   out.push(m);
  });
 });
 return out;
}
function blSwapCore(){
 if(BL.coreDone||!window.coreMesh)return;
 var holder=blCloneInto("radio_core",coreMesh.group,
  1.15,0,0,0,0);
 if(!holder)return;
 coreMesh.group.getChildMeshes().forEach(function(m){
  if(m!==coreMesh.beacon&&
     m.name.indexOf("df129_")!==0)blHide(m);
 });
 if(coreMesh.beacon)
  coreMesh.beacon.position.set(.63,4.32,-.52);
 BL.coreDone=true;BL.swaps++;
}
function blSwapTruck(){
 if(BL.truckDone||!truckGroup)return;
 /* GLB front is +X, game truck forward is +Z. */
 var holder=blCloneInto("pickup_truck",truckGroup,
  .92,-Math.PI/2,0,0,0);
 if(!holder)return;
 truckGroup.getChildMeshes().forEach(function(m){
  if(m.name==="df126truckpart"||
     m.name==="df126truckwheel")blHide(m);
 });
 S.truckDraws=BL.templates.pickup_truck.length+1;
 BL.truckDone=true;BL.swaps++;
}
function blPlaceProps(asset){
 if(asset==="crates_barrels"){
  var list=[{x:-12.5,z:14.5,ry:.4},{x:13.5,z:15.5,ry:-.3},
   {x:-9,z:27,ry:-.5,s:.9}];
  if(window.ar)window.ar.slice(0,4).forEach(function(def,i){
   list.push({x:def.x+(i%2?1:-1)*def.w*.38,
    z:def.z+def.d/2+3.4,ry:i*.7,s:.95});
  });
  blThinPlace(asset,list);
 }else if(asset==="sign_lamp"){
  var list2=[{x:7.2,z:20.8,ry:0}];
  if(window.ar)window.ar.slice(0,5).forEach(function(def,i){
   list2.push({x:def.x-(i%2?1:-1)*def.w*.44,
    z:def.z+def.d/2+3.2,ry:0,s:.95});
  });
  blThinPlace(asset,list2);
 }else if(asset==="facade_kit"&&window.ar){
  var fl=[];
  window.ar.forEach(function(def){
   if(def.id==="trader")return;
   fl.push({x:def.x,z:def.z+def.d/2+.32,ry:0,
    sx:def.w/12,sy:1,sz:1});
  });
  BL.facades=fl.length;
  blThinPlace(asset,fl);
 }else if(asset==="dumpster"){
  var dl=[{x:-13.5,z:17.5,ry:.35}];
  if(window.ar)window.ar.slice(0,7).forEach(function(def){
   dl.push({x:def.x-def.w/2+2.4,
    z:def.z+def.d/2+2.7,ry:.25});
  });
  blThinPlace(asset,dl);
 }else if(asset==="wrecked_car"){
  blThinPlace(asset,[
   {x:-53,z:55,ry:1.35},{x:40,z:20,ry:-1.15},
   {x:-20,z:-36,ry:2.55},{x:56,z:-40,ry:.25},
   {x:-46,z:-28,ry:-.4}]);
 }else if(asset==="bus_stop"){
  blThinPlace(asset,[
   {x:-15,z:33,ry:0},{x:30,z:-24,ry:Math.PI},
   {x:-44,z:20,ry:Math.PI/2}]);
 }else if(asset==="barrier"){
  blThinPlace(asset,[
   {x:-5,z:23.5,ry:.12},{x:9,z:24,ry:-.08},
   {x:-59,z:50.5,ry:.2},{x:55,z:54,ry:-.15},
   {x:24,z:-52,ry:1.62}]);
 }
}
function blSwapStructures(){
 if(!window.DF||!DF.structures)return;
 DF.structures.forEach(function(st){
  if(st.dead||!st.group)return;
  if(st._blenderGroup===st.group)return;
  var isTurret=st.type.indexOf("turret")===0;
  var def=isTurret?{asset:"turret",scale:.95,ry:-Math.PI/2}
   :BL_STRUCT[st.type];
  if(BL.swaps>=72)return;
  if(st.type==="gate"){
   if(!BL.templates.gate_frame||
      !BL.templates.gate_door)return;
   var doorNode=st.group.userData&&
    st.group.userData.door;
   var frame=blCloneInto("gate_frame",st.group,1,0,0,0,0);
   if(!frame)return;
   if(doorNode)blCloneInto("gate_door",doorNode,1,0,0,0,0);
   var keepG=st.group.userData&&
    st.group.userData.statusLamp;
   st.group.getChildMeshes().forEach(function(m){
    if(m!==keepG&&m.name.indexOf("df129_")!==0&&
       m.name.indexOf("df126overlay")!==0)blHide(m);
   });
   st._blenderGroup=st.group;
   BL.swaps++;
   return;
  }
  if(!def||!BL.templates[def.asset])return;
  var holder=blCloneInto(def.asset,st.group,
   def.scale,def.ry,0,0,0);
  if(!holder)return;
  var keep=st.group.userData&&
   st.group.userData.statusLamp;
  st.group.getChildMeshes().forEach(function(m){
   if(m!==keep&&m.name.indexOf("df129_")!==0&&
      m.name.indexOf("df126overlay")!==0)blHide(m);
  });
  st._blenderGroup=st.group;
  BL.swaps++;
  if(isTurret)BL.turrets.push({holder:holder,st:st});
 });
}
function blSwapContainers(){
 if(!window.DF||!DF.containers)return;
 DF.containers.forEach(function(c){
  if(!c.group||c._blenderGroup===c.group)return;
  var asset=BL_CONT[c.kind];
  if(!asset||!BL.templates[asset])return;
  if(BL.containers>=96)return;
  var holder=blCloneInto(asset,c.group,1,0,0,0,0);
  if(!holder)return;
  c.group.getChildMeshes().forEach(function(m){
   if(m.name.indexOf("df129_")!==0)blHide(m);
  });
  c._blenderGroup=c.group;
  BL.containers++;
 });
}
function blWeaponTick(){
 if(!window.hero||!hero.gun||!window.WEAPONS||
    !window.PL)return;
 var w=WEAPONS[PL.weapon];
 if(!w)return;
 var def=BL_WPN[w.id];
 if(!def||!BL.templates[def.asset])return;
 var supp=!!(PL.mods&&PL.mods.suppressor)&&
  w.id!=="crossbow"&&w.id!=="bat";
 var sig=w.id+(supp?"s":"");
 var holder=BL.weaponHolders[w.id];
 if(!holder){
  holder=blCloneInto(def.asset,hero.gun,
   def.scale,0,0,0,0);
  if(!holder)return;
  BL.weaponHolders[w.id]=holder;
  BL.weapon="";
 }
 if(BL.weapon===sig)return;
 BL.weapon=sig;
 Object.keys(BL.weaponHolders).forEach(function(k){
  BL.weaponHolders[k].setEnabled(k===w.id);
 });
 holder.scaling.set(def.scale,def.scale,
  def.scale*(supp?1.2:1));
 if(hero.gunParts)Object.keys(hero.gunParts)
  .forEach(function(k){
   var m=hero.gunParts[k];
   if(m&&m.isEnabled())blHide(m);
  });
}

/* ---------- R129 segmented character kits ------------------
   hero_kit / zombie_kit GLBs carry named parts (torso, head,
   armL/R, foreL/R, legL/R, foreLegL/R, addon_<type|role>,
   addonh_<type|role>) built in character space. Each part
   bakes to vertex colours relative to its animator pivot,
   merges to solid (+emissive) draws, and clones onto the
   existing limb pivots so ap() drives Blender geometry with
   no new timer, observer or light: swaps ride the 250ms
   tick, torso/head sync rides the after-render observer.
   Procedural originals hide only after clones land; any
   failure leaves the code character untouched. Swapped
   zombies cap at BL.charCap (16) nearest within 30m,
   addons merge into torso/head templates (6 kit draws),
   limbs drop past 20m and the kit past 30m; farther
   swapped zombies unswap back to procedural when a
   nearer one needs the slot, bounding horde draws.
   Cap is 16 not lower: a procedural zombie costs about
   27 enabled meshes against about 8 for the merged kit,
   so a lower cap raises horde active (measured). */
var BL_CHAR_PIVOTS={torso:[0,.95,0],head:[0,1.62,0],
 armL:[-.40,1.50,0],armR:[.40,1.50,0],
 foreL:[-.40,1.12,0],foreR:[.40,1.12,0],
 legL:[-.17,.88,0],legR:[.17,.88,0],
 foreLegL:[-.17,.44,0],foreLegR:[.17,.44,0]};
function blCharPivot(part){
 if(BL_CHAR_PIVOTS[part])return BL_CHAR_PIVOTS[part];
 if(part.indexOf("addonh_")===0)return BL_CHAR_PIVOTS.head;
 return BL_CHAR_PIVOTS.torso;
}
function blMergeCharacter(asset,meshes){
 var mats=blSharedMats(),groups={};
 meshes.forEach(function(m){
  if(!m.geometry||!m.material)return;
  try{
   var part=(m.name||"").split("__")[0];
   /* Zombie fore-limbs merge into the upper limb: elbow and
      knee bends are invisible at horde distance and four
      draws per zombie is the difference between cap and
      blowout. Hero keeps full segmentation. */
   if(asset==="zombie_kit"){
    if(part==="foreL")part="armL";
    else if(part==="foreR")part="armR";
    else if(part==="foreLegL")part="legL";
    else if(part==="foreLegR")part="legR";
   }
   var pivot=blCharPivot(part);
   m.computeWorldMatrix(true);
   var wm=m.getWorldMatrix().clone();
   m.parent=null;m.position.set(0,0,0);m.rotation.set(0,0,0);
   if(m.rotationQuaternion)m.rotationQuaternion=null;
   m.scaling.set(1,1,1);
   m.bakeTransformIntoVertices(wm);
   var pos=m.getVerticesData(
    BABYLON.VertexBuffer.PositionKind);
   if(!pos)return;
   for(var i=0;i<pos.length;i+=3){
    pos[i]-=pivot[0];pos[i+1]-=pivot[1];pos[i+2]-=pivot[2];
   }
   m.setVerticesData(
    BABYLON.VertexBuffer.PositionKind,pos);
   var mat=m.material;
   var col=mat.albedoColor||mat.diffuseColor||
    new BABYLON.Color3(.6,.6,.6);
   var em=mat.emissiveColor;
   var emSum=em?em.r+em.g+em.b:0;
   var isGlow=emSum>.25||
    /eye|headlamp|lamp_lens|sac/i.test(mat.name||"");
   if(isGlow&&emSum>.05)
    col=new BABYLON.Color3(
     Math.min(1,col.r+em.r),Math.min(1,col.g+em.g),
     Math.min(1,col.b+em.b));
   var n=pos.length/3,cols=new Float32Array(n*4);
   var lr=Math.pow(col.r,.55),lg=Math.pow(col.g,.55),
       lb=Math.pow(col.b,.55);
   for(var j=0;j<n;j++){
    cols[j*4]=lr;cols[j*4+1]=lg;cols[j*4+2]=lb;
    cols[j*4+3]=1;
   }
   m.setVerticesData(
    BABYLON.VertexBuffer.ColorKind,cols);
   if(!m.getVerticesData(BABYLON.VertexBuffer.UVKind))
    m.setVerticesData(BABYLON.VertexBuffer.UVKind,
     new Float32Array(n*2));
   m.useVertexColors=true;
   /* Zombie glow (eyes, sac) merges into the solid draw:
      vertex colours already carry the emissive lift, and
      one draw per part is the horde budget. Hero keeps a
      separate emissive draw for the headlamp. */
   var glowDraw=isGlow&&asset!=="zombie_kit";
   m.material=glowDraw?mats.glow:mats.solid;
   var key=part+"|"+(glowDraw?"glow":"solid");
   (groups[key]=groups[key]||[]).push(m);
  }catch(e){err(e);}
 });
 var out={};
 Object.keys(groups).forEach(function(key){
  var part=key.split("|")[0],src=groups[key];
  var merged=null;
  if(src.length>1){
   try{merged=BABYLON.Mesh.MergeMeshes(
    src,true,true);}catch(e){err(e);}
  }
  (merged?[merged]:src).forEach(function(m){
   m.name="df129tpl_"+asset+"_"+part;
   m.isPickable=false;m.receiveShadows=false;
   m.alwaysSelectAsActiveMesh=false;
   m.useVertexColors=true;m.setEnabled(false);
   (out[part]=out[part]||[]).push(m);
  });
 });
 return out;
}
function blCloneCharPart(asset,part,parent,x,y,z,tintMat){
 var tpl=(BL.charTemplates[asset]||{})[part];
 if(!tpl||!parent)return null;
 var holder=new BABYLON.TransformNode(
  "df129_"+asset+"_"+part,scene);
 holder.parent=parent;
 holder.position.set(x||0,y||0,z||0);
 tpl.forEach(function(src){
  var c=src.clone("df129_"+asset+"_"+part+"_mesh");
  c.parent=holder;c.setEnabled(true);
  c.isPickable=false;c.receiveShadows=false;
  c.alwaysSelectAsActiveMesh=false;
  if(tintMat&&c.material===blSharedMats().solid)
   c.material=tintMat;
 });
 BL.holders.push(holder);
 BL.draws+=tpl.length;
 return holder;
}
function blCharTint(seed){
 var f=function(k){
  var v=Math.sin(seed*12.9898+k*78.233)*43758.5453;
  return .84+.30*(v-Math.floor(v));
 };
 var m=new BABYLON.StandardMaterial("df129tint",scene);
 m.diffuseColor=new BABYLON.Color3(f(1),f(2),f(3));
 m.specularColor=new BABYLON.Color3(.12,.12,.12);
 m.specularPower=24;m.maxSimultaneousLights=3;
 return m;
}
function blCombinedCharPart(asset,base,prefix,addons){
 /* Merge base part + its addons into one cached template
    (torso+type+role, head+type+role): one draw instead of
    up to three per zombie, same geometry and tint path. */
 var tpl=BL.charTemplates[asset];
 if(!tpl||!tpl[base]||!addons||!addons.length)return null;
 var key=base+"+"+addons.join("+");
 if(tpl[key])return key;
 var src=[];
 tpl[base].forEach(function(m){src.push(m);});
 addons.forEach(function(a){
  (tpl[prefix+a]||[]).forEach(function(m){src.push(m);});
 });
 if(src.length<2)return null;
 var clones=src.map(function(m){
  var c=m.clone("df129tpl_"+asset+"_"+key+"_src");
  c.parent=null;c.position.set(0,0,0);
  c.rotation.set(0,0,0);
  if(c.rotationQuaternion)c.rotationQuaternion=null;
  c.scaling.set(1,1,1);c.setEnabled(false);
  return c;
 });
 var merged=null;
 try{merged=BABYLON.Mesh.MergeMeshes(clones,true,true);}
 catch(e){err(e);}
 if(!merged){
  clones.forEach(function(c){
   if(!(c.isDisposed&&c.isDisposed()))
    try{c.dispose();}catch(e){}});
  return null;
 }
 merged.name="df129tpl_"+asset+"_"+key;
 merged.isPickable=false;merged.receiveShadows=false;
 merged.alwaysSelectAsActiveMesh=false;
 merged.useVertexColors=true;merged.setEnabled(false);
 tpl[key]=[merged];
 return key;
}
function blSwapCharacter(ch,asset,addons,tintSeed){
 if(!ch||!ch.group||ch._df129char)return null;
 if(!BL.charTemplates[asset])return null;
 var tint=tintSeed?blCharTint(tintSeed):null;
 var L=ch.limbs;
 /* Zombie addons merge into torso/head templates; hero
    keeps full segmentation. Fallback: separate addons. */
 var torsoKey="torso",headKey="head",mergedAddons=false;
 if(asset==="zombie_kit"&&addons&&addons.length){
  var tk=blCombinedCharPart(asset,"torso","addon_",addons);
  var hk=blCombinedCharPart(asset,"head","addonh_",addons);
  if(tk&&hk){torsoKey=tk;headKey=hk;mergedAddons=true;}
 }
 var torso=blCloneCharPart(asset,torsoKey,ch.group,
  0,.95,0,tint);
 if(!torso){if(tint)tint.dispose();return null;}
 var head=blCloneCharPart(asset,headKey,ch.group,
  0,1.62,ch.head?ch.head.position.z:0,tint);
 var limbHolders=[
  blCloneCharPart(asset,"armL",L.armL,-.01,0,0,tint),
  blCloneCharPart(asset,"armR",L.armR,.01,0,0,tint),
  blCloneCharPart(asset,"foreL",L.armL.fore,-.01,-.002,0,tint),
  blCloneCharPart(asset,"foreR",L.armR.fore,.01,-.002,0,tint),
  blCloneCharPart(asset,"legL",L.legL,0,.02,0,tint),
  blCloneCharPart(asset,"legR",L.legR,0,.02,0,tint),
  blCloneCharPart(asset,"foreLegL",L.legL.fore,0,.023,0,tint),
  blCloneCharPart(asset,"foreLegR",L.legR.fore,0,.023,0,tint)
 ].filter(Boolean);
 var addonHolders=[];
 if(!mergedAddons)(addons||[]).forEach(function(a){
  var h1=blCloneCharPart(asset,"addon_"+a,torso,0,0,0,tint);
  var h2=blCloneCharPart(asset,"addonh_"+a,head,0,0,0,tint);
  if(h1)addonHolders.push(h1);
  if(h2)addonHolders.push(h2);
 });
 var hidden=(ch._df129hidden||[])
  .concat(ch._df129procHidden||[]);
 ch._df129hidden=null;ch._df129procHidden=null;
 ch.group.getChildMeshes().forEach(function(m){
  if(m.name.indexOf("df129_")===0)return;
  if(/blob|zbar|ring|muzzle/i.test(m.name||""))return;
  var p=m.parent,inGun=false;
  while(p){if(ch.gun&&p===ch.gun){inGun=true;break;}
   p=p.parent;}
  if(inGun)return;
  if(m.isEnabled()){m.setEnabled(false);hidden.push(m);}
 });
 var entry={ch:ch,asset:asset,torso:torso,head:head,
  hidden:hidden,tint:tint,limbHolders:limbHolders,
  addonHolders:addonHolders,lod:0};
 ch._df129char=entry;
 BL.charSync.push(entry);
 return entry;
}
function blUnswapCharacter(entry,keepHidden){
 var ch=entry.ch;
 /* Far unswap keeps procedural parts hidden until the
    zombie is near again: restoring them while the group
    is distance-disabled still spikes active meshes for
    the frames between a teleport back and the next tick. */
 if(keepHidden&&ch)ch._df129hidden=entry.hidden.slice();
 else{
  if(ch)ch._df129hidden=null;
  entry.hidden.forEach(function(m){
   try{m.setEnabled(true);}catch(e){}});
 }
 /* dispose only this character's clone holders */
 [entry.torso,entry.head].forEach(function(h){
  if(h){BL.draws-=h.getChildMeshes().length;
   try{h.dispose();}catch(e){}}});
 if(ch&&ch.limbs){
  [ch.limbs.armL,ch.limbs.armR,ch.limbs.legL,ch.limbs.legR]
   .forEach(function(pivot){
    [pivot,pivot.fore].forEach(function(node){
     if(!node)return;
     node.getChildren().slice().forEach(function(c){
      if(c.name&&c.name.indexOf("df129_")===0){
       BL.draws-=c.getChildMeshes().length;
       try{c.dispose();}catch(e){}
      }
     });
    });
   });
 }
 if(entry.tint)try{entry.tint.dispose();}catch(e){}
 if(ch)ch._df129char=null;
 var i=BL.charSync.indexOf(entry);
 if(i>=0)BL.charSync.splice(i,1);
}
function blSwapHero(){
 if(BL.heroChar||!window.hero||!hero.group)return;
 if(blSwapCharacter(hero,"hero_kit",[],0)){
  BL.heroChar=true;BL.swaps++;
 }
}
function blSwapZombieChar(ch){
 if(!ch||ch._df129char||BL.zombieChars>=BL.charCap)
  return false;
 if(!BL.charTemplates.zombie_kit)return false;
 var addons=[];
 if(ch.type&&ch.type!=="shambler")addons.push(ch.type);
 if(ch.role&&/clerk|dockworker|technician/.test(ch.role))
  addons.push(ch.role);
 var gp=ch.group?ch.group.position:{x:0,z:0};
 var seed=Math.abs(gp.x*3.7+gp.z*9.1)+
  (ch.type?ch.type.length:0);
 if(blSwapCharacter(ch,"zombie_kit",addons,seed)){
  BL.zombieChars++;return true;
 }
 return false;
}
function blCharLOD(px,pz){
 /* Distance tiers for swapped zombies: limbs (and any
    unmerged addons) drop past 20m, the whole kit past
    30m, matching the Safe zombie visibility ring. */
 BL.charSync.forEach(function(e){
  if(e.asset!=="zombie_kit"||!e.ch.group)return;
  var gp=e.ch.group.position;
  var d=dist2(gp.x,gp.z,px,pz);
  var tier=d>30*30?2:d>20*20?1:0;
  if(tier===e.lod)return;
  e.lod=tier;
  e.addonHolders.forEach(function(h){
   h.setEnabled(tier===0);});
  e.limbHolders.forEach(function(h){
   h.setEnabled(tier===0);});
  if(e.torso)e.torso.setEnabled(tier<2);
  if(e.head)e.head.setEnabled(tier<2);
 });
}
function blProcLOD(ch){
 /* Overflow zombies beyond the swap cap: procedural
    limbs hide (torso/head/blob/bar remain), cutting a
    27-mesh procedural zombie to about 7. Restored via
    the swap hidden list when a slot frees. */
 if(!ch||ch._df129char||ch._df129procHidden||!ch.limbs)
  return;
 var hid=[];
 [ch.limbs.armL,ch.limbs.armR,ch.limbs.legL,ch.limbs.legR]
  .forEach(function(pivot){
   if(!pivot||!pivot.getChildMeshes)return;
   pivot.getChildMeshes().forEach(function(m){
    if(m.isEnabled()&&
       !/blob|zbar|ring|muzzle/i.test(m.name||"")){
     m.setEnabled(false);hid.push(m);
    }
   });
  });
 ch._df129procHidden=hid;
}
function blSwapZombies(){
 if(!BL.charTemplates.zombie_kit||!window.DF||
    !DF.zombies)return;
 var px=window.PL?PL.x:0,pz=window.PL?PL.z:0;
 /* prune disposed corpses */
 for(var i=BL.charSync.length-1;i>=0;i--){
  var e=BL.charSync[i];
  if(e.asset!=="zombie_kit")continue;
  if(!e.ch.group||(e.ch.group.isDisposed&&
     e.ch.group.isDisposed())){
   if(e.tint)try{e.tint.dispose();}catch(err2){}
   BL.charSync.splice(i,1);BL.zombieChars--;
  }
 }
 var list=DF.zombies.filter(function(z){
  return z.char&&z.char.group&&
   !(z.char.group.isDisposed&&z.char.group.isDisposed());
 }).map(function(z){
  return{z:z,d:dist2(z.x,z.z,px,pz)};
 }).sort(function(a,b){return a.d-b.d;});
 var want=list.filter(function(r){return r.d<30*30;});
 /* free slots held by zombies left far behind */
 list.forEach(function(r){
  if(r.z.char._df129char&&r.d>36*36){
   blUnswapCharacter(r.z.char._df129char,true);
   BL.zombieChars--;
  }
 });
 /* make room: unswap the farthest swapped zombie when a
    nearer unswapped one needs the slot */
 if(BL.zombieChars>=BL.charCap){
  var nearUnswapped=want.some(function(r){
   return !r.z.char._df129char&&r.d<24*24;});
  if(nearUnswapped){
   for(var j=list.length-1;j>=0;j--){
    var far=list[j];
    if(far.z.char._df129char&&far.d>30*30){
     blUnswapCharacter(far.z.char._df129char,true);
     BL.zombieChars--;break;
    }
   }
  }
 }
 want.forEach(function(r){
  blSwapZombieChar(r.z.char);
 });
 /* Near zombies that could not get a slot show their
    procedural torso/head again, limbs LOD-hidden. */
 want.forEach(function(r){
  var ch=r.z.char;
  if(!ch._df129char&&ch._df129hidden){
   ch._df129hidden.forEach(function(m){
    try{m.setEnabled(true);}catch(e){}});
   ch._df129hidden=null;
  }
  if(!ch._df129char)blProcLOD(ch);
 });
 blCharLOD(px,pz);
}
function blCharFrame(){
 for(var i=0;i<BL.charSync.length;i++){
  var e=BL.charSync[i],ch=e.ch;
  if(!ch.group||(ch.group.isDisposed&&
     ch.group.isDisposed()))continue;
  if(e.torso&&ch.torso){
   e.torso.rotation.x=ch.torso.rotation.x;
   e.torso.rotation.y=ch.torso.rotation.y||0;
  }
  if(e.head&&ch.head){
   e.head.rotation.x=ch.head.rotation.x;
   e.head.rotation.y=ch.head.rotation.y;
   e.head.rotation.z=ch.head.rotation.z;
   e.head.position.z=ch.head.position.z;
  }
 }
}

function blenderTick(){
 if(BL.off||S.stoodDown)return;
 try{blSwapStructures();blSwapContainers();
  blWeaponTick();blSwapHero();blSwapZombies();}
 catch(e){err(e);}
}
function blenderFrame(){
 for(var i=BL.turrets.length-1;i>=0;i--){
  var t=BL.turrets[i];
  if(t.st.dead||t.st._blenderGroup!==t.st.group){
   BL.turrets.splice(i,1);continue;
  }
  var head=t.st.group.userData&&
   t.st.group.userData.head;
  if(head)t.holder.rotation.y=-Math.PI/2+head.rotation.y;
 }
}
function blLoadScript(src){
 return new Promise(function(resolve){
  var el=document.createElement("script");
  el.src=src;
  el.onload=function(){resolve(true);};
  el.onerror=function(){resolve(false);};
  document.head.appendChild(el);
 });
}
function blDisposeLoaderLeftovers(meshes,keep){
 /* Loader __root__ and skipped source meshes stay enabled
    at the origin and count as active meshes (31 roots).
    Dispose everything that did not become a template. */
 (meshes||[]).forEach(function(m){
  if(!m||keep.indexOf(m)>=0)return;
  if(m.isDisposed&&m.isDisposed())return;
  try{m.dispose();}catch(e){}
 });
}
async function startBlender(){
 if(BL.started||BL.off||S.stoodDown)return;
 BL.started=true;
 var t0=now();
 try{
  var hasPlugin=function(){
   try{return !!(window.BABYLON&&BABYLON.SceneLoader&&
    BABYLON.SceneLoader.IsPluginForExtensionAvailable&&
    BABYLON.SceneLoader
     .IsPluginForExtensionAvailable(".glb"));}
   catch(e){return false;}};
  if(!hasPlugin()){
   var ok=await blLoadScript(
    "assets/babylon-loaders.js?v=r129");
   BL.loaderMs=now()-t0;
   if(!ok||!hasPlugin()){
    BL.error="loader failed";
    BL_ASSETS.forEach(function(a){BL.failed[a[1]]=1;});
    return;
   }
  }
  for(var i=0;i<BL_ASSETS.length;i++){
   if(S.stoodDown)return;
   var asset=BL_ASSETS[i][1];
   try{
    var res=await BABYLON.SceneLoader.ImportMeshAsync(
     "","assets/"+BL_ASSETS[i][0]+"/",asset+".glb",
     scene);
    if(asset==="hero_kit"||asset==="zombie_kit"){
     var parts=blMergeCharacter(asset,res.meshes);
     blDisposeLoaderLeftovers(res.meshes,
      Object.keys(parts).reduce(function(a,k){
       return a.concat(parts[k]);},[]));
     (res.transformNodes||[]).forEach(function(n){
      try{n.dispose();}catch(e){}});
     if(!parts.torso||!parts.head)
      throw new Error("empty "+asset);
     BL.charTemplates[asset]=parts;
     BL.loaded[asset]=Object.keys(parts).length;
     if(asset==="hero_kit")blSwapHero();
     else blSwapZombies();
     await yieldNow();
     continue;
    }
    var tpl=blMergeTemplate(asset,res.meshes);
    blDisposeLoaderLeftovers(res.meshes,tpl);
    (res.transformNodes||[]).forEach(function(n){
     try{n.dispose();}catch(e){}});
    if(!tpl.length)throw new Error("empty "+asset);
    BL.templates[asset]=tpl;
    BL.loaded[asset]=tpl.length;
    if(asset==="radio_core")blSwapCore();
    else if(asset==="pickup_truck")blSwapTruck();
    else blPlaceProps(asset);
    blSwapStructures();blSwapContainers();
    blWeaponTick();
   }catch(e){
    BL.failed[asset]=1;BL.error=String(
     e&&e.message||e).slice(0,140);err(e);
   }
   await yieldNow();
  }
 }catch(e){BL.error=String(e&&e.message||e).slice(0,140);}
 BL.loadMs=now()-t0;
 try{census();readout();}catch(e){}
}
function blenderStandDown(){
 BL.hidden.forEach(function(m){
  try{m.setEnabled(true);}catch(e){}});
 BL.hidden=[];
 BL.holders.forEach(function(h){
  try{h.dispose();}catch(e){}});
 BL.holders=[];BL.turrets=[];
 BL.thinSources.forEach(function(m){
  try{m.dispose();}catch(e){}});
 BL.thinSources=[];
 Object.keys(BL.templates).forEach(function(k){
  BL.templates[k].forEach(function(m){
   try{m.dispose();}catch(e){}});
 });
 BL.templates={};BL.draws=0;
 BL.coreDone=false;BL.truckDone=false;
 BL.containers=0;BL.facades=0;BL.weapon="";
 BL.weaponHolders={};
 BL.charSync.slice().forEach(function(e){
  e.hidden.forEach(function(m){
   try{m.setEnabled(true);}catch(err2){}});
  if(e.tint)try{e.tint.dispose();}catch(err2){}
  if(e.ch)e.ch._df129char=null;
 });
 BL.charSync=[];BL.heroChar=false;BL.zombieChars=0;
 if(window.DF&&DF.zombies)DF.zombies.forEach(function(z){
  if(!z.char)return;
  [z.char._df129hidden,z.char._df129procHidden]
   .forEach(function(list){
    if(list)list.forEach(function(m){
     try{m.setEnabled(true);}catch(e){}});
   });
  z.char._df129hidden=null;z.char._df129procHidden=null;
 });
 Object.keys(BL.charTemplates).forEach(function(k){
  var parts=BL.charTemplates[k];
  Object.keys(parts).forEach(function(p){
   parts[p].forEach(function(m){
    try{m.dispose();}catch(err2){}});
  });
 });
 BL.charTemplates={};
 if(window.DF&&DF.structures)DF.structures.forEach(
  function(st){st._blenderGroup=null;});
 if(window.DF&&DF.containers)DF.containers.forEach(
  function(c){c._blenderGroup=null;});
}

/* ---------- optimize before START ------------------------ */
function progress(pct){
 var btn=el("startBtn");
 if(btn&&!(window.G&&G.playing)){
  btn.disabled=true;
  btn.textContent="OPTIMIZING CORE · "+pct+"%";
 }
}
async function optimize(){
 if(S.optimized||S.optimizing||S.stoodDown)return;
 if(!(window.G&&G.ready&&window.scene))return;
 S.optimizing=true;
 var t0=now();
 try{
  progress(5);
  enforceLights();
  progress(15);
  installProps();
  await yieldNow();
  await mergeStatic(progress);
  compactPlayer();
  progress(85);
  flipCulling();
  enforceLights();
  installTruck();installPalette();
  collectParkables(true);
  parkTick(true);parkNPCs();hudTick122();installAudio();
  if(window.DF&&DF.structures){
   processedOwners=new WeakSet();
   DF.structures.forEach(function(st){
    processedOwners.add(st.group);});
  }
  progress(95);
  await yieldNow();
  census();
  readout();
 }catch(e){err(e);}
 S.optimizeMs=now()-t0;
 S.activePeak=0;
 S.optimized=true;
 S.optimizing=false;
 if(window.DF_BOOT)DF_BOOT.holdStart=false;
 var btn=el("startBtn");
 if(btn&&!(window.G&&G.playing)){
  btn.disabled=false;
  btn.innerHTML="START DAY 1";
 }
 refreshContinue();
 census();readout();
 startBlender();
}
function onAfterRender(){
 var t=now();
 try{driveTick(S.lastFrameAt?t-S.lastFrameAt:16);
  blenderFrame();blCharFrame();}
 catch(e){err(e);}
 if(S.lastFrameAt){
  var dt=t-S.lastFrameAt;
  if(window.G&&G.playing&&dt<2000){
   S.frames.push(dt);
   if(S.frames.length>1800)S.frames.shift();
   if(dt>S.frameMax)S.frameMax=dt;
   if(dt>33)S.spikes33++;
   if(dt>50)S.spikes50++;
  }
 }
 S.lastFrameAt=t;
 if(window.scene){
  var a=scene.getActiveMeshes().length;
  if(a>S.activePeak)S.activePeak=a;
 }
 if(window.DF109M&&DF109M.notePresented)
  DF109M.notePresented();
}
var tickCount=0;
function tick(){
 if(S.stoodDown)return;
 var t0=now();
 tickCount++;
 try{
  installSaveUI();
  if(window.G&&G.ready&&window.scene&&!afterObserver){
   afterObserver=scene.onAfterRenderObservable
    .add(onAfterRender);
  }
  if(!S.optimized&&!S.optimizing)optimize();
  if(S.optimized){
   if(window.scene&&
      scene.rootNodes.length!==lastRootCount)
    collectParkables(false);
   parkTick(false);
   if(tickCount%2===0)parkNPCs();
   hudTick122();audioTick122();
   installPalette();overlayTick();blenderTick();
   mergeNewStructures();
   /* Active budget: tighten the ring before frames die
      (top-down build view sees farthest), relax it when
      there is headroom. */
   if(tickCount%4===0&&S.census){
    var buildCam=window.DF_CAM&&DF_CAM.state&&
     DF_CAM.state().build>.05;
    if(buildCam&&S.parkRadius>28)S.parkRadius=28;
    else if(S.census.active>420&&S.parkRadius>28)
     S.parkRadius=Math.max(28,S.parkRadius-6);
    else if(S.census.active>380&&S.parkRadius>30)
     S.parkRadius=Math.max(30,S.parkRadius-3);
    else if(!buildCam&&S.census.active<360&&
     S.parkRadius<40)
     S.parkRadius+=2;
   }
   if(t0-lastCensusAt>1000){
    lastCensusAt=t0;
    census();readout();
   }
  }
  var playing=!!(window.G&&G.playing);
  if(playing&&!S.wasPlaying)resetFrames();
  S.wasPlaying=playing;
  if(playing){
   if(G.phase!==S.lastPhase){
    if(S.lastPhase)autosave("phase");
    S.lastPhase=G.phase;
   }
   if(t0-S.lastAutosave>45000)autosave("interval");
  }
 }catch(e){err(e);}
 S.tickMs=now()-t0;
 if(S.tickMs>S.tickMax)S.tickMax=S.tickMs;
}
function standDown(){
 if(S.stoodDown)return;
 S.stoodDown=true;
 autosave("standdown");
 if(interval){clearInterval(interval);interval=null;}
 if(afterObserver&&window.scene){
  try{scene.onAfterRenderObservable.remove(afterObserver);}
  catch(e){}
  afterObserver=null;
 }
 parkList.forEach(function(p){
  try{p.root.setEnabled(true);}catch(e){}
 });
 if(window.DF&&DF.containers)DF.containers.forEach(
  function(c){if(c.ring)c.ring.setEnabled(!c.looted);});
 if(window.scene)scene.lights.forEach(function(l){
  try{l.setEnabled(true);}catch(e){}
 });
 blenderStandDown();
 if(S.driving)toggleTruck();
 if(window.G)G.driving=false;
 if(truckGroup){try{truckGroup.dispose();}catch(e){}
  truckGroup=null;truckWheels=[];}
 Object.keys(overlayMap).forEach(function(id){
  overlayMap[id].meshes.forEach(function(m){
   try{m.dispose();}catch(e){}});
 });
 overlayMap={};
 if(paletteOrig){window.applyPalette=paletteOrig;
  paletteOrig=null;}
 if(rainPS){rainPS.emitRate=0;
  try{rainPS.dispose();}catch(e){}rainPS=null;}
 if(window.hero&&hero.flash){
  hero.flash.intensity=0;hero.flash.setEnabled(false);}
 if(practicals)practicals.forEach(function(pr){
  try{pr.l.setEnabled(false);}catch(e){}});
 practicalCur=null;S.practicalOn=false;S.practical="";
 Object.keys(ambNodes).forEach(function(k){
  try{ambNodes[k].src.stop();}catch(e){}
  try{ambNodes[k].gain.disconnect();}catch(e){}
 });
 ambNodes={};S.ambLoaded=0;
 if(cableMesh){try{cableMesh.dispose();}catch(e){}
  cableMesh=null;cableKey="";S.cableOn=false;}
 if(toastOrig){window.toast=toastOrig;toastOrig=null;}
 if(window.SFX)Object.keys(audioOrig).forEach(function(k){
  if(audioOrig[k])window.SFX[k]=audioOrig[k];});
 var guide=el("df126guide");
 if(guide&&guide.parentNode)guide.parentNode.removeChild(guide);
 var feed=el("feed");if(feed)feed.innerHTML="";
 var quick=el("quickbar");if(quick)quick.innerHTML="";
 if(continueBtn&&continueBtn.parentNode)
  continueBtn.parentNode.removeChild(continueBtn);
 continueBtn=null;
 if(window.DF42&&DF42.bareCore)delete window.DF42;
 document.removeEventListener("keydown",onKey,true);
 document.removeEventListener("visibilitychange",
  onVisibility);
 window.removeEventListener("pagehide",onPageHide);
}
installSaveUI();
document.addEventListener("keydown",onKey,true);
document.addEventListener("keyup",function(e){
 driveKeys[e.code]=false;},true);
window.addEventListener("blur",function(){
 driveKeys={};});
document.addEventListener("visibilitychange",onVisibility);
window.addEventListener("pagehide",onPageHide);
interval=setInterval(tick,250);
window.DF129={
 build:"R129",
 get optimized(){return S.optimized;},
 get optimizing(){return S.optimizing;},
 state:function(){
  var c=census();
  return{build:"R129",optimized:S.optimized,
   optimizing:S.optimizing,stoodDown:S.stoodDown,
   optimizeMs:Math.round(S.optimizeMs),
   autosaves:S.autosaves,imports:S.imports,
   continueReady:S.continueReady,
   census:c,frames:frameStats(),
   errors:S.errors.slice()};
 },
 census:census,resetFrames:resetFrames,
 compactCharacter:function(ch,label){
  var r=compactCharacter(ch,label);
  /* Swap at spawn so a horde arrival never renders a frame
     of procedural parts on top of the Blender kit. */
  if(label==="zombie"&&!BL.off&&!S.stoodDown){
   try{
    var gp=ch.group?ch.group.position:null;
    if(gp&&window.PL&&
       dist2(gp.x,gp.z,PL.x,PL.z)<30*30)
     blSwapZombieChar(ch);
   }catch(e){err(e);}
  }
  return r;
 },
 truckState:function(){return{driving:S.driving,
  x:S.truckX,z:S.truckZ,ry:S.truckRy,
  speed:S.truckSpeed,fuel:S.truckFuel,
  draws:S.truckDraws,hits:S.truckHits,
  enabled:truckGroup?truckGroup.isEnabled():false};},
 toggleTruck:toggleTruck,
 errandState:function(){return{day:S.errandDay,
  poi:S.errandPoi,name:S.errandName,
  progress:S.errandPoi?errandProgress():0,
  need:S.errandNeed,done:S.errandDone,
  total:S.errandsDone};},
 audioState:audioState,features:featureFlags,
 blenderState:blenderState,
 autosave:autosave,standDown:standDown,
 optimize:optimize,parkTick:function(){parkTick(true);},
 baseCode:baseCode,readRecord:readRecord
};
window.DF121=window.DF129;
window.DF126=window.DF129;
window.DF125=window.DF129;
window.DF122=window.DF129;
window.DF123=window.DF129;
window.DF124=window.DF129;
window.DF127=window.DF129;
window.DF128=window.DF129;
})();
