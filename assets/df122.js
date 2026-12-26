/* Dead Frequency R122 capped restored-core runtime.
   Safe Performance still loads only Babylon, the core game
   and this file: no round layers, scheduler, glTF packs,
   yards or ambient layer systems. R122 adds back one small
   measured batch only: merged district/base identity props,
   simplified NPC parking, a lazy recorded core-sound bank,
   and HUD feed/quick-use/Day-1 guide. Shadows, rain,
   vehicle, upgrade overlays and full district art stay
   queued for later rounds / Balanced.
   Caps: active/draws <=450, intervals 2, observers 1,
   lights on 2, one Babylon render loop. */
(function(){
"use strict";
if(!(window.DF_BOOT&&DF_BOOT.safe))return;
var S={
 build:"R122",optimized:false,optimizing:false,stoodDown:false,
 errors:[],mergedGroups:0,mergedSources:0,playerMerged:0,
 sharedMaterials:0,parkables:0,parked:0,parkRadius:40,
 census:null,frames:[],frameMax:0,spikes33:0,spikes50:0,
 activePeak:0,lastFrameAt:0,wasPlaying:false,lastPhase:"",
 lastAutosave:0,optimizeMs:0,tickMs:0,tickMax:0,
 continueReady:false,autosaves:0,imports:0,
 propsInstalled:false,propsSources:0,propsGroups:0,
 npcEnabled:0,npcTotal:0,feedItems:0,quickSig:"",
 guideSig:"",audioLoaded:0,audioFailed:0,audioBytes:0,
 audioPlays:0,audioFallbacks:0,audioVoices:0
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
    S.imports++;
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
   S.imports++;resetFrames();collectParkables(true);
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
  build:"R122",quality:boot.quality,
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
 var slot=el("df122perf");
 if(!slot){
  slot=document.createElement("div");
  slot.id="df122perf";
  slot.style.cssText="font:11px/1.5 monospace;"+
   "opacity:.85;margin-top:4px;text-align:left";
  var host=el("df110perfslot");
  if(host)host.appendChild(slot);
 }
 var text=
  "R122 restored core · scripts "+c.scripts+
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
  " · frame p50 "+c.frames.p50+
  " p95 "+c.frames.p95+" p99 "+c.frames.p99+
  " max "+c.frames.max+"ms"+
  " · update "+c.updateMs+" render "+c.renderMs+"ms";
 slot.textContent=text;
 var body=el("sheetBody"),title=el("sheetTitle");
 if(body&&title&&/settings/i.test(title.textContent)){
  var row=el("df122perfSheet");
  if(!row){
   row=document.createElement("div");
   row.id="df122perfSheet";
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
  try{l.setEnabled(keep);}catch(e){}
  if(l.getShadowGenerator&&l.getShadowGenerator()){
   try{l.getShadowGenerator().dispose();}catch(e){}
  }
  l.shadowEnabled=false;
 });
 sc.materials.forEach(function(m){
  if("maxSimultaneousLights" in m)
   m.maxSimultaneousLights=2;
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
 if(/ground|ghost|ring|blob|cshadow|glow|streak|tracer|bullet|flash|beacon|sign|label|notice|chart/i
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
 if(src.length<2)return null;
 var merged=null;
 try{
  merged=BABYLON.Mesh.MergeMeshes(src,true,true);
 }catch(e){err(e);return null;}
 if(!merged)return null;
 merged.name="df122m_"+(owner?owner.key:"cell");
 merged.metadata={df122merged:true,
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
  if(m.metadata&&m.metadata.df122merged)return;
  if(isCandidate(m,ctx)){
   try{m.freezeWorldMatrix();}catch(e){}
   m.doNotSyncBoundingInfo=true;
  }
 });
}
function compactPlayer(){
 if(!window.hero||!hero.group)return;
 var byParent=new Map();
 hero.group.getChildMeshes().forEach(function(m){
  if(!m.geometry||!m.material||m.thinInstanceCount)
   return;
  if(/blob/i.test(m.name||""))return;
  if(m===hero.head||m===hero.torso)return;
  var parent=m.parent||hero.group;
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
   {key:"player",group:g.parent},{animated:true});
  if(merged)S.playerMerged+=S.mergedSources-before;
 });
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
 if(!root||root.name==="char"||root.name==="ground")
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
  if(b)parkList.push({root:root,b:b,enabled:true});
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
 if(lastFocus.t&&t>lastFocus.t){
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


/* ---------- R122 small measured batch --------------------
   Four restorations, each counted in census, none adds a
   timer, observer, RAF loop or light:
   1. merged district/base identity props (parked far)
   2. simplified NPCs already built by core, parked far
   3. lazy recorded core-sound bank (19 small samples)
   4. HUD feed + quick-use + Day-1 guide (DOM only) */
var featureFlags=(function(){
 var out={props:true,audio:true,hud:true};
 try{
  var q=new URLSearchParams(location.search).get("r122");
  if(q!==null){
   out={props:false,audio:false,hud:false};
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
  m.name="df122prop";S.propsSources++;return m;
 }
 function cyl(parent,x,y,z,d,h,mat,seg){
  var m=cl(parent,x,y,z,d,h,mat,seg||10);
  m.name="df122prop";S.propsSources++;return m;
 }
 var wood=M(0,"#6b543a"),dark=M(0,"#2c3134"),
     rust=M(0,"#7a4a34"),olive=M(0,"#596348"),
     warm=M(0,"#3a2c1c",null,"#ff9a2d");
 window.ar.forEach(function(def,idx){
  var front=def.z+def.d/2+2.4;
  var g=NG("df122poi");PS(g,def.x,0,front);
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
  box(g,-side*def.w*.18,1.72,.72,1.7,.72,.1,trim);
 });
 /* Base identity: string-light poles, bench, crates. The
    bulbs are emissive boxes merged with the rest, no light. */
 var base=NG("df122base");PS(base,0,0,0);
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
function audioTick122(){
 if(!featureFlags.audio||S.stoodDown)return;
 installAudio();
 if(!(window.G&&G.playing&&window.AC))return;
 if(!audioStartedAt)audioStartedAt=now();
 /* Never compete with START: first fetch 2.5s into play,
    then exactly one fetch/decode at a time. */
 if(now()-audioStartedAt<2500||audioLoading||
    audioNext>=AUDIO_BANK.length)return;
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
  while(feed.children.length>4)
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
 var guide=el("df122guide");
 if(!guide){
  guide=document.createElement("div");
  guide.id="df122guide";guide.className="plate";
  host.appendChild(guide);
 }
 var show=G.day===1&&G.phase==="day"&&
  (!G.quests||G.quests.chapter<=1);
 guide.style.display=show?"block":"none";
 if(!show)return;
 var text=G.lootCount<3?
  "DAY 1 · Search "+(3-G.lootCount)+" more crate"+
   (G.lootCount===2?"":"s")+" · E to search · hold click to fire":
  G.builtCount<1?
  "DAY 1 · Return to the radio house · B to build before dusk":
  "DAY 1 · Eat, drink, repair · get home before 18:30";
 if(text!==S.guideSig){S.guideSig=text;guide.textContent=text;}
}
function hudTick122(){
 installFeed();installQuick();installGuide();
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
  progress(85);
  flipCulling();
  enforceLights();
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
}
function onAfterRender(){
 var t=now();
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
   if(tickCount%2===0){parkTick(false);parkNPCs();}
   hudTick122();audioTick122();
   mergeNewStructures();
   /* Active budget: tighten the ring before frames die,
      relax it when there is headroom. */
   if(tickCount%8===0&&S.census){
    if(S.census.active>400&&S.parkRadius>34)
     S.parkRadius-=4;
    else if(S.census.active<300&&S.parkRadius<40)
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
 if(toastOrig){window.toast=toastOrig;toastOrig=null;}
 if(window.SFX)Object.keys(audioOrig).forEach(function(k){
  if(audioOrig[k])window.SFX[k]=audioOrig[k];});
 var guide=el("df122guide");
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
document.addEventListener("visibilitychange",onVisibility);
window.addEventListener("pagehide",onPageHide);
interval=setInterval(tick,250);
window.DF122={
 build:"R122",
 get optimized(){return S.optimized;},
 get optimizing(){return S.optimizing;},
 state:function(){
  var c=census();
  return{build:"R122",optimized:S.optimized,
   optimizing:S.optimizing,stoodDown:S.stoodDown,
   optimizeMs:Math.round(S.optimizeMs),
   autosaves:S.autosaves,imports:S.imports,
   continueReady:S.continueReady,
   census:c,frames:frameStats(),
   errors:S.errors.slice()};
 },
 census:census,resetFrames:resetFrames,
 audioState:audioState,features:featureFlags,
 autosave:autosave,standDown:standDown,
 optimize:optimize,parkTick:function(){parkTick(true);},
 baseCode:baseCode,readRecord:readRecord
};
window.DF121=window.DF122;
})();
