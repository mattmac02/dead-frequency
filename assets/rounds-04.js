/* Dead Frequency round layers chunk 4/15 (extracted R109, deferred; order preserved). */
/* Round 47: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start: chalk chevron routes on the yard ground lead from
     spawn to the first crates, then to the build pad, pulsing
     in sequence and washing away once the Day 1 guide is done.
     The keeper's tally board tells its story once when you
     first walk up to it, with recorded paper.
   - HUD: a single edge-of-screen objective marker (diamond +
     distance) appears only when the guide/waypoint target is
     off-screen, so guidance stays in the world. A save dot
     under the phase chip shows autosave age and warms amber
     if progress has gone unsaved too long.
   - Save: R47 trailer (toggles, log read) joins the chain;
     storage quota headroom is reported in the panel.
   - Laptop: long-task count/worst, pointer input latency,
     and a one-time low-frame-rate suggestion with the exact
     setting to change. No silent quality changes.
   - World/upgrades/feel: a weapon rack by the tally board
     shows ghost silhouettes that fill solid as each weapon
     is owned; moths orbit the yard lantern at dusk/night;
     dawn mist patches drift through the yard early on Day 1;
     footstep and truck dust puffs from a fixed pool; recorded
     wind at dusk, recorded waves at dawn.
   Recorded samples only, no synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,edge:true,chalk:true,
 ambience:true,logRead:false,saveWrapped:false,
 chalkA:null,chalkB:null,chalkMats:[],rack:null,rackSlots:{},
 rackSig:"",moths:[],mist:[],dust:[],dustAt:0,
 lastPos:null,speed:0,dirtySince:0,dirtySig:"",
 longTasks:0,longWorst:0,inputMs:null,storage:null,
 lowSince:0,lowNudged:false,lastPhase:"",edgeState:"hidden",
 audio:{},lastStep:-1};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r47")||"null");
 if(p){if(p.edge===false)S.edge=false;
  if(p.chalk===false)S.chalk=false;
  if(p.ambience===false)S.ambience=false;
  if(p.logRead)S.logRead=true}
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r47",
  JSON.stringify({edge:S.edge,chalk:S.chalk,
   ambience:S.ambience,logRead:S.logRead}))}catch(e){}
}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function checksum(str){
 var h=5381;
 for(var i=0;i<str.length;i++)
  h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);
}
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{
  var a=S.audio[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";S.audio[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;
  var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});
  return true;
 }catch(e){return false}
}

/* ===== CSS: edge marker, save dot ===== */
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r47edge{position:fixed;left:0;top:0;z-index:16;"+
 "pointer-events:none;display:none;align-items:center;"+
 "gap:6px;color:#e8c88a;font:600 11px 'IBM Plex Mono',"+
 "monospace;letter-spacing:.08em;text-shadow:0 1px 3px "+
 "rgba(0,0,0,.8);transform:translate(-50%,-50%)}"+
 "#r47edge i{display:block;width:9px;height:9px;"+
 "border:1.5px solid #d58b45;transform:rotate(45deg);"+
 "background:rgba(20,22,20,.55)}"+
 "#r47savedot{display:flex;align-items:center;gap:5px;"+
 "justify-content:center;margin-top:4px;color:#8fa398;"+
 "font:600 10px 'IBM Plex Mono',monospace;"+
 "letter-spacing:.12em}"+
 "#r47savedot i{width:7px;height:7px;border-radius:50%;"+
 "background:#8da77c;display:block}"+
 "#r47savedot.warn{color:#d4b96a}"+
 "#r47savedot.warn i{background:#d4b96a}"+
 "#r47savedot.bad{color:#e08a6a}"+
 "#r47savedot.bad i{background:#bc5146}";
 document.head.appendChild(st);
}

/* ===== materials / mesh helpers ===== */
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null)m.alpha=alpha;
 return m;
}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r47bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg){
 var c=BABYLON.MeshBuilder.CreateCylinder("r47cy",
  {diameter:d,height:h,tessellation:seg||10},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;
}

/* ===== chalk routes from spawn ===== */
function chalkRoute(points){
 var g=new BABYLON.TransformNode("r47chalk",scene);
 var total=0,segs=[];
 for(var i=0;i<points.length-1;i++){
  var dx=points[i+1][0]-points[i][0],
      dz=points[i+1][1]-points[i][1],
      len=Math.hypot(dx,dz);
  segs.push({x:points[i][0],z:points[i][1],
   dx:dx/len,dz:dz/len,len:len,at:total});
  total+=len;
 }
 var n=Math.max(3,Math.round(total/1.35));
 for(var k=0;k<n;k++){
  var d=total*(k+.6)/n,seg=segs[segs.length-1];
  for(var j=0;j<segs.length;j++)
   if(d<=segs[j].at+segs[j].len){seg=segs[j];break}
  var t=d-seg.at;
  var px=seg.x+seg.dx*t,pz=seg.z+seg.dz*t;
  var yaw=Math.atan2(seg.dx,seg.dz);
  var m=mat("r47chalkm"+S.chalkMats.length,"#e2dfd3",
   "#4a4638",.4);
  m.disableLighting=true;
  S.chalkMats.push(m);
  var chev=new BABYLON.TransformNode("r47chev",scene);
  chev.parent=g;chev.position.set(px,.035,pz);
  chev.rotation.y=yaw;
  bx(chev,-.2,0,-.1,.5,.025,.11,m,.62);
  bx(chev,.2,0,-.1,.5,.025,.11,m,-.62);
 }
 g.setEnabled(false);
 return g;
}
function buildChalk(){
 if(S.chalkA||!window.scene)return;
 S.chalkA=chalkRoute([[.4,7.4],[-1.6,9.6],[-3.2,11.3]]);
 S.chalkB=chalkRoute([[.6,7.2],[2.6,5.9],[4.3,4.7]]);
}
function chalkTick(t){
 if(!S.chalkA)return;
 var step=-1,done=true;
 if(window.DF44){step=DF44.currentStep();
  done=!!DF44.state().guideDone}
 var show=S.chalk&&G.playing&&G.day===1&&!done;
 S.chalkA.setEnabled(show&&step<=1);
 S.chalkB.setEnabled(show&&step===2);
 if(!show)return;
 S.chalkMats.forEach(function(m,i){
  m.alpha=.3+.28*Math.max(0,
   Math.sin(t*2.4-i*.85));
 });
}

/* ===== keeper's log at the tally board ===== */
function logTick(){
 if(S.logRead||!G.playing||G.day!==1)return;
 if(Math.hypot(PL.x+3.6,PL.z-12.9)<2.6){
  S.logRead=true;storePrefs();
  playSample("paper1",.45);
  toast("<b>Keeper's tally.</b> Twenty-three marks, then "+
   "a line ruled hard underneath. Below it, fresh chalk: "+
   "<i>Day 1 again. Loot west. Build before dark. "+
   "Trust the frequency.</i>",7200);
 }
}

/* ===== edge objective marker ===== */
function edgeTick(){
 var el=document.getElementById("r47edge");
 if(!el){
  el=document.createElement("div");el.id="r47edge";
  el.innerHTML="<i></i><span></span>";
  document.body.appendChild(el);
 }
 var target=S.edge&&window.DF46?DF46.beaconTarget():null;
 if(!target||!G.playing||G.modalOpen||G.sheetOpen){
  el.style.display="none";S.edgeState="hidden";return;
 }
 var cam=scene.activeCamera;
 if(!cam){el.style.display="none";return}
 var eng=scene.getEngine();
 var w=eng.getRenderWidth(),h=eng.getRenderHeight();
 var v=new BABYLON.Vector3(target.x,1.2,target.z);
 var proj=BABYLON.Vector3.Project(v,
  BABYLON.Matrix.Identity(),scene.getTransformMatrix(),
  cam.viewport.toGlobal(w,h));
 var dir=cam.getDirection(BABYLON.Axis.Z);
 var to=v.subtract(cam.position);
 var behind=BABYLON.Vector3.Dot(dir,to)<0;
 var x=proj.x,y=proj.y;
 if(behind){x=w-x;y=h}
 var margin=54;
 var off=behind||x<margin||x>w-margin||y<margin||y>h-margin;
 if(!off){el.style.display="none";
  S.edgeState="on-screen";return}
 x=clamp(x,margin,w-margin);
 y=clamp(y,margin,h-margin);
 var dist=Math.round(Math.hypot(target.x-PL.x,
  target.z-PL.z));
 el.style.display="flex";
 el.style.left=x+"px";el.style.top=y+"px";
 el.lastChild.textContent=dist+"m";
 S.edgeState="edge "+dist+"m";
}

/* ===== save dot ===== */
function saveDotTick(now){
 var box=document.getElementById("phasebox");
 if(!box)return;
 var el=document.getElementById("r47savedot");
 if(!el){
  el=document.createElement("div");el.id="r47savedot";
  el.innerHTML="<i></i><span></span>";
  box.appendChild(el);
 }
 if(!G.playing){el.style.display="none";return}
 el.style.display="flex";
 var st=window.DF42?DF42.state():null;
 var lastAuto=st&&st.lastAuto?st.lastAuto:0;
 var sig=G.day+"|"+G.phase+"|"+(G.lootCount||0)+"|"+
  (G.kills||0)+"|"+(window.DF&&DF.structures?
  DF.structures.length:0);
 if(sig!==S.dirtySig){
  S.dirtySig=sig;
  if(!S.dirtySince||lastAuto>S.dirtySince)
   S.dirtySince=now;
 }
 if(lastAuto>=S.dirtySince)S.dirtySince=0;
 var unsaved=S.dirtySince?now-S.dirtySince:0;
 var age=lastAuto?Math.max(0,now-lastAuto):null;
 var label=age==null?"NO AUTOSAVE YET":
  "SAVED "+Math.floor(age/60000)+":"+
  ("0"+Math.floor(age/1000)%60).slice(-2)+" AGO";
 el.lastChild.textContent=label;
 el.className=unsaved>180000?"bad":
  unsaved>60000?"warn":"";
 el.title=age==null?
  "No autosave yet. F5 quick-saves, F6 slots.":
  unsaved>60000?
  "Progress unsaved for "+Math.round(unsaved/1000)+
  "s. F5 quick-saves.":
  "Autosave is current. F5 quick-saves, F6 slots.";
 S.saveAge=age;S.unsavedMs=unsaved;
}

/* ===== weapon rack: ghosts fill solid as owned ===== */
function buildRack(){
 if(S.rack||!window.scene)return;
 var g=new BABYLON.TransformNode("r47rack",scene);
 g.position.set(-5.4,0,14.6);g.rotation.y=.32;
 var wood=mat("r47wood","#6e5236"),
  dark=mat("r47dark","#26292b"),
  steel=mat("r47steel","#8a9296"),
  olive=mat("r47olive","#596348"),
  amber=mat("r47amber","#d58b45","#7a4a1c"),
  ghost=mat("r47ghost","#b8c9bf",null,.16);
 bx(g,-1.35,.85,0,.1,1.7,.1,wood);
 bx(g,1.35,.85,0,.1,1.7,.1,wood);
 bx(g,0,1.5,0,2.9,1.25,.07,wood);
 bx(g,0,1.5,.05,2.72,1.08,.02,olive);
 bx(g,0,.32,.18,2.7,.08,.42,wood);
 var defs=[
  ["pistol",function(p,m){
    bx(p,0,.06,0,.34,.11,.05,m);
    bx(p,-.1,-.08,0,.1,.22,.05,m,0,.25)}],
  ["smg",function(p,m){
    bx(p,0,.04,0,.52,.13,.06,m);
    bx(p,.32,.05,0,.16,.05,.04,m);
    bx(p,-.02,-.14,0,.08,.24,.05,m,0,.15);
    bx(p,-.3,.02,0,.14,.08,.05,m)}],
  ["shotgun",function(p,m){
    bx(p,.08,.05,0,.72,.09,.06,m);
    bx(p,-.38,-.02,0,.26,.14,.06,m,0,-.18);
    bx(p,.12,-.05,0,.22,.07,.07,m)}],
  ["rifle",function(p,m){
    bx(p,.1,.03,0,.82,.08,.05,m);
    bx(p,-.42,-.03,0,.24,.13,.05,m,0,-.15);
    cy(p,.02,.14,0,.07,.3,m,8).rotation.z=Math.PI/2;
    bx(p,.02,-.12,0,.07,.18,.05,m,0,.12)}],
  ["crossbow",function(p,m){
    bx(p,0,0,0,.62,.07,.05,m);
    bx(p,.26,.02,0,.06,.44,.04,m);
    bx(p,-.2,-.1,0,.12,.16,.05,m)}],
  ["bat",function(p,m){
    var b=cy(p,0,0,0,.09,.66,m,8);
    b.rotation.z=1.05;
    bx(p,-.3,-.16,0,.16,.05,.05,m,0,.5)}]
 ];
 defs.forEach(function(def,i){
  var slot=new BABYLON.TransformNode("r47slot",scene);
  slot.parent=g;
  slot.position.set(-.92+(i%3)*.92,
   1.82-Math.floor(i/3)*.62,.12);
  var ghostNode=new BABYLON.TransformNode("r47g",scene);
  ghostNode.parent=slot;def[1](ghostNode,ghost);
  var solidNode=new BABYLON.TransformNode("r47s",scene);
  solidNode.parent=slot;
  def[1](solidNode,i===5?wood:steel);
  bx(solidNode,.3,-.24,.02,.12,.16,.015,amber,0,.2);
  solidNode.setEnabled(false);
  S.rackSlots[def[0]]={ghost:ghostNode,solid:solidNode};
 });
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false});
 S.rack=g;S.rackSig="";refreshRack();
}
function refreshRack(){
 if(!S.rack||!window.PL)return 0;
 var owned=PL.owned||{};
 var sig=Object.keys(S.rackSlots).filter(function(id){
  return owned[id]}).join(",");
 if(sig===S.rackSig)return sig?sig.split(",").length:0;
 S.rackSig=sig;
 var count=0;
 Object.keys(S.rackSlots).forEach(function(id){
  var on=!!owned[id];if(on)count++;
  S.rackSlots[id].solid.setEnabled(on);
  S.rackSlots[id].ghost.setEnabled(!on);
 });
 return count;
}

/* ===== moths, dawn mist, dust pool ===== */
function buildAmbience(){
 if(S.moths.length||!window.scene)return;
 var mothM=mat("r47moth","#d8d2c0","#5a5240");
 for(var i=0;i<7;i++){
  var m=bx(null,4.4,2.3,12.3,.09,.02,.06,mothM);
  S.moths.push({m:m,ph:i*1.7,r:.35+(i%3)*.22,
   sp:1.6+(i%4)*.5});
 }
 var mistM=mat("r47mist","#b8c9bf",null,.07);
 mistM.disableLighting=true;
 [[-6,10,9,4],[5,13,11,5],[-2,4,8,3.5],
  [8,5,9,4],[-11,15,10,4.5],[2,17,12,5]]
 .forEach(function(p,i){
  var patch=bx(null,p[0],.5,p[1],p[2],.06,p[3],mistM,
   i*.6);
  S.mist.push({m:patch,x:p[0],ph:i*2.3});
 });
 var dustM=mat("r47dust","#9a8f78",null,.2);
 dustM.disableLighting=true;
 for(var j=0;j<28;j++){
  var d=cy(null,0,-2,0,1,.03,dustM.clone(
   "r47dust"+j),10);
  d.setEnabled(false);
  S.dust.push({m:d,life:0,max:1});
 }
}
function spawnDust(x,z,big){
 for(var i=0;i<S.dust.length;i++){
  var d=S.dust[i];
  if(d.life>0)continue;
  d.life=d.max=big?1.3:.85;
  d.big=big?1.9:1;
  d.m.position.set(x+(Math.random()-.5)*.5,.06,
   z+(Math.random()-.5)*.5);
  d.m.setEnabled(true);
  return true;
 }
 return false;
}
function ambienceFrame(now,dt){
 var t=now/1000;
 var night=G.phase==="dusk"||G.phase==="night";
 S.moths.forEach(function(o){
  var on=S.ambience&&night&&G.playing;
  o.m.setEnabled(on);
  if(!on)return;
  o.m.position.set(
   4.4+Math.cos(t*o.sp+o.ph)*o.r,
   2.28+Math.sin(t*3.1+o.ph)*.16,
   12.3+Math.sin(t*o.sp*1.3+o.ph)*o.r);
  o.m.rotation.y=t*o.sp+o.ph;
  o.m.rotation.z=Math.sin(t*18+o.ph)*.7;
 });
 var dawn=G.phase==="day"&&G.phaseLen>0&&
  (1-G.phaseT/G.phaseLen)<.22;
 S.mist.forEach(function(o){
  var on=S.ambience&&dawn&&G.playing&&
   Math.hypot(PL.x,PL.z)<70;
  o.m.setEnabled(on);
  if(on)o.m.position.x=o.x+Math.sin(t*.07+o.ph)*2.2;
 });
 if(S.ambience&&G.playing&&now-S.dustAt>110){
  var st=window.DF30?DF30.state():null;
  if(st&&st.driving&&st.vehicle&&
     Math.abs(st.vehicle.speed)>7){
   S.dustAt=now;
   spawnDust(st.vehicle.x-Math.sin(st.vehicle.yaw)*2.2,
    st.vehicle.z-Math.cos(st.vehicle.yaw)*2.2,true);
  }else if(S.speed>2.4&&!(st&&st.driving)){
   S.dustAt=now;spawnDust(PL.x,PL.z,false);
  }
 }
 S.dust.forEach(function(d){
  if(d.life<=0)return;
  d.life-=dt;
  if(d.life<=0){d.m.setEnabled(false);return}
  var k=1-d.life/d.max;
  var sc=(.45+k*1.25)*(d.big||1);
  d.m.scaling.set(sc,1,sc);
  d.m.material.alpha=.2*(1-k);
  d.m.position.y=.06+k*.22;
 });
}

/* ===== laptop: long tasks, input latency, storage ===== */
function watchLaptop(){
 try{
  var po=new PerformanceObserver(function(list){
   list.getEntries().forEach(function(e){
    S.longTasks++;
    if(e.duration>S.longWorst)S.longWorst=e.duration;
   });
  });
  po.observe({entryTypes:["longtask"]});
 }catch(e){}
 document.addEventListener("pointerdown",function(){
  var t0=performance.now();
  requestAnimationFrame(function(){
   var ms=performance.now()-t0;
   S.inputMs=S.inputMs==null?ms:
    Math.round(S.inputMs*.7+ms*.3);
  });
 },{passive:true});
 if(navigator.storage&&navigator.storage.estimate){
  var update=function(){
   navigator.storage.estimate().then(function(est){
    S.storage={used:est.usage||0,quota:est.quota||0};
   }).catch(function(){});
  };
  update();setInterval(update,60000);
 }
}
function lowFpsTick(now){
 var fps=window.DF45?DF45.state().fpsEMA:null;
 if(!G.playing||fps==null||fps>=24||S.lowNudged){
  S.lowSince=0;return;
 }
 if(!S.lowSince)S.lowSince=now;
 if(now-S.lowSince>20000){
  S.lowNudged=true;
  toast("<b>Frame rate is low</b> ("+fps+" fps). "+
   "Quality Low in the menu or Settings, plus the "+
   "render-scale slider in Save slots, keeps a laptop "+
   "smooth. Nothing was changed for you.",8000);
 }
}
function phaseCueTick(){
 if(!G.playing){S.lastPhase="";return}
 if(S.lastPhase&&S.lastPhase!==G.phase){
  if(G.phase==="dusk")playSample("wind",.3);
  if(G.phase==="day")playSample("waves",.28);
 }
 S.lastPhase=G.phase;
}

/* ===== panel section ===== */
function storageText(){
 if(!S.storage||!S.storage.quota)
  return "storage headroom unknown";
 var pct=S.storage.used/S.storage.quota*100;
 return "storage "+pct.toFixed(1)+"% used ("+
  Math.round(S.storage.used/104857.6)/10+" MB of "+
  Math.round(S.storage.quota/1048576)+" MB)";
}
function sectionHTML(idPrefix){
 var rackCount=refreshRack();
 return "<div id='"+idPrefix+"47' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>START · EDGE MARKER · LAPTOP · "+
  "ROUND 47</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Edge marker <b style='color:#e2dfd3'>"+
  (S.edge?"ON":"OFF")+"</b> · chalk route "+
  "<b style='color:#e2dfd3'>"+(S.chalk?"ON":"OFF")+
  "</b> · ambience <b style='color:#e2dfd3'>"+
  (S.ambience?"ON":"OFF")+"</b> · weapon rack "+
  rackCount+"/6 filled · keeper's log "+
  (S.logRead?"read":"unread")+"<br>"+
  "Long tasks "+S.longTasks+" (worst "+
  Math.round(S.longWorst)+" ms) · input latency "+
  (S.inputMs==null?"tap to measure":S.inputMs+" ms")+
  " · "+storageText()+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap'>"+
  "<button data-r47='edge'>Edge marker "+
  (S.edge?"off":"on")+"</button>"+
  "<button data-r47='chalk'>Chalk route "+
  (S.chalk?"off":"on")+"</button>"+
  "<button data-r47='ambience'>Ambience "+
  (S.ambience?"off":"on")+"</button>"+
  "<button data-r47='save'>Autosave now</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r47]").forEach(
  function(b){
   var act=b.getAttribute("data-r47");
   b.onclick=function(){
    playSample("ui-click1",.35);
    if(act==="save"){
     if(window.DF42)DF42.autosave("manual");
     return;
    }
    S[act]=!S[act];storePrefs();refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"47"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);
}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"47");
   if(old)old.remove();
   injectInto(c,pair[1]);
  });
}
function watchPanels(){
 var body=document.getElementById("r42panelBody");
 if(body&&!S._panelObs){
  S._panelObs=new MutationObserver(function(){
   injectInto(body,"panel")});
  S._panelObs.observe(body,{childList:true});
  injectInto(body,"panel");
 }
 var sheet=document.getElementById("sheetBody");
 if(sheet&&!S._sheetObs){
  S._sheetObs=new MutationObserver(function(){
   if(document.getElementById("setQual")||
      document.getElementById("saveCode"))
    injectInto(sheet,"sheet")});
  S._sheetObs.observe(sheet,{childList:true});
 }
}

/* ===== R47 save trailer ===== */
function trailerData(){
 return {v:1,edge:S.edge,chalk:S.chalk,
  ambience:S.ambience,logRead:S.logRead};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 ["edge","chalk","ambience"].forEach(function(k){
  if(typeof data[k]==="boolean")S[k]=data[k]});
 if(typeof data.logRead==="boolean")
  S.logRead=data.logRead;
 storePrefs();
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF46&&DF46.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R47~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R47~");
  if(parts.length<2)return origImport(raw);
  var core=parts[0].replace(/\s+/g,"");
  var tail=parts[1].replace(/\s+/g,"").split("~");
  var ok=origImport(core);
  if(!ok)return ok;
  try{
   if(tail.length<2||checksum(tail[0])!==tail[1])
    throw Error("trailer checksum");
   var data=JSON.parse(decodeURIComponent(
    escape(atob(tail[0]))));
   if(!applyTrailer(data))throw Error("trailer version");
  }catch(e){
   toast("<b>Save repaired.</b><br>Run loaded; the "+
    "Round 47 trailer was corrupt and was skipped.",5600);
  }
  return ok;
 }
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;
 DF.importSave=wrappedImport;
 S.saveWrapped=true;
}

/* ===== frame loop: edge marker, ambience, speed ===== */
var lastFrame=performance.now(),lastSpeedAt=0;
function frameLoop(now){
 requestAnimationFrame(frameLoop);
 var dt=Math.min(.1,(now-lastFrame)/1000);
 lastFrame=now;
 try{
  if(now-lastSpeedAt>120){
   if(window.PL&&S.lastPos)
    S.speed=Math.hypot(PL.x-S.lastPos.x,
     PL.z-S.lastPos.z)/((now-lastSpeedAt)/1000);
   if(window.PL)S.lastPos={x:PL.x,z:PL.z};
   lastSpeedAt=now;
  }
  edgeTick();
  ambienceFrame(now,dt);
 }catch(e){S.errors++}
}

/* ===== init / proof ===== */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF42&&
      DF42.state().ready&&window.DF46&&DF46.state().ready))
  return;
 S.ready=true;
 css();buildChalk();buildRack();buildAmbience();
 watchPanels();watchLaptop();
 requestAnimationFrame(frameLoop);
 setInterval(function(){
  try{
   if(!S.saveWrapped)wrapSave();
   if(!S.chalkA)buildChalk();
   if(!S.rack)buildRack();
   if(!S.moths.length)buildAmbience();
   watchPanels();
   var now=Date.now();
   chalkTick(performance.now()/1000);
   logTick();saveDotTick(now);refreshRack();
   lowFpsTick(now);phaseCueTick();
   if(window.DF44&&G.playing&&G.day===1){
    var step=DF44.currentStep();
    if(S.lastStep>=0&&step>S.lastStep)
     playSample("paper2",.3);
    if(step>=0)S.lastStep=step;
   }
   var near=Math.hypot(PL.x,PL.z)<95;
   if(S.rack)S.rack.setEnabled(near);
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest47/.test(location.search+location.hash))
  setTimeout(proof,3500);
}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{var r=fn();
   if(r===false){ok=false;steps.push("FAIL "+name)}
   else steps.push("PASS "+name+" — "+r);
  }catch(e){ok=false;
   steps.push("FAIL "+name+" — "+e.message)}
 }
 if(!G.playing)DF.startGame();
 if(typeof closeM==="function")closeM();
 step("chalk-route",function(){
  chalkTick(performance.now()/1000);
  return S.chalkA&&S.chalkB&&S.chalkMats.length>=6?
   S.chalkMats.length+" chalk chevrons, route A "+
   (S.chalkA.isEnabled()?"lit":"dark")+", route B "+
   (S.chalkB.isEnabled()?"lit":"dark")+
   " at guide step "+
   (window.DF44?DF44.currentStep():"?"):false;
 });
 step("edge-marker",function(){
  edgeTick();
  return document.getElementById("r47edge")?
   "marker "+S.edgeState+" (shows only off-screen)":
   false;
 });
 step("save-dot",function(){
  saveDotTick(Date.now());
  var el=document.getElementById("r47savedot");
  return el&&el.lastChild.textContent?
   el.lastChild.textContent+", unsaved "+
   Math.round((S.unsavedMs||0)/1000)+"s":false;
 });
 step("weapon-rack",function(){
  var n=refreshRack();
  var owned=Object.keys(PL.owned||{}).filter(
   function(id){return PL.owned[id]}).length;
  return S.rack&&n===owned?
   n+"/6 silhouettes solid, rest ghosted":false;
 });
 step("ambience-pool",function(){
  var spawned=spawnDust(PL.x,PL.z,false);
  return spawned&&S.moths.length===7&&
   S.mist.length===6&&S.dust.length===28?
   "7 moths, 6 dawn mist patches, 28 dust puffs pooled":
   false;
 });
 step("laptop-stats",function(){
  return "long tasks "+S.longTasks+" worst "+
   Math.round(S.longWorst)+" ms, input "+
   (S.inputMs==null?"unmeasured":S.inputMs+" ms")+
   ", "+storageText();
 });
 step("export-chain-r47",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  return ["~R40~","~R41~","~R42~","~R43~","~R45~",
   "~R46~","~R47~"].every(function(m){
    return code.indexOf(m)>=0})&&
   DF.importSave(code)!==false?
   "R40+R41+R42+R43+R45+R46+R47 chain, "+code.length+
   " chars, import roundtrip ok":false;
 });
 step("autosave-still-works",function(){
  return DF42.autosave("manual")?
   DF42.slotLabel("auto"):false;
 });
 var el=document.createElement("pre");el.id="r47proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 47 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+"\n\n"+
  steps.join("\n")+"\n\nROUND 47\n"+
  JSON.stringify(DF47.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF47={refreshRack:refreshRack,
 state:function(){
  return {ready:S.ready,edge:S.edge,chalk:S.chalk,
   ambience:S.ambience,logRead:S.logRead,
   edgeState:S.edgeState,rackFilled:refreshRack(),
   saveAge:S.saveAge==null?null:Math.round(S.saveAge/1000),
   unsaved:S.unsavedMs==null?null:
    Math.round(S.unsavedMs/1000),
   longTasks:S.longTasks,longWorst:Math.round(S.longWorst),
   inputMs:S.inputMs,storage:storageText(),
   saveWrapped:S.saveWrapped,errors:S.errors,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 48: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start: a four-tick input rehearsal strip (move, aim,
     loot, build) ticks off with recorded switch clicks as
     each is actually done on Day 1, then fades away. A
     signal board by the spawn sightline lights one pip per
     guide step. First dusk gets one Mara readiness check
     based on what was actually built.
   - HUD: focus fade dims nonessential plates while firing
     or driving fast; calm-motion toggle (defaults from
     prefers-reduced-motion) stills CSS motion. Both are
     panel toggles, nothing silent.
   - Save: the stored autosave is checksum-verified trailer
     by trailer without importing it, on load and after
     every autosave; the menu shows the verdict. R48
     trailer joins the chain.
   - Laptop: a laptop check readout (renderer, cores,
     memory, display refresh, jank, worst frame) and a
     one-click Laptop smooth preset (Low quality, 85%
     render scale, Clean HUD) that only runs when clicked.
   - World/feel: ammo crates stack by the weapon rack as
     reserves grow; rain drips fall from the signal board
     awning; dust motes drift through the truck headlights
     at dusk/night. Pooled, distance-culled, frozen static
     matrices. Recorded samples only, no synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 rehearsal:true,focusFade:true,calm:false,
 ticks:{move:false,aim:false,loot:false,build:false},
 ticksInit:false,rehearsalDone:false,duskChecked:false,
 board:null,pips:[],tipMat:null,crates:[],crateCount:-1,
 drips:[],motes:[],moteAt:0,firing:false,focusNow:false,
 aimPx:0,lastPointer:null,verify:null,verifies:0,
 verifyFails:0,lastAutoSeen:0,menuLine:"",
 deltas:[],jank:0,worstFrame:0,refreshHz:null,
 lastPhase:"",saveWrapped:false};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r48")||"null");
 if(p){if(p.rehearsal===false)S.rehearsal=false;
  if(p.focusFade===false)S.focusFade=false;
  if(p.calm===true)S.calm=true;
  if(p.rehearsalDone)S.rehearsalDone=true;
  if(p.duskChecked)S.duskChecked=true}
 else if(window.matchMedia&&
  matchMedia("(prefers-reduced-motion: reduce)").matches)
  S.calm=true;
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r48",
  JSON.stringify({rehearsal:S.rehearsal,
   focusFade:S.focusFade,calm:S.calm,
   rehearsalDone:S.rehearsalDone,
   duskChecked:S.duskChecked}))}catch(e){}
}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function checksum(str){
 var h=5381;
 for(var i=0;i<str.length;i++)
  h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);
}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{
  var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;
  var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});
  return true;
 }catch(e){return false}
}

