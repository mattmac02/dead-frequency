/* Dead Frequency R121 bare-core runtime.
   Safe Performance loads only Babylon, the core game and
   this file. No round layers, no scheduler, no glTF packs,
   no recorded-sound banks, no yards/landmarks/ambient
   layer systems. This runtime is the whole Safe perf stack:
   static merge, distance parking, 2 lights, census,
   frame percentiles, Continue/autosave.
   Timers: one 250ms interval here + DF110 500ms plate.
   Observers: one scene onAfterRender. Render loops: the
   core Babylon loop only. */
(function(){
"use strict";
if(!(window.DF_BOOT&&DF_BOOT.safe))return;
var S={
 build:"R121",optimized:false,optimizing:false,stoodDown:false,
 errors:[],mergedGroups:0,mergedSources:0,playerMerged:0,
 sharedMaterials:0,parkables:0,parked:0,parkRadius:44,
 census:null,frames:[],frameMax:0,spikes33:0,spikes50:0,
 activePeak:0,lastFrameAt:0,wasPlaying:false,lastPhase:"",
 lastAutosave:0,optimizeMs:0,tickMs:0,tickMax:0,
 continueReady:false,autosaves:0,imports:0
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
  build:"R121",quality:boot.quality,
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
 var slot=el("df121perf");
 if(!slot){
  slot=document.createElement("div");
  slot.id="df121perf";
  slot.style.cssText="font:11px/1.5 monospace;"+
   "opacity:.85;margin-top:4px;text-align:left";
  var host=el("df110perfslot");
  if(host)host.appendChild(slot);
 }
 var text=
  "R121 bare core · scripts "+c.scripts+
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
  " · frame p50 "+c.frames.p50+
  " p95 "+c.frames.p95+" p99 "+c.frames.p99+
  " max "+c.frames.max+"ms"+
  " · update "+c.updateMs+" render "+c.renderMs+"ms";
 slot.textContent=text;
 var body=el("sheetBody"),title=el("sheetTitle");
 if(body&&title&&/settings/i.test(title.textContent)){
  var row=el("df121perfSheet");
  if(!row){
   row=document.createElement("div");
   row.id="df121perfSheet";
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
 merged.name="df121m_"+(owner?owner.key:"cell");
 merged.metadata={df121merged:true,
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
  if(m.metadata&&m.metadata.df121merged)return;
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
  await yieldNow();
  await mergeStatic(progress);
  progress(85);
  flipCulling();
  enforceLights();
  collectParkables(true);
  parkTick(true);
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
   if(tickCount%2===0)parkTick(false);
   mergeNewStructures();
   /* Active budget: tighten the ring before frames die,
      relax it when there is headroom. */
   if(tickCount%8===0&&S.census){
    if(S.census.active>450&&S.parkRadius>36)
     S.parkRadius-=4;
    else if(S.census.active<300&&S.parkRadius<44)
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
window.DF121={
 build:"R121",
 get optimized(){return S.optimized;},
 get optimizing(){return S.optimizing;},
 state:function(){
  var c=census();
  return{build:"R121",optimized:S.optimized,
   optimizing:S.optimizing,stoodDown:S.stoodDown,
   optimizeMs:Math.round(S.optimizeMs),
   autosaves:S.autosaves,imports:S.imports,
   continueReady:S.continueReady,
   census:c,frames:frameStats(),
   errors:S.errors.slice()};
 },
 census:census,resetFrames:resetFrames,
 autosave:autosave,standDown:standDown,
 optimize:optimize,parkTick:function(){parkTick(true);},
 baseCode:baseCode,readRecord:readRecord
};
})();