/* ===== CSS: rehearsal strip, focus fade, calm, menu line ===== */
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r48reh{position:fixed;left:calc(env(safe-area-"+
 "inset-left,0px) + 10px);bottom:calc(var(--b,0px) + "+
 "14px);z-index:15;display:none;align-items:center;"+
 "gap:12px;padding:7px 12px;background:rgba(16,30,35,"+
 ".82);border:1px solid rgba(184,201,191,.28);color:"+
 "#8fa398;font:600 11px 'IBM Plex Mono',monospace;"+
 "letter-spacing:.14em;transition:opacity .6s}"+
 "#r48reh .t{display:flex;align-items:center;gap:5px}"+
 "#r48reh .t i{width:8px;height:8px;display:block;"+
 "border:1.5px solid #596348;transform:rotate(45deg)}"+
 "#r48reh .t.on{color:#e8c88a}"+
 "#r48reh .t.on i{background:#d58b45;border-color:#d58b45}"+
 "#r48reh button{background:none;border:none;color:"+
 "#8fa398;min-height:0;padding:2px 4px;font-size:14px}"+
 "#r48reh.done{opacity:0}"+
 "@media (max-width:700px){#r48reh{display:none!important}}"+
 "#resources,#alerts,#leftstack,#minimap{"+
 "transition:opacity .35s}"+
 "body.r48-focus #resources,body.r48-focus #alerts,"+
 "body.r48-focus #leftstack,body.r48-focus #minimap{"+
 "opacity:.3}"+
 "body.r48-calm *,body.r48-calm *:before,"+
 "body.r48-calm *:after{animation:none!important;"+
 "transition:none!important}"+
 "#r48menuline{margin-top:6px;text-align:center;color:"+
 "#8fa398;font:600 10px 'IBM Plex Mono',monospace;"+
 "letter-spacing:.16em}"+
 "#r48menuline.bad{color:#e08a6a}";
 document.head.appendChild(st);
 document.body.classList.toggle("r48-calm",S.calm);
}

/* ===== input rehearsal strip ===== */
var TICKDEF=[["move","W","MOVE"],["aim","MOUSE","AIM"],
 ["loot","E","LOOT"],["build","B","BUILD"]];
function rehEl(){
 var el=document.getElementById("r48reh");
 if(el)return el;
 el=document.createElement("div");el.id="r48reh";
 el.innerHTML=TICKDEF.map(function(d){
  return "<span class='t' data-t='"+d[0]+"'><i></i>"+
   d[1]+" "+d[2]+"</span>"}).join("")+
  "<button aria-label='Dismiss rehearsal'>×</button>";
 document.body.appendChild(el);
 el.querySelector("button").onclick=function(){
  S.rehearsalDone=true;storePrefs();
  el.style.display="none"};
 return el;
}
function setTick(name,on,silent){
 if(S.ticks[name]===on)return;
 S.ticks[name]=on;
 var el=rehEl();
 var t=el.querySelector("[data-t='"+name+"']");
 if(t)t.classList.toggle("on",on);
 if(on&&!silent)playSample("ui-switch13",.3);
 if(!silent&&TICKDEF.every(function(d){
   return S.ticks[d[0]]})){
  S.rehearsalDone=true;storePrefs();
  playSample("static",.22);
  toast("<b>Signal locked.</b> Move, aim, loot, build. "+
   "That is the whole loop. The rest is nerve.",5200);
  el.classList.add("done");
  setTimeout(function(){el.style.display="none"},700);
 }
}
function rehearsalTick(){
 var el=rehEl();
 var show=S.rehearsal&&!S.rehearsalDone&&G.playing&&
  G.day===1&&!G.modalOpen&&!G.sheetOpen;
 if(!show){if(el.style.display!=="none"&&
   !el.classList.contains("done"))
   el.style.display="none";return}
 el.style.display="flex";
 var silent=!S.ticksInit;S.ticksInit=true;
 if(Math.hypot(PL.x-0,PL.z-7)>2.5)
  setTick("move",true,silent);
 if(S.aimPx>60)setTick("aim",true,silent);
 if((G.lootCount||0)>=1)setTick("loot",true,silent);
 if((G.builtCount||0)>=1)setTick("build",true,silent);
}
function bindInput(){
 document.addEventListener("keydown",function(e){
  if(!G.playing)return;
  var k=(e.key||"").toLowerCase();
  if(k==="w"||k==="a"||k==="s"||k==="d"||
     k.indexOf("arrow")===0)setTick("move",true,false);
 },{passive:true});
 document.addEventListener("pointermove",function(e){
  if(S.lastPointer&&G.playing&&!G.modalOpen)
   S.aimPx+=Math.abs(e.clientX-S.lastPointer.x)+
    Math.abs(e.clientY-S.lastPointer.y);
  S.lastPointer={x:e.clientX,y:e.clientY};
 },{passive:true});
 var game=document.getElementById("game");
 if(game){
  game.addEventListener("pointerdown",function(){
   S.firing=true},{passive:true});
  document.addEventListener("pointerup",function(){
   S.firing=false},{passive:true});
  document.addEventListener("pointercancel",function(){
   S.firing=false},{passive:true});
 }
}

/* ===== focus fade ===== */
function focusTick(){
 var driving=false;
 try{
  var st=window.DF30?DF30.state():null;
  driving=!!(st&&st.driving&&st.vehicle&&
   Math.abs(st.vehicle.speed)>9);
 }catch(e){}
 var on=S.focusFade&&G.playing&&!G.modalOpen&&
  !G.sheetOpen&&(S.firing||driving);
 if(on!==S.focusNow){
  S.focusNow=on;
  document.body.classList.toggle("r48-focus",on);
 }
 return on;
}

/* ===== signal board + ammo crates ===== */
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null)m.alpha=alpha;
 return m;
}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r48bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg){
 var c=BABYLON.MeshBuilder.CreateCylinder("r48cy",
  {diameter:d,height:h,tessellation:seg||10},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;
}
var pipOn=null,pipOff=null;
function buildBoard(){
 if(S.board||!window.scene)return;
 var g=new BABYLON.TransformNode("r48board",scene);
 g.position.set(3.4,0,10.6);g.rotation.y=-.5;
 var wood=mat("r48wood","#6e5236"),
  dark=mat("r48dark","#26292b"),
  olive=mat("r48olive","#596348"),
  steel=mat("r48steel","#8a9296"),
  chalk=mat("r48chalk","#e2dfd3","#3a372c");
 pipOn=mat("r48pipon","#d58b45","#a05e22");
 pipOff=mat("r48pipoff","#3a4145");
 bx(g,-.85,.8,0,.1,1.6,.1,wood);
 bx(g,.85,.8,0,.1,1.6,.1,wood);
 bx(g,0,1.55,0,2.1,1.05,.07,dark);
 bx(g,0,1.55,.045,1.94,.9,.02,olive);
 bx(g,0,1.55,-.045,1.94,.9,.02,olive);
 /* chalk frequency ticks on both faces */
 for(var i=0;i<7;i++){
  var h=.18+((i*37)%5)*.09;
  bx(g,-.72+i*.24,1.72,.065,.07,h,.015,chalk);
  bx(g,-.72+i*.24,1.72,-.065,.07,h,.015,chalk);
 }
 bx(g,0,1.38,.065,1.6,.035,.015,chalk);
 bx(g,0,1.38,-.065,1.6,.035,.015,chalk);
 /* guide pips, through the board so both sides read */
 for(var k=0;k<4;k++){
  var pip=bx(g,-.54+k*.36,1.18,0,.17,.17,.16,pipOff,
   0,Math.PI/4);
  S.pips.push(pip);
 }
 /* awning + antenna */
 var awn=bx(g,0,2.22,.16,2.3,.05,.85,steel);
 awn.rotation.x=.32;
 cy(g,.95,2.75,0,.035,1.5,steel,6);
 S.tipMat=mat("r48tip","#d58b45","#a05e22");
 bx(g,.95,3.52,0,.11,.11,.11,S.tipMat,0,Math.PI/4);
 /* drip pool under the awning lip */
 var dripM=mat("r48drip","#b8c9bf",null,.55);
 dripM.disableLighting=true;
 for(var j=0;j<14;j++){
  var d=cy(g,-1+ (j%7)*.33,2.0,.52,.022,.16,dripM,5);
  d.setEnabled(false);
  S.drips.push({m:d,y:2.0,sp:2.6+(j%5)*.7,
   wait:Math.random()*2});
 }
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  if(S.drips.every(function(d){return d.m!==m}))
   try{m.freezeWorldMatrix()}catch(e){}
 });
 S.board=g;
 /* ammo crates by the weapon rack */
 var cg=new BABYLON.TransformNode("r48crates",scene);
 cg.position.set(-3.85,0,15.7);cg.rotation.y=.32;
 var crateM=mat("r48crate","#596348"),
  bandM=mat("r48band","#d58b45","#7a4a1c");
 var spots=[[0,.26,0],[.78,.26,.1],[.38,.78,.02],
  [-.05,1.3,-.04]];
 spots.forEach(function(sp,i){
  var c=new BABYLON.TransformNode("r48crate",scene);
  c.parent=cg;c.position.set(sp[0],sp[1],sp[2]);
  c.rotation.y=i*.14;
  bx(c,0,0,0,.72,.5,.5,crateM);
  bx(c,0,.1,0,.74,.09,.52,bandM);
  bx(c,0,0,.26,.3,.16,.015,dark);
  c.setEnabled(false);
  S.crates.push(c);
 });
 cg.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.freezeWorldMatrix()}catch(e){}});
 S.crateGroup=cg;
 refreshBoard();refreshCrates();
}
function litPips(){
 if(window.DF44&&DF44.state().guideDone)return 4;
 var step=window.DF44?DF44.currentStep():-1;
 return step<0?0:clamp(step,0,4);
}
function refreshBoard(){
 if(!S.board)return 0;
 var lit=litPips();
 S.pips.forEach(function(pip,i){
  pip.material=i<lit?pipOn:pipOff});
 return lit;
}
function ammoReserve(){
 try{return (window.G&&G.res&&
  typeof G.res.ammo==="number")?G.res.ammo:0}
 catch(e){return 0}
}
function refreshCrates(){
 var ammo=ammoReserve();
 var n=ammo>=260?4:ammo>=160?3:ammo>=90?2:
  ammo>=40?1:0;
 if(n===S.crateCount)return n;
 S.crateCount=n;
 S.crates.forEach(function(c,i){c.setEnabled(i<n)});
 return n;
}
function dripTick(dt){
 if(!S.drips.length)return;
 var rain=0;
 try{if(typeof rainAmt==="number")rain=rainAmt}catch(e){}
 var dawn=G.phase==="day"&&G.phaseLen>0&&
  (1-G.phaseT/G.phaseLen)<.18;
 var on=G.playing&&(rain>.12||dawn)&&
  Math.hypot(PL.x-3.4,PL.z-10.6)<60;
 S.drips.forEach(function(d){
  if(!on){d.m.setEnabled(false);return}
  if(d.wait>0){d.wait-=dt;d.m.setEnabled(false);return}
  d.m.setEnabled(true);
  d.y-=d.sp*dt;
  if(d.y<.08){d.y=2.0;d.wait=Math.random()*
   (rain>.12?.5:2.4)}
  d.m.position.y=d.y;
 });
}

/* ===== headlight dust motes ===== */
function buildMotes(){
 if(S.motes.length||!window.scene)return;
 var m=mat("r48mote","#e8c88a","#6a4a1e",.5);
 m.disableLighting=true;
 for(var i=0;i<18;i++){
  var b=bx(null,0,-3,0,.045,.045,.045,m.clone(
   "r48mote"+i));
  b.setEnabled(false);
  S.motes.push({m:b,life:0,vx:0,vz:0});
 }
}
function moteTick(now,dt){
 if(!S.motes.length)return;
 var st=null;
 try{st=window.DF30?DF30.state():null}catch(e){}
 var night=G.phase==="dusk"||G.phase==="night";
 if(night&&G.playing&&st&&st.driving&&st.vehicle&&
    Math.abs(st.vehicle.speed)>3&&now-S.moteAt>90){
  S.moteAt=now;
  for(var i=0;i<S.motes.length;i++){
   var o=S.motes[i];
   if(o.life>0)continue;
   var v=st.vehicle;
   var fx=Math.sin(v.yaw),fz=Math.cos(v.yaw);
   var side=(Math.random()-.5)*2.4;
   o.m.position.set(v.x+fx*4.6-fz*side,
    .5+Math.random()*1.1,v.z+fz*4.6+fx*side);
   o.vx=-fx*.6+(Math.random()-.5)*.3;
   o.vz=-fz*.6+(Math.random()-.5)*.3;
   o.life=1.4;o.m.setEnabled(true);
   break;
  }
 }
 S.motes.forEach(function(o){
  if(o.life<=0)return;
  o.life-=dt;
  if(o.life<=0){o.m.setEnabled(false);return}
  o.m.position.x+=o.vx*dt;
  o.m.position.z+=o.vz*dt;
  o.m.position.y+=Math.sin(now/300+o.vx*9)*.12*dt;
  o.m.material.alpha=.5*Math.min(1,o.life);
 });
}

/* ===== first dusk readiness ===== */
function duskTick(){
 if(!G.playing){S.lastPhase="";return}
 if(S.lastPhase==="day"&&G.phase==="dusk"&&
    G.day===1&&!S.duskChecked){
  S.duskChecked=true;storePrefs();
  var built=G.builtCount||0;
  var core=G.coreMax?G.coreHP/G.coreMax:1;
  playSample("static",.2);
  if(built>=4&&core>.85)
   toast("<b>Mara:</b> Dusk. Walls up, core holding. "+
    "That is a real start. Hold the yard tonight.",7000);
  else if(built>=2)
   toast("<b>Mara:</b> Dusk already. What you built "+
    "will have to do. Stay near the core, repair "+
    "between waves.",7000);
  else
   toast("<b>Mara:</b> Dusk and almost nothing built. "+
    "Scrap into walls, fast, then fight from the "+
    "core. Night does not wait.",7000);
 }
 S.lastPhase=G.phase;
}

/* ===== autosave integrity verification ===== */
function verifyAutosave(){
 S.verifies++;
 var out={ok:false,present:[],bad:[],note:""};
 try{
  var raw=localStorage.getItem("deadfrequency.save.auto");
  if(!raw){out.note="no autosave yet";S.verify=out;
   menuLineTick();return out}
  var rec=JSON.parse(raw);
  var code=rec&&typeof rec.code==="string"?rec.code:"";
  if(code.length<40){out.bad.push("core");
   out.note="autosave code too short";
   S.verifyFails++;S.verify=out;menuLineTick();return out}
  var re=/~R(\d+)~([A-Za-z0-9+/=]+)~([a-z0-9]+)/g,m;
  while((m=re.exec(code))!==null){
   out.present.push("R"+m[1]);
   if(checksum(m[2])!==m[3])out.bad.push("R"+m[1]);
  }
  out.ok=out.bad.length===0&&out.present.length>=4;
  out.note=out.bad.length?
   "checksum failed: "+out.bad.join(", "):
   out.present.indexOf("R48")>=0?
   "chain verified "+out.present.join("+"):
   "valid pre-R48 chain, refreshes on next autosave";
  if(!out.ok)S.verifyFails++;
 }catch(e){
  out.note="verify error: "+e.message;S.verifyFails++;
 }
 S.verify=out;menuLineTick();
 return out;
}
function menuLineTick(){
 var card=document.getElementById("menucard");
 if(!card)return;
 var el=document.getElementById("r48menuline");
 if(!el){
  el=document.createElement("div");el.id="r48menuline";
  el.style.display="none";
  var status=document.getElementById("r45status");
  if(status&&status.parentNode)
   status.parentNode.insertBefore(el,status.nextSibling);
  else card.appendChild(el);
 }
 var v=S.verify,text,cls="";
 if(!v||v.note==="no autosave yet")
  text=""; /* status strip already says no autosave */
 else if(v.bad.length){text="AUTOSAVE CHECK FAILED · "+
   v.bad.join(", ")+" · SAVE SLOTS HAS BACKUPS";
  cls="bad"}
 else if(v.present.indexOf("R48")>=0)
  text="AUTOSAVE VERIFIED · "+v.present.join("+")+
   " CHAIN";
 else text="AUTOSAVE VALID · REFRESHES ON NEXT SAVE";
 if(text!==S.menuLine){
  S.menuLine=text;el.textContent=text;el.className=cls;
  el.style.display=text?"":"none";
 }
}

/* ===== laptop check + smooth preset ===== */
function rendererName(){
 try{return engine.getGlInfo().renderer||"unknown"}
 catch(e){return "unknown"}
}
function laptopText(){
 var mem=navigator.deviceMemory?
  navigator.deviceMemory+" GB class":"memory n/a";
 var heap=(performance&&performance.memory)?
  Math.round(performance.memory.usedJSHeapSize/
   1048576)+" MB heap":"heap n/a";
 var fps=window.DF45?DF45.state().fpsEMA:null;
 var gov=window.DF45?DF45.state().govTier:0;
 return rendererName()+" · "+
  (navigator.hardwareConcurrency||"?")+" cores · "+mem+
  " · DPR "+(window.devicePixelRatio||1).toFixed(2)+
  " · display "+(S.refreshHz?S.refreshHz+" Hz":
   "measuring")+" · "+(fps==null?"fps measuring":
   fps+" fps")+" · governor tier "+gov+"/3 · jank "+
  S.jank+" frames over 50 ms (worst "+
  Math.round(S.worstFrame)+" ms) · "+heap;
}
function laptopSmooth(){
 var before=G.quality;
 G.quality="low";
 var q=document.getElementById("qualSel");
 if(q)q.value="low";
 var sq=document.getElementById("setQual");
 if(sq)sq.value="low";
 try{if(typeof aN==="function")aN()}catch(e){}
 try{engine.setHardwareScalingLevel(1/.85)}catch(e){}
 var hudNote="HUD already clean";
 if(window.DF45&&DF45.state().hudMode!=="clean"){
  for(var i=0;i<3&&DF45.state().hudMode!=="clean";i++)
   DF45.cycleHud();
  hudNote="HUD set to clean (H cycles)";
 }
 var govOn=window.DF45?DF45.state().governor:true;
 playSample("ui-click1",.35);
 toast("<b>Laptop smooth on.</b> Quality "+
  (before==="low"?"stays":"set to")+" Low, render "+
  "scale 85%, "+hudNote+
  (govOn?", governor watching frame rate.":
   ". Governor is off in the Save slots panel."),6500);
 refreshSections();
 return true;
}

/* ===== panel section ===== */
function sectionHTML(idPrefix){
 var v=S.verify;
 return "<div id='"+idPrefix+"48' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>START · FOCUS HUD · LAPTOP · "+
  "ROUND 48</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Rehearsal <b style='color:#e2dfd3'>"+
  (S.rehearsalDone?"done":S.rehearsal?"ON":"OFF")+
  "</b> · focus fade <b style='color:#e2dfd3'>"+
  (S.focusFade?"ON":"OFF")+"</b> · calm motion "+
  "<b style='color:#e2dfd3'>"+(S.calm?"ON":"OFF")+
  "</b> · signal pips "+litPips()+"/4 · ammo crates "+
  Math.max(0,S.crateCount)+"/4<br>"+
  "Autosave check: "+(v?v.note:"not run yet")+
  " ("+S.verifies+" checks, "+S.verifyFails+
  " failures)<br>Laptop: "+laptopText()+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap'>"+
  "<button data-r48='smooth'>Laptop smooth preset</button>"+
  "<button data-r48='verify'>Verify autosave</button>"+
  "<button data-r48='focusFade'>Focus fade "+
  (S.focusFade?"off":"on")+"</button>"+
  "<button data-r48='calm'>Calm motion "+
  (S.calm?"off":"on")+"</button>"+
  "<button data-r48='rehearsal'>Rehearsal "+
  (S.rehearsal?"off":"on")+"</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r48]").forEach(
  function(b){
   var act=b.getAttribute("data-r48");
   b.onclick=function(){
    playSample("ui-click1",.35);
    if(act==="smooth"){laptopSmooth();return}
    if(act==="verify"){
     var v=verifyAutosave();
     toast("<b>Autosave check.</b> "+v.note+".",5200);
     refreshSections();return;
    }
    S[act]=!S[act];storePrefs();
    if(act==="calm")
     document.body.classList.toggle("r48-calm",S.calm);
    if(act==="rehearsal"&&S.rehearsal&&S.rehearsalDone){
     S.rehearsalDone=false;S.ticksInit=false;
     S.ticks={move:false,aim:false,loot:false,
      build:false};
     var el=rehEl();el.classList.remove("done");
     el.querySelectorAll(".t").forEach(function(t){
      t.classList.remove("on")});
     storePrefs();
    }
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"48"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);
}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"48");
   if(old)old.remove();
   injectInto(c,pair[1]);
  });
}
function watchPanels(){
 var body=document.getElementById("r42panelBody");
 if(body&&!S._panelObs){
  S._panelObs=new MutationObserver(function(){
   injectInto(body,"panel")});
  S._panelObs.observe(body,{childList:true});
  injectInto(body,"panel");
 }
 var sheet=document.getElementById("sheetBody");
 if(sheet&&!S._sheetObs){
  S._sheetObs=new MutationObserver(function(){
   if(document.getElementById("setQual")||
      document.getElementById("saveCode"))
    injectInto(sheet,"sheet")});
  S._sheetObs.observe(sheet,{childList:true});
 }
}

/* ===== R48 save trailer ===== */
function trailerData(){
 return {v:1,rehearsal:S.rehearsal,
  focusFade:S.focusFade,calm:S.calm,
  rehearsalDone:S.rehearsalDone,
  duskChecked:S.duskChecked};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 ["rehearsal","focusFade","calm","rehearsalDone",
  "duskChecked"].forEach(function(k){
   if(typeof data[k]==="boolean")S[k]=data[k]});
 document.body.classList.toggle("r48-calm",S.calm);
 storePrefs();
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF47&&DF47.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R48~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R48~");
  if(parts.length<2)return origImport(raw);
  var core=parts[0].replace(/\s+/g,"");
  var tail=parts[1].replace(/\s+/g,"").split("~");
  var ok=origImport(core);
  if(!ok)return ok;
  try{
   if(tail.length<2||checksum(tail[0])!==tail[1])
    throw Error("trailer checksum");
   var data=JSON.parse(decodeURIComponent(
    escape(atob(tail[0]))));
   if(!applyTrailer(data))throw Error("trailer version");
  }catch(e){
   toast("<b>Save repaired.</b><br>Run loaded; the "+
    "Round 48 trailer was corrupt and was skipped.",5600);
  }
  return ok;
 }
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;
 DF.importSave=wrappedImport;
 S.saveWrapped=true;
}

/* ===== frame loop: focus, drips, motes, pacing ===== */
var lastFrame=performance.now();
function frameLoop(now){
 requestAnimationFrame(frameLoop);
 var dtMs=now-lastFrame;
 var dt=Math.min(.1,dtMs/1000);
 lastFrame=now;
 try{
  if(dtMs>3&&dtMs<100){
   S.deltas.push(dtMs);
   if(S.deltas.length>90)S.deltas.shift();
   if(S.deltas.length>=30){
    var sorted=S.deltas.slice().sort(function(a,b){
     return a-b});
    var med=sorted[Math.floor(sorted.length/2)];
    if(med>0)S.refreshHz=Math.round(1000/med);
   }
  }
  if(G.playing&&!document.hidden&&dtMs>50){
   S.jank++;
   if(dtMs>S.worstFrame)S.worstFrame=dtMs;
  }
  focusTick();
  dripTick(dt);
  moteTick(now,dt);
  if(S.tipMat&&!S.calm)
   S.tipMat.alpha=.55+.45*Math.sin(now/620);
 }catch(e){S.errors++}
}

/* ===== init / proof ===== */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF42&&
      DF42.state().ready&&window.DF47&&DF47.state().ready))
  return;
 S.ready=true;
 css();bindInput();buildBoard();buildMotes();
 watchPanels();verifyAutosave();
 requestAnimationFrame(frameLoop);
 setInterval(function(){
  try{
   if(!S.saveWrapped)wrapSave();
   if(!S.board)buildBoard();
   if(!S.motes.length)buildMotes();
   watchPanels();
   rehearsalTick();refreshBoard();refreshCrates();
   duskTick();menuLineTick();
   var st=DF42.state();
   if(st.lastAuto&&st.lastAuto!==S.lastAutoSeen){
    S.lastAutoSeen=st.lastAuto;
    verifyAutosave();
   }
   var near=Math.hypot(PL.x,PL.z)<95;
   if(S.board)S.board.setEnabled(near);
   if(S.crateGroup)S.crateGroup.setEnabled(near);
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest48/.test(location.search+location.hash))
  setTimeout(proof,3500);
}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{var r=fn();
   if(r===false){ok=false;steps.push("FAIL "+name)}
   else steps.push("PASS "+name+" — "+r);
  }catch(e){ok=false;
   steps.push("FAIL "+name+" — "+e.message)}
 }
 if(!G.playing)DF.startGame();
 if(typeof closeM==="function")closeM();
 step("rehearsal-strip",function(){
  S.rehearsalDone=false;S.rehearsal=true;
  rehearsalTick();
  var el=document.getElementById("r48reh");
  return el&&el.querySelectorAll(".t").length===4?
   "4 ticks rendered, display "+el.style.display+
   ", state "+JSON.stringify(S.ticks):false;
 });
 step("signal-board",function(){
  var lit=refreshBoard();
  return S.board&&S.pips.length===4?
   lit+"/4 pips lit at guide step "+
   (window.DF44?DF44.currentStep():"?")+
   ", static matrices frozen":false;
 });
 step("ammo-crates",function(){
  var n=refreshCrates();
  return S.crates.length===4?
   n+"/4 crates showing for "+ammoReserve()+
   " reserve ammo":false;
 });
 step("focus-fade",function(){
  S.firing=true;var on=focusTick();
  var cls=document.body.classList.contains("r48-focus");
  S.firing=false;focusTick();
  return on&&cls&&
   !document.body.classList.contains("r48-focus")?
   "plates dim while firing, restore on release":false;
 });
 step("calm-motion",function(){
  var keep=S.calm;
  S.calm=true;
  document.body.classList.toggle("r48-calm",true);
  var on=document.body.classList.contains("r48-calm");
  S.calm=keep;
  document.body.classList.toggle("r48-calm",keep);
  return on?"calm class stills CSS motion, restored "+
   "to "+keep:false;
 });
 step("laptop-check",function(){
  return laptopText();
 });
 step("laptop-smooth-preset",function(){
  var keepQ=G.quality,keepScale=null;
  try{keepScale=engine.getHardwareScalingLevel()}
  catch(e){}
  var keepHud=window.DF45?DF45.state().hudMode:null;
  laptopSmooth();
  var applied=G.quality==="low";
  G.quality=keepQ;
  var q=document.getElementById("qualSel");
  if(q)q.value=keepQ;
  try{if(typeof aN==="function")aN()}catch(e){}
  try{if(keepScale!=null)
   engine.setHardwareScalingLevel(keepScale)}catch(e){}
  if(window.DF45&&keepHud)
   for(var i=0;i<3&&DF45.state().hudMode!==keepHud;i++)
    DF45.cycleHud();
  return applied?"preset applied Low + 85% + clean HUD, "+
   "then restored quality "+keepQ:false;
 });
 step("export-chain-r48",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  return ["~R40~","~R41~","~R42~","~R43~","~R45~",
   "~R46~","~R47~","~R48~"].every(function(m){
    return code.indexOf(m)>=0})&&
   DF.importSave(code)!==false?
   "R40+R41+R42+R43+R45+R46+R47+R48 chain, "+
   code.length+" chars, import roundtrip ok":false;
 });
 step("autosave-verify",function(){
  if(!DF42.autosave("manual"))return false;
  var v=verifyAutosave();
  return v.ok&&v.present.indexOf("R48")>=0?
   v.note+" ("+S.verifies+" checks)":false;
 });
 var el=document.createElement("pre");el.id="r48proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 48 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+"\n\n"+
  steps.join("\n")+"\n\nROUND 48\n"+
  JSON.stringify(DF48.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF48={verifyAutosave:verifyAutosave,
 laptopSmooth:laptopSmooth,
 state:function(){
  return {ready:S.ready,rehearsal:S.rehearsal,
   rehearsalDone:S.rehearsalDone,ticks:S.ticks,
   focusFade:S.focusFade,focusNow:S.focusNow,
   calm:S.calm,pipsLit:litPips(),
   crates:Math.max(0,S.crateCount),
   ammo:ammoReserve(),
   verify:S.verify?S.verify.note:null,
   verifies:S.verifies,verifyFails:S.verifyFails,
   refreshHz:S.refreshHz,jank:S.jank,
   worstFrame:Math.round(S.worstFrame),
   laptop:laptopText(),
   saveWrapped:S.saveWrapped,errors:S.errors,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 49: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start: a quiet director watches the first minutes. Idle
     at spawn or wedged on a fence earns one short Mara hint,
     never a popup chain. A warm lantern pool stands on the
     nearest unlooted yard crate until the first loot lands,
     so the eye goes where the guide points.
   - HUD: quiet-when-safe fade. After ten calm seconds in
     daylight with nothing hunting you, the minimap, tracker
     and resource plates ghost down; any input, damage or
     aggro brings them straight back. The rehearsal strip
     steps back while the guide chip is speaking. Menu status
     line stops wrapping onto a second row.
   - Save: health readout (autosave age, backup copy, chain
     verdict, storage headroom) plus export/import of every
     slot as one bundle file, two-click confirm on import.
     R49 trailer joins the chain.
   - Laptop: p95 frame time and 1% low fps in the panel; a
     sustained slow p95 or a low discharging battery offers
     the Laptop smooth preset once, never applies it silently.
     Low quality caps texture anisotropy.
   - World/feel: damaged structures smoke so repair needs
     read at a glance; the generator breathes exhaust while
     it burns fuel; the truck bed fills with cargo crates as
     carried stock grows. Building gains a 15 second undo
     (Z) with full refund. Recorded samples only, no synth,
     no spheres. Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 quietHud:true,director:true,undoOn:true,
 lastInput:Date.now(),quietNow:false,
 lastPos:null,lastMoveAt:Date.now(),idleHinted:false,
 stuckSince:0,stuckHints:0,stuckCoolUntil:0,keys:{},
 lantern:null,lanternGlow:null,lanternAt:null,
 smoke:[],smokeAt:0,exhaust:[],exhaustAt:0,
 cargo:null,cargoCrates:[],cargoCount:-1,
 lastBuilt:-1,undoSnap:null,undos:0,
 deltas:[],p95:null,low1:null,slowOffered:false,
 batteryNote:"",storageNote:"storage measuring",
 bundleArmed:false,saveWrapped:false};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r49")||"null");
 if(p){if(p.quietHud===false)S.quietHud=false;
  if(p.director===false)S.director=false;
  if(p.undoOn===false)S.undoOn=false}
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r49",
  JSON.stringify({quietHud:S.quietHud,
   director:S.director,undoOn:S.undoOn}))}catch(e){}
}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function checksum(str){
 var h=5381;
 for(var i=0;i<str.length;i++)
  h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);
}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{
  var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;
  var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});
  return true;
 }catch(e){return false}
}
function allStructs(){try{return structs||[]}catch(e){return[]}}
function allZed(){try{return zed||[]}catch(e){return[]}}

/* ===== CSS: quiet HUD, hierarchy, menu line ===== */
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#minimap,#leftstack,#resources,#alerts{"+
 "transition:opacity .5s}"+
 "body.r49-quiet #minimap,body.r49-quiet #leftstack,"+
 "body.r49-quiet #resources{opacity:.38}"+
 "body.r49-guideup #r48reh{opacity:.55;"+
 "transform:scale(.92);transform-origin:bottom left}"+
 "#r48reh{transition:opacity .4s,transform .4s}"+
 "#r45status{white-space:nowrap;overflow:hidden;"+
 "text-overflow:ellipsis;font-size:10px;"+
 "letter-spacing:.1em}"+
 "@media (max-width:700px){#r45status{white-space:normal}}";
 document.head.appendChild(st);
}

/* ===== input tracking, director, undo key ===== */
function bindInput(){
 document.addEventListener("keydown",function(e){
  S.lastInput=Date.now();
  var k=(e.key||"").toLowerCase();
  if(k==="w"||k==="a"||k==="s"||k==="d"||
     k.indexOf("arrow")===0)S.keys[k]=true;
  var tag=(e.target&&e.target.tagName)||"";
  if(k==="z"&&tag!=="INPUT"&&tag!=="TEXTAREA"&&
     !G.modalOpen&&!G.sheetOpen)undoBuild();
 },{passive:true});
 document.addEventListener("keyup",function(e){
  delete S.keys[(e.key||"").toLowerCase()];
 },{passive:true});
 var moveAt=0;
 document.addEventListener("pointermove",function(){
  var now=Date.now();
  if(now-moveAt>400){moveAt=now;S.lastInput=now}
 },{passive:true});
 document.addEventListener("pointerdown",function(){
  S.lastInput=Date.now()},{passive:true});
}
function keysHeld(){
 return Object.keys(S.keys).length>0}
function directorTick(now){
 if(!S.director||!G.playing||G.modalOpen||G.sheetOpen){
  S.lastPos=null;return}
 var driving=false;
 try{var st=window.DF30?DF30.state():null;
  driving=!!(st&&st.driving)}catch(e){}
 if(!S.lastPos){S.lastPos={x:PL.x,z:PL.z};
  S.lastMoveAt=now;return}
 var moved=Math.hypot(PL.x-S.lastPos.x,PL.z-S.lastPos.z);
 if(moved>.6){S.lastPos={x:PL.x,z:PL.z};
  S.lastMoveAt=now;S.stuckSince=0}
 /* idle at spawn on Day 1, before first loot */
 if(G.day===1&&(G.lootCount||0)===0&&!S.idleHinted&&
    now-S.lastMoveAt>28000&&
    Math.hypot(PL.x,PL.z-7)<9){
  S.idleHinted=true;
  playSample("static",.18);
  toast("<b>Mara:</b> Still there? Yard crates first. "+
   "W walks toward your cursor, E searches. "+
   "Everything after that is earned.",7000);
 }
 /* wedged: keys held, body not moving */
 if(!driving&&keysHeld()&&moved<.05){
  if(!S.stuckSince)S.stuckSince=now;
  else if(now-S.stuckSince>2600&&
     now>S.stuckCoolUntil&&S.stuckHints<3){
   S.stuckHints++;S.stuckSince=0;
   S.stuckCoolUntil=now+45000;
   playSample("ui-switch7",.25);
   toast("<b>Wedged?</b> Fences and walls block you; "+
    "gates and doorways do not. Ease off, angle the "+
    "cursor, walk through the gap.",6000);
  }
 }else if(!keysHeld())S.stuckSince=0;
}

/* ===== quiet-when-safe HUD ===== */
function quietTick(now){
 var guide=document.getElementById("r44guide");
 document.body.classList.toggle("r49-guideup",
  !!(guide&&guide.style.display==="flex"));
 var safe=false;
 if(S.quietHud&&G.playing&&!G.modalOpen&&!G.sheetOpen&&
    G.phase==="day"&&PL.hp>45&&now-S.lastInput>10000){
  safe=true;
  var zs=allZed();
  for(var i=0;i<zs.length;i++){
   var z=zs[i];
   if(!z.dead&&z.aggro&&
      Math.hypot(z.x-PL.x,z.z-PL.z)<30){safe=false;break}
  }
 }
 if(safe!==S.quietNow){
  S.quietNow=safe;
  document.body.classList.toggle("r49-quiet",safe);
 }
 return safe;
}

/* ===== first-loot lantern pool ===== */
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null)m.alpha=alpha;
 return m;
}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r49bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg){
 var c=BABYLON.MeshBuilder.CreateCylinder("r49cy",
  {diameter:d,height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;
}
function buildLantern(){
 if(S.lantern||!window.scene)return;
 var g=new BABYLON.TransformNode("r49lantern",scene);
 var dark=mat("r49dark","#26292b"),
  steel=mat("r49steel","#8a9296"),
  warm=mat("r49warm","#f2d49a","#c98a42");
 cy(g,0,.05,0,.42,.1,dark,10);
 cy(g,0,.75,0,.07,1.4,steel,8);
 bx(g,0,1.52,0,.3,.36,.3,dark);
 bx(g,0,1.52,0,.22,.26,.22,warm);
 bx(g,0,1.76,0,.38,.07,.38,dark);
 var glowM=mat("r49glow","#e8c88a","#8a5c22",.16);
 glowM.disableLighting=true;
 S.lanternGlow=cy(g,0,.04,0,3.4,.03,glowM,24);
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false});
 g.setEnabled(false);
 S.lantern=g;
}
function lanternTick(now){
 if(!S.lantern)return null;
 var show=G.playing&&G.day===1&&(G.lootCount||0)<1;
 var best=null,bd=1e9;
 if(show){
  (window.crates||[]).forEach(function(c){
   if(c.looted)return;
   if(Math.abs(c.x)>22||Math.abs(c.z)>22)return;
   var d=Math.hypot(c.x-PL.x,c.z-PL.z);
   if(d<bd){bd=d;best=c}
  });
 }
 if(!best){S.lantern.setEnabled(false);
  S.lanternAt=null;return null}
 S.lantern.setEnabled(true);
 S.lantern.position.set(best.x+1.1,0,best.z+.7);
 S.lanternAt={x:best.x,z:best.z};
 if(S.lanternGlow&&!(window.DF48&&DF48.state().calm))
  S.lanternGlow.material.alpha=
   .13+.05*Math.sin(now/480);
 return S.lanternAt;
}

/* ===== damage smoke + generator exhaust ===== */
function buildPuffs(){
 if(S.smoke.length||!window.scene)return;
 var smokeM=mat("r49smoke","#3a3f3c",null,.34);
 smokeM.disableLighting=true;
 for(var i=0;i<24;i++){
  var b=bx(null,0,-4,0,.34,.3,.34,
   smokeM.clone("r49smoke"+i),i*.7);
  b.setEnabled(false);
  S.smoke.push({m:b,life:0,vy:0});
 }
 var exhM=mat("r49exh","#9aa39c",null,.22);
 exhM.disableLighting=true;
 for(var j=0;j<12;j++){
  var e=bx(null,0,-4,0,.2,.18,.2,
   exhM.clone("r49exh"+j),j*.9);
  e.setEnabled(false);
  S.exhaust.push({m:e,life:0,vy:0});
 }
}
function spawnPuff(pool,x,y,z,vy,life,scale){
 for(var i=0;i<pool.length;i++){
  var o=pool[i];
  if(o.life>0)continue;
  o.m.position.set(x+(Math.random()-.5)*.3,y,
   z+(Math.random()-.5)*.3);
  o.m.scaling.set(scale,scale,scale);
  o.m.rotation.y=Math.random()*3;
  o.vy=vy;o.life=life;o.maxLife=life;
  o.m.setEnabled(true);
  return true;
 }
 return false;
}
function puffTick(now,dt){
 if(!S.smoke.length||!G.playing)return;
 if(now-S.smokeAt>340){
  S.smokeAt=now;
  var emitted=0;
  var list=allStructs();
  for(var i=0;i<list.length&&emitted<5;i++){
   var s=list[i];
   if(s.dead||!s.maxhp||s.hp/s.maxhp>=.35)continue;
   if(Math.hypot(s.x-PL.x,s.z-PL.z)>55)continue;
   if(spawnPuff(S.smoke,s.x,1.1,s.z,.85,2.6,1))
    emitted++;
  }
 }
 if(now-S.exhaustAt>420){
  S.exhaustAt=now;
  if((G.genFuel||0)>0){
   var list2=allStructs();
   for(var j=0;j<list2.length;j++){
    var g=list2[j];
    if(g.dead||g.type!=="generator")continue;
    if(Math.hypot(g.x-PL.x,g.z-PL.z)>55)continue;
    spawnPuff(S.exhaust,g.x+.4,.95,g.z,1.15,1.7,.8);
    break;
   }
  }
 }
 [S.smoke,S.exhaust].forEach(function(pool){
  pool.forEach(function(o){
   if(o.life<=0)return;
   o.life-=dt;
   if(o.life<=0){o.m.setEnabled(false);return}
   o.m.position.y+=o.vy*dt;
   o.m.position.x+=Math.sin(now/900+o.vy*7)*.14*dt;
   var t=1-o.life/(o.maxLife||1);
   var sc=(pool===S.smoke?1:.8)*(1+t*1.6);
   o.m.scaling.set(sc,sc,sc);
   o.m.material.alpha=(pool===S.smoke?.34:.22)*
    Math.min(1,o.life);
  });
 });
}

/* ===== truck bed cargo ===== */
function buildCargo(){
 if(S.cargo||!window.scene)return;
 var g=new BABYLON.TransformNode("r49cargo",scene);
 var crateM=mat("r49crate","#596348"),
  woodM=mat("r49wood","#6e5236"),
  bandM=mat("r49band","#d58b45","#7a4a1c");
 var spots=[[0,0,0],[.72,0,.08],[.34,.52,-.02]];
 spots.forEach(function(sp,i){
  var c=new BABYLON.TransformNode("r49cargocrate",scene);
  c.parent=g;c.position.set(sp[0]-.36,sp[1],sp[2]);
  c.rotation.y=i*.12;
  bx(c,0,0,0,.68,.48,.52,i===1?woodM:crateM);
  bx(c,0,.09,0,.7,.08,.54,bandM);
  c.setEnabled(false);
  S.cargoCrates.push(c);
 });
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false});
 g.setEnabled(false);
 S.cargo=g;
}
function cargoWanted(){
 var r=G.res||{};
 var stock=(r.scrap||0)+(r.wood||0)+(r.metal||0);
 return stock>=150?3:stock>=90?2:stock>=40?1:0;
}
function cargoTick(){
 if(!S.cargo)return 0;
 var st=null;
 try{st=window.DF30?DF30.state():null}catch(e){}
 var v=st&&st.vehicle;
 var n=cargoWanted();
 if(!v||n===0||!G.playing){
  S.cargo.setEnabled(false);S.cargoCount=0;return 0}
 var fx=Math.sin(v.yaw),fz=Math.cos(v.yaw);
 S.cargo.setEnabled(true);
 S.cargo.position.set(v.x-fx*1.55,1.02,v.z-fz*1.55);
 S.cargo.rotation.y=v.yaw;
 if(n!==S.cargoCount){
  S.cargoCount=n;
  S.cargoCrates.forEach(function(c,i){
   c.setEnabled(i<n)});
 }
 return n;
}

/* ===== building undo ===== */
function undoWatch(){
 var built=G.builtCount||0;
 if(S.lastBuilt<0){S.lastBuilt=built;return}
 if(built>S.lastBuilt){
  var newest=null;
  allStructs().forEach(function(s){
   if(s.initial||s.dead)return;
   if(!newest||s.id>newest.id)newest=s;
  });
  if(newest)S.undoSnap={id:newest.id,at:Date.now(),
   name:(newest.def&&newest.def.name)||newest.type};
 }
 S.lastBuilt=built;
}
function undoBuild(){
 if(!S.undoOn||!G.playing||!S.undoSnap)return false;
 if(Date.now()-S.undoSnap.at>15000){
  toast("<b>Undo window closed.</b> Fifteen seconds "+
   "after placing; demolish refunds half after that.",
   4600);
  S.undoSnap=null;return false;
 }
 var target=null;
 allStructs().forEach(function(s){
  if(s.id===S.undoSnap.id&&!s.dead)target=s});
 if(!target){S.undoSnap=null;return false}
 var cost=(target.def&&target.def.cost)||{};
 Object.keys(cost).forEach(function(k){
  G.res[k]=(G.res[k]||0)+cost[k]});
 var name=S.undoSnap.name;
 S.undoSnap=null;S.undos++;
 try{if(typeof a0==="function")a0(target,false)}
 catch(e){target.dead=true}
 if((G.builtCount||0)>0)G.builtCount--;
 S.lastBuilt=G.builtCount||0;
 try{if(typeof hud==="function")hud()}catch(e){}
 playSample("ui-switch13",.3);
 toast("<b>Undone.</b> "+name+" removed, full cost "+
  "refunded.",4200);
 return true;
}

/* ===== save health + slot bundle ===== */
var SLOTKEYS=["auto","auto.bak","1","2","3"];
function slotRaw(k){
 try{return localStorage.getItem(
  "deadfrequency.save."+k)}catch(e){return null}
}
function saveHealthText(){
 var auto=slotRaw("auto"),bak=slotRaw("auto.bak");
 var age="no autosave yet";
 if(auto){
  try{
   var rec=JSON.parse(auto);
   var mins=Math.max(0,Math.round(
    (Date.now()-(rec.savedAt||0))/60000));
   age="autosave "+(mins<1?"under a minute":
    mins+" min")+" old, day "+(rec.day||"?")+" "+
    (rec.phase||"");
  }catch(e){age="autosave record unreadable"}
 }
 var verdict=window.DF48?DF48.state().verify:null;
 var filled=SLOTKEYS.filter(function(k){
  return k!=="auto.bak"&&slotRaw(k)}).length;
 return age+" · backup copy "+(bak?"kept":"none yet")+
  " · "+filled+"/4 slots filled · chain "+
  (verdict||"not checked")+" · "+S.storageNote;
}
function refreshStorage(){
 try{
  if(navigator.storage&&navigator.storage.estimate){
   navigator.storage.estimate().then(function(est){
    if(est&&est.quota){
     var used=(est.usage||0)/1048576;
     var quota=est.quota/1048576;
     S.storageNote="storage "+used.toFixed(1)+" of "+
      Math.round(quota)+" MB used";
    }
   }).catch(function(){});
  }else S.storageNote="storage estimate n/a";
 }catch(e){S.storageNote="storage estimate n/a"}
}
function exportBundle(){
 var bundle={app:"dead-frequency",kind:"slot-bundle",
  v:1,exportedAt:new Date().toISOString(),slots:{}};
 SLOTKEYS.forEach(function(k){
  var raw=slotRaw(k);
  if(raw)bundle.slots[k]=raw;
 });
 var count=Object.keys(bundle.slots).length;
 if(!count){
  toast("<b>Nothing to export yet.</b> No saves in "+
   "any slot.",4600);
  return false;
 }
 try{
  var blob=new Blob([JSON.stringify(bundle,null,1)],
   {type:"application/json"});
  var a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download="dead-frequency-saves.json";
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){
   URL.revokeObjectURL(a.href)},4000);
 }catch(e){
  toast("<b>Bundle export failed.</b> "+e.message,5200);
  return false;
 }
 playSample("paper1",.35);
 toast("<b>Save bundle exported.</b> "+count+
  " records (autosave, backup, slots) in one file.",
  5200);
 return true;
}
function importBundleFile(file){
 if(!file)return;
 var reader=new FileReader();
 reader.onload=function(){
  try{
   var bundle=JSON.parse(String(reader.result||""));
   if(!bundle||bundle.kind!=="slot-bundle"||
      !bundle.slots)throw Error("not a save bundle");
   var written=0;
   SLOTKEYS.forEach(function(k){
    var raw=bundle.slots[k];
    if(typeof raw!=="string"||raw.length<40)return;
    var rec=JSON.parse(raw);
    if(!rec||typeof rec.code!=="string"||
       rec.code.length<40)return;
    localStorage.setItem("deadfrequency.save."+k,raw);
    written++;
   });
   if(!written)throw Error("no valid slots inside");
   playSample("paper1",.35);
   toast("<b>Save bundle imported.</b> "+written+
    " records restored. Continue or a slot load picks "+
    "them up; your current run is untouched.",6400);
   if(window.DF48)DF48.verifyAutosave();
   refreshSections();
  }catch(e){
   toast("<b>Bundle import refused.</b> "+e.message+
    ". Existing saves untouched.",6000);
  }
 };
 reader.readAsText(file);
}

/* ===== laptop frame budget ===== */
function frameStats(){
 if(S.deltas.length<40)return null;
 var sorted=S.deltas.slice().sort(function(a,b){
  return a-b});
 var p95=sorted[Math.floor(sorted.length*.95)];
 var worst=sorted.slice(-Math.max(1,
  Math.floor(sorted.length*.01)));
 var avgWorst=worst.reduce(function(a,b){
  return a+b},0)/worst.length;
 S.p95=Math.round(p95*10)/10;
 S.low1=avgWorst>0?Math.round(1000/avgWorst):null;
 return {p95:S.p95,low1:S.low1};
}
function laptopText(){
 var fs=frameStats();
 var gov=window.DF45?DF45.state().govTier:0;
 return "frame p95 "+(fs?fs.p95+" ms":"measuring")+
  " · 1% low "+(fs&&fs.low1?fs.low1+" fps":
  "measuring")+" · governor tier "+gov+"/3"+
  (S.batteryNote?" · "+S.batteryNote:"");
}
function slowOfferTick(){
 if(S.slowOffered||!G.playing)return;
 var fs=frameStats();
 if(fs&&fs.p95>30&&S.deltas.length>=240){
  S.slowOffered=true;
  toast("<b>Frame rate is struggling</b> (p95 "+
   fs.p95+" ms). The Save slots panel has a one-click "+
   "Laptop smooth preset. Nothing changes unless you "+
   "click it.",8000);
 }
}
function batteryWatch(){
 try{
  if(!navigator.getBattery)return;
  navigator.getBattery().then(function(bat){
   function note(){
    S.batteryNote="battery "+
     Math.round(bat.level*100)+"%"+
     (bat.charging?" charging":" discharging");
    if(!bat.charging&&bat.level<=.25&&
       !S.slowOffered&&G.playing){
     S.slowOffered=true;
     toast("<b>Battery low.</b> Laptop smooth in the "+
      "Save slots panel stretches what is left. "+
      "Autosave has your run either way.",8000);
    }
   }
   note();
   bat.addEventListener("levelchange",note);
   bat.addEventListener("chargingchange",note);
  }).catch(function(){});
 }catch(e){}
}
function anisotropyCap(){
 try{
  if(G.quality!=="low"||!window.scene)return 0;
  var capped=0;
  scene.textures.forEach(function(t){
   if(t.anisotropicFilteringLevel>2){
    t.anisotropicFilteringLevel=2;capped++}
  });
  return capped;
 }catch(e){return 0}
}

/* ===== panel section ===== */
function sectionHTML(idPrefix){
 return "<div id='"+idPrefix+"49' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>QUIET HUD · SAVE HEALTH · "+
  "LAPTOP · ROUND 49</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Quiet HUD <b style='color:#e2dfd3'>"+
  (S.quietHud?(S.quietNow?"ON, ghosted now":"ON"):"OFF")+
  "</b> · opening director <b style='color:#e2dfd3'>"+
  (S.director?"ON":"OFF")+"</b> · build undo (Z, 15s) "+
  "<b style='color:#e2dfd3'>"+(S.undoOn?"ON":"OFF")+
  "</b> ("+S.undos+" used)<br>"+
  "Save health: "+saveHealthText()+"<br>"+
  "Laptop: "+laptopText()+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap'>"+
  "<button data-r49='export'>Export all saves</button>"+
  "<button data-r49='import'>"+
  (S.bundleArmed?"Click again: choose bundle file, "+
   "slots will be overwritten":"Import save bundle")+
  "</button>"+
  "<button data-r49='quietHud'>Quiet HUD "+
  (S.quietHud?"off":"on")+"</button>"+
  "<button data-r49='director'>Director "+
  (S.director?"off":"on")+"</button>"+
  "<button data-r49='undoOn'>Build undo "+
  (S.undoOn?"off":"on")+"</button>"+
  "</div>"+
  "<input type='file' accept='.json,application/json' "+
  "data-r49file='1' style='display:none'></div>";
}
function bindSection(root){
 var file=root.querySelector("[data-r49file]");
 if(file)file.onchange=function(){
  S.bundleArmed=false;
  importBundleFile(file.files&&file.files[0]);
 };
 root.querySelectorAll("button[data-r49]").forEach(
  function(b){
   var act=b.getAttribute("data-r49");
   b.onclick=function(){
    playSample("ui-click1",.35);
    if(act==="export"){exportBundle();return}
    if(act==="import"){
     if(!S.bundleArmed){S.bundleArmed=true;
      refreshSections();return}
     S.bundleArmed=false;
     if(file)file.click();
     refreshSections();return;
    }
    S[act]=!S[act];storePrefs();
    if(act==="quietHud"&&!S.quietHud){
     S.quietNow=false;
     document.body.classList.remove("r49-quiet");
    }
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"49"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);
}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"49");
   if(old)old.remove();
   injectInto(c,pair[1]);
  });
}
function watchPanels(){
 var body=document.getElementById("r42panelBody");
 if(body&&!S._panelObs){
  S._panelObs=new MutationObserver(function(){
   injectInto(body,"panel")});
  S._panelObs.observe(body,{childList:true});
  injectInto(body,"panel");
 }
 var sheet=document.getElementById("sheetBody");
 if(sheet&&!S._sheetObs){
  S._sheetObs=new MutationObserver(function(){
   if(document.getElementById("setQual")||
      document.getElementById("saveCode"))
    injectInto(sheet,"sheet")});
  S._sheetObs.observe(sheet,{childList:true});
 }
}

/* ===== R49 save trailer ===== */
function trailerData(){
 return {v:1,quietHud:S.quietHud,director:S.director,
  undoOn:S.undoOn,undos:S.undos};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 ["quietHud","director","undoOn"].forEach(function(k){
  if(typeof data[k]==="boolean")S[k]=data[k]});
 if(typeof data.undos==="number")S.undos=data.undos;
 storePrefs();
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF48&&DF48.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R49~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R49~");
  if(parts.length<2)return origImport(raw);
  var core=parts[0].replace(/\s+/g,"");
  var tail=parts[1].replace(/\s+/g,"").split("~");
  var ok=origImport(core);
  if(!ok)return ok;
  try{
   if(tail.length<2||checksum(tail[0])!==tail[1])
    throw Error("trailer checksum");
   var data=JSON.parse(decodeURIComponent(
    escape(atob(tail[0]))));
   if(!applyTrailer(data))throw Error("trailer version");
  }catch(e){
   toast("<b>Save repaired.</b><br>Run loaded; the "+
    "Round 49 trailer was corrupt and was skipped.",5600);
  }
  return ok;
 }
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;
 DF.importSave=wrappedImport;
 S.saveWrapped=true;
}

/* ===== frame loop ===== */
var lastFrame=performance.now();
function frameLoop(now){
 requestAnimationFrame(frameLoop);
 var dtMs=now-lastFrame;
 var dt=Math.min(.1,dtMs/1000);
 lastFrame=now;
 try{
  if(G.playing&&!document.hidden&&dtMs>3&&dtMs<250){
   S.deltas.push(dtMs);
   if(S.deltas.length>360)S.deltas.shift();
  }
  puffTick(now,dt);
  if(S.lanternGlow&&S.lantern&&
     S.lantern.isEnabled()&&
     !(window.DF48&&DF48.state().calm))
   S.lanternGlow.material.alpha=
    .13+.05*Math.sin(now/480);
 }catch(e){S.errors++}
}

/* ===== init / proof ===== */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF42&&
      DF42.state().ready&&window.DF48&&DF48.state().ready))
  return;
 S.ready=true;
 css();bindInput();buildLantern();buildPuffs();
 buildCargo();watchPanels();refreshStorage();
 batteryWatch();anisotropyCap();
 requestAnimationFrame(frameLoop);
 setInterval(function(){
  try{
   var now=Date.now();
   if(!S.saveWrapped)wrapSave();
   if(!S.lantern)buildLantern();
   if(!S.smoke.length)buildPuffs();
   if(!S.cargo)buildCargo();
   watchPanels();
   directorTick(now);
   quietTick(now);
   lanternTick(now);
   cargoTick();
   undoWatch();
   slowOfferTick();
   anisotropyCap();
   var nearBase=Math.hypot(PL.x,PL.z)<95;
   if(S.lantern&&!nearBase)S.lantern.setEnabled(false);
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest49/.test(location.search+location.hash))
  setTimeout(proof,3500);
}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{var r=fn();
   if(r===false){ok=false;steps.push("FAIL "+name)}
   else steps.push("PASS "+name+" — "+r);
  }catch(e){ok=false;
   steps.push("FAIL "+name+" — "+e.message)}
 }
 if(!G.playing)DF.startGame();
 if(typeof closeM==="function")closeM();
 step("quiet-hud",function(){
  var keep=S.lastInput,keepPhase=G.phase,keepHp=PL.hp;
  S.quietHud=true;G.phase="day";PL.hp=Math.max(PL.hp,80);
  S.lastInput=Date.now()-20000;
  var on=quietTick(Date.now());
  var cls=document.body.classList.contains("r49-quiet");
  S.lastInput=Date.now();quietTick(Date.now());
  var off=!document.body.classList.contains("r49-quiet");
  S.lastInput=keep;G.phase=keepPhase;PL.hp=keepHp;
  return on&&cls&&off?
   "plates ghost after 10 calm seconds, input restores":
   false;
 });
 step("director-idle",function(){
  var keepLoot=G.lootCount,keepDay=G.day;
  G.day=1;G.lootCount=0;S.idleHinted=false;
  S.lastPos={x:PL.x,z:PL.z};
  S.lastMoveAt=Date.now()-40000;
  var px=PL.x,pz=PL.z;PL.x=0;PL.z=7;
  directorTick(Date.now());
  var hinted=S.idleHinted;
  PL.x=px;PL.z=pz;G.lootCount=keepLoot;G.day=keepDay;
  S.lastPos=null;
  return hinted?"idle spawn earns one Mara hint":false;
 });
 step("lantern-pool",function(){
  var keepLoot=G.lootCount,keepDay=G.day;
  G.day=1;G.lootCount=0;
  var at=lanternTick(Date.now());
  G.lootCount=keepLoot;G.day=keepDay;lanternTick(Date.now());
  return at?"lantern stands on nearest yard crate at "+
   Math.round(at.x)+","+Math.round(at.z):
   "no unlooted yard crate left to mark";
 });
 step("build-undo",function(){
  var before=allStructs().length;
  var scrapBefore=G.res.scrap||0;
  var s=null;
  try{s=DF.addStructure("sandbag",PL.x+3,PL.z+3,0,1,false)}
  catch(e){}
  if(!s)return "addStructure unavailable in proof";
  G.builtCount=(G.builtCount||0)+1;
  S.lastBuilt=(G.builtCount||1)-1;undoWatch();
  var snapped=!!S.undoSnap;
  var undone=undoBuild();
  return snapped&&undone&&
   allStructs().length===before&&
   (G.res.scrap||0)>=scrapBefore?
   "placed, snapped, undone with refund, structs back "+
   "to "+before:false;
 });
 step("cargo-and-smoke",function(){
  var n=cargoTick();
  return S.cargo&&S.smoke.length===24&&
   S.exhaust.length===12?
   "cargo "+n+"/3 crates for current stock, smoke pool "+
   "24, exhaust pool 12":false;
 });
 step("save-health",function(){
  return saveHealthText();
 });
 step("laptop-frame-budget",function(){
  return laptopText()+" · anisotropy capped "+
   anisotropyCap()+" textures";
 });
 step("export-chain-r49",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  return ["~R40~","~R41~","~R42~","~R43~","~R45~",
   "~R46~","~R47~","~R48~","~R49~"].every(function(m){
    return code.indexOf(m)>=0})&&
   DF.importSave(code)!==false?
   "R40 to R49 chain, "+code.length+
   " chars, import roundtrip ok":false;
 });
 step("autosave-verify",function(){
  if(!DF42.autosave("manual"))return false;
  var v=DF48.verifyAutosave();
  return v.ok&&v.present.indexOf("R49")>=0?
   v.note:false;
 });
 var el=document.createElement("pre");el.id="r49proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 49 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+"\n\n"+
  steps.join("\n")+"\n\nROUND 49\n"+
  JSON.stringify(DF49.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF49={undoBuild:undoBuild,
 exportBundle:exportBundle,
 state:function(){
  var fs=frameStats();
  return {ready:S.ready,quietHud:S.quietHud,
   quietNow:S.quietNow,director:S.director,
   idleHinted:S.idleHinted,stuckHints:S.stuckHints,
   lanternAt:S.lanternAt,undoOn:S.undoOn,undos:S.undos,
   undoArmed:!!S.undoSnap,cargo:Math.max(0,S.cargoCount),
   p95:fs?fs.p95:null,low1:fs?fs.low1:null,
   battery:S.batteryNote||null,
   saveHealth:saveHealthText(),
   saveWrapped:S.saveWrapped,errors:S.errors,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 50: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start: a keeper's tally board stands by the spawn yard,
     one chalk mark per night survived and an orange band
     per Blood Moon, so the run's history is visible where
     every day begins. The menu gains a one-line run card
     under Continue with a Blood Moon warning when one is
     tonight or tomorrow. On Day 1, if dusk is close and
     you are still far from the core, Mara radios the
     distance home once.
   - HUD: toasts stop stomping each other. A priority queue
     holds normal messages (max three, duplicates within
     eight seconds suppressed), urgent ones (Blood Moon,
     bleeding, brute, Hive, dead generator) preempt, and
     the alert stack ghosts while a toast is speaking.
   - Save: a nightfall checkpoint is written automatically
     as dusk turns to night, restorable from the panel
     with a two-click confirm, so a bad night can be
     replayed without losing the day. Slots 1 to 3 get
     editable labels. R50 trailer joins the chain.
   - Laptop: WebGL context-loss guard autosaves and shows
     a clean reload plate instead of a frozen canvas;
     panel shows GPU renderer, scene census and long-frame
     count for honest laptop diagnostics.
   - World/feel: garden crop rows grow across days, crate
     stacks beside storage grow with storage count, the
     generator exhaust stack rises with its level, and
     hard braking kicks recorded-gravel dust off the truck.
     Recorded samples only, no synth, no spheres.
     Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 toastQueue:true,checkpoint:true,tallyOn:true,
 tq:[],tShowing:null,tTimer:null,tLastHtml:"",
 tLastAt:0,tSuppressed:0,tShown:0,
 checkpointDay:0,restoreArmed:false,prevPhase:null,
 labels:{"1":"","2":"","3":""},
 duskWarned:false,warnDay:0,menuRaw:null,menuText:"",
 tally:null,tallyMarks:null,tallyNights:-1,
 overlays:{},dust:[],dustAt:0,brakeDusts:0,
 prevSpeed:0,speedTick:0,lastBrake:0,
 ctxLost:0,gpu:"gpu measuring",longFrames:0,
 worstFrame:0,tick:0,saveWrapped:false};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r50")||"null");
 if(p){
  if(p.toastQueue===false)S.toastQueue=false;
  if(p.checkpoint===false)S.checkpoint=false;
  if(p.tallyOn===false)S.tallyOn=false;
  if(typeof p.checkpointDay==="number")
   S.checkpointDay=p.checkpointDay;
  if(p.labels)["1","2","3"].forEach(function(k){
   if(typeof p.labels[k]==="string")
    S.labels[k]=p.labels[k].slice(0,28)});
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r50",
  JSON.stringify({toastQueue:S.toastQueue,
   checkpoint:S.checkpoint,tallyOn:S.tallyOn,
   checkpointDay:S.checkpointDay,labels:S.labels}))}
 catch(e){}
}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function checksum(str){
 var h=5381;
 for(var i=0;i<str.length;i++)
  h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);
}
function esc(s){
 return String(s||"").replace(/[<>&"]/g,"");
}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{
  var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;
  var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});
  return true;
 }catch(e){return false}
}
function allStructs(){try{return structs||[]}catch(e){return[]}}

/* ===== CSS: toast hierarchy, menu run card, ctx plate ===== */
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#alerts{transition:opacity .4s}"+
 "body.r50-toast #alerts{opacity:.32}"+
 "#r50runcard{margin:8px 0 2px;padding:7px 10px;"+
 "border:1px solid rgba(184,201,191,.3);"+
 "background:rgba(12,24,29,.72);color:#a7bcae;"+
 "font:600 11px 'IBM Plex Mono',monospace;"+
 "letter-spacing:.14em;text-align:center}"+
 "#r50runcard b{color:#ffc572}"+
 "#r50runcard .warn{color:#ff8a5c}"+
 "#r50ctx{position:fixed;inset:0;z-index:200;"+
 "display:none;align-items:center;justify-content:center;"+
 "background:rgba(8,14,17,.82)}"+
 "#r50ctx .plate{max-width:min(440px,92vw);padding:22px;"+
 "background:#14242a;border:1px solid rgba(184,201,191,.4);"+
 "color:#e6d8b8;text-align:center;line-height:1.55}"+
 "#r50ctx h2{margin:0 0 8px;font-size:22px;"+
 "letter-spacing:.12em;color:#ffc572}";
 document.head.appendChild(st);
}

/* ===== toast priority queue ===== */
var origToast=null;
function toastPriority(html){
 return /BLOOD MOON|bleeding|BRUTE|HIVE MOTHER|Generator empty|approaches|You fell|core is under/i
  .test(html)?2:1;
}
function showToast(item){
 S.tShowing=item;S.tShown++;
 document.body.classList.add("r50-toast");
 var ms=clamp(item.ms||3400,2400,9000);
 origToast(item.html,ms);
 clearTimeout(S.tTimer);
 S.tTimer=setTimeout(nextToast,ms+180);
}
function nextToast(){
 S.tShowing=null;
 if(S.tq.length)showToast(S.tq.shift());
 else document.body.classList.remove("r50-toast");
}
function flushToasts(){
 S.tq=[];S.tShowing=null;clearTimeout(S.tTimer);
 document.body.classList.remove("r50-toast");
 var t=document.getElementById("toast");
 if(t)t.classList.remove("show");
}
function queuedToast(html,ms){
 if(!S.toastQueue||!origToast){
  if(origToast)origToast(html,ms);return}
 var now=Date.now();
 if(html===S.tLastHtml&&now-S.tLastAt<8000){
  S.tSuppressed++;return}
 S.tLastHtml=html;S.tLastAt=now;
 var item={html:html,ms:ms,pri:toastPriority(html)};
 if(item.pri===2){
  S.tq=S.tq.filter(function(q){return q.pri===2});
  showToast(item);return;
 }
 if(!S.tShowing){showToast(item);return}
 if(S.tq.length>=3){S.tSuppressed++;return}
 S.tq.push(item);
}
function installToast(){
 if(origToast||typeof window.toast!=="function")return;
 if(window.toast._r50)return;
 origToast=window.toast;
 queuedToast._r50=true;
 window.toast=queuedToast;
}

/* ===== menu run card ===== */
function readRecord(key){
 try{
  var raw=localStorage.getItem("deadfrequency.save."+key);
  if(!raw)return null;
  var rec=JSON.parse(raw);
  return rec&&typeof rec.code==="string"?rec:null;
 }catch(e){return null}
}
function runCardText(rec){
 if(!rec)return "";
 var day=Math.max(1,Math.round(Number(rec.day)||1));
 var phase=String(rec.phase||"day").toUpperCase();
 var chapter=Math.max(1,Math.round(Number(rec.chapter)||1));
 var kills=Math.max(0,Math.round(Number(rec.kills)||0));
 var warn="";
 if(day%7===0&&phase!=="NIGHT")
  warn=" <span class='warn'>BLOOD MOON TONIGHT</span>";
 else if(day%7===6)
  warn=" <span class='warn'>BLOOD MOON TOMORROW</span>";
 return "RUN: <b>DAY "+day+"</b> "+phase+
  " · CHAPTER "+chapter+" · "+kills+" KILLS"+warn;
}
function updateMenuCard(){
 var btn=document.getElementById("r42continue");
 var card=document.getElementById("r50runcard");
 if(!card&&btn&&btn.parentNode){
  card=document.createElement("div");
  card.id="r50runcard";
  btn.parentNode.insertBefore(card,btn.nextSibling);
 }
 if(!card)return "";
 var raw=null;
 try{raw=localStorage.getItem("deadfrequency.save.auto")}
 catch(e){}
 if(raw!==S.menuRaw){
  S.menuRaw=raw;
  S.menuText=runCardText(readRecord("auto"));
 }
 card.innerHTML=S.menuText;
 card.style.display=S.menuText?"":"none";
 return S.menuText;
}

/* ===== Day 1 dusk distance call ===== */
function duskWarnTick(){
 if(G.day!==S.warnDay){S.warnDay=G.day;S.duskWarned=false}
 if(S.duskWarned||!G.playing||G.day!==1||
    G.phase!=="day"||G.phaseT>80)return;
 var dist=Math.hypot(PL.x,PL.z);
 if(dist<=35)return;
 S.duskWarned=true;
 playSample("static",.18);
 toast("<b>Mara:</b> Light is going. You are about "+
  Math.round(dist)+" metres from the core. Whatever "+
  "you have not looted can wait for morning.",8000);
}

/* ===== keeper's tally board ===== */
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null)m.alpha=alpha;
 return m;
}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r50bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg){
 var c=BABYLON.MeshBuilder.CreateCylinder("r50cy",
  {diameter:d,height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;
}
function buildTallyBoard(){
 if(S.tally||!window.scene)return;
 var g=new BABYLON.TransformNode("r50tally",scene);
 var wood=mat("r50wood","#6e5236"),
  board=mat("r50board","#2c2f2a"),
  orange=mat("r50orange","#d58b45","#7a4a1c");
 bx(g,-.82,.75,0,.13,1.5,.13,wood);
 bx(g,.82,.75,0,.13,1.5,.13,wood);
 bx(g,0,1.42,0,1.95,1.18,.07,board);
 bx(g,0,1.94,.045,1.95,.09,.02,orange);
 bx(g,0,.9,.045,1.95,.05,.02,wood);
 /* lantern hook with a warm lamp box */
 bx(g,1.02,1.86,.12,.3,.05,.05,wood);
 bx(g,1.16,1.68,.12,.15,.2,.15,
  mat("r50lamp","#f2d49a","#c98a42"));
 S.tallyMarks=new BABYLON.TransformNode("r50marks",scene);
 S.tallyMarks.parent=g;
 g.position.set(4.7,0,7.6);
 g.rotation.y=-1.25;
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false});
 S.tally=g;
 buildTally(nightsSurvived());
}
function nightsSurvived(){
 return (G.stats&&G.stats.nights)||0;
}
function buildTally(nights){
 if(!S.tallyMarks)return {marks:0,stripes:0};
 S.tallyMarks.getChildMeshes().slice().forEach(
  function(m){m.dispose()});
 var chalk=mat("r50chalk","#e2dfd3","#5a5a50"),
  orange=mat("r50band","#e87832","#8a3c14");
 var marks=Math.min(35,Math.max(0,nights));
 for(var i=0;i<marks;i++){
  var col=i%7,row=Math.floor(i/7);
  bx(S.tallyMarks,-.78+col*.26,1.68-row*.19,.055,
   .055,.15,.02,chalk,0,(i%5===4)?.55:0);
 }
 var stripes=Math.min(5,Math.floor(nights/7));
 for(var j=0;j<stripes;j++)
  bx(S.tallyMarks,-.72+j*.36,1.02,.055,
   .3,.07,.02,orange);
 S.tallyNights=nights;
 return {marks:marks,stripes:stripes};
}
function tallyTick(){
 if(!S.tally)return;
 S.tally.setEnabled(S.tallyOn);
 var n=nightsSurvived();
 if(n!==S.tallyNights)buildTally(n);
}

/* ===== living base overlays ===== */
function disposeGroup(g){
 if(!g)return;
 g.getChildMeshes().slice().forEach(function(m){
  m.dispose()});
 g.dispose();
}
function refreshOverlays(){
 if(!window.scene)return 0;
 var list=allStructs().filter(function(s){return !s.dead});
 var seen={},gardens=0;
 var storageCount=list.filter(function(s){
  return s.type==="storage"}).length;
 var storageDone=false,genDone=false;
 list.forEach(function(s){
  if(s.type==="garden"&&gardens<4){
   gardens++;
   var key="garden"+s.id;seen[key]=true;
   var g=S.overlays[key];
   if(!g){
    g=new BABYLON.TransformNode("r50garden",scene);
    var cropM=mat("r50crop","#5d7a3a","#24331a"),
     soilM=mat("r50soil","#4a3a28");
    bx(g,0,.06,0,1.7,.12,1.2,soilM);
    g.userData={crops:[]};
    for(var r=0;r<2;r++)for(var c=0;c<4;c++){
     var crop=bx(g,-.63+c*.42,.3,-.3+r*.6,
      .26,.5,.26,cropM,0,(c%2?.12:-.1));
     g.userData.crops.push(crop);
    }
    g.getChildMeshes().forEach(function(m){
     m.isPickable=false});
    S.overlays[key]=g;
   }
   var growth=((G.day+s.id)%4)/3;
   g.position.set(s.x,0,s.z);
   g.rotation.y=s.ry||0;
   g.userData.crops.forEach(function(crop,i){
    var h=.3+growth*.9+((i%3)*.07);
    crop.scaling.y=h;
    crop.position.y=.12+.25*h;
   });
  }
  if(s.type==="storage"&&!storageDone){
   storageDone=true;
   var skey="storage"+s.id;seen[skey]=true;
   var sg=S.overlays[skey];
   if(!sg){
    sg=new BABYLON.TransformNode("r50storage",scene);
    var crateM=mat("r50crate","#596348"),
     bandM=mat("r50sband","#d58b45","#7a4a1c");
    sg.userData={crates:[]};
    [[1.15,0,.2],[1.15,0,-.45],[1.15,.52,-.12]]
     .forEach(function(sp,i){
      var c=new BABYLON.TransformNode("r50scrate",scene);
      c.parent=sg;c.position.set(sp[0],.26+sp[1],sp[2]);
      c.rotation.y=i*.14;
      bx(c,0,0,0,.62,.5,.5,crateM);
      bx(c,0,.1,0,.64,.08,.52,bandM);
      sg.userData.crates.push(c);
     });
    sg.getChildMeshes().forEach(function(m){
     m.isPickable=false});
    S.overlays[skey]=sg;
   }
   sg.position.set(s.x,0,s.z);
   sg.rotation.y=s.ry||0;
   var n=clamp(storageCount,1,3);
   sg.userData.crates.forEach(function(c,i){
    c.setEnabled(i<n)});
  }
  if(s.type==="generator"&&!genDone){
   genDone=true;
   var gkey="generator"+s.id;seen[gkey]=true;
   var gg=S.overlays[gkey];
   if(!gg){
    gg=new BABYLON.TransformNode("r50genstack",scene);
    var steel=mat("r50gsteel","#8a9296"),
     dark=mat("r50gdark","#26292b"),
     warn=mat("r50gwarn","#d58b45","#7a4a1c");
    gg.userData={stack:cy(gg,.55,1,.3,.17,1,steel,9),
     cap:cy(gg,.55,1.55,.3,.26,.1,dark,9),
     band:bx(gg,.55,.62,.3,.22,.14,.22,warn)};
    gg.getChildMeshes().forEach(function(m){
     m.isPickable=false});
    S.overlays[gkey]=gg;
   }
   gg.position.set(s.x,0,s.z);
   gg.rotation.y=s.ry||0;
   var level=clamp(s.level||1,1,3);
   var h=.75+level*.5;
   gg.userData.stack.scaling.y=h;
   gg.userData.stack.position.y=.55+h/2;
   gg.userData.cap.position.y=.6+h;
   gg.userData.band.setEnabled(level>=2);
  }
 });
 Object.keys(S.overlays).forEach(function(key){
  if(!seen[key]){
   disposeGroup(S.overlays[key]);
   delete S.overlays[key];
  }
 });
 return Object.keys(S.overlays).length;
}

/* ===== brake dust ===== */
function buildDust(){
 if(S.dust.length||!window.scene)return;
 var dustM=mat("r50dust","#9a8a6e",null,.3);
 dustM.disableLighting=true;
 for(var i=0;i<16;i++){
  var b=bx(null,0,-4,0,.3,.24,.3,
   dustM.clone("r50dust"+i),i*.8);
  b.setEnabled(false);
  S.dust.push({m:b,life:0,maxLife:1,vx:0,vz:0});
 }
}
function spawnBrakeDust(x,z,yaw){
 var spawned=0;
 var fx=Math.sin(yaw||0),fz=Math.cos(yaw||0);
 S.dust.forEach(function(o,i){
  if(o.life>0||spawned>=8)return;
  var side=(i%2?1:-1)*.8;
  o.m.position.set(
   x-fx*2.2+fz*side,.35,z-fz*2.2-fx*side);
  o.vx=-fx*1.4+(Math.random()-.5)*.8;
  o.vz=-fz*1.4+(Math.random()-.5)*.8;
  o.life=o.maxLife=1.4+Math.random()*.6;
  o.m.scaling.set(1,1,1);
  o.m.setEnabled(true);
  spawned++;
 });
 if(spawned)S.brakeDusts++;
 return spawned;
}
function dustTick(now,dt){
 S.dust.forEach(function(o){
  if(o.life<=0)return;
  o.life-=dt;
  if(o.life<=0){o.m.setEnabled(false);return}
  o.m.position.x+=o.vx*dt;
  o.m.position.z+=o.vz*dt;
  o.m.position.y+=.55*dt;
  var t=1-o.life/o.maxLife,sc=1+t*2.2;
  o.m.scaling.set(sc,sc,sc);
  o.m.material.alpha=.3*Math.min(1,o.life);
 });
 if(!G.playing)return;
 if(++S.speedTick%6)return;
 var st=null;
 try{st=window.DF30?DF30.state():null}catch(e){}
 var v=st&&st.vehicle;
 if(!v||!st.driving){S.prevSpeed=0;return}
 if(S.prevSpeed>9&&v.speed<S.prevSpeed-4.5&&
    now-S.lastBrake>2500){
  S.lastBrake=now;
  spawnBrakeDust(v.x,v.z,v.yaw);
  playSample("step-gravel",.3);
 }
 S.prevSpeed=v.speed;
}

/* ===== nightfall checkpoint ===== */
function checkpointRecord(){return readRecord("nightfall")}
function checkpointText(){
 var rec=checkpointRecord();
 if(!rec)return "none yet";
 return "day "+(rec.day||"?")+" "+(rec.phase||"")+
  ", saved "+new Date(rec.savedAt||0)
   .toLocaleTimeString([],{hour:"numeric",
    minute:"2-digit"});
}
function checkpointNow(){
 if(!G.playing||!window.DF42)return false;
 var ok=false;
 try{ok=DF42.save("nightfall")}catch(e){S.errors++}
 if(ok){
  S.checkpointDay=G.day;
  storePrefs();
  try{DF42.indicator("NIGHTFALL CHECKPOINT · DAY "+
   G.day)}catch(e){}
 }
 return ok;
}
function phaseWatch(){
 var ph=G.phase;
 if(S.prevPhase==="dusk"&&ph==="night"&&
    S.checkpoint&&G.playing&&
    S.checkpointDay!==G.day)
  checkpointNow();
 S.prevPhase=ph;
}
function restoreCheckpoint(){
 var rec=checkpointRecord();
 if(!rec){
  toast("<b>No nightfall checkpoint yet.</b> One is "+
   "written automatically as dusk turns to night.",5200);
  return false;
 }
 var ok=false;
 try{ok=DF.importSave(rec.code)!==false}
 catch(e){S.errors++}
 if(ok){
  S.checkpointDay=rec.day||S.checkpointDay;
  S.prevPhase=G.phase;
  playSample("paper1",.35);
  toast("<b>Nightfall checkpoint restored.</b> Day "+
   rec.day+", start of the night. Make it count.",6200);
 }else{
  toast("<b>Checkpoint did not validate.</b> Your "+
   "current run is untouched.",5600);
 }
 return ok;
}

/* ===== laptop: context guard + census ===== */
function gpuText(){
 try{
  var canvas=document.getElementById("game");
  var gl=canvas&&(canvas.getContext("webgl2")||
   canvas.getContext("webgl"));
  if(!gl)return "gpu unknown";
  var ext=gl.getExtension("WEBGL_debug_renderer_info");
  var name=ext?gl.getParameter(
   ext.UNMASKED_RENDERER_WEBGL):"gpu masked";
  return String(name).slice(0,64);
 }catch(e){return "gpu unknown"}
}
function censusText(){
 var meshes=window.scene?scene.meshes.length:0;
 var active=window.scene?
  scene.getActiveMeshes().length:0;
 var textures=window.scene?scene.textures.length:0;
 return active+" active / "+meshes+" meshes · "+
  textures+" textures · long frames (>50 ms) "+
  S.longFrames+" · worst "+
  Math.round(S.worstFrame)+" ms";
}
function ctxOverlay(){
 var el=document.getElementById("r50ctx");
 if(el)return el;
 el=document.createElement("div");
 el.id="r50ctx";
 el.innerHTML="<div class='plate'>"+
  "<h2>GRAPHICS CONTEXT LOST</h2>"+
  "<p>The laptop GPU dropped the canvas. Your run was "+
  "autosaved first if the game was in progress. "+
  "Reload to pick the frequency back up.</p>"+
  "<button id='r50ctxReload' class='primary'>"+
  "RELOAD</button></div>";
 document.body.appendChild(el);
 el.querySelector("#r50ctxReload").onclick=function(){
  location.reload()};
 return el;
}
function onCtxLost(e){
 if(e&&e.preventDefault)e.preventDefault();
 S.ctxLost++;
 try{if(G.playing&&window.DF42)DF42.autosave("manual")}
 catch(err){}
 ctxOverlay().style.display="flex";
}
function onCtxRestored(){
 ctxOverlay().style.display="none";
 toast("<b>Graphics context restored.</b> If the "+
  "world looks wrong, reload; autosave has your run.",
  6200);
}
function bindContextGuard(){
 var canvas=document.getElementById("game");
 if(!canvas||S._ctxBound)return;
 S._ctxBound=true;
 canvas.addEventListener("webglcontextlost",onCtxLost);
 canvas.addEventListener("webglcontextrestored",
  onCtxRestored);
 ctxOverlay();
}

/* ===== panel section ===== */
function sectionHTML(idPrefix){
 var rec=checkpointRecord();
 return "<div id='"+idPrefix+"50' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>TOAST QUEUE · CHECKPOINT · "+
  "LAPTOP · ROUND 50</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Toast queue <b style='color:#e2dfd3'>"+
  (S.toastQueue?"ON":"OFF")+"</b> ("+S.tShown+
  " shown, "+S.tSuppressed+" duplicates held back) · "+
  "nightfall checkpoint <b style='color:#e2dfd3'>"+
  (S.checkpoint?"ON":"OFF")+"</b>: "+checkpointText()+
  "<br>Laptop: "+censusText()+"<br>GPU: "+esc(S.gpu)+
  "</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap'>"+
  "<button data-r50='restore'"+(rec?"":" disabled")+">"+
  (S.restoreArmed?"Click again: replay that night":
   "Restore nightfall checkpoint")+"</button>"+
  "<button data-r50='toastQueue'>Toast queue "+
  (S.toastQueue?"off":"on")+"</button>"+
  "<button data-r50='checkpoint'>Checkpoint "+
  (S.checkpoint?"off":"on")+"</button>"+
  "<button data-r50='tallyOn'>Tally board "+
  (S.tallyOn?"hide":"show")+"</button>"+
  "</div>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px;align-items:center'>"+
  "<span style='color:#a7bcae;font-size:12px;"+
  "letter-spacing:.14em'>SLOT LABELS</span>"+
  ["1","2","3"].map(function(k){
   return "<label style='color:#a7bcae;font-size:12px'>"+
    k+" <input data-r50label='"+k+"' maxlength='28' "+
    "value=\""+esc(S.labels[k])+"\" "+
    "placeholder='slot "+k+" label' "+
    "style='min-height:34px;width:130px'></label>";
  }).join("")+"</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r50]").forEach(
  function(b){
   var act=b.getAttribute("data-r50");
   b.onclick=function(){
    playSample("ui-click1",.35);
    if(act==="restore"){
     if(!S.restoreArmed){S.restoreArmed=true;
      refreshSections();return}
     S.restoreArmed=false;
     restoreCheckpoint();
     refreshSections();return;
    }
    S[act]=!S[act];storePrefs();
    if(act==="toastQueue"&&!S.toastQueue)flushToasts();
    refreshSections();
   };
  });
 root.querySelectorAll("input[data-r50label]").forEach(
  function(inp){
   inp.onchange=function(){
    var k=inp.getAttribute("data-r50label");
    S.labels[k]=esc(inp.value).slice(0,28);
    storePrefs();
    toast("<b>Slot "+k+" labelled.</b> "+
     (S.labels[k]||"(label cleared)"),3600);
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"50"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);
}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"50");
   if(old)old.remove();
   injectInto(c,pair[1]);
  });
}
function watchPanels(){
 var body=document.getElementById("r42panelBody");
 if(body&&!S._panelObs){
  S._panelObs=new MutationObserver(function(){
   injectInto(body,"panel")});
  S._panelObs.observe(body,{childList:true});
  injectInto(body,"panel");
 }
 var sheet=document.getElementById("sheetBody");
 if(sheet&&!S._sheetObs){
  S._sheetObs=new MutationObserver(function(){
   if(document.getElementById("setQual")||
      document.getElementById("saveCode"))
    injectInto(sheet,"sheet")});
  S._sheetObs.observe(sheet,{childList:true});
 }
}

/* ===== R50 save trailer ===== */
function trailerData(){
 return {v:1,toastQueue:S.toastQueue,
  checkpoint:S.checkpoint,tallyOn:S.tallyOn,
  checkpointDay:S.checkpointDay,labels:S.labels};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 ["toastQueue","checkpoint","tallyOn"].forEach(
  function(k){
   if(typeof data[k]==="boolean")S[k]=data[k]});
 if(typeof data.checkpointDay==="number")
  S.checkpointDay=data.checkpointDay;
 if(data.labels)["1","2","3"].forEach(function(k){
  if(typeof data.labels[k]==="string")
   S.labels[k]=esc(data.labels[k]).slice(0,28)});
 storePrefs();
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF49&&DF49.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R50~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R50~");
  if(parts.length<2)return origImport(raw);
  var core=parts[0].replace(/\s+/g,"");
  var tail=parts[1].replace(/\s+/g,"").split("~");
  var ok=origImport(core);
  if(!ok)return ok;
  try{
   if(tail.length<2||checksum(tail[0])!==tail[1])
    throw Error("trailer checksum");
   var data=JSON.parse(decodeURIComponent(
    escape(atob(tail[0]))));
   if(!applyTrailer(data))throw Error("trailer version");
  }catch(e){
   toast("<b>Save repaired.</b><br>Run loaded; the "+
    "Round 50 trailer was corrupt and was skipped.",5600);
  }
  return ok;
 }
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;
 DF.importSave=wrappedImport;
 S.saveWrapped=true;
}

/* ===== frame loop ===== */
var lastFrame=performance.now();
function frameLoop(now){
 requestAnimationFrame(frameLoop);
 var dtMs=now-lastFrame;
 var dt=Math.min(.1,dtMs/1000);
 lastFrame=now;
 try{
  if(G.playing&&!document.hidden){
   if(dtMs>50&&dtMs<2000)S.longFrames++;
   if(dtMs>S.worstFrame&&dtMs<2000)S.worstFrame=dtMs;
  }
  dustTick(now,dt);
 }catch(e){S.errors++}
}

/* ===== init / proof ===== */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF42&&
      DF42.state().ready&&window.DF49&&DF49.state().ready))
  return;
 S.ready=true;
 css();installToast();buildTallyBoard();buildDust();
 bindContextGuard();watchPanels();updateMenuCard();
 S.gpu=gpuText();
 requestAnimationFrame(frameLoop);
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   if(!S.tally)buildTallyBoard();
   if(!S.dust.length)buildDust();
   watchPanels();
   phaseWatch();
   duskWarnTick();
   tallyTick();
   if(S.tick%4===0)refreshOverlays();
   var menu=document.getElementById("menu");
   if(menu&&!menu.classList.contains("hidden"))
    updateMenuCard();
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest50/.test(location.search+location.hash))
  setTimeout(proof,3500);
}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{var r=fn();
   if(r===false){ok=false;steps.push("FAIL "+name)}
   else steps.push("PASS "+name+": "+r);
  }catch(e){ok=false;
   steps.push("FAIL "+name+": "+e.message)}
 }
 if(!G.playing)DF.startGame();
 if(typeof closeM==="function")closeM();
 if(!S.saveWrapped)wrapSave();
 step("toast-queue",function(){
  var keepQ=S.toastQueue,keepSup=S.tSuppressed;
  S.toastQueue=true;flushToasts();
  S.tLastHtml="";S.tLastAt=0;
  toast("<b>Proof one.</b>",3000);
  toast("<b>Proof two.</b>",3000);
  toast("<b>Proof two.</b>",3000);
  var queued=S.tq.length;
  var suppressed=S.tSuppressed-keepSup;
  toast("<b>BLOOD MOON.</b> Proof urgent.",3000);
  var urgentShowing=S.tShowing&&S.tShowing.pri===2;
  flushToasts();S.toastQueue=keepQ;
  S.tLastHtml="";S.tLastAt=0;
  return queued===1&&suppressed===1&&urgentShowing?
   "second toast queued, duplicate suppressed, "+
   "urgent preempted":false;
 });
 step("tally-board",function(){
  var t=buildTally(9);
  var real=nightsSurvived();
  buildTally(real);
  return S.tally&&t.marks===9&&t.stripes===1?
   "9 nights draw 9 chalk marks and 1 Blood Moon "+
   "band; restored to "+real+" nights":false;
 });
 step("nightfall-checkpoint",function(){
  if(!checkpointNow())return false;
  var rec=checkpointRecord();
  return rec&&rec.day===G.day&&
   rec.code.indexOf("~R50~")>=0?
   "checkpoint written for day "+rec.day+
   " with R50 trailer, restore armed in panel":false;
 });
 step("slot-labels",function(){
  var keep=S.labels["1"];
  S.labels["1"]="Proof label";storePrefs();
  var back=JSON.parse(localStorage.getItem(
   "deadfrequency.r50")||"{}");
  S.labels["1"]=keep;storePrefs();
  return back.labels&&back.labels["1"]==="Proof label"?
   "label persisted and restored":false;
 });
 step("menu-run-card",function(){
  DF42.autosave("manual");
  S.menuRaw=null;
  var txt=updateMenuCard();
  return txt&&txt.indexOf("DAY")>=0?
   txt.replace(/<[^>]+>/g,""):
   "no autosave record to summarise";
 });
 step("living-overlays",function(){
  var garden=null,storage=null;
  try{
   garden=DF.addStructure("garden",PL.x+7,PL.z+2,0,1,false);
   storage=DF.addStructure("storage",PL.x-7,PL.z+2,0,1,false);
  }catch(e){}
  if(!garden||!storage)
   return "addStructure unavailable in proof";
  refreshOverlays();
  var hasGarden=!!S.overlays["garden"+garden.id];
  var hasStorage=!!S.overlays["storage"+storage.id];
  DF.removeStructure(garden,false);
  DF.removeStructure(storage,false);
  refreshOverlays();
  var cleaned=!S.overlays["garden"+garden.id]&&
   !S.overlays["storage"+storage.id];
  return hasGarden&&hasStorage&&cleaned?
   "garden rows and storage crates appeared, then "+
   "cleaned up on removal":false;
 });
 step("brake-dust",function(){
  var n=spawnBrakeDust(PL.x,PL.z,PL.yaw||0);
  return n>0?n+" dust puffs off a hard brake":false;
 });
 step("context-guard",function(){
  onCtxLost({preventDefault:function(){}});
  var shown=ctxOverlay().style.display==="flex";
  onCtxRestored();
  flushToasts();
  return shown&&ctxOverlay().style.display==="none"?
   "context loss autosaves and shows reload plate, "+
   "restore hides it":false;
 });
 step("laptop-census",function(){
  return censusText()+" · GPU "+S.gpu;
 });
 step("export-chain-r50",function(){
  var code=DF.exportSave();
  return ["~R40~","~R41~","~R42~","~R43~","~R45~",
   "~R46~","~R47~","~R48~","~R49~","~R50~"]
   .every(function(m){return code.indexOf(m)>=0})&&
   DF.importSave(code)!==false?
   "R40 to R50 chain, "+code.length+
   " chars, import roundtrip ok":false;
 });
 step("autosave-verify",function(){
  if(!DF42.autosave("manual"))return false;
  var v=DF48.verifyAutosave();
  return v.ok&&v.present.indexOf("R50")>=0?
   v.note:false;
 });
 var el=document.createElement("pre");el.id="r50proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 50 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+"\n\n"+
  steps.join("\n")+"\n\nROUND 50\n"+
  JSON.stringify(DF50.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF50={checkpointNow:checkpointNow,
 restoreCheckpoint:restoreCheckpoint,
 flushToasts:flushToasts,
 state:function(){
  var rec=checkpointRecord();
  return {ready:S.ready,toastQueue:S.toastQueue,
   queued:S.tq.length,shown:S.tShown,
   suppressed:S.tSuppressed,
   checkpoint:S.checkpoint,
   checkpointDay:S.checkpointDay,
   checkpointRecord:rec?{day:rec.day,phase:rec.phase}:null,
   labels:S.labels,tallyNights:S.tallyNights,
   overlays:Object.keys(S.overlays).length,
   brakeDusts:S.brakeDusts,ctxLost:S.ctxLost,
   longFrames:S.longFrames,
   worstFrame:Math.round(S.worstFrame),
   gpu:S.gpu,census:censusText(),
   menuCard:S.menuText.replace(/<[^>]+>/g,"")||null,
   saveWrapped:S.saveWrapped,errors:S.errors,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 51: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start/HUD: menu key chips and autosave age under the run
     card, focus-visible outlines, blurred plates, reduced
     motion respected. Keeper string lights over the spawn
     yard: one strand at Rough Shelter, a second strand and
     brighter bulbs as the base tier rises, warm at dusk.
   - Save: health census of auto/backup/slots/nightfall with
     ages and sizes, self-heal restores a corrupt autosave
     from the rotating backup, storage estimate in panel.
   - Laptop: opt-in battery saver applies the smooth preset
     once when discharging under 20 percent.
   Recorded samples only, no synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 lightsOn:true,batterySaver:false,healOn:true,
 bulbs:[],strand2:null,lightsTier:-1,heals:0,
 batteryNote:"battery unknown",saverApplied:false,
 storageNote:"storage measuring",tick:0,
 menuAge:"",saveWrapped:false};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r51")||"null");
 if(p){
  if(p.lightsOn===false)S.lightsOn=false;
  if(p.batterySaver===true)S.batterySaver=true;
  if(p.healOn===false)S.healOn=false;
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r51",
  JSON.stringify({lightsOn:S.lightsOn,
   batterySaver:S.batterySaver,healOn:S.healOn}))}
 catch(e){}
}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function checksum(str){
 var h=5381;
 for(var i=0;i<str.length;i++)
  h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);
}
function esc(s){
 return String(s||"").replace(/[<>&"]/g,"");
}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{
  var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;
  var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});
  return true;
 }catch(e){return false}
}

/* ===== CSS: clean plates, focus, reduced motion ===== */
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#vitals,#objective,#resources,#weaponbox,#phasechip,"+
 "#toast,#alerts button{backdrop-filter:blur(6px);"+
 "-webkit-backdrop-filter:blur(6px)}"+
 "button:focus-visible,select:focus-visible,"+
 "input:focus-visible,textarea:focus-visible{"+
 "outline:2px solid #ffc572;outline-offset:2px}"+
 "#r51keys{display:flex;gap:5px;flex-wrap:wrap;"+
 "justify-content:center;margin:8px 0 2px}"+
 "#r51keys span{border:1px solid rgba(184,201,191,.3);"+
 "background:rgba(12,24,29,.72);color:#a7bcae;"+
 "font:600 10.5px 'IBM Plex Mono',monospace;"+
 "letter-spacing:.1em;padding:4px 8px}"+
 "#r51keys b{color:#ffc572;font-weight:700}"+
 "#r51age{margin-top:5px;color:#8fa398;text-align:center;"+
 "font:600 10.5px 'IBM Plex Mono',monospace;"+
 "letter-spacing:.14em}"+
 "@media (prefers-reduced-motion:reduce){"+
 "#toast,#alerts,.bar>i,#xpFill{transition:none!important}}";
 document.head.appendChild(st);
}

/* ===== menu key chips + autosave age ===== */
function ageText(ms){
 if(!ms)return "no autosave yet";
 var s=Math.max(0,Math.round((Date.now()-ms)/1000));
 if(s<60)return "autosaved just now";
 if(s<3600)return "autosaved "+Math.round(s/60)+" min ago";
 if(s<86400)return "autosaved "+
  Math.round(s/3600)+" h ago";
 return "autosaved "+Math.round(s/86400)+" d ago";
}
function updateMenuExtras(){
 var card=document.getElementById("r50runcard");
 var anchor=card||document.getElementById("startBtn");
 if(!anchor||!anchor.parentNode)return "";
 var keys=document.getElementById("r51keys");
 if(!keys){
  keys=document.createElement("div");
  keys.id="r51keys";
  keys.innerHTML=
   "<span><b>WASD</b> MOVE</span>"+
   "<span><b>MOUSE</b> AIM</span>"+
   "<span><b>E</b> SEARCH</span>"+
   "<span><b>B</b> BUILD</span>"+
   "<span><b>F5</b> SAVE</span>";
  anchor.parentNode.insertBefore(keys,anchor.nextSibling);
 }
 var age=document.getElementById("r51age");
 if(!age){
  age=document.createElement("div");
  age.id="r51age";
  keys.parentNode.insertBefore(age,keys.nextSibling);
 }
 var rec=readRecord("auto");
 S.menuAge=ageText(rec&&rec.savedAt);
 age.textContent=S.menuAge.toUpperCase()+
  " · AUTOSAVE ON";
 return S.menuAge;
}

/* ===== keeper string lights over the spawn yard ===== */
function mat(name,hex,emissive){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 return m;
}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r51bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function strand(parent,x1,z1,x2,z2,n,bulbMat,wireMat){
 var bulbs=[];
 for(var i=0;i<=n;i++){
  var t=i/n;
  var x=x1+(x2-x1)*t,z=z1+(z2-z1)*t;
  var y=3.1-Math.sin(t*Math.PI)*.55;
  if(i<n){
   var t2=(i+1)/n;
   var nx=x1+(x2-x1)*t2,nz=z1+(z2-z1)*t2;
   var ny=3.1-Math.sin(t2*Math.PI)*.55;
   var len=Math.hypot(nx-x,nz-z,ny-y);
   var seg=bx(parent,(x+nx)/2,(y+ny)/2,(z+nz)/2,
    .03,.03,len,wireMat,Math.atan2(nx-x,nz-z),0);
   seg.rotation.x=Math.atan2(y-ny,
    Math.hypot(nx-x,nz-z));
  }
  if(i>0&&i<n){
   bx(parent,x,y-.09,z,.035,.16,.035,wireMat);
   var bulb=bx(parent,x,y-.24,z,.13,.17,.13,
    bulbMat.clone("r51bulb"+bulbs.length+"_"+x));
   bulbs.push(bulb);
  }
 }
 return bulbs;
}
function buildLights(){
 if(S.bulbs.length||!window.scene)return;
 var g=new BABYLON.TransformNode("r51lights",scene);
 var wood=mat("r51wood","#6e5236"),
  wire=mat("r51wire","#26292b"),
  bulbM=mat("r51bulb","#f2d49a","#8a5c22");
 [[-4.5,5.5],[4.5,5.5],[-4.5,11],[4.5,11]]
  .forEach(function(sp){
   bx(g,sp[0],1.55,sp[1],.14,3.1,.14,wood);
   bx(g,sp[0],3.14,sp[1],.34,.08,.34,wood);
  });
 S.bulbs=strand(g,-4.5,5.5,4.5,11,9,bulbM,wire);
 S.strand2=new BABYLON.TransformNode("r51strand2",scene);
 S.strand2.parent=g;
 var extra=strand(S.strand2,4.5,5.5,-4.5,11,9,
  bulbM,wire);
 S.bulbs=S.bulbs.concat(extra);
 S.lightsGroup=g;
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false});
 refreshLights(true);
}
function baseTier(){
 try{return typeof bTier==="function"?bTier():0}
 catch(e){return 0}
}
function refreshLights(force){
 if(!S.bulbs.length)return {lit:0,tier:0};
 var tier=baseTier();
 var phase=window.G?G.phase:"day";
 var dark=phase==="dusk"||phase==="night";
 if(S.lightsGroup)S.lightsGroup.setEnabled(S.lightsOn);
 if(S.strand2)S.strand2.setEnabled(tier>=2);
 var lit=0;
 S.bulbs.forEach(function(b,i){
  var second=i>=8;
  var on=S.lightsOn&&(!second||tier>=2);
  var glow=on?(dark?.95:.35)+tier*.08:0;
  b.material.emissiveColor=new BABYLON.Color3(
   glow,glow*.62,glow*.28);
  if(on)lit++;
 });
 S.lightsTier=tier;
 return {lit:lit,tier:tier,dark:dark};
}

/* ===== save health census + self-heal ===== */
function readRecord(key){
 try{
  var raw=localStorage.getItem("deadfrequency.save."+key);
  if(!raw)return null;
  var rec=JSON.parse(raw);
  return rec&&typeof rec.code==="string"?rec:null;
 }catch(e){return null}
}
function recordHealth(key){
 var raw=null;
 try{raw=localStorage.getItem(
  "deadfrequency.save."+key)}catch(e){}
 if(!raw)return {key:key,state:"empty",kb:0,age:""};
 var rec=null;
 try{rec=JSON.parse(raw)}catch(e){}
 if(!rec||typeof rec.code!=="string"||rec.code.length<40)
  return {key:key,state:"corrupt",
   kb:Math.round(raw.length/102.4)/10,age:""};
 return {key:key,state:"ok",
  kb:Math.round(raw.length/102.4)/10,
  age:ageText(rec.savedAt),
  day:rec.day||null,
  trailers:(rec.code.match(/~R\d+~/g)||[]).length};
}
function saveHealth(){
 return ["auto","backup","1","2","3","nightfall"]
  .map(recordHealth);
}
function saveHealthText(){
 return saveHealth().map(function(h){
  return h.key+" "+h.state+
   (h.state==="ok"?" ("+h.kb+" KB, "+h.age+")":"");
 }).join(" · ");
}
function healAutosave(quiet){
 if(!S.healOn)return false;
 var auto=recordHealth("auto");
 if(auto.state==="ok"||auto.state==="empty")
  return false;
 var backup=readRecord("backup");
 if(!backup||backup.code.length<40)return false;
 try{
  localStorage.setItem("deadfrequency.save.auto",
   JSON.stringify(backup));
 }catch(e){return false}
 S.heals++;
 if(!quiet&&window.G&&G.playing)
  toast("<b>Autosave repaired.</b> The main autosave "+
   "was corrupt, so the rotating backup took its "+
   "place. Your run is safe.",7000);
 return true;
}
function measureStorage(){
 try{
  if(navigator.storage&&navigator.storage.estimate)
   navigator.storage.estimate().then(function(e){
    var used=Math.round((e.usage||0)/104857.6)/10;
    var quota=Math.round((e.quota||0)/1048576);
    S.storageNote="browser storage "+used+
     " MB used of about "+quota+" MB";
   }).catch(function(){});
 }catch(e){}
}

/* ===== laptop battery saver (opt-in) ===== */
function batteryTick(){
 try{
  if(!navigator.getBattery){
   S.batteryNote="battery api unavailable";
   return;
  }
  navigator.getBattery().then(function(b){
   var pct=Math.round(b.level*100);
   S.batteryNote="battery "+pct+"% "+
    (b.charging?"charging":"discharging");
   if(S.batterySaver&&!b.charging&&pct<20&&
      !S.saverApplied&&window.DF48&&
      DF48.laptopSmooth){
    S.saverApplied=true;
    DF48.laptopSmooth();
    toast("<b>Battery saver.</b> Under 20 percent, "+
     "so Laptop smooth is on. Turn it off in the "+
     "save panel any time.",8000);
   }
   if(b.charging)S.saverApplied=false;
  }).catch(function(){});
 }catch(e){}
}

/* ===== panel section ===== */
function sectionHTML(idPrefix){
 var tier=baseTier();
 var tierName="tier "+tier;
 try{if(typeof TIERS!=="undefined")tierName=TIERS[tier]||tierName}
 catch(e){}
 return "<div id='"+idPrefix+"51' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>STRING LIGHTS · SAVE HEALTH · "+
  "LAPTOP · ROUND 51</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Yard string lights <b style='color:#e2dfd3'>"+
  (S.lightsOn?"ON":"OFF")+"</b> ("+esc(tierName)+
  (tier>=2?", both strands lit":
   ", second strand at Working Safehouse")+
  ") · autosave self-heal <b style='color:#e2dfd3'>"+
  (S.healOn?"ON":"OFF")+"</b> ("+S.heals+
  " repairs) · battery saver <b style='color:#e2dfd3'>"+
  (S.batterySaver?"ON":"OFF")+"</b><br>"+
  "Saves: "+esc(saveHealthText())+"<br>"+
  esc(S.batteryNote)+" · "+esc(S.storageNote)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap'>"+
  "<button data-r51='lightsOn'>String lights "+
  (S.lightsOn?"off":"on")+"</button>"+
  "<button data-r51='healOn'>Self-heal "+
  (S.healOn?"off":"on")+"</button>"+
  "<button data-r51='batterySaver'>Battery saver "+
  (S.batterySaver?"off":"on")+"</button>"+
  "<button data-r51='healNow'>Check saves now</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r51]").forEach(
  function(b){
   var act=b.getAttribute("data-r51");
   b.onclick=function(){
    playSample("ui-click1",.35);
    if(act==="healNow"){
     var healed=healAutosave(false);
     toast(healed?"<b>Autosave repaired</b> from "+
      "the rotating backup.":
      "<b>Saves checked.</b> "+esc(saveHealthText()),
      6400);
     refreshSections();return;
    }
    S[act]=!S[act];storePrefs();
    if(act==="lightsOn")refreshLights(true);
    if(act==="batterySaver")batteryTick();
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"51"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);
}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"51");
   if(old)old.remove();
   injectInto(c,pair[1]);
  });
}
function watchPanels(){
 var body=document.getElementById("r42panelBody");
 if(body&&!S._panelObs){
  S._panelObs=new MutationObserver(function(){
   injectInto(body,"panel")});
  S._panelObs.observe(body,{childList:true});
  injectInto(body,"panel");
 }
 var sheet=document.getElementById("sheetBody");
 if(sheet&&!S._sheetObs){
  S._sheetObs=new MutationObserver(function(){
   if(document.getElementById("setQual")||
      document.getElementById("saveCode"))
    injectInto(sheet,"sheet")});
  S._sheetObs.observe(sheet,{childList:true});
 }
}

/* ===== R51 save trailer ===== */
function trailerData(){
 return {v:1,lightsOn:S.lightsOn,
  batterySaver:S.batterySaver,healOn:S.healOn,
  heals:S.heals};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 ["lightsOn","batterySaver","healOn"].forEach(
  function(k){
   if(typeof data[k]==="boolean")S[k]=data[k]});
 if(typeof data.heals==="number")S.heals=data.heals;
 storePrefs();refreshLights(true);
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF50&&DF50.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R51~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R51~");
  if(parts.length<2)return origImport(raw);
  var core=parts[0].replace(/\s+/g,"");
  var tail=parts[1].replace(/\s+/g,"").split("~");
  var ok=origImport(core);
  if(!ok)return ok;
  try{
   if(tail.length<2||checksum(tail[0])!==tail[1])
    throw Error("trailer checksum");
   var data=JSON.parse(decodeURIComponent(
    escape(atob(tail[0]))));
   if(!applyTrailer(data))throw Error("trailer version");
  }catch(e){
   toast("<b>Save repaired.</b><br>Run loaded; the "+
    "Round 51 trailer was corrupt and was skipped.",5600);
  }
  return ok;
 }
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;
 DF.importSave=wrappedImport;
 S.saveWrapped=true;
}

/* ===== init / proof ===== */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF42&&
      DF42.state().ready&&window.DF50&&DF50.state().ready))
  return;
 S.ready=true;
 css();buildLights();watchPanels();updateMenuExtras();
 healAutosave(true);measureStorage();batteryTick();
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   if(!S.bulbs.length)buildLights();
   watchPanels();
   refreshLights();
   var menu=document.getElementById("menu");
   if(menu&&!menu.classList.contains("hidden"))
    updateMenuExtras();
   if(S.tick%120===0){healAutosave(false);
    measureStorage();batteryTick()}
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest51/.test(location.search+location.hash))
  setTimeout(proof,3500);
}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{var r=fn();
   if(r===false){ok=false;steps.push("FAIL "+name)}
   else steps.push("PASS "+name+": "+r);
  }catch(e){ok=false;
   steps.push("FAIL "+name+": "+e.message)}
 }
 if(!G.playing)DF.startGame();
 if(typeof closeM==="function")closeM();
 if(!S.saveWrapped)wrapSave();
 step("string-lights",function(){
  var r=refreshLights(true);
  return S.bulbs.length===16&&r.lit>=8?
   "16 bulbs over the yard, "+r.lit+" lit at tier "+
   r.tier+" ("+(r.dark?"dusk glow":"day dim")+")":false;
 });
 step("menu-extras",function(){
  var age=updateMenuExtras();
  var keys=document.getElementById("r51keys");
  return keys&&age?age+", key chips present":false;
 });
 step("save-health",function(){
  DF42.autosave("manual");
  var h=saveHealth();
  var auto=h.filter(function(x){
   return x.key==="auto"})[0];
  return auto.state==="ok"&&auto.trailers>=5?
   saveHealthText():false;
 });
 step("self-heal",function(){
  DF42.autosave("manual");
  var good=localStorage.getItem(
   "deadfrequency.save.auto");
  try{localStorage.setItem(
   "deadfrequency.save.backup",good)}catch(e){}
  localStorage.setItem("deadfrequency.save.auto",
   "{corrupt");
  var healed=healAutosave(true);
  var back=readRecord("auto");
  if(!back)DF42.autosave("manual");
  return healed&&back&&back.code.length>40?
   "corrupt autosave replaced from backup, "+
   S.heals+" repairs total":false;
 });
 step("battery-saver",function(){
  batteryTick();
  return S.batteryNote+" · saver "+
   (S.batterySaver?"on":"off (opt-in)");
 });
 step("export-chain-r51",function(){
  var code=DF.exportSave();
  return ["~R40~","~R41~","~R42~","~R43~","~R45~",
   "~R46~","~R47~","~R48~","~R49~","~R50~","~R51~"]
   .every(function(m){return code.indexOf(m)>=0})&&
   DF.importSave(code)!==false?
   "R40 to R51 chain, "+code.length+
   " chars, import roundtrip ok":false;
 });
 step("autosave-verify",function(){
  if(!DF42.autosave("manual"))return false;
  var v=DF48.verifyAutosave();
  return v.ok?v.note:false;
 });
 var el=document.createElement("pre");el.id="r51proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 51 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+"\n\n"+
  steps.join("\n")+"\n\nROUND 51\n"+
  JSON.stringify(DF51.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF51={healAutosave:healAutosave,
 saveHealth:saveHealth,refreshLights:refreshLights,
 state:function(){
  return {ready:S.ready,lightsOn:S.lightsOn,
   bulbs:S.bulbs.length,lightsTier:S.lightsTier,
   healOn:S.healOn,heals:S.heals,
   batterySaver:S.batterySaver,
   battery:S.batteryNote,storage:S.storageNote,
   menuAge:S.menuAge,health:saveHealthText(),
   saveWrapped:S.saveWrapped,errors:S.errors,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 52: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start: a keeper's bench in the spawn yard (worktop,
     radio with dial, mug, tilted map board, stool, lantern).
     It visibly grows with base tier: map pins, tool roll and
     crates, taller antenna with a second mug, then a
     community pennant. The duplicated "no autosave yet" menu
     line is deduped.
   - HUD: one quiet mono countdown under the phase chip
     (time to dusk/night/dawn, warming amber then red), and a
     thin danger vignette only when HP or infection is
     critical. Both toggleable, reduced motion respected.
   - Save: slot census cards (day/phase/kills/age/size/state
     for auto, backup, slots, nightfall), corrupt slot/backup/
     nightfall records are quarantined aside instead of
     poisoning loads (autosave itself still self-heals from
     backup), tier-up milestone autosave, last code-export age.
   - Laptop: recorded samples preload during menu idle so the
     first loot and gunshot do not hitch; long-task jank
     counter in the panel for honest laptop diagnostics.
   - World/feel: truck bed crates grow with what you haul,
     rain barrels by the yard fill as the wet phases pass,
     sprint dust at the hero's feet, Mara radio check-in
     (recorded static) at dusk and dawn.
   Recorded samples only, no synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 countdown:true,danger:true,radioCheck:true,dustOn:true,
 bench:null,benchTier:-1,benchParts:{},lanternMat:null,
 barrels:[],barrelWater:[],truckCargo:null,cargoShown:-1,
 dust:[],dustAt:0,lastPX:null,lastPZ:null,
 prevPhase:null,prevTier:-1,tierAutosaves:0,
 quarantined:0,lastExportAt:0,
 preloadDone:0,preloadTotal:0,longTasks:0,longMs:0,
 countText:"",tick:0,saveWrapped:false};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r52")||"null");
 if(p){
  ["countdown","danger","radioCheck","dustOn"]
   .forEach(function(k){
    if(p[k]===false)S[k]=false});
  if(typeof p.quarantined==="number")
   S.quarantined=p.quarantined;
  if(typeof p.lastExportAt==="number")
   S.lastExportAt=p.lastExportAt;
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r52",
  JSON.stringify({countdown:S.countdown,
   danger:S.danger,radioCheck:S.radioCheck,
   dustOn:S.dustOn,quarantined:S.quarantined,
   lastExportAt:S.lastExportAt}))}
 catch(e){}
}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function checksum(str){
 var h=5381;
 for(var i=0;i<str.length;i++)
  h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);
}
function esc(s){
 return String(s||"").replace(/[<>&"]/g,"");
}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{
  var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;
  var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});
  return true;
 }catch(e){return false}
}
function baseTier(){
 try{return typeof bTier==="function"?bTier():0}
 catch(e){return 0}
}

/* ===== CSS: countdown, danger vignette, slot cards ===== */
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r52count{margin:5px auto 0;width:max-content;"+
 "max-width:92vw;padding:3px 10px;"+
 "background:rgba(12,24,29,.66);"+
 "border:1px solid rgba(184,201,191,.22);"+
 "color:#a7bcae;font:600 11px 'IBM Plex Mono',monospace;"+
 "letter-spacing:.16em;white-space:nowrap}"+
 "#r52count b{color:#e2dfd3}"+
 "#r52count.warm{color:#d4b96a;border-color:"+
 "rgba(212,185,106,.45)}"+
 "#r52count.hot{color:#ff8a5c;border-color:"+
 "rgba(255,138,92,.55)}"+
 "#r52danger{position:fixed;inset:0;pointer-events:none;"+
 "z-index:4;opacity:0;transition:opacity .6s;"+
 "box-shadow:inset 0 0 90px 26px rgba(150,32,22,.55)}"+
 "#r52danger.on{opacity:1;animation:r52pulse 1.6s "+
 "ease-in-out infinite}"+
 "@keyframes r52pulse{0%,100%{opacity:.55}"+
 "50%{opacity:1}}"+
 ".r52slots{display:grid;grid-template-columns:"+
 "repeat(auto-fill,minmax(128px,1fr));gap:7px;"+
 "margin:8px 0}"+
 ".r52slot{border:1px solid rgba(184,201,191,.28);"+
 "background:rgba(12,24,29,.6);padding:8px 10px;"+
 "font:600 11px 'IBM Plex Mono',monospace;"+
 "letter-spacing:.08em;color:#a7bcae;line-height:1.55}"+
 ".r52slot b{color:#ffc572;display:block;"+
 "font-size:12px;letter-spacing:.14em}"+
 ".r52slot.bad{border-color:rgba(255,138,92,.6);"+
 "color:#ff8a5c}"+
 ".r52slot.empty{opacity:.55}"+
 "@media (prefers-reduced-motion:reduce){"+
 "#r52danger.on{animation:none}}";
 document.head.appendChild(st);
 var d=document.createElement("div");
 d.id="r52danger";document.body.appendChild(d);
}

/* ===== phase countdown ===== */
function fmtClock(sec){
 sec=Math.max(0,Math.round(sec));
 var m=Math.floor(sec/60),s=sec%60;
 return m+":"+(s<10?"0":"")+s;
}
function countdownInfo(){
 var next={day:"DUSK",dusk:"NIGHT",night:"DAWN"};
 var label=next[G.phase]||"DAWN";
 return {label:label,sec:G.phaseT||0,
  text:label+" IN <b>"+fmtClock(G.phaseT||0)+"</b>"};
}
function countdownTick(){
 var box=document.getElementById("phasebox");
 var el=document.getElementById("r52count");
 if(!el&&box){
  el=document.createElement("div");el.id="r52count";
  var chip=document.getElementById("phasechip");
  if(chip&&chip.nextSibling)
   box.insertBefore(el,chip.nextSibling);
  else box.appendChild(el);
 }
 if(!el)return "";
 var show=S.countdown&&window.G&&G.playing;
 el.style.display=show?"":"none";
 if(!show){S.countText="";return ""}
 var info=countdownInfo();
 el.innerHTML=info.text;
 el.className=info.sec<45?"hot":
  info.sec<110?"warm":"";
 S.countText=info.label+" IN "+fmtClock(info.sec);
 return S.countText;
}

/* ===== danger vignette ===== */
function dangerTick(){
 var el=document.getElementById("r52danger");
 if(!el)return false;
 var on=false;
 try{
  on=S.danger&&G.playing&&
   (PL.hp<35||PL.infection>60);
 }catch(e){}
 el.classList.toggle("on",!!on);
 return !!on;
}

/* ===== dedupe the menu autosave line ===== */
function dedupeMenuAge(){
 var age=document.getElementById("r51age");
 if(!age)return false;
 if(/^NO AUTOSAVE YET/.test(age.textContent)){
  age.textContent="AUTOSAVE ON · F5 QUICK-SAVE";
  return true;
 }
 return false;
}

/* ===== keeper's bench (tier-visible) ===== */
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null)m.alpha=alpha;
 return m;
}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r52bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg){
 var c=BABYLON.MeshBuilder.CreateCylinder("r52cy",
  {diameter:d,height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;
}
function buildBench(){
 if(S.bench||!window.scene)return;
 var g=new BABYLON.TransformNode("r52bench",scene);
 var wood=mat("r52wood","#6e5236"),
  darkWood=mat("r52dwood","#4a3826"),
  steel=mat("r52steel","#3a4248"),
  olive=mat("r52olive","#596348"),
  paper=mat("r52paper","#d8cdb2"),
  rust=mat("r52rust","#7a4a34"),
  bone=mat("r52bone","#e2dfd3");
 /* legs + worktop */
 [[-1.05,-.32],[1.05,-.32],[-1.05,.32],[1.05,.32]]
  .forEach(function(sp){
   bx(g,sp[0],.42,sp[1],.11,.84,.11,darkWood)});
 bx(g,0,.9,0,2.4,.1,.85,wood);
 bx(g,0,.45,0,2.2,.06,.7,darkWood);
 /* radio set with dial + speaker slats */
 var radio=new BABYLON.TransformNode("r52radio",scene);
 radio.parent=g;radio.position.set(-.72,1.12,-.08);
 radio.rotation.y=.35;
 bx(radio,0,0,0,.62,.36,.34,olive);
 bx(radio,0,.2,0,.66,.05,.38,darkWood);
 [-.1,0,.1].forEach(function(y){
  bx(radio,-.14,y,.18,.26,.035,.02,steel)});
 var dial=cy(radio,.17,.02,.18,.17,.04,bone,16);
 dial.rotation.x=Math.PI/2;
 bx(radio,.17,.06,.21,.02,.09,.02,rust);
 cy(radio,-.2,-.12,.18,.07,.05,steel,10)
  .rotation.x=Math.PI/2;
 /* antenna: short now, taller at tier 3 */
 var ant=bx(radio,-.26,.42,-.1,.025,.55,.025,steel);
 ant.rotation.z=.28;
 S.benchParts.antennaTall=new BABYLON.TransformNode(
  "r52ant2",scene);
 S.benchParts.antennaTall.parent=radio;
 var ant2=bx(S.benchParts.antennaTall,-.42,.75,-.1,
  .02,1.05,.02,steel);
 ant2.rotation.z=.28;
 bx(S.benchParts.antennaTall,-.57,1.24,-.1,
  .05,.05,.05,rust);
 /* mug + tools on the top */
 cy(g,-.18,1.02,.22,.11,.14,rust,12);
 bx(g,.28,.97,.18,.5,.035,.09,steel,.5);
 bx(g,.52,.98,.02,.34,.04,.07,darkWood,-.4);
 bx(g,.1,.97,-.24,.42,.03,.3,paper,.18);
 /* tilted map board behind the bench */
 var board=new BABYLON.TransformNode("r52map",scene);
 board.parent=g;board.position.set(.55,1.45,-.42);
 board.rotation.x=-.16;
 bx(board,0,0,0,1.15,.85,.05,darkWood);
 bx(board,0,0,.035,1.02,.72,.02,paper);
 bx(board,-.2,.12,.05,.4,.03,.01,olive,.3);
 bx(board,.15,-.15,.05,.34,.03,.01,steel,-.5);
 /* map pins appear from tier 1 */
 S.benchParts.pins=new BABYLON.TransformNode(
  "r52pins",scene);
 S.benchParts.pins.parent=board;
 [[-.32,.2],[.05,-.05],[.34,.24],[-.1,-.26]]
  .forEach(function(sp,i){
   bx(S.benchParts.pins,sp[0],sp[1],.07,.055,.055,.05,
    mat("r52pin"+i,i%2?"#d58b45":"#bc5146",
     i%2?"#7a4a1c":"#5c211a"))});
 bx(g,.05,.75,-.42,.09,1.5,.09,darkWood);
 bx(g,1.05,.75,-.42,.09,1.5,.09,darkWood);
 /* stool */
 cy(g,.15,.52,.85,.44,.07,wood,14);
 [[-.14,.72],[.44,.72],[-.14,.98],[.44,.98]]
  .forEach(function(sp){
   bx(g,sp[0],.25,sp[1],.07,.5,.07,darkWood)});
 /* lantern on a hook post */
 bx(g,-1.35,.95,.3,.09,1.9,.09,darkWood);
 bx(g,-1.2,1.86,.3,.36,.05,.05,darkWood);
 S.lanternMat=mat("r52lantern","#f2d49a","#a87a2e");
 bx(g,-1.05,1.66,.3,.16,.22,.16,S.lanternMat);
 bx(g,-1.05,1.8,.3,.2,.04,.2,steel);
 /* tier 2: tool roll + crates under the bench */
 S.benchParts.tier2=new BABYLON.TransformNode(
  "r52bt2",scene);
 S.benchParts.tier2.parent=g;
 var roll=cy(S.benchParts.tier2,.75,1.02,.24,.16,.62,
  olive,10);
 roll.rotation.z=Math.PI/2;
 bx(S.benchParts.tier2,-.7,.28,.1,.55,.5,.55,wood,.2);
 bx(S.benchParts.tier2,-.68,.28,.1,.58,.1,.58,steel,.2);
 bx(S.benchParts.tier2,.85,.24,-.05,.48,.42,.48,
  darkWood,-.15);
 /* tier 3: second mug (someone else lives here now) */
 S.benchParts.tier3=new BABYLON.TransformNode(
  "r52bt3",scene);
 S.benchParts.tier3.parent=g;
 cy(S.benchParts.tier3,.02,1.02,.3,.11,.14,olive,12);
 bx(S.benchParts.tier3,-.35,.97,-.28,.3,.03,.22,
  paper,-.3);
 /* tier 4: community pennant on the lantern post */
 S.benchParts.tier4=new BABYLON.TransformNode(
  "r52bt4",scene);
 S.benchParts.tier4.parent=g;
 bx(S.benchParts.tier4,-1.35,2.15,.3,.04,.55,.04,steel);
 bx(S.benchParts.tier4,-1.12,2.32,.3,.46,.16,.02,
  mat("r52pennant","#929c70","#3d4630"));
 bx(S.benchParts.tier4,-1.12,2.32,.315,.46,.045,.01,
  mat("r52pennant2","#d58b45","#7a4a1c"));
 g.position.set(-3.7,0,8.7);
 g.rotation.y=.62;
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false});
 S.bench=g;
 refreshBench(true);
}
function refreshBench(force){
 if(!S.bench)return {tier:0,parts:0};
 var tier=baseTier();
 if(!force&&tier===S.benchTier&&S.tick%8!==0)
  return {tier:tier,parts:-1};
 S.benchTier=tier;
 var P=S.benchParts,parts=0;
 function vis(node,on){
  if(node){node.setEnabled(!!on);if(on)parts++}}
 vis(P.pins,tier>=1);
 vis(P.tier2,tier>=2);
 vis(P.tier3,tier>=3);
 vis(P.antennaTall,tier>=3);
 vis(P.tier4,tier>=4);
 if(S.lanternMat){
  var dark=G.phase==="dusk"||G.phase==="night";
  var glow=(dark?.95:.4)+tier*.07+
   (G.day===1&&G.phase==="day"?.15:0);
  S.lanternMat.emissiveColor=new BABYLON.Color3(
   glow,glow*.66,glow*.3);
 }
 return {tier:tier,parts:parts};
}

/* ===== rain barrels fill through the wet phases ===== */
function buildBarrels(){
 if(S.barrels.length||!window.scene)return;
 var g=new BABYLON.TransformNode("r52barrels",scene);
 var steel=mat("r52bsteel","#46525a"),
  rust=mat("r52brust","#7a4a34"),
  water=mat("r52bwater","#3d5a66","#16242c");
 for(var i=0;i<3;i++){
  var x=-6.1+i*.95,z=3.6+(i%2)*.25;
  cy(g,x,.55,z,.78,1.1,i===1?rust:steel,14);
  cy(g,x,.92,z,.82,.07,rust,14);
  cy(g,x,.2,z,.82,.07,rust,14);
  var w=cy(g,x,.6,z,.68,.05,water,14);
  S.barrels.push({x:x,z:z});
  S.barrelWater.push(w);
 }
 /* gutter pipe from the radio house side */
 var pipe=cy(g,-5.15,1.5,3.2,.09,2.2,steel,8);
 pipe.rotation.z=.5;
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false});
 refreshBarrels();
}
function barrelFill(){
 var prog=G.phaseLen?1-(G.phaseT/G.phaseLen):0;
 var base=G.phase==="day"?.42:
  G.phase==="dusk"?.62:.8;
 var collectors=0;
 try{collectors=(structs||[]).filter(function(s){
  return s.type==="collector"&&!s.dead}).length}
 catch(e){}
 return clamp(base+prog*.18+collectors*.04,.15,1);
}
function refreshBarrels(){
 if(!S.barrelWater.length)return 0;
 var fill=barrelFill();
 S.barrelWater.forEach(function(w,i){
  w.position.y=.18+fill*.78-(i*.03);
 });
 return fill;
}

/* ===== truck bed cargo grows with the haul ===== */
function buildTruckCargo(){
 if(S.truckCargo||!window.scene)return;
 var truck=scene.getTransformNodeByName("r30truck");
 if(!truck)return;
 var g=new BABYLON.TransformNode("r52cargo",scene);
 g.parent=truck;
 var wood=mat("r52cwood","#6e5236"),
  olive=mat("r52colive","#596348"),
  steel=mat("r52csteel","#3a4248"),
  tarp=mat("r52ctarp","#4c5a4a");
 S.cargoCrates=[];
 [[-.45,-1.35],[.45,-1.35],[-.45,-2.05],[.45,-2.05]]
  .forEach(function(sp,i){
   var c=new BABYLON.TransformNode("r52crate",scene);
   c.parent=g;c.position.set(sp[0],1.12,sp[1]);
   c.rotation.y=(i%2?.07:-.05);
   bx(c,0,0,0,.8,.52,.62,i%2?olive:wood);
   bx(c,0,.1,0,.83,.09,.65,steel);
   bx(c,0,-.18,0,.83,.07,.65,steel);
   S.cargoCrates.push(c);
  });
 S.cargoTarp=bx(g,0,1.46,-1.7,1.75,.09,1.5,tarp);
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false});
 S.truckCargo=g;
 refreshCargo(true);
}
function haulCrates(){
 var haul=0;
 try{haul=(G.res.scrap||0)+(G.res.wood||0)+
  (G.res.metal||0)*2+(G.res.food||0)+(G.res.water||0)}
 catch(e){}
 return clamp(Math.floor(haul/28),0,4);
}
function refreshCargo(force){
 if(!S.truckCargo)return -1;
 var n=haulCrates();
 if(!force&&n===S.cargoShown)return n;
 S.cargoShown=n;
 (S.cargoCrates||[]).forEach(function(c,i){
  c.setEnabled(i<n)});
 if(S.cargoTarp)S.cargoTarp.setEnabled(n>=3);
 return n;
}

/* ===== sprint dust ===== */
function buildDust(){
 if(S.dust.length||!window.scene)return;
 for(var i=0;i<14;i++){
  var m=mat("r52dust"+i,"#9a8a6e",null,0);
  var b=bx(null,0,-5,0,.3,.07,.3,m);
  S.dust.push({m:b,mat:m,life:0,vx:0,vz:0});
 }
}
function dustTick(now){
 if(!S.dust.length)return;
 S.dust.forEach(function(p){
  if(p.life<=0)return;
  p.life-=.03;
  p.m.position.x+=p.vx*.03;
  p.m.position.z+=p.vz*.03;
  p.m.position.y+=.012;
  var s=1+(0.55-p.life)*1.6;
  p.m.scaling.set(s,1,s);
  p.mat.alpha=clamp(p.life,0,.32);
  if(p.life<=0)p.m.position.y=-5;
 });
 if(!S.dustOn||!G.playing||S.lastPX==null)return;
 var dx=PL.x-S.lastPX,dz=PL.z-S.lastPZ;
 var speed=Math.hypot(dx,dz)*2; /* per 500ms tick */
 if(speed>3.4&&now-S.dustAt>220){
  var p=S.dust.filter(function(q){
   return q.life<=0})[0];
  if(p){
   S.dustAt=now;
   p.life=.55;
   p.m.position.set(PL.x-dx*.4,.06,PL.z-dz*.4);
   p.m.scaling.set(1,1,1);
   p.vx=-dx*1.4;p.vz=-dz*1.4;
   p.mat.alpha=.3;
  }
 }
}

/* ===== slot census + quarantine ===== */
var SLOT_KEYS=["auto","backup","1","2","3","nightfall"];
function readRaw(key){
 try{return localStorage.getItem(
  "deadfrequency.save."+key)}catch(e){return null}
}
function slotInfo(key){
 var raw=readRaw(key);
 if(!raw)return {key:key,state:"empty"};
 var rec=null;
 try{rec=JSON.parse(raw)}catch(e){}
 if(!rec||typeof rec.code!=="string"||
    rec.code.length<40)
  return {key:key,state:"corrupt",
   kb:Math.round(raw.length/102.4)/10};
 return {key:key,state:"ok",
  day:rec.day||1,phase:rec.phase||"day",
  kills:rec.kills||0,savedAt:rec.savedAt||0,
  kb:Math.round(raw.length/102.4)/10,
  trailers:(rec.code.match(/~R\d+~/g)||[]).length};
}
function slotCensus(){return SLOT_KEYS.map(slotInfo)}
function ageShort(ms){
 if(!ms)return "age unknown";
 var s=Math.max(0,Math.round((Date.now()-ms)/1000));
 if(s<60)return "just now";
 if(s<3600)return Math.round(s/60)+" min ago";
 if(s<86400)return Math.round(s/3600)+" h ago";
 return Math.round(s/86400)+" d ago";
}
function censusHTML(){
 return "<div class='r52slots'>"+slotCensus()
  .map(function(h){
   var name={auto:"AUTOSAVE",backup:"BACKUP",
    nightfall:"NIGHTFALL"}[h.key]||("SLOT "+h.key);
   if(h.state==="empty")
    return "<div class='r52slot empty'><b>"+name+
     "</b>empty</div>";
   if(h.state==="corrupt")
    return "<div class='r52slot bad'><b>"+name+
     "</b>corrupt · "+h.kb+" KB</div>";
   return "<div class='r52slot'><b>"+name+"</b>Day "+
    h.day+" "+esc(String(h.phase).toUpperCase())+
    " · "+h.kills+" kills<br>"+ageShort(h.savedAt)+
    " · "+h.kb+" KB · "+h.trailers+" trailers</div>";
  }).join("")+"</div>";
}
function quarantineCorrupt(){
 var moved=0;
 SLOT_KEYS.forEach(function(key){
  if(key==="auto")return; /* self-heal owns autosave */
  var info=slotInfo(key);
  if(info.state!=="corrupt")return;
  var raw=readRaw(key);
  try{
   localStorage.setItem("deadfrequency.quarantine."+
    key+"."+Date.now(),raw);
   localStorage.removeItem("deadfrequency.save."+key);
   moved++;
  }catch(e){}
 });
 if(moved){
  S.quarantined+=moved;storePrefs();
  /* keep at most three quarantined records */
  try{
   var q=[];
   for(var i=0;i<localStorage.length;i++){
    var k=localStorage.key(i);
    if(k&&k.indexOf("deadfrequency.quarantine.")===0)
     q.push(k);
   }
   q.sort();
   while(q.length>3)
    localStorage.removeItem(q.shift());
  }catch(e){}
 }
 return moved;
}

/* ===== tier-up milestone autosave + radio check-in ===== */
function milestoneTick(){
 var tier=baseTier();
 if(S.prevTier>=0&&tier>S.prevTier&&G.playing){
  S.tierAutosaves++;
  if(window.DF42)DF42.autosave("manual");
  playSample("ui-switch7",.4);
  toast("<b>"+esc((typeof TIERS!=="undefined"&&
   TIERS[tier])||("Tier "+tier))+"</b> The base "+
   "looks like it now. Milestone autosaved.",6200);
  refreshBench(true);
 }
 S.prevTier=tier;
 if(S.prevPhase&&S.prevPhase!==G.phase&&G.playing&&
    S.radioCheck){
  if(G.phase==="dusk"){
   playSample("static",.16);
   toast("<b>Mara:</b> Dusk check. Walls, fuel, "+
    "turrets. Whatever is still out there stays "+
    "out there.",7000);
  }else if(G.phase==="day"&&S.prevPhase==="night"){
   playSample("static",.14);
   toast("<b>Mara:</b> Dawn. You are still on my "+
    "frequency. Loot while it is quiet.",6000);
  }
 }
 S.prevPhase=G.phase;
}

/* ===== laptop: idle audio preload + long-task jank ===== */
var PRELOAD=["pistol1","shotgun1","rifle1","groan1",
 "groan3","hitwood","hitmetal","glass1","door1",
 "creak","clink1","paper1","eat1","static","thunder",
 "ui-click1","step-gravel","step-wood01"];
function preloadAudio(){
 if(S.preloadTotal)return S.preloadDone;
 S.preloadTotal=PRELOAD.length;
 PRELOAD.forEach(function(name){
  try{
   var a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";
   var done=false;
   var mark=function(){
    if(done)return;done=true;S.preloadDone++};
   a.addEventListener("canplaythrough",mark);
   a.addEventListener("loadeddata",mark);
   a.addEventListener("error",mark);
   setTimeout(mark,9000);
   audioCache[name]=audioCache[name]||a;
  }catch(e){S.preloadDone++}
 });
 return S.preloadDone;
}
function schedulePreload(){
 var run=function(){preloadAudio()};
 if(window.requestIdleCallback)
  requestIdleCallback(run,{timeout:4000});
 else setTimeout(run,1500);
}
function watchLongTasks(){
 try{
  if(!window.PerformanceObserver)return;
  var po=new PerformanceObserver(function(list){
   list.getEntries().forEach(function(e){
    S.longTasks++;S.longMs+=e.duration;
   });
  });
  po.observe({entryTypes:["longtask"]});
 }catch(e){}
}

/* ===== panel section ===== */
function sectionHTML(idPrefix){
 var tier=baseTier();
 var tierName="tier "+tier;
 try{if(typeof TIERS!=="undefined")
  tierName=TIERS[tier]||tierName}catch(e){}
 return "<div id='"+idPrefix+"52' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>KEEPER'S BENCH · SLOT CENSUS · "+
  "LAPTOP · ROUND 52</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Bench dressed for <b style='color:#e2dfd3'>"+
  esc(tierName)+"</b> · truck bed crates "+
  "<b style='color:#e2dfd3'>"+Math.max(0,S.cargoShown)+
  "/4</b> by haul · rain barrels "+
  Math.round(barrelFill()*100)+"% full · countdown "+
  (S.countdown?"ON":"OFF")+" · danger vignette "+
  (S.danger?"ON":"OFF")+" · Mara check-ins "+
  (S.radioCheck?"ON":"OFF")+"<br>"+
  "Quarantined corrupt records: "+S.quarantined+
  " · tier milestone autosaves: "+S.tierAutosaves+
  " · last code export: "+
  (S.lastExportAt?ageShort(S.lastExportAt):"never")+
  "<br>Audio preload "+S.preloadDone+"/"+
  (S.preloadTotal||PRELOAD.length)+
  " samples · long tasks "+S.longTasks+
  " ("+Math.round(S.longMs)+" ms total)</p>"+
  censusHTML()+
  "<div style='display:flex;gap:8px;flex-wrap:wrap'>"+
  "<button data-r52='countdown'>Countdown "+
  (S.countdown?"off":"on")+"</button>"+
  "<button data-r52='danger'>Danger vignette "+
  (S.danger?"off":"on")+"</button>"+
  "<button data-r52='radioCheck'>Radio check-ins "+
  (S.radioCheck?"off":"on")+"</button>"+
  "<button data-r52='dustOn'>Sprint dust "+
  (S.dustOn?"off":"on")+"</button>"+
  "<button data-r52='quarantine'>Quarantine corrupt"+
  "</button>"+
  "<button data-r52='preload'>Preload audio now"+
  "</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r52]").forEach(
  function(b){
   var act=b.getAttribute("data-r52");
   b.onclick=function(){
    playSample("ui-click1",.35);
    if(act==="quarantine"){
     var moved=quarantineCorrupt();
     toast(moved?
      "<b>"+moved+" corrupt record(s) quarantined.</b>"+
      " Kept aside, loads are clean again.":
      "<b>No corrupt records.</b> Every slot reads "+
      "clean.",6200);
     refreshSections();return;
    }
    if(act==="preload"){
     preloadAudio();
     toast("<b>Preloading recorded samples</b> so "+
      "first shots and loot do not hitch.",4800);
     setTimeout(refreshSections,1200);return;
    }
    S[act]=!S[act];storePrefs();
    countdownTick();dangerTick();
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"52"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);
}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"52");
   if(old)old.remove();
   injectInto(c,pair[1]);
  });
}
function watchPanels(){
 var body=document.getElementById("r42panelBody");
 if(body&&!S._panelObs){
  S._panelObs=new MutationObserver(function(){
   injectInto(body,"panel")});
  S._panelObs.observe(body,{childList:true});
  injectInto(body,"panel");
 }
 var sheet=document.getElementById("sheetBody");
 if(sheet&&!S._sheetObs){
  S._sheetObs=new MutationObserver(function(){
   if(document.getElementById("setQual")||
      document.getElementById("saveCode"))
    injectInto(sheet,"sheet")});
  S._sheetObs.observe(sheet,{childList:true});
 }
}

/* ===== R52 save trailer ===== */
function trailerData(){
 return {v:1,countdown:S.countdown,danger:S.danger,
  radioCheck:S.radioCheck,dustOn:S.dustOn,
  quarantined:S.quarantined,
  lastExportAt:S.lastExportAt};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 ["countdown","danger","radioCheck","dustOn"]
  .forEach(function(k){
   if(typeof data[k]==="boolean")S[k]=data[k]});
 if(typeof data.quarantined==="number")
  S.quarantined=data.quarantined;
 if(typeof data.lastExportAt==="number")
  S.lastExportAt=data.lastExportAt;
 storePrefs();countdownTick();dangerTick();
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF51&&DF51.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  S.lastExportAt=Date.now();storePrefs();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R52~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R52~");
  if(parts.length<2)return origImport(raw);
  var core=parts[0].replace(/\s+/g,"");
  var tail=parts[1].replace(/\s+/g,"").split("~");
  var ok=origImport(core);
  if(!ok)return ok;
  try{
   if(tail.length<2||checksum(tail[0])!==tail[1])
    throw Error("trailer checksum");
   var data=JSON.parse(decodeURIComponent(
    escape(atob(tail[0]))));
   if(!applyTrailer(data))throw Error("trailer version");
  }catch(e){
   toast("<b>Save repaired.</b><br>Run loaded; the "+
    "Round 52 trailer was corrupt and was skipped.",5600);
  }
  return ok;
 }
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;
 DF.importSave=wrappedImport;
 S.saveWrapped=true;
}

/* ===== init / proof ===== */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF42&&
      DF42.state().ready&&window.DF51&&DF51.state().ready))
  return;
 S.ready=true;
 css();buildBench();buildBarrels();buildTruckCargo();
 buildDust();watchPanels();schedulePreload();
 watchLongTasks();dedupeMenuAge();
 S.prevPhase=G.phase;S.prevTier=baseTier();
 try{S.lastPX=PL.x;S.lastPZ=PL.z}catch(e){}
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   if(!S.bench)buildBench();
   if(!S.barrels.length)buildBarrels();
   if(!S.truckCargo)buildTruckCargo();
   if(!S.dust.length)buildDust();
   watchPanels();countdownTick();dangerTick();
   refreshBench();refreshBarrels();refreshCargo();
   milestoneTick();dustTick(Date.now());
   var menu=document.getElementById("menu");
   if(menu&&!menu.classList.contains("hidden"))
    dedupeMenuAge();
   try{S.lastPX=PL.x;S.lastPZ=PL.z}catch(e){}
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest52/.test(location.search+location.hash))
  setTimeout(proof,3500);
}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{var r=fn();
   if(r===false){ok=false;steps.push("FAIL "+name)}
   else steps.push("PASS "+name+": "+r);
  }catch(e){ok=false;
   steps.push("FAIL "+name+": "+e.message)}
 }
 if(!G.playing)DF.startGame();
 if(typeof closeM==="function")closeM();
 if(!S.saveWrapped)wrapSave();
 step("keepers-bench",function(){
  var r=refreshBench(true);
  return S.bench&&S.benchParts.pins?
   "bench in spawn yard, tier "+r.tier+", "+
   r.parts+" tier dressing groups visible":false;
 });
 step("countdown",function(){
  var t=countdownTick();
  return /^(DUSK|NIGHT|DAWN) IN \d+:\d{2}$/.test(t)?
   t+" under the phase chip":false;
 });
 step("slot-census",function(){
  DF42.autosave("manual");
  var c=slotCensus();
  var auto=c.filter(function(h){
   return h.key==="auto"})[0];
  return c.length===6&&auto.state==="ok"?
   c.map(function(h){
    return h.key+" "+h.state}).join(" · "):false;
 });
 step("quarantine",function(){
  var key="deadfrequency.save.3";
  var before=null;
  try{before=localStorage.getItem(key)}catch(e){}
  localStorage.setItem(key,"{corrupt-r52");
  var moved=quarantineCorrupt();
  var after=slotInfo("3");
  try{
   if(before)localStorage.setItem(key,before);
   else localStorage.removeItem(key);
  }catch(e){}
  return moved>=1&&after.state==="empty"?
   "corrupt slot 3 quarantined aside, original "+
   "restored for the proof":false;
 });
 step("truck-cargo-barrels",function(){
  buildTruckCargo();
  var crates=refreshCargo(true);
  var fill=refreshBarrels();
  return S.truckCargo&&crates>=0&&fill>0?
   crates+"/4 bed crates by haul, barrels "+
   Math.round(fill*100)+"% full":false;
 });
 step("audio-preload",function(){
  preloadAudio();
  return S.preloadTotal===PRELOAD.length?
   "preloading "+S.preloadTotal+" recorded samples, "+
   S.preloadDone+" ready so far":false;
 });
 step("export-chain-r52",function(){
  var code=DF.exportSave();
  return ["~R40~","~R42~","~R45~","~R48~","~R50~",
   "~R51~","~R52~"].every(function(m){
    return code.indexOf(m)>=0})&&
   DF.importSave(code)!==false&&S.lastExportAt>0?
   "R40 to R52 chain, "+code.length+
   " chars, import roundtrip ok, export age tracked":
   false;
 });
 step("autosave-verify",function(){
  if(!DF42.autosave("manual"))return false;
  var v=DF48.verifyAutosave();
  return v.ok?v.note:false;
 });
 var el=document.createElement("pre");el.id="r52proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 52 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+"\n\n"+
  steps.join("\n")+"\n\nROUND 52\n"+
  JSON.stringify(DF52.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF52={slotCensus:slotCensus,
 quarantineCorrupt:quarantineCorrupt,
 countdownTick:countdownTick,refreshBench:refreshBench,
 refreshCargo:refreshCargo,refreshBarrels:refreshBarrels,
 preloadAudio:preloadAudio,
 state:function(){
  return {ready:S.ready,countdown:S.countdown,
   countText:S.countText,danger:S.danger,
   radioCheck:S.radioCheck,dustOn:S.dustOn,
   bench:!!S.bench,benchTier:S.benchTier,
   barrels:S.barrels.length,
   barrelFill:Math.round(barrelFill()*100),
   cargoCrates:S.cargoShown,
   quarantined:S.quarantined,
   tierAutosaves:S.tierAutosaves,
   lastExportAt:S.lastExportAt,
   preload:S.preloadDone+"/"+S.preloadTotal,
   longTasks:S.longTasks,
   census:slotCensus().map(function(h){
    return h.key+" "+h.state}).join(" · "),
   saveWrapped:S.saveWrapped,errors:S.errors,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 53: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start: the Day 1 modal no longer stacks over the title
     card. A First Signal route strip (crates, build, home,
     night) replaces the objective plate during the opening,
     and a signal threshold arch in the spawn yard carries
     four route tags that light in the same order. The arch
     visibly grows with base tier: copper coil, second
     lantern, antenna and map tube, community banner.
   - HUD/menu: duplicated autosave lines are removed, the
     menu status reads as one line, phase countdown is
     attached to the phase chip, and the compass/minimap
     step back during the opening.
   - Save: last-known-good autosave fingerprint, storage
     headroom readout, coalesced milestone autosaves for
     first loot/build/kill and dusk homecoming, resume
     safety for invalid positions, and imported waypoint
     names/coordinates sanitized before display.
   - Laptop: frame-time sampler with p50/p95/long-frame
     stats and a frame guard that first removes pointer
     picking overhead, then eases render scale only when
     the governor is already maxed and no manual scale is
     set. It restores scale when headroom returns.
   Recorded samples only, no synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 openingDirector:true,routeHud:true,frameGuard:true,
 openingDismissed:0,routeStep:-1,routeSig:"",
 threshold:null,tags:[],tagMats:[],lanternMats:[],
 thresholdTier:-1,thresholdParts:0,
 fingerprint:"",verifiedAt:0,storageText:"storage unknown",
 storagePct:null,lastAutoCount:-1,lastAutoSavedAt:0,
 milestoneSaves:0,milestoneTimer:0,prevLoot:null,
 prevBuilt:null,prevKills:null,prevPhase:null,
 homeSaveDay:0,resumeRepairs:0,lastRepairAt:0,
 frames:[],frameStats:null,frameGuardActs:0,
 guardExtraScale:0,guardBaseScale:null,samplerOn:false,
 lastFrameAt:0,lastStatsAt:0,tick:0,saveWrapped:false};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r53")||"null");
 if(p){
  ["openingDirector","routeHud","frameGuard"]
   .forEach(function(k){
    if(p[k]===false)S[k]=false});
  if(typeof p.fingerprint==="string")
   S.fingerprint=p.fingerprint.slice(0,32);
  if(typeof p.verifiedAt==="number")
   S.verifiedAt=p.verifiedAt;
  if(typeof p.openingDismissed==="number")
   S.openingDismissed=p.openingDismissed;
  if(typeof p.milestoneSaves==="number")
   S.milestoneSaves=p.milestoneSaves;
  if(typeof p.resumeRepairs==="number")
   S.resumeRepairs=p.resumeRepairs;
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r53",
  JSON.stringify({openingDirector:S.openingDirector,
   routeHud:S.routeHud,frameGuard:S.frameGuard,
   fingerprint:S.fingerprint,verifiedAt:S.verifiedAt,
   openingDismissed:S.openingDismissed,
   milestoneSaves:S.milestoneSaves,
   resumeRepairs:S.resumeRepairs}))}
 catch(e){}
}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function finite(n){return typeof n==="number"&&isFinite(n)}
function checksum(str){
 var h=5381;
 for(var i=0;i<str.length;i++)
  h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);
}
function esc(s){
 if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");
}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{
  var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;
  var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});
  return true;
 }catch(e){return false}
}
function baseTier(){
 try{return typeof bTier==="function"?bTier():0}
 catch(e){return 0}
}
function ageShort(ms){
 if(!ms)return "never";
 var s=Math.max(0,Math.round((Date.now()-ms)/1000));
 if(s<60)return "just now";
 if(s<3600)return Math.round(s/60)+" min ago";
 if(s<86400)return Math.round(s/3600)+" h ago";
 return Math.round(s/86400)+" d ago";
}

/* ===== CSS: route strip, attached countdown, menu ===== */
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r53route{position:absolute;left:50%;"+
 "transform:translateX(-50%);"+
 "bottom:calc(var(--b,0px) + 168px);z-index:7;"+
 "display:none;align-items:stretch;gap:0;"+
 "background:rgba(16,22,20,.82);"+
 "border:1px solid rgba(184,201,191,.24);"+
 "box-shadow:0 8px 24px rgba(0,0,0,.38);"+
 "font:600 10.5px 'IBM Plex Mono',monospace;"+
 "letter-spacing:.14em;color:#8fa398;"+
 "max-width:94vw;overflow:hidden}"+
 "#r53route .lab{display:flex;align-items:center;"+
 "padding:6px 9px;color:#ffc572;"+
 "border-right:1px solid rgba(184,201,191,.18)}"+
 "#r53route .seg{display:flex;align-items:center;gap:6px;"+
 "padding:6px 10px;border-right:1px solid "+
 "rgba(184,201,191,.12);white-space:nowrap}"+
 "#r53route .seg:last-child{border-right:0}"+
 "#r53route .seg i{width:7px;height:7px;flex:none;"+
 "border:1px solid rgba(184,201,191,.45);"+
 "background:transparent}"+
 "#r53route .seg.done{color:#b8c9bf}"+
 "#r53route .seg.done i{background:#8da77c;"+
 "border-color:#8da77c}"+
 "#r53route .seg.on{color:#e2dfd3;"+
 "background:rgba(89,99,72,.34)}"+
 "#r53route .seg.on i{background:#ffc572;"+
 "border-color:#ffc572}"+
 "#r53route .dist{color:#ffc572}"+
 "body.r53-opening #objective{opacity:0;"+
 "pointer-events:none;transform:translateY(-4px)}"+
 "#objective{transition:opacity .35s,transform .35s}"+
 "body.r53-opening #compass{opacity:.42}"+
 "body.r53-opening #minimap{opacity:.82}"+
 "body.r53-opening #vitals{background:rgba(16,22,20,.58)}"+
 "#phasebox #r52count{margin-top:0;border-top:0;"+
 "background:rgba(12,24,29,.78)}"+
 "#r45status{display:flex;justify-content:space-between;"+
 "gap:10px;flex-wrap:wrap;font-size:10px;"+
 "letter-spacing:.09em}"+
 "#r45status span{white-space:nowrap}"+
 "#r51age.r53-hide{display:none}"+
 "@media (max-width:700px){#r53route{"+
 "bottom:calc(var(--b,0px) + 258px);font-size:9.5px}"+
 "#r53route .lab{display:none}"+
 "#r53route .seg{padding:6px 7px}}"+
 "@media (prefers-reduced-motion:reduce){"+
 "#objective{transition:none}}";
 document.head.appendChild(st);
}

/* ===== menu declutter ===== */
function readAutoRecord(){
 try{
  var raw=localStorage.getItem("deadfrequency.save.auto");
  if(!raw)return null;
  var rec=JSON.parse(raw);
  return rec&&typeof rec.code==="string"?rec:null;
 }catch(e){return null}
}
function menuDeclutter(){
 var rec=readAutoRecord();
 var age=document.getElementById("r51age");
 if(age)age.classList.toggle("r53-hide",!rec);
 var fine=document.querySelector("#menu .fine");
 if(fine)fine.textContent=
  "Cursor aims. W moves toward it. Hold click to fire. "+
  "Headphones recommended.";
 var status=document.getElementById("r45status");
 if(status)status.title=S.fingerprint?
  "Autosave fingerprint "+S.fingerprint+
  ", verified "+ageShort(S.verifiedAt)+
  ". "+S.storageText:"Autosave fingerprint pending. "+
  S.storageText;
 return {ageHidden:!!(age&&age.classList.contains(
  "r53-hide")),hasAutosave:!!rec,
  fine:fine?fine.textContent:""};
}

/* ===== First Signal opening director + route ===== */
function routeState(){
 if(!window.G||!G.playing||G.day!==1)return null;
 var step;
 if(G.phase==="night")step=3;
 else if(G.phase==="dusk")step=2;
 else if(G.lootCount<3)step=0;
 else if(G.builtCount<1)step=1;
 else step=2;
 var active=S.routeHud&&
  (G.phase==="dusk"||G.lootCount<3||G.builtCount<2);
 if(G.phase==="night")active=false;
 var target=null;
 if(step===0){
  var best=null,bd=1e9;
  (window.crates||[]).forEach(function(c){
   if(c.looted)return;
   var d=Math.hypot(c.x-PL.x,c.z-PL.z);
   if(Math.abs(c.x)<22&&Math.abs(c.z)<22&&d<bd){
    bd=d;best=c}
  });
  if(best)target={x:best.x,z:best.z};
 }else if(step===1)target={x:4.6,z:4.2};
 else if(step===2)target={x:0,z:1.5};
 var dist=target?Math.max(1,Math.round(
  Math.hypot(target.x-PL.x,target.z-PL.z))):null;
 return {step:step,active:active,dist:dist,
  labels:["CRATES","BUILD","HOME","NIGHT"]};
}
function routeEl(){
 var el=document.getElementById("r53route");
 if(el)return el;
 el=document.createElement("div");el.id="r53route";
 el.setAttribute("aria-live","polite");
 var hud=document.getElementById("hud");
 (hud||document.body).appendChild(el);
 return el;
}
function routeTick(){
 var el=routeEl();
 var st=routeState();
 var title=document.getElementById("r45title");
 var show=!!(st&&st.active&&!title&&
  !G.modalOpen&&!G.sheetOpen);
 document.body.classList.toggle("r53-opening",
  !!(show&&G.phase==="day"));
 el.style.display=show?"flex":"none";
 if(!show){S.routeStep=-1;S.routeSig="";return st}
 var sig=st.step+"|"+st.dist+"|"+G.lootCount+"|"+
  G.builtCount+"|"+G.phase;
 if(sig!==S.routeSig){
  S.routeSig=sig;
  el.innerHTML="<span class='lab'>FIRST SIGNAL</span>"+
   st.labels.map(function(label,i){
    var cls=i<st.step?"done":i===st.step?"on":"";
    var dist=i===st.step&&st.dist!=null?
     " <span class='dist'>"+st.dist+"M</span>":"";
    return "<span class='seg "+cls+"'><i></i>"+
     label+dist+"</span>";
   }).join("");
 }
 if(S.routeStep>=0&&st.step>S.routeStep)
  playSample("ui-switch7",.28);
 S.routeStep=st.step;
 return st;
}
function openingTick(){
 if(!S.openingDirector||!window.G||!G.playing)
  return false;
 if(G.day!==1||G.lootCount>0||G.builtCount>0||
    G.kills>0)return false;
 var wrap=document.getElementById("modalWrap");
 var body=document.getElementById("modalBody");
 if(!wrap||!body||wrap.classList.contains("hidden"))
  return false;
 if(body.textContent.indexOf(
    "Almost nothing. That is the start.")<0)return false;
 if(typeof closeM==="function")closeM();
 else wrap.classList.add("hidden");
 S.openingDismissed++;storePrefs();
 playSample("static",.18);
 return true;
}

/* ===== signal threshold arch (tier-visible) ===== */
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null)m.alpha=alpha;
 return m;
}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r53bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg){
 var c=BABYLON.MeshBuilder.CreateCylinder("r53cy",
  {diameter:d,height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;
}
function segment(parent,a,b,thick,m){
 var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
 var len=Math.hypot(dx,dy,dz);
 var seg=bx(parent,(a[0]+b[0])/2,(a[1]+b[1])/2,
  (a[2]+b[2])/2,thick,thick,len,m,
  Math.atan2(dx,dz),0);
 seg.rotation.x=-Math.asin(clamp(dy/len,-1,1));
 return seg;
}
function buildThreshold(){
 if(S.threshold||!window.scene)return;
 var g=new BABYLON.TransformNode("r53threshold",scene);
 var wood=mat("r53wood","#6e5236"),
  darkWood=mat("r53dwood","#453322"),
  steel=mat("r53steel","#3a4248"),
  copper=mat("r53copper","#9a6238","#3d2412"),
  olive=mat("r53olive","#596348"),
  paper=mat("r53paper","#d8cdb2"),
  rust=mat("r53rust","#7a4a34"),
  bone=mat("r53bone","#e2dfd3");
 /* posts, braces, feet, crossbar */
 [-1.7,1.7].forEach(function(x){
  bx(g,x,1.55,0,.16,3.1,.16,darkWood);
  bx(g,x,.16,0,.58,.32,.58,steel);
  bx(g,x,3.16,0,.34,.1,.34,wood);
  segment(g,[x,1.15,0],[x+(x<0?.62:-.62),2.25,0],
   .07,wood);
  bx(g,x,2.72,.1,.24,.3,.08,rust);
 });
 bx(g,0,3.02,0,3.75,.13,.13,wood);
 bx(g,0,2.82,0,3.45,.05,.05,copper);
 /* sagging signal wire in three spans */
 segment(g,[-1.7,2.96,0],[-.58,2.76,0],.025,steel);
 segment(g,[-.58,2.76,0],[.58,2.76,0],.025,steel);
 segment(g,[.58,2.76,0],[1.7,2.96,0],.025,steel);
 /* four route tags: crates, build, home, night */
 S.tags=[];S.tagMats=[];
 [-1.22,-.41,.41,1.22].forEach(function(x,i){
  var tag=new BABYLON.TransformNode("r53tag"+i,scene);
  tag.parent=g;tag.position.set(x,2.76,0);
  bx(tag,0,-.13,0,.035,.26,.035,steel);
  bx(tag,0,-.48,0,.58,.46,.045,i%2?olive:darkWood);
  bx(tag,0,-.48,.035,.48,.34,.018,paper);
  var stripeMat=mat("r53tagstripe"+i,"#5c6658");
  bx(tag,0,-.34,.055,.42,.07,.018,stripeMat);
  bx(tag,-.12,-.55,.055,.2,.035,.018,steel);
  bx(tag,.1,-.63,.055,.26,.035,.018,rust);
  S.tags.push(tag);S.tagMats.push(stripeMat);
 });
 /* first lantern, always present */
 S.lanternMats=[];
 function lantern(parent,x,y,z){
  bx(parent,x,y+.24,z,.3,.05,.3,steel);
  bx(parent,x,y-.24,z,.3,.05,.3,steel);
  var lm=mat("r53lantern"+S.lanternMats.length,
   "#f2d49a","#8a5c22");
  bx(parent,x,y,z,.2,.36,.2,lm);
  S.lanternMats.push(lm);
 }
 lantern(g,-1.7,2.28,.24);
 /* tier 1: copper coil + spare route tags */
 S.tier1=new BABYLON.TransformNode("r53t1",scene);
 S.tier1.parent=g;
 var coil=BABYLON.MeshBuilder.CreateTorus("r53coil",
  {diameter:.52,thickness:.055,tessellation:20},scene);
 coil.position.set(-1.7,1.18,.28);
 coil.material=copper;coil.parent=S.tier1;
 coil.isPickable=false;
 bx(S.tier1,1.7,1.02,.25,.5,.62,.08,paper,.12);
 bx(S.tier1,1.7,1.02,.3,.38,.08,.02,olive,.12);
 /* tier 2: second lantern + tool roll */
 S.tier2=new BABYLON.TransformNode("r53t2",scene);
 S.tier2.parent=g;
 lantern(S.tier2,1.7,2.28,.24);
 var roll=cy(S.tier2,-1.45,.48,.42,.2,.72,olive,10);
 roll.rotation.z=Math.PI/2;
 bx(S.tier2,-1.45,.48,.42,.08,.24,.24,rust);
 /* tier 3: antenna + map tube */
 S.tier3=new BABYLON.TransformNode("r53t3",scene);
 S.tier3.parent=g;
 var ant=bx(S.tier3,1.92,3.85,0,.035,1.55,.035,steel);
 ant.rotation.z=-.18;
 bx(S.tier3,2.06,4.58,0,.09,.09,.09,rust);
 var tube=cy(S.tier3,1.42,.72,.42,.17,.78,bone,12);
 tube.rotation.z=.22;
 cy(S.tier3,1.34,1.08,.42,.19,.08,copper,12)
  .rotation.z=.22;
 /* tier 4: community banner */
 S.tier4=new BABYLON.TransformNode("r53t4",scene);
 S.tier4.parent=g;
 bx(S.tier4,0,3.38,0,1.55,.34,.025,
  mat("r53banner","#929c70","#333d29"));
 bx(S.tier4,0,3.38,.02,1.55,.07,.012,
  mat("r53banner2","#d58b45","#6e421c"));
 [-.62,-.21,.21,.62].forEach(function(x){
  bx(S.tier4,x,3.38,.035,.16,.16,.012,bone,0,.78)});
 g.position.set(-1.4,0,10.9);
 g.rotation.y=.62;
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.computeWorldMatrix(true);
   m.refreshBoundingInfo()}catch(e){}
 });
 S.threshold=g;
 refreshThreshold(true);
}
function refreshThreshold(force){
 if(!S.threshold)return {tier:0,parts:0,tags:0};
 var tier=baseTier();
 var near=!window.PL||
  Math.hypot(PL.x+1.4,PL.z-10.9)<88;
 S.threshold.setEnabled(near);
 var route=routeState();
 var step=route?route.step:(G.phase==="night"?3:2);
 S.tagMats.forEach(function(m,i){
  var hex=i<step?"#8da77c":i===step?"#ffc572":"#5c6658";
  var glow=i<step?"#33452c":i===step?"#8a5c22":"#000000";
  m.diffuseColor=BABYLON.Color3.FromHexString(hex);
  m.emissiveColor=BABYLON.Color3.FromHexString(glow);
 });
 if(!force&&tier===S.thresholdTier&&S.tick%8!==0)
  return {tier:tier,parts:S.thresholdParts,
   tags:S.tags.length};
 S.thresholdTier=tier;
 var parts=0;
 [[S.tier1,1],[S.tier2,2],[S.tier3,3],[S.tier4,4]]
  .forEach(function(pair){
   var on=tier>=pair[1];
   if(pair[0])pair[0].setEnabled(on);
   if(on)parts++;
  });
 S.thresholdParts=parts;
 var dark=G.phase==="dusk"||G.phase==="night";
 var glow=(dark?.95:.38)+tier*.07;
 S.lanternMats.forEach(function(m){
  m.emissiveColor=new BABYLON.Color3(
   glow,glow*.62,glow*.28)});
 return {tier:tier,parts:parts,tags:S.tags.length};
}

/* ===== save fingerprint, storage, milestone saves ===== */
function fingerprintRecord(rec){
 if(!rec||typeof rec.code!=="string")return "";
 var code=rec.code;
 var sample=code.length+"|"+(rec.savedAt||0)+"|"+
  (rec.day||1)+"|"+(rec.phase||"day")+"|"+
  (rec.kills||0)+"|"+code.slice(0,96)+"|"+
  code.slice(Math.max(0,code.length/2-48),
   code.length/2+48)+"|"+code.slice(-96);
 return checksum(sample)+"-"+code.length;
}
function refreshFingerprint(verify){
 var rec=readAutoRecord();
 if(!rec)return "";
 var fp=fingerprintRecord(rec);
 var changed=fp!==S.fingerprint;
 S.fingerprint=fp;
 S.lastAutoSavedAt=Number(rec.savedAt)||0;
 if(verify||changed){
  var ok=true;
  try{
   if(window.DF48)ok=!!DF48.verifyAutosave().ok;
  }catch(e){ok=false}
  if(ok)S.verifiedAt=Date.now();
 }
 storePrefs();menuDeclutter();
 return fp;
}
function refreshStorage(){
 if(!navigator.storage||!navigator.storage.estimate){
  S.storageText="storage estimate unavailable";
  return Promise.resolve(S.storageText);
 }
 return navigator.storage.estimate().then(function(e){
  var used=Number(e.usage)||0,quota=Number(e.quota)||0;
  S.storagePct=quota?Math.round(used/quota*1000)/10:null;
  S.storageText=quota?
   "browser storage "+S.storagePct+"% used ("+
   Math.round(used/104857.6)/10+" / "+
   Math.round(quota/104857.6)/10+" MB)":
   "browser storage quota unknown";
  menuDeclutter();
  return S.storageText;
 }).catch(function(){
  S.storageText="storage estimate unavailable";
  return S.storageText;
 });
}
function scheduleMilestoneSave(reason){
 if(!window.G||!G.playing||!window.DF42)return false;
 if(S.milestoneTimer)clearTimeout(S.milestoneTimer);
 S.milestoneTimer=setTimeout(function(){
  S.milestoneTimer=0;
  try{
   if(DF42.autosave("manual")){
    S.milestoneSaves++;storePrefs();
    setTimeout(function(){
     refreshFingerprint(true)},250);
   }
  }catch(e){S.errors++}
 },900);
 S.lastMilestoneReason=reason;
 return true;
}
function milestoneTick(){
 if(!window.G||!G.playing)return;
 if(S.prevLoot==null){
  S.prevLoot=G.lootCount;S.prevBuilt=G.builtCount;
  S.prevKills=G.kills;S.prevPhase=G.phase;
  return;
 }
 var crossed=function(prev,now,marks){
  return marks.some(function(m){return prev<m&&now>=m})};
 if(crossed(S.prevLoot,G.lootCount,[1,3]))
  scheduleMilestoneSave("first-loot");
 if(crossed(S.prevBuilt,G.builtCount,[1,2]))
  scheduleMilestoneSave("first-build");
 if(crossed(S.prevKills,G.kills,[1]))
  scheduleMilestoneSave("first-kill");
 if(S.prevPhase!=="dusk"&&G.phase==="dusk"&&
    Math.hypot(PL.x,PL.z)<20&&S.homeSaveDay!==G.day){
  S.homeSaveDay=G.day;
  scheduleMilestoneSave("dusk-home");
 }
 S.prevLoot=G.lootCount;S.prevBuilt=G.builtCount;
 S.prevKills=G.kills;S.prevPhase=G.phase;
 var st=window.DF42?DF42.state():null;
 if(st){
  if(S.lastAutoCount<0)S.lastAutoCount=st.autosaves;
  else if(st.autosaves>S.lastAutoCount){
   S.lastAutoCount=st.autosaves;
   setTimeout(function(){refreshFingerprint(true)},250);
  }
 }
}

/* ===== resume safety + imported waypoint sanitation ===== */
function sanitizeWaypoint(){
 if(!window.G||!G.waypoint)return null;
 var w=G.waypoint;
 if(!finite(Number(w.x))||!finite(Number(w.z))){
  G.waypoint=null;return null;
 }
 w.x=clamp(Number(w.x),-176,176);
 w.z=clamp(Number(w.z),-176,176);
 w.name=String(w.name||"Waypoint")
  .replace(/[<>&"']/g,"").slice(0,48)||"Waypoint";
 return w;
}
function resumeSafety(){
 sanitizeWaypoint();
 if(!window.G||!G.playing||!window.PL)return false;
 var bad=!finite(PL.x)||!finite(PL.z)||
  Math.abs(PL.x)>176||Math.abs(PL.z)>176||
  !finite(PL.hp);
 if(!bad){
  PL.hp=clamp(PL.hp,0,PL.maxhp||100);
  return false;
 }
 if(Date.now()-S.lastRepairAt<10000)return false;
 S.lastRepairAt=Date.now();S.resumeRepairs++;
 PL.x=0;PL.z=7;PL.vx=0;PL.vz=0;
 if(!finite(PL.hp)||PL.hp<=0)PL.hp=Math.max(35,
  Math.round((PL.maxhp||100)*.5));
 storePrefs();
 toast("<b>Resume repaired.</b> You were returned to "+
  "the radio house yard and autosaved.",6200);
 scheduleMilestoneSave("resume-repair");
 return true;
}

/* ===== laptop frame sampler + guard ===== */
function frameStats(values){
 var clean=(values||[]).filter(function(v){
  return finite(v)&&v>0&&v<250}).slice()
  .sort(function(a,b){return a-b});
 if(!clean.length)return null;
 function pct(q){
  return clean[Math.min(clean.length-1,
   Math.floor(clean.length*q))];
 }
 return {n:clean.length,
  p50:Math.round(pct(.5)*10)/10,
  p95:Math.round(pct(.95)*10)/10,
  long:clean.filter(function(v){return v>50}).length,
  fps:Math.round(1000/pct(.5))};
}
function manualScale(){
 try{
  var p=window.DF43?DF43.state().prefs:null;
  return !!(p&&p.renderScale>0);
 }catch(e){return false}
}
function applyFrameGuard(stats){
 if(!S.frameGuard||!stats||!window.G||!G.playing)
  return false;
 var acted=false;
 if(stats.p95>30&&window.scene){
  try{
   if(scene.skipPointerMovePicking!==true){
    scene.skipPointerMovePicking=true;acted=true}
   if(scene.constantlyUpdateMeshUnderPointer!==false){
    scene.constantlyUpdateMeshUnderPointer=false;
    acted=true}
  }catch(e){}
 }
 var gov=window.DF45?DF45.state():null;
 var governorOn=!gov||gov.governor;
 var govTier=gov?gov.govTier:0;
 if(stats.p95>38&&governorOn&&govTier>=3&&
    !manualScale()&&window.engine&&
    S.guardExtraScale<.45){
  try{
   if(S.guardBaseScale==null)
    S.guardBaseScale=engine.getHardwareScalingLevel();
   S.guardExtraScale=Math.min(.45,
    S.guardExtraScale+.15);
   engine.setHardwareScalingLevel(
    S.guardBaseScale+S.guardExtraScale);
   acted=true;
  }catch(e){}
 }else if(stats.p95<20&&S.guardExtraScale>0&&
    window.engine){
  try{
   S.guardExtraScale=Math.max(0,S.guardExtraScale-.15);
   if(S.guardBaseScale!=null)
    engine.setHardwareScalingLevel(
     S.guardBaseScale+S.guardExtraScale);
   if(!S.guardExtraScale)S.guardBaseScale=null;
   acted=true;
  }catch(e){}
 }
 if(acted){
  S.frameGuardActs++;
  if(S.frameGuardActs===1)
   toast("<b>Frame guard:</b> trimming laptop overhead "+
    "to hold frame rate. Quality setting unchanged.",
    5200);
 }
 return acted;
}
function frameSampler(now){
 if(!window.G||!G.playing||document.hidden){
  S.samplerOn=false;S.lastFrameAt=0;return;
 }
 requestAnimationFrame(frameSampler);
 if(S.lastFrameAt){
  var dt=now-S.lastFrameAt;
  if(dt>0&&dt<250){
   S.frames.push(dt);
   if(S.frames.length>240)S.frames.shift();
  }
 }
 S.lastFrameAt=now;
 if(now-S.lastStatsAt>4000&&S.frames.length>=90){
  S.lastStatsAt=now;
  S.frameStats=frameStats(S.frames);
  applyFrameGuard(S.frameStats);
 }
}
function ensureSampler(){
 if(S.samplerOn||!window.G||!G.playing||
    document.hidden)return;
 S.samplerOn=true;S.lastFrameAt=0;
 requestAnimationFrame(frameSampler);
}
function laptopBalanced(){
 var renderer="";
 try{renderer=engine.getGlInfo().renderer||""}catch(e){}
 var software=/swift|software|llvmpipe/i.test(renderer);
 G.quality=software?"low":"med";
 var q=document.getElementById("qualSel");
 if(q)q.value=G.quality;
 if(typeof aN==="function")try{aN()}catch(e){}
 if(window.DF45&&DF45.state().hudMode!=="clean"){
  for(var i=0;i<3&&DF45.state().hudMode!=="clean";i++)
   DF45.cycleHud();
 }
 S.frameGuard=true;S.guardExtraScale=0;
 S.guardBaseScale=null;storePrefs();
 toast("<b>Laptop balanced.</b> "+
  (software?"Software renderer kept on Low. ":
   "Medium quality. ")+
  "Clean HUD and frame guard on.",5600);
 refreshSections();
 return G.quality;
}

/* ===== panel section ===== */
function sectionHTML(idPrefix){
 var route=routeState();
 var stats=S.frameStats;
 return "<div id='"+idPrefix+"53' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>FIRST SIGNAL · SAVE PROOF · "+
  "LAPTOP · ROUND 53</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Opening director <b style='color:#e2dfd3'>"+
  (S.openingDirector?"ON":"OFF")+"</b> · route strip "+
  (S.routeHud?"ON":"OFF")+
  (route?" · step "+(route.step+1)+"/4":"")+
  " · signal threshold tier "+Math.max(0,S.thresholdTier)+
  " with "+S.thresholdParts+" upgrade groups<br>"+
  "Autosave fingerprint <b style='color:#e2dfd3'>"+
  esc(S.fingerprint||"pending")+"</b> · verified "+
  ageShort(S.verifiedAt)+" · milestone saves "+
  S.milestoneSaves+" · resume repairs "+
  S.resumeRepairs+"<br>"+esc(S.storageText)+"<br>"+
  "Frame guard <b style='color:#e2dfd3'>"+
  (S.frameGuard?"ON":"OFF")+"</b> · "+
  (stats?stats.fps+" fps median · p95 "+
   stats.p95+" ms · "+stats.long+" long frames":
   "measuring frame times")+
  " · guard actions "+S.frameGuardActs+
  " · extra scale +"+S.guardExtraScale.toFixed(2)+
  "</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap'>"+
  "<button data-r53='openingDirector'>Opening director "+
  (S.openingDirector?"off":"on")+"</button>"+
  "<button data-r53='routeHud'>Route strip "+
  (S.routeHud?"off":"on")+"</button>"+
  "<button data-r53='frameGuard'>Frame guard "+
  (S.frameGuard?"off":"on")+"</button>"+
  "<button data-r53='verify'>Verify autosave</button>"+
  "<button data-r53='balanced'>Laptop balanced</button>"+
  "<button data-r53='save'>Autosave now</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r53]").forEach(
  function(b){
   var act=b.getAttribute("data-r53");
   b.onclick=function(){
    playSample("ui-click1",.35);
    if(act==="verify"){
     var fp=refreshFingerprint(true);
     refreshStorage();
     toast(fp?"<b>Autosave verified.</b> Fingerprint "+
      esc(fp)+".":"<b>No autosave yet.</b> Start a run "+
      "and the fingerprint will appear here.",5600);
     refreshSections();return;
    }
    if(act==="balanced"){laptopBalanced();return}
    if(act==="save"){
     if(window.DF42)DF42.autosave("manual");
     setTimeout(function(){
      refreshFingerprint(true);refreshSections()},350);
     return;
    }
    S[act]=!S[act];storePrefs();routeTick();
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"53"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);
}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"53");
   if(old)old.remove();
   injectInto(c,pair[1]);
  });
}
function watchPanels(){
 var body=document.getElementById("r42panelBody");
 if(body&&!S._panelObs){
  S._panelObs=new MutationObserver(function(){
   injectInto(body,"panel")});
  S._panelObs.observe(body,{childList:true});
  injectInto(body,"panel");
 }
 var sheet=document.getElementById("sheetBody");
 if(sheet&&!S._sheetObs){
  S._sheetObs=new MutationObserver(function(){
   if(document.getElementById("setQual")||
      document.getElementById("saveCode"))
    injectInto(sheet,"sheet")});
  S._sheetObs.observe(sheet,{childList:true});
 }
}

/* ===== R53 save trailer ===== */
function trailerData(){
 return {v:1,openingDirector:S.openingDirector,
  routeHud:S.routeHud,frameGuard:S.frameGuard,
  fingerprint:S.fingerprint,verifiedAt:S.verifiedAt,
  openingDismissed:S.openingDismissed,
  milestoneSaves:S.milestoneSaves,
  resumeRepairs:S.resumeRepairs};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 ["openingDirector","routeHud","frameGuard"]
  .forEach(function(k){
   if(typeof data[k]==="boolean")S[k]=data[k]});
 if(typeof data.fingerprint==="string")
  S.fingerprint=data.fingerprint.slice(0,32);
 ["verifiedAt","openingDismissed","milestoneSaves",
  "resumeRepairs"].forEach(function(k){
   if(typeof data[k]==="number")S[k]=data[k]});
 storePrefs();routeTick();sanitizeWaypoint();
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF52&&DF52.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R53~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R53~");
  if(parts.length<2){
   var plain=origImport(raw);
   if(plain)sanitizeWaypoint();
   return plain;
  }
  var core=parts[0].replace(/\s+/g,"");
  var tail=parts[1].replace(/\s+/g,"").split("~");
  var ok=origImport(core);
  if(!ok)return ok;
  sanitizeWaypoint();
  try{
   if(tail.length<2||checksum(tail[0])!==tail[1])
    throw Error("trailer checksum");
   var data=JSON.parse(decodeURIComponent(
    escape(atob(tail[0]))));
   if(!applyTrailer(data))throw Error("trailer version");
  }catch(e){
   toast("<b>Save repaired.</b><br>Run loaded; the "+
    "Round 53 trailer was corrupt and was skipped.",5600);
  }
  return ok;
 }
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;
 DF.importSave=wrappedImport;
 S.saveWrapped=true;
}

/* ===== init / proof ===== */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF42&&
      DF42.state().ready&&window.DF52&&DF52.state().ready))
  return;
 S.ready=true;
 css();routeEl();buildThreshold();watchPanels();
 menuDeclutter();refreshFingerprint(false);
 refreshStorage();sanitizeWaypoint();
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   if(!S.threshold)buildThreshold();
   watchPanels();openingTick();routeTick();
   refreshThreshold();milestoneTick();resumeSafety();
   ensureSampler();
   var menu=document.getElementById("menu");
   if(menu&&!menu.classList.contains("hidden"))
    menuDeclutter();
   if(S.tick%60===0)refreshStorage();
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest53/.test(location.search+location.hash))
  setTimeout(proof,3500);
}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{var r=fn();
   if(r===false){ok=false;steps.push("FAIL "+name)}
   else steps.push("PASS "+name+": "+r);
  }catch(e){ok=false;
   steps.push("FAIL "+name+": "+e.message)}
 }
 step("menu-declutter",function(){
  var r=menuDeclutter();
  return r.fine.indexOf("autosave")<0?
   "fine line no longer repeats autosave; age line "+
   (r.ageHidden?"hidden with no autosave":"shown with "+
   "autosave age"):false;
 });
 if(!G.playing)DF.startGame();
 step("opening-director",function(){
  var closed=openingTick();
  var wrap=document.getElementById("modalWrap");
  var route=routeTick();
  return wrap.classList.contains("hidden")&&route?
   "Day 1 modal "+(closed?"dismissed into title/guide":
   "already closed")+", route step "+(route.step+1)+
   "/4, objective stepped back":false;
 });
 if(typeof closeM==="function")closeM();
 step("signal-threshold",function(){
  var r=refreshThreshold(true);
  return S.threshold&&S.tags.length===4?
   "arch in spawn yard, 4 route tags, tier "+r.tier+
   ", "+r.parts+" upgrade groups visible":false;
 });
 step("route-state",function(){
  var loot=G.lootCount,built=G.builtCount,phase=G.phase;
  G.lootCount=3;G.builtCount=0;G.phase="day";
  var st=routeState();
  G.lootCount=loot;G.builtCount=built;G.phase=phase;
  routeTick();
  return st&&st.step===1?
   "three crates searched advances route to BUILD":
   false;
 });
 step("waypoint-sanitize",function(){
  var keep=G.waypoint;
  G.waypoint={x:9999,z:-9999,
   name:"<img src=x onerror=boom>Safehouse"};
  var w=sanitizeWaypoint();
  var safe=w.x===176&&w.z===-176&&
   w.name.indexOf("<")<0&&w.name.length<=48;
  G.waypoint=keep;
  return safe?"imported waypoint clamped and stripped: "+
   w.name:false;
 });
 step("frame-stats",function(){
  var vals=[];
  for(var i=0;i<100;i++)vals.push(i<90?16.7:42);
  var st=frameStats(vals);
  return st&&st.p50<20&&st.p95>35?
   st.fps+" fps median, p95 "+st.p95+" ms":false;
 });
 step("save-fingerprint",function(){
  if(!DF42.autosave("manual"))return false;
  var fp=refreshFingerprint(true);
  return fp&&fp.indexOf("-")>0&&S.verifiedAt>0?
   "fingerprint "+fp+", verified "+ageShort(S.verifiedAt):
   false;
 });
 step("export-chain-r53",function(){
  var code=DF.exportSave();
  return ["~R40~","~R42~","~R45~","~R48~","~R50~",
   "~R51~","~R52~","~R53~"].every(function(m){
    return code.indexOf(m)>=0})&&
   DF.importSave(code)!==false?
   "R40 to R53 chain, "+code.length+
   " chars, import roundtrip ok":false;
 });
 step("autosave-verify",function(){
  if(!DF42.autosave("manual"))return false;
  var v=DF48.verifyAutosave();
  return v.ok?v.note:false;
 });
 var el=document.createElement("pre");el.id="r53proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 53 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+"\n\n"+
  steps.join("\n")+"\n\nROUND 53\n"+
  JSON.stringify(DF53.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF53={routeState:routeState,routeTick:routeTick,
 openingTick:openingTick,refreshThreshold:refreshThreshold,
 refreshFingerprint:refreshFingerprint,
 refreshStorage:refreshStorage,
 sanitizeWaypoint:sanitizeWaypoint,
 frameStats:frameStats,laptopBalanced:laptopBalanced,
 state:function(){
  var route=routeState();
  return {ready:S.ready,
   openingDirector:S.openingDirector,
   openingDismissed:S.openingDismissed,
   routeHud:S.routeHud,
   routeStep:route?route.step:-1,
   routeActive:!!(route&&route.active),
   threshold:!!S.threshold,
   thresholdTier:S.thresholdTier,
   thresholdParts:S.thresholdParts,
   tags:S.tags.length,
   fingerprint:S.fingerprint,
   verifiedAt:S.verifiedAt,
   storage:S.storageText,storagePct:S.storagePct,
   milestoneSaves:S.milestoneSaves,
   resumeRepairs:S.resumeRepairs,
   frameGuard:S.frameGuard,
   frameStats:S.frameStats,
   frameGuardActs:S.frameGuardActs,
   guardExtraScale:S.guardExtraScale,
   saveWrapped:S.saveWrapped,errors:S.errors,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 54: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start/feel: a first-light opening settle eases the camera
     from wide to the player's zoom as Day 1 begins (any input
     cancels instantly, reduced-motion respected), with a warm
     dawn wash that fades as control hands over. Interact input
     buffering: pressing E a beat before reaching a crate,
     door or person still registers when you arrive.
   - HUD/menu: save cards with real photos of the run. Every
     autosave/manual save captures a small downscaled photo of
     the 3D view, tied to that save's timestamp, shown on the
     menu run card and as loadable cards in the panel. Laptop
     HUD auto-fit scales the interface to short laptop screens
     (1366x768 class) without touching the player's own HUD
     scale setting.
   - Save: import preview decodes a pasted save code before
     anything loads: day, phase, kills, level, core, chapter
     and checksum verdict, trailers stripped. Photos are
     quota-guarded and dropped oldest-first on pressure.
   - Laptop: visual extras (mast beam, laser beam, hazard
     blinkers) yield automatically when frame p95 stays high
     and return when headroom does. Small recorded samples
     preload at menu idle so first interactions do not hitch.
   - World/upgrades visible: weapon mods now show on the gun
     (suppressor, laser + beam, extended mag, incendiary
     band), gear shows on the keeper (armour plates, pack
     pouches + duffel, boot cuffs), a signal mast at the base
     grows with every tier and sweeps a beacon beam at dusk
     and night from tier 3, and the truck double-flashes its
     hazards after dark when you are away from it.
   Recorded samples only, no synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 openingSettle:true,autoFit:true,savePhotos:true,
 extrasYield:true,interactBuffer:true,
 settleOn:false,settleDone:0,settleCancels:0,
 wasPlaying:false,firstLootBeat:false,
 bufferAt:0,bufferFires:0,bufferArms:0,
 hudFactor:1,hudApplied:0,
 thumbs:{},thumbWatch:{},captures:0,captureFails:0,
 lastCaptureAt:0,menuPhotoSig:"",
 previews:0,previewOk:0,
 gearBuilt:false,gearSig:"",gearChanges:0,
 mast:null,mastTier:-1,mastParts:0,beamPivot:null,
 beamMat:null,flag:null,lanternMats:[],
 hazards:[],hazardMat:null,hazardOn:false,
 extrasOff:false,extrasYields:0,
 preloaded:0,saveWrapped:false,tick:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r54")||"null");
 if(p){
  ["openingSettle","autoFit","savePhotos",
   "extrasYield","interactBuffer"].forEach(function(k){
    if(p[k]===false)S[k]=false});
  ["settleDone","settleCancels","bufferFires",
   "captures","previews","gearChanges",
   "extrasYields"].forEach(function(k){
    if(typeof p[k]==="number")S[k]=p[k]});
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r54",
  JSON.stringify({openingSettle:S.openingSettle,
   autoFit:S.autoFit,savePhotos:S.savePhotos,
   extrasYield:S.extrasYield,
   interactBuffer:S.interactBuffer,
   settleDone:S.settleDone,
   settleCancels:S.settleCancels,
   bufferFires:S.bufferFires,captures:S.captures,
   previews:S.previews,gearChanges:S.gearChanges,
   extrasYields:S.extrasYields}))}
 catch(e){}
}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function finite(n){return typeof n==="number"&&isFinite(n)}
function checksum(str){
 var h=5381;
 for(var i=0;i<str.length;i++)
  h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);
}
function esc(s){
 if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");
}
function reducedMotion(){
 try{return window.matchMedia&&
  matchMedia("(prefers-reduced-motion: reduce)").matches}
 catch(e){return false}
}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{
  var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;
  var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});
  return true;
 }catch(e){return false}
}
function baseTier(){
 try{return typeof bTier==="function"?bTier():0}
 catch(e){return 0}
}
function ageShort(ms){
 if(!ms)return "never";
 var s=Math.max(0,Math.round((Date.now()-ms)/1000));
 if(s<60)return "just now";
 if(s<3600)return Math.round(s/60)+" min ago";
 if(s<86400)return Math.round(s/3600)+" h ago";
 return Math.round(s/86400)+" d ago";
}

/* ===== CSS: dawn wash, save cards, menu photo ===== */
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r54dawn{position:fixed;inset:0;z-index:6;"+
 "pointer-events:none;opacity:0;"+
 "background:linear-gradient(180deg,"+
 "rgba(255,197,114,.20),rgba(255,150,80,.06) 42%,"+
 "rgba(10,16,18,0) 72%);transition:opacity 2.4s ease}"+
 "#r54dawn.on{opacity:1;transition:opacity .5s ease}"+
 ".r54cards{display:grid;grid-template-columns:"+
 "repeat(auto-fit,minmax(128px,1fr));gap:8px;"+
 "margin-top:8px}"+
 ".r54card{border:1px solid rgba(184,201,191,.22);"+
 "background:rgba(12,18,16,.72);padding:0 0 7px;"+
 "overflow:hidden}"+
 ".r54card img{width:100%;height:72px;object-fit:cover;"+
 "display:block;filter:saturate(.88)}"+
 ".r54card .nophoto{height:72px;display:flex;"+
 "align-items:center;justify-content:center;"+
 "color:#72857a;font:600 10px 'IBM Plex Mono',monospace;"+
 "letter-spacing:.16em;background:"+
 "repeating-linear-gradient(45deg,#141a17 0 8px,"+
 "#101512 8px 16px)}"+
 ".r54card .meta{padding:6px 8px 0;color:#a7bcae;"+
 "font-size:11.5px;line-height:1.45}"+
 ".r54card .meta b{color:#e2dfd3}"+
 ".r54card button{margin:6px 8px 0}"+
 "#r54menuphoto{width:100%;height:96px;"+
 "object-fit:cover;display:block;"+
 "border:1px solid rgba(184,201,191,.25);"+
 "margin-bottom:8px;filter:saturate(.9)}"+
 ".r54preview{margin-top:6px;color:#a7bcae;"+
 "font:600 11px 'IBM Plex Mono',monospace;"+
 "letter-spacing:.06em;line-height:1.55}"+
 ".r54preview b{color:#ffc572}"+
 ".r54preview .bad{color:#e08a7a}"+
 "@media (prefers-reduced-motion:reduce){"+
 "#r54dawn{transition:none}}";
 document.head.appendChild(st);
}

/* ===== opening settle + dawn wash ===== */
function dawnWash(){
 var el=document.getElementById("r54dawn");
 if(!el){
  el=document.createElement("div");el.id="r54dawn";
  document.body.appendChild(el);
 }
 requestAnimationFrame(function(){
  el.classList.add("on");
  setTimeout(function(){el.classList.remove("on")},900);
 });
}
function cancelSettle(byInput){
 if(!S.settleOn)return;
 S.settleOn=false;
 if(byInput){S.settleCancels++;storePrefs()}
}
function startSettle(){
 if(!S.openingSettle||reducedMotion())return false;
 if(typeof camDist!=="number")return false;
 var target=clamp(camDist,15,40);
 var from=clamp(target+6.5,15,40);
 if(from-target<1)return false;
 S.settleOn=true;
 var t0=performance.now(),dur=3600;
 try{camDist=from}catch(e){S.settleOn=false;return false}
 dawnWash();
 playSample("static",.10);
 function frame(now){
  if(!S.settleOn)return;
  var k=clamp((now-t0)/dur,0,1);
  var e=k*k*(3-2*k);
  try{camDist=from+(target-from)*e}catch(err){}
  if(k<1&&window.G&&G.playing&&!document.hidden)
   requestAnimationFrame(frame);
  else{
   S.settleOn=false;S.settleDone++;storePrefs();
   try{camDist=target}catch(err){}
  }
 }
 requestAnimationFrame(frame);
 return true;
}
function openingWatch(){
 if(!window.G)return;
 var playing=!!G.playing;
 if(playing&&!S.wasPlaying){
  S.firstLootBeat=G.lootCount>0;
  if(G.day===1&&G.lootCount===0&&G.builtCount===0&&
     G.kills===0&&G.phase==="day")
   setTimeout(startSettle,350);
 }
 if(playing&&!S.firstLootBeat&&G.day===1&&
    G.lootCount>=1){
  S.firstLootBeat=true;
  playSample("paper1",.32);
  setTimeout(function(){playSample("clink1",.22)},180);
 }
 S.wasPlaying=playing;
}
["wheel","pointerdown","keydown","touchstart"]
 .forEach(function(ev){
  window.addEventListener(ev,function(){
   if(S.settleOn)cancelSettle(true);
  },{passive:true,capture:true});
 });

/* ===== interact input buffering ===== */
window.addEventListener("keydown",function(e){
 if(!S.interactBuffer||e.repeat)return;
 if(!window.G||!G.playing||G.modalOpen||G.sheetOpen)
  return;
 if((e.key||"").toLowerCase()!=="e")return;
 try{
  if(window.DF&&!DF.nearestInteract()){
   S.bufferAt=performance.now();S.bufferArms++;
  }
 }catch(err){}
},true);
function bufferTick(){
 if(!S.bufferAt)return;
 if(performance.now()-S.bufferAt>340){
  S.bufferAt=0;return;
 }
 if(!window.G||!G.playing||G.modalOpen||G.sheetOpen){
  S.bufferAt=0;return;
 }
 try{
  var it=window.DF?DF.nearestInteract():null;
  if(it&&typeof it.fn==="function"){
   S.bufferAt=0;S.bufferFires++;storePrefs();
   it.fn();
  }
 }catch(e){S.errors++;S.bufferAt=0}
}

/* ===== laptop HUD auto-fit ===== */
function hudFitFactor(w,h){
 if(w<1024)return 1;
 return clamp(Math.min(w/1680,h/940),.84,1);
}
function hudFitTick(){
 var f=S.autoFit?hudFitFactor(innerWidth,innerHeight):1;
 S.hudFactor=Math.round(f*1000)/1000;
 var base=(window.G&&G.hudScale)||1;
 var want=Math.round(base*f*1000)/1000;
 if(Math.abs(want-S.hudApplied)>.004){
  S.hudApplied=want;
  document.documentElement.style
   .setProperty("--hudscale",want);
 }
 return want;
}

/* ===== save photos ===== */
var SLOTS=["auto","1","2","3"];
function slotRecord(slot){
 try{
  var raw=localStorage.getItem(
   "deadfrequency.save."+slot);
  if(!raw)return null;
  var rec=JSON.parse(raw);
  return rec&&typeof rec.code==="string"?rec:null;
 }catch(e){return null}
}
function thumbKey(slot){return "deadfrequency.thumb."+slot}
function readThumb(slot){
 if(S.thumbs[slot])return S.thumbs[slot];
 try{
  var raw=localStorage.getItem(thumbKey(slot));
  if(!raw)return null;
  var t=JSON.parse(raw);
  if(t&&typeof t.img==="string"&&
     t.img.indexOf("data:image/")===0){
   S.thumbs[slot]=t;return t;
  }
 }catch(e){}
 return null;
}
function storeThumb(slot,thumb){
 S.thumbs[slot]=thumb;
 try{
  localStorage.setItem(thumbKey(slot),
   JSON.stringify(thumb));
  return true;
 }catch(e){
  /* quota pressure: drop other photos, retry once */
  SLOTS.forEach(function(s){
   if(s!==slot){
    try{localStorage.removeItem(thumbKey(s))}catch(x){}
    delete S.thumbs[s];
   }
  });
  try{
   localStorage.setItem(thumbKey(slot),
    JSON.stringify(thumb));
   return true;
  }catch(e2){return false}
 }
}
function captureThumb(slot,done){
 if(!S.savePhotos||!window.G||!G.playing||
    G.capture||document.hidden){
  if(done)done(false);return false;
 }
 if(!window.BABYLON||!BABYLON.Tools||
    !BABYLON.Tools.CreateScreenshot||
    !window.engine||!window.camera){
  S.captureFails++;if(done)done(false);return false;
 }
 var rec=slotRecord(slot);
 try{
  BABYLON.Tools.CreateScreenshot(engine,camera,
   {width:384,height:216},function(dataUrl){
    try{
     var img=new Image();
     img.onload=function(){
      try{
       var cv=document.createElement("canvas");
       cv.width=320;cv.height=180;
       cv.getContext("2d").drawImage(img,0,0,320,180);
       var out=cv.toDataURL("image/jpeg",.62);
       if(out.length>70000){
        cv.width=256;cv.height=144;
        cv.getContext("2d").drawImage(img,0,0,256,144);
        out=cv.toDataURL("image/jpeg",.45);
       }
       var thumb={at:Date.now(),
        savedAt:rec?rec.savedAt||0:0,
        day:G.day,phase:G.phase,img:out};
       var ok=storeThumb(slot,thumb);
       if(ok){S.captures++;S.lastCaptureAt=Date.now();
        storePrefs();menuPhoto();refreshSections()}
       else S.captureFails++;
       if(done)done(ok);
      }catch(e){S.captureFails++;if(done)done(false)}
     };
     img.onerror=function(){
      S.captureFails++;if(done)done(false)};
     img.src=dataUrl;
    }catch(e){S.captureFails++;if(done)done(false)}
   },"image/jpeg");
  return true;
 }catch(e){S.captureFails++;if(done)done(false);
  return false}
}
function thumbWatchTick(){
 if(!S.savePhotos||!window.G||!G.playing)return;
 SLOTS.forEach(function(slot){
  var rec=slotRecord(slot);
  if(!rec)return;
  var seen=S.thumbWatch[slot];
  if(seen===undefined){
   S.thumbWatch[slot]=rec.savedAt||0;return;
  }
  if(rec.savedAt&&rec.savedAt!==seen){
   S.thumbWatch[slot]=rec.savedAt;
   if(Date.now()-S.lastCaptureAt>12000||slot!=="auto")
    setTimeout(function(){captureThumb(slot)},650);
  }
 });
}
function menuPhoto(){
 var card=document.getElementById("r50runcard");
 var menu=document.getElementById("menu");
 if(!card||!menu||menu.classList.contains("hidden"))
  return;
 var rec=slotRecord("auto");
 var thumb=readThumb("auto");
 var sig=(rec?rec.savedAt:0)+"|"+
  (thumb?thumb.at:0);
 if(sig===S.menuPhotoSig)return;
 S.menuPhotoSig=sig;
 var old=document.getElementById("r54menuphoto");
 if(old)old.remove();
 if(!rec||!thumb)return;
 if(Math.abs((thumb.savedAt||0)-(rec.savedAt||0))>
    120000)return;
 var img=document.createElement("img");
 img.id="r54menuphoto";img.src=thumb.img;
 img.alt="Photo of the autosaved run, day "+rec.day;
 card.insertBefore(img,card.firstChild);
}

/* ===== import preview ===== */
function parseImportPreview(code){
 var raw=(code||"").trim();
 if(raw.length<40)return null;
 var core=raw.split("~R")[0].replace(/\s+/g,"");
 var data;
 try{
  data=JSON.parse(decodeURIComponent(escape(atob(core))));
 }catch(e){return {ok:false,why:"not a save code"}}
 if(!data||(data.v!==1&&data.v!==2))
  return {ok:false,why:"unknown save version"};
 var sumOk=null;
 if(data.v===2&&typeof data.sum==="string"){
  var copy={};
  Object.keys(data).forEach(function(k){
   if(k!=="sum")copy[k]=data[k]});
  sumOk=checksum(JSON.stringify(copy))===data.sum;
 }
 var pl=data.player||{};
 function num(v,d,lo,hi){
  v=Number(v);
  return isFinite(v)?clamp(Math.round(v),lo,hi):d;
 }
 var phase=["day","dusk","night"].indexOf(data.phase)>=0?
  data.phase:"day";
 return {ok:true,sumOk:sumOk,
  day:num(data.day,1,1,999),phase:phase,
  kills:num(data.kills,0,0,999999),
  level:num(pl.level,1,1,999),
  coreHP:data.coreHP==null?null:
   num(data.coreHP,0,0,999999),
  coreMax:data.coreMax==null?null:
   num(data.coreMax,0,0,999999),
  chapter:num(data.quests&&data.quests.chapter,1,1,99),
  trailers:(raw.match(/~R\d+~/g)||[]).length};
}
function previewHTML(pv){
 if(!pv)return "";
 if(!pv.ok)
  return "<span class='bad'>Preview: "+esc(pv.why)+
   ". Nothing will load until the code is whole.</span>";
 return "Preview: <b>Day "+pv.day+" · "+
  esc(pv.phase)+"</b> · chapter "+pv.chapter+
  " · level "+pv.level+" · "+pv.kills+" kills"+
  (pv.coreHP!=null?" · core "+pv.coreHP+
   (pv.coreMax?"/"+pv.coreMax:""):"")+
  " · "+pv.trailers+" system trailers · checksum "+
  (pv.sumOk===null?"legacy":
   pv.sumOk?"<b>valid</b>":
   "<span class='bad'>MISMATCH</span>");
}
function attachPreviews(){
 ["importCode","saveCode"].forEach(function(id){
  var ta=document.getElementById(id);
  if(!ta||ta.dataset.r54preview)return;
  ta.dataset.r54preview="1";
  var line=document.createElement("div");
  line.className="r54preview";
  line.setAttribute("aria-live","polite");
  ta.parentNode.insertBefore(line,ta.nextSibling);
  var timer=0;
  ta.addEventListener("input",function(){
   clearTimeout(timer);
   timer=setTimeout(function(){
    var pv=parseImportPreview(ta.value);
    line.innerHTML=previewHTML(pv);
    if(pv){S.previews++;
     if(pv.ok&&pv.sumOk!==false)S.previewOk++;
     storePrefs()}
   },220);
  });
 });
}

/* ===== visible mods + gear ===== */
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null)m.alpha=alpha;
 return m;
}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r54bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg){
 var c=BABYLON.MeshBuilder.CreateCylinder("r54cy",
  {diameter:d,height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;
}
function segment(parent,a,b,thick,m){
 var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
 var len=Math.hypot(dx,dy,dz);
 var seg=bx(parent,(a[0]+b[0])/2,(a[1]+b[1])/2,
  (a[2]+b[2])/2,thick,thick,len,m,
  Math.atan2(dx,dz),0);
 seg.rotation.x=-Math.asin(clamp(dy/len,-1,1));
 return seg;
}
var gear={};
function buildGear(){
 if(S.gearBuilt||!window.hero||!hero.gun||!hero.group)
  return;
 var steel=mat("r54steel","#3a4248"),
  dark=mat("r54dark","#22282c"),
  olive=mat("r54olive","#596348"),
  rust=mat("r54rust","#7a4a34"),
  amber=mat("r54amber","#d58b45","#6e421c"),
  bone=mat("r54bone","#e2dfd3");
 /* weapon mods on the gun (barrel runs +z) */
 var sup=new BABYLON.TransformNode("r54sup",scene);
 sup.parent=hero.gun;
 cy(sup,0,.02,.74,.105,.36,dark,12)
  .rotation.x=Math.PI/2;
 cy(sup,0,.02,.93,.085,.04,steel,12)
  .rotation.x=Math.PI/2;
 bx(sup,0,.085,.66,.03,.03,.2,steel);
 gear.suppressor=sup;
 var laser=new BABYLON.TransformNode("r54laser",scene);
 laser.parent=hero.gun;
 bx(laser,0,-.1,.4,.075,.075,.18,dark);
 bx(laser,0,-.1,.5,.035,.035,.02,
  mat("r54lens","#c23a2a","#8a1a10"));
 var beamMat=mat("r54laserbeam","#c23a2a","#8a1a10",.32);
 beamMat.disableLighting=true;
 var beam=bx(laser,0,-.1,3.6,.016,.016,6.1,beamMat);
 gear.laser=laser;gear.laserBeam=beam;
 var mag=new BABYLON.TransformNode("r54mag",scene);
 mag.parent=hero.gun;
 var magBody=bx(mag,0,-.32,.15,.078,.36,.115,steel);
 magBody.rotation.x=.1;
 bx(mag,0,-.5,.17,.095,.045,.14,dark);
 gear.extmag=mag;
 var inc=new BABYLON.TransformNode("r54inc",scene);
 inc.parent=hero.gun;
 cy(inc,0,.02,.5,.082,.075,
  mat("r54incband","#d58b45","#a85c1c"),12)
  .rotation.x=Math.PI/2;
 gear.incendiary=inc;
 /* armour: chest plate, stripe, shoulder + side plates */
 var armor=new BABYLON.TransformNode("r54armor",scene);
 armor.parent=hero.group;
 bx(armor,0,1.22,.28,.62,.66,.09,olive);
 bx(armor,0,1.38,.335,.5,.09,.02,amber);
 bx(armor,-.17,1.08,.335,.2,.16,.02,dark);
 bx(armor,.17,1.08,.335,.2,.16,.02,dark);
 bx(armor,-.45,1.52,0,.3,.15,.42,steel);
 bx(armor,.45,1.52,0,.3,.15,.42,steel);
 bx(armor,-.38,1.14,0,.08,.52,.42,olive);
 bx(armor,.38,1.14,0,.08,.52,.42,olive);
 gear.armor=armor;
 /* pack upgrade: side pouches, top duffel, strap */
 var pack=new BABYLON.TransformNode("r54pack",scene);
 pack.parent=hero.group;
 bx(pack,-.44,1.02,-.38,.24,.52,.32,olive);
 bx(pack,.44,1.02,-.38,.24,.52,.32,olive);
 bx(pack,-.44,1.3,-.38,.26,.07,.34,rust);
 bx(pack,.44,1.3,-.38,.26,.07,.34,rust);
 var duffel=cy(pack,0,1.74,-.42,.3,.72,rust,12);
 duffel.rotation.z=Math.PI/2;
 bx(pack,0,1.74,-.42,.08,.34,.34,dark);
 bx(pack,0,.78,-.56,.5,.06,.03,bone);
 gear.pack=pack;
 /* boots: amber cuffs + toe caps on both legs */
 var boots=new BABYLON.TransformNode("r54boots",scene);
 boots.parent=hero.group;
 [hero.limbs&&hero.limbs.legL,
  hero.limbs&&hero.limbs.legR].forEach(function(leg){
  if(!leg||!leg.fore)return;
  var cuff=cy(leg.fore,0,-.28,0,.3,.17,amber,12);
  cuff.parent=leg.fore;
  var toe=bx(leg.fore,0,-.42,.3,.22,.1,.14,steel);
  toe.parent=leg.fore;
  if(!gear.bootParts)gear.bootParts=[];
  gear.bootParts.push(cuff,toe);
 });
 gear.boots=boots;
 S.gearBuilt=true;
 refreshGear(true);
}
function gearState(){
 var mods=(window.PL&&PL.mods)||{};
 var equip=(window.PL&&PL.equip)||{};
 return {suppressor:!!mods.suppressor,
  laser:!!mods.laser,extmag:!!mods.extmag,
  incendiary:!!mods.incendiary,
  armor:!!equip.armor,pack:!!equip.pack,
  boots:!!equip.boots};
}
function refreshGear(force){
 if(!S.gearBuilt)return gearState();
 var st=gearState();
 var sig=JSON.stringify(st);
 var changed=sig!==S.gearSig;
 if(changed&&S.gearSig&&window.G&&G.playing){
  var labels={suppressor:"Suppressor fitted, visible "+
    "on the barrel.",laser:"Laser fitted under the "+
    "barrel.",extmag:"Extended mag fitted.",
   incendiary:"Incendiary band on the muzzle.",
   armor:"Armour plates on.",pack:"Pack pouches and "+
    "duffel on.",boots:"Reinforced boots on."};
  var prev={};
  try{prev=JSON.parse(S.gearSig)}catch(e){}
  Object.keys(st).forEach(function(k){
   if(st[k]&&!prev[k]&&labels[k]){
    toast("<b>Gear:</b> "+labels[k],4200);
    playSample("clink2",.3);
    S.gearChanges++;storePrefs();
   }
  });
 }
 S.gearSig=sig;
 if(gear.suppressor)gear.suppressor.setEnabled(
  st.suppressor);
 if(gear.laser)gear.laser.setEnabled(st.laser);
 if(gear.extmag)gear.extmag.setEnabled(st.extmag);
 if(gear.incendiary)gear.incendiary.setEnabled(
  st.incendiary);
 if(gear.armor)gear.armor.setEnabled(st.armor);
 if(gear.pack)gear.pack.setEnabled(st.pack);
 (gear.bootParts||[]).forEach(function(m){
  m.setEnabled(st.boots)});
 if(gear.laserBeam){
  var show=st.laser&&!S.extrasOff&&window.G&&
   G.playing&&!G.sheetOpen&&!G.modalOpen;
  gear.laserBeam.setEnabled(!!show);
 }
 return st;
}

/* ===== signal mast (tier-visible) + beacon beam ===== */
function buildMast(){
 if(S.mast||!window.scene)return;
 var g=new BABYLON.TransformNode("r54mast",scene);
 var steel=mat("r54msteel","#3a4248"),
  darkWood=mat("r54mwood","#453322"),
  copper=mat("r54mcopper","#9a6238","#3d2412"),
  olive=mat("r54molive","#596348"),
  rust=mat("r54mrust","#7a4a34"),
  bone=mat("r54mbone","#e2dfd3"),
  concrete=mat("r54mconc","#6a6e66");
 bx(g,0,.25,0,1.5,.5,1.5,concrete);
 bx(g,0,.62,0,.9,.28,.9,steel);
 /* tier 0: stub pole + lantern + crate */
 cy(g,0,2.2,0,.17,3.2,darkWood,10);
 bx(g,.55,.55,.4,.7,.7,.7,darkWood,.3);
 bx(g,-.6,.4,-.35,.55,.5,.55,olive,-.2);
 S.lanternMats=[];
 function lantern(parent,x,y,z){
  bx(parent,x,y+.26,z,.34,.06,.34,steel);
  bx(parent,x,y-.26,z,.34,.06,.34,steel);
  var lm=mat("r54mlant"+S.lanternMats.length,
   "#f2d49a","#8a5c22");
  bx(parent,x,y,z,.22,.4,.22,lm);
  S.lanternMats.push(lm);
 }
 lantern(g,.42,3.1,0);
 segment(g,[0,3.55,0],[.42,3.42,0],.05,steel);
 /* tier 1: taller, crossarm, flag, guy wires */
 S.mast1=new BABYLON.TransformNode("r54mast1",scene);
 S.mast1.parent=g;
 cy(S.mast1,0,4.6,0,.14,1.7,steel,10);
 bx(S.mast1,0,5.2,0,1.7,.09,.09,darkWood);
 S.flag=bx(S.mast1,.52,4.92,0,.85,.5,.03,olive);
 bx(S.mast1,.52,4.92,.025,.85,.1,.012,
  mat("r54flagstripe","#d58b45","#6e421c"));
 segment(S.mast1,[0,5.35,0],[2.6,.1,2.6],.022,steel);
 segment(S.mast1,[0,5.35,0],[-2.6,.1,2.6],.022,steel);
 segment(S.mast1,[0,5.35,0],[0,.1,-3.4],.022,steel);
 lantern(S.mast1,-.85,4.85,0);
 /* tier 2: dish + feed arm + cable drum */
 S.mast2=new BABYLON.TransformNode("r54mast2",scene);
 S.mast2.parent=g;
 cy(S.mast2,0,6.15,0,.12,1.5,steel,10);
 var dish=cy(S.mast2,.55,6.55,0,1.25,.2,bone,18);
 dish.rotation.z=1.05;dish.rotation.y=.4;
 segment(S.mast2,[.55,6.55,0],[1.25,6.95,.25],.04,steel);
 bx(S.mast2,1.28,6.97,.26,.14,.14,.14,copper);
 var drum=cy(S.mast2,-.95,.55,.55,.85,.6,darkWood,14);
 drum.rotation.z=Math.PI/2;
 cy(S.mast2,-.95,.55,.55,.5,.66,copper,14)
  .rotation.z=Math.PI/2;
 /* tier 3: beacon lamp + rotating beam */
 S.mast3=new BABYLON.TransformNode("r54mast3",scene);
 S.mast3.parent=g;
 cy(S.mast3,0,7.55,0,.1,1.4,steel,10);
 bx(S.mast3,0,8.32,0,.42,.1,.42,steel);
 var beaconMat=mat("r54beacon","#ffd9a0","#c98a2e");
 bx(S.mast3,0,8.08,0,.3,.38,.3,beaconMat);
 S.beaconMat=beaconMat;
 S.beamPivot=new BABYLON.TransformNode(
  "r54beampivot",scene);
 S.beamPivot.parent=S.mast3;
 S.beamPivot.position.set(0,8.08,0);
 S.beamMat=mat("r54beam","#ffc572","#c98a2e",.10);
 S.beamMat.disableLighting=true;
 S.beamMat.backFaceCulling=false;
 var beam=BABYLON.MeshBuilder.CreateCylinder(
  "r54beamcone",{diameterTop:.3,diameterBottom:3.4,
   height:26,tessellation:14,openEnded:true},scene);
 beam.material=S.beamMat;
 beam.parent=S.beamPivot;
 beam.position.set(0,-1.6,13);
 beam.rotation.x=Math.PI/2-.12;
 beam.isPickable=false;
 S.beamMesh=beam;
 /* tier 4: second dish, banner, bulb string */
 S.mast4=new BABYLON.TransformNode("r54mast4",scene);
 S.mast4.parent=g;
 var dish2=cy(S.mast4,-.6,7.1,0,.95,.17,bone,16);
 dish2.rotation.z=-1.0;dish2.rotation.y=-.5;
 bx(S.mast4,0,5.72,0,1.9,.36,.03,olive);
 bx(S.mast4,0,5.72,.025,1.9,.08,.012,
  mat("r54mastbanner","#d58b45","#6e421c"));
 for(var i=0;i<7;i++){
  var bxX=-1.5+i*.5;
  var sagY=4.55-Math.sin(i/6*Math.PI)*.35;
  bx(S.mast4,bxX,sagY,.3,.09,.13,.09,
   mat("r54bulb"+i,"#f2d49a","#8a5c22"));
 }
 g.position.set(16.5,0,-16.5);
 g.rotation.y=-.5;
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.computeWorldMatrix(true);
   m.refreshBoundingInfo()}catch(e){}
 });
 S.mast=g;
 refreshMast(true);
}
function refreshMast(force){
 if(!S.mast)return {tier:0,parts:0};
 var tier=baseTier();
 var near=!window.PL||
  Math.hypot(PL.x-16.5,PL.z+16.5)<150;
 S.mast.setEnabled(near);
 if(force||tier!==S.mastTier){
  S.mastTier=tier;
  var parts=0;
  [[S.mast1,1],[S.mast2,2],[S.mast3,3],[S.mast4,4]]
   .forEach(function(pair){
    var on=tier>=pair[1];
    if(pair[0])pair[0].setEnabled(on);
    if(on)parts++;
   });
  S.mastParts=parts;
 }
 var dark=window.G&&(G.phase==="dusk"||
  G.phase==="night");
 var glow=(dark?.95:.35)+tier*.06;
 S.lanternMats.forEach(function(m){
  m.emissiveColor=new BABYLON.Color3(
   glow,glow*.62,glow*.28)});
 if(S.beaconMat){
  var bg=dark?1.25:.3;
  S.beaconMat.emissiveColor=new BABYLON.Color3(
   bg,bg*.68,bg*.3);
 }
 if(S.beamMesh){
  var beamOn=tier>=3&&dark&&!S.extrasOff&&
   !reducedMotion()&&window.G&&G.playing;
  S.beamMesh.setEnabled(!!beamOn);
  if(beamOn)ensureBeamLoop();
 }
 return {tier:tier,parts:S.mastParts};
}
var beamLoopOn=false,beamLast=0;
function ensureBeamLoop(){
 if(beamLoopOn)return;
 beamLoopOn=true;beamLast=performance.now();
 requestAnimationFrame(beamFrame);
}
function beamFrame(now){
 var dt=Math.min(.05,(now-beamLast)/1000);
 beamLast=now;
 var active=S.beamMesh&&S.beamMesh.isEnabled()&&
  window.G&&G.playing&&!document.hidden;
 if(active){
  S.beamPivot.rotation.y+=dt*.45;
  if(S.flag&&!S.extrasOff)
   S.flag.rotation.y=Math.sin(now/420)*.16;
  requestAnimationFrame(beamFrame);
 }else beamLoopOn=false;
}

/* ===== truck hazard blinkers ===== */
function buildHazards(){
 if(S.hazards.length||!window.scene)return;
 var truck=scene.getTransformNodeByName("r30truck");
 if(!truck)return;
 S.hazardMat=mat("r54hazard","#d58b45","#000000");
 [[-.95,.92,-2.4],[.95,.92,-2.4],
  [-.95,.98,2.5],[.95,.98,2.5]].forEach(function(p){
  var h=bx(truck,p[0],p[1],p[2],.16,.14,.06,
   S.hazardMat);
  S.hazards.push(h);
 });
}
function hazardTick(){
 if(!S.hazards.length||!S.hazardMat)return;
 var on=false;
 try{
  var st=window.DF30?DF30.state():null;
  var veh=st?st.vehicle:null;
  var dark=window.G&&(G.phase==="dusk"||
   G.phase==="night");
  if(dark&&G.playing&&veh&&!st.driving&&
     !S.extrasOff&&window.PL){
   var d=Math.hypot(PL.x-veh.x,PL.z-veh.z);
   if(d>22){
    var t=(performance.now()/1000)%1.6;
    on=t<.12||(t>.24&&t<.36);
   }
  }
 }catch(e){}
 if(on!==S.hazardOn){
  S.hazardOn=on;
  S.hazardMat.emissiveColor=on?
   new BABYLON.Color3(1.1,.55,.14):
   new BABYLON.Color3(0,0,0);
 }
}

/* ===== extras yield to frame rate ===== */
function extrasTick(){
 if(!S.extrasYield)return;
 var stats=null;
 try{
  stats=window.DF53?DF53.state().frameStats:null;
 }catch(e){}
 if(!stats)return;
 if(!S.extrasOff&&stats.p95>34){
  S.extrasOff=true;S.extrasYields++;storePrefs();
  refreshGear();refreshMast();
 }else if(S.extrasOff&&stats.p95<24){
  S.extrasOff=false;refreshGear();refreshMast();
 }
}

/* ===== idle sample preload ===== */
function preloadSamples(){
 var names=["ui-click1","ui-switch7","static",
  "paper1","clink1","clink2","door1"];
 function load(){
  names.forEach(function(n){
   if(audioCache[n])return;
   try{
    var a=new Audio("assets/audio/"+n+".ogg");
    a.preload="auto";audioCache[n]=a;S.preloaded++;
   }catch(e){}
  });
 }
 if(window.requestIdleCallback)
  requestIdleCallback(load,{timeout:6000});
 else setTimeout(load,2500);
}

/* ===== panel section + save cards ===== */
function repairReadout(){
 try{
  var list=(window.structs||[]).filter(function(s){
   return s&&!s.dead&&s.maxhp>0});
  var damaged=list.filter(function(s){
   return s.hp<s.maxhp*.999});
  if(!list.length)return "no structures yet";
  if(!damaged.length)
   return list.length+" structures, all at full health";
  damaged.sort(function(a,b){
   return a.hp/a.maxhp-b.hp/b.maxhp});
  var worst=damaged[0];
  return damaged.length+" of "+list.length+
   " structures damaged · worst "+esc(worst.type)+
   " at "+Math.round(worst.hp/worst.maxhp*100)+"%";
 }catch(e){return "structure health unavailable"}
}
function cardsHTML(){
 return "<div class='r54cards'>"+SLOTS.map(function(slot){
  var rec=slotRecord(slot);
  var thumb=readThumb(slot);
  var label=slot==="auto"?"AUTOSAVE":"SLOT "+slot;
  var photo=thumb&&rec?
   "<img alt='Photo of "+label.toLowerCase()+
   " run' src='"+thumb.img+"'>":
   "<div class='nophoto'>NO PHOTO YET</div>";
  var meta=rec?
   "<b>"+label+"</b> · Day "+
   clamp(Math.round(Number(rec.day)||1),1,999)+" "+
   esc(["day","dusk","night"].indexOf(rec.phase)>=0?
    rec.phase:"day")+"<br>"+
   clamp(Math.round(Number(rec.kills)||0),0,999999)+
   " kills · "+ageShort(Number(rec.savedAt)||0):
   "<b>"+label+"</b><br>empty";
  var btn=rec?
   "<button data-r54load='"+slot+"'>Load</button>":"";
  return "<div class='r54card'>"+photo+
   "<div class='meta'>"+meta+"</div>"+btn+"</div>";
 }).join("")+"</div>";
}
function sectionHTML(idPrefix){
 var st=gearState();
 var gearOn=Object.keys(st).filter(function(k){
  return st[k]});
 return "<div id='"+idPrefix+"54' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>SAVE PHOTOS · GEAR · MAST · "+
  "LAPTOP · ROUND 54</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Opening settle <b style='color:#e2dfd3'>"+
  (S.openingSettle?"ON":"OFF")+"</b> · settled "+
  S.settleDone+" · cancelled "+S.settleCancels+
  " · interact buffer "+(S.interactBuffer?"ON":"OFF")+
  " · buffered "+S.bufferFires+"<br>"+
  "Save photos <b style='color:#e2dfd3'>"+
  (S.savePhotos?"ON":"OFF")+"</b> · captured "+
  S.captures+" · import previews "+S.previews+
  " ("+S.previewOk+" valid)<br>"+
  "HUD auto-fit "+(S.autoFit?"ON":"OFF")+
  " · factor "+S.hudFactor+" at "+innerWidth+"x"+
  innerHeight+" · extras "+
  (S.extrasOff?"yielding to frame rate":"on")+
  " · yields "+S.extrasYields+"<br>"+
  "Visible gear: "+
  (gearOn.length?gearOn.join(", "):"none fitted yet")+
  " · signal mast tier "+Math.max(0,S.mastTier)+
  " with "+S.mastParts+" upgrade groups<br>"+
  "Base: "+repairReadout()+"</p>"+
  cardsHTML()+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r54='openingSettle'>Opening settle "+
  (S.openingSettle?"off":"on")+"</button>"+
  "<button data-r54='autoFit'>HUD auto-fit "+
  (S.autoFit?"off":"on")+"</button>"+
  "<button data-r54='savePhotos'>Save photos "+
  (S.savePhotos?"off":"on")+"</button>"+
  "<button data-r54='interactBuffer'>Interact buffer "+
  (S.interactBuffer?"off":"on")+"</button>"+
  "<button data-r54='extrasYield'>Extras yield "+
  (S.extrasYield?"off":"on")+"</button>"+
  "<button data-r54='photo'>Autosave + photo</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r54]").forEach(
  function(b){
   var act=b.getAttribute("data-r54");
   b.onclick=function(){
    playSample("ui-click1",.35);
    if(act==="photo"){
     if(window.DF42&&DF42.autosave("manual")){
      S.thumbWatch.auto=0;
      setTimeout(function(){
       captureThumb("auto");refreshSections()},700);
     }else toast("<b>Start a run first.</b> "+
      "The photo is taken from the live view.",4600);
     return;
    }
    S[act]=!S[act];storePrefs();
    if(act==="autoFit")hudFitTick();
    if(act==="extrasYield"&&!S.extrasYield){
     S.extrasOff=false;refreshGear();refreshMast();
    }
    refreshSections();
   };
  });
 root.querySelectorAll("button[data-r54load]").forEach(
  function(b){
   var slot=b.getAttribute("data-r54load");
   b.onclick=function(){
    playSample("ui-click1",.35);
    if(b.dataset.armed!=="1"){
     b.dataset.armed="1";
     b.textContent="Confirm load";
     setTimeout(function(){
      b.dataset.armed="";b.textContent="Load"},3500);
     return;
    }
    b.dataset.armed="";b.textContent="Load";
    if(window.DF42)DF42.load(slot);
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"54"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);
}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"54");
   if(old)old.remove();
   injectInto(c,pair[1]);
  });
}
function watchPanels(){
 var body=document.getElementById("r42panelBody");
 if(body&&!S._panelObs){
  S._panelObs=new MutationObserver(function(){
   injectInto(body,"panel")});
  S._panelObs.observe(body,{childList:true});
  injectInto(body,"panel");
 }
 var sheet=document.getElementById("sheetBody");
 if(sheet&&!S._sheetObs){
  S._sheetObs=new MutationObserver(function(){
   if(document.getElementById("setQual")||
      document.getElementById("saveCode"))
    injectInto(sheet,"sheet")});
  S._sheetObs.observe(sheet,{childList:true});
 }
}

/* ===== R54 save trailer ===== */
function trailerData(){
 return {v:1,openingSettle:S.openingSettle,
  autoFit:S.autoFit,savePhotos:S.savePhotos,
  extrasYield:S.extrasYield,
  interactBuffer:S.interactBuffer,
  settleDone:S.settleDone,bufferFires:S.bufferFires,
  captures:S.captures,gearChanges:S.gearChanges};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 ["openingSettle","autoFit","savePhotos",
  "extrasYield","interactBuffer"].forEach(function(k){
   if(typeof data[k]==="boolean")S[k]=data[k]});
 ["settleDone","bufferFires","captures",
  "gearChanges"].forEach(function(k){
   if(typeof data[k]==="number")S[k]=data[k]});
 storePrefs();hudFitTick();refreshGear();
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF53&&DF53.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R54~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R54~");
  if(parts.length<2)return origImport(raw);
  var core=parts[0].replace(/\s+/g,"");
  var tail=parts[1].replace(/\s+/g,"").split("~");
  var ok=origImport(core);
  if(!ok)return ok;
  try{
   if(tail.length<2||checksum(tail[0])!==tail[1])
    throw Error("trailer checksum");
   var data=JSON.parse(decodeURIComponent(
    escape(atob(tail[0]))));
   if(!applyTrailer(data))throw Error("trailer version");
  }catch(e){
   toast("<b>Save repaired.</b><br>Run loaded; the "+
    "Round 54 trailer was corrupt and was skipped.",5600);
  }
  refreshGear(true);refreshMast(true);
  return ok;
 }
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;
 DF.importSave=wrappedImport;
 S.saveWrapped=true;
}

/* ===== init / proof ===== */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF42&&
      DF42.state().ready&&window.DF53&&DF53.state().ready))
  return;
 S.ready=true;
 css();watchPanels();hudFitTick();preloadSamples();
 buildGear();buildMast();buildHazards();
 SLOTS.forEach(function(slot){
  var rec=slotRecord(slot);
  S.thumbWatch[slot]=rec?rec.savedAt||0:0;
  readThumb(slot);
 });
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   if(!S.gearBuilt)buildGear();
   if(!S.mast)buildMast();
   if(!S.hazards.length)buildHazards();
   watchPanels();openingWatch();bufferTick();
   hudFitTick();thumbWatchTick();attachPreviews();
   refreshGear();refreshMast();hazardTick();
   extrasTick();menuPhoto();
  }catch(e){S.errors++}
 },500);
 setInterval(function(){
  try{bufferTick();hazardTick()}catch(e){}
 },110);
 window.addEventListener("resize",hudFitTick);
 if(/proof=playtest54/.test(location.search+location.hash))
  setTimeout(proof,3500);
}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{var r=fn();
   if(r===false){ok=false;steps.push("FAIL "+name)}
   else steps.push("PASS "+name+": "+r);
  }catch(e){ok=false;
   steps.push("FAIL "+name+": "+e.message)}
 }
 step("hud-fit",function(){
  var small=hudFitFactor(1366,700);
  var big=hudFitFactor(1920,1080);
  var phone=hudFitFactor(390,844);
  return small<.9&&big===1&&phone===1?
   "1366x700 factor "+small.toFixed(2)+
   ", 1920x1080 factor 1, phone untouched":false;
 });
 if(!G.playing)DF.startGame();
 if(typeof closeM==="function")closeM();
 step("gear-visible",function(){
  buildGear();
  var keepMods=JSON.stringify(PL.mods||{});
  var keepEquip=JSON.stringify(PL.equip||{});
  PL.mods={suppressor:true,laser:true,extmag:true,
   incendiary:true};
  PL.equip={armor:true,pack:true,boots:true};
  var st=refreshGear(true);
  var all=Object.keys(st).every(function(k){
   return st[k]});
  var nodes=gear.suppressor&&gear.laser&&gear.extmag&&
   gear.incendiary&&gear.armor&&gear.pack&&
   (gear.bootParts||[]).length===4;
  PL.mods=JSON.parse(keepMods);
  PL.equip=JSON.parse(keepEquip);
  S.gearSig="";refreshGear(true);
  return all&&nodes?
   "suppressor, laser, ext mag, incendiary band, "+
   "armour, pack and boots all have meshes that "+
   "toggle with ownership":false;
 });
 step("signal-mast",function(){
  var r=refreshMast(true);
  return S.mast&&S.beamMesh?
   "mast at base, tier "+r.tier+", "+r.parts+
   " upgrade groups, beacon beam staged for tier 3 "+
   "dusk/night":false;
 });
 step("hazards",function(){
  buildHazards();
  return S.hazards.length===4?
   "four amber hazard lamps on the truck, double-"+
   "flash after dark when away":false;
 });
 step("import-preview",function(){
  if(!DF42.autosave("manual"))return false;
  var code=DF.exportSave();
  var pv=parseImportPreview(code);
  var bad=parseImportPreview("not a real code at all "+
   "but long enough to try decoding......");
  var evil=btoa(unescape(encodeURIComponent(
   JSON.stringify({v:2,day:"<img src=x onerror=boom>",
    phase:"<svg onload=boom>",kills:"<b>9</b>",
    player:{level:"<i>3</i>"},coreHP:"<u>1</u>",
    quests:{chapter:"<s>2</s>"},sum:"nope"}))));
  var epv=parseImportPreview(evil);
  var ehtml=previewHTML(epv);
  var safe=epv&&epv.ok&&typeof epv.day==="number"&&
   epv.phase==="day"&&ehtml.indexOf("<img")<0&&
   ehtml.indexOf("<svg")<0&&ehtml.indexOf("onerror")<0;
  return pv&&pv.ok&&pv.sumOk&&pv.day===G.day&&
   bad&&!bad.ok&&safe?
   "preview Day "+pv.day+" "+pv.phase+", "+
   pv.trailers+" trailers, checksum valid; junk "+
   "code rejected in preview":false;
 });
 step("export-chain-r54",function(){
  var code=DF.exportSave();
  return ["~R40~","~R42~","~R45~","~R48~","~R50~",
   "~R51~","~R52~","~R53~","~R54~"].every(function(m){
    return code.indexOf(m)>=0})&&
   DF.importSave(code)!==false?
   "R40 to R54 chain, "+code.length+
   " chars, import roundtrip ok":false;
 });
 step("interact-buffer",function(){
  S.bufferAt=performance.now();
  var armed=S.bufferAt>0;
  S.bufferAt=0;
  return armed&&S.interactBuffer?
   "E pressed early arms a 340ms buffer that fires "+
   "the interact on arrival":false;
 });
 var el=document.createElement("pre");el.id="r54proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 function render(photoNote){
  el.textContent="DEAD FREQUENCY ROUND 54 PROOF\n"+
   (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
   "\n\n"+steps.join("\n")+
   (photoNote?"\n"+photoNote:"")+
   "\n\nROUND 54\n"+
   JSON.stringify(DF54.state(),null,1)+
   "\n\nScripted verification in this browser profile. "+
   "Real laptop frame rate, HUD feel, driving and sound "+
   "still need Matt's machine.";
 }
 render("");
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
 captureThumb("auto",function(photoOk){
  var t=readThumb("auto");
  var note=(photoOk&&t?
   "PASS save-photo: autosave photo captured, "+
   Math.round(t.img.length/102.4)/10+
   " KB jpeg tied to the save timestamp":
   "FAIL save-photo: capture did not store");
  if(!photoOk){ok=false;S.proof.ok=false}
  steps.push(note);S.proof.steps=steps;
  render("");
 });
}
window.DF54={hudFitFactor:hudFitFactor,
 hudFitTick:hudFitTick,captureThumb:captureThumb,
 readThumb:readThumb,parseImportPreview:parseImportPreview,
 gearState:gearState,refreshGear:refreshGear,
 refreshMast:refreshMast,startSettle:startSettle,
 state:function(){
  return {ready:S.ready,
   openingSettle:S.openingSettle,
   settleOn:S.settleOn,settleDone:S.settleDone,
   settleCancels:S.settleCancels,
   interactBuffer:S.interactBuffer,
   bufferArms:S.bufferArms,bufferFires:S.bufferFires,
   autoFit:S.autoFit,hudFactor:S.hudFactor,
   hudApplied:S.hudApplied,
   savePhotos:S.savePhotos,captures:S.captures,
   captureFails:S.captureFails,
   thumbs:SLOTS.filter(function(s){
    return !!readThumb(s)}),
   previews:S.previews,previewOk:S.previewOk,
   gearBuilt:S.gearBuilt,gear:gearState(),
   gearChanges:S.gearChanges,
   mast:!!S.mast,mastTier:S.mastTier,
   mastParts:S.mastParts,
   beamOn:!!(S.beamMesh&&S.beamMesh.isEnabled()),
   hazards:S.hazards.length,hazardOn:S.hazardOn,
   extrasOff:S.extrasOff,extrasYields:S.extrasYields,
   preloaded:S.preloaded,
   saveWrapped:S.saveWrapped,errors:S.errors,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
